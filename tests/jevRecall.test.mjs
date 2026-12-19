import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { applyJevRecall, fitJevRecall, getNanoJevConnection, getJevProfileConnection, getStoredTypeSafeJevConnection, saveJevDirectKey, jevEntryKey, normalizeJevBudget, prepareJevRecall, requestJevRecall, planJevRequests, planJevRequestsForConnection, JEV_LONG_CONTEXT_TARGET, splitJevBatch, rankJevDecisions, estimateJevTokens, JEV_REQUEST_TARGET, JEV_QUESTION_TARGET } from '../jevRecall.mjs';

const lore = (world, uid, text, flags = {}) => ({
    world, uid, comment: world+' '+uid, key: ['lantern'], content: text, vectorized: true, constant: false, ...flags,
});
const endpoint = 'https://nano-gpt.com/api/subscription/v1';
const profile = {
    id: 'nano-profile', name: 'NanoGPT subscription', api: 'custom',
    'custom-connection': {
        version: 1, settings: { custom_url: endpoint, custom_model: 'google/gemma-4-31b-it' },
        credential: { mode: 'legacy-custom', id: 'vault-entry' }, auth: { mode: 'bearer', required: false },
    },
};
const connection = getNanoJevConnection(profile);
const response = data => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(data) } }] }) });

test('bonus adds shared guidance without extra questions, batches or a separate selection cap', async () => {
    const entries = [lore('A', 1, 'Regular memory'), lore('A', 2, 'Callback'), lore('A', 3, 'Another callback')];
    const worlds = new Set(['A']);
    const messages = [{ name: 'User', mes: 'What happened?' }];
    const ordinary = prepareJevRecall(entries, worlds, messages);
    const withBonus = prepareJevRecall(entries, worlds, messages, { bonus: true });
    const [base] = planJevRequests(ordinary);
    const [bonus] = planJevRequests(withBonus);
    assert.deepEqual(bonus.body.questions, base.body.questions);
    assert.ok(bonus.body.state.assessment.startsWith(base.body.state.assessment));
    assert.match(bonus.body.state.assessment, /introducing or recalling it unexpectedly now could be funny, charming, intriguing, touching or surprising/);
    assert.deepEqual(planJevRequests(withBonus, base.estimatedTokens), planJevRequests(ordinary, base.estimatedTokens));
    const { decisions } = await requestJevRecall(bonus, connection, {}, undefined, async () => response({
        answers: Object.fromEntries([...bonus.candidates.keys()].map(id => [id, { choice: 'include' }])),
    }));
    const ranked = rankJevDecisions(withBonus, decisions);
    assert.deepEqual(ranked, entries.map(jevEntryKey));
    const accepted = await fitJevRecall(entries, worlds, ranked, { budget: 18, worldInfoBudget: 18, bookBudgets: new Map(), countTokens: async () => 6 });
    assert.deepEqual([...accepted.keys()], ranked);
});

test('budget token counts share an async request and retry a failed count', async () => {
    const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
    const start = source.indexOf('let TOKEN_COUNT_CACHE = new WeakMap();');
    const end = source.indexOf('\n}', source.indexOf('function getEntryTokenCountCached', start)) + 2;
    assert.ok(start >= 0 && end > start);
    const requests = [];
    const count = runInNewContext(source.slice(start, end) + '\ngetEntryTokenCountCached', {
        getTokenCountAsync: text => new Promise((resolve, reject) => requests.push({text, resolve, reject})),
    });
    const entry = { content: 'first' };
    const initial = count(entry);
    assert.equal(count(entry), initial);
    assert.equal(requests.length, 1);
    entry.content = 'edited';
    const edited = count(entry);
    requests[0].reject(Error('tokenizer unavailable'));
    assert.equal(await initial, 0);
    assert.equal(count(entry), edited);
    requests[1].reject(Error('tokenizer unavailable'));
    assert.equal(await edited, 0);
    const retry = count(entry);
    assert.equal(requests[2].text, 'edited\n');
    requests[2].resolve(11);
    assert.equal(await retry, 11);
});

test('Only profiles with bound keys and allowlisted NanoGPT endpoints are selectable', () => {
    assert.equal(connection.id, profile.id);
    assert.equal(connection.subscriptionOnly, true);
    const snapshot = profile['custom-connection'];
    const withSnapshot = value => getNanoJevConnection({ ...profile, 'custom-connection': value });
    for (const url of ['https://nano-gpt.com/api/v1', 'https://api.nano-gpt.com/api/v1']) {
        const paid = withSnapshot({ ...snapshot, settings: { custom_url: url + '/' } });
        assert.equal(paid.endpoint, url);
        assert.equal(paid.subscriptionOnly, false);
        assert.equal(getNanoJevConnection({ id: 'paid', api: 'custom', 'api-url': url, 'secret-id': 'paid-vault' }).endpoint, url);
        for (const key of ['api_key_custom', 'api_key_nanogpt']) {
            const reference = { mode: 'reference', key, id: 'paid-vault', endpoint: url };
            const auth = { mode: 'header', name: 'X-API-Key' };
            const bound = withSnapshot({ ...snapshot, settings: { custom_url: url }, credential: reference, auth });
            assert.equal(bound.endpoint, url);
            assert.deepEqual(bound.customAuth, { version: 1, auth, credential: reference });
            assert.equal(withSnapshot({ ...snapshot, settings: { custom_url: url }, credential: { ...reference, endpoint } }), null);
            assert.equal(withSnapshot({ ...snapshot, credential: reference }), null);
        }
    }
    for (const url of ['http://nano-gpt.com/api/v1', 'https://nano-gpt.com.evil.test/api/v1',
        'https://api.nano-gpt.com/api/v1?paid=true', 'https://api.nano-gpt.com/api/v1/chat/completions',
        'https://example.test/api/v1', 'https://api.typesafe.ai/v1']) {
        assert.equal(withSnapshot({ ...snapshot, settings: { custom_url: url } }), null);
    }
    assert.equal(withSnapshot({ ...snapshot, settings: { custom_url: endpoint + '?paid=true' } }), null);
    assert.equal(withSnapshot({ ...snapshot, credential: { mode:'legacy-custom', id: null } }), null);
    const legacy = { id: 'legacy', api: 'custom', 'api-url': endpoint, 'secret-id': 'legacy-vault-entry' };
    assert.equal(getNanoJevConnection(legacy).customAuth.credential.id, 'legacy-vault-entry');
    assert.equal(getNanoJevConnection({ ...legacy, 'custom-connection': { version: 1, excluded: true } }), null);
    const reference = { mode: 'reference', key: 'api_key_nanogpt', id: 'nano-vault-entry', endpoint };
    assert.equal(withSnapshot({ ...snapshot, credential: reference }).customAuth.credential.id, 'nano-vault-entry');
    const native = { id: 'native-nano-profile', api: 'nanogpt', mode: 'cc', 'secret-id': 'nano-vault-entry' };
    assert.equal(getNanoJevConnection(native), null);
    assert.equal(getNanoJevConnection(native, false), null);
    const nativeConnection = getNanoJevConnection(native, true);
    assert.equal(nativeConnection.subscriptionOnly, false);
    assert.equal(nativeConnection.endpoint, 'https://nano-gpt.com/api/v1');
    assert.deepEqual(nativeConnection.customAuth, {
        version: 1, auth: { mode: 'bearer', required: true },
        credential: { mode: 'reference', key: 'api_key_nanogpt', id: 'nano-vault-entry', endpoint: nativeConnection.endpoint },
    });
    for (const invalid of [
        { ...native, 'secret-id': undefined }, { ...native, 'secret-id': ' ' },
        { ...native, exclude: ['secret-id'] }, { ...native, exclude: ['api'] },
        { ...native, mode: 'tc' }, { ...native, id: '' }, { ...native, api: 'openai' },
    ]) assert.equal(getNanoJevConnection(invalid, true), null);
    assert.equal(getNanoJevConnection(profile, true).subscriptionOnly, true);
    assert.equal(withSnapshot({ ...snapshot, credential: { ...reference, key: 'api_key_openai' } }), null);
    assert.equal(withSnapshot({ ...snapshot, credential: { ...reference, endpoint: 'https://example.test/api/v1' } }), null);
});

test('Direct key registration uses an inactive native vault key and returns only its ID', async () => {
    const calls=[];
    const signal=new AbortController().signal,headers={'X-Test':'host'};
    const mock=async(route,request)=>{calls.push({route,request});return {ok:true,json:async()=>({id:'dedicated-id'})};};
    for(const value of ['', '  ', 'key with spaces', 'line\nbreak'])await assert.rejects(saveJevDirectKey(value,true,headers,signal,mock),/Invalid/);
    assert.equal(calls.length,0);
    const result=await saveJevDirectKey(' test-key ',true,headers,signal,mock);
    assert.deepEqual(result,{id:'dedicated-id',activationWarning:false});
    assert.equal(calls.length,1);
    assert.equal(calls[0].route,'/api/secrets/write');
    assert.equal(calls[0].request.signal,signal);
    assert.equal(calls[0].request.headers,headers);
    assert.deepEqual(JSON.parse(calls[0].request.body),{key:'api_key_custom',value:'test-key',label:'STLO · TypeSafe Jev',activate:false});
    assert.deepEqual(getStoredTypeSafeJevConnection(result.id),{id:'stlo-direct-typesafe',endpoint:'https://api.typesafe.ai/v1/systemone',provider:'typesafe',model:'jev-1.14.0',secretId:result.id});
    assert.equal(getStoredTypeSafeJevConnection(' '),null);
    assert.equal(getStoredTypeSafeJevConnection(null),null);
    await assert.rejects(saveJevDirectKey('test-key',true,headers,signal,async()=>({ok:false,status:500})),/Could not save/);
});

