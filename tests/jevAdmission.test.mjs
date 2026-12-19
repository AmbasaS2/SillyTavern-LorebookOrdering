import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareJevRecall, planJevRequests, planJevRequestsForConnection, requestJevRecall, splitJevBatch } from '../jevRecall.mjs';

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
