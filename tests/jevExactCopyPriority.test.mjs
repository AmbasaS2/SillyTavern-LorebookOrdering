import test from 'node:test';
import assert from 'node:assert/strict';
import {fitJevRecall,jevEntryKey} from '../jevRecall.mjs';

const first={uid:1,world:'Archive',position:0,comment:'The cave gate',content:'Ada heard the warning.'};
const fit=async(rows,budget=20,deferExactCopies=true)=>{
    const keys=rows.map(jevEntryKey);
    const accepted=await fitJevRecall(rows,new Set(['Archive','Other']),keys,{
        budget,worldInfoBudget:budget,bookBudgets:new Map([['Archive',budget]]),
        countTokens:async()=>10,deferExactCopies,
    });
    return [...accepted.keys()].map(key=>JSON.parse(key)[1]);
};
test('defer equal static copies behind distinct context without removing any UID',async()=>{
    const rows=[{...first,hash:11},{...first,uid:2,hash:22},{...first,uid:3,content:'Bea saw why Ada turned back.'}];
    assert.deepEqual(await fit(rows),[1,3]);
    assert.deepEqual(await fit(rows,30),[1,3,2]);
});
test('preserve direction, attribution, provenance, activation filters, position and dynamic entries',async()=>{
    for(const diff of [
        {content:'Bea heard the warning.'},{comment:'Bea told Ada'},{STMB_sourceRanges:[[1,2]]},
        {position:4},{key:['warning']},{characterFilter:{names:['Ada']}},{world:'Other'},
    ]){
        const rows=[first,{...first,uid:2,...diff},{...first,uid:3,content:'Unique'}];
        assert.deepEqual(await fit(rows),await fit(rows,20,false));
    }
    for(const diff of [{content:'{{random: north,south}}'},{group:'A'},{sticky:1},{decorators:['@@activate']},{useProbability:true,probability:60}]){
        const rows=[{...first,...diff},{...first,...diff,uid:2},{...first,uid:3,content:'Unique'}];
        assert.deepEqual(await fit(rows),await fit(rows,20,false));
    }
});