test('Legacy vault restores previous Custom selection and warns if restoration is unavailable',async()=>{
    const calls=[];
    const mock=(previous,restoreOK=true)=>async(route,req)=>{
        calls.push({route,body:req.body?JSON.parse(req.body):null});
        if(route.endsWith('/read'))return {ok:true,json:async()=>({api_key_custom:previous?[{id:previous,active:true},{id:'other',active:false}]:null})};
        if(route.endsWith('/write'))return {ok:true,json:async()=>({id:'direct-id'})};
        return {ok:restoreOK};
    };
    assert.deepEqual(await saveJevDirectKey('test-key',false,{},undefined,mock('rp-id')),{id:'direct-id',activationWarning:false});
    assert.deepEqual(calls.map(c=>c.route),['/api/secrets/read','/api/secrets/write','/api/secrets/rotate']);
    assert.deepEqual(calls[2].body,{key:'api_key_custom',id:'rp-id'});
    calls.length=0;
    assert.equal((await saveJevDirectKey('test-key',false,{},undefined,mock('rp-id',false))).activationWarning,true);
    calls.length=0;
    assert.equal((await saveJevDirectKey('test-key',false,{},undefined,mock(null))).activationWarning,true);
    assert.equal(calls.length,2);
    await assert.rejects(saveJevDirectKey('test-key',false,{},undefined,async()=>({ok:false})),/Could not read/);
});

test('Direct Jev selects only a dedicated Custom bearer credential and the fixed TypeSafe root', () => {
    const root = 'https://api.typesafe.ai/v1/systemone';
    const profile = { id: 'direct', api: 'custom', mode: 'cc', 'api-url': root, 'secret-id': 'direct-vault' };
    const direct = getJevProfileConnection(profile);
    assert.deepEqual(direct, {id:'direct', name:undefined, endpoint:root, provider:'typesafe', model:'jev-1.14.0', secretId:'direct-vault'});
    const snapshot = { version: 1, settings: { custom_url: root }, auth: { mode: 'bearer', required: true },
        credential: { mode: 'reference', key: 'api_key_custom', id: 'bound-vault', endpoint: root } };
    const bound = { ...profile, 'custom-connection': snapshot };
    assert.equal(getJevProfileConnection(bound, true).secretId, 'bound-vault');
    for (const bad of [
        { ...profile, 'secret-id': '' }, { ...profile, 'secret-id': ' ' },
        { ...profile, 'api-url': root + '?via=' }, { ...profile, 'api-url': 'https://api.typesafe.ai.evil.test/v1/systemone' },
        { ...profile, 'api-url': 'http://api.typesafe.ai/v1/systemone' }, { ...profile, mode:'tc' },
        { ...profile, exclude:['secret-id'] }, { ...profile, exclude:['custom-connection'] },
        { ...bound, 'custom-connection': { ...snapshot, credential: { ...snapshot.credential, key:'api_key_nanogpt' } } },
        { ...bound, 'custom-connection': { ...snapshot, credential: { ...snapshot.credential, endpoint } } },
        { ...bound, 'custom-connection': { ...snapshot, auth:{mode:'header',name:'x-api-key'} } },
        { ...bound, 'custom-connection': {version:1,excluded:true} },
    ]) assert.equal(getJevProfileConnection(bad, true), null);
    assert.equal(getJevProfileConnection({ ...profile, 'api-url': endpoint }).endpoint, endpoint);
});

test('Direct Jev sends the native questions envelope with only a vault ID and parses native usage', async () => {
    const selected = getJevProfileConnection({id:'direct',api:'custom','api-url':'https://api.typesafe.ai/v1/systemone','secret-id':'direct-vault'});
    const [batch] = planJevRequests(prepareJevRecall([lore('A',1,'Memory')],new Set(['A']),[{name:'User',mes:'Remember?'}]));
    const answers = Object.fromEntries([...batch.candidates.keys()].map(id=>[id,{type:'choice',choice:'include',confidence:.95,probabilities:{include:.95,skip:.05}}]));
    const usage = {input_tokens:123,output_tokens:9};
    const signal = new AbortController().signal;
    let calls=0;
    const verify = (route, request) => {
        calls++;
        assert.equal(route,'/api/backends/chat-completions/generate');
        assert.equal(request.signal,signal);
        const body=JSON.parse(request.body);
        assert.equal(body.chat_completion_source,'custom');
        assert.equal(body.custom_url,'https://api.typesafe.ai/v1/systemone?via=');
        const target=new URL(body.custom_url+'/chat/completions');
        assert.equal(target.origin,'https://api.typesafe.ai');
        assert.equal(target.pathname,'/v1/systemone');
        assert.equal(body.secret_id,'direct-vault');
        assert.equal(body.custom_auth,undefined);
        assert.equal(body.model,'jev-1.14.0');
        assert.deepEqual(JSON.parse(body.custom_include_headers),{Accept:'application/json'});
        assert.deepEqual(JSON.parse(body.custom_include_body),{state:JSON.stringify(batch.body.state),questions:batch.body.questions});
        assert.deepEqual(body.messages,[{role:'user',content:'.'}]);
        const omitted=JSON.parse(body.custom_exclude_body);
        for(const key of ['messages','prompt','stream','response_format','tools','temperature','max_tokens'])assert.ok(omitted.includes(key));
        for(const key of ['model','state','questions'])assert.ok(!omitted.includes(key));
        assert.equal(body.stream,false);
    };
    const result=await requestJevRecall(batch,selected,{},signal,async(route,request)=>{
        verify(route,request);
        return {ok:true,json:async()=>({model:'jev-1.14.0',answers,usage})};
    });
    assert.equal(result.decisions.length,1);
    assert.equal(result.inputTokens,123);
    assert.equal(result.outputTokens,9);
    await assert.rejects(requestJevRecall(batch,selected,{},signal,async(route,request)=>{
        verify(route,request);return {ok:false,status:429};
    }),/429/);
    await assert.rejects(requestJevRecall(batch,selected,{},signal,async(route,request)=>{
        verify(route,request);return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({answers})}}]})};
    }),/TypeSafe did not return readable/);
    await assert.rejects(requestJevRecall(batch,selected,{},signal,async(route,request)=>{
        verify(route,request);return {ok:true,json:async()=>({error:{message:'Unauthorized'}})};
    }),/TypeSafe did not complete/);
    await assert.rejects(requestJevRecall(batch,{...selected,secretId:''},{},signal,async()=>assert.fail('Missing key must not send')),/Select a Jev/);
    await assert.rejects(requestJevRecall(batch,{...selected,endpoint:'https://example.test'},{},signal,async()=>assert.fail('Foreign root must not send')),/Select a Jev/);
    assert.equal(calls,4);
});

test('Jev forwards only the selected NanoGPT endpoint and bound credential, without paid fallback', async () => {
    const prepared = prepareJevRecall([lore('A', 1, 'A memory')], new Set(['A']), [{ name: 'User', mes: 'Remember?' }]);
    const [batch] = planJevRequests(prepared);
    const answers = Object.fromEntries([...batch.candidates.keys()].map(id => [id, { choice: 'include' }]));
    for (const url of [endpoint, 'https://nano-gpt.com/api/v1', 'https://api.nano-gpt.com/api/v1']) {
        const selected = getNanoJevConnection({ id: 'selected', api: 'custom', 'api-url': url, 'secret-id': 'selected-vault' });
        let requests = 0;
        const verify = (route, request) => {
            requests++;
            assert.equal(route, '/api/backends/chat-completions/generate');
            const body = JSON.parse(request.body);
            assert.equal(body.custom_url, url);
            assert.equal(body.secret_id, 'selected-vault');
            assert.deepEqual(body.custom_auth, selected.customAuth);
            assert.equal(body.model, 'typesafe/jev-1.14');
            assert.equal(JSON.parse(body.custom_include_body).response_format.type, 'questions');
            assert.equal(body.stream, false);
        };
        const result = await requestJevRecall(batch, selected, {}, undefined, async (route, request) => {
            verify(route, request);
            return response({ answers });
        });
        assert.equal(result.decisions.length, 1);
        assert.equal(requests, 1);
        await assert.rejects(requestJevRecall(batch, selected, {}, undefined, async (route, request) => {
            verify(route, request);
            return { ok: false, status: 429 };
        }), /429/);
        assert.equal(requests, 2);
    }
});

test('Native NanoGPT profiles forward only the selected stored NanoGPT key and Jev questions', async () => {
    const native = getNanoJevConnection({ id: 'native', api: 'nanogpt', mode: 'cc', model: 'other-model', 'secret-id': 'native-vault' }, true);
    const [batch] = planJevRequests(prepareJevRecall([lore('A', 1, 'A memory')], new Set(['A']), [{ name: 'User', mes: 'Remember?' }]));
    const answers = Object.fromEntries([...batch.candidates.keys()].map(id => [id, { choice: 'include' }]));
    let requests = 0;
    const verify = (route, request) => {
        requests++;
        const body = JSON.parse(request.body);
        assert.equal(route, '/api/backends/chat-completions/generate');
        assert.equal(body.chat_completion_source, 'custom');
        assert.equal(body.custom_url, 'https://nano-gpt.com/api/v1');
        assert.equal(body.secret_id, 'native-vault');
        assert.deepEqual(body.custom_auth, native.customAuth);
        assert.equal(body.model, 'typesafe/jev-1.14');
        assert.equal(JSON.parse(body.custom_include_body).response_format.type, 'questions');
        assert.equal(body.nanogpt_payg_override, undefined);
        assert.equal(body.stream, false);
    };
    const result = await requestJevRecall(batch, native, {}, undefined, async (route, request) => {
        verify(route, request);
        return response({ answers });
    });
    assert.equal(result.decisions.length, 1);
    assert.equal(requests, 1);
    await assert.rejects(requestJevRecall(batch, native, {}, undefined, async (route, request) => {
        verify(route, request);
        return { ok: false, status: 429 };
    }), /429/);
    assert.equal(requests, 2);
});

