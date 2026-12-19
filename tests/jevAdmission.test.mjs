import test from 'node:test';
import assert from 'node:assert/strict';
import { applyJevRecall, jevEntryKey, prepareJevRecall, planJevRequests, planJevRequestsForConnection, requestJevRecall, splitJevBatch } from '../jevRecall.mjs';

const nano={endpoint:'https://nano-gpt.com/api/subscription/v1',customAuth:{credential:{id:'fixture'}}};
const lore=(uid,content='Lantern')=>({world:'Book',uid,comment:'Light',content,key:[]});
const prepare=(entries,text='Hello',opts={})=>prepareJevRecall(entries,new Set(['Book']),[{mes:text,name:'M',is_user:true}],{inputVersion:2,mode:'all',...opts});
const plan=(p,unread)=>planJevRequestsForConnection(p,{},nano,unread);

test('verified routes admit complete recent messages, background or lore above the planning margin',()=>{
    const long=' light'.repeat(14200);
    for(const data of [
        prepare([lore(1),lore(2)],long),
        prepare([lore(1),lore(2),{...lore(3,long),constant:true}]),
        prepare([lore(1,long),lore(2)]),
    ]){
        const skipped=new Set();
        planJevRequests(data,undefined,undefined,false,skipped);
        assert.ok(skipped.size>0);
        const missing=new Set(),batches=plan(data,missing);
        assert.equal(missing.size,0);
        assert.deepEqual(batches.flatMap(b=>[...b.candidates]),[...data.candidates]);
        for(const b of batches){
            assert.equal(b.body.state,data.body.state);
            assert.equal(b.longContext,undefined);
            assert.ok(b.estimatedTokens<=56000);
            for(const [id,cost] of b.questionCosts){
                assert.ok(b.sharedEstimate+cost<=30500);
                assert.equal(b.body.questions[id],data.body.questions[id]);
            }
        }
        const direct={provider:'typesafe',endpoint:'https://api.typesafe.ai/v1/systemone'};
        assert.deepEqual(planJevRequestsForConnection(data,{},direct,new Set()),batches);
        const other=new Set();
        planJevRequestsForConnection(data,{}, {provider:'typesafe'},other);
        assert.deepEqual(other,skipped);
    }
});

test('normal plans retain ordering, optional questions and batch boundaries',()=>{
    for(const opt of [{},{bonus:true},{partialInjection:true}]){
        const p=prepare(Array.from({length:93},(_,i)=>lore(i,'Light.\n\n'+' Blue'.repeat(340))),'light',opt);
        assert.deepEqual(plan(p),planJevRequests(p));
    }
});

test('provider admission error isolates only a confirmed candidate and preserves the others',async()=>{
    const [b]=plan(prepare([lore(1),lore(2),lore(3)]));
    const id=[...b.candidates.keys()][1];
    for(const [param,known] of [['questions.'+id,true],['questions.e999',false],['state',false]]){
        const err=await requestJevRecall(b,nano,{},undefined,async()=>({ok:false,status:400,json:async()=>({error:{code:'context_length_exceeded',param,message:'Exceeded per-question admission limit.'}})})).catch(e=>e);
        assert.equal(err.name,'JevInputLimitError');
        assert.equal(err.questionId,known?id:undefined);
        const rest=splitJevBatch(b,err.questionId);
        assert.deepEqual(rest.flatMap(r=>[...r.candidates]),[...b.candidates].filter(([k])=>!known||k!==id));
    }
});

const optIn = {requestMode:'auto-long'};
const official = {provider:'typesafe',endpoint:'https://api.typesafe.ai/v1/systemone'};
test('automatic rescue keeps all mandatory input and every native fallback key',()=>{
    const text=' light'.repeat(18000);
    for(const data of [prepare([lore(1),lore(2)],text),prepare([lore(1,text)]),
        prepare([lore(1),lore(2),{...lore(3,text),constant:true}])]){
        const unread=new Set(), fallback=new Set();
        const batches=planJevRequestsForConnection(data,optIn,official,unread,fallback);
        assert.equal(batches.length,1);
        const [b]=batches;
        assert.ok(b.automaticLong && b.longContext);
        assert.deepEqual(b.body,data.body);
        assert.deepEqual(fallback,new Set(data.candidates.values()));
        assert.equal(unread.size,0);
        const manual=planJevRequestsForConnection(data,{requestMode:'single'},official,new Set(),new Set());
        assert.deepEqual(b.body,manual[0].body);
        assert.equal(manual[0].automaticLong,undefined);
    }
});
test('automatic rescue requires the exact official route and a bounded full request',()=>{
    const data=prepare([lore(1),lore(2)],' light'.repeat(18000));
    for(const c of [nano,{...official,endpoint:nano.endpoint},{...official,provider:'custom'},null,official]){
        const p=c===official?prepare([lore(1),lore(2)],' light'.repeat(120000)):data;
        const unread=new Set(), fallback=new Set();
        assert.deepEqual(planJevRequestsForConnection(p,optIn,c,unread,fallback),[]);
        assert.deepEqual(unread,new Set(p.candidates.values()));
        assert.equal(fallback.size,0);
    }
});
test('ordinary and mixed plans stay intact even when the first candidate overflows',()=>{
    const large=lore(1,' light'.repeat(18000));
    for(const entries of [[large,lore(2)],[lore(2),large],Array.from({length:93},(_,i)=>lore(i,'Light.\n\n'+' Blue'.repeat(340)))]){
        const p=prepare(entries,'Hello',{bonus:true,partialInjection:true});
        const unread=new Set(), expected=new Set();
        assert.deepEqual(planJevRequestsForConnection(p,optIn,official,unread,new Set()),plan(p,expected));
        assert.deepEqual(unread,expected);
    }
});

test('automatic rescue admits in budget order but retains native slots and source data',()=>{
    const entries=[lore(1),lore(2),lore(3),lore(4)].map((e,i)=>({...e,order:100+i}));
    const original=structuredClone(entries);
    const keys=entries.map(jevEntryKey);
    const picked=new Map([[keys[2],0],[keys[0],1]]);
    const applied=new Set();
    const native=new Set([keys[1]]);
    const copies=entries.slice();
    applyJevRecall(copies,new Set(['Book']),picked,applied,native,true);
    assert.deepEqual(copies.map(e=>e.uid),[1,2,3]);
    assert.deepEqual(copies.map(e=>e.order),[100,101,102]);
    assert.deepEqual(applied,new Set(picked.keys()));
    assert.equal(copies[1],entries[1]);
    assert.deepEqual(entries,original);
    const normal=entries.slice();
    applyJevRecall(normal,new Set(['Book']),picked,null,native);
    assert.deepEqual(normal.map(e=>e.uid),[3,2,1]);
});
