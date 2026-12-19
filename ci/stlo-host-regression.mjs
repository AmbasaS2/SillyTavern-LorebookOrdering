// Independent SillyTavern host regression. No operating account, files,
// credentials, third-party viewers or provider calls. Run only on a disposable
// host checkout with dependencies installed; every browser API reply is synthetic.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(process.env.STLO_HOST_EXTENSION_DIR??path.join(path.dirname(fileURLToPath(import.meta.url)),'..'));
const host=path.resolve(process.env.STLO_HOST_DIR??'');
const pw=process.env.STLO_PLAYWRIGHT_MODULE;
if(!pw||!fs.existsSync(path.join(host,'server.js')))throw Error('Set STLO_HOST_DIR and STLO_PLAYWRIGHT_MODULE to disposable dependencies.');
const {chromium}=await import(pathToFileURL(pw));
const root=fs.mkdtempSync(path.join(process.env.STLO_HOST_TMP??os.tmpdir(),'stlo-host-'));
const evidence=path.resolve(process.env.STLO_HOST_EVIDENCE??path.join(root,'evidence'));
fs.mkdirSync(evidence,{recursive:true});
const port=Number(process.env.STLO_HOST_PORT??18731);
const url='http://127.0.0.1:'+port;
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2));
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const uiThemeFile=process.env.STLO_HOST_THEME;
const model='gpt-4o-mini', avatar='Mara.png',other='Nora.png';
const fixtureReply='Offline fixture reply.';
const replyTimeout=45000;
const baseChat='Harbor',altChat='Alternate',groupId='900000000001',groupChat='Synthetic group';
const aBook='Synthetic Harbor Archive',bBook='Synthetic Alternate Archive';
const linkedThird='Synthetic Linked Third',oldSaved='Synthetic Previously Saved',unconfigured='Synthetic Unconfigured';
const fakeId='00000000-0000-4000-8000-000000000001';
const profile={id:fakeId,name:'Offline fixture',api:'custom','api-url':'https://nano-gpt.com/api/subscription/v1','secret-id':'not-a-real-secret'};
const fixture=(uid,title,content,extra={})=>({uid,comment:title,content,key:[],keysecondary:[],constant:false,disable:false,vectorized:false,selective:false,selectiveLogic:0,addMemo:false,order:100,position:0,probability:100,useProbability:true,depth:4,group:'',groupWeight:100,groupOverride:false,outletName:'',cooldown:0,sticky:0,delay:0,delayUntilRecursion:0,excludeRecursion:false,preventRecursion:false,ignoreBudget:false,triggers:[],...extra});
const harbor=[fixture(1,'HARBOR_CORE','HARBOR_CORE: The brass seal belongs to Mara.',{constant:true,order:500}),fixture(2,'HARBOR_PROMISE','HARBOR_PROMISE: Ellis will wait for the eastern bell.',{order:300}),fixture(3,'HARBOR_DETAIL','HARBOR_DETAIL: The eastern lantern marks the gate. '+('A record of old dock repairs. ').repeat(25),{order:200})];
const alternate=[fixture(1,'AU_CORE','AU_CORE: The archive stands on a mountain.',{constant:true,order:500}),fixture(2,'AU_PROMISE','AU_PROMISE: Ellis will wait for the silver compass.',{order:300}),fixture(3,'AU_DETAIL','AU_DETAIL: The path crosses the observatory garden.',{order:200})];
const seed=read(path.join(host,'default/content/settings.json'));
const parser=await import(pathToFileURL(path.join(host,'src/character-card-parser.js')));
const png=fs.readFileSync(path.join(host,'default/content/user-default.png'));
function makeCard(name,world=''){
 const data={name,description:name+' is a fictional archivist.',personality:'Careful.',scenario:'A fictional archive.',first_mes:'The archive is open.',mes_example:'',creator_notes:'',system_prompt:'',post_history_instructions:'',alternate_greetings:[],tags:[],creator:'',character_version:'',extensions:{talkativeness:.5,fav:false,world}};
 return parser.write(png,JSON.stringify({spec:'chara_card_v2',spec_version:'2.0',...data,data,chat:baseChat,talkativeness:.5}));
}
function configure(caseId,home){
 for(const dir of ['characters','chats/Mara','chats/Nora','worlds','extensions','groups','group chats','OpenAI Settings','themes','User Avatars'])fs.mkdirSync(path.join(home,dir),{recursive:true});
 fs.writeFileSync(path.join(home,'characters',avatar),makeCard('Mara',caseId==='manager-list'?aBook:''));
 fs.writeFileSync(path.join(home,'characters',other),makeCard('Nora',caseId==='manager-list'?unconfigured:''));
 fs.copyFileSync(path.join(host,'default/content/user-default.png'),path.join(home,'User Avatars','user-default.png'));
 fs.copyFileSync(path.join(host,'default/content/presets/openai/Default.json'),path.join(home,'OpenAI Settings','Default.json'));
 fs.copyFileSync(path.join(host,'default/content/themes/Dark Lite.json'),path.join(home,'themes','Dark Lite.json'));
 if(['ui','menu','density'].includes(caseId)&&uiThemeFile)fs.copyFileSync(uiThemeFile,path.join(home,'themes',path.basename(uiThemeFile)));
 const ext=path.join(home,'extensions','SillyTavern-LorebookOrdering');
 fs.mkdirSync(ext,{recursive:true});
 for(const item of fs.readdirSync(repo,{withFileTypes:true})){
   if(item.name.startsWith('.')||['ci','node_modules'].includes(item.name)||item.name.endsWith('.test.mjs'))continue;
   if(item.isFile()&&/\.(js|mjs|json|css|html)$/.test(item.name)||item.isDirectory()&&item.name==='locales')fs.cpSync(path.join(repo,item.name),path.join(ext,item.name),{recursive:true});
 }
 const s=structuredClone(seed);
 s.firstRun=false;s.currentVersion='1.19.1';s.accountStorage={__migrated:'1'};s.active_character=avatar;s.active_group=null;s.main_api='openai';s.username='Ellis';s.user_avatar='user-default.png';s.max_context=8192;s.amount_gen=128;
 Object.assign(s.oai_settings,{chat_completion_source:'nanogpt',nanogpt_model:model,stream_openai:false,openai_max_context:8192,openai_max_tokens:128});
 Object.assign(s.power_user,{persona_description_lorebook:'',auto_continue:{enabled:false,allow_chat_completions:false,target_length:400}});
 s.extension_settings={...seed.extension_settings,autoConnect:false,disabledExtensions:[],regex:[],connectionManager:{selectedProfile:fakeId,profiles:[profile]},vectors:{enabled_world_info:false,enabled_chats:false,enabled_files:false},stlo:{jevBudget:2000,protectAlwaysOn:true,jevProfileId:fakeId,jevOptions:{inputVersion:2,mode:'all',recent:20,messageLength:0,loreLength:0,preset:'balanced',prompt:''},jevPromptLibrary:{presets:[],selectedId:'builtin'},jevByCharacter:{[avatar]:true,[other]:true}}};
 // Existing cases exercise an already initialized manager. B is an explicitly
 // removed book so it remains available in the picker without auto-listing.
 if(caseId!=='manager-list')s.extension_settings.stlo.managerBookIndex={version:1,saved:[aBook],excluded:[bBook],inspected:[aBook,bBook]};
 if(caseId==='manager-list')s.extension_settings.stlo.managerBookIndex={version:1,saved:[aBook,oldSaved],excluded:[linkedThird],inspected:[aBook,oldSaved,linkedThird]};
 if(caseId==='direct')Object.assign(s.extension_settings.stlo,{jevConnectionMode:'direct',jevDirectSecretId:'direct-fixture-secret'});
 s.world_info_settings={...s.world_info_settings,world_info_budget:50,world_info_recursive:false,world_info:{globalSelect:caseId==='group'?[aBook]:[],charLore:caseId==='group'||caseId==='au'?[]:[{name:'Mara',extraBooks:[aBook]}]}};
 if(caseId==='recommended'){
   s.world_info_settings.world_info.charLore=[{name:'Mara',extraBooks:[aBook,bBook,linkedThird]}];
   s.extension_settings.stlo.jevByCharacter[avatar]=false;
   Object.assign(s.extension_settings.stlo.jevOptions,{preset:'strict',readingMode:'summary',partialInjection:true,messageLength:120,loreLength:120,bonus:false,recent:17});
 }
 if(caseId==='manager-list'){
   s.world_info_settings.world_info.charLore=[{name:'Mara',extraBooks:[aBook,bBook,linkedThird]}];
   s.world_info_settings.world_info.globalSelect=[oldSaved];
 }
 const a={stlo:{jevRecall:true,budgetMode:'fixed',budget:500},entries:Object.fromEntries(harbor.map(e=>[e.uid,e]))};
 if(caseId==='group')a.stlo.characterOverrides={Mara:{budgetMode:'fixed',budget:45},Nora:{budgetMode:'fixed',budget:500}};
 write(path.join(home,'worlds',aBook+'.json'),a);
 // UI picker fixture is pristine; configured reset is tested in manager-list.
 write(path.join(home,'worlds',bBook+'.json'),{...(['settings','ui','density'].includes(caseId)?{}:{stlo:{jevRecall:true,budgetMode:'fixed',budget:500}}),entries:Object.fromEntries(alternate.map(e=>[e.uid,e]))});
 if(caseId==='recommended')write(path.join(home,'worlds',linkedThird+'.json'),{stlo:{priority:4,budgetMode:'fixed',budget:777,alwaysOnPolicy:'protect'},entries:{1:fixture(1,'THIRD','Third linked book')}});
 if(caseId==='manager-list'){
   write(path.join(home,'worlds',linkedThird+'.json'),{entries:{1:fixture(1,'THIRD','Third linked book')}});
   write(path.join(home,'worlds',oldSaved+'.json'),{stlo:{priority:5,budgetMode:'fixed',budget:3456,orderAdjustment:200,randomTrim:true,alwaysOnPolicy:'exempt',jevExclude:true,jevReadingMode:'summary',vectorThreshold:.4,vectorThresholdEnabled:true,characterOverrides:{Mara:{priority:4}}},otherExtension:{keep:true},entries:{1:fixture(1,'OLD','Previous saved book')}});
   write(path.join(home,'worlds',unconfigured+'.json'),{entries:{1:fixture(1,'OTHER','Not managed')}});
 }
 const rows=[{name:'Mara',is_user:false,is_system:false,mes:'The archive is open.',send_date:1700000200000,extra:{}},{name:'Ellis',is_user:true,is_system:false,mes:'What should we remember?',send_date:1700000200001,extra:{}},{name:'Mara',is_user:false,is_system:false,mes:'I examine the seal.',send_date:1700000200002,extra:{}}];
 const chat=(world,group=false)=>[{user_name:'Ellis',character_name:group?'unused':'Mara',chat_metadata:world?{world_info:world}:{}},...rows.map(row=>group&&!row.is_user?{...row,original_avatar:avatar,force_avatar:'/characters/'+avatar}:row)].map(x=>JSON.stringify(x)).join('\n')+'\n';
 fs.writeFileSync(path.join(home,'chats/Mara',baseChat+'.jsonl'),chat(caseId==='au'?aBook:null));
 fs.writeFileSync(path.join(home,'chats/Mara',altChat+'.jsonl'),chat(bBook));
 fs.writeFileSync(path.join(home,'chats/Nora',baseChat+'.jsonl'),chat(null));
 if(caseId==='group'||caseId==='manager-list'){
   if(caseId==='group'){s.active_character=null;s.active_group=groupId;}
   write(path.join(home,'groups',groupId+'.json'),{id:groupId,name:'Synthetic group',members:[avatar,other],allow_self_responses:true,activation_strategy:1,generation_mode:0,disabled_members:[],chat_id:groupChat,chats:[groupChat],auto_mode_delay:5,fav:false,date_last_chat:Date.now()});
   fs.writeFileSync(path.join(home,'group chats',groupChat+'.jsonl'),chat(null,true));
 }
 write(path.join(home,'settings.json'),s);
}
const cases=process.argv.slice(2).length?process.argv.slice(2):['group','au','cancel','stop','settings','ui','report','menu','density','direct','manager-list','recommended'];
const cfg=path.join(root,'config.yaml');
const fixtureConfig=fs.readFileSync(path.join(host,'default/config.yaml'),'utf8');
// Fixtures populate the needed content below the disposable data root.
fs.writeFileSync(cfg,fixtureConfig.replace(/^skipContentCheck:.*$/m,'skipContentCheck: true'));
let browser;
const failures=[];
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.STLO_CHROMIUM_PATH?{executablePath:process.env.STLO_CHROMIUM_PATH}:{})});
 for(const caseId of cases){
   const data=path.join(root,caseId),home=path.join(data,'default-user');
   configure(caseId,home);
   const sf=path.join(home,'settings.json');
   const stlo=()=>read(sf).extension_settings.stlo;
   let baseline=JSON.stringify(stlo());
   const before=[aBook,bBook].map(n=>digest(path.join(home,'worlds',n+'.json')));
   const log=fs.openSync(path.join(evidence,caseId+'-host.log'),'w');
   const server=spawn(process.execPath,['server.js','--configPath',cfg,'--dataRoot',data,'--port',String(port),'--browserLaunchEnabled','false'],{cwd:host,stdio:['ignore',log,log]});
   const result={caseId,decisions:[],rp:[],errors:[],generationTrace:[],performance:{loads:[],generations:[],vectorRequests:0,tokenizerRequests:0,comparisonModules:[],uiStyleLoads:0}};
   const context=await browser.newContext({viewport:{width:['settings','density'].includes(caseId)?390:1280,height:900},locale:'en-US',serviceWorkers:'block',...(caseId==='density'?{isMobile:true,hasTouch:true,deviceScaleFactor:2}: {})});
   const page=await context.newPage();page.setDefaultTimeout(15000);
   let fail=caseId==='cancel',delay=caseId==='stop',pending=false;
   let generationSample;
   try{
     let ready=false;
     const startupDeadline=Date.now()+Number(process.env.STLO_HOST_START_TIMEOUT_MS??90000);
     while(Date.now()<startupDeadline){if(await fetch(url+'/csrf-token',{signal:AbortSignal.timeout(5000)}).then(r=>r.ok).catch(()=>false)){ready=true;break;}if(server.exitCode!==null)break;await pause(700);}
     assert.ok(ready,'host startup');
     page.on('pageerror',e=>result.errors.push(e.message.slice(0,250)));
     page.on('request',request=>{
       const u=new URL(request.url());
       if(u.origin!==url)return;
       if(u.pathname.includes('/api/tokenizers/'))result.performance.tokenizerRequests++;
       if(u.pathname.startsWith('/api/vector/'))result.performance.vectorRequests++;
       if(/\/memoryComparison(?:Ui)?\.mjs$/.test(u.pathname))result.performance.comparisonModules.push(u.pathname.split('/').at(-1));
       if(u.pathname.endsWith('/stloUiStyles.mjs'))result.performance.uiStyleLoads++;
     });
     await context.route(u=>u.origin!==url||u.pathname.startsWith('/api/backends/')||u.pathname.startsWith('/api/vector/'),async route=>{
       const u=new URL(route.request().url());
       if(u.origin!==url)return route.abort();
       if(u.pathname.startsWith('/api/backends/')){
         if(u.pathname.endsWith('/status'))return route.fulfill({json:{data:[{id:model,object:'model',context_length:8192}]}});
         if(u.pathname!=='/api/backends/chat-completions/generate')return route.abort();
         const body=route.request().postDataJSON();
         if(String(body.model).includes('jev-')){
           if(generationSample){
             generationSample.firstJevMs??=Math.round(performance.now()-generationSample.started);
             generationSample.decisionBodyBytes+=Buffer.byteLength(route.request().postData()??'');
           }
           const direct=body.custom_url==='https://api.typesafe.ai/v1/systemone?via=';
           const included=JSON.parse(body.custom_include_body);
           if(direct){
             assert.equal(body.model,'jev-1.14.0');
             assert.equal(body.secret_id,'direct-fixture-secret');
             assert.equal(body.custom_auth,undefined);
             assert.deepEqual(JSON.parse(body.custom_include_headers),{Accept:'application/json'});
             assert.ok(JSON.parse(body.custom_exclude_body).includes('messages'));
             if(included.questions?.test){
               assert.equal(caseId,'direct');
               assert.equal(included.state,'The lantern is red.');
               assert.deepEqual(Object.keys(included.questions),['test']);
               result.directTests=(result.directTests??0)+1;
               return route.fulfill({json:{answers:{test:{choice:'include',probabilities:{include:1,skip:0}}}}});
             }
           }
           const questions=direct?included.questions:included.response_format.questions;
           const state=JSON.parse(direct?included.state:body.messages[0].content);
           const candidates=Object.entries(questions).filter(([key])=>key.startsWith('e')).map(([key,q])=>[key,state.excerptSources?.[key]??JSON.parse(q.instructions.slice(q.instructions.indexOf('{')))]);
           result.decisions.push({books:[...new Set(candidates.map(([,e])=>e.book))],titles:candidates.map(([,e])=>e.title),failed:fail});
           if(fail){fail=false;return route.fulfill({status:503,json:{error:{message:'Synthetic unavailable'}}});}
           if(delay){delay=false;pending=true;await pause(2500);}
           const answers=Object.fromEntries(candidates.map(([key])=>[key,{choice:'include',probabilities:{include:.95,skip:.05}}]));
           if(direct){
             result.directRecall=(result.directRecall??0)+1;
             return route.fulfill({json:{answers,usage:{input_tokens:123,output_tokens:8}}});
           }
           try{return await route.fulfill({json:{choices:[{message:{content:JSON.stringify({answers})},finish_reason:'stop'}],
             ...(caseId==='report'?{usage:{prompt_tokens:123,completion_tokens:8}}:{})}});}catch{return;}
         }
         const content=(body.messages??[]).map(m=>typeof m.content==='string'?m.content:JSON.stringify(m.content??'')).join('\n');
         if(generationSample)generationSample.firstRpMs??=Math.round(performance.now()-generationSample.started);
         result.rp.push({markers:[...harbor,...alternate].filter(e=>content.includes(e.content)).map(e=>e.comment)});
        return route.fulfill({json:{choices:[{index:0,message:{role:'assistant',content:fixtureReply},finish_reason:'stop'}]}});
       }
       if(u.pathname.startsWith('/api/vector/'))return route.fulfill({json:{}});
       return route.continue();
     });
     if(caseId==='report'){
       // CHAT_LOADED can schedule an independent Prompt Manager dry run later.
       // Keep the regular host scanner available and isolate this fixture's
       // state assertions from that background preview.
       const source=fs.readFileSync(path.join(host,'public','scripts','openai.js'),'utf8');
       const isolated=source.replace("return Generate('normal', {}, true);",'return Promise.resolve();');
       assert.notEqual(isolated,source,'report fixture prompt preview hook');
       await context.route(url+'/scripts/openai.js',route=>route.fulfill({contentType:'text/javascript; charset=utf-8',body:isolated}));
     }
     async function openPage(){
       const readyTimeout=Number(process.env.STLO_HOST_PAGE_READY_TIMEOUT_MS)||90000;
       await page.goto(url,{waitUntil:'commit',timeout:readyTimeout});
       await page.waitForFunction(()=>typeof window.stlo_jevInterceptor==='function'&&SillyTavern.getContext().characters.some(c=>c.avatar==='Mara.png'),{},{timeout:readyTimeout});
       await page.locator('#stlo_budget_menu_item').waitFor({state:'attached',timeout:20000});
       result.performance.loads.push(await page.evaluate(()=>({
         dclMs:Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd??0),
         menuReadyMs:Math.round(performance.now()),
         heapMiB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(2):null,
       })));
       // Minimal test-only host for the optional top-bar button, no companion.
       await page.evaluate(async({caseId,groupId,baseChat,avatar})=>{
         const c=SillyTavern.getContext();
         if(!document.getElementById('extensionTopBar')){const bar=document.createElement('div');bar.id='extensionTopBar';document.body.append(bar);}
         if(caseId==='group'){const g=await import('/scripts/group-chats.js');if(c.groupId!==groupId)await g.openGroupById(groupId);}
         else{const i=c.characters.findIndex(x=>x.avatar===avatar);if(Number(c.characterId)!==i||c.groupId!=null)await c.selectCharacterById(i,{switchMenu:false});if(c.getCurrentChatId()!==baseChat)await c.openCharacterChat(baseChat);}
       },{caseId,groupId,baseChat,avatar});
       await pause(500);
       for(const close of await page.locator('dialog[open] .popup-button-cancel:visible').all())await close.evaluate(b=>b.click()).catch(()=>{});
     }
     await openPage();
     // Send the trace to the test process as the events happen. A hung renderer
     // can retain its last phase without a follow-up evaluate() in the timeout handler.
     await page.exposeFunction('recordFixtureGeneration', (attempt, entry) => {
       const trace=result.generationTrace[attempt-1];
       if(trace&&trace.events.length<64)trace.events.push(entry);
     });
     await page.evaluate(fixtureReply=>{
       const c=SillyTavern.getContext();
       window.drafts=[];
       window.ends=[];
       const mark=(phase,detail={})=>{
         const run=window.fixtureRun;
         if(!run||window.fixtureDone||run.events.length>=64)return;
         const entry={phase,elapsedMs:Math.round(performance.now()-run.started),...detail};
         run.events.push(entry);
         window.recordFixtureGeneration(run.attempt,entry).catch(()=>{});
       };
       window.markFixtureGeneration=mark;
       c.eventSource.on(c.eventTypes.GROUP_WRAPPER_STARTED,data=>mark('group-started',{group:data?.selected_group??null}));
       c.eventSource.on(c.eventTypes.GROUP_MEMBER_DRAFTED,id=>{
         const draft={avatar:c.characters[id]?.avatar,cleared:window.STLOMemoryMetrics.context()===null};
         window.drafts.push(draft);
         mark('group-member',draft);
       });
       c.eventSource.on(c.eventTypes.GENERATION_STARTED,(type,_settings,dryRun)=>mark('generation-started',{type,dryRun:Boolean(dryRun)}));
       c.eventSource.on(c.eventTypes.CHAT_COMPLETION_PROMPT_READY,()=>mark('prompt-ready'));
       for(const [event,phase] of [[c.eventTypes.MESSAGE_RECEIVED,'message-received'],[c.eventTypes.CHARACTER_MESSAGE_RENDERED,'message-rendered']]){
         c.eventSource.on(event,(messageId,type)=>{
           const message=SillyTavern.getContext().chat[messageId];
           mark(phase,{messageId,type,avatar:message?.original_avatar??null,fixtureReply:message?.mes===fixtureReply});
         });
       }
       c.eventSource.on(c.eventTypes.GENERATION_ENDED,()=>{
         const generation=window.STLOMemoryMetrics.context()?.generation?.id??null;
         window.ends.push(generation);
         mark('generation-ended',{generation});
       });
       c.eventSource.on(c.eventTypes.GROUP_WRAPPER_FINISHED,data=>mark('group-finished',{group:data?.selected_group??null}));
     },fixtureReply);
     const handle=()=>page.evaluate(()=>window.STLOMemoryMetrics.context()?.generation?.id??null);
     const send=()=>{
       generationSample={started:performance.now(),decisionBodyBytes:0};
       const attempt=result.generationTrace.length+1;
       result.generationTrace.push({attempt,events:[]});
       return page.evaluate(async attempt=>{
         const h=await import('/script.js');
         h.setOnlineStatus('Connected');
         document.querySelector('#send_textarea').value='What should we remember before departure?';
         window.fixtureRun={attempt,started:performance.now(),events:[]};
         window.fixtureDone=false;
         window.fixtureError=null;
         window.markFixtureGeneration('generate-called');
         h.Generate('normal').then(()=>{
           window.markFixtureGeneration('generate-resolved');
           window.fixtureDone=true;
         },error=>{
           window.fixtureError=String(error?.message??error).slice(0,160);
           window.markFixtureGeneration('generate-rejected',{error:window.fixtureError});
           window.fixtureDone=true;
         });
       },attempt);
     };
     const done=async({timeout=replyTimeout,allowRejection=false}={})=>{
       await page.waitForFunction(()=>window.fixtureDone,{},{timeout});
       const outcome=await page.evaluate(()=>({error:window.fixtureError,events:window.fixtureRun.events}));
       result.generationTrace.at(-1).events=outcome.events;
       assert.ok(allowRejection||outcome.error===null,`Generate() rejected: ${outcome.error}`);
       const {started,...sample}=generationSample;
       sample.completeMs=Math.round(performance.now()-started);
       result.performance.generations.push(sample);
       generationSample=null;
       await pause(400);
       return outcome.events;
     };
     if(caseId==='group'){
       await send();
       // The host awaits each group member's reply in sequence.
       const events=await done({timeout:replyTimeout*2});
       result.drafts=await page.evaluate(()=>window.drafts);result.ends=await page.evaluate(()=>window.ends);
       const active=await page.evaluate(async()=>(await import('/scripts/group-chats.js')).is_group_generating??null);
       const rendered=events.filter(event=>event.phase==='message-rendered'&&event.fixtureReply).map(event=>event.avatar);
       const finished=events.filter(event=>event.phase==='group-finished').map(event=>event.group);
       const persisted=fs.readFileSync(path.join(home,'group chats',groupChat+'.jsonl'),'utf8').trim().split(/\r?\n/)
         .map(line=>JSON.parse(line)).filter(message=>!message.is_user&&message.mes===fixtureReply).map(message=>message.original_avatar);
       result.groupCompletion={active,finished,rendered,persisted};
       if(active!==null)assert.equal(active,false,'group still generating after Generate() resolved');
       assert.deepEqual(finished,[groupId],'group wrapper did not finish');
       assert.deepEqual(rendered,[avatar,other],'both group responses must render');
       assert.deepEqual(persisted,[avatar,other],'both group responses must be saved');
       assert.equal(result.rp.length,2);assert.equal(result.decisions.length,2);
       assert.deepEqual(result.drafts,[{avatar,cleared:true},{avatar:other,cleared:true}]);
       assert.ok(result.rp[0].markers.includes('HARBOR_CORE'));
       assert.ok(!result.rp[0].markers.includes('HARBOR_DETAIL'));
       assert.equal(result.rp[1].markers.length,3);
     }else if(caseId==='au'){
       await send();await done();const a=await handle();
       const switchChat=async(name,world)=>{
         await page.evaluate(async n=>{await SillyTavern.getContext().openCharacterChat(n);},name);
         await page.waitForFunction(({name,world})=>{const c=SillyTavern.getContext();return c.getCurrentChatId()===name&&c.chatMetadata.world_info===world;},{name,world});
         return page.evaluate(()=>({world:SillyTavern.getContext().chatMetadata.world_info,cleared:window.STLOMemoryMetrics.context()===null}));
       };
       result.switch=await switchChat(altChat,bBook);
       await send();await done();const b=await handle();
       result.return=await switchChat(baseChat,aBook);
       await send();await done();result.handles=[a,b,await handle()];
       assert.deepEqual(result.switch,{world:bBook,cleared:true});assert.deepEqual(result.return,{world:aBook,cleared:true});
       assert.equal(result.rp.length,3);assert.equal(new Set(result.handles).size,3);assert.ok(result.handles.every(Boolean));
       for(let i=0;i<3;i++){const prefix=i===1?'AU_':'HARBOR_';assert.equal(result.rp[i].markers.length,3);assert.ok(result.rp[i].markers.every(n=>n.startsWith(prefix)));assert.deepEqual(result.decisions[i].books,[i===1?bBook:aBook]);}
     }else if(caseId==='cancel'||caseId==='stop'){
       await send();
       if(caseId==='cancel'){
         const dialog=page.locator('dialog[open]').filter({hasText:'Jev memory recall failed'}).last();await dialog.waitFor({state:'visible',timeout:20000});await dialog.locator('.popup-button-cancel').click();
       }else{
         for(let n=0;n<100&&!pending;n++)await pause(100);
         assert.ok(pending,'pending Jev request');
         await page.evaluate(async()=>{const h=await import('/script.js');h.stopGeneration();});
       }
       await done({allowRejection:true});result.cancel={rp:result.rp.length,handle:await handle(),decisions:result.decisions.length};
       assert.equal(result.cancel.rp,0);assert.equal(result.cancel.handle,null);
       await send();await done();assert.equal(result.rp.length,1);assert.equal(result.decisions.length,2);assert.ok(await handle());
     }else if(caseId==='recommended'){
       const dialog=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const budget=page.locator('#stlo-panel-budget'),jev=page.locator('#stlo-panel-jev');
       const save=dialog.locator('.stlo-footer-save'),button=dialog.locator('.stlo-settings-header .stlo-recommended');
       const preview=page.locator('dialog[open].stlo-popup-compact').filter({has:page.locator('.stlo-recommend-preview-row')});
       const names=[aBook,bBook,linkedThird];
       const row=name=>budget.locator('.stlo-book-card').filter({has:page.locator('.stlo-book-title').filter({hasText:name})});
       const originals=Object.fromEntries(names.map(name=>[name,read(path.join(home,'worlds',name+'.json'))]));
       const nativeSnapshot=()=>{const n=read(sf).world_info_settings;return {percent:Number(n.world_info_budget),cap:Number(n.world_info_budget_cap||0),links:structuredClone(n.world_info)};};
       const nativeBefore=nativeSnapshot();
       const unchanged=()=>{
         assert.equal(JSON.stringify(stlo()),baseline,'recommendation wrote settings before Save');
         assert.deepEqual(nativeSnapshot(),nativeBefore,'recommendation changed native budget or links before Save');
         for(const name of names)assert.deepEqual(read(path.join(home,'worlds',name+'.json')),originals[name],'recommendation changed lorebook before Save');
       };
       const contextSize=await page.evaluate(async()=>Number((await import('/script.js')).getMaxContextSize()));
       const effective=Math.min(22000,Math.round(contextSize*.2));
       const ordinary=Math.min(10000,Math.round(contextSize*.1));
       const checkOrdinary=async()=>{
         const values=await preview.locator('.stlo-recommend-preview-row strong').allTextContents();
         assert.deepEqual(values.map(v=>v.split('→').at(-1).replace(/[^0-9]/g,'')),['10','10000',String(ordinary),String(ordinary)]);
       };
       assert.ok(effective>0);
       await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
       for(const name of names)await row(name).locator('.stlo-book-priority input').waitFor({state:'visible'});
       let extraBookReads=0;
       page.on('request',req=>{if(new URL(req.url()).pathname==='/api/worldinfo/get')extraBookReads++;});
       await button.click();await preview.waitFor();
       await checkOrdinary();
       assert.equal(await jev.locator(':scope > *').count(),0,'preview mounted Jev before approval');
       for(const name of names)assert.ok(!(await preview.innerText()).includes(name),'standalone guessed book roles');
       await preview.locator('.popup-button-cancel').click();await preview.waitFor({state:'hidden'});
       assert.equal(await save.isDisabled(),true);unchanged();
       await page.locator('#stlo-tab-jev').click();
       await button.click();await preview.waitFor();await checkOrdinary();
       await preview.locator('.popup-button-cancel').click();await preview.waitFor({state:'hidden'});
       assert.ok(await jev.isVisible());unchanged();
       await page.locator('#stlo-tab-budget').click();
       await page.evaluate(({aBook,bBook,avatar})=>{
         window.recommendCalls=0;
         window.fixtureRoles={chatKey:'fixture-chat',avatar,nexus:aBook,memory:bBook};
         window.STMBSlothBudget={apiVersion:1,getRoles:()=>{window.recommendCalls++;return {...window.fixtureRoles};}};
       },{aBook,bBook,avatar});
       await pause(400);assert.equal(await page.evaluate(()=>window.recommendCalls),0,'idle manager queried companion');
       await button.click();await preview.waitFor();
       const geometry=async locator=>locator.evaluate(async el=>{
         await Promise.allSettled(el.getAnimations().map(animation=>animation.finished));
         const box=el.getBoundingClientRect(),body=el.querySelector('.popup-content'),footer=el.querySelector('.popup-controls').getBoundingClientRect();
         return {height:box.height,viewport:innerHeight,top:box.top,bottom:box.bottom,footerTop:footer.top,footerBottom:footer.bottom,contentBottom:body.getBoundingClientRect().bottom,scroll:body.scrollHeight,client:body.clientHeight,overflow:body.scrollWidth-body.clientWidth};
       });
       const checkCompact=g=>{
         assert.ok(g.height<=g.viewport*.8+2&&g.top>=0&&g.bottom<=g.viewport+1,JSON.stringify(g));
         assert.ok(g.footerBottom<=g.bottom+1&&g.footerTop>=g.contentBottom-1&&g.overflow<=2,JSON.stringify(g));
       };
       for(const [width,height] of [[1280,900],[390,844],[320,650],[780,390]]){
         await page.setViewportSize({width,height});checkCompact(await geometry(preview));
         assert.equal(await preview.locator('.stlo-recommend-help-body').isVisible(),false);
         await preview.locator('.stlo-recommend-help > summary').click();assert.equal(await preview.locator('.stlo-recommend-help-body').isVisible(),true);
         checkCompact(await geometry(preview));
         await preview.locator('.stlo-recommend-help > summary').click();assert.equal(await preview.locator('.stlo-recommend-help-body').isVisible(),false);
         assert.equal(await preview.locator('.stlo-recommend-option').count(),6);
       }
       await page.setViewportSize({width:1280,height:900});
       const rows=await preview.locator('.stlo-recommend-preview-row').allTextContents();
       assert.ok(rows.some(s=>s.includes(aBook)&&s.includes('6,000')&&s.includes('→ 4')));
       assert.ok(rows.some(s=>s.includes(bBook)&&s.includes('6,000')&&s.includes('→ 2')));
       assert.ok(!rows.some(s=>s.includes(linkedThird)));
       await preview.locator('.popup-button-ok').click();await preview.waitFor({state:'hidden'});
       assert.equal(await budget.locator('[data-stlo-global-percent]').inputValue(),'20');
       assert.equal(await budget.locator('[data-stlo-global-cap]').inputValue(),'22000');
       for(const [name,priority] of [[aBook,4],[bBook,2]]){assert.equal(await row(name).locator('.stlo-budget-number').inputValue(),'6000');assert.equal(await row(name).locator('.stlo-book-priority input').inputValue(),String(priority));}
       assert.equal(await row(linkedThird).locator('.stlo-budget-number').inputValue(),'777');
       await page.locator('#stlo-tab-jev').click();
       assert.equal(await jev.locator('#stlo-jev-character-choice').isChecked(),false);
       assert.equal(await jev.locator('#stlo-jev-budget').inputValue(),String(effective));
       assert.equal(await jev.locator('#stlo-jev-mode-all').isChecked(),true);
       assert.equal(await jev.locator('#stlo-jev-reading-mode-full').isChecked(),true);
       assert.equal(await jev.locator('#stlo-jev-partial').isChecked(),false);
       assert.equal(await jev.locator('#stlo-jev-recent').inputValue(),'17');
       await page.locator('#stlo-tab-budget').click();
       unchanged();assert.equal(extraBookReads,0,'recommendations fetched extra lorebooks');
       await page.evaluate(()=>{window.fixtureRoles.chatKey='different-chat';});
       await save.click();await pause(400);unchanged();
       await page.evaluate(()=>{window.fixtureRoles.chatKey='fixture-chat';});
       await save.click();
       for(let n=0;n<50&&stlo().jevBudget!==effective;n++)await pause(200);
       assert.equal(stlo().jevBudget,effective);
       assert.equal(stlo().jevProfileId,fakeId);
       assert.equal(stlo().jevByCharacter[avatar],false);
       assert.equal(stlo().jevOptions.preset,'balanced');
       assert.equal(stlo().jevOptions.bonus,true);
       assert.equal(stlo().jevOptions.messageLength,0);
       assert.equal(stlo().jevOptions.loreLength,0);
       assert.equal(stlo().jevOptions.recent,17);
       assert.equal(read(sf).world_info_settings.world_info_budget,20);
       assert.equal(read(sf).world_info_settings.world_info_budget_cap,22000);
       for(const [name,priority] of [[aBook,4],[bBook,2]])assert.deepEqual(read(path.join(home,'worlds',name+'.json')),{...originals[name],stlo:{...originals[name].stlo,budget:6000,priority}});
       assert.deepEqual(read(path.join(home,'worlds',linkedThird+'.json')),originals[linkedThird]);
       const calls=await page.evaluate(()=>window.recommendCalls);
       await dialog.locator('.popup-button-ok').click();await dialog.waitFor({state:'hidden'});
       await pause(400);assert.equal(await page.evaluate(()=>window.recommendCalls),calls);
       const postBooks=names.map(name=>digest(path.join(home,'worlds',name+'.json')));
       await page.evaluate(()=>{window.fixtureRoles={};});
       await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
       await button.click();await preview.waitFor();await checkOrdinary();
       await preview.locator('.popup-button-cancel').click();await preview.waitFor({state:'hidden'});
       await page.evaluate(({avatar,aBook})=>{window.fixtureRoles={avatar,chatKey:'fixture-chat',nexus:aBook,memory:'Missing'};},{avatar,aBook});
       await button.click();await preview.waitFor();await checkOrdinary();
       await preview.locator('.popup-button-ok').click();await preview.waitFor({state:'hidden'});
       assert.equal(await budget.locator('[data-stlo-global-percent]').inputValue(),'10');
       assert.equal(await budget.locator('[data-stlo-global-cap]').inputValue(),'10000');
       assert.equal(nativeSnapshot().percent,20);assert.equal(nativeSnapshot().cap,22000);
       await save.click();
       for(let n=0;n<50&&stlo().jevBudget!==ordinary;n++)await pause(200);
       assert.equal(stlo().jevBudget,ordinary);
       assert.equal(nativeSnapshot().percent,10);assert.equal(nativeSnapshot().cap,10000);
       assert.deepEqual(names.map(name=>digest(path.join(home,'worlds',name+'.json'))),postBooks);
       await dialog.locator('.popup-button-ok').click();await dialog.waitFor({state:'hidden'});
       result.recommendation={ordinary,effective,companionCalls:calls,standaloneCancel:true,staleScopeBlocked:true,unchangedOtherBook:true};
       assert.equal(result.decisions.length,0);assert.equal(result.rp.length,0);assert.equal(result.errors.length,0);
       baseline=JSON.stringify(stlo());
     }else if(caseId==='direct'){
       const dialog=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const jev=page.locator('#stlo-panel-jev');
       await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
       await page.locator('#stlo-tab-jev').click();
       assert.equal(await jev.locator('#stlo-jev-connection').evaluate(el=>el.open),false);
       assert.equal(await jev.locator('#stlo-jev-direct-key').isVisible(),false);
       assert.equal(await jev.locator('#stlo-jev-shared').evaluate(el=>el.open),false);
       assert.equal(await jev.locator('#stlo-jev-advanced').evaluate(el=>el.open),false);
       assert.equal(await jev.locator('.stlo-jev-callout').count(),3);
       assert.equal(await jev.locator('#stlo-jev-shared #stlo-jev-request-mode').count(),1);
       assert.equal(await jev.locator('#stlo-jev-advanced #stlo-jev-request-mode').count(),0);
       await jev.locator('#stlo-jev-shared > summary').click();
       assert.equal(await jev.locator('#stlo-jev-request-split').isVisible(),true);
       assert.equal(await jev.locator('#stlo-jev-request-split').isChecked(),true);
       assert.equal(await jev.locator('#stlo-jev-request-single').isEnabled(),true);
       assert.equal(await jev.locator('#stlo-jev-request-unavailable').isVisible(),false);
       const autoLong=jev.locator('#stlo-jev-request-auto-long');
       await autoLong.check();
       assert.notEqual(stlo().jevOptions.requestMode,'auto-long');
       await dialog.locator('.stlo-footer-save').click();
       for(let n=0;n<30&&stlo().jevOptions.requestMode!=='auto-long';n++)await pause(200);
       assert.equal(stlo().jevOptions.requestMode,'auto-long');
       assert.equal(await autoLong.isChecked(),true);
       await jev.locator('#stlo-jev-request-single').check();
       await dialog.locator('.stlo-footer-save').click();
       for(let n=0;n<30&&stlo().jevOptions.requestMode!=='single';n++)await pause(200);
       assert.equal(stlo().jevOptions.requestMode,'single');
       const savedDirectSettings=JSON.stringify(stlo());
       // The explicit settings save is intentional; subsequent generation
       // must preserve this new baseline rather than the pre-save fixture.
       baseline=savedDirectSettings;
       await jev.locator('#stlo-jev-shared > summary').click();
       await jev.locator('#stlo-jev-connection > summary').click();
       assert.equal(await jev.locator('#stlo-jev-budget').isVisible(),false);
       const key=jev.locator('#stlo-jev-direct-key');
       assert.equal(await key.inputValue(),'');
       assert.equal(await key.getAttribute('placeholder'),'••••••••••••');
       assert.equal(await jev.locator('#stlo-jev-direct-key-save').isDisabled(),true);
       assert.deepEqual(await jev.locator('#stlo-jev-direct-test-row > *').evaluateAll(nodes=>nodes.map(el=>el.id)),['stlo-jev-direct-key-save','stlo-jev-direct-test','stlo-jev-direct-key-status']);
       assert.equal(await jev.locator('#stlo-jev-direct-key-status').textContent(),'Key saved');
       assert.equal(await jev.locator('[data-i18n="stlo.jev.directTestHelp"]').count(),0);
       await jev.locator('#stlo-jev-direct-test').click();
       await page.getByText('Direct Jev connection succeeded.',{exact:true}).waitFor();
       assert.equal(result.directTests,1);
       assert.equal(result.decisions.length,0);
       assert.equal(result.rp.length,0);
       await jev.locator('#stlo-jev-connection > summary').click();
       assert.equal(await key.isVisible(),false);
       await jev.locator('#stlo-jev-shared > summary').click();
       assert.equal(await jev.locator('#stlo-jev-budget').isVisible(),true);
       assert.equal(await key.isVisible(),false);
       assert.equal(await jev.locator('#stlo-jev-advanced').evaluate(el=>el.open),false);
       await jev.locator('#stlo-jev-shared > summary').click();
       assert.equal(await jev.locator('#stlo-jev-budget').isVisible(),false);
       await dialog.locator('.popup-button-ok').click();
       await dialog.waitFor({state:'hidden'});
       await send();await done();
       assert.equal(result.directRecall,1);
       assert.equal(result.decisions.length,1);
       assert.equal(result.rp.length,1);
       assert.deepEqual(new Set(result.rp[0].markers),new Set(harbor.map(e=>e.comment)));
       assert.equal(JSON.stringify(stlo()),savedDirectSettings,'connection test changed saved settings');
     }else if(caseId==='manager-list'){
       const budget=page.locator('#stlo-panel-budget');
       const dialog=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const books=budget.locator('.stlo-book-card');
       const row=name=>books.filter({has:page.locator('.stlo-book-title').filter({hasText:name})});
       const picker=budget.locator('.stlo-manager-add-select');
       const add=budget.locator('.stlo-manager-add');
       const save=dialog.locator('.stlo-footer-save');
       const titles=()=>books.locator('.stlo-book-title').allTextContents();
       const names=()=>picker.locator('option').evaluateAll(options=>options.map(o=>o.value).filter(Boolean));
       const currentIndex=()=>stlo().managerBookIndex?.scopes?.['character:'+avatar];
       const open=async expected=>{
         await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
         await page.waitForFunction(n=>document.querySelectorAll('#stlo-panel-budget .stlo-book-card .stlo-book-priority:not([hidden]) input').length===n,expected);
       };
       const close=async()=>{await dialog.locator('.popup-button-ok').click();await dialog.waitFor({state:'hidden'});};
       const switchTo=async who=>{
         await page.evaluate(async ({who,baseChat})=>{
           const c=SillyTavern.getContext(),i=c.characters.findIndex(x=>x.avatar===who);
           await c.selectCharacterById(i,{switchMenu:false});
           if(c.getCurrentChatId()!==baseChat)await c.openCharacterChat(baseChat);
         },{who,baseChat});
         await page.waitForFunction(who=>{const c=SillyTavern.getContext();return c.groupId==null&&c.characters[c.characterId]?.avatar===who;},who);
       };
       // Native editor selection and v1 saved/excluded metadata must not affect membership.
       await page.evaluate(async name=>{
         const wi=await import('/scripts/world-info.js');
         const select=document.querySelector('#world_editor_select');
         if(!select||!wi.world_names.includes(name))throw Error('fixture editor selector missing');
         select.value=String(wi.world_names.indexOf(name));
       },unconfigured);
       const allFiles=[aBook,bBook,linkedThird,oldSaved,unconfigured];
       const original=Object.fromEntries(allFiles.map(name=>[name,read(path.join(home,'worlds',name+'.json'))]));
       const originalLinks=structuredClone(read(sf).world_info_settings.world_info);
       const originalShared=structuredClone(stlo());
       const assertFiles=reset=>{
         for(const name of allFiles){
           const expected=structuredClone(original[name]);
           if(reset&&name===oldSaved)delete expected.stlo;
           assert.deepEqual(read(path.join(home,'worlds',name+'.json')),expected,'only explicit non-linked reset may change STLO metadata');
         }
         assert.deepEqual(read(sf).world_info_settings.world_info,originalLinks,'manager must not unlink books');
         const {managerBookIndex,...shared}=stlo(),{managerBookIndex:oldIndex,...sharedBefore}=originalShared;
         assert.deepEqual(shared,sharedBefore,'manager must not modify shared Jev settings');
       };
       await open(3);
       assert.deepEqual(new Set(await titles()),new Set([aBook,bBook,linkedThird]));
       assert.equal(await books.count(),3);
       assert.equal(await budget.locator('#stlo-manager-protect').count(),0);
       assert.equal(await budget.locator('#stlo-manager-all').evaluate(input=>input.closest('.stlo-manager-filter').nextElementSibling.classList.contains('stlo-manager-actions')),true);
       assert.equal(await budget.locator('.stlo-book-advanced-body > *').count(),0);
       for(const name of [aBook,bBook,linkedThird]){
         const lock=row(name).locator('.stlo-book-remove');
         assert.equal(await lock.isDisabled(),true);
         assert.equal(await lock.locator('.fa-lock').count(),1);
         await lock.evaluate(button=>button.dispatchEvent(new MouseEvent('click',{bubbles:true})));
       }
       assert.equal(await books.count(),3,'linked book cannot be removed even by delegated click');
       assert.deepEqual(await names(),[oldSaved],'default picker offers the active global book only');
       await budget.locator('#stlo-manager-all').check();
       assert.ok((await names()).includes(unconfigured));
       assert.equal(await books.count(),3,'show-all must not add rows');
       await budget.locator('#stlo-manager-all').uncheck();
       await picker.selectOption(oldSaved);
       await add.click();
       await row(oldSaved).locator('.stlo-book-priority input').waitFor();
       assert.equal(await row(oldSaved).locator('.stlo-budget-number').inputValue(),'3456');
       assert.equal(await row(oldSaved).locator('.stlo-book-remove').isEnabled(),true);
       assert.equal(await save.isEnabled(),true,'adding saved metadata still requires explicit membership save');
       await save.click();
       await page.waitForFunction(()=>document.querySelector('dialog[open] .stlo-footer-save')?.disabled===true);
       for(let n=0;n<30&&!currentIndex()?.added.includes(oldSaved);n++)await pause(200);
       assert.ok(currentIndex()?.added.includes(oldSaved));
       assertFiles(false);
       const beforeDrag=await titles();
       const drag=async (from,to,after=false,touch=false)=>{
         const handle=row(from).locator('.stlo-book-drag');
         await handle.scrollIntoViewIfNeeded();
         const target=row(to);
         await target.scrollIntoViewIfNeeded();
         const a=await handle.boundingBox(),b=await target.boundingBox();
         const x=a.x+a.width/2,y=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height*(after?.75:.25);
         const prior=await titles();
         if(touch){
           const cdp=await context.newCDPSession(page);
           await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
           await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:tx,y:ty}]});
           assert.deepEqual(await titles(),prior);
           await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
           await cdp.detach();
         }else{
           await page.mouse.move(x,y);
           await page.mouse.down();
           await page.mouse.move(tx,ty,{steps:5});
           assert.deepEqual(await titles(),prior);
           await page.mouse.up();
         }
       };
       await drag(oldSaved,beforeDrag[0]);
       assert.equal((await titles())[0],oldSaved);
       assert.equal(await books.locator('[data-stlo-drop]').count(),0);
       for(let n=0;n<30&&currentIndex()?.order[0]!==oldSaved;n++)await pause(200);
       assert.equal(currentIndex().order[0],oldSaved);
       const mouseOrder=await titles();
       await close();
       await switchTo(other);
       await open(1);
       assert.deepEqual(await titles(),[unconfigured],'other character must not inherit prior rows');
       assert.equal(await row(unconfigured).locator('.stlo-book-remove').isDisabled(),true);
       await close();
       await switchTo(avatar);
       await open(4);
       assert.deepEqual(await titles(),mouseOrder,'original character restores only its own extras and order');
       await page.setViewportSize({width:390,height:900});
       await drag(mouseOrder[0],mouseOrder[1],true,true);
       assert.equal((await titles())[1],oldSaved);
       await row(oldSaved).locator('.stlo-book-drag').focus();
       await page.keyboard.press('ArrowUp');
       assert.deepEqual(await titles(),mouseOrder);
       await page.setViewportSize({width:1280,height:900});
       const confirmReset=page.locator('dialog[open].stlo-popup-compact').last();
       await row(oldSaved).locator('.stlo-book-remove').click();
       await confirmReset.locator('.popup-button-cancel').click();
       assert.equal(await row(oldSaved).count(),1);
       assertFiles(false);
       await row(oldSaved).locator('.stlo-book-remove').click();
       await confirmReset.locator('.popup-button-ok').click();
       await row(oldSaved).waitFor({state:'detached'});
       for(let n=0;n<30&&currentIndex()?.added.includes(oldSaved);n++)await pause(200);
       assert.ok(!currentIndex().added.includes(oldSaved));
       assertFiles(true);
       await close();
       await openPage();
       await open(3);
       assert.deepEqual(new Set(await titles()),new Set([aBook,bBook,linkedThird]));
       await picker.selectOption(oldSaved);
       await add.click();
       await row(oldSaved).locator('.stlo-book-priority input').waitFor();
       assert.equal(await row(oldSaved).locator('.stlo-book-priority input').inputValue(),'3');
       assert.equal(await row(oldSaved).locator('.stlo-budget-mode-select').inputValue(),'default');
       assert.equal(await row(oldSaved).locator('.stlo-budget-number').isVisible(),false);
       await row(oldSaved).locator('.stlo-book-advanced > summary').click();
       await row(oldSaved).locator('.stlo-book-order-budget').waitFor();
       assert.equal(await row(oldSaved).locator('[data-stlo-field="stlo-always-on-protect"]').isChecked(),true);
       assert.equal(await row(oldSaved).locator('[data-stlo-field="stlo-jev-book-reading-mode-inherit"]').isChecked(),true);
       assert.equal(await row(oldSaved).locator('[data-stlo-field="lorebook_random_trim"]').isChecked(),false);
       await save.click();
       await page.waitForFunction(()=>document.querySelector('dialog[open] .stlo-footer-save')?.disabled===true);
       for(let n=0;n<30&&!currentIndex()?.added.includes(oldSaved);n++)await pause(200);
       assert.ok(currentIndex().added.includes(oldSaved));
       await close();
       await open(4);
       assert.equal(await row(oldSaved).locator('.stlo-book-priority input').inputValue(),'3');
       assertFiles(true);
       await close();
       await page.evaluate(async groupId=>{await (await import('/scripts/group-chats.js')).openGroupById(groupId);},groupId);
       await page.waitForFunction(id=>String(SillyTavern.getContext().groupId)===id,groupId);
       await open(4);
       assert.deepEqual(new Set(await titles()),new Set([aBook,bBook,linkedThird,unconfigured]),'group shows member links, not character extras');
       assert.equal(await books.locator('.stlo-book-remove:disabled').count(),4);
       await close();
       result.resetPreservesLoreAndLinks=true;
       result.managerList={scope:'character:'+avatar,index:stlo().managerBookIndex,otherCharacterIsolated:true,groupLinksProtected:true};
       assert.equal(result.decisions.length,0);
       assert.equal(result.rp.length,0);
       baseline=JSON.stringify(stlo());
     }else if(caseId==='settings'){
       const dialog=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const budget=page.locator('#stlo-panel-budget');
       const jev=page.locator('#stlo-panel-jev');
       const priority=budget.locator('.stlo-book-priority input').first();
       const mode=budget.locator('.stlo-budget-mode-select').first();
       const value=budget.locator('.stlo-budget-number').first();
       const bookPath=path.join(home,'worlds',aBook+'.json');
       const originalBook=read(bookPath);
       const open=async()=>{
         await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
         await priority.waitFor({state:'visible'});
       };
       const fill=async()=>{
         await priority.fill('4');
         assert.equal(await value.inputValue(),'500');
         await mode.selectOption('percentage_budget');
         await value.fill('50');
         await mode.selectOption('ignore_budget');
         assert.equal(await value.isVisible(),false);
         assert.equal(await value.isDisabled(),true);
         await mode.selectOption('default');
         assert.equal(await value.isVisible(),false);
         await mode.selectOption('fixed');
         assert.equal(await value.inputValue(),'500');
         await mode.selectOption('percentage_budget');
         assert.equal(await value.inputValue(),'50');
         const total=Number((await budget.locator('.stlo-manager-total').textContent()).replace(/\D/g,''));
         const preview=Number((await budget.locator('.stlo-budget-preview').first().textContent()).replace(/\D/g,''));
         assert.ok(total>0);
         assert.equal(preview,Math.floor(total*.5));
         const row=budget.locator('.stlo-book-card').first();
         assert.equal(await row.locator('.stlo-book-advanced-body > *').count(),0);
         await row.locator('.stlo-book-advanced > summary').click();
         await row.locator('.stlo-book-order-budget').waitFor();
         assert.equal(await budget.locator('#stlo-manager-protect').count(),0);
         assert.equal(await row.locator('[data-stlo-field="stlo-always-on-protect"]').isChecked(),true,'legacy protected default remains selected');
         await row.locator('[data-stlo-field="stlo-always-on-normal"]').check();
         assert.equal(await row.locator('[data-stlo-field="stlo-always-on-protect"]').isChecked(),false);
         assert.equal(await row.locator('.stlo-book-advanced-body > .stlo-book-callout').count(),5);
         assert.equal(await row.locator('.stlo-book-group-callout').evaluate(el=>el.open),false);
         assert.equal(await row.locator('.stlo-book-jev-settings .stlo-jev-radio').count(),0);
         assert.equal(await row.locator('.stlo-jev-reading-book .stlo-policy-radio').count(),4);
         assert.equal(await row.locator('.stlo-jev-reading-book label strong').count(),0);
         assert.equal(await row.locator('.stlo-book-order-budget [data-stlo-field="lorebook_random_trim"]').count(),1);
         await row.locator('[data-stlo-field="stlo-always-on-guarantee"]').check();
         await row.locator('[data-stlo-field="stlo-always-on-exempt"]').check();
         assert.equal(await row.locator('[data-stlo-field="stlo-always-on-guarantee"]').isChecked(),false);
         await row.locator('[data-stlo-field="lorebook_random_trim"]').check();
         await row.locator('[data-stlo-field="stlo-jev-book-reading-mode-summary"]').check();
         assert.equal(await row.locator('.stlo-group-card').count(),0);
         await page.locator('#stlo-tab-jev').click();
         assert.equal(await jev.locator('#stlo-jev-character-name').textContent(),'Mara');
         assert.equal(await jev.locator('#stlo-jev-connection').evaluate(el=>el.open),false);
         await jev.locator('#stlo-jev-connection > summary').click();
         assert.equal(await jev.locator('#stlo-jev-connection-method').inputValue(),'profile');
         assert.equal(await jev.locator('#stlo-jev-direct-key-row').isVisible(),false);
         await jev.locator('#stlo-jev-connection-method').selectOption('direct');
         assert.equal(await jev.locator('#stlo-jev-profile-row').isVisible(),false);
         assert.equal(await jev.locator('#stlo-jev-direct-key-row').isVisible(),true);
         assert.equal(await jev.locator('#stlo-jev-direct-key').getAttribute('type'),'password');
         assert.equal(await jev.locator('#stlo-jev-direct-key-save').isDisabled(),true);
         assert.equal(await jev.locator('#stlo-jev-direct-test').isDisabled(),true);
         await jev.locator('#stlo-jev-direct-key').fill('synthetic-unsaved-key');
         assert.equal(await jev.locator('#stlo-jev-direct-key-save').isEnabled(),true);
         await jev.locator('#stlo-jev-connection-method').selectOption('profile');
         assert.equal(await jev.locator('#stlo-jev-profile').inputValue(),fakeId);
         assert.equal(await jev.locator('#stlo-jev-direct-key-row').isVisible(),false);
         assert.equal(await jev.locator('#stlo-jev-direct-key').inputValue(),'');
         assert.equal(await jev.locator('#stlo-jev-budget').isVisible(),false);
         await jev.locator('#stlo-jev-shared > summary').click();
         assert.equal(await jev.locator('#stlo-jev-budget').isVisible(),true);
         assert.equal(await jev.locator('#stlo-jev-adaptive-threshold').isVisible(),false);
         await jev.locator('#stlo-jev-character-choice').uncheck();
         assert.equal(await jev.locator('#stlo-jev-budget').inputValue(),'2000');
         await jev.locator('#stlo-jev-mode-adaptive').check();
         await jev.locator('#stlo-jev-reading-mode-two-stage').check();
         await jev.locator('#stlo-jev-budget').fill('3210');
         await jev.locator('#stlo-jev-adaptive-threshold').fill('43210');
         assert.equal(await jev.locator('#stlo-jev-request-split').isChecked(),true);
         assert.equal(await jev.locator('#stlo-jev-request-single').isDisabled(),true);
         assert.equal(await jev.locator('#stlo-jev-request-auto-long').isVisible(),false);
         assert.equal(await jev.locator('#stlo-jev-request-auto-long').isDisabled(),true);
         assert.equal(await jev.locator('#stlo-jev-request-unavailable').isVisible(),true);
         await jev.locator('#stlo-jev-advanced > summary').click();
         await jev.locator('#stlo-jev-partial').check();
         await jev.locator('#stlo-jev-recent').fill('17');
         await page.locator('#stlo-tab-report').click();
         await page.locator('#stlo-panel-report .stlo-report-toolbar').waitFor();
         assert.equal(await page.locator('.stlo-open-comparison').count(),0);
         await page.locator('#stlo-tab-budget').click();
         assert.equal(await priority.inputValue(),'4');
         assert.equal(await value.inputValue(),'50');
       };
       await open();
       assert.equal(await page.locator('#stlo_jev_settings_menu_item').count(),0);
       assert.equal(await jev.locator('input').count(),0);
       await budget.locator('#stlo-manager-all').check();
       const picker=budget.locator('.stlo-manager-add-select');
       const choices=await picker.locator('option').evaluateAll(options=>options.map(option=>option.value));
       assert.ok(choices.includes(bBook));
       assert.ok(!choices.includes(aBook));
       assert.equal(choices.length,new Set(choices).size);
       await picker.selectOption(bBook);
       await budget.locator('.stlo-manager-add').click();
       const added=budget.locator('.stlo-book-card').nth(1);
       await added.locator('.stlo-book-priority input').waitFor();
       await added.locator('.stlo-book-remove').click();
       await added.waitFor({state:'detached'});
       assert.equal(await budget.locator('.stlo-book-card').count(),1);
       assert.equal(await budget.locator('.stlo-manager-add').isEnabled(),true);
       await fill();
       await dialog.locator('.popup-button-ok').click();
       const discard=page.locator('dialog[open].stlo-popup-compact').last();
       await discard.locator('.popup-button-cancel').click();
       assert.equal(await priority.inputValue(),'4');
       await dialog.locator('.popup-button-ok').click();
       await discard.locator('.popup-button-ok').click();
       await dialog.waitFor({state:'hidden'});
       await pause(1200);
       assert.equal(JSON.stringify(stlo()),baseline,'discard changed settings');
       assert.equal(digest(bookPath),before[0],'discard changed the lorebook');

       await open();
       await fill();
       await priority.fill('8');
       await dialog.locator('.stlo-footer-save').click();
       assert.equal(await priority.evaluate(input=>input.validity.rangeOverflow),true);
       assert.equal(digest(bookPath),before[0],'invalid priority changed the lorebook');
       await priority.fill('4');
       await dialog.locator('.stlo-footer-save').click();
       await dialog.locator('.stlo-footer-save').waitFor({state:'visible'});
       for(let n=0;n<50&&(read(bookPath).stlo.budgetMode!=='percentage_budget'||stlo().jevBudget!==3210);n++)await pause(200);
       const savedBook=read(bookPath);
       assert.deepEqual(savedBook,{...originalBook,stlo:{...originalBook.stlo,priority:4,budgetMode:'percentage_budget',budget:50,randomTrim:true,alwaysOnPolicy:'exempt',jevReadingMode:'summary'}});
       // The shared footer commits both tabs; an invalid budget commits neither.
       await page.locator('#stlo-tab-jev').click();
       assert.equal(await jev.locator('#stlo-jev-budget').inputValue(),'3210');
       assert.equal(await jev.locator('#stlo-jev-character-choice').isChecked(),false);
       for(let n=0;n<30&&stlo().jevBudget!==3210;n++)await pause(200);
       const saved=stlo();
       assert.equal(saved.jevBudget,3210);
       assert.deepEqual(saved.jevByCharacter,{[avatar]:false,[other]:true});
       assert.equal(saved.jevOptions.mode,'adaptive');
       assert.equal(saved.jevOptions.readingMode,'two-stage');
       assert.equal(saved.jevOptions.adaptiveThreshold,43210);
       assert.equal(saved.jevOptions.recent,17);
       assert.equal(saved.jevOptions.partialInjection,true);
       await dialog.locator('.popup-button-ok').click();
       await dialog.waitFor({state:'hidden'});
       await openPage();
       await open();
       assert.equal(await priority.inputValue(),'4');
       assert.equal(await mode.inputValue(),'percentage_budget');
       assert.equal(await value.inputValue(),'50');
       await budget.locator('.stlo-book-advanced > summary').first().click();
       assert.equal(await budget.locator('[data-stlo-field="stlo-always-on-exempt"]').first().isChecked(),true);
       assert.equal(await budget.locator('[data-stlo-field="stlo-jev-book-reading-mode-summary"]').first().isChecked(),true);
       await page.locator('#stlo-tab-jev').click();
       result.reopened=await page.evaluate(()=>({
         mode:document.querySelector('input[name="stlo-jev-mode"]:checked')?.value,
         readingMode:document.querySelector('input[name="stlo-jev-reading-mode"]:checked')?.value,
         budget:document.querySelector('#stlo-jev-budget')?.value,
         threshold:document.querySelector('#stlo-jev-adaptive-threshold')?.value,
         partial:document.querySelector('#stlo-jev-partial')?.checked,
         recent:document.querySelector('#stlo-jev-recent')?.value,
       }));
       assert.deepEqual(result.reopened,{mode:'adaptive',readingMode:'two-stage',budget:'3210',threshold:'43210',partial:true,recent:'17'});
       await dialog.locator('.popup-button-ok').click();
       await dialog.waitFor({state:'hidden'});
       assert.deepEqual(stlo(),saved,'reopening changed settings');
       // Exercise key registration against the real disposable host's vault.
       // Only fixture values are written; no provider request is made.
       const originalCustomId=await page.evaluate(async()=>{
         const {getRequestHeaders}=await import('/script.js');
         const response=await fetch('/api/secrets/write',{method:'POST',headers:getRequestHeaders(),
           body:JSON.stringify({key:'api_key_custom',value:'synthetic-rp-custom-key',label:'RP fixture'})});
         if(!response.ok)throw Error('fixture secret write failed');
         return (await response.json()).id;
       });
       await open();
       await page.locator('#stlo-tab-jev').click();
       await jev.locator('#stlo-jev-connection > summary').click();
       await jev.locator('#stlo-jev-connection-method').selectOption('direct');
       await jev.locator('#stlo-jev-direct-key').fill('synthetic-typesafe-key');
       await jev.locator('#stlo-jev-direct-key-save').click();
       await page.waitForFunction(()=>document.querySelector('#stlo-jev-direct-key-status')?.textContent==='Key saved');
       assert.equal(await jev.locator('#stlo-jev-direct-key').inputValue(),'');
       assert.equal(await jev.locator('#stlo-jev-direct-key').getAttribute('placeholder'),'••••••••••••');
       assert.equal(await jev.locator('#stlo-jev-direct-test').isEnabled(),true);
       await jev.locator('#stlo-jev-shared > summary').click();
       await jev.locator('#stlo-jev-request-single').check();
       await dialog.locator('.stlo-footer-save').click();
       for(let n=0;n<30&&stlo().jevConnectionMode!=='direct';n++)await pause(200);
       const directSettings=stlo();
       assert.equal(directSettings.jevConnectionMode,'direct');
       assert.equal(directSettings.jevOptions.requestMode,'single');
       assert.equal(directSettings.jevProfileId,fakeId);
       assert.ok(directSettings.jevDirectSecretId);
       assert.notEqual(directSettings.jevDirectSecretId,originalCustomId);
       assert.ok(!JSON.stringify(directSettings).includes('synthetic-typesafe-key'));
       const activeCustom=await page.evaluate(async()=>{
         const {getRequestHeaders}=await import('/script.js');
         const response=await fetch('/api/secrets/read',{method:'POST',headers:getRequestHeaders()});
         if(!response.ok)throw Error('fixture secret state failed');
         const data=await response.json();
         return data.api_key_custom.map(({id,active})=>({id,active}));
       });
       assert.equal(activeCustom.find(item=>item.active)?.id,originalCustomId);
       assert.equal(activeCustom.find(item=>item.id===directSettings.jevDirectSecretId)?.active,false);
       await dialog.locator('.popup-button-ok').click();
       await dialog.waitFor({state:'hidden'});
       await openPage();
       await open();
       await page.locator('#stlo-tab-jev').click();
       assert.equal(await jev.locator('#stlo-jev-connection').evaluate(el=>el.open),false);
       await jev.locator('#stlo-jev-connection > summary').click();
       assert.equal(await jev.locator('#stlo-jev-connection-method').inputValue(),'direct');
       assert.equal(await jev.locator('#stlo-jev-direct-key-status').textContent(),'Key saved');
       assert.equal(await jev.locator('#stlo-jev-direct-key').inputValue(),'');
       assert.equal(await jev.locator('#stlo-jev-direct-key').getAttribute('placeholder'),'••••••••••••');
       assert.equal(await jev.locator('#stlo-jev-direct-key-save').isDisabled(),true);
       await jev.locator('#stlo-jev-shared > summary').click();
       assert.equal(await jev.locator('#stlo-jev-request-single').isChecked(),true);
       await jev.locator('#stlo-jev-connection-method').selectOption('profile');
       assert.equal(await jev.locator('#stlo-jev-request-split').isChecked(),true);
       assert.equal(await jev.locator('#stlo-jev-request-single').isDisabled(),true);
       assert.equal(await jev.locator('#stlo-jev-profile').inputValue(),fakeId);
       await dialog.locator('.stlo-footer-save').click();
       for(let n=0;n<30&&stlo().jevConnectionMode!=='profile';n++)await pause(200);
       assert.equal(stlo().jevConnectionMode,'profile');
       assert.equal(stlo().jevDirectSecretId,directSettings.jevDirectSecretId);
       await dialog.locator('.popup-button-ok').click();
       await dialog.waitFor({state:'hidden'});
       assert.deepEqual(read(bookPath),savedBook);
       assert.equal(digest(path.join(home,'worlds',bBook+'.json')),before[1],'unrelated book changed');
       result.savedBytes=Buffer.byteLength(JSON.stringify(saved));
       assert.equal(result.rp.length,0);
       assert.equal(result.decisions.length,0);
       assert.equal(result.errors.length,0);
     }else if(caseId==='ui'){
       const shell=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const budget=page.locator('#stlo-panel-budget');
       const jev=page.locator('#stlo-panel-jev');
       const check=async dialog=>{
         await dialog.waitFor({state:'visible'});
         await dialog.evaluate(el=>Promise.allSettled(el.getAnimations().map(animation=>animation.finished)));
         const bounds=await dialog.evaluate(el=>{
           const {width,left,right,top,bottom}=el.getBoundingClientRect();
           const scroll=el.querySelector('.popup-content');
           return {width,left,right,top,bottom,view:innerWidth,viewHeight:innerHeight,scroll:scroll.scrollWidth,client:scroll.clientWidth,
             contentHeight:scroll.scrollHeight,clientHeight:scroll.clientHeight};
         });
         assert.ok(bounds.width<=Math.min(680,bounds.view)+1,JSON.stringify(bounds));
         assert.ok(bounds.left>=0&&bounds.right<=bounds.view+1&&bounds.top>=0&&bounds.bottom<=bounds.viewHeight+1,JSON.stringify(bounds));
         assert.ok(bounds.scroll<=bounds.client+2,JSON.stringify(bounds));
         if(await dialog.evaluate(el=>el.classList.contains('stlo-settings-popup'))){
           assert.ok(bounds.bottom-bounds.top<=bounds.viewHeight*.8+2,JSON.stringify(bounds));
           const footer=await dialog.evaluate(el=>({contentBottom:el.querySelector('.popup-content').getBoundingClientRect().bottom,footerTop:el.querySelector('.popup-controls').getBoundingClientRect().top,footerBottom:el.querySelector('.popup-controls').getBoundingClientRect().bottom,dialogBottom:el.getBoundingClientRect().bottom}));
           assert.ok(footer.footerTop>=footer.contentBottom-1&&footer.footerBottom<=footer.dialogBottom+1,JSON.stringify(footer));
         }
         return bounds;
       };
       result.layouts=[];
       for(const width of [1280,820,430,390,360,320]){
         await page.setViewportSize({width,height:900});
         await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
         await budget.locator('.stlo-book-priority input').first().waitFor();
         assert.equal(await jev.locator('input').count(),0,'Jev mounted before its tab opened');
         const manager=await check(shell);
         const first=budget.locator('.stlo-book-card').first();
         const bounds=await first.evaluate(row=>{
           const rect=selector=>row.querySelector(selector).getBoundingClientRect();
           return {title:rect('.stlo-book-title').top,priority:rect('.stlo-book-priority input').top,
             limit:rect('.stlo-budget-mode-select').top,remove:rect('.stlo-book-remove').height};
         });
         assert.equal(bounds.priority,bounds.limit,JSON.stringify(bounds));
         assert.ok(bounds.title<bounds.priority,JSON.stringify(bounds));
         assert.ok(bounds.remove>=26&&bounds.remove<=38,JSON.stringify(bounds));
         await budget.locator('#stlo-manager-all').check();
         await budget.locator('.stlo-manager-add-select').selectOption(bBook);
         await budget.locator('.stlo-manager-add').click();
         const second=budget.locator('.stlo-book-card').nth(1);
         await second.locator('.stlo-book-priority input').waitFor();
         await second.locator('.stlo-book-title').evaluate(title=>title.textContent='길이가아주긴로어북이름을넣어도화면이넘치지않아야한다VeryLongLorebookNameWithoutSpaces');
         await check(shell);
         await page.screenshot({path:path.join(evidence,'budget-'+width+'.png')});
         await first.locator('.stlo-book-advanced > summary').click();
         await first.locator('.stlo-book-order-budget').waitFor();
         assert.equal(await first.locator('.stlo-book-advanced-body > .stlo-book-callout').count(),5);
         const radioStyles=await first.locator('.stlo-jev-reading-book .stlo-policy-radio, .stlo-always-on-policy .stlo-policy-radio').evaluateAll(rows=>rows.map(r=>({weight:getComputedStyle(r.querySelector('span')).fontWeight,border:getComputedStyle(r).borderTopWidth,overflow:r.scrollWidth-r.clientWidth})));
         assert.ok(radioStyles.every(r=>r.weight==='400'&&r.border==='0px'&&r.overflow<=2),JSON.stringify(radioStyles));
         await check(shell);
         await page.screenshot({path:path.join(evidence,'book-advanced-'+width+'.png')});
         await first.locator('.stlo-book-advanced > summary').click();
         await second.locator('.stlo-book-remove').click();
         await second.waitFor({state:'detached'});
         await page.locator('#stlo-tab-budget').focus();
         await page.keyboard.press('ArrowRight');
         assert.equal(await page.locator('#stlo-tab-jev').getAttribute('aria-selected'),'true');
         const tabBorder=await page.locator('#stlo-tab-jev').evaluate(tab=>{
           const style=getComputedStyle(tab);
           return [style.borderTopWidth,style.borderBottomWidth];
         });
         assert.deepEqual(tabBorder,['0px','2px'],'selected tab uses the approved underline');
         await jev.locator('#stlo-jev-connection > summary').click();
         await jev.locator('#stlo-jev-shared > summary').click();
         const jevGeometry=await jev.evaluate(panel=>{
           const rect=selector=>panel.querySelector(selector).getBoundingClientRect();
           const avatar=rect('#stlo-jev-character-name'),toggle=rect('#stlo-jev-character-choice');
           const profile=rect('#stlo-jev-profile'),budgetLimit=rect('#stlo-jev-budget');
           const dialog=panel.closest('dialog'),save=dialog.querySelector('.stlo-footer-save').getBoundingClientRect(),saveRow=dialog.querySelector('.popup-controls').getBoundingClientRect(),close=dialog.querySelector('.popup-button-ok').getBoundingClientRect();
           return {switchOnRight:toggle.left>=avatar.right,switchHeight:toggle.height,profileBeforeBudget:profile.bottom<=budgetLimit.top,
             fieldsAligned:Math.abs(profile.left-budgetLimit.left)<2&&Math.abs(profile.width-budgetLimit.width)<2,
             fullWidthSave:save.width>0&&save.left>=saveRow.left-1&&save.right<=saveRow.right+1&&save.bottom<=saveRow.bottom+1&&(save.right<=close.left+1||save.bottom<=close.top+1)};
         });
         assert.ok(jevGeometry.switchOnRight&&jevGeometry.switchHeight>=30&&jevGeometry.switchHeight<=40&&jevGeometry.profileBeforeBudget&&jevGeometry.fieldsAligned&&jevGeometry.fullWidthSave,JSON.stringify(jevGeometry));
         const charToggle=jev.locator('#stlo-jev-character-choice');
         assert.equal(await charToggle.getAttribute('role'),'switch');
         const wasEnabled=await charToggle.isChecked();
         await charToggle.press('Space');
         assert.equal(await charToggle.isChecked(),!wasEnabled);
         await charToggle.press('Space');
         assert.equal(await charToggle.isChecked(),wasEnabled);
         const reading=jev.locator('#stlo-jev-reading-mode');
         assert.equal(await reading.locator('input[type="radio"]').count(),3);
         const originalReading=await reading.locator('input:checked').inputValue();
         await reading.locator('input[value="summary"]').check();
         assert.equal(await reading.locator('input:checked').inputValue(),'summary');
         await reading.locator('input:checked').press('ArrowDown');
         assert.equal(await reading.locator('input:checked').inputValue(),'two-stage');
         await reading.locator('input[value="'+originalReading+'"]').check();
         await reading.locator('legend .stlo-info summary').click();
         const readingHelp=page.locator('#stlo-info-popup');
         assert.equal(await readingHelp.isVisible(),true);
         assert.equal(await readingHelp.locator('.stlo-reading-help-row').count(),3);
         const helpLayout=await readingHelp.evaluate(el=>{
           const rows=[...el.querySelectorAll('.stlo-reading-help-row')].map(row=>row.getBoundingClientRect());
           const bounds=el.getBoundingClientRect();
           return rows.every((row,n)=>n===0||row.top>rows[n-1].bottom)&&bounds.left>=0&&bounds.right<=innerWidth+1&&bounds.top>=0&&bounds.bottom<=innerHeight+1;
         });
         assert.equal(helpLayout,true);
         await page.screenshot({path:path.join(evidence,'jev-reading-help-'+width+'.png')});
         await reading.locator('legend .stlo-info summary').click();
         const settings=await check(shell);
         await page.screenshot({path:path.join(evidence,'jev-'+width+'.png')});
         await jev.locator('#stlo-jev-advanced > summary').click();
         const preset=jev.locator('#stlo-jev-preset');
         assert.deepEqual(await preset.locator('option').evaluateAll(options=>options.map(option=>option.value)),['strict','cautious','balanced','generous']);
         assert.ok((await preset.locator('option').first().textContent()).startsWith('◎'));
         const priorPreset=await preset.inputValue();
         await preset.selectOption('cautious');
         assert.equal(await preset.inputValue(),'cautious');
         assert.ok((await jev.locator('#stlo-jev-preset-brief').textContent()).trim());
         await preset.selectOption(priorPreset);
         await check(shell);
         assert.equal(await jev.locator('#stlo-jev-prompt').isVisible(),false,'prompt editor stays collapsed inside advanced settings');
         await page.screenshot({path:path.join(evidence,'jev-advanced-'+width+'.png')});
         await jev.locator('#stlo-jev-prompt-disclosure > summary').click();
         await jev.locator('[data-jev-prompt-action="expand"]').click();
         const expanded=page.locator('dialog[open].stlo-popup-editor').filter({has:page.locator('.stlo-jev-expanded')});
         const editor=await check(expanded);
         await page.screenshot({path:path.join(evidence,'prompt-'+width+'.png')});
         await expanded.locator('.popup-button-ok:visible,.popup-button-close:visible,.popup-button-cancel:visible').first().click();
         await expanded.waitFor({state:'hidden'});
         await page.locator('#stlo-tab-report').click();
         await page.locator('#stlo-panel-report .stlo-report-toolbar').waitFor();
         assert.equal(await page.locator('.stlo-open-comparison').count(),0);
         const report=await check(shell);
         await page.screenshot({path:path.join(evidence,'report-'+width+'.png')});
         await shell.locator('.popup-button-ok').click();
         await shell.waitFor({state:'hidden'});
         result.layouts.push({width,settings:settings.width,editor:editor.width,manager:manager.width,report:report.width});
       }
       await page.setViewportSize({width:780,height:390});
       await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
       await page.locator('#stlo-tab-jev').click();
       await jev.locator('#stlo-jev-advanced > summary').click();
       const landscape=await check(shell);
       assert.ok(landscape.contentHeight>landscape.clientHeight,JSON.stringify(landscape));
       await jev.locator('#stlo-jev-recent').focus();
       await page.setViewportSize({width:390,height:430});
       await jev.locator('#stlo-jev-recent').scrollIntoViewIfNeeded();
       const restrictedHeight=await check(shell);
       const focused=await jev.locator('#stlo-jev-recent').evaluate(input=>{
         const {top,bottom}=input.getBoundingClientRect();
         return document.activeElement===input&&top>=0&&bottom<=innerHeight;
       });
       assert.equal(focused,true);
       result.reducedHeight={landscape,restrictedHeight};
       await shell.locator('.popup-button-ok').click();
       await shell.waitFor({state:'hidden'});
       await page.evaluate(()=>localStorage.setItem('language','ko-kr'));
       await page.setViewportSize({width:320,height:720});
       await openPage();
       if(uiThemeFile){
         const theme=read(uiThemeFile);
         await page.waitForFunction(name=>Array.from(document.querySelector('#themes')?.options??[]).some(option=>option.value===name),theme.name);
         await page.locator('#themes').evaluate((select,name)=>{
           select.value=name;
           select.dispatchEvent(new Event('change',{bubbles:true}));
         },theme.name);
         assert.equal(await page.evaluate(async()=>(await import('/scripts/power-user.js')).power_user.theme),theme.name);
         result.theme=theme.name;
       }
       await page.locator('#stlo_budget_menu_item').evaluate(button=>button.click());
       await budget.locator('.stlo-book-priority input').first().waitFor();
       assert.equal(await page.locator('#stlo-settings-title').textContent(),'🦥 로어북 예산 관리기');
       assert.equal(await page.locator('#stlo-tab-jev').textContent(),'Jev 호출');
       await check(shell);
       await page.screenshot({path:path.join(evidence,'budget-ko-320.png')});
       await page.locator('#stlo-tab-jev').click();
       await check(shell);
       await page.screenshot({path:path.join(evidence,'jev-ko-320.png')});
       await shell.locator('.popup-button-ok').click();
       await shell.waitFor({state:'hidden'});
       assert.equal(result.rp.length,0);
       assert.equal(result.decisions.length,0);
       assert.equal(result.errors.length,0);
     }else if(caseId==='density'){
       // Check actual touch/mobile layout in a host using the user's theme
       // scale, not just a resized desktop browser.
       await page.evaluate(()=>localStorage.setItem('language','ko-kr'));
       await openPage();
       if(uiThemeFile){
         const theme=read(uiThemeFile);
         await page.waitForFunction(name=>Array.from(document.querySelector('#themes')?.options??[]).some(option=>option.value===name),theme.name);
         await page.locator('#themes').evaluate((select,name)=>{
           select.value=name;select.dispatchEvent(new Event('change',{bubbles:true}));
         },theme.name);
         result.theme=theme.name;
       }
       const shell=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const budget=page.locator('#stlo-panel-budget'),jev=page.locator('#stlo-panel-jev');
       const report=page.locator('#stlo-panel-report');
       const density=[];
       const nativeWidth=()=>page.evaluate(async()=>{
         const {Popup,POPUP_TYPE}=await import('/scripts/popup.js');
         const sample=new Popup(document.createElement('div'),POPUP_TYPE.TEXT,'',{wide:false,large:false,allowVerticalScrolling:true});
         sample.dlg.classList.add('stmb-popup','stmb-memorybooks-workspace');
         const probe=sample.dlg;
         // Measure the actual standard host dialog under the active theme.
         probe.style.visibility='hidden';
         document.body.appendChild(probe);
         probe.showModal();
         const width=probe.getBoundingClientRect().width;
         probe.close();probe.remove();
         return width;
       });
       const metrics=panel=>panel.evaluate(el=>{
         const find=selector=>el.querySelector(selector)||el.closest('dialog').querySelector(selector);
         const css=selector=>getComputedStyle(find(selector));
         const rect=selector=>find(selector).getBoundingClientRect();
         const root=el.closest('.stlo-settings'),popup=root.closest('dialog');
         const font=Number.parseFloat(getComputedStyle(root).fontSize);
         const bodyFont=Number.parseFloat(getComputedStyle(document.body).fontSize);
         const scroll=popup.querySelector('.popup-content');
         const base={font,bodyFont,width:innerWidth,screenWidth:screen.width,coarse:matchMedia('(pointer:coarse)').matches,
           height:el.getBoundingClientRect().height,scrollWidth:scroll.scrollWidth,clientWidth:scroll.clientWidth,
           popupHeight:popup.getBoundingClientRect().height,popupWidth:popup.getBoundingClientRect().width,tabFont:parseFloat(getComputedStyle(root.querySelector('.stlo-tab')).fontSize),
           titleFont:parseFloat(getComputedStyle(root.querySelector('.stlo-settings-title')).fontSize)};
         if(el.id==='stlo-panel-budget'){
           const select=el.querySelector('.stlo-manager-add-select'), canvas=document.createElement('canvas');
           const ctx=canvas.getContext('2d');ctx.font=css('.stlo-manager-add-select').font;
           return {...base,priorityFont:parseFloat(css('.stlo-book-priority input').fontSize),unitFont:parseFloat(css('.stlo-budget-mode-select').fontSize),
             saveFont:parseFloat(css('.stlo-footer-save').fontSize),totalFont:parseFloat(css('.stlo-manager-total').fontSize),
             inputHeight:rect('.stlo-book-priority input').height,cardHeight:rect('.stlo-book-card').height,
             removeHeight:rect('.stlo-book-remove').height,removeBackground:css('.stlo-book-remove').backgroundColor,
             selectWidth:select.getBoundingClientRect().width,actionsWidth:rect('.stlo-manager-actions').width,
             selectHeight:select.getBoundingClientRect().height,selectTextWidth:ctx.measureText(select.selectedOptions[0]?.textContent??'').width,
             helpCount:el.querySelectorAll('.stlo-info').length,visibleHint:[...el.querySelectorAll('[data-i18n="stlo.manager.limitHelp"]')].some(x=>x.getClientRects().length>0),totalLabel:el.querySelector('.stlo-manager-total-label').textContent,totalGap:rect('.stlo-manager-total').top-rect('.stlo-manager-total-label').bottom,selectText:select.selectedOptions[0]?.textContent??'',addY:rect('.stlo-manager-add').y,saveY:rect('.stlo-footer-save').y};
         }
         if(el.id==='stlo-panel-jev')return {...base,profileFont:parseFloat(css('#stlo-jev-profile').fontSize),budgetFont:parseFloat(css('#stlo-jev-budget').fontSize),
           inputHeight:rect('#stlo-jev-budget').height,saveFont:parseFloat(css('.stlo-footer-save').fontSize)};
         return {...base,reportFont:parseFloat(css('.stlo-report-toolbar h3').fontSize)};
       });
       const checkBase=m=>{
         assert.ok(m.coarse,JSON.stringify(m));
         assert.ok(Math.abs(m.font-m.bodyFont)<.25,JSON.stringify(m));
         assert.ok(Math.abs(m.tabFont-m.font)<.25,JSON.stringify(m));
         assert.ok(m.titleFont<=m.font*1.1+.2,JSON.stringify(m));
         assert.ok(m.scrollWidth<=m.clientWidth+2,JSON.stringify(m));
       };
       for(const width of [320,360,390,430,768]){
         await page.setViewportSize({width,height:844});
         const referenceWidth=await nativeWidth();
         await page.locator('#stlo_budget_menu_item').evaluate(b=>b.click());
         await budget.locator('.stlo-book-priority input').first().waitFor();
         // Select a long but ordinary name in the full-width picker.
         await budget.locator('#stlo-manager-all').check();
         await budget.locator('.stlo-manager-add-select').selectOption(bBook);
         const one=await metrics(budget);checkBase(one);
         const geometry=await budget.evaluate(el=>{
           const find=s=>el.querySelector(s)||el.closest('dialog').querySelector(s);
           const r=s=>find(s).getBoundingClientRect();
           const f=s=>parseFloat(getComputedStyle(find(s)).fontSize);
           const name=r('.stlo-book-title'),row=r('.stlo-book-row:not(.stlo-book-list-heading)'),priority=r('.stlo-book-priority input'),unit=r('.stlo-budget-mode-select');
           return {nameWidth:name.width,headingWidth:r('.stlo-book-heading').width,handleWidth:r('.stlo-book-drag').width,rowWidth:row.width,titleBottom:name.bottom,inputTop:priority.top,heights:[priority.height,unit.height,r('.stlo-manager-add-select').height,r('.stlo-manager-add').height,r('.stlo-footer-save').height],fonts:[f('.stlo-book-title'),f('.stlo-book-priority input'),f('.stlo-budget-mode-select'),f('.stlo-manager-add-select'),f('.stlo-manager-add'),f('.stlo-footer-save')]};
         });
         assert.ok(geometry.headingWidth>=geometry.rowWidth-48&&geometry.nameWidth>=geometry.headingWidth-geometry.handleWidth-5&&geometry.handleWidth>=24&&geometry.titleBottom<=geometry.inputTop,JSON.stringify(geometry));
         assert.ok(Math.max(...geometry.heights)-Math.min(...geometry.heights)<1,JSON.stringify(geometry));
         assert.ok(Math.max(...geometry.fonts)-Math.min(...geometry.fonts)<.25,JSON.stringify(geometry));
         for(const k of ['priorityFont','unitFont','saveFont'])assert.ok(Math.abs(one[k]-one.font)<.25,JSON.stringify(one));
         assert.ok(Math.abs(one.totalFont-one.font*.88*1.17)<.25,JSON.stringify(one));
         assert.ok(Math.abs(one.popupWidth-referenceWidth)<1,JSON.stringify({one,referenceWidth}));
         assert.equal(one.totalLabel,'전체 로어북 예산');
         // Total help, desktop priority header, mobile priority label.
         assert.ok(one.helpCount>=3);
         assert.equal(await page.locator('.stlo-settings-header .stlo-title-group .stlo-guide-button').count(),1);
         assert.equal(await page.locator('.stlo-header-actions .stlo-recommend-row .stlo-recommended').count(),1);
         assert.equal(await budget.locator('.stlo-recommended').count(),0);
         const header=page.locator('.stlo-settings-header');
         assert.ok(await header.evaluate(el=>{
           const rect=s=>el.querySelector(s).getBoundingClientRect();
           const title=rect('.stlo-settings-title'),button=rect('.stlo-recommended'),debug=rect('.sloth-debug-icon-button');
           const guide=rect('.stlo-guide-button');
           const actions=rect('.stlo-header-actions'), titleGroup=rect('.stlo-title-group');
           const separated=titleGroup.bottom<=actions.top+1||titleGroup.right<=actions.left+1;
           return button.width>0&&guide.width>0&&separated&&title.right<=guide.left+1&&guide.left-title.right<=6&&
             Math.abs((title.top+title.bottom)/2-(guide.top+guide.bottom)/2)<3&&
             button.right<=debug.left+1&&Math.abs((button.top+button.bottom)/2-(debug.top+debug.bottom)/2)<3&&
             !el.querySelector('.stlo-recommend-row .stlo-info')&&el.scrollWidth<=el.clientWidth+1;
         }));
         assert.equal(one.visibleHint,false);
         assert.ok(one.totalGap>=0&&one.totalGap<24,JSON.stringify(one));
         await budget.locator('.stlo-manager-total-row .stlo-info summary').click();
         assert.ok(await page.locator('#stlo-info-popup').isVisible());
         await budget.locator('.stlo-manager-total-row .stlo-info summary').click();
         const priorityHelp=budget.locator('.stlo-priority-heading .stlo-info summary:visible').first();
         await priorityHelp.click();
         assert.ok(await page.locator('#stlo-info-popup').isVisible());
         assert.ok((await page.locator('#stlo-info-popup').textContent()).includes('5'));
         assert.ok((await page.locator('#stlo-info-popup').textContent()).includes('1'));
         await priorityHelp.click();
         assert.ok(one.inputHeight>=28&&one.inputHeight<=38,JSON.stringify(one));
         assert.ok(one.removeHeight>=26&&one.removeHeight<=38,JSON.stringify(one));
         assert.equal(one.removeBackground,'rgba(0, 0, 0, 0)');
         assert.ok(one.selectWidth>0&&one.selectWidth<=one.actionsWidth+1,JSON.stringify(one));
         assert.ok(one.selectWidth>=one.selectTextWidth+24,JSON.stringify(one));
         assert.ok(one.saveY>=one.addY,JSON.stringify(one));
         await page.screenshot({path:path.join(evidence,'compact-budget-'+width+'.png'),animations:'disabled'});
         await budget.locator('.stlo-manager-add').click();
         const second=budget.locator('.stlo-book-card').nth(1);
         await second.locator('.stlo-book-priority input').waitFor();
         // Preserve fixed-budget two-row density coverage.
         await second.locator('.stlo-budget-mode-select').selectOption('fixed');
         const two=await metrics(budget);checkBase(two);
         if(width<=430){
           const details=await budget.evaluate(el=>({cards:[...el.querySelectorAll('.stlo-book-card')].map(card=>({height:card.getBoundingClientRect().height,title:card.querySelector('.stlo-book-title').getBoundingClientRect().height,priorityLabel:card.querySelector('.stlo-book-priority > .stlo-row-label').getBoundingClientRect().height,state:card.querySelector('.stlo-book-state').getBoundingClientRect().height})),status:el.querySelector('.stlo-manager-status').getBoundingClientRect().height}));
           assert.ok(two.height-one.height<=155,JSON.stringify({width,delta:two.height-one.height,one:one.height,two:two.height,...details}));
         }
         await page.screenshot({path:path.join(evidence,'compact-two-books-'+width+'.png'),animations:'disabled'});
         await second.locator('.stlo-book-remove').click();
         await page.locator('dialog[open].stlo-popup-compact').last().locator('.popup-button-ok').click();
         await second.waitFor({state:'detached'});
         await page.locator('#stlo-tab-jev').click();
         await jev.locator('#stlo-jev-connection > summary').click();
         await jev.locator('#stlo-jev-shared > summary').click();
         const j=await metrics(jev);checkBase(j);
         const heights=await jev.evaluate(el=>['#stlo-jev-profile','#stlo-jev-budget','.stlo-footer-save'].map(s=>(el.querySelector(s)||el.closest('dialog').querySelector(s)).getBoundingClientRect().height));
         assert.ok(Math.max(...heights)-Math.min(...heights)<1,JSON.stringify(heights));
         const readingRows=await jev.locator('#stlo-jev-reading-mode .stlo-jev-radio').evaluateAll(rows=>rows.map(row=>({height:row.getBoundingClientRect().height,overflow:row.scrollWidth-row.clientWidth})));
         assert.equal(readingRows.length,3);
         assert.ok(readingRows.every(row=>row.height>=32&&row.overflow<=2),JSON.stringify(readingRows));
         for(const k of ['profileFont','budgetFont','saveFont'])assert.ok(Math.abs(j[k]-j.font)<.25,JSON.stringify(j));
         assert.ok(j.inputHeight>=28&&j.inputHeight<=38,JSON.stringify(j));
         await page.screenshot({path:path.join(evidence,'compact-jev-'+width+'.png'),animations:'disabled'});
         await page.locator('#stlo-tab-report').click();
         await report.locator('.stlo-report-toolbar').waitFor();
         const r=await metrics(report);checkBase(r);
         await shell.locator('.popup-button-ok').click();
         await shell.waitFor({state:'hidden'});
         density.push({width,referenceWidth,one,two,jev:j,report:r});
       }
       // Preserve the user's font scaling and keep keyboard focus/scrolling
       // functional; changing the theme scale isn't an extension setting.
       result.density=density;
       assert.equal(result.decisions.length,0);
       assert.equal(result.rp.length,0);
       assert.equal(result.errors.length,0);
     }else if(caseId==='menu'){
       // Exercise the real wand menu; earlier UI tests bypassed it with DOM click().
       const shell=page.locator('dialog[open]').filter({has:page.locator('#stlo-settings-title')});
       const menu=page.locator('#extensionsMenu');
       const entry=menu.locator('#stlo_budget_menu_item');
       const wand=page.locator('#extensionsMenuButton');
       const measure=()=>entry.evaluate(el=>{
         const css=getComputedStyle(el);
         const icon=el.querySelector('.extensionsMenuExtensionButton');
         const label=el.lastElementChild;
         const native=Array.from(document.querySelectorAll('#extensionsMenu .list-group-item')).find(x=>x!==el&&x.tagName==='DIV'&&x.getBoundingClientRect().width>0);
         const nc=native&&getComputedStyle(native);
         const rect=el.getBoundingClientRect();
         return {tag:el.tagName,iconCount:el.querySelectorAll('.extensionsMenuExtensionButton').length,icon:icon?.textContent,iconClass:icon?.className,iconContent:getComputedStyle(icon,'::before').content,
           label:label.textContent,children:el.children.length,buttons:el.querySelectorAll('button').length,
           border:[css.borderTopWidth,css.borderRightWidth,css.borderBottomWidth,css.borderLeftWidth],
           background:css.backgroundColor,boxShadow:css.boxShadow,display:css.display,
           height:rect.height,width:rect.width,iconWidth:icon.getBoundingClientRect().width,
           native:native?{border:[nc.borderTopWidth,nc.borderRightWidth,nc.borderBottomWidth,nc.borderLeftWidth],background:nc.backgroundColor,boxShadow:nc.boxShadow,display:nc.display}:null};
       });
       const checks=[];
       for(const language of ['en-us','ko-kr']){
         await page.evaluate(language=>localStorage.setItem('language',language),language);
         await page.setViewportSize({width:390,height:844});
         await openPage();
         if(uiThemeFile){
           const theme=read(uiThemeFile);
           await page.waitForFunction(name=>Array.from(document.querySelector('#themes')?.options??[]).some(option=>option.value===name),theme.name);
           await page.locator('#themes').evaluate((select,name)=>{
             select.value=name;select.dispatchEvent(new Event('change',{bubbles:true}));
           },theme.name);
           assert.equal(await page.evaluate(async()=>(await import('/scripts/power-user.js')).power_user.theme),theme.name);
           result.theme=theme.name;
         }
         for(const width of [320,390,1280]){
           await page.setViewportSize({width,height:844});
           await wand.click();
           await entry.waitFor({state:'visible'});
           await entry.scrollIntoViewIfNeeded();
           const m=await measure();
           assert.equal(m.tag,'DIV');
           assert.equal(m.iconCount,1);
           assert.equal(m.icon,'');
           assert.match(m.iconClass,/\bfa-scale-balanced\b/);
           assert.ok(m.iconContent && !['none','normal','""','" "'].includes(m.iconContent),JSON.stringify(m));
           assert.equal(m.children,2);
           assert.equal(m.buttons,0);
           assert.equal(m.label,language==='ko-kr'?'로어북 예산 관리기':'Lorebook Budget Management');
           assert.ok(m.border.every(x=>x==='0px'),JSON.stringify(m));
           assert.equal(m.boxShadow,'none');
           assert.ok(m.native,'expected a real native extension row for comparison');
           assert.deepEqual(m.border,m.native.border);
           assert.equal(m.background,m.native.background);
           assert.equal(m.boxShadow,m.native.boxShadow);
           assert.equal(m.display,m.native.display);
           await page.screenshot({path:path.join(evidence,'menu-'+language+'-'+width+'.png'),animations:'disabled'});
           await entry.click();
           await shell.waitFor({state:'visible'});
           assert.equal(await page.locator('#stlo-tab-budget').getAttribute('aria-selected'),'true');
           assert.equal(await page.locator('#stlo-settings-title').textContent(),language==='ko-kr'?'🦥 로어북 예산 관리기':'🦥 Lorebook Budget Management');
           await page.locator('#stlo-tab-jev').click();
           await page.locator('#stlo-tab-report').click();
           await shell.locator('.popup-button-ok').click();
           await shell.waitFor({state:'hidden'});
           if(await menu.isVisible())await wand.click();
           checks.push({language,width,...m});
         }
       }
       result.menuChecks=checks;
       assert.equal(result.decisions.length,0);
       assert.equal(result.rp.length,0);
       assert.equal(result.errors.length,0);
     }else if(caseId==='report'){
       const chatFile=path.join(home,'chats','Mara',baseChat+'.jsonl');
       await send();await done();
       assert.equal(result.decisions.length,1);
       assert.equal(result.rp.length,1);
       assert.deepEqual(new Set(result.rp[0].markers),new Set(harbor.map(e=>e.comment)));
       const chatBefore=digest(chatFile);
       const vectorBefore=result.performance.vectorRequests, tokenBefore=result.performance.tokenizerRequests;
       await page.evaluate(()=>{
         const c=SillyTavern.getContext();
         const hostState=()=>JSON.stringify({chat:c.chat,metadata:c.chatMetadata,prompts:c.extensionPrompts,settings:c.extensionSettings.stlo,metrics:window.STLOMemoryMetrics.context()});
         const before=hostState();
         window.fixtureReportUnchanged=()=>before===hostState();
       });
       await page.locator('#stlo-jev-topbar').evaluate(button=>button.click());
       const panel=page.locator('#stlo-panel-report');
       assert.equal(await page.locator('#stlo-tab-report').getAttribute('aria-selected'),'true');
       const populated=panel.locator('.stlo-activated-list').filter({hasText:'HARBOR_PROMISE'});
       await populated.waitFor();
       assert.match(await populated.innerText(),/HARBOR_PROMISE/);
       assert.deepEqual(await panel.locator('.stlo-report-rp-grid strong').allTextContents(),['—','—','2']);
       assert.equal(await panel.locator('.stlo-open-comparison').count(),0);
       await populated.locator('summary').filter({hasText:'HARBOR_PROMISE'}).click();
       await populated.locator('.stlo-memory-text').waitFor();
       assert.equal(await populated.locator('.stlo-memory-text').innerText(),harbor[1].content);
       await populated.locator('summary').filter({hasText:'HARBOR_PROMISE'}).click();
       const usageSummary=panel.locator('summary').filter({hasText:'Jev AI usage'});
       const usage=usageSummary.locator('..');
       await usageSummary.click();
       await usage.getByText('123',{exact:true}).waitFor({state:'visible'});
       assert.ok((await usage.innerText()).includes('123'));
       await panel.locator('summary').filter({hasText:'Jev AI usage'}).click();
       const layouts=[];
       for(const width of [320,360,390,430,768,1280]){
         await page.setViewportSize({width,height:900});
         const measure=await panel.evaluate(element=>({visible:element.clientWidth,content:element.scrollWidth}));
         assert.ok(measure.visible>0&&measure.content<=measure.visible+2,'report overflow at '+width);
         layouts.push({width,...measure});
         if([390,1280].includes(width))await page.screenshot({path:path.join(evidence,'search-results-populated-'+width+'.png'),animations:'disabled'});
       }
       result.layouts=layouts;
       assert.ok(await page.evaluate(()=>window.fixtureReportUnchanged()),'report changed live state');
       assert.equal(digest(chatFile),chatBefore);
       assert.equal(result.decisions.length,1,'opening report triggered Jev');
       assert.equal(result.rp.length,1,'opening report triggered RP');
       assert.equal(result.performance.vectorRequests,vectorBefore);
       assert.equal(result.performance.tokenizerRequests,tokenBefore);
       assert.equal(result.errors.length,0);
       await page.locator('dialog[open]').last().locator('.popup-button-ok:visible,.popup-button-cancel:visible,.popup-button-close:visible').first().click();
     }else throw Error('Unknown case '+caseId);
     assert.deepEqual(result.performance.comparisonModules,[],'removed comparison code loaded');
     if(['group','au'].includes(caseId))assert.equal(result.performance.uiStyleLoads,0,'ordinary RP loaded popup CSS');
     result.booksSame=before.every((hash,i)=>hash===digest(path.join(home,'worlds',[aBook,bBook][i]+'.json')));
     if(!['settings','manager-list','recommended'].includes(caseId))assert.ok(result.booksSame,'stored book changed');
     if(caseId==='manager-list')assert.equal(result.resetPreservesLoreAndLinks,true);
     if(caseId!=='settings')assert.equal(JSON.stringify(stlo()),baseline,'settings changed during generation');
     result.pass=true;
   }catch(error){result.pass=false;result.failure=String(error?.message??error).slice(0,500);failures.push(caseId);}
   finally{
     write(path.join(evidence,caseId+'.json'),result);
     console.log(JSON.stringify(result));
     await context.close();
     if(server.exitCode===null){server.kill();await Promise.race([new Promise(r=>server.once('exit',r)),pause(3500)]);}
     fs.closeSync(log);
   }
 }
}finally{await browser?.close();}
if(failures.length)throw Error('Host regression failed: '+failures.join(', '));
