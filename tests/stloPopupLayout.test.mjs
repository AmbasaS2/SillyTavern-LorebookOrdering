import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { markStloPopup, priorityGlyph } from '../stloPopupLayout.mjs';

test('scope and size are attached only to the supplied STLO popup',()=>{
    const classes=[];
    const popup={dlg:{classList:{add(...values){classes.push(...values);}}}};
    assert.equal(markStloPopup(popup,'editor'),popup);
    assert.deepEqual(classes,['stlo-popup-shell','stlo-popup-editor']);
    assert.deepEqual([5,4,3,2,1].map(priorityGlyph),['⇈','↑','−','↓','⇊']);
});
test('native choice glyphs are present in every locale and option values remain unchanged',()=>{
    for(const f of readdirSync(new URL('../locales/',import.meta.url)).filter(f=>f.endsWith('.json'))){
        const values=JSON.parse(readFileSync(new URL('../locales/'+f,import.meta.url),'utf8'));
        for(const i of [5,4,3,2,1])assert.ok(values['stlo.modal.priority.option.'+i].startsWith(priorityGlyph(i)+'  '),f);
        for(const [key,glyph] of Object.entries({'stlo.jev.strict':'◎','stlo.jev.balanced':'⚖︎','stlo.jev.generous':'✦','stlo.budget.mode.default':'∞','stlo.budget.mode.percentBudget':'%','stlo.budget.mode.percentContext':'◫','stlo.budget.mode.fixed':'#'})){
            assert.ok(values[key].startsWith(glyph+'  '),f+': '+key);
        }
    }
    const source=readFileSync(new URL('../index.js',import.meta.url),'utf8');
    assert.match(source,/for \(const value of \[5, 4, 3, 2, 1\]\) priority\.add\(new Option\(priorityGlyph\(value\)/);
    assert.match(source,/option value="percentage_budget"/);
    assert.match(source,/option value="percentage_context"/);
    assert.match(source,/option value="fixed"/);
    assert.match(source,/option value="strict".*option value="balanced".*option value="generous"/);
});