test('Jev selects ordinary entries from all enabled books and preserves special and native entries', async () => {
    const worlds = new Set(['Memory', 'Core', 'World', 'NPC']);
    const positive = [...worlds].flatMap(world => [lore(world, 1, 'A lantern'), lore(world, 2, 'A fact')]);
    const rejected = lore('Memory', 3, 'Unrelated');
    const pinned = lore('Core', 10, 'Always on', { constant: true });
    const native = lore('Other', 1, 'Native keyword');
    const special = [
        lore('World', 3, 'Outlet', { position: 7 }),
        lore('World', 4, 'Disabled', { disable: true }),
        lore('Core', 5, 'Managed side prompt', { STMB_slothSideNote: true }),
        lore('NPC', 3, '@@dont_activate\nManual rule'),
        lore('NPC', 4, 'Private rule', { characterFilter: { names: ['Someone else'] } }),
    ];
    const entries = [...positive, ...special, native, pinned, rejected, positive[0]];
    const prepared = prepareJevRecall(entries, worlds, [{ name: 'User', mes: 'Lantern?' }]);
    const candidateOf = q => JSON.parse(q.instructions.slice(q.instructions.indexOf('{')));
    assert.deepEqual(new Set(Object.values(prepared.body.questions).map(q => candidateOf(q).book)), worlds);
    assert.equal(prepared.candidates.size, 9);
    assert.equal(prepared.body.state.assessment.split('\n')[0], "What does the writer need to recall for this exchange? Select continuity anchors, information directly useful in replying, and details that inform portrayal or interpretation of this scene. Include profiles of people participating, the history behind present conduct and relevant setting constraints. Require specific relevance to the current scene. Resolve references by role and context. A matching name or theme alone is insufficient. Use old information only for consequences that remain relevant. Skip facts fully given in the conversation or background. Assess each entry on its own merits.");
    assert.deepEqual(prepared.body.state.background.map(x=>x.text), ['Always on']);
    assert.equal(prepared.body.state.lore, undefined);
    for (const [id, question] of Object.entries(prepared.body.questions)) {
        assert.equal(question.type, 'choice');
        assert.deepEqual(question.criteria, { include: null, skip: null });
        assert.equal(candidateOf(question).text, entries.find(e => jevEntryKey(e) === prepared.candidates.get(id)).content);
    }
    const answers = Object.fromEntries([...prepared.candidates].map(([id, key]) => [
        id, { choice: key === jevEntryKey(rejected) ? 'skip' : 'include', confidence: 0.8 },
    ]));
    const result = await requestJevRecall(prepared, connection, {}, undefined, async (route, request) => {
        assert.equal(route, '/api/backends/chat-completions/generate');
        assert.equal(JSON.parse(request.body).model, 'typesafe/jev-1.14');
        return response({ answers });
    });
    const ranked = rankJevDecisions(prepared, result.decisions);
    const accepted = await fitJevRecall(entries, worlds, ranked, {
        budget: 10000, worldInfoBudget: 20000, bookBudgets: new Map(), countTokens: async text => text.length,
    });
    assert.equal(accepted.size, 8);
    applyJevRecall(entries, worlds, accepted);
    assert.deepEqual(entries.slice(0, 8), positive.map(entry => ({
        ...entry, vectorized: false, content: '@@activate\n'+entry.content,
    })));
    assert.deepEqual(entries.slice(8), [...special, native, pinned]);
    assert.equal(positive[0].constant, false);
    assert.equal(positive[0].vectorized, true);
});

test('Jev reserves all applicable constants and fits books in model score order', async () => {
    const worlds = new Set(['Core', 'NPC']);
    const pinned = lore('Core', 10, '1234', { constant: true });
    const outside = lore('World', 1, '1234', { constant: true, ignoreBudget: true, __stloReservedConstant: true });
    const large = lore('Core', 1, '1234');
    const small = lore('Core', 2, '12');
    const npc = lore('NPC', 1, '1234');
    const entries = [pinned, outside, large, small, npc];
    const ranked = [large, small, npc].map(jevEntryKey);
    const limits = { budget: 13, worldInfoBudget: 18, bookBudgets: new Map([['Core', 8]]), countTokens: async text => text.length };
    const selection = await fitJevRecall(entries, worlds, ranked, limits);
    assert.deepEqual([...selection.keys()], [small, npc].map(jevEntryKey));
    assert.deepEqual([...await fitJevRecall(entries, worlds, ranked, { ...limits, budget: 4 })], [[jevEntryKey(small), 0]]);
    assert.deepEqual([...await fitJevRecall(entries, worlds, ranked, { ...limits, bookBudgets: new Map([['Core', 7]]) })],
        [[jevEntryKey(npc), 0]]);
    assert.deepEqual([...await fitJevRecall(entries, worlds, ranked, { ...limits, worldInfoBudget: 14 })],
        [[jevEntryKey(small), 0]]);
    assert.equal(normalizeJevBudget(), 10000);
    assert.equal(normalizeJevBudget('12500'), 12500);
});

test('Jev admission follows scores in the available slots without altering native or saved insertion order', () => {
    const worlds = new Set(['Memory']);
    const lower = lore('Memory', 1, 'Lower score', { order: 40 });
    const higher = lore('Memory', 2, 'Higher score', { order: 10 });
    const native = lore('Other', 1, 'Native', { order: 30 });
    const pinned = lore('Memory', 3, 'Always on', { order: 50, constant: true });
    const entries = [pinned, lower, native, higher, lower];
    const scores = new Map([[jevEntryKey(higher), 0], [jevEntryKey(lower), 1]]);
    applyJevRecall(entries, worlds, scores);
    assert.deepEqual(entries, [
        pinned,
        { ...higher, order: 40, __stloJevInsertionOrder: 10, content: '@@activate\nHigher score', vectorized: false },
        native,
        { ...lower, order: 10, __stloJevInsertionOrder: 40, content: '@@activate\nLower score', vectorized: false },
    ]);
    assert.equal(higher.order, 10);
    assert.equal(lower.order, 40);
});

test('Every eligible entry reaches the chosen Jev connection once across safe batches', async () => {
    const worlds = new Set(['Memory', 'NPC']);
    const big = Array.from({length:72}, (_, i) => lore('Memory', i, '등불 '.repeat(240) + 'MIDDLE' + 'a'.repeat(1200)));
    const npc = lore('NPC', 72, 'A rare promise');
    const entries = [...big, npc];
    const message = 'Earlier important detail. ' + 'Dialogue. '.repeat(200);
    const prepared = prepareJevRecall(entries, worlds, [{mes:message}]);
    assert.equal(prepared.candidates.size, 73);
    assert.deepEqual(prepared.body.state.current, [{speaker:'',text:message}]);
    assert.equal(prepared.stats.truncatedMessages,0);
    assert.equal(prepared.stats.truncatedLore,0);
    const batches = planJevRequests(prepared);
    assert.ok(batches.length > 1);
    const seen = new Set();
    const decisions = [];
    let requests = 0;
    for (const batch of batches) {
        assert.ok(batch.estimatedTokens <= JEV_REQUEST_TARGET);
        assert.ok([...batch.questionCosts.values()].every(cost=>batch.sharedEstimate+cost<=JEV_QUESTION_TARGET));
        const result = await requestJevRecall(batch, connection, {}, undefined, async (route, request) => {
            requests++;
            assert.equal(route, '/api/backends/chat-completions/generate');
            const body = JSON.parse(request.body);
            const state = JSON.parse(body.messages[0].content);
            const format = JSON.parse(body.custom_include_body).response_format;
            assert.equal(body.model, 'typesafe/jev-1.14');
            assert.equal(body.chat_completion_source, 'custom');
            assert.equal(body.custom_url, endpoint);
            assert.equal(body.secret_id, 'vault-entry');
            assert.deepEqual(body.custom_auth, connection.customAuth);
            assert.equal(body.stream, false);
            assert.deepEqual(JSON.parse(body.custom_include_headers), { Accept: 'application/json' });
            assert.equal(format.type, 'questions');
            assert.deepEqual(state, prepared.body.state);
            const answers = Object.fromEntries(Object.entries(format.questions).map(([id,q]) => {
                assert.equal(seen.has(id), false);
                seen.add(id);
                const candidate = JSON.parse(q.instructions.slice(q.instructions.indexOf('{')));
                assert.equal(candidate.text, entries.find(e=>jevEntryKey(e)===batch.candidates.get(id)).content);
                return [id, { choice:candidate.book === 'NPC' ? 'include' : 'skip' }];
            }));
            return {ok:true,json:async()=>({usage:{prompt_tokens:123},choices:[{message:{content:JSON.stringify(answers)}}]})};
        });
        assert.equal(result.inputTokens,123);
        decisions.push(...result.decisions);
    }
    assert.equal(requests, batches.length);
    assert.equal(seen.size, 73);
    assert.deepEqual(rankJevDecisions(prepared, decisions), [jevEntryKey(npc)]);
});

test('small requests stay single; splitting preserves question ids, scores and common state', ()=>{
    const prepared=prepareJevRecall([lore('A',1,'one'),lore('A',2,'two'),lore('A',3,'three')],new Set(['A']),[{mes:'scene'}]);
    const batches=planJevRequests(prepared);
    assert.equal(batches.length,1);
    const [a,b]=splitJevBatch(batches[0]);
    assert.deepEqual([...a.candidates,...b.candidates],[...prepared.candidates]);
    assert.equal(a.body.state,b.body.state);
    assert.deepEqual(rankJevDecisions(prepared,[{key:jevEntryKey(lore('A',3,'three')),score:.9},{key:jevEntryKey(lore('A',2,'two')),score:.7},{key:jevEntryKey(lore('A',1,'one')),score:.7}]), ['["A",3]','["A",1]','["A",2]']);
    assert.throws(()=>planJevRequests(prepared,56000,100),{name:'JevInputLimitError'});
    assert.equal(splitJevBatch(b).length,0);
});

