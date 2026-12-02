import {
    estimateAdaptiveJevPlan, fitJevRecall, isJevCandidate, jevEntryKey, planJevRequests,
    prepareJevRecall, rankJevDecisions, requestJevRecall, routeAdaptiveJevEstimate, splitJevBatch,
} from './jevRecall.mjs';
import { createUsageTracker } from './jevMetrics.mjs';

const captures = new WeakMap();

const isComparisonMessage = message => !message?.is_system && typeof message?.mes === 'string' && message.mes.trim();

export function recentComparisonMessages(chat, options) {
    const messages = [];
    for (let i = chat.length - 1; i >= 0 && messages.length < options.recent; i--) {
        const message = chat[i];
        if (isComparisonMessage(message)) {
            messages.push(Object.freeze({ name: String(message.name ?? ''), mes: message.mes }));
        }
    }
    return Object.freeze(messages.reverse());
}

export function matchesComparisonMessages(chat, snapshot, limit) {
    let matched = 0;
    for (let i = chat.length - 1; i >= 0 && matched < limit; i--) {
        const message = chat[i];
        if (!isComparisonMessage(message)) continue;
        const expected = snapshot[snapshot.length - matched - 1];
        if (expected?.mes !== message.mes || expected.name !== String(message.name ?? '')) return false;
        matched++;
    }
    return matched === snapshot.length;
}

// The snapshot is owned by the open comparison dialog. Its private entries,
// request parameters, and completed decisions disappear when the dialog closes.
export function createMemoryComparisonSnapshot(display, conditions) {
    const snapshot = Object.freeze(display);
    captures.set(snapshot, { ...conditions, allPlan: null, running: false });
    return snapshot;
}

// Mirrors the supported host's leading World Info decorator syntax. It is
// needed for Jev eligibility because the host parser is private to the scanner.
export function splitComparisonDecorators(content) {
    if (!content.startsWith('@@')) return { decorators: [], content };
    const lines = content.split('\n');
    const decorators = [];
    let fallback = false;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line.startsWith('@@')) return { decorators, content: lines.slice(i).join('\n') };
        const alternative = line.startsWith('@@@');
        if (alternative && !fallback) continue;
        const decorator = alternative ? line.slice(1) : line;
        if (decorator.startsWith('@@activate') || decorator.startsWith('@@dont_activate')) {
            decorators.push(decorator);
            fallback = false;
        } else {
            fallback = true;
        }
    }
    return { decorators, content };
}

export function getComparisonBookSources(globalBooks, characterBooks, chat, persona) {
    const global = new Set(globalBooks);
    return {
        globalLore: [...global],
        characterLore: [...new Set(characterBooks)].filter(book => book !== chat && book !== persona && !global.has(book)),
        chatLore: chat && !global.has(chat) ? [chat] : [],
        personaLore: persona && persona !== chat && !global.has(persona) ? [persona] : [],
    };
}

export async function readComparisonBook(name, headers, signal, fetchImpl = fetch) {
    const timeout = AbortSignal.timeout(15000);
    try {
        const response = await fetchImpl('/api/worldinfo/get', {
            method: 'POST', headers, body: JSON.stringify({ name }), cache: 'no-cache',
            signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        });
        if (!response.ok) throw new Error();
        const book = await response.json();
        if (!book?.entries || typeof book.entries !== 'object') throw new Error();
        return book;
    } catch {
        signal?.throwIfAborted();
        throw new Error('lorebook-read-error');
    }
}

// Memory Books can change the live lore set for a story or group. Its event
// listener is generation-scoped and cannot be invoked as a detached adapter.
export function hasScopedCompanionLore(settings, books, entries, group, narratorEnabled) {
    if (!settings) return false;
    const module = settings.moduleSettings;
    if ((group || narratorEnabled) && module?.manualModeEnabled === true) return true;
    if (entries.some(entry => entry.STMB_slothSideNote || entry.STMB_slothNpcRecord)) return true;
    const active = new Set(books);
    return [
        ...Object.values(settings.nexusCharacterRoles ?? {}).flatMap(roles => [roles?.nexus, roles?.memory]),
        ...Object.values(settings.nexusChatRoleOverrides ?? {}).flatMap(roles => [roles?.nexus, roles?.memory]),
        ...Object.values(settings.nexusChatScopedWorlds ?? {}).filter(Array.isArray).flat(),
        ...Object.values(module?.slothSideChatBooks ?? {}),
    ].some(name => active.has(name));
}

