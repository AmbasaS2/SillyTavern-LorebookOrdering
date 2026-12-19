import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as recall from '../jevRecall.mjs';
import * as metrics from '../jevMetrics.mjs';
import { markStloPopup } from '../stloPopupLayout.mjs';

const source = readFileSync(new URL('../index.js',import.meta.url),'utf8');
const entry = (world,uid,content,extra={}) => ({world,uid,content,key:['lantern'],comment:world+uid,order:100,constant:false,...extra});
const raw = [
    entry('A',1,'Relevant vector memory',{vectorized:true}),
    entry('A',2,'Relevant keyword memory'),
    entry('B',1,'Unmatched memory'),
    entry('B',2,'Always on',{constant:true}),
    entry('C',1,'Excluded native keyword'),
];
const endpoint='https://nano-gpt.com/api/subscription/v1';
const profile={id:'nano',api:'custom','api-url':endpoint,'secret-id':'test-only'};
function harness({mode='all',enabled=true,vectors=true,responses=[1],decisions,failures=0,sizeFailures=0,failAt=0,entries=raw,chatText='lantern',extraVectors=false,strategy=0,wiBudget=10000,scores={},receiptMode=false,adaptiveThreshold,emptyHits=false,partialInjection=false,partialAnswers,jevBudget=1000,companionMode,group=false,endDuringJev=false,endBeforeVector=false,stopDuringJev=false,readingMode}={}) {
    const listeners=new Map();
    const counters={jev:0,vector:0,preview:0,sorted:0,abort:0,stop:0,popup:0,domWrites:0,token:0};
    const events=new Proxy({}, {get:(_,key)=>key});
    const eventSource={
        on(k,f){if(!listeners.has(k))listeners.set(k,[]);listeners.get(k).push(f);},
        once(){},
        off(k,f){listeners.set(k,(listeners.get(k)||[]).filter(x=>x!==f));},
        async emit(k,...args){for(const fn of [...(listeners.get(k)||[])])await fn(...args);},
    };
    const settings={stlo:{jevByCharacter:{'avatar.png':enabled},jevOptions:{mode,adaptiveThreshold,partialInjection,readingMode},jevProfileId:'nano',jevBudget},
        connectionManager:{profiles:[profile]},vectors:{enabled_world_info:vectors,enabled_chats:extraVectors,enabled_files:extraVectors},disabledExtensions:[]};
    const books=new Map([['A',{stlo:{}}],['B',{stlo:{}}],['C',{stlo:{jevExclude:true}}]]);
    let chatId='chat1';
    const ctx={groupId:group?'group-one':null,chatMetadata:{timedWorldInfo:{sticky:{a:1}}},extensionPrompts:{'3_vectors':{value:'old'},'4_vectors_data_bank':{value:'old'},note:{value:'original'}},chat:[{name:'User',mes:chatText}]};
    const force=new Map();
    const batches=[], vectorKeys=[], receipts=[], connections=[];
    let activated=[];
    eventSource.on(events.WORLDINFO_FORCE_ACTIVATE,entries=>{for(const e of entries)force.set(recall.jevEntryKey(e),e);});
    const elements=new Map();
    const makeNode=()=>{
        const attrs=new Map();
        return {dataset:{},title:'',children:[],parentElement:null,
            get nextElementSibling(){return this.parentElement?.children[this.parentElement.children.indexOf(this)+1]??null;},
            append(...children){for(const child of children)this.insertBefore(child,null);},
            appendChild(child){this.append(child);},
            replaceChildren(...children){while(this.children.length)this.children[0].remove();this.append(...children);},
            prepend(...children){for(const child of children.reverse())this.insertBefore(child,this.children[0]??null);},
            insertBefore(child,anchor){
                if(child.parentElement)child.parentElement.children.splice(child.parentElement.children.indexOf(child),1);
                this.children.splice(anchor?this.children.indexOf(anchor):this.children.length,0,child);
                child.parentElement=this;if(child.id)elements.set(child.id,child);counters.domWrites++;
            },
            remove(){if(this.parentElement)this.parentElement.children.splice(this.parentElement.children.indexOf(this),1);this.parentElement=null;elements.delete(this.id);counters.domWrites++;},
            addEventListener(){},getAttribute(k){return attrs.get(k);},setAttribute(k,v){attrs.set(k,v);counters.domWrites++;}};
    };
    elements.set('extensionTopBar',makeNode());
    const doc={getElementById:id=>elements.get(id)||null,createElement:makeNode,head:makeNode()};
    const popupResponses=[...responses];
    let lastPopupPanel=null;
    class Popup { constructor(_panel,_type,_input,opts){this.opts=opts;this.dlg={classList:{add(){}}};lastPopupPanel=_panel;} async show(){counters.popup++;return popupResponses.shift()??0;} async completeCancelled(){} }
    const sandbox={
        ...recall,...metrics,markStloPopup,Map,Set,Array,Object,Promise,URL,AbortController,AbortSignal,structuredClone,performance,
        main_api:'openai',stloTokenizers:{getTokenizerModel:()=> 'fixture-tokenizer'},
        eventSource,event_types:events,extension_settings:settings,document:doc,Popup,POPUP_TYPE:{CONFIRM:2,TEXT:1},NOTE_MODULE_NAME:'note',
        characters:[{avatar:'avatar.png'},{avatar:'other.png'}],this_chid:0,getCurrentChatId:()=>chatId,getContext:()=>ctx,
        getTokenCountAsync:async s=>{counters.token++;return s.length;},getRequestHeaders:()=>({}),getMaxContextSize:()=>10000,world_info_character_strategy:strategy,world_info_insertion_strategy:{evenly:0,character_first:1,global_first:2},
        getCharacterCardFields:()=>({}),world_info:{},getCharaFilename:()=> 'avatar',world_info_budget:100,world_info_budget_cap:0,world_info_include_names:false,
        stloWorldInfo:{}, user_avatar:'test-persona.png', worldInfoCache:books,world_names:[...books.keys()],selected_world_info:[...books.keys()],power_user:{},METADATA_KEY:'world',
        translate:t=>t,console:{warn(){},error(){},info(){},debug(){}},toastr:{error(){}},
        stopGeneration(){counters.stop++;void eventSource.emit(events.GENERATION_STOPPED);},
        getSortedEntries:async()=>{
            counters.sorted++;
            const data={globalLore:[],characterLore:[],chatLore:[],personaLore:[]};
            for(const e of structuredClone(entries)) data[e.source || 'globalLore'].push(e);
            await eventSource.emit(events.WORLDINFO_ENTRIES_LOADED,data);
            const sort=arr=>arr.sort((a,b)=>(b.order??100)-(a.order??100));
            const rest=strategy===1?[...sort(data.characterLore),...sort(data.globalLore)]:strategy===2?[...sort(data.globalLore),...sort(data.characterLore)]:sort([...data.globalLore,...data.characterLore]);
            return [...sort(data.chatLore),...sort(data.personaLore),...rest];
        },
        checkWorldInfo:async()=>{
            counters.preview++;
            const entries=await sandbox.getSortedEntries();
            const matches=entries.filter(e=>e.constant||(!emptyHits&&(e.uid===2&&e.world==='A'||force.has(recall.jevEntryKey(e))))||e.world==='C');
            ctx.extensionPrompts.note.value='preview-modified';
            ctx.chatMetadata.timedWorldInfo={sticky:{preview:1}};
            await eventSource.emit(events.WORLDINFO_SCAN_DONE,{new:{all:matches},activated:{entries:new Map()},state:{next:0}});
            force.clear();
        },
        requestJevRecall:async(prepared,connection)=>{
            counters.jev++;
            connections.push(connection);
            batches.push([...prepared.candidates.keys()]);
            if (endDuringJev) await eventSource.emit(events.GENERATION_ENDED);
            if (stopDuringJev) await eventSource.emit(events.GENERATION_STOPPED);
            if(counters.jev<=sizeFailures)throw new recall.JevInputLimitError('Jev rejected the input size.');
            if(counters.jev<=failures||counters.jev===failAt)throw Error('Jev is unavailable (503).');
            if(partialAnswers){
                const answers=Object.fromEntries([...prepared.candidates].map(([id,key])=>[id,{choice:!decisions||decisions.includes(key)?'include':'skip',probabilities:{include:scores[key]??.9}}]));
                if(partialAnswers!=='missing')for(const [id,plan] of prepared.partialPlans??[]){
                    answers[id]={choice:'passages',probabilities:{passages:partialAnswers==='low'?.5:.96}};
                    plan.paragraphs.forEach((_,i)=>answers[plan.prefix+(i+1)]={choice:[1,3,7].includes(i+1)?'keep':'omit'});
                }
                return recall.requestJevRecall(prepared,recall.getNanoJevConnection(profile),{},undefined,async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({answers})}}],usage:{prompt_tokens:100}})}));
            }
            return { decisions:[...prepared.candidates.values()].filter(key=>!decisions||decisions.includes(key)).map(key=>({key,score:scores[key]??.9})), inputTokens:100 };
        },
    };
    sandbox.globalThis=sandbox;
    if (receiptMode) sandbox.STWII={recordStloJevRecall:(lists, keys)=>{
        receipts.push({lists,keys:[...keys]});
        if (receiptMode==='throw') throw Error('optional viewer failed');
    }};
    const companionCache=new Map();let companionCalls=0,companionTokenizations=0;
    if(companionMode)sandbox.STWII={...(sandbox.STWII??{}),loreTokenCountV1:{apiVersion:companionMode==='incompatible'?2:1,async count(text){
        companionCalls++;
        if(companionMode==='throw')throw Error('viewer failed');
        if(companionMode==='null')return null;
        if(!companionCache.has(text)){companionTokenizations++;companionCache.set(text,text.length);}
        return companionCache.get(text);
    }}};
    sandbox.vectors_rearrangeChat=async()=>{
        if(!vectors)return;
        counters.vector++;
        const entries=await sandbox.getSortedEntries();
        const hits=entries.filter(e=>e.vectorized);
        vectorKeys.push(...hits.map(recall.jevEntryKey));
        if(extraVectors) {
            ctx.extensionPrompts['3_vectors']={value:'native chat recall'};
            ctx.extensionPrompts['4_vectors_data_bank']={value:'native file recall'};
        }
        await eventSource.emit(events.WORLDINFO_FORCE_ACTIVATE,hits);
    };
    const code=source.replace(/^import .*?;\s*$/gm,'').replace('import.meta.url',JSON.stringify('file:///stlo/index.js'));
    runInNewContext(code+'\nsetupEventHandlers(); registerBudgetEnforcementHandlers(); registerPerLoopBudgetTrimmer();\n globalThis.testApi={startJevGeneration,currentJevReport,stopJevGeneration,setCharacterJevRecall,renderJevReport,reportNode};',sandbox);
    async function generate({dryRun=false}={}){
        await eventSource.emit(events.GENERATION_STARTED,'normal',{},dryRun);
        if(!dryRun)companionCache.clear();
        if(dryRun)return;
        const abort=()=>{counters.abort++;};
        await sandbox.stlo_jevInterceptor(ctx.chat,10000,abort,'normal');
        if (endBeforeVector) await eventSource.emit(events.GENERATION_ENDED);
        if(!counters.abort&&vectors)await sandbox.vectors_rearrangeChat(ctx.chat,10000,abort,'normal');
        if(counters.abort)return;
        const entries=await sandbox.getSortedEntries();
        // Simulate native activation and its early budget cutoff, then
        // run the real extension's structural final-scan handler.
        const active=new Map();
        let used=0, overflow=false;
        for(const e of entries) {
            if(e.disable||!(e.content.startsWith('@@activate')||e.constant||e.world==='C'||force.has(recall.jevEntryKey(e)))) continue;
            const copy={...e,content:e.content.replace(/^@@activate\n/,''), decorators:e.content.startsWith('@@activate\n')?['@@activate']:[]};
            const cost=copy.content.length+1;
            if(!copy.ignoreBudget && (overflow||used+cost>wiBudget)) {overflow=true;continue;}
            used+=cost;
            active.set(recall.jevEntryKey(copy),copy);
        }
        await eventSource.emit(events.WORLDINFO_SCAN_DONE,{activated:{entries:active},sortedEntries:entries,state:{next:0},budget:{current:wiBudget}});
        activated=[...active.values()];
        await eventSource.emit(events.WORLD_INFO_ACTIVATED,activated);
        return entries;
    }
    return {makeNode,generate,counters,ctx,force,settings,books,batches,vectorKeys,receipts,connections,companionStats:()=>({calls:companionCalls,tokenizations:companionTokenizations}),companionCount:text=>sandbox.STWII?.loreTokenCountV1?.count(text),setSpeaker:id=>eventSource.emit(events.GROUP_MEMBER_DRAFTED,id),changeChat:async id=>{chatId=id;await eventSource.emit(events.CHAT_CHANGED,id);},bridge:()=>sandbox.STLOMemoryMetrics,setViewer:viewer=>{sandbox.STWII=viewer;sandbox.STLOTopBar.sync();},end:()=>eventSource.emit(events.GENERATION_ENDED),stop:()=>eventSource.emit(events.GENERATION_STOPPED),hostActivation:entries=>eventSource.emit(events.WORLD_INFO_ACTIVATED,entries),setTokenizer:model=>{sandbox.stloTokenizers.getTokenizerModel=()=>model;},activated:()=>activated,setChoice:(avatar,choice)=>sandbox.testApi.setCharacterJevRecall(settings.stlo,avatar,choice),report:()=>sandbox.testApi.currentJevReport(),openReport:()=>{const node=sandbox.testApi.reportNode(null,'div','stlo-jev-report');sandbox.testApi.renderJevReport(node);return node;},elements};
}