test('single-request preference is TypeSafe-only, keeps small requests regular and reduces repeated context', async()=>{
    const direct=getStoredTypeSafeJevConnection('fixture-key');
    const options={requestMode:'single'};
    const worlds=new Set(['A']),messages=[{mes:'Recent scene. '.repeat(1200)}];
    const entries=Array.from({length:10},(_,i)=>lore('A',i+1,'memory '.repeat(5000)));
    const prepared=prepareJevRecall(entries,worlds,messages);
    const normal=planJevRequests(prepared);
    assert.ok(normal.length>1);
    assert.deepEqual(planJevRequestsForConnection(prepared,{},direct),normal);
    assert.deepEqual(planJevRequestsForConnection(prepared,options,connection),normal);
    const long=planJevRequestsForConnection(prepared,options,direct);
    assert.equal(long.length,1);
    assert.equal(long[0].longContext,true);
    assert.ok(long[0].estimatedTokens<=JEV_LONG_CONTEXT_TARGET);
    assert.deepEqual([...long[0].candidates],[...prepared.candidates]);
    assert.ok(long[0].estimatedTokens<normal.reduce((sum,b)=>sum+b.estimatedTokens,0));
    const small=prepareJevRecall([lore('A',1,'Memory')],worlds,[{mes:'scene'}],{bonus:true});
    assert.deepEqual(planJevRequestsForConnection(small,options,direct),planJevRequests(small));
    let calls=0;
    await requestJevRecall(long[0],direct,{},undefined,async(route,req)=>{
        calls++;
        assert.equal(JSON.parse(JSON.parse(req.body).custom_include_headers)['TypeSafe-Danger-Zone-Long-Context'],'true');
        const answers=Object.fromEntries([...long[0].candidates.keys()].map(id=>[id,{choice:'include'}]));
        return {ok:true,json:async()=>({answers})};
    });
    assert.equal(calls,1);
    await assert.rejects(requestJevRecall(long[0],connection,{},undefined,async()=>assert.fail('Never send long context to NanoGPT')),{name:'JevInputLimitError'});
    const [smallDirect]=planJevRequestsForConnection(small,options,direct);
    await requestJevRecall(smallDirect,direct,{},undefined,async(route,req)=>{
        assert.deepEqual(JSON.parse(JSON.parse(req.body).custom_include_headers),{Accept:'application/json'});
        return {ok:true,json:async()=>({answers:{e1:{choice:'include'}}})};
    });
    const recursivelySplit=b=>b.longContext?splitJevBatch(b).flatMap(recursivelySplit):[b];
    const regular=recursivelySplit(long[0]);
    assert.ok(regular.length>1);
    assert.ok(regular.every(b=>!b.longContext && b.estimatedTokens<=JEV_REQUEST_TARGET && b.body.state===long[0].body.state));
    assert.deepEqual(regular.flatMap(b=>[...b.candidates]),[...prepared.candidates]);
});

test('long context accepts a question above the standard target and refuses questions above 230K',()=>{
    const direct=getStoredTypeSafeJevConnection('fixture-key');
    const worlds=new Set(['A']),messages=[{mes:'scene'}],options={requestMode:'single'};
    const large=prepareJevRecall([lore('A',1,'memory '.repeat(20000))],worlds,messages);
    assert.throws(()=>planJevRequests(large),{name:'JevInputLimitError'});
    const [batch]=planJevRequestsForConnection(large,options,direct);
    assert.equal(batch.longContext,true);
    assert.equal(splitJevBatch(batch).length,0);
    const tooLarge=prepareJevRecall([lore('A',1,'x'.repeat(940000))],worlds,messages);
    assert.throws(()=>planJevRequestsForConnection(tooLarge,options,direct),{name:'JevInputLimitError'});
    const huge=prepareJevRecall(Array.from({length:28},(_,i)=>lore('A',i+1,'memory '.repeat(5000))),worlds,messages);
    const batches=planJevRequestsForConnection(huge,options,direct);
    assert.ok(batches.length>1);
    assert.ok(batches.every(b=>b.estimatedTokens<=JEV_LONG_CONTEXT_TARGET));
    assert.deepEqual(batches.flatMap(b=>[...b.candidates]),[...huge.candidates]);
});

test('oversized single question fails before dispatch without silently removing lore', ()=>{
    const entry=lore('A',1,'x'.repeat(130000));
    const prepared=prepareJevRecall([entry],new Set(['A']),[{mes:'scene'}]);
    assert.ok(prepared.body.questions.e1.instructions.includes(entry.content));
    assert.throws(()=>planJevRequests(prepared),{name:'JevInputLimitError'});
    assert.ok(estimateJevTokens('한글 글자')>0);
});

test('A missing decision or unavailable provider fails without substituting incomplete results', async () => {
    const entries = [lore('NPC', 1, 'A secret'), lore('NPC', 2, 'A fact')];
    const request = prepareJevRecall(entries, new Set(['NPC']), [{ mes: 'Secrets' }]);
    await assert.rejects(requestJevRecall(request, null, {}, undefined, async () => {
        assert.fail('An unselected profile must not call any endpoint');
    }), /profile/);
    await assert.rejects(requestJevRecall(request, connection, {}, undefined, async () => ({
        ok: false, status: 404,
    })), /unavailable/);
    let calls = 0;
    await assert.rejects(requestJevRecall(request, connection, {}, undefined, async () => {
        calls++;
        return { ok: false, status: 413 };
    }), /413/);
    assert.equal(calls, 1);
    await assert.rejects(requestJevRecall(request, connection, {}, undefined, async () => ({
        ok: true, json: async () => ({ error: { message: 'quota' } }),
    })), /did not complete/);
    await assert.rejects(requestJevRecall(request, connection, {}, undefined, async () =>
        response({ answers: { e1: { choice: 'skip' } } })), /every candidate/);
    assert.deepEqual(await requestJevRecall(request, connection, {}, undefined, async () =>
        response({ answers: { e1: { choice: 'skip' }, e2: { choice: 'skip' } } })), {decisions:[],inputTokens:null});
});

test('Jev defaults, custom criteria and explicit candidate scope', async () => {
    const { getJevWorlds, normalizeJevOptions, JEV_PRESETS, DEFAULT_JEV_PROMPT } = await import('../jevRecall.mjs');
    const settings = new Map([
        ['A', { jevRecall: true }],
        ['B', { jevRecall: false }],
        ['C', { jevRecall: true, jevExclude: true }],
    ]);
    assert.deepEqual([...getJevWorlds(settings, true)], ['A', 'B']);
    assert.deepEqual([...getJevWorlds(settings, undefined)], ['A']);
    assert.equal(getJevWorlds(settings, false).size, 0);
    assert.deepEqual(normalizeJevOptions(), {inputVersion:2,mode:'all',recent:20,messageLength:0,loreLength:0,preset:'balanced',prompt:''});
    assert.deepEqual(normalizeJevOptions({recent:0,messageLength:20001,loreLength:NaN}), normalizeJevOptions());
    assert.deepEqual(normalizeJevOptions({recent:6,messageLength:1400,loreLength:960}),normalizeJevOptions());
    assert.equal(normalizeJevOptions({inputVersion:2,recent:6,messageLength:1400,loreLength:960}).messageLength,1400);
    assert.equal(normalizeJevOptions({recent:10,messageLength:2500,loreLength:1500}).loreLength,1500);
    assert.equal(JEV_PRESETS.balanced, DEFAULT_JEV_PROMPT);
    assert.deepEqual(Object.keys(JEV_PRESETS), ['strict','cautious','balanced','generous']);
    assert.equal(normalizeJevOptions({preset:'cautious'}).preset, 'cautious');
    assert.equal(normalizeJevOptions({preset:'unknown'}).preset, 'balanced');
    const entries = [lore('A',1,'a'.repeat(1200)), lore('B',1,'b'), lore('C',1,'c')];
    const keys = new Set([jevEntryKey(entries[0]),jevEntryKey(entries[2])]);
    const messages = [{mes:'old'},{mes:'recent'.repeat(50)},{mes:'hidden',is_system:true}];
    const prepared = prepareJevRecall(entries, getJevWorlds(settings,true), messages, {recent:1,messageLength:100,loreLength:100,preset:'generous',prompt:'Prefer relationship details.'}, keys);
    assert.equal(prepared.candidates.size,1);
    assert.equal(prepared.body.state.current.length,1);
    assert.equal(prepared.body.state.current[0].text.length,100);
    assert.ok(JSON.parse(prepared.body.questions.e1.instructions.slice(prepared.body.questions.e1.instructions.indexOf('{'))).text.length <= 100);
    assert.equal(prepared.stats.truncatedMessages,1);
    assert.equal(prepared.stats.truncatedLore,1);
    assert.match(prepared.body.state.assessment,/Prefer relationship details/);
    assert.match(prepared.body.state.assessment,/include\/skip/);
    assert.equal(prepareJevRecall(entries,getJevWorlds(settings,true),messages,{},new Set()),null);
});

test('cautious selection reaches the actual Jev request and leaves bonus independent', async () => {
    const { JEV_PRESETS, normalizeJevOptions } = await import('../jevRecall.mjs');
    const entries = [lore('A',1,'A character dislikes crowds.')];
    const worlds = new Set(['A']);
    const messages = [{mes:'We are approaching a crowded station.'}];
    const prepare = (opts) => prepareJevRecall(entries, worlds, messages, opts);
    const cautious = prepare({preset:'cautious'});
    assert.ok(cautious.body.state.assessment.startsWith(JEV_PRESETS.cautious));
    assert.match(cautious.body.state.assessment,/clear, specific and direct benefit to the imminent reply/);
    for (const preset of ['strict','balanced','generous']) {
        assert.notEqual(cautious.body.state.assessment, prepare({preset}).body.state.assessment);
    }
    const custom = prepare({preset:'cautious',prompt:'Custom selection rule.'});
    assert.ok(custom.body.state.assessment.startsWith('Custom selection rule.'));
    const normal = planJevRequests(cautious);
    const bonus = planJevRequests(prepare({preset:'cautious',bonus:true}));
    assert.ok(normal[0].body.state.assessment.startsWith(JEV_PRESETS.cautious));
    assert.ok(bonus[0].body.state.assessment.startsWith(JEV_PRESETS.cautious));
    assert.ok(!normal[0].body.state.assessment.includes('BONUS (independent'));
    assert.ok(bonus[0].body.state.assessment.includes('BONUS (independent of ordinary relevance'));
    assert.equal(normalizeJevOptions({preset:'cautious',bonus:true}).bonus,true);
});

