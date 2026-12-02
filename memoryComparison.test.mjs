import test from 'node:test';
import assert from 'node:assert/strict';
import {
    createComparisonTokenCounter, createMemoryComparisonSnapshot, getComparisonBookSources, getMemoryComparisonAvailability,
    hasScopedCompanionLore, recentComparisonMessages, matchesComparisonMessages, runMemoryComparison, splitComparisonDecorators,
} from './memoryComparison.mjs';
import { getNanoJevConnection, jevEntryKey, normalizeJevOptions } from './jevRecall.mjs';

function fixture({ threshold, vectorAvailable, isCurrent = () => true, fetchImpl, countTokens = async text => text.trim().length } = {}) {
    const entries = [
        { world: 'Harbor', uid: 7, comment: 'The seal', content: 'brass' },
        { world: 'Archive', uid: 7, comment: 'The seal', content: 'silver', vectorized: true },
        { world: 'Harbor', uid: 8, comment: 'Background', content: 'hill', constant: true },
    ];
    const options = normalizeJevOptions({ inputVersion: 2, mode: 'adaptive', adaptiveThreshold: threshold, recent: 2 });
    const messages = recentComparisonMessages([{ name: 'A', mes: 'First' }, { is_system: true, mes: 'Private' }, { name: 'B', mes: 'The seal' }], options);
    const calls = [];
    const transport = async (url, request) => {
        const body = JSON.parse(request.body);
        calls.push({ url, body });
        if (fetchImpl) return fetchImpl(url, request, calls.length);
        return responseFor(body);
    };
    const budget = 15;
    const snapshot = createMemoryComparisonSnapshot({ messages, jevBudget: budget, worldInfoBudget: 20, isCurrent }, {
        entries, originals: new Map(entries.map(entry => [jevEntryKey(entry), { ...entry, title: entry.comment }])),
        worlds: new Set(['Harbor', 'Archive']), options,
        connection: getNanoJevConnection({ id: 'subscription', api: 'custom', 'api-url': 'https://nano-gpt.com/api/subscription/v1', 'secret-id': 'fixture-secret' }),
        headers: {}, countTokens, bookBudgets: new Map([['Harbor', 20], ['Archive', 3]]),
        bookPriorities: new Map(), activationContext: { type: 'normal' }, vectorAvailable, fetchImpl: transport,
    });
    return { entries, snapshot, calls };
}

function responseFor(body, usage = { prompt_tokens: 130, completion_tokens: 10 }) {
    const questions = JSON.parse(body.custom_include_body).response_format.questions;
    const answers = Object.fromEntries(Object.keys(questions).map(key => [key, { choice: 'include', confidence: 0.93 }]));
    return Response.json({ choices: [{ message: { content: JSON.stringify({ answers }) } }], usage });
}

test('detached full Jev and adaptive full share one subscription request with accurate stages', async () => {
    const { entries, snapshot, calls } = fixture();
    const before = JSON.stringify(entries);
    const results = await runMemoryComparison(snapshot, ['basic', 'all', 'filtered', 'adaptive']);
    assert.deepEqual(results.map(result => [result.mode, result.status]), [
        ['basic', 'unavailable'], ['all', 'complete'], ['filtered', 'unavailable'], ['adaptive', 'complete'],
    ]);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, '/api/backends/chat-completions/generate');
    assert.equal(calls[0].body.custom_url, 'https://nano-gpt.com/api/subscription/v1');
    assert.match(calls[0].body.model, /\/jev-/);
    const [basic, all, filtered, auto] = results;
    assert.deepEqual([basic.reason, filtered.reason], ['native-isolation-unavailable', 'native-isolation-unavailable']);
    assert.deepEqual([all.requests, all.inputTokens, all.outputTokens], [1, 130, 10]);
    assert.deepEqual([all.selectedCount, all.withinBudgetCount], [2, 1]);
    assert.deepEqual(all.rows.map(row => [row.key, row.title, row.content, row.originalTokens, row.withinBudget, row.budgetReason]), [
        [jevEntryKey(entries[0]), 'The seal', 'brass', 5, true, undefined],
        [jevEntryKey(entries[1]), 'The seal', 'silver', 6, false, 'book-budget'],
    ]);
    assert.equal(auto.reusedFrom, 'all');
    assert.equal(auto.resolvedMode, 'all');
    assert.equal(auto.requests, 0);
    assert.deepEqual(auto.rows, all.rows);
    assert.equal(JSON.stringify(entries), before);
    assert.deepEqual(snapshot.messages.map(message => message.mes), ['First', 'The seal']);
});