const localTokenizers = {
    GPT2: 'gpt2', OPENAI: 'openai', LLAMA: 'llama', NERD: 'nerdstash', NERD2: 'nerdstash_v2',
    MISTRAL: 'mistral', YI: 'yi', CLAUDE: 'claude', LLAMA3: 'llama3', GEMMA: 'gemma',
    JAMBA: 'jamba', QWEN2: 'qwen2', COMMAND_R: 'command-r', NEMO: 'nemo', DEEPSEEK: 'deepseek', COMMAND_A: 'command-a',
};

// Use the host's local tokenizers without invoking its chat cache or a remote
// tokenizer. The budget calls match getTokenCountAsync's input and padding.
export function createComparisonTokenCounter({ mainApi, configured, tokenizers: host, headers, fetchImpl = fetch }) {
    const kinds = host.tokenizers;
    if (mainApi === 'openai') {
        const model = host.getTokenizerModel?.();
        if (!model) return null;
        return async (text, signal, original) => {
            const action = original ? 'encode' : 'count';
            const data = await countLocally('/api/tokenizers/openai/' + action + '?model=' + encodeURIComponent(model),
                original ? { text } : [{ content: text }], headers, signal, fetchImpl);
            return checkedTokenCount(original ? data.count : data.token_count, text);
        };
    }
    if (!kinds) return null;
    let type = Number(configured);
    if (type === kinds.BEST_MATCH) type = host.getTokenizerBestMatch?.(mainApi);
    if (type === kinds.NONE && typeof host.guesstimate === 'function') return async text => host.guesstimate(text);
    if (!Number.isSafeInteger(type)) return null;
    const supported = Object.keys(localTokenizers).find(key => kinds[key] === type);
    if (!supported) return null;
    return async (text, signal) => {
        const data = await countLocally('/api/tokenizers/' + localTokenizers[supported] + '/encode', { text }, headers, signal, fetchImpl);
        return checkedTokenCount(data.count, text);
    };
}

