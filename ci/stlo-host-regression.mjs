// Disposable Linux host validation with public, pinned companion extension source.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const repoDir=path.resolve(process.env.STLO_HOST_EXTENSION_DIR??process.env.GITHUB_WORKSPACE??path.join(here,'..','stlo'));
const scratch=path.resolve(process.env.RUNNER_TEMP??os.tmpdir());
const companionRoot=path.resolve(process.env.STLO_COMPANION_DIR??path.join(scratch,'stlo-companions'));
const relativeCompanions=path.relative(repoDir,companionRoot);
if(!relativeCompanions.startsWith('..'+path.sep)&&relativeCompanions!=='..'&&!path.isAbsolute(relativeCompanions))
    throw Error('Use a scratch directory outside the product checkout for STLO_COMPANION_DIR.');

const pins={
    'SillyTavern-WorldInfoInfo':{head:'1d4148d9dd832522c6f6f55ae23327e480fa1dd7',version:'1.7.1-ambasa.32',entry:'index.js'},
    'lore-manager':{head:'9d7800560af6d01d04344d12e78f352964fe3eaf',version:'1.4.85-ambasa.109',entry:'index.js'},
    'SillyTavern-MemoryBooks':{head:'eea2c0fb6be1b22045fe08ed874f82097b77a9d6',version:'9.5.0-ambasa.59',entry:'index.build.js'},
};
const args=new Set(process.argv.slice(2));
const gitEnv={...process.env,GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:os.devNull};
for(const key of ['GH_TOKEN','GITHUB_TOKEN','GIT_ASKPASS','SSH_ASKPASS','GIT_CONFIG_COUNT','GIT_CONFIG_PARAMETERS'])delete gitEnv[key];
const git=(folder,...args)=>execFileSync('git',['-c','credential.helper=','-c','http.extraHeader=','-C',folder,...args],
    {env:gitEnv,encoding:'utf8',timeout:60000}).trim();

async function stagePublicCompanions(){
    const manifests=await Promise.all(Object.entries(pins).map(async([name,pin])=>{
        const url='https://raw.githubusercontent.com/AmbasaS2/'+name+'/'+pin.head+'/manifest.json';
        const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
        if(!response.ok)throw Error(name+' pinned anonymous manifest HTTP '+response.status);
        return [name,await response.json()];
    }));
    for(const [name,manifest] of manifests)
        if(manifest.version!==pins[name].version||manifest.js!==pins[name].entry)
            throw Error(name+' anonymous manifest differs from the pinned fixture.');
    fs.mkdirSync(companionRoot,{recursive:true});
    for(const [name,pin] of Object.entries(pins)){
        const folder=path.join(companionRoot,name);
        if(fs.existsSync(folder)){
            if(fs.lstatSync(folder).isSymbolicLink())throw Error('Use a regular scratch clone for '+name);
            if(git(folder,'rev-parse','HEAD')!==pin.head)
                throw Error('Existing companion checkout has the wrong commit: '+folder);
            continue;
        }
        fs.mkdirSync(folder);
        git(folder,'init','--quiet');
        git(folder,'fetch','--quiet','--no-tags','--depth=1','https://github.com/AmbasaS2/'+name+'.git',pin.head);
        git(folder,'checkout','--quiet','--detach','FETCH_HEAD');
    }
}

const stageOnly=args.has('--stage-public');
const checkTransform=args.has('--check-transform');
const installedAsEntrypoint=path.basename(fileURLToPath(import.meta.url))==='stlo-host-regression.mjs';
if(!checkTransform&&(stageOnly||(installedAsEntrypoint&&process.env.CI==='true')))await stagePublicCompanions();
const manifests=checkTransform?pins:Object.fromEntries(Object.entries(pins).map(([name,pin])=>{
    const folder=path.join(companionRoot,name);
    if(!fs.existsSync(folder)||fs.lstatSync(folder).isSymbolicLink())
        throw Error('Stage the pinned public companion source before running: '+name);
    const head=git(folder,'rev-parse','HEAD');
    const manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'),'utf8'));
    if(head!==pin.head||manifest.version!==pin.version||manifest.js!==pin.entry||git(folder,'status','--porcelain'))
        throw Error(name+' companion checkout differs from the pinned fixture.');
    return [name,{head,version:manifest.version,entry:manifest.js}];
}));
if(stageOnly){
    console.log(JSON.stringify(manifests,null,2));
    process.exit(0);
}