test('all-mode replaces managed world-vector collections while preserving native vector pass',async()=>{
    const h=harness();
    const entries=await h.generate();
    assert.equal(h.counters.jev,1);
    assert.equal(h.counters.vector,1);
    assert.deepEqual(h.vectorKeys,[]);
    assert.equal(h.counters.preview,0);
    assert.equal(h.counters.abort,0);
    assert.equal(entries.filter(e=>e.content.startsWith('@@activate')).length,3);
    assert.equal(entries.find(e=>e.world==='C').content,'Excluded native keyword');
    assert.equal(h.ctx.extensionPrompts['3_vectors'].value,'old');
    assert.equal(h.report().injected,3);
    assert.equal(h.elements.has('stlo-jev-topbar'),true);
});

test('direct profile uses the same generation path without extra requests and is isolated from NanoGPT cache',async()=>{
    const h=harness();
    await h.generate();
    assert.equal(h.counters.jev,1);
    await h.end();
    const direct={id:'direct',api:'custom','api-url':'https://api.typesafe.ai/v1/systemone','secret-id':'direct-vault'};
    h.settings.connectionManager.profiles.push(direct);
    h.settings.stlo.jevProfileId=direct.id;
    await h.generate();
    assert.equal(h.counters.jev,2);
    assert.equal(h.connections[1].provider,'typesafe');
    assert.equal(h.connections[1].secretId,'direct-vault');
    assert.equal(h.report().injected,3);
    await h.end();
    h.settings.stlo.jevProfileId='nano';
    await h.generate();
    assert.equal(h.counters.abort,0);
    assert.equal(h.report().injected,3);
    assert.ok(h.connections.every(c=>c?.provider==='typesafe' ? c.secretId==='direct-vault' : c.endpoint===endpoint));
});

test('Dedicated direct mode preserves the previous profile and separates key identities',async()=>{
    const h=harness();
    h.settings.stlo.jevConnectionMode='direct';
    h.settings.stlo.jevDirectSecretId='dedicated-vault';
    await h.generate();
    assert.equal(h.counters.jev,1);
    assert.equal(h.connections[0].secretId,'dedicated-vault');
    assert.equal(h.connections[0].provider,'typesafe');
    assert.equal(h.settings.stlo.jevProfileId,'nano');
    await h.end();
    h.settings.stlo.jevDirectSecretId='replacement-vault';
    await h.generate();
    assert.equal(h.counters.jev,2);
    assert.equal(h.connections[1].secretId,'replacement-vault');
    await h.end();
    h.settings.stlo.jevConnectionMode='profile';
    await h.generate();
    assert.equal(h.counters.jev,3);
    assert.equal(h.connections[2].endpoint,endpoint);
    const missing=harness({responses:[0]});
    missing.settings.stlo.jevConnectionMode='direct';
    assert.equal(await missing.generate(),undefined);
    assert.equal(missing.counters.jev,0);
    assert.equal(missing.counters.abort,1);
});

test('report shortcut uses the scale immediately after Memory Books and before the fallback close icon',async()=>{
    const h=harness(),bar=h.elements.get('extensionTopBar');
    const close={id:'extensionTopBarCloseChat'};
    bar.append(close);
    await h.generate();
    const report=h.elements.get('stlo-jev-topbar');
    assert.match(report.className,/fa-scale-balanced/);
    assert.equal(report.nextElementSibling,close);
    const jobs=Object.assign(h.makeNode(),{id:'stmb-jobs-topbar'});
    bar.insertBefore(jobs,report);
    await h.generate();
    assert.deepEqual(bar.children.map(x=>x.id),[jobs.id,report.id,close.id]);
});

test('filtered mode reuses one vector pass and one candidate scan; restores native transient state',async()=>{
    const h=harness({mode:'filtered'});
    const entries=await h.generate();
    assert.equal(h.counters.vector,1);
    assert.equal(h.counters.preview,1);
    assert.equal(h.counters.jev,1);
    assert.equal(h.counters.abort,0);
    assert.equal(entries.filter(e=>e.content.startsWith('@@activate')).length,2);
    assert.equal(entries.some(e=>e.world==='B'&&e.uid===1),false);
    assert.equal(h.ctx.extensionPrompts.note.value,'original');
    assert.deepEqual(h.ctx.chatMetadata.timedWorldInfo,{sticky:{a:1}});
    assert.equal(h.report().candidates,2);
});

test('retry is explicit, reuses candidates and does not rerun vector or keyword search',async()=>{
    const h=harness({mode:'filtered',failures:1,responses:[1]});
    await h.generate();
    assert.equal(h.counters.jev,2);
    assert.equal(h.counters.vector,1);
    assert.equal(h.counters.preview,1);
    assert.equal(h.counters.popup,1);
    assert.equal(h.counters.abort,0);
    assert.equal(h.report().requests,2);
});

test('cancel after Jev error prevents reply and never automatically retries',async()=>{
    const h=harness({mode:'filtered',failures:1,responses:[0]});
    assert.equal(await h.generate(),undefined);
    assert.equal(h.counters.jev,1);
    assert.equal(h.counters.popup,1);
    assert.equal(h.counters.abort,1);
    assert.equal(h.counters.stop,1);
    assert.equal(h.force.size,0);
    assert.equal(h.report().phase,'cancelled');
});

