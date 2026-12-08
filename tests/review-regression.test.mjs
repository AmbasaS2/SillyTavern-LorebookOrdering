import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {fitJevRecall,jevEntryKey,isDefinitelyInactiveConstant} from '../jevRecall.mjs';
const source=readFileSync(new URL('../index.js',import.meta.url),'utf8');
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

function scanHarness({budgets={A:1,B:100}, count, speaker=null}={}){
    let callback, reads=0, counts=0;
    const errors=[];
    const books=new Map(Object.entries(budgets).map(([world,budget])=>[world,{stlo:typeof budget==='object'?budget:{budgetMode:'fixed',budget}}]));
    const c={Map,Set,WeakMap,EXTENSION_NAME:'stlo',EXTENSION_STATE:{currentSpeakingCharacter:speaker,scanWorldSettings:new Map(),scanBudgetWorlds:new Set(),scanHasExplicitBudgets:false},jevGeneration:null,getProtectAlwaysOn:()=>false,getCachedLorebook:world=>{reads++;return books.get(world);},calculateLorebookBudget:async s=>s.budgetMode==='fixed'?s.budget:null,calculateTotalWIBudget:()=>100,jevEntryKey:key,countBudgetEntry:async e=>{counts++;return count?count(e):e.content.length;},eventSource:{on(_e,fn){callback=fn}},event_types:{WORLDINFO_SCAN_DONE:'scan'},eventListeners:[],stloWorldInfo:{scan_state:{NONE:0,RECURSION:2},world_info_min_activations:0},stloDebug(){},console:{warn(...a){errors.push(a)}}};
    const register=new Function(...Object.keys(c),extract('registerPerLoopBudgetTrimmer')+'\nreturn registerPerLoopBudgetTrimmer;')(...Object.values(c));register();
    return {scan:args=>callback(args),errors,host:c.stloWorldInfo,books,state:c.EXTENSION_STATE,counts:()=>({reads,counts})};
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

test('inactive constant filters do not reserve or tokenize lore that native conditions reject',async()=>{
    const base={world:'A',uid:1,constant:true,content:'constant'};
    const inactive=[
        {...base,characterFilter:{names:['Other']}},
        {...base,characterFilter:{names:['Mara'],isExclude:true}},
        {...base,characterFilter:{tags:['tag-2']}},
        {...base,triggers:['swipe']},
        {...base,decorators:['@@dont_activate']},
    ];
    const pick={world:'A',uid:2,content:'relevant'};
    const activationContext={type:'normal',characterName:'Mara',tags:['tag-1']};
    for(const constant of inactive){
        const counts=[];
        const opts={budget:100,worldInfoBudget:100,bookBudgets:new Map(),activationContext,countTokens:async()=>20,countEntryTokens:async e=>{counts.push(e.uid);return e.constant?95:20;}};
        const result=await fitJevRecall([constant,pick],new Set(['A']),[jevEntryKey(pick)],opts);
        assert.deepEqual([...result.keys()],[jevEntryKey(pick)]);
        assert.deepEqual(counts,[2]);
    }
    const active={...base,characterFilter:{names:['Mara']}};
    assert.equal(isDefinitelyInactiveConstant(active,activationContext),false);
    assert.equal(isDefinitelyInactiveConstant({...base,characterFilter:{tags:['unknown']}},{type:'normal'}),false);
    assert.equal(isDefinitelyInactiveConstant({...base,decorators:['@@activate','@@dont_activate']},activationContext),false);
    const result=await fitJevRecall([active,pick],new Set(['A']),[jevEntryKey(pick)],{budget:100,worldInfoBudget:100,bookBudgets:new Map(),activationContext,countTokens:async()=>20,countEntryTokens:async e=>e.constant?95:20});
    assert.equal(result.size,0,'an eligible constant keeps its reservation');
});

test('one native pass does not remove books from its subsequent concurrent entries load',async()=>{
    const run={enabled:true,options:{mode:'all'},selection:{worlds:new Set(['A']),accepted:new Map()}};
    const pass={run,scanClaimed:false,snapshot:null};
    const scope={jevGeneration:run,nativeVectorPass:pass,EXTENSION_STATE:{currentSpeakingCharacter:null,scanWorldSettings:new Map()},getCurrentChatId:()=> 'chat',eventSource:{makeFirst(){}},extension_settings:{vectors:{}},applyPriorityOrdering:async()=>true,isCurrentJev:r=>r===run,isJevCandidate:()=>true,console};
    const handle=new Function(...Object.keys(scope),extract('loreArrays')+'\n'+extract('omitJevVectorCollections')+'\n'+extract('handleWorldInfoEntriesLoaded')+'\nreturn handleWorldInfoEntriesLoaded;')(...Object.values(scope));
    const data=()=>({globalLore:[{world:'A',uid:1,content:'managed',vectorized:true},{world:'B',uid:1,content:'native'}],characterLore:[],chatLore:[],personaLore:[]});
    const native=data(),other=data();
    await Promise.all([handle(native),handle(other)]);
    assert.deepEqual(native.globalLore.map(e=>e.world),['B']);
    assert.deepEqual(other.globalLore.map(e=>e.world),['A','B']);
    assert.deepEqual(pass.snapshot.map(e=>e.world),['B']);
});

test('async budget trimming retains both original caps through another scan and settings edit',async()=>{
    let release,entered;
    const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);
    const h=scanHarness({budgets:{A:1,B:1,C:100},count:async e=>{if(e.world==='A'){entered();await gate;}return e.content.length;}});
    const a={world:'A',uid:1,content:'six123'},b={world:'B',uid:1,content:'six123'};
    const args=scanArgs([a,b],[a,b],'',0);
    const pending=h.scan(args);await started;
    h.books.set('B',{stlo:{budgetMode:'fixed',budget:100}});
    h.state.scanWorldSettings=new Map([['C',{budgetMode:'fixed',budget:100}]]);
    h.state.scanBudgetWorlds=new Set(['C']);
    await h.scan(scanArgs([{world:'C',uid:1,content:'other'}],[],'',0));
    release();await pending;
    assert.equal(args.activated.entries.size,0);
    assert.equal(b.disable,true);
    assert.deepEqual(h.errors,[]);
});