async function countLocally(url, body, headers, signal, fetchImpl) {
    const timeout = AbortSignal.timeout(15000);
    const response = await fetchImpl(url, {
        method: 'POST', headers, body: JSON.stringify(body), signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!response.ok) throw new Error('tokenizer-error');
    return response.json();
}

function checkedTokenCount(value, text) {
    if (!Number.isSafeInteger(value) || value < 0 || (value === 0 && text.trim())) throw new Error('tokenizer-error');
    return value;
}

function ensureCurrent(snapshot, signal) {
    signal?.throwIfAborted();
    if (!snapshot.isCurrent()) throw new Error('stale-context');
}

function unavailable(mode, reason, extra = {}) {
    return { mode, status: 'unavailable', reason, rows: [], ...extra };
}

// Availability is calculated only for an opened comparison snapshot.
export function getMemoryComparisonAvailability(snapshot) {
    const conditions = captures.get(snapshot);
    if (!conditions) throw new Error('invalid-comparison-snapshot');
    const { entries, worlds, options } = conditions;
    const hasCandidates = entries.some(entry => isJevCandidate(entry, worlds));
    const commonReason = conditions.blockedReason
        || (hasCandidates && !snapshot.messages.length ? 'no-recent-dialogue' : undefined)
        || (hasCandidates && !conditions.connection ? 'no-subscription-profile' : undefined);
    const route = commonReason ? null : routeAdaptiveJevEstimate(
        estimateAdaptiveJevPlan(entries, worlds, snapshot.messages, options),
        { threshold: options.adaptiveThreshold, vectorAvailable: conditions.vectorAvailable },
    );
    return {
        basic: { reason: 'native-isolation-unavailable' },
        all: { reason: commonReason, resolvedMode: 'all' },
        filtered: { reason: 'native-isolation-unavailable' },
        adaptive: { reason: commonReason || (route?.mode === 'filtered' ? 'native-isolation-unavailable' : undefined), resolvedMode: route?.mode },
    };
}

function fullRequestPlan(conditions, snapshot) {
    if (conditions.allPlan) return conditions.allPlan;
    const { entries, worlds, options } = conditions;
    const prepared = prepareJevRecall(entries, worlds, snapshot.messages, { ...options, mode: 'all' });
    const queue = prepared ? planJevRequests(prepared) : [];
    return conditions.allPlan = { candidates: prepared?.candidates, queue, decisions: [], ranked: null, firstCompletedMode: null };
}

async function runFullPlan(mode, conditions, snapshot, signal, onProgress, measurement) {
    const plan = fullRequestPlan(conditions, snapshot);
    while (plan.queue.length) {
        ensureCurrent(snapshot, signal);
        const batch = plan.queue[0];
        measurement.requests++;
        onProgress({ mode, phase: 'request', requests: measurement.requests });
        try {
            const timeout = AbortSignal.timeout(60000);
            const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
            const result = await requestJevRecall(batch, conditions.connection, conditions.headers, requestSignal, conditions.fetchImpl);
            ensureCurrent(snapshot, signal);
            plan.decisions.push(...result.decisions);
            plan.queue.shift();
            measurement.usage.add(result);
        } catch (error) {
            ensureCurrent(snapshot, signal);
            if (error?.name !== 'JevInputLimitError') throw error;
            if (batch.baseBatch) {
                plan.queue[0] = batch.baseBatch;
                continue;
            }
            const smaller = splitJevBatch(batch);
            if (!smaller.length) throw error;
            plan.queue.splice(0, 1, ...smaller);
        }
    }
    if (plan.ranked === null) {
        plan.ranked = plan.candidates ? rankJevDecisions({ candidates: plan.candidates }, plan.decisions) : [];
        plan.candidates = null;
        plan.decisions = null;
        plan.firstCompletedMode = mode;
    }
    return plan;
}

async function makeRows(ranked, conditions, snapshot, signal, onProgress, mode) {
    const { entries, worlds, originals, countTokens, options, bookBudgets, bookPriorities, activationContext } = conditions;
    const diagnostics = new Map();
    const budgetCounts = new Map();
    const originalCounts = new Map();
    const count = (text, original = false) => {
        signal?.throwIfAborted();
        const counts = original ? originalCounts : budgetCounts;
        if (!counts.has(text)) {
            const result = Promise.resolve().then(() => countTokens(text, signal, original));
            counts.set(text, result);
            result.catch(() => { if (counts.get(text) === result) counts.delete(text); });
        }
        return counts.get(text);
    };
    const rows = ranked.map(key => {
        const { world, uid, title, content } = originals.get(key);
        return { key, world, uid, title, content, originalTokens: null, withinBudget: null };
    });
    if (!rows.length) return { rows, withinBudgetCount: 0 };
    if (!countTokens) return { rows, budgetStatus: 'tokenizer-unavailable' };
    onProgress({ mode, phase: 'budget' });
    let accepted;
    let budgetStatus;
    try {
        accepted = await fitJevRecall(entries, worlds, ranked, {
            budget: snapshot.jevBudget, worldInfoBudget: snapshot.worldInfoBudget || Infinity,
            bookBudgets, bookPriorities, countTokens: count, diagnostics, activationContext,
            deferExactCopies: !options.prompt,
        });
    } catch {
        ensureCurrent(snapshot, signal);
        budgetStatus = 'tokenizer-error';
    }
    ensureCurrent(snapshot, signal);
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(3, rows.length) }, async () => {
        while (next < rows.length) {
            const row = rows[next++];
            if (accepted) {
                row.withinBudget = accepted.has(row.key);
                row.budgetReason = diagnostics.get(row.key);
            }
            try { row.originalTokens = await count(row.content, true); }
            catch {
                signal?.throwIfAborted();
                budgetStatus = 'tokenizer-error';
            }
        }
    }));
    ensureCurrent(snapshot, signal);
    return { rows, withinBudgetCount: accepted?.size, budgetStatus };
}