test('disabled and dry-run generations do not call Jev or create its top bar UI',async()=>{
    const h=harness({enabled:false});
    await h.generate();
    assert.equal(h.counters.jev,0);
    assert.equal(h.counters.preview,0);
    assert.equal(h.counters.vector,1);
    assert.equal(h.elements.has('stlo-jev-topbar'),false);
    const dry=harness();
    await dry.generate({dryRun:true});
    assert.equal(dry.counters.jev,0);
    assert.equal(dry.counters.domWrites,0);
});

test('new recall paths use no DOM observer, polling or animation loop',()=>{
    assert.doesNotMatch(source,/\b(?:MutationObserver|ResizeObserver|IntersectionObserver|setInterval)\s*\(/);
});


test('character Jev choice is independent of other characters and book settings', async()=>{
    const h=harness({enabled:false});
    h.setChoice('other.png','on');
    h.setChoice('avatar.png','on');
    assert.equal(h.settings.stlo.jevByCharacter['other.png'],true);
    assert.equal(h.settings.stlo.jevByCharacter['avatar.png'],true);
    assert.equal(h.books.get('C').stlo.jevExclude,true);
    await h.generate();
    assert.equal(h.counters.jev,1);
    h.setChoice('avatar.png','off');
    assert.equal(h.settings.stlo.jevByCharacter['avatar.png'],false);
    assert.equal(h.settings.stlo.jevByCharacter['other.png'],true);
    const off=harness();
    off.setChoice('avatar.png','off');
    await off.generate();
    assert.equal(off.counters.jev,0);
});

test('unset single characters are off even if books have legacy opt-ins', async()=>{
    const h=harness();
    h.books.get('A').stlo.jevRecall=true;
    delete h.settings.stlo.jevByCharacter['avatar.png'];
    h.setChoice('other.png','on');
    await h.generate();
    assert.equal(h.counters.jev,0);
    assert.equal(h.counters.vector,1);
    assert.equal(h.books.get('A').stlo.jevRecall,true);
    assert.equal(h.settings.stlo.jevByCharacter['other.png'],true);
});

test('group chats retain book-level Jev opt-ins', async()=>{
    const h=harness({enabled:false});
    h.ctx.groupId='group';
    h.books.get('A').stlo.jevRecall=true;
    const entries=await h.generate();
    assert.equal(h.counters.jev,1);
    assert.equal(entries.some(e=>e.world==='B'&&e.uid===1&&e.content.startsWith('@@activate')),false);
    assert.equal(h.books.get('A').stlo.jevRecall,true);
});

test('single-request preference uses one direct long batch, separates cache mode, and splits only on a size rejection',async()=>{
    const entries=Array.from({length:10},(_,i)=>entry('A',i+1,'memory '.repeat(5000)));
    const h=harness({entries,wiBudget:1000000,jevBudget:1000000});
    h.settings.stlo.jevConnectionMode='direct';
    h.settings.stlo.jevDirectSecretId='fixture-vault';
    await h.generate();
    const normalCalls=h.counters.jev;
    assert.ok(normalCalls>1);
    await h.end();
    h.settings.stlo.jevOptions.requestMode='single';
    await h.generate();
    assert.equal(h.counters.jev,normalCalls+1);
    assert.equal(h.batches.at(-1).length,entries.length);
    await h.end();
    const failed=harness({entries,sizeFailures:1,wiBudget:1000000,jevBudget:1000000});
    failed.settings.stlo.jevConnectionMode='direct';
    failed.settings.stlo.jevDirectSecretId='fixture-vault';
    failed.settings.stlo.jevOptions.requestMode='single';
    await failed.generate();
    assert.equal(failed.counters.jev,3);
    assert.equal(failed.counters.popup,0);
    assert.deepEqual([...failed.batches[1],...failed.batches[2]],failed.batches[0]);
    assert.equal(failed.report().unassessed,0);
    const nano=harness({entries,wiBudget:1000000,jevBudget:1000000});
    nano.settings.stlo.jevOptions.requestMode='single';
    await nano.generate();
    assert.equal(nano.counters.jev,normalCalls);
});

test('explicit provider size failure splits only the rejected batch and uses no retry popup',async()=>{
    const h=harness({sizeFailures:1});
    const result=await h.generate();
    assert.equal(h.counters.jev,3);
    assert.equal(h.counters.popup,0);
    assert.deepEqual([...h.batches[1],...h.batches[2]],h.batches[0]);
    assert.equal(h.report().unassessed,0);
    assert.equal(h.report().completedBatches,2);
    assert.equal(h.report().actualInputTokens,200);
    assert.equal(result.filter(e=>e.content.startsWith('@@activate')).length,3);
});

test('failure in later batch retries only that batch; cancelling never injects partial selections',async()=>{
    const retry=harness({sizeFailures:1,failAt:3,responses:[1]});
    assert.ok(await retry.generate());
    assert.equal(retry.counters.jev,4);
    assert.deepEqual(retry.batches[2],retry.batches[3]);
    assert.equal(retry.report().completedBatches,2);
    assert.equal(retry.report().unassessed,0);
    const cancel=harness({sizeFailures:1,failAt:3,responses:[0]});
    assert.equal(await cancel.generate(),undefined);
    assert.equal(cancel.report().completedBatches,1);
    assert.ok(cancel.report().unassessed>0);
    assert.equal(cancel.counters.abort,1);
});

test('preflight rejects a single oversized question without any paid request',async()=>{
    const h=harness({entries:[entry('A',1,'x'.repeat(130000))],responses:[0]});
    assert.equal(await h.generate(),undefined);
    assert.equal(h.counters.jev,0);
    assert.equal(h.counters.abort,1);
    assert.equal(h.report().unassessed,1);
});


test('all-mode preserves excluded book vectors, chat and Data Bank recall', async()=>{
    const entries=raw.map(e=>e.world==='C'?{...e,vectorized:true}:e);
    const h=harness({entries,extraVectors:true});
    await h.generate();
    assert.deepEqual(h.vectorKeys,['["C",1]']);
    assert.equal(h.ctx.extensionPrompts['3_vectors'].value,'native chat recall');
    assert.equal(h.ctx.extensionPrompts['4_vectors_data_bank'].value,'native file recall');
    assert.equal(h.counters.jev,1);
});

test('special vector-dependent entries preserve the whole book collection, not just some hashes',async()=>{
    const entries=[...raw,entry('A',99,'sticky native vector',{sticky:3,vectorized:true})];
    const h=harness({entries});
    await h.generate();
    assert.ok(h.vectorKeys.includes('["A",1]'));
    assert.ok(h.vectorKeys.includes('["A",99]'));
    assert.ok(!h.vectorKeys.some(k=>k.startsWith('["B"')));
});

test('no configured priority or protection preserves native source precedence and raw insertion orders',async()=>{
    const entries=[entry('A',1,'global',{order:900}),entry('B',1,'character',{order:100,source:'characterLore'}),entry('C',1,'chat',{order:1,source:'chatLore'})];
    const h=harness({entries,enabled:false,vectors:false,strategy:1});
    const sorted=await h.generate();
    assert.deepEqual(sorted.map(e=>[e.world,e.order]),[['C',1],['B',100],['A',900]]);
    assert.ok(sorted.every(e=>!e.ignoreBudget&&!e.__stloReservedConstant));
});

test('explicit always-on protection reserves budget but retains raw insertion order',async()=>{
    const entries=[entry('A',1,'x'.repeat(80),{order:900}),entry('C',2,'p'.repeat(40),{order:1,constant:true}),entry('C',3,'z'.repeat(80),{order:800})];
    const h=harness({entries,enabled:false,vectors:false,wiBudget:100});
    h.settings.stlo.protectAlwaysOn=true;
    await h.generate();
    assert.deepEqual(h.activated().map(e=>[e.uid,e.order]),[[2,1]]);
    assert.equal(h.activated()[0].ignoreBudget,false);
    assert.ok(!Object.hasOwn(h.activated()[0],'__stloReservedConstant'));
});

test('zero Jev picks still enforce the managed-books cap on constants',async()=>{
    const entries=[entry('A',1,'x'.repeat(6999),{constant:true,order:300}),entry('A',2,'y'.repeat(5999),{constant:true,order:200})];
    const h=harness({entries,vectors:false,wiBudget:20000});
    h.settings.stlo.jevBudget=10000;
    await h.generate();
    assert.equal(h.counters.jev,0);
    assert.equal(h.activated().length,1);
    assert.equal(h.activated()[0].uid,1);
    assert.equal(h.activated()[0].order,300);
});

test('oversized external constant is trimmed and does not block an accepted Jev pick',async()=>{
    const entries=[entry('C',1,'x'.repeat(8999),{constant:true,order:900}),entry('A',1,'p'.repeat(4999),{constant:true,order:500}),entry('A',2,'m'.repeat(999),{order:100})];
    const h=harness({entries,vectors:false});
    h.books.get('C').stlo.budgetMode='fixed';h.books.get('C').stlo.budget=1000;
    h.settings.stlo.jevBudget=10000;
    await h.generate();
    assert.deepEqual(h.activated().map(e=>[e.world,e.uid]),[['A',1],['A',2]]);
    assert.equal(h.report().accepted,1);
});

test('per-book normal overrides legacy global protection without changing other books',async()=>{
    const entries=[entry('A',1,'x'.repeat(80),{order:900}),entry('C',2,'p'.repeat(40),{order:1,constant:true}),entry('C',3,'z'.repeat(80),{order:800})];
    const legacy=harness({entries,enabled:false,vectors:false,wiBudget:100});
    legacy.settings.stlo.protectAlwaysOn=true;
    await legacy.generate();
    assert.deepEqual(legacy.activated().map(e=>[e.world,e.uid]),[['C',2]]);
    const normal=harness({entries,enabled:false,vectors:false,wiBudget:100});
    normal.settings.stlo.protectAlwaysOn=true;
    normal.books.get('C').stlo.alwaysOnPolicy='normal';
    await normal.generate();
    // The offline native scanner only activates C keyword entries with Jev off.
    assert.deepEqual(normal.activated().map(e=>[e.world,e.uid]),[['C',3]]);
    assert.equal(normal.settings.stlo.protectAlwaysOn,true);
    assert.equal(normal.books.get('C').stlo.alwaysOnPolicy,'normal');
});

test('explicit original budget exemption remains intact for native books',async()=>{
    const entries=[entry('C',1,'x'.repeat(149),{constant:true,ignoreBudget:true,order:10})];
    const h=harness({entries,enabled:false,vectors:false,wiBudget:100});
    h.settings.stlo.protectAlwaysOn=true;
    await h.generate();
    assert.equal(h.activated().length,1);
    assert.equal(h.activated()[0].ignoreBudget,true);
});


test('explicit STLO ordering is retained while protection leaves effective insertion values intact',async()=>{
    const entries=[entry('A',1,'constant',{constant:true,order:20}),entry('C',1,'native',{order:10})];
    const h=harness({entries,enabled:false,vectors:false});
    h.books.get('A').stlo.priority=5;
    h.books.get('C').stlo.priority=2;
    h.settings.stlo.protectAlwaysOn=true;
    await h.generate();
    assert.deepEqual(h.activated().map(e=>[e.world,e.order]),[['A',50020],['C',20010]]);
});

test('actual Jev selection restores swapped insertion slots after final budgeting',async()=>{
    const entries=[entry('A',1,'first',{order:200}),entry('A',2,'second',{order:100})];
    const h=harness({entries,vectors:false,scores:{'["A",1]':.1,'["A",2]':.9}});
    await h.generate();
    assert.deepEqual(h.activated().map(e=>[e.uid,e.order]),[[2,100],[1,200]]);
    assert.ok(h.activated().every(e=>e.ignoreBudget===false&&!Object.hasOwn(e,'__stloReservedJev')));
});

test('native special entries count toward the managed-book Jev ceiling without changing their activation rules',async()=>{
    const entries=[entry('A',1,'x'.repeat(6999),{constant:true,order:100}),entry('A',2,'y'.repeat(3999),{vectorized:true,sticky:2,order:50})];
    const h=harness({entries,vectors:true,wiBudget:20000});
    h.settings.stlo.jevBudget=10000;
    await h.generate();
    assert.equal(h.counters.jev,0);
    assert.deepEqual(h.vectorKeys,['["A",2]']);
    assert.deepEqual(h.activated().map(e=>e.uid),[1]);
});


test('unconfigured protection and explicit off leave native constant admission unchanged',async()=>{
    const entries=[entry('C',1,'x'.repeat(79),{order:900}),entry('C',2,'p'.repeat(39),{constant:true,order:100})];
    for(const explicit of [false,undefined]){
        const h=harness({entries,enabled:false,vectors:false,wiBudget:100});
        if(explicit!==undefined)h.settings.stlo.protectAlwaysOn=explicit;
        const sorted=await h.generate();
        assert.deepEqual(h.activated().map(e=>e.uid),[1]);
        assert.deepEqual(sorted.map(e=>e.order),[900,100]);
        assert.ok(sorted.every(e=>!e.ignoreBudget&&!e.__stloReservedConstant));
    }
});

test('display receipts only identify applied entries in the real scan, not candidate or vector scans',async()=>{
    for(const mode of ['all','filtered']){
        const h=harness({mode,receiptMode:true});
        const output=await h.generate();
        assert.equal(h.receipts.length,1);
        const [{lists,keys}]=h.receipts;
        assert.deepEqual([...keys].sort(),output.filter(e=>e.content.startsWith('@@activate\n')).map(recall.jevEntryKey).sort());
        assert.ok(lists.globalLore.length);
        assert.equal(h.counters.jev,1);
        assert.equal(h.counters.vector,1);
        assert.equal(h.counters.preview,mode==='filtered'?1:0);
        assert.equal(h.counters.abort,0);
    }
});
test('disabled/dry-run/cancelled Jev does not publish receipts and receiver failures never affect injection',async()=>{
    const off=harness({enabled:false,receiptMode:true}); await off.generate();
    assert.equal(off.receipts.length,0);
    const preview=harness({receiptMode:true}); await preview.generate({dryRun:true});
    assert.equal(preview.receipts.length,0);
    const cancelled=harness({receiptMode:true,failures:1,responses:[0]}); await cancelled.generate();
    assert.equal(cancelled.receipts.length,0);
    const baseline=harness(); const a=await baseline.generate();
    const failed=harness({receiptMode:'throw'}); const b=await failed.generate();
    assert.deepEqual(a,b); assert.equal(failed.report().injected,baseline.report().injected);
});

test('adaptive preserves all assessment below threshold, selects native hits above it, and never needs an extra vector pass',async()=>{
    const low=harness({mode:'adaptive',adaptiveThreshold:1000000});
    await low.generate();
    assert.equal(low.report().requestedMode,'adaptive');
    assert.equal(low.report().mode,'all');
    assert.equal(low.report().candidates,3);
    assert.equal(low.counters.preview,0);
    assert.equal(low.counters.jev,1);
    const high=harness({mode:'adaptive',adaptiveThreshold:1,entries:raw.map(e=>e.world==='B'&&e.uid===1?{...e,content:'Unrelated stonework. '.repeat(40)}:e)});
    await high.generate();
    assert.equal(high.report().mode,'filtered');
    assert.equal(high.report().candidates,2);
    assert.equal(high.counters.preview,1);
    assert.equal(high.counters.vector,1);
    assert.equal(high.counters.jev,1);
});
test('adaptive without World Info vectors or eligible native hits returns to the entire candidate set',async()=>{
    const off=harness({mode:'adaptive',adaptiveThreshold:1,vectors:false});
    await off.generate();
    assert.equal(off.report().mode,'all');
    assert.equal(off.report().adaptiveReason,'vector-unavailable');
    assert.equal(off.report().candidates,3);
    assert.equal(off.counters.preview,0);
    const empty=harness({mode:'adaptive',adaptiveThreshold:1,emptyHits:true});
    await empty.generate();
    assert.equal(empty.report().mode,'all');
    assert.equal(empty.report().adaptiveReason,'empty-filter');
    assert.equal(empty.report().candidates,3);
    assert.equal(empty.counters.jev,1);
});

test('adaptive coverage restores old durable memories before Jev without changing legacy filtered or full recall',async()=>{
    const rule=entry('A',2,'The lantern must be blue.');
    const promise=entry('B',8,'Long ago, Iona promised to keep the copper bell until reunion.',{key:[],comment:'Scene 1'});
    const habit=entry('B',9,'Mara counts three quiet breaths before answering a difficult question, then touches the blue ring.',{key:[],comment:'Scene 2'});
    const oversized=entry('A',1,'An unrelated massive item. '.repeat(300),{vectorized:true});
    const fillers=Array.from({length:230},(_,i)=>entry('B',100+i,('The stone terrace and granite steps stood beneath clouds. ').repeat(40),{key:[],comment:'Scene '+(100+i)}));
    const entries=[rule,promise,habit,oversized,...fillers,entry('B',90,'Core remains complete.',{constant:true}),entry('C',2,'Excluded secret.')];
    const expected=[rule,promise,habit].map(recall.jevEntryKey);
    const decisions=[...expected,recall.jevEntryKey(oversized)];
    const run=async mode=>{
        const h=harness({mode,adaptiveThreshold:1,entries,decisions,chatText:'Iona looks at the blue lantern. What now?'});
        await h.generate();
        assert.equal(h.counters.abort,0);
        return h;
    };
    const all=await run('all'), filtered=await run('filtered'), adaptive=await run('adaptive');
    const relevant=h=>h.activated().filter(e=>expected.includes(recall.jevEntryKey(e))).map(recall.jevEntryKey).sort();
    assert.deepEqual(relevant(all),expected.slice().sort());
    assert.deepEqual(relevant(filtered),[recall.jevEntryKey(rule)]);
    assert.deepEqual(relevant(adaptive),expected.slice().sort());
    assert.equal(all.report().candidates,234);
    assert.equal(filtered.report().candidates,2);
    assert.equal(adaptive.report().candidates,4);
    assert.equal(adaptive.report().adaptiveNative,2);
    assert.equal(adaptive.report().adaptiveDurable,1);
    assert.equal(adaptive.report().adaptiveCompact,1);
    assert.equal(adaptive.report().adaptiveRecent,0);
    assert.equal(adaptive.counters.vector,1);
    assert.equal(adaptive.counters.preview,1);
    assert.equal(adaptive.counters.jev,1);
    assert.ok(adaptive.report().estimatedInputTokens<all.report().estimatedInputTokens);
    assert.equal(adaptive.activated().some(e=>e.uid===1&&e.world==='A'),false);
    assert.equal(adaptive.activated().find(e=>e.uid===90).content,'Core remains complete.');
    assert.equal(promise.content,'Long ago, Iona promised to keep the copper bell until reunion.');
});

test('adaptive coverage reaching the full set is reported as full without a second search',async()=>{
    const entries=[...raw,entry('B',3,'A forgotten promise.'),entry('B',4,'An old habit.')].filter(e=>!(e.world==='B'&&e.uid===1));
    const h=harness({mode:'adaptive',adaptiveThreshold:1,entries});
    await h.generate();
    assert.equal(h.report().adaptiveReason,'coverage-all');
    assert.equal(h.report().mode,'all');
    assert.equal(h.report().candidates,4);
    assert.equal(h.counters.vector,1);
    assert.equal(h.counters.preview,1);
    assert.equal(h.counters.jev,1);
});

function excerptScene(repetitions=24){
    const filler=n=>('The stone terrace displayed rows of painted tiles and marble carvings. '+n+' ').repeat(repetitions);
    return ['Timeline: Early spring, at the observatory.','Scene:\nIona found the copper bell beside the sealed gate.',
        filler(1),'Iona promised to keep the copper bell until they reunited. The captain accepted this condition.',filler(2),
        filler(3),filler(4),'The captain left the observatory and Iona carried the bell home.',
        'Result: Iona kept the copper bell for the promised reunion.'].join('\n\n');
}

test('partial injection keeps the native scan and full budget intact, applies only at final activation, and has no additional request',async()=>{
    const scene=entry('A',1,excerptScene(),{vectorized:true});
    const constant=entry('B',2,'Always-on Core: the captain keeps the archive seal.',{constant:true});
    const entries=[scene,constant,entry('C',2,'Native unaffected')];
    const base=harness({entries,jevBudget:9000});
    await base.generate();
    const opt=harness({entries,jevBudget:9000,partialInjection:true,partialAnswers:'high',receiptMode:true});
    const scan=await opt.generate();
    assert.equal(base.counters.jev,1);
    assert.equal(opt.counters.jev,1);
    assert.equal(opt.counters.vector,1);
    assert.equal(opt.counters.abort,0);
    assert.equal(opt.report().partialQuestions,1);
    assert.equal(opt.report().partialSelected,1);
    assert.equal(opt.report().partialApplied,1);
    assert.ok(opt.report().partialSavedChars>0);
    assert.equal(opt.report().accepted,base.report().accepted);
    assert.equal(scan.find(e=>e.world==='A').content,'@@activate\n'+scene.content);
    assert.equal(opt.activated().find(e=>e.world==='B').content,constant.content);
    assert.match(opt.activated().find(e=>e.world==='A').content,/promised to keep the copper bell/);
    assert.ok(opt.activated().find(e=>e.world==='A').content.length<scene.content.length);
    assert.equal(scene.content,excerptScene());
    assert.deepEqual(opt.receipts[0].keys,[recall.jevEntryKey(scene)]);
    for(const partialAnswers of ['low','missing']){
        const h=harness({entries,jevBudget:9000,partialInjection:true,partialAnswers});
        await h.generate();
        assert.equal(h.counters.jev,1);
        assert.equal(h.report().partialApplied,0);
        assert.equal(h.activated().find(e=>e.world==='A').content,scene.content);
    }
    const size=harness({entries,jevBudget:9000,partialInjection:true,partialAnswers:'high',sizeFailures:1});
    await size.generate();
    assert.equal(size.counters.jev,2);
    assert.equal(size.counters.popup,0);
    assert.equal(size.report().partialQuestions,0);
    assert.equal(size.report().partialApplied,0);
    assert.equal(size.activated().find(e=>e.world==='A').content,scene.content);
});

test('metrics reuse full budget counts, keep confirmed RP measurements separate, and invalidate generation handles',async()=>{
    const h=harness();
    await h.generate();
    const report=h.report();
    assert.equal(report.assessed,3);
    assert.equal(report.activationObserved,true);
    assert.equal(report.injected,3);
    assert.equal(report.rpInjection,undefined);
    assert.equal(report.finalRecallBudgetUnknown,0);
    assert.equal(report.bookBudgets.find(x=>x.world==='A').recalled,2);
    assert.ok(report.finalRecallBudgetTokens>0);
    const bridge=h.bridge(), context=bridge.context();
    assert.equal(bridge.version,1);
    assert.ok(context);
    const a=h.activated().find(e=>e.world==='A'&&e.uid===1);
    const key=recall.jevEntryKey(a);
    assert.equal(bridge.selection({generation:context.generation,key}).activated,true);
    const budget={...context,target:key,text:a.content+'\n'};
    const calls=h.counters.token;
    assert.equal(bridge.lookup(budget),a.content.length+1);
    assert.equal(await bridge.measure(budget),a.content.length+1);
    assert.equal(h.counters.token,calls);
    const rendered={...context,target:key,text:a.content};
    assert.equal(bridge.lookup(rendered),null);
    const measured=await Promise.all([bridge.measure(rendered),bridge.measure(rendered)]);
    assert.deepEqual(measured,[a.content.length,a.content.length]);
    assert.equal(h.counters.token,calls+1);
    const records=h.activated().filter(e=>['A','B'].includes(e.world)&&!e.constant).map(e=>({key:recall.jevEntryKey(e),status:'confirmed',text:e.content}));
    assert.equal(bridge.publishInjection({...context,records,complete:true}),true);
    assert.equal(h.report().rpInjection.tokens,null);
    for(const record of records)await bridge.measure({...context,target:record.key,text:record.text});
    assert.equal(bridge.publishInjection({...context,records,complete:true}),true);
    assert.equal(h.report().rpInjection.tokens,records.reduce((n,x)=>n+x.text.length,0));
    await h.end();
    assert.equal(bridge.lookup(budget),a.content.length+1);
    await h.generate();
    assert.equal(bridge.lookup(budget),null);
    assert.equal(bridge.publishInjection({...context,records,complete:true}),false);
});

test('metrics invalidate on cancellation and tokenizer changes; mismatched host activation never inherits stale budget totals',async()=>{
    const h=harness();
    await h.generate();
    const bridge=h.bridge(), context=bridge.context();
    const a=h.activated().find(e=>e.world==='A'&&e.uid===1);
    const descriptor={...context,target:recall.jevEntryKey(a),text:a.content+'\n'};
    assert.ok(bridge.lookup(descriptor)>0);
    h.setTokenizer('changed-tokenizer');
    assert.equal(bridge.context(),null);
    assert.equal(bridge.lookup(descriptor),null);
    assert.equal(await bridge.measure(descriptor),null);
    h.setTokenizer('fixture-tokenizer');
    await h.hostActivation(h.activated().filter(e=>!(e.world==='A'&&e.uid===1)));
    assert.equal(h.report().activationObserved,true);
    assert.equal(h.report().bookBudgets,undefined);
    assert.equal(h.report().finalRecallBudgetTokens,null);
    assert.equal(h.report().injected,2);
    await h.stop();
    assert.equal(bridge.context(),null);
    assert.equal(bridge.lookup(descriptor),null);
});


test('current Lore Insight v1 reuses exact budget strings and fails safely when absent or unavailable',async()=>{
    const standalone=harness();
    await standalone.generate();
    const expected=standalone.activated().map(e=>e.content);
    assert.ok(standalone.counters.token>0);
    const both=harness({companionMode:'ready'});
    await both.generate();
    assert.deepEqual(both.activated().map(e=>e.content),expected);
    assert.equal(both.counters.token,0);
    assert.ok(both.companionStats().tokenizations>0);
    const active=both.activated().find(e=>e.world==='A'&&e.uid===1);
    const before=both.companionStats().tokenizations;
    assert.equal(await both.companionCount(active.content+'\n'),active.content.length+1);
    assert.equal(both.companionStats().tokenizations,before);
    const context=both.bridge().context();
    const descriptor={...context,target:recall.jevEntryKey(active),text:active.content+'\n'};
    assert.equal(await both.bridge().measure(descriptor),active.content.length+1);
    assert.equal(both.companionStats().tokenizations,before);
    const changed={...descriptor,text:active.content+'\n changed'};
    assert.equal(await both.bridge().measure(changed),changed.text.length);
    assert.equal(both.companionStats().tokenizations,before+1);
    for(const mode of ['throw','null','incompatible']){
        const h=harness({companionMode:mode});
        await h.generate();
        assert.deepEqual(h.activated().map(e=>e.content),expected);
        assert.ok(h.counters.token>0);
        assert.equal(h.counters.abort,0);
    }
});

test('report and measurement handle do not leak to a different drafted group speaker',async()=>{
    const h=harness({group:true});
    h.books.get('A').stlo.jevRecall=true;
    await h.setSpeaker(0);
    await h.generate();
    const old=h.bridge().context();
    assert.ok(old);
    assert.ok(h.report());
    await h.end();
    await h.setSpeaker(1);
    assert.equal(h.bridge().context(),null);
    assert.equal(h.report(),null);
    await h.setSpeaker(0);
    assert.equal(h.bridge().context(),null,'a previous speaker handle must not revive');
    assert.equal(h.report(),null);
});

test('existing report opens with compact overview and collapsible decision/usage sections, without extra work',async()=>{
    const h=harness();
    await h.generate();
    const counters={token:h.counters.token,jev:h.counters.jev,vector:h.counters.vector,sorted:h.counters.sorted};
    const before=JSON.stringify(h.settings.stlo);
    const panel=await h.openReport();
    const walk=node=>[node,...(node.children??[]).flatMap(walk)];
    const nodes=walk(panel);
    assert.equal(panel.className,'stlo-jev-report');
    assert.ok(nodes.some(n=>n.className==='stlo-report-overview'));
    assert.ok(nodes.some(n=>n.className==='stlo-report-funnel'));
    assert.ok(!nodes.some(n=>n.className==='stlo-report-search-grid'));
    assert.ok(nodes.some(n=>n.className?.split(' ').includes('stlo-report-budget-bar')));
    const sections=nodes.filter(n=>n.className==='stlo-report-section');
    assert.ok(sections.length>=3);
    assert.equal(sections.filter(n=>n.open).length,0);
    assert.ok(nodes.some(n=>n.textContent==='Jev search result'));
    assert.ok(nodes.some(n=>n.textContent==='Actual RP injection'));
    assert.ok(nodes.some(n=>n.textContent==='Jev injection budget usage'));
    assert.ok(nodes.some(n=>n.textContent==='Jev AI usage'));
    const usage=sections.find(n=>n.children[0]?.textContent==='Jev AI usage');
    usage.open=true;
    usage.ontoggle();
    assert.ok(walk(usage).some(n=>n.className==='stlo-report-search-grid'));
    assert.ok(nodes.some(n=>n.textContent==='Activated lore · full-text tokens'));
    const summary=nodes.find(n=>n.className==='stlo-report-summary-grid');
    assert.deepEqual(Array.from(summary.children,n=>n.children[0].textContent),['Total activated','Additional activated','Budget exclusions']);
    assert.equal(summary.children[0].children[1].textContent,String(h.report().totalActivated));
    assert.deepEqual({token:h.counters.token,jev:h.counters.jev,vector:h.counters.vector,sorted:h.counters.sorted},counters);
    assert.equal(JSON.stringify(h.settings.stlo),before);
});

test('docked WorldInfo Info owns the top-bar shortcut; STLO keeps its report and restores standalone access',async()=>{
    const h=harness();
    await h.generate();
    assert.equal(h.elements.has('stlo-jev-topbar'),true);
    const before={token:h.counters.token,jev:h.counters.jev,vector:h.counters.vector,sorted:h.counters.sorted};
    const viewer={initialized:true,loreInsight:{open(){}},isBookDocked:()=>true};
    h.setViewer(viewer);
    assert.equal(h.elements.has('stlo-jev-topbar'),false);
    const walk=node=>[node,...(node.children??[]).flatMap(walk)];
    const panel=h.openReport(),nodes=walk(panel);
    assert.ok(nodes.some(n=>n.className==='stlo-report-summary-grid'));
    assert.ok(nodes.some(n=>n.className==='stlo-report-funnel'));
    assert.ok(nodes.some(n=>n.textContent==='Jev AI usage'));
    assert.ok(nodes.some(n=>n.textContent==='Book budgets'));
    assert.ok(!nodes.some(n=>n.className==='stlo-activated-list'));
    assert.ok(!nodes.some(n=>n.className==='stlo-report-rp-grid'));
    const sections=nodes.filter(n=>n.className==='stlo-report-section');
    const memories=sections.find(n=>n.children[0]?.textContent==='Activated lore · full-text tokens');
    const rp=sections.find(n=>n.children[0]?.textContent==='Actual RP injection');
    assert.ok(memories&&!memories.open&&rp&&!rp.open);
    memories.open=true;memories.ontoggle();
    rp.open=true;rp.ontoggle();
    assert.ok(walk(memories).some(n=>n.className==='stlo-activated-list'));
    assert.ok(walk(rp).some(n=>n.className==='stlo-report-rp-grid'));
    h.setViewer({...viewer,isBookDocked:()=>false});
    assert.equal(h.elements.has('stlo-jev-topbar'),true);
    h.setViewer(undefined);
    assert.equal(h.elements.has('stlo-jev-topbar'),true);
    assert.ok(walk(h.openReport()).some(n=>n.className==='stlo-activated-list'));
    assert.deepEqual({token:h.counters.token,jev:h.counters.jev,vector:h.counters.vector,sorted:h.counters.sorted},before);
});

test('budget-only report counts observed native activation and structural trims without inventing Jev decisions',async()=>{
    const entries=[entry('A',1,'Core',{constant:true,order:500}),entry('A',2,'Oversized entry '.repeat(20),{constant:true,order:200}),entry('B',1,'Native core',{constant:true})];
    const h=harness({enabled:false,vectors:false,entries});
    h.books.get('A').stlo={budgetMode:'fixed',budget:20};
    await h.generate();
    const report=h.report();
    assert.equal(h.counters.jev,0);
    assert.equal(report.mode,'budget-only');
    assert.equal(report.totalActivated,2);
    assert.equal(report.totalScanDropped,1);
    assert.equal(report.selected,undefined);
    assert.equal(report.finalRecallBudgetTokens,null);
    const book=report.bookBudgets.find(x=>x.world==='A');
    assert.equal(book.scanDropped,1);
    assert.equal(book.budgetUsedKnown,5);
    assert.equal(book.remaining,15);
    const handle=h.bridge().context();
    assert.ok(handle);
    assert.equal(h.bridge().publishInjection({...handle,records:[],complete:true}),false);
    await h.end();
    const panel=await h.openReport();
    const walk=node=>[node,...(node.children??[]).flatMap(walk)];
    const nodes=walk(panel);
    assert.ok(nodes.some(n=>n.textContent==='Latest lorebook budget report'));
    assert.ok(!nodes.some(n=>n.textContent==='Search and injection efficiency'));
    assert.ok(!nodes.some(n=>n.textContent==='Candidates'));
    await h.changeChat('au-copy');
    assert.equal(h.report(),null);
    assert.equal(h.bridge().context(),null);
    await h.changeChat('chat1');
    assert.equal(h.bridge().context(),null);
});

test('companion pending count is shared for identical text under different eligible keys',async()=>{
    const shared='Shared identical lore text.';
    const h=harness({entries:[entry('A',1,shared),entry('B',2,shared)],companionMode:'ready',vectors:false});
    await h.generate();
    assert.equal(h.counters.jev,1);
    assert.equal(h.counters.token,0);
    assert.equal(h.companionStats().tokenizations,1);
    assert.equal(h.companionStats().calls,1);
    const context=h.bridge().context();
    for(const e of h.activated()){
        assert.equal(h.bridge().lookup({...context,target:recall.jevEntryKey(e),text:shared+'\n'}),shared.length+1);
    }
});


test('native ended-before-stopped ordering still invalidates the completed generation handle',async()=>{
    const h=harness();
    await h.generate();
    const context=h.bridge().context();
    const entry=h.activated().find(e=>e.world==='A'&&e.uid===1);
    const descriptor={...context,target:recall.jevEntryKey(entry),text:entry.content+'\n'};
    await h.end();
    assert.ok(h.bridge().lookup(descriptor)>0,'ordinary completion allows deferred measurement');
    await h.stop();
    assert.equal(h.bridge().context(),null);
    assert.equal(h.bridge().lookup(descriptor),null);
    assert.equal(await h.bridge().measure(descriptor),null);
    assert.equal(h.report().injected,3,'retain factual completed recall result');
});

test('a tokenizer identity observed to change cannot revive a previous measurement handle',async()=>{
    const h=harness();
    await h.generate();
    const context=h.bridge().context();
    const e=h.activated().find(e=>e.world==='A'&&e.uid===1);
    const descriptor={...context,target:recall.jevEntryKey(e),text:e.content+'\n'};
    assert.ok(h.bridge().lookup(descriptor)>0);
    h.setTokenizer('different');
    assert.equal(h.bridge().context(),null);
    h.setTokenizer('fixture-tokenizer');
    assert.equal(h.bridge().context(),null);
    assert.equal(h.bridge().lookup(descriptor),null);
    assert.equal(h.bridge().selection({generation:context.generation,key:descriptor.target}),null);
    assert.equal(h.bridge().publishInjection({...context,records:[],complete:false}),false);
    await h.generate();
    assert.notEqual(h.bridge().context().generation,context.generation);
});

test('readable Jev report keeps partial usage and unconfirmed activation distinct',()=>{
    const first=source.indexOf('function reportModeLabel('),last=source.indexOf('function syncJevTopBar()',first);
    const makeNode=()=>({children:[],attrs:{},append(...nodes){for(const n of nodes){n.parentElement=this;this.children.push(n);}},replaceChildren(){this.children=[];},setAttribute(k,v){this.attrs[k]=v;}});
    const panel=makeNode();
    const sandbox={document:{createElement:makeNode},translate:t=>t,jevStatusLabel:phase=>phase,getCurrentLocale:()=> 'en',
        metricsHistory:[],currentJevReport:()=>({phase:'ready',metricsId:1,activationObserved:false,candidates:71,assessed:70,selected:4,accepted:3,injected:0,requests:2,successfulRequests:2,
            actualInputTokens:56494,usageReportedBatches:1,estimatedInputTokens:94218,requestMs:3473,elapsedMs:3755,sharedJevBudget:10000,sharedJevUsed:null,
            bookBudgets:[],bookBudgetObserved:false,finalRecallBudgetTokens:null,
            rpInjection:{confirmed:0,excluded:0,unknown:3,complete:false,measured:0,tokens:null}}),
        panel};
    runInNewContext(source.slice(first,last)+'\nrenderJevReport(panel);',sandbox);
    const walk=n=>[n,...n.children.flatMap(walk)];
    assert.ok(walk(panel).filter(n=>n.className==='stlo-report-section').every(n=>!n.open));
    for(const section of walk(panel).filter(n=>n.ontoggle)){
        section.open=true;
        section.ontoggle();
    }
    const nodes=walk(panel);
    const has=t=>nodes.some(n=>n.textContent===t);
    const summary=nodes.find(n=>n.className==='stlo-report-summary-grid');
    assert.deepEqual(summary.children.map(n=>[n.children[1].textContent,n.children[1].attrs.title]),[['—','Unmeasured'],['—','Unmeasured'],['—','Unmeasured']]);
    const funnel=nodes.find(n=>n.className==='stlo-report-funnel');
    assert.deepEqual(funnel.children.map(n=>n.children[1].textContent),['70','4','3','—']);
    assert.equal(funnel.children[3].children[1].attrs.title,'Unmeasured');
    assert.ok(has('56,494'));assert.ok(has('Reported requests: 1/2'));assert.ok(has('94,218'));
    assert.ok(has('3.47 s'));assert.ok(has('3.76 s'));
    assert.ok(has('Unconfirmed'));assert.ok(has('Confirmed RP Jev memory: rendered individual tokens (host estimate)'));
    const rpGrid=nodes.find(n=>n.className==='stlo-report-rp-grid');
    assert.deepEqual(rpGrid.children.map(n=>[n.children[1].textContent,n.children[1].attrs.title]),[['—','Unmeasured'],['—','Unmeasured'],['3',undefined]]);
    assert.ok(!has('Confirmed inserted Jev lore tokens'),'all-unconfirmed summary stays compact');
    assert.ok(!nodes.some(n=>n.className==='stlo-report-budget-bar'));
    assert.ok(!has('No budget exclusions'));
});

test('an unrelated UI unlock does not discard a pending paid recall or native vector handoff', async()=>{
    for (const mode of ['all','filtered']) {
        const h=harness({mode,endDuringJev:true,endBeforeVector:mode==='filtered'});
        await h.generate();
        assert.equal(h.counters.jev,1);
        assert.equal(h.counters.abort,0);
        assert.equal(h.counters.vector,1);
        assert.ok(h.activated().some(e=>e.world==='A'&&e.uid===1));
        assert.equal(h.report().phase,'done');
        await h.end();
        assert.equal(h.report().phase,'done');
    }
});

test('an explicit host stop still cancels paid recall and prevents injection',async()=>{
    const h=harness({stopDuringJev:true});
    await h.generate();
    assert.equal(h.counters.jev,1);
    assert.ok(h.counters.abort>0);
    assert.equal(h.activated().length,0);
    assert.equal(h.bridge().context(),null);
    assert.equal(h.report().phase,'cancelled');
});

test('all shipped STLO locales have matching keys and interpolation placeholders',()=>{
    const locales=['en','ko-kr','ja-jp','zh-cn','zh-tw','es-es','de-de','fr-fr','id-id','ms-my','ru-ru'];
    const dictionary=locale=>JSON.parse(readFileSync(new URL('../locales/'+locale+'.json',import.meta.url),'utf8'));
    const en=dictionary('en'),keys=Object.keys(en).sort();
    const placeholders=value=>[...value.matchAll(/\$\{\d+\}/g)].map(m=>m[0]).sort();
    for(const locale of locales){
        const data=dictionary(locale);
        assert.deepEqual(Object.keys(data).sort(),keys,locale);
        for(const key of keys)assert.deepEqual(placeholders(data[key]),placeholders(en[key]),locale+': '+key);
    }
});

test('STLO toast title, report mode, number formatting and HTTP errors follow the UI locale',()=>{
    const names=['slothToastTitle','reportModeLabel','stloDisplayLocale','tKey','jevFailureReason'];
    const fragments=names.map(name=>{
        const match=source.match(new RegExp('^function '+name+'\\([^\\n]*\\) \\{[\\s\\S]*?^\\}','m'));
        assert.ok(match,name+' must be included');
        return match[0];
    }).join('\n');
    for(const locale of ['ko-kr','fr-fr','ja-jp','de-de']){
        const data=JSON.parse(readFileSync(new URL('../locales/'+locale+'.json',import.meta.url),'utf8'));
        const translate=(fallback,key)=>data[key]??fallback;
        const out=runInNewContext(fragments+"\n({title:slothToastTitle(),mode:reportModeLabel('filtered'),status:jevFailureReason(new Error('Jev is unavailable (503).')),number:(1234.5).toLocaleString(stloDisplayLocale())})",{translate,getCurrentLocale:()=>locale});
        assert.equal(out.title,'🦥 '+data['stlo.menu.budget']);
        assert.equal(out.mode,data['stlo.metrics.modeFiltered']);
        assert.equal(out.status,data['stlo.jev.unavailableHttp'].replace('${0}','503'));
        assert.equal(out.number,(1234.5).toLocaleString(locale));
    }
});


test('two-stage review makes one extra judgement only for shortlisted summaries, then reuses identical complete decisions',async()=>{
    const rows=[entry('A',1,'**Scene**\nOriginal bell memory.\n**Result**\nBell kept.'),entry('A',2,'Unstructured profile'),entry('B',1,'**Scene**\nOther memory.\n**Result**\nOther result.')];
    const h=harness({readingMode:'two-stage',entries:rows,decisions:[recall.jevEntryKey(rows[0]),recall.jevEntryKey(rows[1])],vectors:false});
    const first=await h.generate();
    assert.equal(h.counters.jev,2);
    assert.equal(h.report().requests,2);
    assert.equal(h.report().completedBatches,2);
    assert.equal(h.report().assessed,3);
    assert.equal(h.report().unassessed,0);
    assert.equal(first.filter(e=>e.content.startsWith('@@activate')).length,2);
    assert.ok(h.activated().some(e=>e.content.includes('Original bell memory.')));
    await h.end();
    await h.generate();
    assert.equal(h.counters.jev,2);
    assert.equal(h.report().requests,0);
    assert.equal(h.report().assessed,3);
    await h.end();
    rows[0].content=rows[0].content.replace('Original','Edited');
    await h.generate();
    assert.equal(h.counters.jev,4);
    await h.end();
    h.ctx.chat[0].mes='Another scene';
    await h.generate();
    assert.equal(h.counters.jev,6);
});

test('cancelling a failed second-stage judgement does not inject or cache provisional summaries',async()=>{
    const rows=[entry('A',1,'**Scene**\nOriginal bell memory.\n**Result**\nBell kept.')];
    const h=harness({readingMode:'two-stage',entries:rows,vectors:false,failAt:2,responses:[0]});
    assert.equal(await h.generate(),undefined);
    assert.equal(h.counters.jev,2);
    assert.equal(h.counters.abort,1);
    assert.ok(h.report().unassessed>0);
    assert.equal(h.activated().length,0);
});

test('named global outlets reach native activation with their full route and receipt in all Jev modes',async()=>{
    const globalOutlet=entry('A',2,'{{char}} remembers {{user}}.',{position:7,outletName:'weave',vectorized:true,source:'globalLore',order:200});
    const constant=entry('B',1,'Always on.',{position:7,outletName:'weave',constant:true,source:'characterLore',order:100});
    const special=entry('A',3,'Native-only rule',{position:7,outletName:'weave',sticky:2,vectorized:true,source:'globalLore'});
    const skipped=entry('A',4,'Skip this outlet',{position:7,outletName:'unused',source:'globalLore'});
    const unnamed=entry('A',5,'Unnamed',{position:7,source:'globalLore'});
    const excluded=entry('C',1,'Native excluded book',{position:7,outletName:'native'});
    const entries=[globalOutlet,constant,special,skipped,unnamed,excluded],before=structuredClone(entries);
    for(const mode of ['all','filtered','adaptive']){
        const h=harness({entries,mode,adaptiveThreshold:1,decisions:[recall.jevEntryKey(globalOutlet)],receiptMode:true});
        const scan=await h.generate();
        assert.equal(h.counters.jev,1,mode);
        assert.equal(h.counters.vector,1,mode);
        assert.equal(h.counters.abort,0,mode);
        const selected=scan.find(e=>e.world==='A'&&e.uid===2);
        assert.equal(selected.content,'@@activate\n'+globalOutlet.content,mode);
        assert.equal(selected.outletName,'weave',mode);
        assert.equal(selected.position,7,mode);
        const emitted=h.activated().find(e=>e.world==='A'&&e.uid===2);
        assert.equal(emitted.content,globalOutlet.content,mode);
        assert.equal(emitted.outletName,'weave',mode);
        assert.equal(emitted.position,7,mode);
        assert.equal(emitted.ignoreBudget,false,mode);
        assert.equal(Object.hasOwn(emitted,'__stloReservedJev'),false,mode);
        assert.ok(h.activated().some(e=>e.world==='B'&&e.constant),mode);
        assert.ok(h.activated().some(e=>e.world==='C'),mode);
        assert.ok(h.activated().some(e=>e.world==='A'&&e.uid===3),mode);
        assert.ok(!h.activated().some(e=>e.world==='A'&&(e.uid===4||e.uid===5)),mode);
        assert.deepEqual(h.receipts[0].keys,[recall.jevEntryKey(globalOutlet)],mode);
        assert.equal(h.report().injected,1,mode);
        assert.deepEqual(entries,before,mode);
    }
});
test('outlet recall uses the same final scan budget, preserving constants and full body',async()=>{
    const native=entry('A',1,'Always on.',{position:7,outletName:'weave',constant:true,order:300});
    const outlet=entry('A',2,'{{char}} remembers {{user}}.',{position:7,outletName:'weave',order:200});
    const special=entry('A',3,'Native forced rule',{position:7,outletName:'weave',sticky:2,vectorized:true,order:100});
    const entries=[native,outlet,special];
    const fitBudget=native.content.length+1+outlet.content.length+1;
    const h=harness({entries,jevBudget:fitBudget,receiptMode:true});
    await h.generate();
    // The final cap charges native activations before recalled candidates.
    // A selected outlet cannot bypass that cap.
    assert.equal(h.report().accepted,1);
    assert.deepEqual(h.activated().map(e=>e.uid),[1,3]);
    assert.equal(h.report().injected,0);
    assert.equal(h.activated()[0].content,native.content);
    const low=harness({entries:[native,outlet],vectors:false,jevBudget:fitBudget-1});
    await low.generate();
    assert.deepEqual(low.activated().map(e=>e.uid),[1]);
    const book=harness({entries:[native,outlet],vectors:false,jevBudget:1000});
    book.books.get('A').stlo={budgetMode:'fixed',budget:fitBudget-1};
    await book.generate();
    assert.deepEqual(book.activated().map(e=>e.uid),[1]);
    const full=entry('A',1,excerptScene(),{position:7,outletName:'memory'});
    const partial=harness({entries:[full],jevBudget:9000,partialInjection:true,partialAnswers:'high',vectors:false});
    await partial.generate();
    assert.equal(partial.counters.jev,1);
    assert.equal(partial.report().partialQuestions,0);
    assert.equal(partial.report().partialApplied,0);
    assert.equal(partial.activated()[0].content,full.content);
});

test('mixed Jev plan keeps oversized lore native and charges one request for the rest', async()=>{
    const h=harness({entries:[entry('A',1,'x'.repeat(130000)),entry('A',2,'lantern')]});
    const result=await h.generate();
    assert.equal(h.counters.jev,1);
    assert.equal(h.report().unassessed,1);
    assert.equal(result.find(e=>e.uid===1).content.length,130000);
    assert.ok(result.find(e=>e.uid===2).content.startsWith('@@activate'));
});

test('generation identity reuses only the encoding of unchanged live host fields',()=>{
    let encodes=0;
    const ctx={selected_group:null,characters:[{avatar:'a.png'}],this_chid:0,main_api:'openai',
        getCurrentChatId:()=> 'chat',EXTENSION_STATE:{currentSpeakingCharacter:0},
        power_user:{tokenizer:1},oai_settings:{chat_completion_source:'first'},
        stloTokenizers:{getTokenizerModel:()=> 'model'},metricsCurrent:{},
        JSON:{stringify(value){encodes++;return JSON.stringify(value);}},
        getContext(){throw Error('read live bindings directly');}};
    runInNewContext(source.slice(source.indexOf('function metricsTokenizer('),source.indexOf('function currentMetrics('))+
        'this.scope=metricsScope;this.token=metricsTokenizer;',ctx);
    const m=ctx.metricsCurrent;
    m.scope=ctx.scope();m.tokenizer=ctx.token();
    for(let i=0;i<20;i++){
        assert.equal(ctx.scope(),m.scope);
        assert.equal(ctx.token(),m.tokenizer);
    }
    assert.equal(encodes,2);
    ctx.characters[0].avatar='b.png';assert.notEqual(ctx.scope(),m.scope);
    ctx.characters[0].avatar='a.png';ctx.selected_group='team';assert.notEqual(ctx.scope(),m.scope);
    ctx.selected_group=null;ctx.EXTENSION_STATE.currentSpeakingCharacter=1;assert.notEqual(ctx.scope(),m.scope);
    ctx.oai_settings.chat_completion_source='other';assert.notEqual(ctx.token(),m.tokenizer);
    ctx.oai_settings.chat_completion_source='first';ctx.power_user.tokenizer=2;assert.notEqual(ctx.token(),m.tokenizer);
});


test('total-budget edit reuses the same Jev judgement, recomputes admission, and exposes pre-admission losses in the report',async()=>{
    const entries=[entry('A',1,'Core',{constant:true}),entry('A',2,'NPC A profile!!'),entry('B',1,'NPC B profile!!')];
    const h=harness({entries,jevBudget:20,vectors:false});
    await h.generate();
    let report=h.report();
    assert.equal(report.selected,2);
    assert.equal(report.accepted,0);
    assert.equal(report.rejectedJev,2);
    assert.equal(report.totalScanDropped,0);
    assert.equal(report.totalBudgetExcluded,2);
    assert.equal(report.sharedJevUsed,5);
    assert.deepEqual(Array.from(report.bookBudgets,r=>[r.world,r.budgetExcluded]).sort(),[['A',1],['B',1]]);
    const walk=node=>[node,...(node.children??[]).flatMap(walk)];
    let nodes=walk(h.openReport()),summary=nodes.find(n=>n.className==='stlo-report-summary-grid');
    assert.equal(summary.children[2].children[1].textContent,'2');
    assert.ok(!nodes.some(n=>n.textContent==='No budget exclusions'));
    await h.end();
    h.settings.stlo.jevBudget=40;
    await h.generate();
    report=h.report();
    assert.equal(h.counters.jev,1,'changing only the injection cap must not buy another judgement');
    assert.equal(report.selected,2);
    assert.equal(report.accepted,2);
    assert.equal(report.injected,2);
    assert.equal(report.totalBudgetExcluded,0);
    assert.equal(report.sharedJevUsed,37);
    nodes=walk(h.openReport());
    summary=nodes.find(n=>n.className==='stlo-report-summary-grid');
    assert.equal(summary.children[2].children[1].textContent,'0');
    assert.ok(nodes.some(n=>n.textContent==='No budget exclusions'));
});

test('named outlet contributes to the observed shared cap without changing activation',async()=>{
    const entries=[entry('A',1,'Named outlet',{position:7,outletName:'npc'}),entry('A',2,'Other')];
    const h=harness({entries,jevBudget:100,vectors:false});
    await h.generate();
    const report=h.report();
    assert.equal(report.injected,2);
    assert.equal(report.sharedJevUsed,'Named outlet'.length+'Other'.length+2);
    assert.equal(report.sharedJevUsed,report.finalRecallBudgetTokens);
    assert.equal(report.totalBudgetExcluded,0);
});

test('extended subscription reading preserves native eligibility on skips, including cache hits',async()=>{
    const entries=[entry('A',1,'Nothing activates this'),entry('A',2,'Selected')];
    const h=harness({entries,chatText:' light'.repeat(14200),vectors:false,decisions:[recall.jevEntryKey(entries[1])]});
    Object.assign(h.settings.stlo.jevOptions,{inputVersion:2,messageLength:0,loreLength:0});
    for(let i=0;i<2;i++){
        const result=await h.generate();
        assert.equal(h.report().assessed,2);
        assert.equal(h.report().unassessed,0);
        assert.equal(h.report().accepted,1);
        assert.equal(result.find(e=>e.uid===1).content,entries[0].content);
        assert.ok(result.find(e=>e.uid===2).content.startsWith('@@activate'));
    }
    assert.equal(h.counters.jev,1);
});

test('a larger shared overflow explicitly reports no assessment, keeps native entries and does not cache',async()=>{
    const entries=[entry('A',1,'Ordinary'),entry('A',2,'Native candidate')];
    const h=harness({entries,chatText:' light'.repeat(18000),vectors:false});
    Object.assign(h.settings.stlo.jevOptions,{inputVersion:2,messageLength:0,loreLength:0});
    for(let i=0;i<2;i++){
        const result=await h.generate();
        assert.equal(h.report().inputSkipped,2);
        assert.equal(h.report().unassessed,2);
        assert.equal(h.report().assessed,0);
        assert.equal(h.counters.jev,0);
        assert.equal(result.length,2);
        const walk=n=>[n,...(n.children??[]).flatMap(walk)];
        assert.ok(walk(h.openReport()).some(n=>n.textContent?.includes('Not assessed')));
    }
});

test('only opted-in official connections rescue an unreadable turn and count real attempts in history',async()=>{
    const entries=[entry('A',1,'Native'),entry('A',2,'Selected')];
    const build=(direct,requestMode,sizeFailures=0)=>{
        const h=harness({entries,chatText:' light'.repeat(18000),vectors:false,sizeFailures,decisions:[recall.jevEntryKey(entries[1])]});
        if(direct)Object.assign(h.settings.stlo,{jevConnectionMode:'direct',jevDirectSecretId:'fixture-vault'});
        Object.assign(h.settings.stlo.jevOptions,{inputVersion:2,messageLength:0,loreLength:0,requestMode});
        return h;
    };
    for(const h of [build(true,undefined),build(true,'split'),build(false,'auto-long')]){
        assert.equal((await h.generate()).length,2);
        assert.equal(h.counters.jev,0);
        assert.equal(h.report().unassessed,2);
    }
    const h=build(true,'auto-long');
    for(const attempts of [1,0]){
        const result=await h.generate();
        assert.equal(h.counters.jev,1);
        assert.equal(h.report().assessed,2);
        assert.equal(metrics.historyRow(h.report()).autoLongRequests,attempts);
        assert.equal(result[0].content,'Native');
        assert.equal(result[1].content,'@@activate\nSelected');
    }
    const failed=build(true,'auto-long',1);
    const result=await failed.generate();
    assert.equal(failed.counters.jev,1);
    assert.equal(failed.counters.popup,0);
    assert.equal(failed.report().unassessed,2);
    assert.equal(metrics.historyRow(failed.report()).autoLongRequests,1);
    assert.deepEqual(result.map(e=>e.content),entries.map(e=>e.content));
});
