import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { withSlothLorebookWriteLane } from '../slothWriteLane.js';
import { selectedNativeWorld, rebindNativeWorldAfterWrite } from '../native-editor-sync.js';
import { createManagerBookIndex } from '../stloManagerBookIndex.mjs';

const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
function extract(start, end) {
    const a = source.indexOf(start), b = source.indexOf(end, a);
    assert.ok(a >= 0 && b > a, start);
    return source.slice(a, b);
}

const helpers = extract('function equalBookSetting(', '/**\n * Get the currently active/selected lorebook name');
const patchHelper = extract('function changedBookFields(', 'function removeModalListeners(');
function harness({ failWrite = false, failVerify = false, selected = '0' } = {}) {
    const original = {
        entries: { 0: { uid: 0, content: 'Unchanged original lore.' } },
        stlo: { priority: 3, budget: 1200, jevExclude: true, characterOverrides: { A: { priority: 4, orderAdjustment: 13, budget: 100 } } },
    };
    const disk = new Map([['Book', structuredClone(original)]]);
    const cache = new Map([['Book', structuredClone(original)]]);
    const writes = [], reads = [], rebinds = [];
    let decisionClears = 0;
    let nativeEditor = structuredClone(original);
    const state = { scanWorldSettings: new Map([['Book', {}]]), scanBudgetWorlds: new Set(['Book']), scanHasExplicitBudgets: true };
    const vm = {
        withSlothLorebookWriteLane, structuredClone, selectedNativeWorld, rebindNativeWorldAfterWrite,
        jevDecisionCache: { clear() { decisionClears++; } },
        document: { getElementById: () => ({value:selected}) },
        showWorldEditor: async name => { rebinds.push(name); nativeEditor = structuredClone(cache.get(name)); },
        toastr: { warning() {} }, translate: x=>x, slothToastTitle: ()=> 'STLO',
        EXTENSION_NAME: 'stlo', EXTENSION_STATE: state, world_names: ['Book'], worldInfoCache: cache,
        getCachedLorebook: name => cache.get(name), slothDebug: {record(){},error(_event,error){throw error;}},
        loadWorldInfo: async name => structuredClone(cache.get(name) ?? disk.get(name)),
        saveWorldInfo: async () => { throw Error('must not cancel the host debounce'); },
        event_types: { WORLDINFO_UPDATED: 'updated' },
        eventSource: { emit: async (event, name, data) => {
            assert.equal(event, 'updated');
            assert.deepEqual(JSON.parse(JSON.stringify(data)), disk.get(name));
        } },
        getRequestHeaders: () => ({}),
        fetch: async (route, opts) => {
            if (route === '/api/worldinfo/edit') {
                const { name, data } = JSON.parse(opts.body);
                writes.push(name);
                if (!failWrite) disk.set(name, data);
                return { ok: !failWrite };
            }
            assert.equal(route, '/api/worldinfo/get');
            const name = JSON.parse(opts.body).name;
            reads.push(name);
            return { ok: (!failVerify || reads.length === 1) && disk.has(name), json: async () => structuredClone(disk.get(name)) };
        },
        console: { error() {}, warn() {} },
    };
    const api = runInNewContext(helpers + patchHelper + '\n({equalBookSetting, changedBookFields, setLorebookSettings})', vm);
    return { ...api, disk, cache, original, writes, reads, state, rebinds, decisionClears:()=>decisionClears, nativeEdit: async () => { nativeEditor.entries[0].content='native after STLO'; disk.set('Book',structuredClone(nativeEditor)); } };
}

test('manager diffs nested data by value and leaves unchanged settings untouched', () => {
    const h = harness();
    const before = { priority: null, budget: 0, characterOverrides: { A: { priority: 3, orderAdjustment: 0 } } };
    const next = { priority: null, budget: 4000, characterOverrides: { A: { orderAdjustment: 0, priority: 3 } } };
    assert.deepEqual(JSON.parse(JSON.stringify(h.changedBookFields(before, next))), { budget: 4000 });
    assert.equal(h.equalBookSetting({ a: 1 }, { a: '1' }), false);
    assert.equal(h.equalBookSetting([1, 2], { 0: 1, 1: 2 }), false);
});

test('verified native save patches only changed STLO values, preserves lore and unknown settings', async () => {
    const h = harness();
    assert.equal(await h.setLorebookSettings('Book', { budget: 6000 }), true);
    assert.deepEqual(h.disk.get('Book').entries, h.original.entries);
    assert.deepEqual(h.disk.get('Book').stlo, { ...h.original.stlo, budget: 6000 });
    assert.deepEqual(h.writes, ['Book']);
    assert.deepEqual(h.reads, ['Book', 'Book']);
    assert.deepEqual(h.rebinds,['Book']);
    assert.equal(h.decisionClears(),1);
    await h.nativeEdit();
    assert.equal(h.disk.get('Book').entries[0].content,'native after STLO');
    assert.equal(h.disk.get('Book').stlo.budget,6000,'subsequent native edit preserves verified STLO budget');
    assert.equal(h.state.scanWorldSettings.size, 0);
    assert.equal(h.state.scanHasExplicitBudgets, false);
});