test('adaptive honors the filtered route and produces no substitute scan or request', async () => {
    const { snapshot, calls } = fixture({ threshold: 1, vectorAvailable: true });
    const results = await runMemoryComparison(snapshot, ['basic', 'filtered', 'adaptive']);
    assert.equal(results[2].resolvedMode, 'filtered');
    assert.ok(results.every(result => result.status === 'unavailable' && result.reason === 'native-isolation-unavailable'));
    assert.equal(calls.length, 0);
});

test('explicit retry does not rerun an equivalent failed branch automatically', async () => {
    const { snapshot, calls } = fixture({
        fetchImpl: (_, request, number) => number === 1 ? new Response(null, { status: 502 }) : responseFor(JSON.parse(request.body), {}),
    });
    const failed = await runMemoryComparison(snapshot, ['all', 'adaptive']);
    assert.deepEqual(failed.map(result => result.status), ['failed', 'failed']);
    assert.equal(failed[1].reusedFrom, 'all');
    assert.equal(failed[0].inputTokens, undefined);
    assert.equal(calls.length, 1);
    const [retried] = await runMemoryComparison(snapshot, ['adaptive']);
    assert.equal(retried.status, 'complete');
    assert.equal(retried.inputTokens, undefined);
    assert.equal(retried.outputTokens, undefined);
    assert.equal(calls.length, 2);
});

test('a retry resumes an unfinished batch range without paying for completed questions again', async () => {
    const { snapshot, calls } = fixture({
        fetchImpl: (_, request, number) => {
            if (number === 1) return new Response(null, { status: 413 });
            if (number === 3) return new Response(null, { status: 502 });
            return responseFor(JSON.parse(request.body));
        },
    });
    const [failed] = await runMemoryComparison(snapshot, ['all']);
    assert.equal(failed.status, 'failed');
    assert.equal(failed.requests, 3);
    assert.equal(failed.inputTokens, undefined);
    const [retried] = await runMemoryComparison(snapshot, ['all']);
    assert.equal(retried.status, 'complete');
    assert.equal(retried.requests, 1);
    assert.equal(retried.selectedCount, 2);
    const requestKeys = calls.map(call => Object.keys(JSON.parse(call.body.custom_include_body).response_format.questions));
    assert.deepEqual(requestKeys, [['e1', 'e2'], ['e1'], ['e2'], ['e2']]);
});

test('stale capture and cancelled request do not progress to any further mode', async () => {
    const stale = fixture({ isCurrent: () => false });
    const [staleResult] = await runMemoryComparison(stale.snapshot, ['all']);
    assert.equal(staleResult.reason, 'stale-context');
    assert.equal(stale.calls.length, 0);
    const controller = new AbortController();
    const cancelled = fixture({
        fetchImpl: (_, request) => {
            controller.abort();
            return Promise.reject(request.signal.reason);
        },
    });
    const results = await runMemoryComparison(cancelled.snapshot, ['all', 'adaptive'], { signal: controller.signal });
    assert.deepEqual(results.map(result => result.status), ['cancelled', 'cancelled']);
    assert.equal(cancelled.calls.length, 1);
});