test('preferred budgets share unused space, obey limits and only select Jev-approved entries', async () => {
    const entries = [
        lore('A',0,'aaaaa'), lore('A',1,'aaaaa'), lore('A',2,'aaaaa'),
        lore('B',0,'bb',{constant:true}), lore('B',1,'bbb'), lore('B',2,'bbbb'),
        lore('C',1,'ccc'),
    ];
    const ranked = [entries[0], entries[1], entries[2], entries[4], entries[5]].map(jevEntryKey);
    const opts = { budget:15,worldInfoBudget:20,bookBudgets:new Map([['B',7],['C',5]]),countTokens:async text=>text.length,bookPriorities:new Map([['C',5],['B',4]]),diagnostics:new Map()};
    const result=await fitJevRecall(entries,new Set(['A','B','C']),ranked,opts);
    assert.deepEqual([...result.keys()],[entries[4],entries[0]].map(jevEntryKey));
    assert.equal(result.has(jevEntryKey(entries[6])),false);
    assert.equal(opts.diagnostics.get(jevEntryKey(entries[1])),'jev-budget');
    const capped=await fitJevRecall(entries,new Set(['A','B','C']),ranked,{...opts,bookBudgets:new Map([['B',6]])});
    assert.equal(capped.has(jevEntryKey(entries[4])),false);
    assert.deepEqual([...capped.keys()],[entries[0],entries[1]].map(jevEntryKey));
});

test('conflicting preferred budgets use book priority without exceeding the shared ceiling', async () => {
    const a=lore('A',1,'aaa'),b=lore('B',1,'bbb');
    const result=await fitJevRecall([a,b],new Set(['A','B']),[a,b].map(jevEntryKey),{
        budget:4,worldInfoBudget:100,bookBudgets:new Map([['A',4],['B',4]]),countTokens:async text=>text.length,bookPriorities:new Map([['A',1],['B',5]])});
    assert.deepEqual([...result.keys()],[jevEntryKey(b)]);
});


test('recommended Nexus and Memory priorities favor Nexus only when eligible selections compete for budget', async () => {
    const memory=lore('Memory',1,'m'.repeat(3999)),nexus=lore('Nexus',1,'n'.repeat(3999));
    const entries=[memory,nexus],worlds=new Set(['Memory','Nexus']),ranked=entries.map(jevEntryKey);
    const opts={budget:6000,worldInfoBudget:6000,bookBudgets:new Map([['Memory',6000],['Nexus',6000]]),countTokens:async text=>text.length,bookPriorities:new Map([['Memory',2],['Nexus',4]])};
    assert.deepEqual([...await fitJevRecall(entries,worlds,ranked,opts)].map(([key])=>key),[jevEntryKey(nexus)]);
    assert.deepEqual([...await fitJevRecall(entries,worlds,[jevEntryKey(memory)],opts)].map(([key])=>key),[jevEntryKey(memory)]);
    assert.equal((await fitJevRecall(entries,worlds,ranked,{...opts,budget:12000,worldInfoBudget:12000})).size,2);
});

test('constants that cannot fit their own book or total cap do not reserve phantom space', async () => {
    const oversized = lore('Other', 1, 'x'.repeat(9000), { constant: true });
    const pinned = lore('Memory', 1, 'p'.repeat(4999), { constant: true });
    const selected = lore('Memory', 2, 's'.repeat(999));
    const opts = { budget: 10000, worldInfoBudget: 10000, bookBudgets: new Map([['Memory',10000], ['Other',1000]]), countTokens: async text=>text.length };
    assert.deepEqual([...await fitJevRecall([oversized,pinned,selected],new Set(['Memory']),[jevEntryKey(selected)],opts)],[[jevEntryKey(selected),0]]);
    const huge = lore('Memory',3,'x'.repeat(12000),{constant:true});
    assert.deepEqual([...await fitJevRecall([huge,selected],new Set(['Memory']),[jevEntryKey(selected)],opts)],[[jevEntryKey(selected),0]]);
});

test('adaptive durable cues, explicit same-chat recency, eligibility and cache invalidation',async()=>{
    const {createAdaptiveCueCache,coverAdaptiveJevCandidates}=await import('../jevRecall.mjs');
    const worlds=new Set(['A','B']);
    const native=lore('A',1,'a native match');
    const promise=lore('A',2,'오래전 둘만의 약속을 했다.');
    const habit=lore('B',2,'Their morning ritual was to read by the door.');
    const secret=lore('B',3,'A secret only the captain knows.');
    const recent=lore('B',10,'A stone arch. '.repeat(70),{STMB_chatId:'chat-a',STMB_sourceRanges:[[5,6],[20,22]]});
    const recent2=lore('A',9,'A path. '.repeat(70),{STMB_chatId:'chat-a',STMB_start:15,STMB_end:16});
    const recent3=lore('A',8,'A chair. '.repeat(70),{STMB_chatId:'chat-a',STMB_start:8,STMB_end:10});
    const older=lore('A',500,'A window. '.repeat(70),{STMB_chatId:'chat-a',STMB_start:1,STMB_end:4});
    const foreign=lore('A',501,'A gate. '.repeat(70),{STMB_chatId:'chat-b',STMB_start:100,STMB_end:101});
    const invalid=lore('A',502,'A road. '.repeat(70),{STMB_chatId:'chat-a',STMB_sourceRanges:[[30,25]],STMB_start:100,STMB_end:101});
    const disabled=lore('A',503,'A promise',{disable:true});
    const special=lore('A',504,'A secret',{position:7});
    const pinned=lore('A',505,'A habit',{constant:true});
    const other=lore('C',506,'A promise');
    const entries=[native,promise,habit,secret,recent,recent2,recent3,older,foreign,invalid,disabled,special,pinned,other,promise];
    const cache=createAdaptiveCueCache({maxEntries:16,maxChars:2000});
    const get=()=>coverAdaptiveJevCandidates(entries,worlds,new Set([jevEntryKey(native),jevEntryKey(disabled),jevEntryKey(other)]),{chatId:'chat-a',cueCache:cache});
    const expected=[native,promise,habit,secret,recent,recent2,recent3].map(jevEntryKey);
    assert.deepEqual([...get().candidateKeys].sort(),expected.sort());
    assert.equal(get().nativeCount,1);
    assert.equal(get().durableCount,3);
    assert.equal(get().recentCount,3);
    assert.equal(get().eligibleCount,10);
    promise.content='A pebble. '.repeat(70);
    assert.equal(get().candidateKeys.has(jevEntryKey(promise)),false);
    promise.comment='A vow';
    assert.equal(get().candidateKeys.has(jevEntryKey(promise)),true);
    cache.clear();
    assert.equal(get().candidateKeys.has(jevEntryKey(promise)),true);
});

function excerptScene(repetitions=24){
    const filler=n=>('The stone terrace displayed rows of painted tiles and marble carvings. '+n+' ').repeat(repetitions);
    return ['Timeline: Early spring, at the observatory.','Scene:\nIona found the copper bell beside the sealed gate.',
        filler(1),'Iona promised to keep the copper bell until they reunited. The captain accepted this condition.',filler(2),
        filler(3),filler(4),'The captain left the observatory and Iona carried the bell home.',
        'Result: Iona kept the copper bell for the promised reunion.'].join('\n\n');
}