test('automatic memory recommendations add missing priority without replacing any saved priority',async()=>{
    for(const initialPriority of [undefined,null,5]){
        const h=harness();
        const data=structuredClone(h.original);
        delete data.stlo.budget;
        if(initialPriority===undefined) delete data.stlo.priority;
        else data.stlo.priority=initialPriority;
        h.disk.set('Book',data);h.cache.set('Book',structuredClone(data));
        const patch=await h.setLorebookSettings('Book',{budgetMode:'fixed',budget:6000,priority:4,memoryBudgetApplied:true},null,()=>true);
        assert.ok(patch);assert.equal(h.disk.get('Book').stlo.priority,initialPriority===undefined?4:initialPriority);
        assert.equal(h.disk.get('Book').stlo.budget,6000);
        assert.equal(await h.setLorebookSettings('Book',{budgetMode:'fixed',budget:6000,priority:2,memoryBudgetApplied:true},null,()=>true),false);
    }
});

test('silent native write failure is not reported as a successful save', async () => {
    const h = harness({ failWrite: true });
    assert.equal(await h.setLorebookSettings('Book', { budget: 6000 }), false);
    assert.deepEqual(h.disk.get('Book'), h.original);
    assert.equal(h.decisionClears(),0);
    assert.equal(h.cache.has('Book'), false);
    assert.equal(h.state.scanWorldSettings.size, 0);
});

test('verification failure evicts optimistic cache without deleting persisted data', async () => {
    const h = harness({ failVerify: true });
    assert.equal(await h.setLorebookSettings('Book', { budget: 6000 }), false);
    assert.equal(h.disk.get('Book').stlo.budget, 6000);
    assert.equal(h.cache.has('Book'), false);
});

test('missing books are not recreated by manager save', async () => {
    const h = harness();
    assert.equal(await h.setLorebookSettings('Missing', { budget: 6000 }), false);
    assert.deepEqual(h.writes, []);
    assert.deepEqual(h.reads, []);
});

test('stale rows cannot overwrite changes to the same fields saved elsewhere', async () => {
    const h = harness();
    const opened = structuredClone(h.original.stlo);
    h.disk.get('Book').stlo.budget = 3100;
    h.cache.set('Book', structuredClone(h.disk.get('Book')));
    assert.equal(await h.setLorebookSettings('Book', { budget: 6000 }, opened), false);
    assert.deepEqual(h.writes, []);
    assert.equal(h.disk.get('Book').stlo.budget, 3100);
    assert.equal(await h.setLorebookSettings('Book', { priority: 4 }, opened), true);
    assert.equal(h.disk.get('Book').stlo.budget, 3100);
    assert.equal(h.disk.get('Book').stlo.priority, 4);
});

test('Ordering waits for a same-page memory write and reads the fresh book inside the lane', async () => {
    const h = harness();
    let release, started;
    const gate = new Promise(resolve => { release = resolve; });
    const ready = new Promise(resolve => { started = resolve; });
    const memoryLane = (await import('../slothWriteLane.js?memory-books')).withSlothLorebookWriteLane;
    const memory = memoryLane('Book', async () => {
        started(); await gate;
        const next = structuredClone(h.disk.get('Book'));
        next.entries[1] = { uid: 1, content: 'new memory' };
        h.disk.set('Book', next); h.cache.set('Book', structuredClone(next));
    });
    await ready;
    const ordering = h.setLorebookSettings('Book', { budget: 4000 });
    await Promise.resolve();
    assert.deepEqual(h.reads, []);
    release(); await memory;
    assert.equal(await ordering, true);
    assert.equal(h.disk.get('Book').entries[1].content, 'new memory');
    assert.equal(h.disk.get('Book').stlo.budget, 4000);
});
test('pending native edits are rejected without erasing the cache or writing', async () => {
    const h = harness();
    h.cache.get('Book').entries[0].content = 'unsaved native edit';
    assert.equal(await h.setLorebookSettings('Book', { budget: 4000 }), false);
    assert.deepEqual(h.writes, []);
    assert.equal(h.cache.get('Book').entries[0].content, 'unsaved native edit');
    assert.deepEqual(h.disk.get('Book'), h.original);
});


