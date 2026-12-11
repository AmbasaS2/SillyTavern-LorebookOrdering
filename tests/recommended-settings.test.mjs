import test from "node:test";
import assert from "node:assert/strict";
import {makeRecommendedPlan,sameRecommendedPlan,readSlothBudgetRoles} from "../stloRecommendedSettings.mjs";
const base={contextSize:128000,total:22000,scope:"character:a",chatId:"main",linked:new Set(["x","y","world"]),jev:true};
test("Jev recommendation matches the whole effective World Info budget",()=>{
 for(const [contextSize,total] of [[16000,3200],[32000,6400],[64000,12800],[128000,22000],[256000,22000]]){const plan=makeRecommendedPlan({...base,contextSize,total});assert.equal(plan.jev.budget,total);assert.equal(plan.percent,20);assert.equal(plan.cap,22000);assert.equal(plan.jev.bonus,true);assert.equal(plan.jev.partialInjection,false);assert.equal(plan.jev.messageLength,0);}
});
test("No companion or incompatible companion does not guess any role from names",()=>{
 assert.equal(readSlothBudgetRoles(),null);assert.equal(readSlothBudgetRoles({apiVersion:2,getRoles:()=>assert.fail()}),null);
 assert.deepEqual(makeRecommendedPlan(base).books,[]);
 assert.equal(makeRecommendedPlan({...base,jev:false}).jev,null);
 assert.equal(makeRecommendedPlan({...base,total:0}),null);
});
test("only ready linked roles from the companion; chat and context changes invalidate",()=>{
 const roles={chatKey:"branch",avatar:"a",nexus:"x",memory:"y"};
 const plan=makeRecommendedPlan({...base,roles});
 assert.deepEqual(plan.books,[{role:"nexus",name:"x",budget:6000},{role:"memory",name:"y",budget:6000}]);
 assert.equal(sameRecommendedPlan(plan,makeRecommendedPlan({...base,roles})),true);
 for(const changed of [{chatId:"other"},{contextSize:64000,total:12800},{roles:{...roles,chatKey:"other"}},{roles:{...roles,nexus:"world"}}])assert.equal(sameRecommendedPlan(plan,makeRecommendedPlan({...base,roles,...changed})),false);
 assert.deepEqual(makeRecommendedPlan({...base,roles:{...roles,nexus:"unlinked"}}).books,[{role:"memory",name:"y",budget:6000}]);
 assert.deepEqual(makeRecommendedPlan({...base,roles:{...roles,avatar:"other"}}).books,[]);
 assert.deepEqual(makeRecommendedPlan({...base,scope:"group:123",roles}).books,[]);
});