const baseFile=process.env.STLO_COMPANION_BASE??path.join(repoDir,'ci',installedAsEntrypoint
    ?'stlo-host-regression-base.mjs':'stlo-host-regression.mjs');
let text=fs.readFileSync(baseFile,'utf8').replaceAll('\r\n','\n');
function replace(from,to){
    if(!text.includes(from))throw Error('Fixture anchor missing: '+from);
    text=text.replace(from,()=>to);
}

replace("const seed=read(path.join(host,'default/content/settings.json'));", `
const companionRoot=${JSON.stringify(companionRoot)};
const companionManifests=${JSON.stringify(manifests)};
function copyCompanions(home) {
   for (const name of Object.keys(companionManifests)) {
     const src=path.join(companionRoot,name), dst=path.join(home,'extensions',name);
     fs.mkdirSync(dst,{recursive:true});
     if (name==='lore-manager') fs.cpSync(path.join(src,'assets/launcher'),path.join(dst,'assets/launcher'),{recursive:true});
     for (const entry of fs.readdirSync(src,{withFileTypes:true})) {
       const from=path.join(src,entry.name), to=path.join(dst,entry.name);
       if (entry.isDirectory()&&['i18n','locales','resources'].includes(entry.name))
         fs.cpSync(from,to,{recursive:true,filter:name=>!fs.lstatSync(name).isSymbolicLink()});
       else if (entry.isFile()&&/\\.(m?js|css|html|json)$/.test(entry.name)&&!entry.name.includes('.test.'))
         fs.copyFileSync(from,to);
     }
   }
}
const seed=read(path.join(host,'default/content/settings.json'));`);
replace(' const s=structuredClone(seed);', ' copyCompanions(home);\n const s=structuredClone(seed);');
replace(' if(caseId===\'group\')a.stlo.characterOverrides=', " if(caseId==='compat-pair')a.entries[2]={...a.entries[2],key:['before departure']};\n if(caseId==='group')a.stlo.characterOverrides=");
replace("        return route.fulfill({json:{choices:[{index:0,message:{role:'assistant',content:fixtureReply},finish_reason:'stop'}]}});", `        const reply='Synthetic companion reply '+result.rp.length+'.';
        return route.fulfill({json:{choices:[{index:0,message:{role:'assistant',content:reply},finish_reason:'stop'}]}});`);
replace("     page.on('pageerror',e=>result.errors.push(e.message.slice(0,250)));", `     page.on('pageerror',e=>result.errors.push(e.message.slice(0,250)));
     result.companionManifests=companionManifests;
     result.companionResponses={};
     result.localExtensionErrors=[];
     result.failedRequests=[];
     result.turns=[];
     page.on('response', response=>{
       const pathname=new URL(response.url()).pathname;
       for(const [name, manifest] of Object.entries(companionManifests)){
         if(pathname.endsWith('/'+name+'/'+manifest.entry))result.companionResponses[name]=response.status();
         if(pathname.includes('/'+name+'/')&&response.status()>=400)result.localExtensionErrors.push({name,pathname,status:response.status()});
       }
     });
     page.on('requestfailed', request=>{
       const requestUrl=new URL(request.url());
       if(requestUrl.origin===url&&result.failedRequests.length<40)
         result.failedRequests.push({path:requestUrl.pathname,error:request.failure()?.errorText});
     });`);