export async function runMemoryComparison(snapshot, modes, { signal, onProgress = () => {} } = {}) {
    const conditions = captures.get(snapshot);
    if (!conditions) throw new Error('invalid-comparison-snapshot');
    if (conditions.running) throw new Error('comparison-in-progress');
    conditions.running = true;
    try {
        return await compareModes(snapshot, conditions, modes, signal, onProgress);
    } finally {
        conditions.running = false;
    }
}

async function compareModes(snapshot, conditions, modes, signal, onProgress) {
    const results = [];
    let sharedOutcome;
    for (const mode of new Set(modes)) {
        const started = performance.now();
        const measurement = { requests: 0, usage: createUsageTracker() };
        const stats = () => {
            const usage = measurement.usage.summary();
            return {
                elapsedMs: Math.round(performance.now() - started),
                requests: measurement.requests,
                inputTokens: usage.usageReportedBatches === measurement.requests && measurement.requests > 0 ? usage.actualInputTokens : undefined,
                outputTokens: usage.outputUsageBatches === measurement.requests && measurement.requests > 0 ? usage.actualOutputTokens : undefined,
            };
        };
        let resolution = {};
        try {
            ensureCurrent(snapshot, signal);
            if (mode === 'basic' || mode === 'filtered' || !['all', 'adaptive'].includes(mode)) {
                results.push(unavailable(mode, 'native-isolation-unavailable'));
                continue;
            }
            if (conditions.blockedReason) {
                results.push(unavailable(mode, conditions.blockedReason));
                continue;
            }
            const { entries, worlds, options } = conditions;
            if (mode === 'adaptive') {
                onProgress({ mode, phase: 'planning', requests: 0 });
                const estimate = estimateAdaptiveJevPlan(entries, worlds, snapshot.messages, options);
                const route = routeAdaptiveJevEstimate(estimate, {
                    threshold: options.adaptiveThreshold, vectorAvailable: conditions.vectorAvailable,
                });
                resolution = { resolvedMode: route.mode, adaptiveReason: route.reason, estimatedTokens: route.estimatedTokens };
                if (route.mode === 'filtered') {
                    results.push(unavailable(mode, 'native-isolation-unavailable', resolution));
                    continue;
                }
            } else {
                resolution = { resolvedMode: 'all' };
            }
            if (sharedOutcome) {
                results.push({ ...sharedOutcome, ...resolution, ...stats(), mode, reusedFrom: sharedOutcome.mode });
                continue;
            }
            if (!snapshot.messages.length && entries.some(entry => isJevCandidate(entry, worlds))) {
                results.push(unavailable(mode, 'no-recent-dialogue', resolution));
                continue;
            }
            if (entries.some(entry => isJevCandidate(entry, worlds)) && !conditions.connection) {
                results.push(unavailable(mode, 'no-subscription-profile', resolution));
                continue;
            }
            const plan = await runFullPlan(mode, conditions, snapshot, signal, onProgress, measurement);
            const ranked = plan.ranked;
            const budget = await makeRows(ranked, conditions, snapshot, signal,
                progress => onProgress({ ...progress, requests: measurement.requests }), mode);
            sharedOutcome = {
                mode, status: 'complete', ...resolution, ...stats(), ...budget, selectedCount: ranked.length,
                ...(plan.firstCompletedMode !== mode ? { reusedFrom: plan.firstCompletedMode } : {}),
                worldInfoBudget: snapshot.worldInfoBudget, jevBudget: snapshot.jevBudget,
            };
            results.push(sharedOutcome);
        } catch (error) {
            const status = signal?.aborted ? 'cancelled' : 'failed';
            const reason = signal?.aborted ? undefined : error?.message === 'stale-context' ? 'stale-context' : 'provider-error';
            const outcome = { mode, status, reason, rows: [], ...resolution, ...stats() };
            if (status === 'failed' && reason === 'provider-error' && resolution.resolvedMode === 'all') sharedOutcome = outcome;
            results.push(outcome);
        }
    }
    return results;
}
