import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../index.js',import.meta.url),'utf8');
const ko=JSON.parse(readFileSync(new URL('../locales/ko-kr.json',import.meta.url),'utf8'));
class Element {
    constructor(tag){this.tag=tag;this.children=[];this.attributes={};this.textContent='';}
    append(child){child.parentElement=this;this.children.push(child);}
    setAttribute(key,value){this.attributes[key]=value;}
    get text(){return [this.textContent,...this.children.map(child=>child.text)].join(' ');}
    all(cls){return [...((this.className??'').split(' ').includes(cls)?[this]:[]),...this.children.flatMap(child=>child.all(cls))];}
}
const translate=(fallback,key)=>ko[key]??fallback;
const tKey=(key,fallback,...values)=>translate(fallback,key).replace(/\$\{(\d+)\}/g,(_,i)=>String(values[i]));
const start=source.indexOf('function reportNode(');
const end=source.indexOf('function appendActivatedMemories(',start);
const api=runInNewContext(source.slice(start,end)+'\n({appendBookBudgetCard,appendMemoryMetrics});',{
    document:{createElement:tag=>new Element(tag)},translate,tKey,stloDisplayLocale:()=> 'ko-KR',metricsHistory:[],
});
const book=(overrides={})=>({world:'Example book',cap:null,capKnown:true,budgetUsedKnown:0,budgetUnknown:0,remaining:null,over:null,ignored:0,activated:0,scanDropped:0,recalled:0,...overrides});
function render(overrides){const root=new Element('div');api.appendBookBudgetCard(root,book(overrides));return root;}
const tallies=root=>root.all('stlo-report-stat').map(stat=>stat.children[1].textContent);

test('compact book cards keep all books, including unused books, and render details lazily',()=>{
    const root=new Element('div');
    api.appendMemoryMetrics(root,{metricsId:1,mode:'budget-only',bookBudgetObserved:true,bookBudgets:[book({world:'Active',budgetUsedKnown:607,activated:3}),book({world:'Inactive'})]},null);
    assert.equal(root.all('stlo-report-book-budget-card').length,0);
    const section=root.all('stlo-report-section')[0];section.open=true;section.ontoggle();
    const cards=root.all('stlo-report-book-budget-card');
    assert.equal(cards.length,2);
    assert.deepEqual(tallies(cards[0]),['607','3','0']);
    assert.deepEqual(tallies(cards[1]),['0','0','0']);
    assert.match(cards[1].text,/Inactive/);
    assert.match(cards[1].text,/공통 예산 사용/);
});
test('budget exemptions are not scan exclusions',()=>{
    const root=render({ignored:1,activated:1,scanDropped:0});
    assert.deepEqual(tallies(root),['0','1','0']);
    assert.match(root.text,/예산 면제 1개/);
});
test('separate limits, remaining balance and overage stay visible',()=>{
    const root=render({cap:1000,budgetUsedKnown:1216,remaining:0,over:216,activated:4,scanDropped:2});
    assert.deepEqual(tallies(root),['1,216','4','2']);
    assert.match(root.text,/한도 1,000 토큰/);
    assert.match(root.text,/남은 예산 0 토큰/);
    assert.match(root.text,/예산 초과량 216 토큰/);
    assert.equal(root.all('stlo-report-budget-bar').length,1);
    const zero=render({cap:0,budgetUsedKnown:0,remaining:0});
    assert.match(zero.text,/한도 0 토큰/);
    assert.doesNotMatch(zero.text,/공통 예산 사용/);
});
test('unmeasured token counts remain unknown rather than zero',()=>{
    const root=render({cap:1000,budgetUnknown:2,budgetUsedKnown:0});
    assert.equal(tallies(root)[0],'—');
    assert.match(root.text,/2개 미계측/);
    assert.match(root.text,/남은 예산 미계측/);
    assert.equal(root.all('stlo-report-budget-bar').length,0);
    const partial=render({budgetUnknown:1,budgetUsedKnown:420});
    assert.equal(tallies(partial)[0],'≥ 420');
    assert.match(partial.text,/1개 미계측/);
    assert.match(render({capKnown:false}).text,/한도 미계측/);
});
test('Jev recalled tokens are preserved',()=>{
    const root=render({recalled:1,recalledBudgetKnown:420,recalledBudgetUnknown:0});
    assert.match(root.text,/420 토큰/);
    const missing=render({recalled:1,recalledBudgetKnown:0,recalledBudgetUnknown:1});
    assert.match(missing.text,/미계측/);
});


test('book card shows combined budget losses, not just final scan losses',()=>{
    const root=render({scanDropped:0,budgetExcluded:4});
    assert.deepEqual(tallies(root),['0','0','4']);
});
