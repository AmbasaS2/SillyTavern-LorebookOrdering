// SPDX-License-Identifier: AGPL-3.0-only
// Pure, opt-in recommendation. This module never reads host state or starts work.
export const RECOMMENDED_BUDGET_PERCENT=20;
export const RECOMMENDED_BUDGET_CAP=22000;
export const RECOMMENDED_MEMORY_CAP=6000;
export const RECOMMENDED_MEMORY_PRIORITIES=Object.freeze({nexus:4,memory:2});
export const RECOMMENDED_WORLD_CAP=10000;
export function makeRecommendedPlan({contextSize,calculateTotal,scope,chatId,roles,linked,available,jev}) {
    if(!Number.isFinite(contextSize)||contextSize<=0)return null;
    const books=[];
    if(roles?.chatKey&&roles?.avatar&&scope==="character:"+roles.avatar&&roles.nexus!==roles.memory){
        for(const role of ["nexus","memory"]){
            const name=roles[role];
            if(typeof name==="string"&&name.trim()&&linked.has(name)&&available.includes(name))books.push({role,name,budget:RECOMMENDED_MEMORY_CAP,priority:RECOMMENDED_MEMORY_PRIORITIES[role]});
        }
    }
    // A single remaining link does not identify a complete Memory Books pair.
    if(books.length!==2)books.length=0;
    const percent=books.length?RECOMMENDED_BUDGET_PERCENT:10;
    const cap=books.length?RECOMMENDED_BUDGET_CAP:RECOMMENDED_WORLD_CAP;
    const total=calculateTotal(contextSize,percent,cap);
    if(!Number.isSafeInteger(total)||total<=0)return null;
    return {scope,chatId,contextSize,percent,cap,total,
        roles:books.length?{chatKey:roles.chatKey,avatar:roles.avatar}:null,books,jev:jev?{budget:total,mode:"all",readingMode:"full",preset:"balanced",bonus:true,partialInjection:false,messageLength:0,loreLength:0}:null};
}
export function sameRecommendedPlan(a,b){return !!a&&!!b&&JSON.stringify(a)===JSON.stringify(b);}
export function readSlothBudgetRoles(companion){
    if(companion?.apiVersion!==1||typeof companion.getRoles!=="function")return null;
    try{return companion.getRoles()??null;}catch{return null;}
}