test('tokenizer failure retains provider decisions and lets the snapshot reuse them', async () => {
    const { snapshot, calls } = fixture({ countTokens: async () => { throw new Error('local tokenizer down'); } });
    const [result] = await runMemoryComparison(snapshot, ['all']);
    assert.equal(result.status, 'complete');
    assert.equal(result.budgetStatus, 'tokenizer-error');
    assert.equal(result.selectedCount, 2);
    assert.equal(result.withinBudgetCount, undefined);
    assert.ok(result.rows.every(row => row.originalTokens === null && row.withinBudget === null));
    const [adaptive] = await runMemoryComparison(snapshot, ['adaptive']);
    assert.equal(adaptive.reusedFrom, 'all');
    assert.equal(calls.length, 1);
});

test('snapshot source precedence and decorator parsing follow native entry discovery', () => {
    assert.deepEqual(getComparisonBookSources(['World'], ['World', 'Chat', 'Persona', 'Character'], 'Chat', 'Persona'),
        { globalLore: ['World'], characterLore: ['Character'], chatLore: ['Chat'], personaLore: ['Persona'] });
    assert.deepEqual(splitComparisonDecorators('@@unsupported\n@@@activate\nReal content'),
        { decorators: ['@@activate'], content: 'Real content' });
    assert.deepEqual(splitComparisonDecorators('@@unsupported\nReal content'),
        { decorators: [], content: 'Real content' });
    assert.equal(hasScopedCompanionLore({ nexusCharacterRoles: { avatar: { nexus: 'World' } } }, ['World'], [], false), true);
    assert.equal(hasScopedCompanionLore({ moduleSettings: { manualModeEnabled: true } }, [], [], true), true);
    assert.equal(hasScopedCompanionLore({ nexusCharacterRoles: { avatar: { nexus: 'Other' } } }, ['World'], [], false), false);
});

test('stale dialogue check compares the actual captured range without re-copying it', () => {
    const state = [{ name: 'A', mes: 'First' }, { name: 'A', mes: 'Second' }, { is_system: true, mes: 'Private' }];
    const snapshot = recentComparisonMessages(state, { recent: 1 });
    assert.equal(matchesComparisonMessages(state, snapshot, 1), true);
    state[0].mes = 'Changed past the window';
    assert.equal(matchesComparisonMessages(state, snapshot, 1), true);
    state[1].mes = 'Edited within the window';
    assert.equal(matchesComparisonMessages(state, snapshot, 1), false);
    assert.equal(matchesComparisonMessages(state, [], 1), false);
});

test('local token measurement uses separate original and budget inputs and skips remote tokenizers', async () => {
    const calls = [];
    const fetchImpl = async (url, req) => {
        calls.push([url, JSON.parse(req.body)]);
        return Response.json({ token_count: 15, count: 9 });
    };
    const count = createComparisonTokenCounter({ mainApi: 'openai', tokenizers: { getTokenizerModel: () => 'gpt-4o-mini' }, headers: {}, fetchImpl });
    assert.equal(await count('brass\n'), 15);
    assert.equal(await count('brass', undefined, true), 9);
    assert.deepEqual(calls, [
        ['/api/tokenizers/openai/count?model=gpt-4o-mini', [{ content: 'brass\n' }]],
        ['/api/tokenizers/openai/encode?model=gpt-4o-mini', { text: 'brass' }],
    ]);
    const remote = createComparisonTokenCounter({
        mainApi: 'kobold', configured: 10, tokenizers: { tokenizers: { API_KOBOLD: 10, NONE: 0 } }, fetchImpl,
    });
    assert.equal(remote, null);
});

test('availability exposes blocked native routes before a comparison request', () => {
    const full = fixture();
    const availability = getMemoryComparisonAvailability(full.snapshot);
    assert.equal(availability.basic.reason, 'native-isolation-unavailable');
    assert.equal(availability.filtered.reason, 'native-isolation-unavailable');
    assert.equal(availability.all.reason, undefined);
    assert.equal(availability.adaptive.resolvedMode, 'all');
    assert.equal(full.calls.length, 0);
    const filtered = fixture({ threshold: 1, vectorAvailable: true });
    assert.equal(getMemoryComparisonAvailability(filtered.snapshot).adaptive.reason, 'native-isolation-unavailable');
    assert.equal(filtered.calls.length, 0);
});