test('recursive budget snapshot keeps captured speaker settings without rereading books',async()=>{
    const h=scanHarness({speaker:'Mara',budgets:{A:{budgetMode:'fixed',budget:100,characterOverrides:{Mara:{budgetMode:'fixed',budget:4},Nora:{budgetMode:'fixed',budget:100}}}}});
    const a={world:'A',uid:1,content:'one'},b={world:'A',uid:2,content:'two'};
    const sorted=[a,b];
    const first=scanArgs([a],[a],a.content+'\n');first.sortedEntries=sorted;
    await h.scan(first);
    h.state.currentSpeakingCharacter='Nora';
    h.books.set('A',{stlo:{budgetMode:'fixed',budget:100}});
    first.activated.entries.set(key(b),b);first.state.next=0;first.new.successful=[b];
    await h.scan(first);
    assert.deepEqual([...first.activated.entries.values()].map(e=>e.uid),[1]);
    assert.equal(h.counts().reads,1);
    assert.deepEqual(h.errors,[]);
});

test('large default-budget scan performs one scalar lookup per book, no tokenization or additional scan',async()=>{
    const budgets=Object.fromEntries(Array.from({length:20},(_,i)=>['Book'+i,{budgetMode:'default'}]));
    const h=scanHarness({budgets});
    const sorted=Array.from({length:20000},(_,i)=>({world:'Book'+i%20,uid:i,content:'fixture'}));
    const args=scanArgs(sorted.slice(0,20),[],'',0);args.sortedEntries=sorted;
    await h.scan(args);
    assert.equal(args.activated.entries.size,20);
    assert.deepEqual(h.counts(),{reads:20,counts:0});
    assert.deepEqual(h.errors,[]);
});
