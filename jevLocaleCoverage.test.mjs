import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('all eleven shipped locales contain every English UI translation key',()=>{
    const base=new URL('./locales/',import.meta.url);
    const en=JSON.parse(readFileSync(new URL('en.json',base),'utf8'));
    const keys=Object.keys(en);
    assert.ok(keys.length>=301);
    const locales=readdirSync(base).filter(name=>name.endsWith('.json'));
    assert.equal(locales.length,11);
    for(const name of locales){
        const values=JSON.parse(readFileSync(new URL(name,base),'utf8'));
        for(const key of keys){
            assert.ok(typeof values[key]==='string'&&values[key].trim(),name+': '+key);
            const placeholders=value=>[...value.matchAll(/\$\{\d+\}/g)].map(x=>x[0]).sort();
            assert.deepEqual(placeholders(values[key]),placeholders(en[key]),name+' placeholders: '+key);
        }
    }
});

test('locale loading uses the shipped English catalog and retains regional Chinese', async()=>{
    const source=readFileSync(new URL('./index.js',import.meta.url),'utf8');
    const start=source.indexOf('async function loadStloLocale()');
    const end=source.indexOf("// SillyTavern's applyLocale",start);
    assert.ok(start>=0&&end>start);
    const base=new URL('./',import.meta.url);
    const shipped=new Set(readdirSync(new URL('locales/',base)));

    for(const [locale,expected] of [['en-US',['en.json']],['en_GB',['en.json']],['zh-Hant',['zh-hant.json','zh-tw.json']],['ko-KR',['ko-kr.json']]]){
        const requests=[];
        const applied=[];
        await runInNewContext(source.slice(start,end)+'\nloadStloLocale();',{
            getCurrentLocale:()=>locale,
            fetch:async url=>{
                const filename=url.pathname.split('/').at(-1);
                requests.push(filename);
                return {ok:shipped.has(filename),json:async()=>({loaded:filename})};
            },
            addLocaleData:(language,data)=>applied.push([language,data.loaded]),
            applyLocale:()=>{},stloDebug:()=>{},window:{},console,URL,AbortController,setTimeout,clearTimeout,EXT_BASE_URL:base,
        });
        assert.deepEqual(requests,expected,locale);
        assert.deepEqual(applied,[[locale.toLowerCase(),expected.at(-1)]],locale);
    }
});

test('the single STLO menu opens the localized budget, Jev and results tabs',()=>{
    const source=readFileSync(new URL('./index.js',import.meta.url),'utf8');
    const ko=JSON.parse(readFileSync(new URL('./locales/ko-kr.json',import.meta.url),'utf8'));
    const menu=source.slice(source.indexOf('function addLorebookBudgetMenuItem()'),source.indexOf('/**',source.indexOf('function addLorebookBudgetMenuItem()')));
    assert.ok(menu.includes("const item = document.createElement('div');"));
    assert.ok(menu.includes("item.className = 'list-group-item flex-container flexGap5 interactable'"));
    assert.ok(menu.includes("icon.className = 'extensionsMenuExtensionButton'"));
    assert.ok(menu.includes("icon.textContent = '🦥'"));
    assert.ok(menu.includes("label.textContent = translate('Lorebook Budget Management', 'stlo.menu.budget')"));
    assert.doesNotMatch(menu,/createElement\('button'\)|fa-scale-balanced|slothToastTitle/);
    assert.ok(menu.includes("item.addEventListener('click', openLorebookBudgetFromMenu)"));
    assert.doesNotMatch(source, /stlo_jev_settings_menu_item/);
    assert.match(source, /\['jev', translate\('Jev recall', 'stlo\.tabs\.jev'\)\]/);
    assert.equal(ko['stlo.menu.budget'],'로어북 예산 관리기');
    assert.equal(ko['stlo.tabs.budget'],'예산 관리');
    assert.equal(ko['stlo.tabs.jev'],'Jev 호출');
    assert.equal(ko['stlo.tabs.report'],'검색 결과');
    assert.equal(ko['stlo.jev.failureTitle'],'Jev 호출 실패');
    assert.equal(ko['stlo.jev.dialogTitle'],'Jev 호출');
    assert.equal(ko['stlo.jev.modeAdaptive'],'입력량에 따라 자동 전환');
    assert.equal(ko['stlo.jev.partial'],'부분 주입 (실험)');
});