replace("     }else throw Error('Unknown case '+caseId);", `     }else if(caseId==='compat-pair'){
       await page.waitForFunction(()=>typeof window.stwii_beginWorldInfoCapture==='function'&&
         typeof window.STWII?.recordStloJevRecall==='function'&&Boolean(window.__slbLoreLibraryBridge)&&
         Boolean(document.getElementById('stmb-menu-item')),{},{timeout:90000});
       await page.evaluate(()=>{
         const c=SillyTavern.getContext();
         window.compatTrace=[];window.compatReceipts=[];window.compatMarked=[];
         for(const name of ['GENERATION_STARTED','GENERATE_AFTER_DATA','WORLDINFO_ENTRIES_LOADED','WORLDINFO_SCAN_DONE','WORLD_INFO_ACTIVATED','CHAT_COMPLETION_PROMPT_READY','MESSAGE_SENT','MESSAGE_RECEIVED','CHARACTER_MESSAGE_RENDERED','GENERATION_ENDED','GENERATION_STOPPED','CHAT_CHANGED']){
           if(!c.eventTypes[name])continue;
           c.eventSource.makeFirst(c.eventTypes[name],(...args)=>window.compatTrace.push({at:Math.round(performance.now()),name,dryRun:args[2]===true||args[0]?.dryRun===true,chatLength:c.chat.length,first:['string','number'].includes(typeof args[0])?args[0]:null}));
           c.eventSource.makeLast(c.eventTypes[name],()=>window.compatTrace.push({at:Math.round(performance.now()),name:name+':last',chatLength:c.chat.length}));
         }
         const bridge=window.STLOMemoryMetrics;
         window.STLOMemoryMetrics=Object.freeze({...bridge,publishInjection(payload){
           const accepted=bridge.publishInjection(payload);
           window.compatReceipts.push({at:Math.round(performance.now()),accepted,generation:payload.generation?.id??null,complete:payload.complete,records:payload.records.map(({key,status})=>({key,status}))});
           return accepted;
         }});
         const wii=window.STWII;
         const mark=wii.recordStloJevRecall;
         wii.recordStloJevRecall=function(lists, keys){
           window.compatMarked.push([...keys].sort());
           return mark.call(this,lists,keys);
         };
       });
       const reportState=()=>page.locator('#stlo-panel-report').evaluate(panel=>({
         heading:panel.querySelector('.stlo-report-toolbar h3')?.textContent??null,
         actualRp:panel.querySelector('.stlo-report-rp')?.innerText??null,
         memories:[...panel.querySelectorAll('.stlo-activated-list summary strong')].map(e=>e.textContent),
       }));
       async function recordState(turn){
         turn.state=await Promise.race([page.evaluate(async()=>{
           const context=SillyTavern.getContext();
           const h=await import('/script.js');
           return {done:window.fixtureDone,error:window.fixtureError,sendPress:h.is_send_press,trace:window.compatTrace,
             receipts:window.compatReceipts,marked:window.compatMarked,chat:context.chat.map(row=>({name:row.name,mes:row.mes,isUser:row.is_user})),
             dom:[...document.querySelectorAll('#chat .mes')].slice(-4).map(e=>e.querySelector('.mes_text')?.textContent?.trim()??null)};
         }),pause(15000).then(()=>({captureTimedOut:true}))]);
       }
       async function runTurn(mode,expectedReply){
         const turn={mode};result.turns.push(turn);
         await page.evaluate(()=>{window.compatTrace.length=0;window.compatReceipts.length=0;window.compatMarked.length=0;});
         try{
           await send();
           await page.waitForFunction(expected=>{
             const c=SillyTavern.getContext(), latest=c.chat.at(-1);
             const dom=[...document.querySelectorAll('#chat .mes')].at(-1)?.querySelector('.mes_text')?.textContent.trim();
             return window.fixtureDone&&(window.fixtureError||latest?.is_user===false&&latest?.mes===expected&&dom===expected);
           },expectedReply,{timeout:Number(process.env.STLO_TEST_COMPLETION_MS??180000)});
           await page.waitForFunction(async()=>!(await import('/script.js')).is_send_press,{},{timeout:60000});
         }finally{await recordState(turn);}
         assert.equal(turn.state.error,null,'Generate promise rejected');
         assert.equal(turn.state.done,true,'Generate promise completion');
         assert.equal(turn.state.sendPress,false,'host generation lock released');
         assert.equal(turn.state.dom.at(-1),expectedReply,'assistant text rendered');
         await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
         await page.locator('#stlo-tab-report').click();
         turn.report=await reportState();
         return turn;
       }
       const on=await runTurn('jev-on','Synthetic companion reply 1.');
       await page.screenshot({path:path.join(evidence,'jev-on-report.png')});
       if(process.env.STLO_COMPAT_CAPTURE_REPORT==='1'){
         await page.setViewportSize({width:390,height:844});
         try{await page.screenshot({path:path.join(evidence,'jev-on-report-390.png')});}
         finally{await page.setViewportSize({width:1280,height:900});}
       }
       await page.locator('#stlo-tab-jev').click();
       const toggle=page.locator('#stlo-jev-character-choice');
       assert.equal(await toggle.isChecked(),true);
       await toggle.uncheck();
       await page.locator('#stlo-jev-save').click();
       await page.waitForFunction(avatar=>SillyTavern.getContext().extensionSettings.stlo.jevByCharacter[avatar]===false,avatar);
       await page.keyboard.press('Escape');
       const off=await runTurn('jev-off','Synthetic companion reply 2.');
       await page.screenshot({path:path.join(evidence,'jev-off-report.png')});
       const key=uid=>JSON.stringify([aBook,uid]);
       const expected=[key(2),key(3)].sort();
       const accepted=on.state.receipts.filter(e=>e.accepted&&e.complete);
       result.worldInfoProof={expected,accepted,offAccepted:off.state.receipts.filter(e=>e.accepted)};
       assert.deepEqual(Object.values(result.companionResponses).sort(),[200,200,200]);
       assert.deepEqual(result.localExtensionErrors,[]);
       assert.equal(result.errors.length,0);
       assert.deepEqual(result.performance.comparisonModules,[]);
       assert.equal(result.decisions.length,1);
       assert.deepEqual(result.rp.map(r=>r.markers),[['HARBOR_CORE','HARBOR_PROMISE','HARBOR_DETAIL'],['HARBOR_CORE','HARBOR_PROMISE']]);
       for(let i=0;i<result.turns.length;i++)assert.deepEqual(result.turns[i].report.memories.slice().sort(),result.rp[i].markers.slice().sort());
       assert.ok(on.state.marked.some(keys=>JSON.stringify(keys)===JSON.stringify(expected)),'STLO marked the two Jev-selected entries to WII');
       assert.ok(accepted.some(receipt=>expected.every(key=>receipt.records.some(record=>record.key===key&&record.status==='confirmed'))),'WII published a complete accepted receipt for both Jev-selected entries');
       assert.ok(on.report.actualRp,'Jev ON renders RP verification');
       assert.equal(off.report.actualRp,null,'budget-only report has no Jev section');
       assert.deepEqual(off.state.marked,[]);
       assert.deepEqual(result.worldInfoProof.offAccepted,[]);
     }else throw Error('Unknown case '+caseId);`);