test('partial questions preserve binary decisions, fit existing batches, and fail open to full text',async()=>{
    const {applyJevExcerpts,normalizeJevOptions}=await import('../jevRecall.mjs');
    const e=lore('A',1,excerptScene());
    const pinned=lore('A',2,'Always-on Core: the captain keeps the archive seal.',{constant:true});
    const worlds=new Set(['A']);
    const messages=[{mes:'The captain returns. Iona reaches for the bell.'}];
    const base=prepareJevRecall([e,pinned],worlds,messages,{});
    const prepared=prepareJevRecall([e,pinned],worlds,messages,{partialInjection:true});
    assert.deepEqual(prepared.body.questions,base.body.questions);
    assert.equal(prepared.partialPlans.size,1);
    const fullBatch=planJevRequests(base)[0];
    const batches=planJevRequests(prepared);
    assert.equal(batches.length,1);
    const batch=batches[0];
    assert.deepEqual(batch.body.questions.e1.criteria,fullBatch.body.questions.e1.criteria);
    assert.ok(batch.body.questions.e1.instructions.includes('excerptSources.e1'));
    assert.ok(batch.body.state.assessment.includes('pick questions about excerptSources.e1'));
    assert.equal(batch.body.state.excerptSources.e1.paragraphs.length,7);
    assert.equal(Object.keys(batch.body.questions).length,9);
    assert.equal(batch.partialPlans.size,1);
    assert.equal(batch.candidates.size,1);
    assert.ok(batch.estimatedTokens<fullBatch.estimatedTokens*1.5);
    assert.ok(batch.estimatedTokens<=JEV_REQUEST_TARGET);
    const constrained=planJevRequests(prepared,fullBatch.estimatedTokens,JEV_QUESTION_TARGET);
    assert.equal(constrained.length,1);
    assert.deepEqual(constrained[0].body,fullBatch.body);
    assert.equal(constrained[0].partialPlans,undefined);
    assert.equal(normalizeJevOptions().partialInjection,undefined);
    for(const opts of [{partialInjection:true,prompt:'My exact criteria.'},{inputVersion:2,partialInjection:true,loreLength:1000},{inputVersion:2,partialInjection:true,messageLength:100}]){
        assert.equal(prepareJevRecall([e],worlds,messages,opts).partialPlans,undefined);
    }
    for(const source of ['Scene:\n'+e.content,e.content+' {{user}}',e.content.replace('Result:','Conclusion:')]){
        assert.equal(prepareJevRecall([{...e,content:source}],worlds,messages,{partialInjection:true}).partialPlans,undefined);
    }
    const choice='passages';
    const picks=Object.fromEntries([1,2,3,4,5,6,7].map(i=>['pick_'+i,{choice:[1,3,7].includes(i)?'keep':'omit'}]));
    const call=async(secondary,primary='include')=>requestJevRecall(batch,connection,{},undefined,async(_url,req)=>{
        const sent=JSON.parse(req.body);
        const questions=JSON.parse(sent.custom_include_body).response_format.questions;
        assert.deepEqual(questions.e1.criteria,{include:null,skip:null});
        assert.ok(questions.p1.criteria.full);
        return response({answers:{...picks,e1:{choice:primary,probabilities:{include:.9,skip:.1}},...(secondary===undefined?{}:{p1:secondary})}});
    });
    const result=await call({choice,probabilities:{[choice]:.92}});
    assert.equal(result.decisions.length,1);
    assert.equal(result.decisions[0].score,.9);
    const excerpt=result.decisions[0].excerpt;
    assert.equal(excerpt.source,e.content);
    assert.ok(excerpt.text.length<e.content.length);
    assert.match(excerpt.text,/Timeline: Early spring/);
    assert.match(excerpt.text,/Iona found the copper bell/);
    assert.match(excerpt.text,/promised to keep the copper bell/);
    assert.match(excerpt.text,/The captain left the observatory/);
    assert.match(excerpt.text,/Result: Iona kept the copper bell/);
    for(const secondary of [undefined,{choice:'full',probabilities:{full:1}},{choice,probabilities:{[choice]:.5}},{choice,confidence:1},{choice:'unknown',probabilities:{unknown:1}}]){
        const r=await call(secondary);
        assert.equal(r.decisions[0].excerpt,undefined);
    }
    assert.equal((await call({choice,probabilities:{[choice]:.99}},'skip')).decisions.length,0);
    const key=jevEntryKey(e);
    const accepted=await fitJevRecall([e],worlds,[key],{budget:excerpt.text.length+10,worldInfoBudget:10000,bookBudgets:new Map(),countTokens:async text=>text.length});
    assert.equal(accepted.size,0,'reserve full source cost, not shortened text');
    const selection=new Map([[key,0]]),applied=new Set([key]),excerpts=new Map([[key,excerpt]]);
    const stored=e.content;
    const activated=new Map([[key,e],[jevEntryKey(pinned),pinned]]);
    assert.deepEqual(applyJevExcerpts(activated,selection,applied,excerpts),{applied:1,savedChars:stored.length-excerpt.text.length});
    assert.equal(activated.get(key).content,excerpt.text);
    assert.equal(e.content,stored);
    assert.equal(activated.get(jevEntryKey(pinned)),pinned);
    for(const changed of [{...e,content:stored+' edited'},{...e,constant:true},{...e,position:7}]){
        const a=new Map([[key,changed]]);
        assert.equal(applyJevExcerpts(a,selection,applied,excerpts).applied,0);
        assert.equal(a.get(key),changed);
    }
    assert.equal(applyJevExcerpts(new Map([[key,e]]),selection,new Set(),excerpts).applied,0);
});

test('adaptive retains concise implicit memories without relying on titles or keywords',async()=>{
    const {coverAdaptiveJevCandidates}=await import('../jevRecall.mjs');
    const worlds=new Set(['A']);
    const rule=lore('A',1,'The lantern signals departure.');
    const habit=lore('A',2,'Mara counts three quiet breaths before answering a difficult question, then touches the blue ring.');
    const promise=lore('A',3,'He handed her the key. "When the bell sounds, I will be here."');
    const secret=lore('A',4,'Mira saw the ledger. Ellis was outside.');
    const filler=lore('A',5,'The harbor stonework was grey. '.repeat(50));
    const disabled=lore('A',6,'A concealed note',{disable:true});
    const entries=[rule,habit,promise,secret,filler,disabled];
    const coverage=coverAdaptiveJevCandidates(entries,worlds,new Set([jevEntryKey(rule)]));
    assert.deepEqual([...coverage.candidateKeys], [rule,habit,promise,secret].map(jevEntryKey));
    assert.equal(coverage.compactCount,3);
    assert.equal(coverage.eligibleCount,5);
});

test('adaptive estimate cache matches the exact full planner, invalidates edited inputs and avoids warm full serialization',async()=>{
    const {createAdaptivePlanCache,estimateAdaptiveJevPlan,routeAdaptiveJevEstimate,selectAdaptiveJevMode}=await import('../jevRecall.mjs');
    const cache=createAdaptivePlanCache({maxEntries:2000,maxChars:2000000});
    const worlds=new Set(['A','B']);
    const pinned=lore('A',9999,'Always-on background. 한글',{constant:true});
    const entries=[pinned,...Array.from({length:1010},(_,i)=>lore(i%2?'A':'B',i,('행동과 약속. Quoted "word" \\ text. 🐦 '+i+' ').repeat(i%5+1),{key:['키',String(i)],comment:'Title '+i})),
        lore('A',9998,'protected',{position:7}),lore('C',3,'foreign')];
    const messages=[{mes:'old',is_system:true},{mes:'dialogue one'},{mes:'dialogue two',name:'User'}];
    const compare=(entries,opts={},msgs=messages)=>{
        const prepared=prepareJevRecall(entries,worlds,msgs,{...opts,partialInjection:false});
        const estimated=estimateAdaptiveJevPlan(entries,worlds,msgs,opts,cache);
        const expected=selectAdaptiveJevMode(prepared,{threshold:2000,vectorAvailable:true});
        assert.deepEqual(routeAdaptiveJevEstimate(estimated,{threshold:2000,vectorAvailable:true}),expected);
        assert.equal(estimated.estimatedTokens,planJevRequests(prepared).reduce((n,b)=>n+b.estimatedTokens,0));
        return estimated;
    };
    const cold=compare(entries);
    assert.equal(cold.cacheMisses,1010);assert.equal(cold.cacheHits,0);
    const warm=compare(entries.slice().reverse());
    assert.equal(warm.cacheMisses,0);assert.equal(warm.cacheHits,1010);
    entries[2].content+=' Edited.';
    entries[3].comment='New title';
    entries[4].key=['new key'];
    pinned.content+=' changed background';
    const changed=compare(entries,{},[{mes:'new dialogue'}]);
    assert.equal(changed.cacheMisses,3);assert.equal(changed.cacheHits,1007);
    const limited=compare(entries,{inputVersion:2,loreLength:100,messageLength:100});
    assert.equal(limited.cacheMisses,1010);
    cache.clear();assert.equal(compare(entries).cacheHits,0);
    const huge=[lore('A',1,'x '.repeat(100000))];
    const oversized=estimateAdaptiveJevPlan(huge,worlds,messages,{},cache);
    assert.equal(oversized.oversized,true);
    assert.equal(oversized.estimatedTokens,null);
    assert.equal(routeAdaptiveJevEstimate(oversized,{vectorAvailable:true}).mode,'filtered');
});

test('excerpt shared state sends the complete source once and respects all existing questions and batch limits',()=>{
    const worlds=new Set(['A']);
    const long=lore('A',1,excerptScene().replaceAll('The stone terrace displayed rows','UNIQUE_SOURCE_MARKER The stone terrace displayed rows'));
    const other=lore('A',2,'Ordinary memory unrelated to the copper bell.');
    const messages=[{mes:'The captain returns.'}];
    const base=planJevRequests(prepareJevRecall([long,other],worlds,messages))[0];
    const prepared=prepareJevRecall([long,other],worlds,messages,{partialInjection:true});
    const batch=planJevRequests(prepared)[0];
    assert.equal(batch.partialPlans.size,1);
    assert.deepEqual(batch.body.questions.e2,base.body.questions.e2);
    assert.equal(JSON.stringify(batch.body.questions).includes('UNIQUE_SOURCE_MARKER'),false);
    assert.equal(JSON.stringify(batch.body.state.excerptSources.e1).includes('UNIQUE_SOURCE_MARKER'),true);
    assert.equal(batch.body.state.excerptSources.e1.paragraphs[0].text,'Iona found the copper bell beside the sealed gate.');
    const expected=estimateJevTokens(JSON.stringify(batch.body.state))+128+
        Object.entries(batch.body.questions).reduce((n,[id,q])=>n+estimateJevTokens(JSON.stringify({[id]:q}))+12,0);
    assert.equal(batch.estimatedTokens,expected);
    assert.ok([...batch.questionCosts.values()].every(n=>batch.sharedEstimate+n<=JEV_QUESTION_TARGET));
    const baseMax=Math.max(...base.questionCosts.values())+base.sharedEstimate;
    const tight=planJevRequests(prepared,JEV_REQUEST_TARGET,baseMax);
    assert.equal(tight.length,1);
    assert.deepEqual(tight[0].body,base.body);
    assert.equal(batch.body.questions.pick_e1_1.instructions.includes('excerptSources.e1'),true);
});

test('independent passages in one batch, only a complete safe pick set shortens a recalled entry',async()=>{
    const worlds=new Set(['A']);
    const entries=[lore('A',1,'First reason.\n\nIncidental context.\n\nLast consequence.'),lore('A',2,'A distinct start.\n\nAnother ending.')];
    const [batch,...extra]=planJevRequests(prepareJevRecall(entries,worlds,[{mes:'What happened?'}],{partialInjection:true}));
    assert.equal(extra.length,0);
    assert.equal(batch.partialPlans.size,2);
    const primary={choice:'include',probabilities:{include:.98}};
    const gate={choice:'passages',probabilities:{passages:.85}};
    const keep={choice:'keep'},omit={choice:'omit'};
    const answers={e1:primary,e2:primary,p1:gate,p2:gate,pick_e1_1:keep,pick_e1_2:omit,pick_e1_3:keep,pick_e2_1:omit,pick_e2_2:keep};
    const run=async patch=>(await requestJevRecall(batch,connection,{},undefined,async()=>response({answers:{...answers,...patch}}))).decisions;
    const both=await run({});
    assert.equal(both[0].excerpt.text,'First reason.\n\n[…]\n\nLast consequence.');
    assert.equal(both[1].excerpt.text,'[…]\n\nAnother ending.');
    for(const patch of [{pick_e1_1:undefined},{pick_e1_2:{...omit,declined:true}},{pick_e1_3:{choice:'other'}},
        {pick_e1_2:keep},{pick_e1_1:omit,pick_e1_3:omit},{p1:{...gate,probabilities:{passages:.8499}}},{p1:{...gate,error:true}}]){
        const [full,partial]=await run(patch);
        assert.deepEqual(full,{key:jevEntryKey(entries[0]),score:.98});
        assert.deepEqual(partial,both[1]);
    }
    for(const content of ['{{user}}\n\nText','Line\n\n@@activate','<rule>one</rule>\n\nOther','Just one.']){
        const p=prepareJevRecall([lore('A',9,content)],worlds,[{mes:'Test'}],{partialInjection:true});
        assert.equal(p?.partialPlans,undefined);
    }
    const huge=lore('A',8,Array.from({length:50},(_,i)=>'Detail '+i).join('\n\n'));
    assert.equal(planJevRequests(prepareJevRecall([huge],worlds,[{mes:'Test'}],{partialInjection:true}))[0].partialPlans.size,1);
});


