import test from "node:test";
import assert from "node:assert/strict";
import {makeRecommendedPlan,sameRecommendedPlan,readSlothBudgetRoles} from "../stloRecommendedSettings.mjs";
const base={contextSize:128000,available:["x","y","world"],calculateTotal:(size,percent,cap)=>Math.min(cap,Math.round(size*percent/100)),scope:"character:a",chatId:"main",linked:new Set(["x","y","world"]),jev:true};
test("Jev recommendation matches the whole effective World Info budget",()=>{
 for(const [contextSize,total] of [[16000,3200],[32000,6400],[64000,12800],[128000,22000],[256000,22000]]){const plan=makeRecommendedPlan({...base,contextSize,roles:{chatKey:"branch",avatar:"a",nexus:"x",memory:"y"}});assert.equal(plan.jev.budget,total);assert.equal(plan.percent,20);assert.equal(plan.cap,22000);assert.equal(plan.jev.bonus,true);assert.equal(plan.jev.partialInjection,false);assert.equal(plan.jev.messageLength,0);}
});
test("No companion or incompatible companion does not guess any role from names",()=>{
 assert.equal(readSlothBudgetRoles(),null);assert.equal(readSlothBudgetRoles({apiVersion:2,getRoles:()=>assert.fail()}),null);
 assert.deepEqual(makeRecommendedPlan(base).books,[]);
 assert.equal(makeRecommendedPlan({...base,jev:false}).jev,null);
 assert.equal(makeRecommendedPlan({...base,calculateTotal:()=>0}),null);
});
test("only ready linked roles from the companion; chat and context changes invalidate",()=>{
 const roles={chatKey:"branch",avatar:"a",nexus:"x",memory:"y"};
 const plan=makeRecommendedPlan({...base,roles});
 assert.deepEqual(plan.books,[{role:"nexus",name:"x",budget:6000,priority:4},{role:"memory",name:"y",budget:6000,priority:2}]);
 assert.equal(sameRecommendedPlan(plan,makeRecommendedPlan({...base,roles})),true);
 for(const changed of [{chatId:"other"},{contextSize:64000},{roles:{...roles,chatKey:"other"}},{roles:{...roles,nexus:"world"}}])assert.equal(sameRecommendedPlan(plan,makeRecommendedPlan({...base,roles,...changed})),false);
 assert.deepEqual(makeRecommendedPlan({...base,roles:{...roles,nexus:"unlinked"}}).books,[]);
 assert.deepEqual(makeRecommendedPlan({...base,roles:{...roles,avatar:"other"}}).books,[]);
 assert.deepEqual(makeRecommendedPlan({...base,scope:"group:123",roles}).books,[]);
});

test("only a complete pair on this character changes the recommendation, including the Jev total",()=>{
 const pair={chatKey:"chat",avatar:"a",nexus:"x",memory:"y"};
 for(const opts of [{roles:null},{roles:{...pair,nexus:null}},{roles:{...pair,memory:"x"}},
    {roles:{...pair,avatar:"b"}},{available:["world","y"]},{linked:new Set(["world","x"])},{scope:"group:7"}]){
    for(const [contextSize,budget] of [[16000,1600],[128000,10000]]){
        const plan=makeRecommendedPlan({...base,roles:pair,...opts,contextSize});
        assert.deepEqual([plan.percent,plan.cap,plan.total,plan.books,plan.roles],[10,10000,budget,[],null]);
        assert.deepEqual(plan.jev,{budget,mode:"all",readingMode:"full",preset:"balanced",bonus:true,partialInjection:false,messageLength:0,loreLength:0});
    }
 }
});