replace("     if(caseId!=='settings')assert.equal(JSON.stringify(stlo()),baseline,'settings changed during generation');", `     if(caseId==='compat-pair'){
       const deadline=performance.now()+15000;
       let persisted=stlo();
       while(persisted.jevByCharacter?.[avatar]!==false&&performance.now()<deadline){
         await pause(100);
         persisted=stlo();
       }
       result.persistedJevToggle=persisted.jevByCharacter?.[avatar]??null;
       assert.equal(result.persistedJevToggle,false,'Jev toggle saved to the host settings file');
       const expected=JSON.parse(baseline);
       expected.jevByCharacter[avatar]=false;
       assert.deepEqual(persisted,expected,'only the chosen Jev toggle changed on disk');
     }else if(caseId!=='settings')assert.equal(JSON.stringify(stlo()),baseline,'settings changed during generation');`);

const runDir=fs.mkdtempSync(path.join(scratch,'stlo-companion-runner-'));
const output=path.join(runDir,'host-regression.mjs');
fs.writeFileSync(output,text);
execFileSync(process.execPath,['--check',output],{stdio:'inherit'});
if(checkTransform){
    console.log('Candidate fixture instrumented and syntax checked: '+output);
}else{
    process.env.STLO_HOST_EXTENSION_DIR=repoDir;
    process.env.STLO_HOST_EVIDENCE??=path.join(runDir,'evidence');
    process.env.STLO_HOST_PORT??='18731';
    process.argv.splice(2,process.argv.length,'compat-pair');
    await import(pathToFileURL(output));
}
