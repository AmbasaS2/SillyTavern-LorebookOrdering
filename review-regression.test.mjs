import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('./index.js',import.meta.url),'utf8');
const extract=name=>{
    const match=source.match(new RegExp('^(?:async )?function '+name+'\\([^]*?^}','m'));
    assert.ok(match,name);
    return match[0];
};
const key=e=>JSON.stringify([e.world,e.uid]);

test('new generation waits for older native vector pass without duplicating it',async()=>{
    const old={controller:new AbortController(),enabled:true,metrics:{active:false}};
    const next={controller:new AbortController(),enabled:true,metrics:{active:false}};
    let enter,release;
    const entered=new Promise(r=>enter=r), pending=new Promise(r=>release=r);
    const calls=[];
    const host={vectors_rearrangeChat:async chat=>{calls.push(chat[0]);if(chat[0]==='old'){enter();await pending;}}};
    const c={globalThis:host,performance,AbortSignal,Promise,old,next,stopGeneration(){},abortJevPreparation:async()=>{},prepareJevGeneration:async()=>{}};
    const api=new Function(...Object.keys(c),'let jevGeneration=old,nativeVectorPass=null,guardedVectorInterceptor=null; const isCurrentJev=r=>r===jevGeneration&&!r.controller.signal.aborted; '+extract('waitForPriorNativeVectorPass')+'\n'+extract('guardNativeVectorInterceptor')+'\nguardNativeVectorInterceptor(); return {start:(name)=>globalThis.vectors_rearrangeChat([name],100,()=>{},"normal"),switchRun:()=>{old.controller.abort();jevGeneration=next;},wait:()=>waitForPriorNativeVectorPass(next)};')(...Object.values(c));
    const first=api.start('old');await entered;api.switchRun();
    let passed=false;const waiter=api.wait().then(value=>{passed=value;});
    await Promise.resolve();assert.equal(passed,false);
    const second=api.start('new');
    await Promise.resolve();assert.deepEqual(calls,['old']);
    release();await Promise.all([first,waiter,second]);
    assert.equal(passed,true);assert.deepEqual(calls,['old','new']);
});

test('vector receipt restricts only exact native split-threshold activations and rejects stale hits',()=>{
    const hash=s=>[...String(s)].reduce((n,c)=>n*31+c.charCodeAt(0)|0,0);
    const raw=[{world:'A',uid:1,content:'same lore'},{world:'B',uid:2,content:'same lore'},{world:'C',uid:3,content:'@@activate\nsame lore'}];
    const hits=new Set([hash('same lore')]);
    const makePass=()=>({run:{},snapshot:raw,receipt:{hashes:hits,groups:new Map([['world_'+hash('A'),.2],['world_'+hash('B'),.8],['world_'+hash('C'),.2]]),groupHits:new Map([[.2,hits],[.8,new Set()]])}});
    const scope={nativeVectorPass:makePass(),getStringHash:hash,isCurrentJev:()=>true};
    const restrict=vm.runInNewContext(extract('vectorScanBody')+'\n'+extract('restrictNativeVectorActivations')+'\nrestrictNativeVectorActivations',scope);
    const native=raw.map(e=>({...e,content:'same lore',hash:1,decorators:[]}));
    const unrelated=[native[1]];
    restrict(unrelated);assert.equal(unrelated.length,1,'unrelated force event must not be changed');
    const all=[...native];restrict(all);assert.deepEqual(all.map(e=>e.world),['A','C']);
    scope.nativeVectorPass=makePass();scope.isCurrentJev=()=>false;
    const stale=[...native];restrict(stale);assert.equal(stale.length,0);
});

function scanHarness(){
    let callback;
    const errors=[];
    const c={Map,Set,WeakMap,EXTENSION_STATE:{scanWorldSettings:new Map([['A',{budget:1}],['B',{budget:100}]]),scanBudgetWorlds:new Set(['A','B']),scanHasExplicitBudgets:true},jevGeneration:null,getProtectAlwaysOn:()=>false,calculateLorebookBudget:async s=>s.budget,calculateTotalWIBudget:()=>100,jevEntryKey:key,countBudgetEntry:async e=>e.content.length,eventSource:{on(_e,fn){callback=fn}},event_types:{WORLDINFO_SCAN_DONE:'scan'},eventListeners:[],stloWorldInfo:{scan_state:{NONE:0,RECURSION:2},world_info_min_activations:0},stloDebug(){},console:{warn(...a){errors.push(a)}}};
    const register=new Function(...Object.keys(c),extract('registerPerLoopBudgetTrimmer')+'\nreturn registerPerLoopBudgetTrimmer;')(...Object.values(c));register();
    return {scan:args=>callback(args),errors,host:c.stloWorldInfo};
}
const scanArgs=(entries,successful,text,next=2)=>({activated:{entries:new Map(entries.map(e=>[key(e),e])),text},sortedEntries:entries,state:{next},new:{successful},budget:{current:100},recursionDelay:{currentLevel:0,availableLevels:[]}});

test('discarded-only recursion removes exact budget text and stops plain extra pass',async()=>{
    const h=scanHarness(),a={world:'A',uid:1,content:'discarded keyword'};
    const args=scanArgs([a],[a],a.content+'\n');
    await h.scan(args);assert.equal(args.activated.entries.size,0);assert.equal(args.activated.text,'');assert.equal(args.state.next,0);assert.deepEqual(h.errors,[]);
});

test('mixed recursion preserves retained identical text, delayed scans and unowned text',async()=>{
    const h=scanHarness(),a={world:'A',uid:1,content:'same keyword'},b={world:'B',uid:1,content:'same keyword'};
    let args=scanArgs([a,b],[a,b],a.content+'\n'+b.content+'\n');
    await h.scan(args);assert.equal(args.activated.text,b.content+'\n');assert.equal(args.state.next,2);
    assert.deepEqual([...args.activated.entries.keys()],[key(b)]);
    args=scanArgs([a],[a],a.content+'\n');args.recursionDelay.availableLevels=[2];
    await h.scan(args);assert.equal(args.state.next,2);assert.equal(args.activated.text,'');
    args=scanArgs([a],[a],'another extension supplied text\n');
    await h.scan(args);assert.equal(args.activated.text,'another extension supplied text\n');assert.equal(args.state.next,2);
    assert.deepEqual(h.errors,[]);
});

test('native receipt correction reuses the existing force-activation listener',()=>{
    const setup=extract('setupEventHandlers');
    assert.match(setup,/eventSource\.makeFirst\(event_types\.WORLDINFO_FORCE_ACTIVATE, rememberForcedEntries\)/);
    assert.doesNotMatch(setup,/eventSource\.(?:on|makeFirst)\(event_types\.WORLDINFO_FORCE_ACTIVATE, restrictNativeVectorActivations\)/);
    assert.match(extract('rememberForcedEntries'),/restrictNativeVectorActivations\(entries\)/);
});