test('unselected lorebook saves without reopening the editor or changing selection', async () => {
    const h=harness({selected:''});
    assert.equal(await h.setLorebookSettings('Book',{budget:2222}),true);
    assert.deepEqual(h.rebinds,[]);
    assert.equal(h.disk.get('Book').stlo.budget,2222);
});
test('selected-native helper refuses a newer cache and never loads placeholder book zero',async()=>{
    const cache=new Map([['Book',{entries:{1:{content:'newer'}}}]]);
    const persisted={entries:{1:{content:'saved'}}};
    assert.equal(selectedNativeWorld({getElementById:()=>({value:''})},['Book']),null);
    let calls=0;
    await assert.rejects(rebindNativeWorldAfterWrite('Book',persisted,{cache,selectedBook:()=> 'Book',showEditor:async()=>calls++,equal:(a,b)=>JSON.stringify(a)===JSON.stringify(b)}),/changed while saving/);
    assert.equal(calls,0);
    assert.equal(cache.get('Book').entries[1].content,'newer');
});

test('legacy global membership and exclusions do not leak; all native links remain visible',()=>{
    const available=new Set(['Core','Memory','Chatcity','Saved','Other']);
    const legacy={version:1,saved:['Saved','Memory'],excluded:['Core','Chatcity'],inspected:['Other'],order:['Saved','Core']};
    const index=createManagerBookIndex(legacy,'character:A.png');
    const linked=new Set(['Core','Chatcity']);
    assert.deepEqual(index.initial(available,linked),['Core','Chatcity']);
    assert.equal(index.remove('Core',linked),false);
    assert.equal(index.remember('Chatcity',linked),false);
    assert.equal(index.remember('Saved',linked),true);
    const snapshot=index.snapshot();
    assert.deepEqual(index.initial(available,linked),['Core','Chatcity','Saved']);
    const other=createManagerBookIndex(snapshot,'character:B.png');
    assert.deepEqual(other.initial(available,new Set(['Memory'])),['Memory']);
    assert.equal(other.remember('Other',new Set(['Memory'])),true);
    const merged=other.snapshot(snapshot);
    assert.deepEqual(createManagerBookIndex(merged,'character:A.png').initial(available,linked),['Core','Chatcity','Saved']);
    assert.deepEqual(createManagerBookIndex(merged,'group:123').initial(available,new Set(['Core','Memory'])),['Core','Memory']);
});
test('scoped order is persisted without registering unsaved extras or suppressing native links',()=>{
    const available=new Set(['Core','Memory','Saved','Draft']);
    const linked=new Set(['Core','Memory']);
    const index=createManagerBookIndex(null,'character:A.png');
    assert.equal(index.remember('Saved',linked),true);
    assert.equal(index.reorder(['Memory','Draft','Saved','Core']),true);
    assert.equal(index.reorder(['Memory','Draft','Saved','Core']),false);
    const reopened=createManagerBookIndex(index.snapshot(),'character:A.png');
    assert.deepEqual(reopened.initial(available,linked),['Memory','Saved','Core']);
    assert.equal(reopened.contains('Draft'),false);
    assert.equal(reopened.remove('Core',linked),false);
    assert.equal(reopened.remove('Saved',linked),true);
    assert.deepEqual(reopened.initial(available,linked),['Memory','Core']);
    assert.equal(reopened.remember('Saved',linked),true);
    assert.deepEqual(reopened.initial(available,linked),['Memory','Core','Saved']);
    assert.deepEqual(reopened.snapshot().scopes['character:A.png'].added,['Saved']);
});

test('reset removes only selected STLO metadata and refreshes the native editor', async()=>{
    const h=harness();
    const data={...h.original,otherExtension:{keep:true},stlo:{...h.original.stlo,alwaysOnPolicy:'exempt',jevReadingMode:'two-stage',vectorThreshold:.42,vectorThresholdEnabled:true,randomTrim:true,orderAdjustment:15}};
    h.disk.set('Book',structuredClone(data)); h.cache.set('Book',structuredClone(data));
    assert.equal(await h.setLorebookSettings('Book',null,data.stlo),true);
    const {stlo,...rest}=data;
    assert.deepEqual(h.disk.get('Book'),rest);
    assert.deepEqual(h.cache.get('Book'),rest);
    assert.deepEqual(h.writes,['Book']);
    assert.equal(h.decisionClears(),1);
    assert.equal(await h.setLorebookSettings('Book',null,{}),true);
    assert.deepEqual(h.writes,['Book'],'already-default book must not be rewritten');
    await h.nativeEdit();
    assert.equal(Object.hasOwn(h.disk.get('Book'),'stlo'),false);
});
test('reset respects newer settings edited elsewhere',async()=>{
    const h=harness();
    const changed={...h.original,stlo:{...h.original.stlo,budget:8000}};
    h.disk.set('Book',structuredClone(changed)); h.cache.set('Book',structuredClone(changed));
    assert.equal(await h.setLorebookSettings('Book',null,h.original.stlo),false);
    assert.deepEqual(h.writes,[]);
    assert.deepEqual(h.disk.get('Book'),changed);
});
test('failed reset write is not reported as successful',async()=>{
    const h=harness({failWrite:true});
    assert.equal(await h.setLorebookSettings('Book',null,h.original.stlo),false);
    assert.deepEqual(h.disk.get('Book'),h.original);
    assert.equal(h.decisionClears(),0);
});
