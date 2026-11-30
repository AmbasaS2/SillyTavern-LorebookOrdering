import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fitJevRecall,jevEntryKey} from './jevRecall.mjs';
import {summarizeBookBudgets} from './jevMetrics.mjs';

function registerTests(test, assert, source, fitJevRecall, jevEntryKey, summarizeBookBudgets) {
    const production=(name,context)=>{
        const match=source.match(new RegExp('^(?:async )?function '+name+'\\([^]*?^}','m'));
        assert.ok(match,name);
        return new Function(...Object.keys(context),match[0]+'\nreturn '+name)(...Object.values(context));
    };
    const state={currentSpeakingCharacter:null};
    const calculate=production('calculateLorebookBudget',{EXTENSION_STATE:state,console:{warn(){}}});
    const percentage={budgetMode:'percentage_budget',budget:1};
    test('distinguish actual zero-token cap from no cap or unavailable input',async()=>{
        assert.equal(await calculate(percentage,99,1000),0);
        assert.equal(await calculate({budgetMode:'default'},99,1000),null);
        assert.equal(await calculate(percentage,0,1000),null);
        assert.equal(await calculate({budgetMode:'percentage_context',budget:1},99,99),0);
        assert.equal(await calculate({budgetMode:'fixed',budget:5},99,1000),5);
        state.currentSpeakingCharacter='speaker';
        assert.equal(await calculate({budgetMode:'fixed',budget:100,characterOverrides:{speaker:percentage}},99,1000),0);
        state.currentSpeakingCharacter=null;
    });
    test('Jev pre-admission rejects zero-cap lore and preserves unlimited and ignore-budget semantics',async()=>{
        const entries=[
            {world:'A',uid:1,content:'constant',constant:true},
            {world:'A',uid:2,content:'ordinary'},
            {world:'A',uid:3,content:'ignore',ignoreBudget:true},
            {world:'B',uid:1,content:'shared'},
        ];
        const ranked=entries.slice(1).map(jevEntryKey);
        const accepted=await fitJevRecall(entries,new Set(['A','B']),ranked,{budget:12,worldInfoBudget:12,bookBudgets:new Map([['A',0],['B',null]]),countTokens:async()=>6});
        assert.deepEqual([...accepted.keys()],[jevEntryKey(entries[2]),jevEntryKey(entries[3])]);
    });
    test('final native scan trims a zero-cap book without trimming a shared book or native ignore-budget lore',async()=>{
        const A={world:'A',uid:1,content:'ordinary'}, B={world:'B',uid:1,content:'shared'}, ignored={world:'A',uid:2,content:'ignore',ignoreBudget:true};
        const activated=new Map([A,B,ignored].map(e=>[jevEntryKey(e),e]));
        const scanState={scanWorldSettings:new Map([['A',percentage],['B',{budgetMode:'default'}]]),scanBudgetWorlds:new Set(['A']),scanHasExplicitBudgets:true};
        let callback;const errors=[];
        const register=production('registerPerLoopBudgetTrimmer',{
            EXTENSION_STATE:scanState,jevGeneration:null,getProtectAlwaysOn:()=>false,
            calculateLorebookBudget:calculate,calculateTotalWIBudget:()=>99,jevEntryKey,countBudgetEntry:async()=>1,
            eventSource:{on(_event,cb){callback=cb;}},event_types:{WORLDINFO_SCAN_DONE:'done'},eventListeners:[],
            stloDebug(){},console:{warn(...args){errors.push(args);}}
        });
        register();
        await callback({activated:{entries:activated},sortedEntries:[A,B,ignored],state:{next:0},budget:{current:99}});
        assert.equal(errors.length,0);
        assert.deepEqual([...activated.keys()],[jevEntryKey(B),jevEntryKey(ignored)]);
        assert.equal(A.disable,true);
    });
    test('report displays zero cap as zero and a default book as shared',()=>{
        const rows=summarizeBookBudgets([],new Map([['A',0],['B',null]]),()=>null,jevEntryKey,()=>false);
        assert.equal(rows.find(x=>x.world==='A').cap,0);
        assert.equal(rows.find(x=>x.world==='A').remaining,0);
        assert.equal(rows.find(x=>x.world==='B').cap,null);
    });
}

registerTests(test,assert,readFileSync(new URL('./index.js',import.meta.url),'utf8'),fitJevRecall,jevEntryKey,summarizeBookBudgets);