test('adaptive metadata lanes recover long implicit memories without names alone or inactive books',async()=>{
    const {coverAdaptiveJevCandidates}=await import('../jevRecall.mjs');
    const long='The room was painted blue and its windows faced a courtyard. '.repeat(24);
    const make=(uid,comment,extra={})=>({world:'W',uid,comment,content:long,key:[],...extra});
    const native=make(1,'Other');
    const lt=make(2,'An old encounter',{STMB_slothNexusKind:'lt'});
    const npc=make(3,'A visitor',{STMB_slothNexusKind:'npc'});
    const titled=make(4,'Silver compass');
    const japanese=make(5,'銀色 羅針盤');
    const nameOnly=make(6,'Alice compass');
    const wrong=make(7,'Silver compass',{world:'AU'});
    const disabled=make(8,'Silver compass',{disable:true});
    const protectedRecord=make(9,'Silver compass',{constant:true});
    const single=make(10,'Compass');
    const entries=[native,lt,npc,titled,japanese,nameOnly,wrong,disabled,protectedRecord,single];
    const result=coverAdaptiveJevCandidates(entries,new Set(['W']),new Set([jevEntryKey(native)]),{
        messages:[{name:'Alice',mes:'Alice examined the silver compass. 銀色 羅針盤'}],
    });
    assert.deepEqual([...result.candidateKeys], [native,lt,npc,titled,japanese].map(jevEntryKey));
    assert.equal(result.roleCount,2);
    assert.equal(result.anchorCount,2);
    assert.equal(result.sources.get(jevEntryKey(lt)),'adaptive-role');
    assert.equal(result.sources.get(jevEntryKey(titled)),'adaptive-anchors');
    assert.equal(result.supplementalCount,4);
    assert.deepEqual(entries.map(e=>e.content),Array(entries.length).fill(long));
});

test('metadata anchor cache notices title and keyword edits without touching full lore',async()=>{
    const {coverAdaptiveJevCandidates,createAdaptiveCueCache}=await import('../jevRecall.mjs');
    const cache=createAdaptiveCueCache();
    const entry=lore('W',1,'Plain walls and a tiled floor. '.repeat(30),{comment:'Golden lantern',key:[]});
    const entries=[entry];
    const get=()=>coverAdaptiveJevCandidates(entries,new Set(['W']),new Set(),{cueCache:cache,messages:[{mes:'Golden lantern beside the river.'}]});
    assert.equal(get().anchorCount,1);
    entry.comment='Blue stone';
    assert.equal(get().anchorCount,0);
    entry.key=['golden','lantern'];
    assert.equal(get().anchorCount,1);
    assert.equal(entry.content,'Plain walls and a tiled floor. '.repeat(30));
    cache.clear();
    assert.equal(get().anchorCount,1);
});


test('adaptive cue and plan caches stay bounded and useful over repeated oversized book scans',async()=>{
    const {createAdaptiveCueCache,createAdaptivePlanCache,estimateAdaptiveJevPlan,coverAdaptiveJevCandidates}=await import('../jevRecall.mjs');
    const entries=Array.from({length:1600},(_,i)=>({world:'large',uid:i,comment:'Archive '+i,key:[],content:i%137===0?'Mara made a promise. '+('Plain wall. ').repeat(48):('An ordinary stone terrace '+i+'. ').repeat(26)}));
    const worlds=new Set(['large']),native=new Set([jevEntryKey(entries[10])]);
    const messages=[{mes:'Mara examines the seal.'}];
    const plan=createAdaptivePlanCache({maxEntries:1024,maxChars:2000000});
    const cues=createAdaptiveCueCache({maxEntries:1024,maxChars:2000000});
    const first=coverAdaptiveJevCandidates(entries,worlds,native,{messages,cueCache:cues});
    const initial=cues.stats(),expected=[...first.candidateKeys].sort();
    const p=estimateAdaptiveJevPlan(entries,worlds,messages,{},plan);
    assert.equal(initial.entries,1024);
    assert.equal(initial.hits,0);
    assert.equal(p.cacheMisses,1600);
    const started=performance.now();
    for(let i=0;i<20;i++){
        const next=coverAdaptiveJevCandidates(entries,worlds,native,{messages,cueCache:cues});
        assert.deepEqual([...next.candidateKeys].sort(),expected);
        const q=estimateAdaptiveJevPlan(entries,worlds,messages,{},plan);
        assert.equal(q.estimatedTokens,p.estimatedTokens);
        assert.equal(q.cacheHits,1024);
    }
    const warm=cues.stats();
    assert.equal(warm.hits,20*1024);
    assert.equal(warm.entries,1024);
    assert.ok(warm.chars<=2000000);
    entries[0].content='A different record about a wooden shelf. '.repeat(22);
    const next=coverAdaptiveJevCandidates(entries,worlds,native,{messages,cueCache:cues});
    assert.equal(next.candidateKeys.has(jevEntryKey(entries[0])),false);
    assert.equal(cues.stats().misses-warm.misses,576);
    console.log('oversized-book warm scans:',JSON.stringify({runs:20,entries:1600,cueCacheHits:warm.hits,planCacheHits:20*1024,elapsedMs:Math.round(performance.now()-started)}));
    cues.clear();assert.deepEqual(cues.stats(),{entries:0,chars:0,hits:0,misses:0});
});


test('Jev admission bounds concurrent tokenizer work and preserves relevance order', async () => {
    const entries = Array.from({ length: 24 }, (_, i) => lore('Memory', i, 'memory ' + i));
    const ranked = entries.map(jevEntryKey).reverse();
    let inFlight = 0, peak = 0, calls = 0;
    const selected = await fitJevRecall(entries, new Set(['Memory']), ranked, {
        budget: 80, worldInfoBudget: 80, bookBudgets: new Map(),
        countTokens: async () => {
            calls++;
            peak = Math.max(peak, ++inFlight);
            await new Promise(resolve => setTimeout(resolve, 1));
            inFlight--;
            return 10;
        },
    });
    assert.equal(calls, entries.length);
    assert.ok(peak <= 3);
    assert.deepEqual([...selected.keys()], ranked.slice(0, 8));
});

test('transient tokenizer failure retries only the failed measurement and preserves ranked Jev choices', async()=>{
    const entries=[lore('Memory',1,'alpha'),lore('Memory',2,'beta')];
    const ranked=entries.map(jevEntryKey),calls=new Map();
    const selection=await fitJevRecall(entries,new Set(['Memory']),ranked,{
        budget:100,worldInfoBudget:100,bookBudgets:new Map(),countTokens:async text=>{
            calls.set(text,(calls.get(text)||0)+1);
            if(text==='alpha\n'&&calls.get(text)===1)return 0;
            return 5;
        }
    });
    assert.deepEqual([...selection.keys()],ranked);
    assert.equal(calls.get('alpha\n'),2);assert.equal(calls.get('beta\n'),1);
    let failures=0;
    await assert.rejects(fitJevRecall([entries[0]],new Set(['Memory']),[ranked[0]],{
        budget:100,worldInfoBudget:100,bookBudgets:new Map(),countTokens:async()=>{failures++;throw Error('tokenizer unavailable');}
    }),/tokenizer unavailable/);
    assert.equal(failures,2);
});


test('reading modes preserve unstructured text, source keys, and exact adaptive estimates',async()=>{
    const {extractJevSummary,compactJevKeys,withJevBookReadingModes,createAdaptivePlanCache,estimateAdaptiveJevPlan}=await import('../jevRecall.mjs');
    const text='**Timeline**: 1981/10/22\n\n**Scene**\nThe old bell rang in the blue room. '+ 'Long scene. '.repeat(50)+'\n\n**Result**\nThe captain kept the bell.\n';
    const structured=lore('A',1,text,{key:['Cafe','cafe','/\\bcafe\\b/i','/\\bCafe\\b/i','/\\b(cafe|bar)\\b/i','카페']});
    const npc=lore('B',2,'A quiet person with many habits.');
    const pinned=lore('A',3,text,{constant:true});
    const worlds=new Set(['A','B']),messages=[{mes:'Where is the bell?'}];
    assert.equal(extractJevSummary(text),'The captain kept the bell.');
    assert.equal(extractJevSummary('## Summary\nA fact.\n## Scene\nMore.'),'A fact.');
    assert.equal(extractJevSummary('**Result**\nOne.\n**Result**\nTwo.'),'');
    assert.equal(extractJevSummary('```\n**Result**\nNot a real section.\n```'),'');
    assert.deepEqual(compactJevKeys(structured.key),['Cafe','/\\b(cafe|bar)\\b/i','카페']);
    assert.equal(structured.key.length,6);
    const options=withJevBookReadingModes({readingMode:'summary'},new Map([['B',{jevReadingMode:'full'}]]));
    const p=prepareJevRecall([structured,npc,pinned],worlds,messages,options);
    const record=q=>JSON.parse(q.instructions.slice(q.instructions.indexOf('{')));
    assert.equal(record(p.body.questions.e1).text,'The captain kept the bell.');
    assert.equal(record(p.body.questions.e1).view,'summary');
    assert.equal(record(p.body.questions.e2).text,npc.content);
    assert.equal(p.body.state.background[0].text,text);
    assert.equal(p.recheckKeys,undefined);
    const cache=createAdaptivePlanCache();
    for(const readingMode of ['full','summary','two-stage','full']){
        const opts={readingMode}, planned=prepareJevRecall([structured,npc,pinned],worlds,messages,opts);
        const estimate=estimateAdaptiveJevPlan([structured,npc,pinned],worlds,messages,opts,cache);
        assert.equal(estimate.estimatedTokens,planJevRequests(planned).reduce((sum,b)=>sum+b.estimatedTokens,0));
        if(readingMode==='two-stage')assert.deepEqual([...planned.recheckKeys],[jevEntryKey(structured)]);
    }
    const native=prepareJevRecall([structured,npc],worlds,messages,withJevBookReadingModes({readingMode:'two-stage'},new Map(),new Set([jevEntryKey(structured)])));
    assert.equal(native.recheckKeys,undefined);
    assert.equal(record(native.body.questions.e1).text,text);
    assert.equal(structured.content,text);
});

test('exact decision cache is bounded, expires, and invalidates changed original, settings, dialogue and profile',async()=>{
    const {createJevDecisionCache,buildJevDecisionKey}=await import('../jevRecall.mjs');
    const cache=createJevDecisionCache({ttl:60});
    const entries=[lore('A',1,'**Scene**\nOriginal.\n**Result**\nOutcome.')], worlds=new Set(['A']), messages=[{name:'User',mes:'Scene'}],options={readingMode:'summary',recent:20};
    const key=(budget=1000)=>buildJevDecisionKey({prepared:prepareJevRecall(entries,worlds,messages,options),entries,worlds,messages,options,scope:'chat',settings:[],connection:{id:'test',endpoint:'https://api.nano-gpt.com/api/v1'},contextSize:10000,budget});
    const first=key(),decision=[{key:jevEntryKey(entries[0]),score:.9}];
    assert.equal(key(2000),first);
    cache.set(first,decision,0);
    assert.deepEqual(cache.get(first,1),decision);
    cache.get(first,2)[0].score=0;
    assert.deepEqual(cache.get(first,3),decision);
    assert.equal(cache.get(first,60),null);
    cache.set(first,decision,61);entries[0].content=entries[0].content.replace('Original.','Edited.');
    assert.notEqual(key(),first);assert.equal(cache.get(key(),62),null);
    const second=key();messages[0].mes='Different scene';assert.notEqual(key(),second);
    const third=key();options.readingMode='two-stage';assert.notEqual(key(),third);
    assert.equal(buildJevDecisionKey({prepared:prepareJevRecall(entries,worlds,messages,options),entries,worlds,messages,options,scope:'chat',settings:[],connection:{id:'test'},contextSize:10000,budget:1000},20),null);
});


test('adaptive recent lane keeps exact stable top three even when later entries tie', async () => {
    const {coverAdaptiveJevCandidates}=await import('../jevRecall.mjs');
    const ends=[2,10,10,8,10,10,20,8,20];
    const entries=ends.map((end,i)=>lore('A',i+1,'A stone arch. '.repeat(70),{STMB_chatId:'chat-a',STMB_start:0,STMB_end:end}));
    const expected=entries.map((entry,i)=>({entry,end:ends[i]})).sort((a,b)=>b.end-a.end).slice(0,3).map(x=>jevEntryKey(x.entry));
    const result=coverAdaptiveJevCandidates(entries,new Set(['A']),new Set(),{chatId:'chat-a',cueCache:{matches:()=>false}});
    assert.deepEqual([...result.candidateKeys],expected);
    assert.equal(result.recentCount,3);
});

test('named outlet candidates use normal Jev decisions and budget, preserve the route, and never shorten their body',async()=>{
    const {isJevCandidate,applyJevExcerpts}=await import('../jevRecall.mjs');
    const worlds=new Set(['A']), messages=[{mes:'The captain returns for the bell.'}];
    const outlet=lore('A',1,'{{char}} remembers {{user}}.',{position:7,outletName:'weave'});
    const longer=lore('A',2,excerptScene(),{position:'7',outletName:'weave',order:25});
    const pinned=lore('A',3,'Always on.',{position:7,outletName:'weave',constant:true});
    const invalid=[lore('A',4,'Missing name',{position:7}),lore('A',5,'Blank name',{position:7,outletName:'  '}),
        lore('A',6,'Disabled',{position:7,outletName:'weave',disable:true}),
        lore('A',7,'Native sticky',{position:7,outletName:'weave',sticky:2}),
        lore('A',8,'Native filter',{position:7,outletName:'weave',characterFilter:{names:['Bot']}})];
    const normal=lore('A',9,'Ordinary',{position:0,outletName:'stale'});
    const entries=[outlet,longer,pinned,...invalid,normal];
    const source=structuredClone(entries);
    assert.equal(isJevCandidate(outlet,worlds),true);
    assert.equal(isJevCandidate(longer,worlds),true);
    assert.equal(isJevCandidate(normal,worlds),true);
    for(const e of [pinned,...invalid])assert.equal(isJevCandidate(e,worlds),false);
    const prepared=prepareJevRecall(entries,worlds,messages,{partialInjection:true});
    assert.deepEqual([...prepared.candidates.values()],[outlet,longer,normal].map(jevEntryKey));
    assert.deepEqual(prepared.body.state.background.map(x=>x.text),[pinned.content]);
    assert.equal(prepared.partialPlans,undefined);
    const batch=planJevRequests(prepared)[0];
    const result=await requestJevRecall(batch,connection,{},undefined,async()=>response({answers:Object.fromEntries([...batch.candidates].map(([id,key])=>[id,{choice:key===jevEntryKey(normal)?'skip':'include',probabilities:{include:.9}}]))}));
    const ranked=rankJevDecisions(prepared,result.decisions);
    assert.deepEqual(ranked,[outlet,longer].map(jevEntryKey));
    const fit=(budget,worldInfoBudget,bookBudgets)=>fitJevRecall(entries,worlds,ranked,{budget,worldInfoBudget,bookBudgets,countTokens:async()=>10});
    assert.deepEqual([...await fit(20,100,new Map())].map(([key])=>key),[jevEntryKey(outlet)],'constant and selected outlet share the Jev cap');
    assert.equal((await fit(100,20,new Map([['A',10]]))).size,0,'outlets must respect per-book caps');
    const accepted=await fit(30,30,new Map([['A',30]]));
    assert.equal(accepted.size,2);
    const copies=entries.slice(),keys=new Set();
    applyJevRecall(copies,worlds,accepted,keys);
    assert.deepEqual([...keys],ranked);
    assert.equal(copies.some(e=>e.uid===9),false);
    for(const original of [outlet,longer]){
        const selected=copies.find(e=>e.uid===original.uid);
        assert.equal(selected.content,'@@activate\n'+original.content);
        assert.equal(selected.position,original.position);
        assert.equal(selected.outletName,original.outletName);
        assert.equal(selected.constant,false);
        assert.equal(selected.vectorized,false);
    }
    for(const original of [pinned,...invalid])assert.equal(copies.find(e=>e.uid===original.uid),original);
    assert.deepEqual(entries,source);
    const key=jevEntryKey(longer),active=new Map([[key,longer]]);
    assert.equal(applyJevExcerpts(active,accepted,keys,new Map([[key,{source:longer.content,text:'shortened'}]])).applied,0);
    assert.equal(active.get(key),longer);
});

test('Jev preserves independent choices, leaves unresolved keys native and never ranks by confidence', async()=>{
    const entries=[1,2,3,4].map(uid=>lore('A',uid,'letter'));
    const worlds=new Set(['A']);
    const prepared=prepareJevRecall(entries,worlds,[{mes:'silver letter'}]);
    const answers={e1:{choice:' Include ',probabilities:{include:'0.7'}},e3:{choice:'skip'},e4:{choice:'include',probabilities:{include:20},confidence:1}};
    const call=async()=>({ok:true,json:async()=>({choices:[{message:{content:'\x60\x60\x60json\n'+JSON.stringify({answers})+'\n\x60\x60\x60'}}]})});
    const a=await requestJevRecall(prepared,connection,{},undefined,call,true);
    assert.deepEqual(a.decisions.map(e=>e.score),[.7,null]);
    assert.deepEqual(a.unresolved,[jevEntryKey(entries[1])]);
    const ranked=rankJevDecisions(prepared,a.decisions);
    const c=lore('A',10,'conditional',{constant:true,useProbability:true,probability:0});
    const fit=async nativeBudgetScan=> (await fitJevRecall([...entries,c],worlds,ranked,{budget:10,worldInfoBudget:10,bookBudgets:new Map(),countTokens:async()=>9,activationContext:{nativeBudgetScan}})).size;
    assert.equal(await fit(false),0);
    assert.equal(await fit(true),1);
    applyJevRecall(entries,worlds,new Map(ranked.map(k=>[k,true])),null,new Set(a.unresolved));
    assert.deepEqual(entries.map(e=>e.uid),[1,2,4]);
    assert.equal(entries[1].content,'letter');
});

test('typed restrictions stay native and use live persona for constant eligibility', async()=>{
    const {isDefinitelyInactiveConstant}=await import('../jevRecall.mjs');
    const characterFilter=[{type:'persona',name:'p.png',state:'required'}];
    const row=lore('A',1,'lantern',{characterFilter});
    const plan=prepareJevRecall([row],new Set(['A']),[{mes:'lantern'}],{mode:'all'});
    assert.equal(plan,null);
    const characterFilters={evaluateCharacterFilter:(rules,ctx)=>({pass:rules[0].name===ctx.persona})};
    for(const persona of ['p.png','other.png'])
        assert.equal(isDefinitelyInactiveConstant({...row,constant:true},{persona,characterFilters}),persona!=='p.png');
});
