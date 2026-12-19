import { slothDebug, mountSlothDebugPanel, copySlothDebugText } from './slothDebug.mjs';
import { withSlothLorebookWriteLane } from './slothWriteLane.js';
import { selectedNativeWorld, rebindNativeWorldAfterWrite } from './native-editor-sync.js';
import { event_types, eventSource } from '../../../events.js';
import { getTokenCountAsync } from '../../../tokenizers.js';
import { selected_group } from '../../../group-chats.js';
import { oai_settings } from '../../../openai.js';
import * as stloTokenizers from '../../../tokenizers.js';
import { getStringHash, getCharaFilename } from '../../../utils.js';
import { extension_settings, getContext } from '../../../extensions.js';
import { characters, this_chid, main_api, getCurrentChatId, getMaxContextSize, getRequestHeaders, saveSettingsDebounced, stopGeneration, getCharacterCardFields } from '../../../../script.js';
import { loadWorldInfo, worldInfoCache, world_info, world_info_character_strategy, world_info_insertion_strategy, world_info_budget, world_info_budget_cap, world_names, selected_world_info, METADATA_KEY, getSortedEntries, checkWorldInfo, world_info_include_names, showWorldEditor } from '../../../world-info.js';
import * as stloWorldInfo from '../../../world-info.js';
import { power_user } from '../../../power-user.js';
import { user_avatar } from '../../../personas.js';
import { NOTE_MODULE_NAME } from '../../../authors-note.js';
import { POPUP_TYPE, Popup } from '../../../popup.js';
import { addLocaleData, getCurrentLocale, translate, t, applyLocale } from '../../../i18n.js';
import { readSecretState } from '../../../secrets.js';
import { SlashCommand } from '../../../slash-commands/SlashCommand.js';
import { SlashCommandParser } from '../../../slash-commands/SlashCommandParser.js';
import { ARGUMENT_TYPE, SlashCommandArgument } from '../../../slash-commands/SlashCommandArgument.js';
import { makeRecommendedPlan, sameRecommendedPlan, readSlothBudgetRoles } from './stloRecommendedSettings.mjs';
import { applyJevRecall, fitJevRecall, getJevProfileConnection, getStoredTypeSafeJevConnection, saveJevDirectKey, jevEntryKey, normalizeJevBudget, prepareJevRecall, requestJevRecall, getJevWorlds, normalizeJevOptions, planJevRequests, planJevRequestsForConnection, splitJevBatch, rankJevDecisions, JEV_PRESETS, isJevCandidate, selectAdaptiveJevMode, DEFAULT_JEV_ADAPTIVE_THRESHOLD, createAdaptiveCueCache, coverAdaptiveJevCandidates, applyJevExcerpts, createAdaptivePlanCache, estimateAdaptiveJevPlan, routeAdaptiveJevEstimate, withJevBookReadingModes, createJevDecisionCache, buildJevDecisionKey } from './jevRecall.mjs';

import { createJevPromptLibrary, mountJevPromptLibrary } from './jevPromptLibrary.mjs';
import { markStloPopup, priorityGlyph } from './stloPopupLayout.mjs';
import { createManagerBookIndex, installManagerBookReorder } from './stloManagerBookIndex.mjs';
import { METRICS_VERSION, createUsageTracker, createTokenLedger, summarizeBookBudgets, summarizeFunnel, summarizeScanTrims, summarizeBudgetExclusions, summarizeInjection, historyRow } from './jevMetrics.mjs';

function slothToastTitle() {
    return '🦥 ' + translate('Lorebook Budget Management', 'stlo.menu.budget');
}

const EXTENSION_NAME = 'stlo';
const SELECTORS = {
    WORLD_EDITOR_SELECT: '#world_editor_select',
    LOREBOOK_PRIORITY_SELECT: 'lorebook_priority_select',
    LOREBOOK_RANDOM_TRIM: 'lorebook_random_trim',
    LOREBOOK_VECTOR_THRESHOLD: 'lorebook_vector_threshold'
};

// Default settings for lorebooks
const DEFAULT_LOREBOOK_SETTINGS = {
    priority: null,     // null = default priority (3)
    budget: null,       // value semantics depend on budgetMode
    budgetMode: 'default', // 'default' | 'percentage_context' | 'percentage_budget' | 'fixed' | 'ignore_budget'
    orderAdjustment: 0, // Order adjustment value (-10000 to +10000, default 0)
    orderAdjustmentGroupOnly: false, // Only apply order adjustment in group chats
    characterOverrides: {},  // Character-specific priority overrides for group chats
    onlyWhenSpeaking: false,  // Only activate in group chats when assigned characters are speaking
    randomTrim: false,
    alwaysOnPolicy: 'inherit', // legacy inherited default; 'normal' | 'protect' | 'guarantee' | 'exempt'
    vectorThreshold: null,
    vectorThresholdEnabled: false, // opt-in: old saved thresholds must not silently reactivate paid calls
    jevRecall: false,
    jevExclude: false
};

// Keep the legacy default for books without an explicit per-book policy.
// The manager no longer edits the global flag. An explicit normal policy
// overrides it without rewriting any other lorebook or extension settings.
function getProtectAlwaysOn() {
    return extension_settings[EXTENSION_NAME]?.protectAlwaysOn === true;
}

// Cleanup tracking
let eventListeners = [];
let jevGeneration = null;
let nativeVectorPass = null;
let guardedVectorInterceptor = null;
let lastJevReport = null;
let metricsCurrent=null;
let metricsSerial=0;
let metricsHistory=[];
const adaptiveCueCache = createAdaptiveCueCache();
const adaptivePlanCache = createAdaptivePlanCache();
const jevDecisionCache = createJevDecisionCache();
let adaptivePlanScope = null;
let adaptiveCueScope = null;

function getCachedLorebook(world) {
    // Read cached metadata without cloning the entries in StructuredCloneMap.get().
    return worldInfoCache instanceof Map ? Map.prototype.get.call(worldInfoCache, world) : worldInfoCache.get(world);
}

function getJevCharacterAvatar(context = getContext()) {
    return context.groupId == null ? characters?.[this_chid]?.avatar : undefined;
}

function getCharacterJevRecall(avatar) {
    const byCharacter = extension_settings[EXTENSION_NAME]?.jevByCharacter;
    return avatar ? !!(byCharacter && Object.hasOwn(byCharacter, avatar) && byCharacter[avatar] === true) : undefined;
}

function setCharacterJevRecall(settings, avatar, choice) {
    if (!avatar || !['on', 'off'].includes(choice)) return;
    settings.jevByCharacter = { ...(settings.jevByCharacter ?? {}), [avatar]: choice === 'on' };
}

async function hasActiveJevLorebook(context) {
    const worlds = new Set([
        ...selected_world_info,
        ...(getCurrentCharacterLinkedLorebooks() ?? []),
        context.chatMetadata?.[METADATA_KEY],
        power_user.persona_description_lorebook,
    ]);
    const uncached = [];
    for (const world of worlds) {
        if (!world) continue;
        if (worldInfoCache.has(world)) {
            const book = getCachedLorebook(world)?.[EXTENSION_NAME];
            if (book?.jevRecall === true && book.jevExclude !== true) return true;
        } else if (world_names.includes(world)) {
            uncached.push(world);
        }
    }
    // On a cold cache, reuse the normal World Info loader so the scan can read
    // those same cached books without a second set of requests.
    const books = await Promise.allSettled(uncached.map(world => loadWorldInfo(world)));
    return books.some(book => book.status === 'fulfilled' && book.value?.[EXTENSION_NAME]?.jevRecall === true && book.value[EXTENSION_NAME].jevExclude !== true);
}

function hasEnabledVectorRecall() {
    if (extension_settings.disabledExtensions?.includes('vectors')) return false;
    const vectors = extension_settings.vectors;
    return Boolean(vectors?.enabled_world_info || vectors?.enabled_chats || vectors?.enabled_files);
}

function isCurrentJev(run) {
    return Boolean(run && run === jevGeneration && !run.controller.signal.aborted && run.chatId === getCurrentChatId() && (!run.metrics || run.metrics.scope===metricsScope()));
}

function getJevOptions() {
    return normalizeJevOptions(extension_settings[EXTENSION_NAME]?.jevOptions ?? {});
}

// A bounded, ephemeral report; never retain prompts, credentials or lore text.
function updateJevReport(run, changes = {}) {
    if (!isCurrentJev(run)) return;
    const previousPhase = run.report?.phase;
    run.report = { ...run.report, ...changes, elapsedMs: Math.round(performance.now() - run.startedAt) };
    lastJevReport = { chatId: run.chatId, ...run.report };
    if (previousPhase !== run.report.phase || (changes.phase === 'done' && Number.isFinite(changes.injected))) {
        const report = run.report;
        typeof slothDebug !== "undefined" && slothDebug.record('jev.' + (report.phase || 'progress'), {
            mode: report.mode, phase: report.phase, preset: run.options?.preset,
            eligibleEntries: report.eligibleEntries, selected: report.selected,
            accepted: report.accepted, injected: report.injected, assessed: report.assessed,
            unassessed: report.unassessed, requestMs: report.requestMs, elapsedMs: report.elapsedMs,
            actualInputTokens: report.actualInputTokens, actualOutputTokens: report.actualOutputTokens,
            budget: report.budget, plannedBatches: report.plannedBatches,
            partialSelected: report.partialSelected, reason: report.adaptiveReason,
        });
    }
    try {
        if (previousPhase !== run.report.phase) syncJevTopBar();
    } catch (error) { stloDebug('Jev report UI:', error); }
}
function currentJevReport() {
    if(!lastJevReport||lastJevReport.chatId!==getCurrentChatId())return null;
    if(lastJevReport.metricsScope!==undefined&&lastJevReport.metricsScope!==metricsScope())return null;
    return lastJevReport;
}
// Only share a known, stable host tokenizer identity. Remote/dynamic or
// unavailable tokenizer identities fail closed (ordinary STLO still works).
function metricsTokenizer(owner=metricsCurrent){
    try{
        if(typeof main_api!=='string'||typeof stloTokenizers==='undefined')return null;
        if(main_api==='openai'){
            const model=stloTokenizers.getTokenizerModel?.();
            if(typeof model!=='string'||!model)return null;
            // Read live ST bindings even across awaits. Only the encoded descriptor is reusable.
            const source=(typeof oai_settings==='undefined'?getContext()?.chatCompletionSettings:oai_settings)?.chat_completion_source??null;
            const configured=power_user.tokenizer??null;
            const initial=owner?.tokenizerParts;
            if(initial&&initial.source===source&&initial.model===model&&initial.configured===configured)return owner.tokenizer;
            if(owner&&!Object.hasOwn(owner,'tokenizer'))owner.tokenizerParts={source,model,configured};
            return 'st-1:openai:'+JSON.stringify([source,model,configured]);
        }
        const configured=Number(power_user.tokenizer);
        const resolved=configured===stloTokenizers.tokenizers?.BEST_MATCH?stloTokenizers.getTokenizerBestMatch?.(main_api):configured;
        return Number.isSafeInteger(resolved)&&resolved>0&&![6,9,10,99].includes(resolved)?'st-1:'+main_api+':'+resolved:null;
    }catch{return null;}
}
function metricsScope(owner=metricsCurrent){
    const chat=getCurrentChatId();
    const group=(typeof selected_group==='undefined'?getContext().groupId:selected_group)??null;
    const avatar=group===null?characters?.[this_chid]?.avatar:undefined;
    const speaker=EXTENSION_STATE.currentSpeakingCharacter??null;
    const initial=owner?.scopeParts;
    if(initial&&initial.chat===chat&&initial.group===group&&initial.avatar===avatar&&initial.speaker===speaker)return owner.scope;
    if(owner&&!Object.hasOwn(owner,'scope'))owner.scopeParts={chat,group,avatar,speaker};
    return JSON.stringify([chat,avatar,group,speaker]);
}
function currentMetrics(){
    try{return metricsCurrent&&metricsCurrent.scope===metricsScope()?metricsCurrent:null;}catch{return null;}
}
function canShareMetrics(m,tokenizer=metricsTokenizer()){
    if(!m||m.sharingInvalidated)return false;
    if(m.tokenizer!==tokenizer){
        // Once an incompatible tokenizer was observed, an old opaque handle
        // must not revive when the user later returns to that tokenizer.
        m.sharingInvalidated=true;
        m.ledger.clear();m.companionPending.clear();
        return false;
    }
    return Boolean(tokenizer);
}
function beginMetrics(run){
    // One latest generation ledger; history stores numeric snapshots only.
    metricsCurrent?.ledger.clear();
    const initial={};
    const scope=metricsScope(initial);
    const tokenizer=metricsTokenizer(initial);
    if(metricsHistory.length&&metricsHistory[0].scope!==scope)metricsHistory=[];
    const id=++metricsSerial;
    const metrics={...initial,id,scope,handle:Object.freeze({id}),tokenizer,ledger:createTokenLedger(),
        usage:createUsageTracker(),limits:new Map(),trims:new Map(),preAdmission:new Map(),selected:new Map(),accepted:new Set(),
        activated:null,pending:null,localCounts:new WeakMap(),companionPending:new Map(),recallEnabled:false,active:false};
    metricsCurrent=metrics;
    run.metrics=metrics;
    run.report={...run.report,metricsId:id,metricsTime:Date.now(),metricsScope:scope};
}
function archiveMetrics(run){
    if(!run?.metrics?.active||run.report.metricsId!==run.metrics.id)return;
    const row={...historyRow(run.report),scope:run.metrics.scope};
    metricsHistory=[row,...metricsHistory.filter(item=>item.id!==row.id&&item.scope===row.scope)].slice(0,8);
}
function observeBudgetCount(m,entry,text,count,tokenizer){
    if(!m||currentMetrics()!==m||metricsTokenizer()!==tokenizer)return;
    if(Number.isSafeInteger(count)&&count>=0&&!(count===0&&text.trim()))
        m.localCounts.set(entry,{text,count,tokenizer,world:entry.world,uid:entry.uid});
}
async function countWithLoreInsight(text,padding){
    const companion=globalThis.STWII?.loreTokenCountV1;
    const m=currentMetrics();
    const tokenizer=metricsTokenizer();
    const valid=()=>currentMetrics()===m&&metricsTokenizer()===tokenizer;
    // The companion shares the exact unpadded OpenAI input. Multiple entry
    // keys can have identical text; do not bypass the pending shared count.
    if(padding===undefined&&typeof main_api==='string'&&main_api==='openai'&&m&&tokenizer&&m.tokenizer===tokenizer&&
        companion?.apiVersion===1&&typeof companion.count==='function'){
        const previous=m.companionPending.get(text);
        if(previous)return previous;
        const pending=Promise.resolve().then(async()=>{
            if(!valid())return null;
            try{
                const value=await companion.count(text);
                if(!valid())return null;
                if(Number.isSafeInteger(value)&&value>=0&&!(value===0&&text.trim()))return value;
            }catch{/* Optional viewer must not change admission policy. */}
            if(!valid())return null;
            return getTokenCountAsync(text);
        });
        m.companionPending.set(text,pending);
        try{return await pending;}
        finally{if(m.companionPending.get(text)===pending)m.companionPending.delete(text);}
    }
    return padding===undefined?getTokenCountAsync(text):getTokenCountAsync(text,padding);
}
async function countBudgetEntry(entry, owner=jevGeneration){
    const m=currentMetrics();
    const content=typeof entry?.content==='string'?entry.content:'';
    if(!m||owner?.metrics!==m||!isCurrentJev(owner)||!entry||typeof entry!=='object')return getEntryTokenCountCached(entry);
    const text=content+'\n';
    const tokenizer=metricsTokenizer();
    let count;
    if(canShareMetrics(m,tokenizer)){
        // Reuse only an exact generation-local count. Budget admission still runs per ceiling.
        const known=m.localCounts.get(entry);
        if(known?.text===text&&known.tokenizer===tokenizer&&known.world===entry.world&&known.uid===entry.uid)return known.count;
        count=await m.ledger.measure({target:jevEntryKey(entry),text,tokenizer},()=>isCurrentJev(owner)?countWithLoreInsight(text):null,
            ()=>isCurrentJev(owner)&&currentMetrics()===m&&metricsTokenizer()===tokenizer);
        // An expired report handle must not turn a legitimate measurement
        // for an older independent scan into a false zero-token failure.
        if(count==null&&!isCurrentJev(owner))return getEntryTokenCountCached(entry);
        count=count??0;
    }else{
        // Unknown tokenizer cannot safely share across cloned entries. If
        // identity changed mid-run, do not use the old object count cache.
        count=m.sharingInvalidated?await getTokenCountAsync(text).catch(()=>0):await getEntryTokenCountCached(entry);
    }
    observeBudgetCount(m,entry,text,count,tokenizer);
    return count;
}
function knownBudgetCount(m,entry,tokenizer,canShare){
    const text=String(entry.content??'')+'\n';
    const local=m.localCounts.get(entry);
    if(local?.text===text&&local.tokenizer===tokenizer)return local.count;
    if(canShare)return m.ledger.lookup({target:jevEntryKey(entry),text,tokenizer});
    return null;
}
function publishScanMetrics(run, entries, observed){
    try{
        const m=run?.metrics;
        if(!m?.active||!isCurrentJev(run))return;
        const keys=new Set();
        const identities=observed?new Map():null;
        for(const entry of entries){
            const key=jevEntryKey(entry);
            keys.add(key);
            if(identities&&typeof entry.world==='string'&&entry.uid!=null&&!identities.has(key))identities.set(key,entry);
        }
        if(observed)m.activated=keys;
        else if(m.activated!==null)return;
        const pending=m.pending;
        const matches=!!pending&&keys.size===pending.keys.size&&[...keys].every(key=>pending.keys.has(key));
        const funnel=run.enabled?summarizeFunnel(run.report,m.trims,observed?keys:null,m.accepted):{};
        const allTrims=summarizeScanTrims(m.trims,keys);
        const exclusions=summarizeBudgetExclusions(m.preAdmission,m.trims,keys);
        const observedTotals={totalActivated:observed?keys.size:null,totalScanDropped:observed?allTrims.total:null,
            totalBudgetExcluded:observed?exclusions.total:null};
        if(identities)observedTotals.memories=Array.from(identities,([key,entry])=>({world:entry.world,uid:entry.uid,title:entry.comment||null,
            tokens:matches?pending.counts?.get(key)??null:null,constant:entry.constant===true}));
        // A real activation event with different keys must not inherit an
        // unrelated scan's budget total. Retain the observed funnel only.
        if(!matches){
            if(observed)updateJevReport(run,{phase:'done',...(run.enabled?{}:{mode:'budget-only'}),...funnel,...observedTotals,activationObserved:true,bookBudgetObserved:false,
                bookBudgets:undefined,finalRecallBudgetTokens:null,finalRecallBudgetKnown:undefined,finalRecallBudgetUnknown:undefined,
                sharedJevBudget:undefined,sharedJevUsed:undefined,sharedJevRemaining:undefined,
                ...(run.enabled?{injected:funnel.activated}:{})});
            return;
        }
        const rows=pending.rows;
        const recalledUnknown=rows.reduce((n,row)=>n+row.recalledBudgetUnknown,0);
        const known=rows.reduce((n,row)=>n+row.recalledBudgetKnown,0);
        const jevKnown=rows.reduce((n,row)=>n+row.jevUsedKnown,0);
        const jevUnknown=rows.reduce((n,row)=>n+row.jevUnknown,0);
        const jevCap=run.selection?.budget;
        updateJevReport(run,{phase:'done',...(run.enabled?{}:{mode:'budget-only'}),
            ...funnel,...observedTotals,activationObserved:observed,bookBudgetObserved:observed,bookBudgets:rows,
            finalRecallBudgetKnown:run.enabled&&observed?known:undefined,finalRecallBudgetUnknown:run.enabled&&observed?recalledUnknown:undefined,
            finalRecallBudgetTokens:run.enabled&&observed&&!recalledUnknown?known:null,
            sharedJevBudget:jevCap,sharedJevUsed:observed&&jevCap!==undefined&&!jevUnknown?jevKnown:null,
            sharedJevRemaining:observed&&jevCap!==undefined&&!jevUnknown?Math.max(0,jevCap-jevKnown):null,
            ...(run.enabled&&observed?{injected:funnel.activated}:{})});
    }catch(error){stloDebug('Optional scan report:',error);}
}
function stageScanMetrics(run,entries,originallyIgnored){
    try{
        const m=run?.metrics;
        if(!m||!isCurrentJev(run)||m.activated!==null)return;
        m.active=true;
        const list=[...entries];
        const tokenizer=metricsTokenizer();
        const canShare=canShareMetrics(m,tokenizer);
        const counts=new Map();
        const rows=summarizeBookBudgets(list,m.limits,entry=>{
            const count=knownBudgetCount(m,entry,tokenizer,canShare);
            if(Number.isFinite(count)&&!(count===0&&String(entry.content??'').trim()))counts.set(jevEntryKey(entry),count);
            return count;
        },jevEntryKey,originallyIgnored,
            m.accepted,run.selection?.worlds??new Set(),m.trims,m.preAdmission);
        m.pending={rows,counts,keys:new Set(list.map(jevEntryKey))};
        publishScanMetrics(run,list,false);
    }catch(error){stloDebug('Optional scan measurement:',error);}
}
// Optional contract, consumed by STWII only on its existing generation and
// measurement paths. Never ask it to measure and never scan its DOM or data.
// The handle remains valid for the last completed generation, until a new
// generation, chat/group switch or incompatible tokenizer invalidates it.
function installMemoryMetricsBridge(){
    globalThis.STLOMemoryMetrics=Object.freeze({
        version:METRICS_VERSION,
        context(){
            const m=currentMetrics();const tokenizer=metricsTokenizer();
            return m?.active&&canShareMetrics(m,tokenizer)?{generation:m.handle,tokenizer}:null;
        },
        lookup({generation,tokenizer,target,text,padding}={}){
            const m=currentMetrics();
            if(!m?.active||m.handle!==generation||!canShareMetrics(m)||m.tokenizer!==tokenizer)return null;
            return m.ledger.lookup({target,text,tokenizer,padding});
        },
        async measure({generation,tokenizer,target,text,padding}={}){
            const m=currentMetrics();
            const valid=()=>currentMetrics()===m&&m?.active&&m.handle===generation&&canShareMetrics(m)&&m.tokenizer===tokenizer;
            if(!valid()||typeof text!=='string'||typeof target!=='string')return null;
            // The current companion counter calls the host directly. A future
            // recursive adapter must not wait on its own in-flight promise.
            if(m.companionPending.has(text))return m.ledger.lookup({target,text,tokenizer,padding});
            const result=await m.ledger.measure({target,text,tokenizer,padding},()=>countWithLoreInsight(text,padding),valid);
            return valid()?result:null;
        },
        selection({generation,key}={}){
            const m=currentMetrics();
            if(!m?.active||m.handle!==generation||!canShareMetrics(m)||typeof key!=='string')return null;
            const selected=m.selected.get(key);
            if(!selected)return null;
            return {...selected,budget:m.accepted.has(key)?(m.trims.get(key)??'accepted'):(selected.budget??'not-accepted'),
                activated:m.activated===null?null:m.activated.has(key)};
        },
        publishInjection({generation,tokenizer,records,complete}={}){
            const m=currentMetrics();
            if(!m?.active||!m.recallEnabled||m.handle!==generation||!canShareMetrics(m)||m.tokenizer!==tokenizer||m.activated===null)return false;
            // The companion owns final payload evidence. We aggregate only
            // STLO-selected entries; ignore native-only entries on this side.
            if(!Array.isArray(records))return false;
            const expected=new Set([...m.accepted].filter(key=>m.activated.has(key)));
            const relevant=records.filter(record=>expected.has(record?.key));
            const summary=summarizeInjection(relevant,expected,m.ledger,tokenizer,complete);
            if(!summary)return false;
            const run=jevGeneration;
            if(run?.metrics===m&&isCurrentJev(run))updateJevReport(run,{rpInjection:summary});
            else if(lastJevReport?.metricsId===m.id&&lastJevReport.chatId===getCurrentChatId()){
                lastJevReport={...lastJevReport,rpInjection:summary};
                metricsHistory=metricsHistory.map(row=>row.id===m.id?{...row,rpTokens:summary.tokens,rpConfirmed:summary.confirmed}:row);
            }else return false;
            return true;
        },
    });
}

function jevStatusLabel(phase,report) {
    if(phase==='done' && report?.unassessed>0){
        return report.assessed>0
            ? translate('Partly assessed. Unassessed entries use native activation.', 'stlo.jev.status.partial')
            : translate('Not assessed. Using native activation.', 'stlo.jev.status.unread');
    }
    const names = {
        preparing: ['Preparing candidates', 'stlo.jev.status.preparing'],
        running: ['Jev is deciding', 'stlo.jev.status.running'],
        retry: ['Waiting for retry or cancel', 'stlo.jev.status.retry'],
        ready: ['Selection ready', 'stlo.jev.status.ready'],
        done: ['Recall complete', 'stlo.jev.status.done'],
        cancelled: ['Reply cancelled', 'stlo.jev.status.cancelled'],
        empty: ['No eligible candidates', 'stlo.jev.status.empty'],
    };
    const pair = names[phase] ?? ['No recall report yet', 'stlo.jev.status.none'];
    return translate(...pair);
}
function reportModeLabel(mode) {
    const labels = {
        all: ['All entries', 'stlo.metrics.modeAll'],
        filtered: ['Search candidates', 'stlo.metrics.modeFiltered'],
        adaptive: ['Adaptive', 'stlo.metrics.modeAdaptive'],
        'budget-only': ['Budget only', 'stlo.metrics.modeBudgetOnly'],
    };
    const pair = Object.hasOwn(labels, mode) ? labels[mode] : null;
    return pair ? translate(...pair) : translate('Unmeasured', 'stlo.metrics.unmeasured');
}
function stloDisplayLocale() {
    try {
        return Intl.getCanonicalLocales(String(getCurrentLocale() || 'en').replace(/_/g, '-'))[0] || 'en';
    } catch {
        return 'en';
    }
}
function metricUsageText(value,reported,successful){
    if(successful===undefined)return undefined;
    if(!Number.isFinite(value)||!reported)return translate('Unmeasured','stlo.metrics.unmeasured');
    return value.toLocaleString(stloDisplayLocale())+' ('+reported+'/'+successful+')';
}
function reportNode(parent,tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=String(text);
    parent?.append(node);
    return node;
}
function makeReportSection(panel,label,open=false,description){
    const details=reportNode(panel,'details','stlo-report-section');
    details.open=open;
    const summary=reportNode(details,'summary','');
    if(description){
        const identity=reportNode(summary,'span','stlo-report-summary-identity');
        reportNode(identity,'span','',label);
        reportNote(identity,description);
    }else summary.textContent=label;
    return reportNode(details,'div','stlo-report-section-body');
}
function lazyReportSection(panel,label,render,description){
    const body=makeReportSection(panel,label,false,description);
    const details=body.parentElement;
    details.ontoggle=()=>{
        if(!details.open)return;
        details.ontoggle=null;
        render(body);
    };
}
function reportLine(parent,label,value){
    const row=reportNode(parent,'div','stlo-report-row');
    reportNode(row,'span','',label);
    reportNode(row,'span','stlo-report-value',value);
}
function reportNum(value){
    return Number.isFinite(value)?value.toLocaleString(stloDisplayLocale()):translate('Unmeasured','stlo.metrics.unmeasured');
}
function reportSeconds(ms){
    return Number.isFinite(ms)?(ms/1000).toLocaleString(stloDisplayLocale(),{minimumFractionDigits:2,maximumFractionDigits:2})+' '+reportLabel('seconds','s'):reportNum(null);
}
function reportUsage(value,reported,successful){
    return Number.isFinite(value)&&reported>0&&Number.isFinite(successful)?reportNum(value):reportNum(null);
}
function reportLabel(key,fallback){return translate(fallback,'stlo.report.'+key);}
function reportNote(parent,text){return reportNode(parent,'small','stlo-report-note',text);}
function reportIcon(parent,name){
    const glyph=reportNode(parent,'i','fa-solid fa-'+name);
    glyph.setAttribute('aria-hidden','true');
}
function reportHeading(parent,label,icon){
    const row=reportNode(parent,'div','stlo-report-heading');
    if(icon)reportIcon(row,icon);
    reportNode(row,'h4','',label);
    return row;
}
function reportStat(parent,label,value,caption){
    const item=reportNode(parent,'div','stlo-report-stat');
    reportNode(item,'small','',label);
    const tally=reportNode(item,'strong','',value);
    if(caption)reportNote(item,caption);
    return tally;
}
function reportBudgetBar(parent,cap,used,other){
    // Never infer a percentage from an unknown or unlimited budget.
    if(!Number.isFinite(cap)||cap<=0||!Number.isFinite(used)||used<0)return;
    const bar=reportNode(parent,'progress','stlo-report-budget-bar');
    bar.setAttribute('max',String(cap));
    bar.setAttribute('value',String(Math.min(cap,used)));
    bar.setAttribute('aria-label',reportLabel('budgetUse','Jev injection budget usage'));
    if(Number.isFinite(other)&&used>0){
        bar.className+=' stlo-report-budget-split';
        bar.setAttribute('style','--stlo-other-share:'+String(100*Math.min(other,cap)/Math.min(used,cap))+'%');
    }
}
function reportActivation(report){
    return report?.activationObserved===true&&Number.isFinite(report.injected)?report.injected:null;
}
function reportZeroBudgetExclusions(report){
    // Only confirmed, deduplicated exclusions count. An unknown activation
    // loss is not evidence that every candidate passed its budget.
    return report.activationObserved===true&&report.totalBudgetExcluded===0&&report.otherNotActivated===0;
}
// Display only the already-observed rows; do not rescan or tokenize.
function collectReportMemories(report){
    if(report?.activationObserved!==true||!Array.isArray(report.memories))return null;
    const groups=[{constant:true,entries:[],known:0,unknown:0},{constant:false,entries:[],known:0,unknown:0}];
    for(const entry of report.memories){
        const group=groups[entry.constant===true?0:1];
        group.entries.push(entry);
        if(Number.isFinite(entry.tokens))group.known+=entry.tokens;
        else group.unknown++;
    }
    return {groups,complete:Number.isFinite(report.totalActivated)&&report.totalActivated===report.memories.length};
}
function reportEntryCount(count){
    return tKey('stlo.report.entryCount','${0} entries',reportNum(count));
}
function reportMemoryTokens(group){
    if(group.unknown&&group.unknown===group.entries.length)return reportLabel('tokensUnmeasured','Tokens unmeasured');
    const measured=reportNum(group.known)+' '+reportLabel('tokens','tokens');
    return group.unknown?measured+' · '+tKey('stlo.report.entriesUnmeasured','${0} entries unmeasured',reportNum(group.unknown)):measured;
}
function appendReportOverview(panel,report,budgetOnly,grouped){
    const status=budgetOnly?(report.phase==='cancelled'?jevStatusLabel('cancelled'):translate('Budget check complete','stlo.metrics.budgetComplete')):jevStatusLabel(report?.phase,report);
    const overview=reportNode(panel,'section','stlo-report-overview');
    if(!report){reportNote(overview,status);return;}
    const summary=reportNode(overview,'div','stlo-report-summary-grid');
    const metrics=[
        [reportLabel('totalActivated','Total activated'),report.activationObserved===true?report.totalActivated:null],
        [reportLabel('additionalActivated','Additional activated'),grouped?.complete?grouped.groups[1].entries.length:null],
        [reportLabel('scanExcluded','Budget exclusions'),report.activationObserved===true?report.totalBudgetExcluded:null,translate('Budget exclusions (before admission and during final scan)','stlo.metrics.allBudgetExclusions')],
    ];
    for(const [label,value,description] of metrics){
        const measured=Number.isFinite(value);
        const tally=reportStat(summary,label,measured?reportNum(value):'—');
        if(!measured)tally.setAttribute('title',reportNum(null));
        if(description)tally.parentElement.setAttribute('title',description);
    }
    const line=reportNode(overview,'div','stlo-report-status');
    if(budgetOnly){
        const mode=reportNote(line,'Jev · '+translate('Off','stlo.jev.off'));
        mode.title=translate('Jev is off. Only existing lore budget checks are reported.','stlo.metrics.budgetOnlyHelp');
    }else if(Number.isFinite(report.candidates)){
        reportNote(line,reportNum(report.candidates)+' '+reportLabel('candidates','candidates'));
    }
    const completion=reportNode(line,'div',report.phase==='done'?'stlo-report-time stlo-report-done':'stlo-report-time');
    if(Number.isFinite(report.elapsedMs))reportNode(completion,'span','',reportSeconds(report.elapsedMs));
    reportNode(completion,'span','',Number.isFinite(report.elapsedMs)?' · '+status:status);
    if(budgetOnly)return;
    const funnel=reportNode(overview,'div','stlo-report-funnel');
    const stages=[
        [reportLabel('assessed','Assessed'),report.assessed],
        [reportLabel('chosen','Jev selected'),report.selected],
        [reportLabel('accepted','Within budget'),report.accepted],
        [reportLabel('jevActivated','Jev activated'),reportActivation(report)],
    ];
    for(const [label,value] of stages){
        const tally=reportStat(funnel,label,Number.isFinite(value)?reportNum(value):'—');
        if(!Number.isFinite(value))tally.setAttribute('title',reportNum(null));
    }
    if(reportZeroBudgetExclusions(report))reportNote(overview,reportLabel('noBudgetExclusions','No budget exclusions'));
    else if(report.activationObserved===false)reportNote(overview,translate('Provisional final scan; actual activation not confirmed.','stlo.metrics.provisional'));
}
function appendReportBudget(panel,report,budgetOnly){
    if(!report||report.metricsId===undefined||budgetOnly)return;
    const tr=(label,key)=>translate(label,'stlo.metrics.'+key);
    const block=reportNode(panel,'section','stlo-report-primary');
    reportHeading(block,reportLabel('budgetUse','Jev injection budget usage'));
    const {sharedJevBudget:cap,sharedJevUsed:used,finalRecallBudgetTokens:recalled}=report;
    // Both figures come from the same observed scan. A remainder is only
    // meaningful if both are known and the recalled entries fit within it.
    const other=Number.isFinite(used)&&Number.isFinite(recalled)&&recalled>=0&&used>=recalled?used-recalled:null;
    const amount=n=>Number.isFinite(n)?reportNum(n)+' '+reportLabel('tokens','tokens'):reportNum(null);
    const line=reportNode(block,'div','stlo-report-budget-summary');
    const value=reportNode(line,'div','stlo-report-hero stlo-report-budget-number');
    reportNode(value,'strong','',reportNum(used));
    if(Number.isFinite(cap))reportNote(value,'/ '+amount(cap));
    if(Number.isFinite(cap)&&cap>0&&Number.isFinite(used)&&used>=0){
        reportNote(line,(100*used/cap).toLocaleString(stloDisplayLocale(),{maximumFractionDigits:1})+'%');
    }
    reportBudgetBar(block,cap,used,other);
    reportLine(block,reportLabel('otherSharedTokens','Always-on and other entries'),amount(other));
    const known=report.finalRecallBudgetUnknown?' ('+reportNum(report.finalRecallBudgetKnown)+' + '+reportNum(report.finalRecallBudgetUnknown)+' '+tr('Unmeasured','unmeasured')+')':'';
    reportLine(block,reportLabel('recalledTokens','Activated Jev lore · full-text tokens'),amount(recalled)+known);
    reportLine(block,reportLabel('remaining','Remaining budget'),amount(report.sharedJevRemaining));
    reportNote(block,reportLabel('budgetBasis','Estimated from full original text; actual injected tokens may differ.'));
    if(!report.bookBudgetObserved&&report.bookBudgets)reportNote(block,tr('Provisional final scan; actual activation not confirmed.','provisional'));
}
function appendReportSearch(panel,report){
    if(!report||report.mode==='budget-only')return;
    const block=reportNode(panel,'div','');
    const grid=reportNode(block,'div','stlo-report-search-grid');
    const coverage=(reported,total)=>Number.isFinite(reported)&&Number.isFinite(total)&&reported<total?reportLabel('reportedRequests','Reported requests')+': '+reported+'/'+total:null;
    reportStat(grid,reportLabel('input','Input tokens'),reportUsage(report.actualInputTokens,report.usageReportedBatches,report.successfulRequests),coverage(report.usageReportedBatches,report.successfulRequests));
    reportStat(grid,reportLabel('output','Output tokens'),reportUsage(report.actualOutputTokens,report.outputUsageBatches,report.successfulRequests),coverage(report.outputUsageBatches,report.successfulRequests));
    reportStat(grid,reportLabel('requests','AI requests'),reportNum(report.requests),
        report.autoLongRequests==null ? null : reportLabel('autoLongRequests','Automatic long-context requests')+' '+reportNum(report.autoLongRequests));
    reportStat(grid,reportLabel('requestTime','AI request time'),reportSeconds(report.requestMs));
    reportNote(block,reportLabel('providerBasis','Provider-reported memory assessment usage; cache and estimates are in diagnostics.'));
}
function appendReportRP(panel,report,withHeading=true){
    if(!report||report.mode==='budget-only')return;
    const block=reportNode(panel,'section','stlo-report-primary stlo-report-rp');
    if(withHeading)reportHeading(block,reportLabel('rpInclusion','Actual RP injection'));
    const rp=report.rpInjection,activated=reportActivation(report);
    const grid=reportNode(block,'div','stlo-report-rp-grid');
    const onlyUnknown=!rp||(!rp.complete&&rp.confirmed===0&&rp.excluded===0&&rp.unknown>0);
    for(const [label,value] of [
        [reportLabel('confirmed','Confirmed'),onlyUnknown?null:rp.confirmed],
        [reportLabel('excluded','Not inserted'),onlyUnknown?null:rp.excluded],
        [reportLabel('unknown','Unconfirmed'),rp?.unknown??activated],
    ]){
        const measured=Number.isFinite(value);
        const tally=reportStat(grid,label,measured?reportNum(value):'—');
        if(!measured)tally.setAttribute('title',reportNum(value));
    }
    if(!rp){
        reportNote(block,translate('Final RP inclusion is unmeasured unless a compatible viewer provides evidence. Activation is not proof of injection.','stlo.metrics.rpUnavailable'));
        return;
    }
    if(rp.unknown>0||rp.complete!==true)reportNote(block,reportLabel('rpPending','Activation alone does not confirm final RP inclusion.'));
    if(rp.confirmed>0||rp.complete===true){
        reportLine(block,reportLabel('rpTokens','Confirmed inserted Jev lore tokens'),reportNum(rp.tokens));
        if(rp.measured!==rp.confirmed)reportNote(block,reportLabel('rpMeasured','Measured entries')+': '+reportNum(rp.measured)+' / '+reportNum(rp.confirmed));
    }
}
function appendActivatedTotals(panel,grouped){
    if(!grouped)return;
    const labels=[reportLabel('constantTokens','Always-on lore · full-text tokens'),reportLabel('additionalTokens','Additional activated lore · full-text tokens')];
    grouped.groups.forEach((group,i)=>{
        if(group.entries.length)reportLine(panel,labels[i],reportMemoryTokens(group));
    });
}
// Compact book budget cards use the existing scan receipt only.
function appendBookBudgetCard(parent,book){
    const tr=(label,key)=>translate(label,'stlo.metrics.'+key);
    const item=reportNode(parent,'div','stlo-report-book-budget-card');
    reportNode(item,'h4','',book.world);
    const amount=value=>Number.isFinite(value)?reportNum(value)+' '+reportLabel('tokens','tokens'):reportNum(null);
    const hasCap=book.capKnown&&Number.isFinite(book.cap);
    const shared=book.capKnown&&book.cap===null;
    if(shared){
        const mode=reportNote(item,reportLabel('sharedBudgetShort','Shared budget'));
        mode.title=tr('Shared / no separate cap','noCap');
    }else{
        reportNote(item,tr('Cap','cap')+' '+amount(hasCap?book.cap:null)+(hasCap?' · '+reportLabel('remaining','Remaining budget')+' '+amount(book.remaining):''));
    }
    if(hasCap&&book.budgetUnknown===0)reportBudgetBar(item,book.cap,book.budgetUsedKnown);
    const grid=reportNode(item,'div','stlo-report-book-budget-grid');
    const used=book.budgetUsedKnown;
    const unmeasured=Number.isFinite(book.budgetUnknown)&&book.budgetUnknown>0;
    const usage=Number.isFinite(used)&&!(unmeasured&&used===0)?(unmeasured?'≥ ':'')+reportNum(used):'—';
    const usedTally=reportStat(grid,reportLabel('budgetTokensUsed','Budget tokens used'),usage,
        unmeasured?tKey('stlo.report.entriesUnmeasured','${0} entries unmeasured',reportNum(book.budgetUnknown)):undefined);
    if(usage==='—')usedTally.title=reportNum(null);
    for(const [label,value] of [
        [tr('Activated','activated'),book.activated],
        [reportLabel('scanExcluded','Budget exclusions'),book.budgetExcluded??book.scanDropped],
    ]){
        const tally=reportStat(grid,label,Number.isFinite(value)?reportNum(value):'—');
        if(!Number.isFinite(value))tally.title=reportNum(null);
    }
    const notes=[];
    if(book.ignored>0)notes.push(tr('Budget-exempt entries','ignored')+' '+reportEntryCount(book.ignored));
    if(book.over>0)notes.push(tr('Over budget','over')+' '+amount(book.over));
    if(notes.length)reportNote(item,notes.join(' · '));
    if(book.recalled>0)reportLine(item,reportLabel('recalledTokens','Activated Jev lore · full-text tokens'),
        amount(book.recalledBudgetUnknown?null:book.recalledBudgetKnown));
    return item;
}
function appendMemoryMetrics(panel,report,grouped){
    if(!report||report.metricsId===undefined)return;
    const unknown=translate('Unmeasured','stlo.metrics.unmeasured');
    const num=reportNum;
    const tr=(label,key)=>translate(label,'stlo.metrics.'+key);
    const row=reportLine,note=reportNote;
    const card=(parent,label)=>{
        const element=reportNode(parent,'div','stlo-report-book-card');
        reportNode(element,'strong','',label);
        return element;
    };
    const budgetOnly=report.mode==='budget-only';
    if(report.bookBudgets){
        lazyReportSection(panel,reportLabel('bookDetails','Book budgets'),budgets=>{
        if(budgetOnly)note(budgets,tr('Jev is off. Only existing lore budget checks are reported.','budgetOnlyHelp'));
        if(!report.bookBudgetObserved)note(budgets,tr('Provisional final scan; actual activation not confirmed.','provisional'));
        note(budgets,reportLabel('budgetBasis','Estimated from full original text; actual injected tokens may differ.'));
        if(report.sharedJevBudget!==undefined)row(budgets,tr('Shared Jev budget / used / remaining','sharedBudget'),[report.sharedJevBudget,report.sharedJevUsed,report.sharedJevRemaining].map(num).join(' / '));
        if(!budgetOnly)appendActivatedTotals(budgets,grouped);
        const books=reportNode(budgets,'div','stlo-report-book-budget-list');
        for(const book of report.bookBudgets)appendBookBudgetCard(books,book);
        });
    }
    if(metricsHistory.length){
        const history=[...metricsHistory];
        lazyReportSection(panel,reportLabel('recentShort','Recent runs'),recent=>{
        for(const run of history){
            const item=card(recent,new Date(run.time).toLocaleTimeString(stloDisplayLocale())+' · '+reportModeLabel(run.mode)+' · '+jevStatusLabel(run.phase,run));
            if(run.mode==='budget-only'){
                row(item,tr('All activated lore entries','allActivated'),num(run.totalActivated));
                row(item,tr('All STLO scan budget exclusions','allScanExclusions'),num(run.totalScanDropped));
                continue;
            }
            row(item,reportLabel('activatedShort','Activated'),num(run.activated)+' / '+num(run.candidates));
            row(item,reportLabel('input','Input tokens'),metricUsageText(run.actualInputTokens,run.usageReportedBatches,run.successfulRequests)??unknown);
            row(item,reportLabel('output','Output tokens'),metricUsageText(run.actualOutputTokens,run.outputUsageBatches,run.successfulRequests)??unknown);
            row(item,reportLabel('requestTime','AI request time'),reportSeconds(run.requestMs));
            const detail=makeReportSection(item,reportLabel('historyDetails','Run details'));
            if(run.autoLongRequests!=null)row(detail,reportLabel('autoLongRequests','Automatic long-context requests'),num(run.autoLongRequests));
            row(detail,tr('Candidates / assessed / selected / accepted / activated','funnel'),[run.candidates,run.assessed,run.selected,run.accepted,run.activated].map(num).join(' / '));
            row(detail,tr('Provider cache-read tokens (reported batches only)','cacheRead'),metricUsageText(run.cacheReadTokens,run.cacheReadBatches,run.successfulRequests)??unknown);
            row(detail,tr('Estimated input','estimated'),num(run.estimatedInputTokens));
            row(detail,tr('RP tokens','rpShort'),num(run.rpTokens));
        }
        },reportLabel('historyScope','Current chat · current session'));
    }
}
function appendActivatedMemories(panel,report,grouped,withHeading=true){
    if(!report)return;
    const block=reportNode(panel,'section','stlo-report-primary stlo-activated');
    const heading=withHeading?reportHeading(block,reportLabel('activatedLoreFullText','Activated lore · full-text tokens')):block;
    if(!grouped){
        reportNote(block,reportLabel('activationUnconfirmed','Activation is unconfirmed.'));
        return;
    }
    reportNote(heading,reportEntryCount(report.memories.length));
    if(!grouped.complete)reportNote(block,reportLabel('incompleteMemories','Some activated entries could not be identified.'));
    if(!report.memories.length){
        reportNote(block,reportLabel('noMemories','No memories activated.'));
        return;
    }
    const sections=grouped.groups.filter(group=>group.entries.length).map(group=>{
        const card=reportNode(block,'div','stlo-activated-group');
        const header=reportNode(card,'div','stlo-activated-group-heading');
        const label=group.constant?reportLabel('alwaysOnGroup','Always-on'):reportLabel('additionalGroup','Additional');
        reportNode(header,'h4','',label+' · '+reportEntryCount(group.entries.length));
        reportNote(header,reportMemoryTokens(group));
        const list=reportNode(card,'div','stlo-activated-list');
        return {entries:group.entries,list,cursor:0};
    });
    const more=reportNode(block,'button','menu_button',reportLabel('moreMemories','Show more memories'));
    more.type='button';
    function appendEntry(list,entry){
        const details=reportNode(list,'details','stlo-report-section');
        const summary=reportNode(details,'summary','');
        const identity=reportNode(summary,'span','stlo-activated-identity');
        reportNode(identity,'strong','',entry.title??'#'+entry.uid);
        const tokens=Number.isFinite(entry.tokens)?reportNum(entry.tokens)+' '+reportLabel('tokens','tokens'):reportLabel('tokensUnmeasured','Tokens unmeasured');
        reportNote(identity,entry.world+' · '+tokens);
        details.ontoggle=async()=>{
            if(!details.open)return;
            details.ontoggle=null;
            const body=reportNode(details,'div','stlo-report-section-body');
            const note=reportNote(body,reportLabel('sourceCurrent','Current lorebook text'));
            const value=reportNode(body,'div','stlo-memory-text');
            try{
                const book=getCachedLorebook(entry.world)??await loadWorldInfo(entry.world);
                const stored=Object.hasOwn(book?.entries??{},entry.uid)?book.entries[entry.uid]:null;
                if(stored&&typeof stored.content==='string')value.textContent=stored.content;
                else note.textContent=reportLabel('sourceUnavailable','The lore entry is unavailable.');
            }catch{
                note.textContent=reportLabel('sourceUnavailable','The lore entry is unavailable.');
            }
        };
    }
    function appendBatch(section,limit){
        const end=Math.min(section.cursor+limit,section.entries.length);
        const count=end-section.cursor;
        while(section.cursor<end)appendEntry(section.list,section.entries[section.cursor++]);
        return count;
    }
    // Keep the global 30-row cap, while showing both nonempty groups.
    more.onclick=()=>{
        let remaining=30;
        const active=sections.filter(section=>section.cursor<section.entries.length);
        for(let i=0;i<active.length;i++)remaining-=appendBatch(active[i],Math.ceil(remaining/(active.length-i)));
        for(const section of active){
            if(!remaining)break;
            remaining-=appendBatch(section,remaining);
        }
        more.hidden=sections.every(section=>section.cursor>=section.entries.length);
    };
    more.onclick();
}
function renderJevReport(panel, refresh) {
    const report=currentJevReport();
    panel.replaceChildren();
    const budgetOnly=report?.mode==='budget-only';
    const grouped=collectReportMemories(report);
    const heading=reportNode(panel,'header','stlo-report-toolbar');
    const title=report ? (budgetOnly?translate('Latest lorebook budget report','stlo.metrics.budgetReport'):reportLabel('title','Jev search result')):
        translate('Search results','stlo.tabs.report');
    reportNode(heading,'h3','',title);
    const tools=reportNode(heading,'div','stlo-report-tools');
    if(Number.isFinite(report?.metricsTime))reportNode(tools,'time','stlo-report-timestamp',
        new Date(report.metricsTime).toLocaleTimeString(stloDisplayLocale(),{hour:'2-digit',minute:'2-digit'}));
    const refreshButton=reportNode(tools,'button','menu_button stlo-report-refresh');
    refreshButton.type='button';
    const refreshLabel=reportLabel('refresh','Refresh report');
    refreshButton.setAttribute('aria-label',refreshLabel);
    refreshButton.title=refreshLabel;
    reportIcon(refreshButton,'rotate-right');
    refreshButton.onclick=refresh;
    appendReportOverview(panel,report,budgetOnly,grouped);
    appendReportBudget(panel,report,budgetOnly);
    // The companion is the primary viewer of actual insertion and lore text.
    // Keep scan-specific evidence available, without rendering duplicate lists on open.
    const companion=globalThis.STWII;
    const hasViewer=companion?.initialized===true&&typeof companion.loreInsight?.open==='function';
    if(report&&hasViewer){
        if(!budgetOnly)lazyReportSection(panel,reportLabel('rpInclusion','Actual RP injection'),body=>appendReportRP(body,report,false));
        lazyReportSection(panel,reportLabel('activatedLoreFullText','Activated lore · full-text tokens'),body=>appendActivatedMemories(body,report,grouped,false));
    }else{
        appendReportRP(panel,report);
        appendActivatedMemories(panel,report,grouped);
    }
    if(report&&!budgetOnly){
        lazyReportSection(panel,reportLabel('searchUsage','Jev AI usage'),body=>appendReportSearch(body,report));
    }
    appendMemoryMetrics(panel,report,grouped);
    const fields = budgetOnly ? [
        [translate('Status','stlo.jev.status'),report.phase==='cancelled'?jevStatusLabel('cancelled'):translate('Budget check complete','stlo.metrics.budgetComplete'),'overview'],
        [translate('All activated lore entries','stlo.metrics.allActivated'),report.totalActivated??null,'overview'],
        [translate('All STLO scan budget exclusions','stlo.metrics.allScanExclusions'),report.totalScanDropped??null,'overview'],
        [translate('Jev','stlo.jev.recall'),translate('Off','stlo.jev.off'),'overview'],
    ] : report ? [
        [translate('Status', 'stlo.jev.status'), jevStatusLabel(report.phase,report),'overview'],
        [translate('Adaptive full-plan estimate', 'stlo.jev.adaptiveEstimate'), report.adaptiveEstimate],
        [translate('Adaptive estimate cache hits / new calculations', 'stlo.jev.adaptivePlanCache'), report.adaptivePlanCacheHits===undefined?undefined:report.adaptivePlanCacheHits+' / '+report.adaptivePlanCacheMisses],
        [translate('Candidate route', 'stlo.jev.adaptiveRoute'), report.requestedMode==='adaptive'?
            translate(report.mode==='filtered'?'Native hits + memory coverage':'All eligible lorebook entries (default)',
                report.mode==='filtered'?'stlo.jev.adaptiveCoverageRoute':'stlo.jev.modeAll'):undefined],
        [translate('Adaptive decision', 'stlo.jev.adaptiveDecision'), report.adaptiveReason?
            translate(({empty:'No eligible candidates','within-threshold':'Within the estimated input threshold',
                'above-threshold':'Above the estimated input threshold','vector-unavailable':'World Info vector recall unavailable; assessed all',
                'empty-filter':'No native hits; assessed all','coverage-all':'Candidate coverage includes every eligible entry'})[report.adaptiveReason],
                'stlo.jev.adaptiveReason.'+report.adaptiveReason):undefined],
        [translate('Native hits', 'stlo.jev.adaptiveNative'), report.adaptiveNative],
        [translate('Additional durable-memory candidates', 'stlo.jev.adaptiveDurable'), report.adaptiveDurable],
        [translate('Additional concise memories', 'stlo.jev.adaptiveCompact'), report.adaptiveCompact],
        [translate('Additional long-term / NPC records', 'stlo.jev.adaptiveRoles'), report.adaptiveRoles],
        [translate('Additional metadata matches', 'stlo.jev.adaptiveAnchors'), report.adaptiveAnchors],
        [translate('Additional recent candidates', 'stlo.jev.adaptiveRecent'), report.adaptiveRecent],
        [translate('Eligible before candidate selection', 'stlo.metrics.eligible'), report.eligibleEntries??report.adaptiveEligible],
        [translate('Candidates', 'stlo.jev.candidates'), report.candidates,'overview'],
        [translate('Assessed candidates', 'stlo.metrics.assessed'), report.assessed,'overview'],
        [translate('Model selected', 'stlo.jev.selected'), report.selected,'overview'],
        [translate('Successful excerpt questions', 'stlo.jev.partialQuestions'), report.partialQuestions,'partial'],
        [translate('Confident excerpt selections', 'stlo.jev.partialSelected'), report.partialSelected,'partial'],
        [translate('Excerpts applied to final scan', 'stlo.jev.partialApplied'), report.partialApplied,'partial'],
        [translate('Characters removed from final scan (not tokens)', 'stlo.jev.partialSavedChars'), report.partialSavedChars,'partial'],
        [translate('Within budget', 'stlo.jev.accepted'), report.accepted,'overview'],
        [translate('Actually activated', 'stlo.jev.injected'), report.activationObserved===false?translate('Unmeasured','stlo.metrics.unmeasured'):report.injected,'overview'],
        [translate('All activated lore entries','stlo.metrics.allActivated'),report.totalActivated??undefined],
        [translate('All STLO scan budget exclusions','stlo.metrics.allScanExclusions'),report.totalScanDropped??undefined],
        [translate('Accepted but not activated (other/unknown reason)', 'stlo.metrics.otherNotActivated'), report.otherNotActivated??undefined],
        [translate('Final scan budget exclusions (book / Jev / world)', 'stlo.metrics.scanExclusions'), report.scanBudgetBook===undefined?undefined:[report.scanBudgetBook,report.scanBudgetJev,report.scanBudgetWorld].join(' / ')],
        [translate('Book budget rejected', 'stlo.jev.rejectedBook'), report.rejectedBook],
        [translate('Jev budget rejected', 'stlo.jev.rejectedJev'), report.rejectedJev],
        [translate('World Info budget rejected', 'stlo.jev.rejectedWorld'), report.rejectedWorld],
        [translate('Jev requests', 'stlo.jev.requests'), report.requests,'request'],
        [reportLabel('autoLongRequests','Automatic long-context requests'), report.autoLongRequests,'request'],
        [translate('Planned batches', 'stlo.jev.plannedBatches'), report.plannedBatches,'request'],
        [translate('Completed batches', 'stlo.jev.completedBatches'), report.completedBatches,'request'],
        ...(report.inputSkipped ? [[translate('Input too large for Jev. Review context or entry size.', 'stlo.jev.inputSkipped'), report.inputSkipped,'request']] : []),
        [translate('Unassessed candidates', 'stlo.jev.unassessed'), report.unassessed,'request'],
        [translate('Shared background entries', 'stlo.jev.sharedEntries'), report.sharedEntries],
        [translate('Messages shortened by reading limit', 'stlo.jev.truncatedMessages'), report.truncatedMessages],
        [translate('Lore entries shortened by reading limit', 'stlo.jev.truncatedLore'), report.truncatedLore],
        [translate('Estimated input tokens (attempted requests)', 'stlo.jev.estimatedInputTokens'), report.estimatedInputTokens,'request'],
        [translate('Reported input tokens (successful requests)', 'stlo.jev.actualInputTokens'), report.actualInputTokens,'request'],
        [translate('Batches reporting token usage', 'stlo.jev.usageReportedBatches'), report.usageReportedBatches,'request'],
        [translate('Provider output tokens (reported batches only)', 'stlo.metrics.output'), metricUsageText(report.actualOutputTokens,report.outputUsageBatches,report.successfulRequests),'request'],
        [translate('Provider cache-read tokens (reported batches only)', 'stlo.metrics.cacheRead'), metricUsageText(report.cacheReadTokens,report.cacheReadBatches,report.successfulRequests),'request'],
        [translate('Provider cache-write tokens (reported batches only)', 'stlo.metrics.cacheWrite'), metricUsageText(report.cacheWriteTokens,report.cacheWriteBatches,report.successfulRequests),'request'],
        [translate('Native vector interceptor time (ms)', 'stlo.metrics.nativeTime'), report.nativeVectorMs,'request'],
        [translate('Native candidate scan time (ms)', 'stlo.metrics.previewTime'), report.previewMs,'request'],
        [translate('Request characters (not tokens)', 'stlo.jev.inputChars'), report.inputChars,'request'],
        [translate('Request time (ms)', 'stlo.jev.requestMs'), report.requestMs,'request'],
        [translate('Elapsed time (ms)', 'stlo.jev.elapsedMs'), report.elapsedMs,'request'],
    ] : [[translate('Status', 'stlo.jev.status'), jevStatusLabel(),'overview']];

    const detailRows=[];
    for(const [name,value,group] of fields){
        if(value===undefined||group==='overview')continue;
        detailRows.push([name,value,group??'selection']);
    }
    const sectionLabels={
        selection:translate('Candidate and budget decisions','stlo.metrics.selectionDetails'),
        partial:translate('Partial injection details','stlo.metrics.partialDetails'),
        request:reportLabel('diagnostics','Technical diagnostics'),
    };
    for(const group of ['selection','partial','request']){
        const rows=detailRows.filter(row=>row[2]===group);
        if(!rows.length)continue;
        lazyReportSection(panel,sectionLabels[group],section=>{
            for(const [name,value] of rows)reportLine(section,name,typeof value==='number'||value===null?reportNum(value):value);
            if(group==='request'&&!budgetOnly){
                reportNote(section,translate('Provider usage and host estimates are different units; cached tokens are not added again. Actual billing and unreported usage are unknown.','stlo.metrics.units'));
                if(report?.rpInjection){
                    const rp=report.rpInjection;
                    reportLine(section,translate('RP confirmed / excluded / unknown','stlo.metrics.rpFunnel'),[rp.confirmed,rp.excluded,rp.unknown].map(reportNum).join(' / '));
                    reportLine(section,translate('Confirmed RP Jev memory: rendered individual tokens (host estimate)','stlo.metrics.rpTokens'),reportNum(rp.tokens)+' ('+rp.measured+'/'+rp.confirmed+' '+translate('measured','stlo.metrics.measured')+')');
                }
            }
        });
    }
    if(report?.error)reportNode(panel,'p','stlo-report-error',report.error);
}
function openJevReport() {
    return openStloSettings('report');
}
function syncJevTopBar() {
    const bar = document.getElementById('extensionTopBar');
    if (!bar) return;
    let button = document.getElementById('stlo-jev-topbar');
    // Docked WorldInfo Info owns the shared chat-top-bar entry point.
    // STLO's own menu and report always remain available.
    if(globalThis.STWII?.isBookDocked?.()===true){
        button?.remove();
        return;
    }
    const report = currentJevReport();
    if (!report) {
        button?.remove();
        return;
    }
    if (!button) {
        button = document.createElement('i');
        button.id = 'stlo-jev-topbar';
        button.className = 'fa-solid fa-scale-balanced fa-fw right_menu_button';
        button.tabIndex = 0;
        button.setAttribute('role', 'button');
        button.addEventListener('click', () => { void openJevReport(); });
        button.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                void openJevReport();
            }
        });
    }
    const jobs = document.getElementById('stmb-jobs-topbar');
    const close = document.getElementById('extensionTopBarCloseChat');
    const anchor = jobs?.parentElement === bar ? jobs.nextElementSibling : close?.parentElement === bar ? close : null;
    if (anchor !== button && (button.parentElement !== bar || button.nextElementSibling !== anchor)) {
        bar.insertBefore(button, anchor);
    }
    const label = translate('View latest injection calculation', 'stlo.manager.latestCalculation');
    if (button.title !== label) button.title = label;
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    if (button.dataset.status !== report.phase) button.dataset.status = report.phase;
}

// The native interceptor cannot be aborted by STLO. Do not overlap an
// older native pass with a new real reply, and do not poll or rerun it.
async function waitForPriorNativeVectorPass(run) {
    const pass = nativeVectorPass;
    if (!pass || pass.run === run) return true;
    const signal = AbortSignal.any([run.controller.signal, AbortSignal.timeout(60000)]);
    if (signal.aborted) return false;
    let onAbort;
    try {
        return await Promise.race([
            pass.done.then(() => true),
            new Promise(resolve => {
                onAbort = () => resolve(false);
                signal.addEventListener('abort', onAbort, { once: true });
            }),
        ]);
    } finally {
        if (onAbort) signal.removeEventListener('abort', onAbort);
    }
}

function guardNativeVectorInterceptor() {
    const interceptor = globalThis.vectors_rearrangeChat;
    if (typeof interceptor !== 'function') return false;
    if (interceptor === guardedVectorInterceptor) return true;
    guardedVectorInterceptor = async function (chat, contextSize, abort, type) {
        const run = jevGeneration;
        if (!run || !isCurrentJev(run) || !['normal', 'continue', 'regenerate', 'swipe'].includes(type))
            return interceptor.call(this, chat, contextSize, abort, type);
        if (!await waitForPriorNativeVectorPass(run) || !isCurrentJev(run)) {
            abort(true);
            if (isCurrentJev(run)) stopGeneration();
            return;
        }
        if (nativeVectorPass?.run === run) return nativeVectorPass.done;
        let release;
        const pass = { run, scanClaimed: false, snapshot: null, receipt: null, done: new Promise(resolve => { release = resolve; }) };
        nativeVectorPass = pass;
        const vectorStarted=performance.now();
        try {
            await interceptor.call(this, chat, contextSize, abort, type);
        } catch (error) {
            if (run.awaitingVector && isCurrentJev(run)) {
                await abortJevPreparation(run, abort, error);
                return;
            }
            throw error;
        } finally {
            if (nativeVectorPass === pass) nativeVectorPass = null;
            pass.snapshot = null;
            pass.receipt = null;
            release();
            if(run.enabled&&run.metrics?.active&&isCurrentJev(run))updateJevReport(run,{nativeVectorMs:(run.report.nativeVectorMs??0)+Math.round(performance.now()-vectorStarted)});
        }
        if (run.awaitingVector && isCurrentJev(run)) {
            run.awaitingVector = false;
            await prepareJevGeneration(run, chat, contextSize, abort, type);
        }
    };
    globalThis.vectors_rearrangeChat = guardedVectorInterceptor;
    return true;
}

function stopJevGeneration() {
    jevGeneration?.controller.abort();
    jevGeneration = null;
}
function isJevPreparationPending(run) {
    return Boolean(run && (run.intercepting || run.awaitingVector || run.preparing));
}
function finishJevGeneration() {
    const run = jevGeneration;
    // Host GENERATION_ENDED is a UI-unlock event, not an identified reply.
    // Preparation cannot have completed its own reply while still awaiting recall.
    // Explicit GENERATION_STOPPED and CHAT_CHANGED still cancel immediately.
    if (isJevPreparationPending(run)) return;
    if (run?.selection && run.report.phase === 'ready') recordJevActivated([],true);
    archiveMetrics(run);
    stopJevGeneration();
}
function onJevStopped() {
    jevDecisionCache.clear();
    const run=jevGeneration;
    if (run?.metrics?.active && run.report?.phase !== 'cancelled') {
        updateJevReport(run, { phase: 'cancelled' });
    }
    archiveMetrics(run);
    // ST 1.19.1 hideStopButton emits GENERATION_ENDED before STOPPED.
    // finishJevGeneration may already have released the run. A STOPPED
    // event invalidates the remaining handle even in that host ordering.
    const m=currentMetrics();
    if(m){
        m.ledger.clear();m.companionPending.clear();metricsCurrent=null;
        // Retain factual completed recall statistics, but never display an
        // unfinished preparation as still running after the host stopped.
        if(!run&&lastJevReport?.metricsId===m.id&&['preparing','running','retry','ready'].includes(lastJevReport.phase)){
            lastJevReport={...lastJevReport,phase:'cancelled'};
            metricsHistory=metricsHistory.map(row=>row.id===m.id?{...row,phase:'cancelled'}:row);
            syncJevTopBar();
        }
    }
    stopJevGeneration();
    resetBudgetState();
}
function startJevGeneration(type, _options, dryRun) {
    if (dryRun || !['normal', 'continue', 'regenerate', 'swipe'].includes(type)) return;
    stopJevGeneration();
    const chatId = getCurrentChatId();
    if (chatId) {
        jevGeneration = {
            chatId, controller: new AbortController(),
            characterRecall: getCharacterJevRecall(getJevCharacterAvatar()),
            options: getJevOptions(),
            forced: new Map(), startedAt: performance.now(),
            report: { requests: 0, requestMs: 0 },
        };
        beginMetrics(jevGeneration);
    }
}
function rememberForcedEntries(entries) {
    // Reuse this existing listener; only verified native receipts are changed.
    if (typeof eventSource.makeFirst === 'function') restrictNativeVectorActivations(entries);
    const run = jevGeneration;
    if (!run?.enabled || run.options.mode !== 'filtered' || run.replaying || !isCurrentJev(run) || !Array.isArray(entries)) return;
    for (const entry of entries) {
        if (entry?.world && entry.uid != null) run.forced.set(jevEntryKey(entry), structuredClone(entry));
    }
}

// Runs before the native RP request, using ST's supported abort callback.
async function stloJevInterceptor(chat, contextSize, abort, type) {
    const run = jevGeneration;
    if (!run || !HAS_WORLDINFO_SCAN_DONE || !isCurrentJev(run) || !['normal', 'continue', 'regenerate', 'swipe'].includes(type)) return;
    run.intercepting = true;
    try {
        if (!await waitForPriorNativeVectorPass(run) || !isCurrentJev(run)) {
            abort(true);
            if (isCurrentJev(run)) stopGeneration();
            return;
        }
        // Individual book thresholds also apply with Jev disabled.
        const nativeAvailable = hasEnabledVectorRecall() && guardNativeVectorInterceptor();
        run.enabled = run.characterRecall ?? await hasActiveJevLorebook(getContext());
        if (!isCurrentJev(run)) { abort(true); return; }
        if (!run.enabled) {
            jevDecisionCache.clear();
            lastJevReport = null;
            syncJevTopBar();
            return;
        }
        run.metrics.active=true;
        run.metrics.recallEnabled=true;
        updateJevReport(run, { phase: 'preparing', mode: run.options.mode });
        if(run.options.mode==='adaptive'){
            const entries=await getSortedEntries();
            if(!isCurrentJev(run)){abort(true);return;}
            const settings=new Map(EXTENSION_STATE.scanWorldSettings);
            const active=new Set(entries.map(entry=>entry.world));
            const worlds=new Set([...getJevWorlds(settings,run.characterRecall)].filter(world=>active.has(world)));
            const scope=JSON.stringify([run.chatId,getJevCharacterAvatar(),getContext().groupId,EXTENSION_STATE.currentSpeakingCharacter,[...worlds].sort()]);
            if(adaptivePlanScope!==scope){adaptivePlanCache.clear();adaptivePlanScope=scope;}
            const full=estimateAdaptiveJevPlan(entries,worlds,chat??getContext().chat??[],withJevBookReadingModes(run.options,settings),adaptivePlanCache);
            // Chat/file vectors alone cannot provide World Info candidates.
            const worldVectors=Boolean(nativeAvailable&&extension_settings.vectors?.enabled_world_info&&
                entries.some(entry=>isJevCandidate(entry,worlds)&&(entry.vectorized||extension_settings.vectors?.enabled_for_all)));
            const route=routeAdaptiveJevEstimate(full,{threshold:run.options.adaptiveThreshold,vectorAvailable:worldVectors});
            run.requestedMode='adaptive';
            run.options={...run.options,mode:route.mode};
            if(route.mode==='all')run.adaptiveSnapshot={entries,settings};
            updateJevReport(run,{requestedMode:'adaptive',mode:route.mode,adaptiveEstimate:route.estimatedTokens??undefined,adaptiveReason:route.reason,adaptivePlanCacheHits:full.cacheHits,adaptivePlanCacheMisses:full.cacheMisses});
        }
        if (run.options.mode === 'filtered' && nativeAvailable) {
            run.awaitingVector = true;
            return;
        }
        await prepareJevGeneration(run, chat, contextSize, abort, type);
    } catch (error) {
        await abortJevPreparation(run, abort, error);
    } finally {
        run.intercepting = false;
    }
}

// Priority constants
const PRIORITY_LEVELS = {
    LOWEST: 1,
    LOW: 2,
    DEFAULT: 3,
    HIGH: 4,
    HIGHEST: 5
};

// Extension state tracking
const EXTENSION_STATE = {
    modalOpen: false,
    currentSpeakingCharacter: null,  // Track current speaking character for group chat overrides
    budgetHandlersRegistered: false,
    // These settings were read once when the current World Info scan began.
    scanWorldSettings: new Map(),
    scanBudgetWorlds: new Set(),
    scanHasExplicitBudgets: false
};

// Feature detection: WORLDINFO_SCAN_DONE exists only on newer ST branches
const characterFilterModule = stloWorldInfo.newWorldInfoEntryDefinition?.characterFilter?.type === 'array'
    ? import('../../../world-info-character-filter.js') : null;
const HAS_WORLDINFO_SCAN_DONE = Boolean(event_types && event_types.WORLDINFO_SCAN_DONE);

// Debugging flag and helper
const DEBUG_STLO = false;
function stloDebug(...args) {
    if (DEBUG_STLO && typeof console !== 'undefined') {
        console.info('🦥 STLO', '[STLO][DEBUG]', ...args);
    }
}
// Utility functions

// Token counts are cached by the exact entry object and content, not by UID
// and length (which can collide across lorebooks or edited content).
let TOKEN_COUNT_CACHE = new WeakMap();
function getEntryTokenCountCached(entry) {
    if (!entry || typeof entry !== 'object') return 0;
    const content = typeof entry.content === 'string' ? entry.content : '';
    const cached = TOKEN_COUNT_CACHE.get(entry);
    if (cached?.content === content) return cached.tokens;

    const cache = TOKEN_COUNT_CACHE;
    const tokens = getTokenCountAsync(content + '\n').then(value => {
        const count = Number(value);
        if (!Number.isFinite(count) || count < 0 || (count === 0 && content.trim())) {
            if (cache.get(entry)?.tokens === tokens) cache.delete(entry);
            return 0;
        }
        return count;
    }).catch(() => {
        if (cache.get(entry)?.tokens === tokens) cache.delete(entry);
        return 0;
    });
    cache.set(entry, { content, tokens });
    return tokens;
}
﻿// Utility functions

// Random shuffle helper for random trimming
function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// STLO i18n adapter: load extension locale and key-based interpolation
const EXT_BASE_URL = new URL('.', import.meta.url);
async function loadStloLocale() {
    try {
        const current = String(getCurrentLocale() || 'en').toLowerCase();
        const normalized = current.replace(/_/g, '-');
        const base = normalized.split('-')[0];
        const aliases = { ko: 'ko-kr', ja: 'ja-jp', zh: 'zh-cn', es: 'es-es', de: 'de-de', fr: 'fr-fr', id: 'id-id', ms: 'ms-my', ru: 'ru-ru' };
        const variant = /^zh-(?:hant|hk|mo|tw)(?:-|$)/.test(normalized) ? 'zh-tw' : aliases[base];
        const requestedLocale = base === 'en' ? base : normalized;
        const candidates = new Set([requestedLocale, variant, base, 'en'].filter(Boolean));
        const TIMEOUT_MS = 3000;

        // Small helper for fetch timeouts
        const fetchWithTimeout = async (resource, ms) => {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), ms);
            try {
                return await fetch(resource, { signal: controller.signal });
            } finally {
                clearTimeout(id);
            }
        };

        for (const code of candidates) {
            try {
                const url = new URL(`./locales/${code}.json`, EXT_BASE_URL);
                const res = await fetchWithTimeout(url, TIMEOUT_MS);
                if (res && res.ok) {
                    const data = await res.json();
                    addLocaleData(current, data);
                    break; // first available wins
                }
                stloDebug('Locale unavailable:', code, res?.status);
            } catch (error) {
                stloDebug('Locale request failed:', code, error);
            }
        }
        // Re-apply locale so existing DOM picks up newly injected keys
        try {
            applyLocale();
            // Expose a debug helper in DevTools: run window.stloI18nStatus()
            try {
                // eslint-disable-next-line no-undef
                window.stloI18nStatus = () => {
                    const cur = String(getCurrentLocale() || 'en').toLowerCase();
                    const sample = translate('Configure STLO Priority & Budget', 'stlo.button.configure');
                    console.table({ currentLocale: cur, 'stlo.button.configure': sample });
                    return { currentLocale: cur, sample };
                };
            } catch (e2) {
                stloDebug('Unable to expose stloI18nStatus:', e2);
            }
        } catch (e) {
            console.warn('🦥 STLO', '[STLO i18n] applyLocale() threw:', e);
        }
    } catch (e) {
        console.warn('🦥 STLO', '[STLO] i18n load failed:', e);
    }
}

// SillyTavern's applyLocale accepts a Document or HTML string, not a
// detached Element. Translate our own detached controls before mounting.
function applyStloLocale(root) {
    const elements = root.matches('[data-i18n]') ? [root, ...root.querySelectorAll('[data-i18n]')] : root.querySelectorAll('[data-i18n]');
    for (const element of elements) {
        for (const key of element.getAttribute('data-i18n').split(';')) {
            const attribute = key.match(/^\[([^\]]+)\](.+)$/);
            if (attribute) {
                const fallback = element.getAttribute(attribute[1]);
                const value = translate(fallback, attribute[2]);
                if (value !== fallback && value != null) element.setAttribute(attribute[1], value);
            } else {
                const value = translate(element.textContent, key);
                if (value !== element.textContent && value != null) element.textContent = value;
            }
        }
    }
}

/**
 * Interpolate a translation string by stable key using ${index} placeholders.
 * Example: tKey('stlo.settings.saved', 'STLO settings saved for ${0}', currentLorebook)
 */
function tKey(key, fallback, ...values) {
    const template = translate(fallback, key);
    return template.replace(/\$\{(\d+)\}/g, (_, i) => String(values[i] ?? ''));
}

function cleanupListeners(listeners, listenerArray) {
    listeners.forEach(({ source, event, handler }) => {
        try {
            if (source && typeof source.off === 'function') {
                source.off(event, handler);
            } else if (source && typeof source.removeListener === 'function') {
                source.removeListener(event, handler);
            }
        } catch (error) {
            console.error('🦥 STLO', 'Error removing event listener:', error);
        }
    });
    listenerArray.length = 0;
}

/**
 * Set up event handlers for world info integration
 */
function setupEventHandlers() {
    // Clean up existing event listeners
    cleanupListeners(eventListeners, eventListeners);

    // Hook into world info entries loading to apply our sorting synchronously
    // so the core sees the merged arrays before building its combined list.
    const handler = async (data) => {
        try {
            await handleWorldInfoEntriesLoaded(data);
        } catch (e) {
            console.warn('🦥 STLO', '[STLO] WORLDINFO_ENTRIES_LOADED handler error:', e);
        }
    };
    eventSource.on(event_types.WORLDINFO_ENTRIES_LOADED, handler);

    const chatChangedHandler = () => {
        EXTENSION_STATE.currentSpeakingCharacter = null;  // Clear character override state on chat change
        stopJevGeneration();
        adaptiveCueCache.clear();
        adaptiveCueScope = null;
        adaptivePlanCache.clear();
        adaptivePlanScope=null;
        jevDecisionCache.clear();
        metricsCurrent?.ledger.clear();metricsCurrent=null;metricsHistory=[];
        lastJevReport = null;
        syncJevTopBar();
    };

    // Group chat character override handler
    const groupMemberDraftedHandler = (chId) => {
        const previous=EXTENSION_STATE.currentSpeakingCharacter;
        // Clear any stale state first, then set current speaking character
        EXTENSION_STATE.currentSpeakingCharacter = null;

        if (chId !== undefined && chId !== null && characters && characters[chId]) {
            const character = characters[chId];
            const characterName = (character?.avatar?.replace(/\.[^/.]+$/, '') || character?.name || null);
            EXTENSION_STATE.currentSpeakingCharacter = characterName;
        }
        if(previous!==EXTENSION_STATE.currentSpeakingCharacter){
            stopJevGeneration();
            metricsCurrent?.ledger.clear();metricsCurrent=null;metricsHistory=[];
            lastJevReport=null;
            adaptiveCueCache.clear();adaptiveCueScope=null;
            adaptivePlanCache.clear();adaptivePlanScope=null;
            jevDecisionCache.clear();
        }
        syncJevTopBar();
    };

    eventSource.on(event_types.CHAT_CHANGED, chatChangedHandler);
    eventSource.on(event_types.GROUP_MEMBER_DRAFTED, groupMemberDraftedHandler);
    eventSource.on(event_types.GENERATION_STARTED, startJevGeneration);
    eventSource.on(event_types.GENERATION_STOPPED, onJevStopped);
    eventSource.on(event_types.GENERATION_ENDED, finishJevGeneration);
    // Filter only a verified native vector receipt before the host consumes
    // its existing activation event. No custom event or polling.
    if (typeof eventSource.makeFirst === 'function') {
        eventSource.makeFirst(event_types.WORLDINFO_FORCE_ACTIVATE, rememberForcedEntries);
    } else {
        eventSource.on(event_types.WORLDINFO_FORCE_ACTIVATE, rememberForcedEntries);
    }
    eventSource.on(event_types.WORLD_INFO_ACTIVATED, recordJevActivated);
    eventSource.on(event_types.GENERATE_AFTER_DATA, guardUnpreparedJevReply);
    globalThis.stlo_jevInterceptor = stloJevInterceptor;
    try{installMemoryMetricsBridge();}catch(error){stloDebug('Optional metrics bridge:',error);}
    // Optional, event-driven UI contract; no companion dependency or polling.
    globalThis.STLOTopBar=Object.freeze({sync:syncJevTopBar});
    globalThis.STLOMemoryBudget=Object.freeze({apiVersion:1,onMemoriesSaved:applyMemoryBookBudgets});

    // Track for cleanup
    eventListeners.push(
        { source: eventSource, event: event_types.WORLDINFO_ENTRIES_LOADED, handler: handler },
        { source: eventSource, event: event_types.CHAT_CHANGED, handler: chatChangedHandler },
        { source: eventSource, event: event_types.GROUP_MEMBER_DRAFTED, handler: groupMemberDraftedHandler },
        { source: eventSource, event: event_types.GENERATION_STARTED, handler: startJevGeneration },
        { source: eventSource, event: event_types.GENERATION_STOPPED, handler: onJevStopped },
        { source: eventSource, event: event_types.GENERATION_ENDED, handler: finishJevGeneration },
        { source: eventSource, event: event_types.WORLDINFO_FORCE_ACTIVATE, handler: rememberForcedEntries },
        { source: eventSource, event: event_types.WORLD_INFO_ACTIVATED, handler: recordJevActivated },
        { source: eventSource, event: event_types.GENERATE_AFTER_DATA, handler: guardUnpreparedJevReply }
    );
}



let stloStylesReady;

function installStloModalStyles() {
    if (!stloStylesReady) {
        stloStylesReady = import('./stloUiStyles.mjs').then(({ popupStyles }) => {
            if (document.getElementById('stlo-modal-styles')) return;
            const style = document.createElement('style');
            style.id = 'stlo-modal-styles';
            style.textContent = popupStyles;
            document.head.appendChild(style);
        }).catch(error => {
            stloStylesReady = null;
            stloDebug('STLO popup styles:', error);
        });
    }
    return stloStylesReady;
}

/**
 * Use the same character lorebook links as the Lorebook Manager:
 * the character's primary world and its additional character lorebooks.
 * Global and chat lorebooks are not included in the default filter.
 * No active character means all lorebooks are available.
 */
function getCurrentCharacterLinkedLorebooks(characterId = this_chid) {
    if (characterId === undefined || characterId === null) return null;
    const character = characters?.[characterId];
    if (!character) return null;

    const books = new Set();
    const primary = character.data?.extensions?.world;
    if (typeof primary === 'string' && primary.trim()) books.add(primary);

    let fileName = '';
    try {
        fileName = getCharaFilename(characterId);
    } catch (error) {
        console.warn('🦥 STLO', '[STLO] Could not resolve character filename for linked lorebooks:', error);
    }

    const charLore = Array.isArray(world_info?.charLore)
        ? world_info.charLore.find(item => item?.name === fileName)
        : null;
    for (const name of Array.isArray(charLore?.extraBooks) ? charLore.extraBooks : []) {
        if (typeof name === 'string' && name.trim()) books.add(name);
    }
    return books;
}

function managerBookScope(context = getContext()) {
    if (context.groupId != null) return 'group:' + context.groupId;
    const avatar = getJevCharacterAvatar(context);
    return avatar ? 'character:' + avatar : 'unassigned';
}

// Build manager membership only from native connection names, never saved metadata.
function getManagerBookContext(context = getContext()) {
    const linked = new Set();
    if (context.groupId != null) {
        const group = context.groups?.find(item => String(item.id) === String(context.groupId));
        for (const avatar of group?.members ?? []) {
            const id = characters.findIndex(character => character.avatar === avatar);
            if (id >= 0) for (const name of getCurrentCharacterLinkedLorebooks(id) ?? []) linked.add(name);
        }
    } else {
        for (const name of getCurrentCharacterLinkedLorebooks() ?? []) linked.add(name);
    }
    return {scope:managerBookScope(context), linked};
}

/** Open the current character/group manager. */
async function openLorebookBudgetFromMenu() {
    return openStloSettings();
}

let stloSettingsDialog = null;

async function openStloSettings(initialTab = 'budget', worldName = null) {
    await installStloModalStyles();
    if (stloSettingsDialog) {
        stloSettingsDialog.showTab(initialTab, worldName);
        return stloSettingsDialog.closed;
    }
    const root = reportNode(null, 'div', 'stlo-settings');
    const header = reportNode(root, 'div', 'stlo-settings-header');
    const titleGroup = reportNode(header, 'div', 'stlo-title-group');
    const title = reportNode(titleGroup, 'h3', 'stlo-settings-title', slothToastTitle());
    title.id = 'stlo-settings-title';
    const headerActions = reportNode(header, 'div', 'stlo-header-actions');
    const recommendRow = reportNode(headerActions, 'div', 'stlo-modal-ui stlo-recommend-row');
    recommendRow.innerHTML = `<button type="button" class="menu_button stlo-recommended"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span data-i18n="stlo.recommended.label">Recommended settings</span></button>`;
    applyStloLocale(recommendRow);
    recommendRow.querySelector('.stlo-recommended').onclick = openRecommendedSettings;
    const guide = reportNode(titleGroup, 'button', 'stlo-guide-button');
    guide.type = 'button';
    guide.setAttribute('aria-label', guide.title = /^ko/i.test(stloDisplayLocale()) ? '사용 안내' : 'User guide');
    guide.innerHTML = '<i class="fa-solid fa-circle-question" aria-hidden="true"></i>';
    guide.onclick = () => openQuickGuide(currentTab);
    const tabs = reportNode(root, 'div', 'stlo-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-labelledby', title.id);
    const entries = [
        ['budget', translate('Budget', 'stlo.tabs.budget')],
        ['jev', translate('Jev recall', 'stlo.tabs.jev')],
        ['report', translate('Search results', 'stlo.tabs.report')],
    ];
    const listeners = [];
    const views = new Map();
    let active = true;
    let currentTab;
    let closePrompt = false;
    let reportView;
    let reportSnapshot;
    let overview;
    let disposeHelp;
    let footerSaving = false;
    let recommendationBusy = false, stagedRecommendation = null;
    const footerSave = reportNode(null, 'button', 'menu_button stlo-footer-save', translate('Save Settings', 'stlo.modal.save.ok'));
    footerSave.type = 'button';
    footerSave.disabled = true;
    const pendingViews = () => ['budget', 'jev'].map(key => [key, views.get(key)?.handle])
        .filter(([key, handle]) => key === 'budget' ? handle?.hasUnsavedChanges?.() : handle?.isDirty?.());
    function syncFooter() {
        const pending = pendingViews();
        footerSave.disabled = footerSaving || recommendationBusy || !pending.length || pending.some(([, handle]) => !handle.canSave?.());
    }
    footerSave.addEventListener('click', async () => {
        if (footerSave.disabled || footerSaving || recommendationBusy) return;
        if(stagedRecommendation && !sameRecommendedPlan(stagedRecommendation,currentRecommendation())) {
            toastr.warning(recommendText("Context, chat or assigned books changed. Reopen the manager and review recommendations again.","changed"),slothToastTitle()); return;
        }
        const previousTab = currentTab;
        footerSaving = true;
        syncFooter();
        try {
            for (const [key, handle] of pendingViews()) {
                showTab(key);
                if (await handle.save() !== true) return;
            }
            stagedRecommendation=null;
            showTab(previousTab);
            toastr.success(translate('Settings saved.', 'stlo.jev.settingsSaved'), slothToastTitle());
        } finally {
            footerSaving = false;
            syncFooter();
        }
    });

    const recommendText=(fallback,key)=>translate(fallback,"stlo.recommended."+key);
    // Only a click/confirmation/save calls this snapshot; no generation hook, observer or polling.
    function currentRecommendation() {
        const contextSize=Number(getMaxContextSize());
        const {scope,linked}=getManagerBookContext();
        const roles=readSlothBudgetRoles(globalThis.STMBSlothBudget);
        return makeRecommendedPlan({contextSize,scope,linked,chatId:getCurrentChatId(),roles,jev:HAS_WORLDINFO_SCAN_DONE,
            available:world_names,calculateTotal:calculateTotalWIBudget});
    }
    async function openRecommendedSettings() {
        if(!active||recommendationBusy||footerSaving||closePrompt)return;
        const budgetView=views.get("budget"), jevView=views.get("jev");
        const hasDraft=()=>pendingViews().length>0||budgetView.handle?.isBusy?.()||jevView?.handle?.isBusy?.();
        const warn=(fallback,key)=>toastr.warning(recommendText(fallback,key),slothToastTitle());
        if(hasDraft()){warn("Save or discard your existing edits before applying recommendations.","busy");return;}
        recommendationBusy=true; syncFooter();
        try{
            // A report-first visit can reach Jev without opening Budget.
            const budget = budgetView.handle ??= mountLorebookBudget(budgetView.panel, null, syncFooter);
            const plan=currentRecommendation();
            if(!plan||!await budget.prepareRecommendation(plan)){warn("The current context or target book settings are unavailable. Reopen the manager and try again.","unavailable");return;}
            if(!active||hasDraft()||!sameRecommendedPlan(plan,currentRecommendation())){warn("Context, chat or assigned books changed. Reopen the manager and review recommendations again.","changed");return;}
            const panel=reportNode(null,"div","stlo-confirm-panel stlo-recommend-panel");
            const heading=reportNode(panel,"div","stlo-recommend-heading");
            reportNode(heading,"h3","",recommendText("Recommended settings","label"));
            const help=reportNode(heading,"details","stlo-recommend-help");
            const helpToggle=reportNode(help,"summary","","i");
            helpToggle.setAttribute("aria-label",translate("Show help","stlo.ui.showHelp"));
            const helpBody=reportNode(help,"div","stlo-recommend-help-body");
            if(plan.jev)reportNode(helpBody,"p","",recommendText("Jev reads messages and lore without a character limit. The built-in Balanced prompt is selected; saved custom prompts, connection and on/off settings are kept.","jevNote"));
            reportNode(helpBody,"p","",recommendText("A book can use up to its cap; unused total budget is available to other books. Existing protection and budget exemptions stay.","limits"));
            reportNode(helpBody,"p","",recommendText("With both Nexus and Memory linked to this character, use 20% up to 22,000 tokens and 6,000 per linked book. Otherwise use 10% up to 10,000 and keep individual budgets. Priority: Nexus 4, Memory 2.","worldHint"));
            reportNode(panel,"p","stlo-recommend-caption",recommendText("After applying, press Save Settings.","preview"));
            const row=(label,value)=>{const line=reportNode(panel,"div","stlo-recommend-preview-row");reportNode(line,"span","",label);reportNode(line,"strong","",value);};
            const num=n=>Number(n).toLocaleString(stloDisplayLocale());
            const change=(a,b)=>a===b?String(b):String(a)+" → "+String(b);
            const previous=budget.recommendationValues(plan);
            reportNode(panel,"h4","stlo-recommend-section",translate("Budget","stlo.tabs.budget"));
            row(translate("Context budget (%)","stlo.budget.percent"),change(previous.percent+"%",plan.percent+"%"));
            row(translate("Budget cap (tokens)","stlo.budget.cap"),change(num(previous.cap),num(plan.cap)));
            row(translate("Total lorebook budget","stlo.budget.total"),change(num(previous.total),num(plan.total)));
            for(const book of plan.books){
                const label=(book.role==="nexus"?"Nexus · ":"Memory · ")+book.name;
                const before=previous.books[book.name];
                row(label,change(before.budget,num(book.budget))+" · "+translate("Priority score","stlo.priority.label")+" "+change(before.priority,book.priority));
            }
            if(plan.jev){
                reportNode(panel,"h4","stlo-recommend-section",translate("Jev recall","stlo.tabs.jev"));
                row(translate("Total Jev injection budget (tokens)","stlo.jev.budget"),change(num(normalizeJevBudget(extension_settings[EXTENSION_NAME]?.jevBudget)),num(plan.jev.budget)));
                const opts=getJevOptions();
                const selection=opts.prompt?recommendText("Custom prompt","customPrompt"):translate(({strict:"Strict",cautious:"Cautious",balanced:"Balanced",generous:"Generous"})[opts.preset],"stlo.jev."+opts.preset);
                const options=reportNode(panel,"div","stlo-recommend-options");
                const option=(label,value)=>{
                    const item=reportNode(options,"div","stlo-recommend-option");
                    reportNode(item,"small","",label);
                    reportNode(item,"strong","",value);
                };
                option(translate("Default selection style","stlo.jev.preset"),change(selection,translate("Balanced","stlo.jev.balanced")));
                option(translate("Bonus","stlo.jev.bonus"),change(opts.bonus?"ON":"OFF","ON"));
                option(recommendText("Review scope","scope"),change(translate(({all:"All entries",filtered:"Search candidates",adaptive:"Adaptive"})[opts.mode],"stlo.jev."+({all:"modeAll",filtered:"modeFiltered",adaptive:"modeAdaptive"})[opts.mode]),translate("All entries","stlo.jev.modeAll")));
                option(recommendText("Reading method","reading"),change(translate(({"summary":"Summary","two-stage":"Summary, then full text"})[opts.readingMode]||"Full text","stlo.jev."+({"summary":"readingModeSummary","two-stage":"readingModeTwoStage"}[opts.readingMode]||"readingModeFull")),translate("Full text","stlo.jev.readingModeFull")));
                const noLimit=recommendText("No limit","noLimit");
                const currentLimits=opts.messageLength||opts.loreLength ? [opts.messageLength,opts.loreLength].map(n=>n?num(n):noLimit).join(" / ") : noLimit;
                option(recommendText("Reading character limits","readLimits"),change(currentLimits,noLimit));
                option(translate("Partial injection (experimental)","stlo.jev.partial"),change(opts.partialInjection?"ON":"OFF","OFF"));
            }
            reportNode(panel,"small","stlo-recommend-caption",recommendText("Other lorebook settings stay unchanged.","otherBooks"));
            const confirmation=markStloPopup(new Popup(panel,POPUP_TYPE.CONFIRM,"",{allowVerticalScrolling:true,okButton:recommendText("Apply recommendations","apply"),cancelButton:translate("Cancel","stlo.jev.promptCancel")}),"compact");
            confirmation.dlg.classList.add("stlo-recommend-popup");
            const result=await confirmation.show();
            if(result!==1&&result!==true)return;
            if(!active||hasDraft()||!sameRecommendedPlan(plan,currentRecommendation())||!await budget.prepareRecommendation(plan)){warn("Context, chat or assigned books changed. Reopen the manager and review recommendations again.","changed");return;}
            if(!active||hasDraft()||!sameRecommendedPlan(plan,currentRecommendation())){warn("Context, chat or assigned books changed. Reopen the manager and review recommendations again.","changed");return;}
            if(plan.jev){
                if(!jevView.handle)jevView.handle=mountJevSettings(jevView.panel,listeners,()=>active,syncFooter);
                if(!jevView.handle.canStageRecommendation?.()){warn("Resolve the current Jev connection or unsaved edits before applying recommendations.","jevBlocked");return;}
            }
            // Stage through the existing controls and existing Save Settings path.
            if(plan.jev&&!jevView.handle.stageRecommendation(plan.jev))return;
            budget.stageRecommendation(plan);
            stagedRecommendation=plan;
            if(pendingViews().length)toastr.info(recommendText("Recommendations prepared. Press Save Settings to apply.","draft"),slothToastTitle());
            else {stagedRecommendation=null;toastr.info(recommendText("The recommended values are already set.","already"),slothToastTitle());}
        }catch(error){console.warn("🦥 STLO","Could not prepare recommended settings",error);warn("The current context or target book settings are unavailable. Reopen the manager and try again.","unavailable");}
        finally{recommendationBusy=false;syncFooter();}
    }

    function updateReport(force = false) {
        const next = currentJevReport();
        if (force || reportSnapshot !== next) {
            reportSnapshot = next;
            disposeHelp?.hide();
            renderJevReport(reportView, () => {
                updateReport(true);
                reportView.querySelector('.stlo-report-toolbar button')?.focus();
            });
        }
    }

    function showTab(tab, book = null) {
        const budgetView = views.get('budget');
        if (tab === 'budget' && budgetView?.handle && !budgetView.handle.isCurrent()) {
            if (budgetView.handle.isBusy() || budgetView.handle.hasUnsavedChanges()) return;
            budgetView.handle.dispose();
            budgetView.handle = null;
        }
        if (active && currentTab === tab && !book && (tab !== 'budget' || budgetView?.handle)) {
            if (tab === 'report') updateReport();
            if (tab === 'budget') budgetView?.handle?.refreshGlobalBudget?.();
            if (tab === 'jev') updateStloJevGlobalBudget(root);
            return;
        }
        const previous = views.get(currentTab);
        const next = views.get(tab);
        if (!next || !active) return;
        if (previous !== next && previous) {
            disposeHelp?.hide();
            previous.button.setAttribute('aria-selected', 'false');
            previous.button.tabIndex = -1;
            previous.panel.hidden = true;
        }
        currentTab = tab;
        recommendRow.hidden = tab === 'report';
        next.button.setAttribute('aria-selected', 'true');
        next.button.tabIndex = 0;
        next.panel.hidden = false;
        if (tab === 'budget') {
            if (!next.handle) next.handle = mountLorebookBudget(next.panel, book, syncFooter);
            else if (book) void next.handle.openBook(book);
            next.handle.refreshGlobalBudget?.();
        } else if (tab === 'jev') {
            if (!next.handle) next.handle = mountJevSettings(next.panel, listeners, () => active, syncFooter);
            updateStloJevGlobalBudget(root);
        } else {
            if (!reportView) {
                overview = reportNode(next.panel, 'div', 'stlo-report-view');
                reportView = reportNode(overview, 'div', 'stlo-jev-report');
            }
            updateReport();
        }
        syncFooter();
    }

    for (const [key, label] of entries) {
        const button = reportNode(tabs, 'button', 'stlo-tab', label);
        button.type = 'button';
        button.id = `stlo-tab-${key}`;
        button.dataset.tab = key;
        button.tabIndex = -1;
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-selected', 'false');
        const panel = reportNode(root, 'div', 'stlo-panel');
        panel.id = `stlo-panel-${key}`;
        panel.hidden = true;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', button.id);
        button.setAttribute('aria-controls', panel.id);
        views.set(key, { button, panel });
    }
    tabs.onclick = event => {
        const key = event.target.closest('[data-tab]')?.dataset.tab;
        if (key) showTab(key);
    };
    tabs.onkeydown = event => {
        const index = entries.findIndex(([key]) => key === event.target.dataset.tab);
        if (index < 0) return;
        const offsets = { ArrowLeft: -1, ArrowRight: 1 };
        const offset = offsets[event.key];
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? entries.length - 1 :
            offset ? (index + offset + entries.length) % entries.length : null;
        if (next === null) return;
        event.preventDefault();
        showTab(entries[next][0]);
        views.get(entries[next][0]).button.focus();
    };

    mountSlothDebugPanel(headerActions, slothDebug, {getPopup:()=>({Popup,POPUP_TYPE}),getLocale:()=>getCurrentLocale(),iconOnly:true});
    const popup = new Popup(root, POPUP_TYPE.TEXT, '', {
        okButton: translate('Close without saving', 'stlo.tabs.closeWithoutSave'),
        leftAlign: true,
        allowVerticalScrolling: true,
        async onClosing() {
            const budget = views.get('budget').handle;
            const jev = views.get('jev').handle;
            if (footerSaving || recommendationBusy || closePrompt || budget?.isBusy?.() || jev?.isBusy?.()) return false;
            if (!budget?.hasUnsavedChanges?.() && !jev?.isDirty?.()) return true;
            closePrompt = true;
            try {
                const message = reportNode(null, 'p', 'stlo-confirm-panel', translate('Discard unsaved changes in this window?', 'stlo.tabs.discard'));
                const result = await markStloPopup(new Popup(message, POPUP_TYPE.CONFIRM, '', {
                    okButton: translate('Discard changes', 'stlo.tabs.discardButton'),
                    cancelButton: translate('Keep editing', 'stlo.tabs.keepEditing'),
                }), 'compact').show();
                return result === 1 || result === true;
            } finally {
                closePrompt = false;
            }
        },
        onClose() {
            active = false;
            disposeHelp?.dispose();
            for (const view of views.values()) view.handle?.dispose?.();
            removeModalListeners(listeners);
            stloSettingsDialog = null;
        },
    });
    popup.dlg.classList.add('stlo-settings-popup');
    const controls = popup.dlg.querySelector('.popup-controls');
    if (controls) {
        controls.prepend(footerSave);
    } else {
        root.append(footerSave);
    }
    showTab(initialTab, worldName);
    const closed = popup.show();
    stloSettingsDialog = { showTab, closed };
    disposeHelp = setupStloInfoPopups(root);
    return closed;
}

/** Add the unified STLO entry to SillyTavern's extensions menu. */
function addLorebookBudgetMenuItem() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu || document.getElementById('stlo_budget_menu_item')) return;
    // Keep the original native extension-menu row, not a styled HTML button.
    const container = document.createElement('div');
    container.className = 'extension_container';
    const item = document.createElement('div');
    item.id = 'stlo_budget_menu_item';
    item.className = 'list-group-item flex-container flexGap5 interactable';
    const icon = document.createElement('div');
    icon.className = 'fa-solid fa-scale-balanced extensionsMenuExtensionButton';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = translate('Lorebook Budget Management', 'stlo.menu.budget');
    item.append(icon, label);
    item.addEventListener('click', openLorebookBudgetFromMenu);
    container.appendChild(item);
    menu.appendChild(container);
}

/**
 * Per-lorebook vector score thresholds require separate native queries when
 * different thresholds are active. The upstream query-multi API does not return
 * similarity scores, so results are merged deterministically and capped at the
 * *single global* Max Entries value (round-robin by lorebook, in result order).
 * No override = no extra vector network request. Other vector queries are untouched.
 */
let vectorCollectionNames = [];
let vectorWorldByCollection = new Map();

function getVectorWorldByCollection() {
    const names = Array.isArray(world_names) ? world_names : [];
    // Compare values, not just array identity/length: a host or another
    // extension may rename or replace a name in place.
    if (names.length === vectorCollectionNames.length
        && names.every((name, index) => name === vectorCollectionNames[index])) return vectorWorldByCollection;
    vectorCollectionNames = [...names];
    vectorWorldByCollection = new Map(
        names.filter(name => typeof name === 'string')
            .map(name => ['world_' + getStringHash(name), name])
    );
    return vectorWorldByCollection;
}

function getCachedVectorThreshold(world, fallback) {
    try {
        // Read only the relevant scalar fields. getLorebookSettings clones all
        // per-character settings; the vector wrapper never mutates them.
        const settings = world && worldInfoCache.has(world) ? getCachedLorebook(world)?.[EXTENSION_NAME] : null;
        const value = settings?.vectorThreshold;
        if (settings?.vectorThresholdEnabled === true
            && typeof value === 'number' && Number.isFinite(value)
            && value >= 0 && value <= 1) return value;
    } catch (error) {
        console.error('🦥 STLO', 'Error reading cached STLO vector threshold:', error);
    }
    return fallback;
}

// ST flattens native query hashes across collections before activating.
// Capture only the result already read by the native interceptor.
function vectorScanBody(entry) {
    const raw = typeof entry.content === 'string' ? entry.content : '';
    if (!raw.startsWith('@@')) return raw;
    const lines = raw.split('\n');
    const firstBody = lines.findIndex(line => !line.startsWith('@@'));
    return firstBody < 0 ? raw : lines.slice(firstBody).join('\n');
}

function attachNativeVectorReceipt(response, pass, groups, groupHits = null) {
    if (!pass?.snapshot || !response?.ok || typeof response.json !== 'function') return response;
    const json = response.json.bind(response);
    try {
        response.json = async (...args) => {
            const data = await json(...args);
            if (nativeVectorPass === pass) {
                const hashes = new Set(Object.values(data || {}).flatMap(item => Array.isArray(item?.hashes) ? item.hashes : []));
                if (hashes.size) pass.receipt = { hashes, groups, groupHits };
            }
            return data;
        };
    } catch { /* Keep native behavior if this response cannot be wrapped. */ }
    return response;
}

function restrictNativeVectorActivations(entries) {
    const pass = nativeVectorPass;
    const receipt = pass?.receipt;
    if (!receipt || !Array.isArray(entries) || !entries.length) return;
    const current = isCurrentJev(pass.run);
    if (current && !receipt.groupHits) return;
    // Match the complete native payload, not just hashes. Leave other
    // extensions' force-activation events and uncertain receipts untouched.
    const expected = new Map();
    let size = 0;
    for (const entry of pass.snapshot ?? []) {
        const body = vectorScanBody(entry);
        if (!receipt.hashes.has(getStringHash(body))) continue;
        const key = JSON.stringify([entry.world, entry.uid, body]);
        expected.set(key, (expected.get(key) ?? 0) + 1);
        size++;
    }
    if (size !== entries.length) return;
    for (const entry of entries) {
        if (!Array.isArray(entry?.decorators) || !Number.isFinite(entry.hash)) return;
        const key = JSON.stringify([entry.world, entry.uid, entry.content]);
        const count = expected.get(key) ?? 0;
        if (!count) return;
        expected.set(key, count - 1);
    }
    pass.receipt = null;
    if (!current) { entries.length = 0; return; }
    // Preserve native same-threshold semantics. A hash must have passed
    // the threshold group of its own queried collection.
    let write = 0;
    for (const entry of entries) {
        const id = 'world_' + getStringHash(entry.world);
        const threshold = receipt.groups.get(id);
        if (threshold !== undefined && !receipt.groupHits.get(threshold)?.has(getStringHash(entry.content))) continue;
        entries[write++] = entry;
    }
    entries.length = write;
}

function installPerLorebookVectorThresholds() {
    if (window.fetch.__stloPerLorebookThresholds) return;
    const nativeFetch = window.fetch.bind(window);
    const queryWorldVectors = async (input, init, request) => {
        const worldByCollection = getVectorWorldByCollection();
        const originalThreshold = Number.isFinite(Number(request.threshold))
            ? Number(request.threshold) : 0;
        const groups = new Map();
        const thresholds = new Map();
        const pass = typeof nativeVectorPass === 'undefined' ? null : nativeVectorPass;
        for (const id of request.collectionIds) {
            const world = worldByCollection.get(id);
            const threshold = getCachedVectorThreshold(world, originalThreshold);
            thresholds.set(id, threshold);
            if (!groups.has(threshold)) groups.set(threshold, []);
            groups.get(threshold).push(id);
        }

        // If all active lorebooks share one threshold, preserve exactly one
        // native request even if they explicitly set the same value.
        if (groups.size === 1) {
            const threshold = groups.keys().next().value;
            const response = await (threshold === originalThreshold
                ? nativeFetch(input, init)
                : nativeFetch(input, { ...init, body: JSON.stringify({ ...request, threshold }) }));
            return attachNativeVectorReceipt(response, pass, thresholds);
        }

        const results = await Promise.all(
            Array.from(groups, async ([threshold, collectionIds]) => {
                return nativeFetch(input, {
                    ...init,
                    body: JSON.stringify({ ...request, collectionIds, threshold }),
                });
            })
        );
        const failed = results.find(response => !response.ok);
        if (failed) return failed;

        const allById = new Map();
        for (const response of results) {
            const json = await response.json();
            for (const [id, data] of Object.entries(json || {})) {
                allById.set(id, data);
            }
        }

        // A merged response must never exceed Vector Storage's global topK.
        // Backend responses omit similarity scores, so we cannot reproduce
        // cross-book score ranking; distribute available hits by rank instead.
        const max = Math.max(1, Math.trunc(Number(request.topK) || 10));
        const collections = request.collectionIds.map(id => {
            const result = allById.get(id) || {};
            return { id, hashes: Array.isArray(result.hashes) ? result.hashes : [],
                metadata: Array.isArray(result.metadata) ? result.metadata : [], next: 0 };
        });
        const merged = {};
        const hashesUsed = new Set();
        let selectedCount = 0;
        let progressed = true;
        while (selectedCount < max && progressed) {
            progressed = false;
            for (const c of collections) {
                if (selectedCount >= max) break;
                while (c.next < c.hashes.length) {
                    const index = c.next++;
                    const hash = c.hashes[index];
                    if (hashesUsed.has(hash)) continue;
                    progressed = true;
                    hashesUsed.add(hash);
                    if (!merged[c.id]) merged[c.id] = { hashes: [], metadata: [] };
                    merged[c.id].hashes.push(hash);
                    merged[c.id].metadata.push(c.metadata[index] ?? {});
                    selectedCount++;
                    break;
                }
            }
        }

        const response = new Response(JSON.stringify(merged), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
        if (!pass?.snapshot) return response;
        const groupHits = new Map([...groups].map(([threshold, ids]) => [threshold,
            new Set(ids.flatMap(id => Array.isArray(allById.get(id)?.hashes) ? allById.get(id).hashes : []))]));
        return attachNativeVectorReceipt(response, pass, thresholds, groupHits);
    };
    const wrappedFetch = (input, init) => {
        if (typeof input !== 'string'
            || (input !== '/api/vector/query-multi' && !input.startsWith('/api/vector/query-multi?'))
            || !init || typeof init.body !== 'string') {
            return nativeFetch(input, init);
        }

        let request;
        try {
            request = JSON.parse(init.body);
        } catch {
            return nativeFetch(input, init);
        }
        const ids = request?.collectionIds;
        if (!Array.isArray(ids) || !ids.length || !ids.every(id => typeof id === 'string' && id.startsWith('world_'))) {
            return nativeFetch(input, init);
        }
        return queryWorldVectors(input, init, request);
    };
    wrappedFetch.__stloPerLorebookThresholds = true;
    window.fetch = wrappedFetch;
}

/**
 * Handle the WORLDINFO_ENTRIES_LOADED event to apply our sorting
 * @param {Object} eventData - Contains globalLore, characterLore, chatLore, personaLore arrays
 */
function loreArrays(data) {
    return ['globalLore', 'characterLore', 'chatLore', 'personaLore'].map(key =>
        Array.isArray(data[key]) ? data[key] : (data[key] = []));
}

function nativeLoreOrder(data) {
    const [global, character, chat, persona] = loreArrays(data);
    const byOrder = (a, b) => (b?.order ?? 100) - (a?.order ?? 100);
    const sorted = list => list.slice().sort(byOrder);
    const strategy = typeof world_info_character_strategy === 'undefined' ? 0 : Number(world_info_character_strategy);
    const modes = typeof world_info_insertion_strategy === 'undefined' ? { character_first:1, global_first:2 } : world_info_insertion_strategy;
    const rest = strategy === modes.character_first ? [...sorted(character), ...sorted(global)]
        : strategy === modes.global_first ? [...sorted(global), ...sorted(character)]
        : sorted([...global, ...character]);
    return [...sorted(chat), ...sorted(persona), ...rest];
}

function omitJevVectorCollections(data, run) {
    if (!run?.selection || run.options.mode !== 'all') return;
    const arrays = loreArrays(data);
    const managed = run.selection.worlds;
    const keepNative = new Set();
    const allVectorized = extension_settings.vectors?.enabled_for_all === true;
    // Special nonconstant entries can still need native vector activation.
    // Keep their entire book's collection, rather than deleting a subset
    // from the persistent vector index.
    for (const list of arrays) for (const entry of list) {
        if (managed.has(entry.world) && !entry.disable && !entry.constant && entry.content
            && (entry.vectorized || allVectorized) && (!isJevCandidate(entry, managed) || run.nativeOnly?.has(jevEntryKey(entry)))) keepNative.add(entry.world);
    }
    for (const list of arrays) {
        let write = 0;
        for (const entry of list) {
            if (!managed.has(entry.world) || keepNative.has(entry.world)) list[write++] = entry;
        }
        list.length = write;
    }
}

async function handleWorldInfoEntriesLoaded(eventData) {
    try {
        if (!eventData || typeof eventData !== 'object') return;
        // Keep the scan tied to the chat, speaker and Jev generation that
        // supplied its entries, including across asynchronous settings reads.
        const chatId = getCurrentChatId();
        const speaker = EXTENSION_STATE.currentSpeakingCharacter;
        const origin = jevGeneration;
        const pass = nativeVectorPass;
        // ST 1.19.1 provides no caller/source in this event. A native pass
        // performs one World Info entries load; do not claim every other
        // overlapping load or overwrite the first activation receipt.
        // Claim before awaiting so concurrent handlers cannot both claim.
        const ownsVectorLoad = Boolean(pass && !pass.scanClaimed);
        if (ownsVectorLoad) pass.scanClaimed = true;
        if (pass && pass.run !== origin && !origin?.selection) {
            if (ownsVectorLoad && typeof eventSource.makeFirst === 'function') pass.snapshot = loreArrays(eventData).flat();
            return;
        }
        const stillCurrent = () => chatId === getCurrentChatId() &&
            speaker === EXTENSION_STATE.currentSpeakingCharacter && origin === jevGeneration;
        if (!await applyPriorityOrdering(eventData, stillCurrent) || !stillCurrent()) {
            if (ownsVectorLoad && pass === nativeVectorPass && typeof eventSource.makeFirst === 'function')
                pass.snapshot = loreArrays(eventData).flat();
            return;
        }
        const run = jevGeneration;
        if (pass && pass === nativeVectorPass) {
            // Keep subsequent unowned loads intact. The first-load assumption
            // remains necessary on hosts without explicit scan origin.
            if (ownsVectorLoad && pass.run === run) {
                if (run?.enabled && isCurrentJev(run)) omitJevVectorCollections(eventData, run);
                if (typeof eventSource.makeFirst === 'function') pass.snapshot = loreArrays(eventData).flat();
            }
            return;
        }
        if (run?.preview && isCurrentJev(run) && !run.preview.entries) {
            run.preview.entries = structuredClone(nativeLoreOrder(eventData));
            run.preview.settings = new Map(EXTENSION_STATE.scanWorldSettings);
        }
        if (HAS_WORLDINFO_SCAN_DONE && run?.selection?.worlds.size && !run.preparing && !run.preview && isCurrentJev(run)) {
            const receipt = globalThis.STWII?.recordStloJevRecall;
            const appliedKeys = typeof receipt === 'function'||run.selection.excerpts?.size ? new Set() : null;
            const arrays = loreArrays(eventData);
            const [global, character, chat, persona] = arrays;
            const strategy = typeof world_info_character_strategy === 'undefined' ? 0 : Number(world_info_character_strategy);
            const modes = typeof world_info_insertion_strategy === 'undefined' ? { character_first:1, global_first:2 } : world_info_insertion_strategy;
            const byOrder = (a,b) => (b.order ?? 100) - (a.order ?? 100);
            if (strategy === modes.character_first || strategy === modes.global_first) {
                for (const list of arrays) {
                    list.sort(byOrder);
                    applyJevSelection(list, appliedKeys);
                }
            } else {
                // In evenly mode the core sorts both arrays together.
                const globalKeys = new Set(global.map(jevEntryKey));
                const combined = [...global, ...character].sort(byOrder);
                applyJevSelection(combined, appliedKeys);
                global.length = 0;
                character.length = 0;
                for (const entry of combined) (globalKeys.has(jevEntryKey(entry)) ? global : character).push(entry);
                for (const list of [chat, persona]) {
                    list.sort(byOrder);
                    applyJevSelection(list, appliedKeys);
                }
            }
            for (const list of arrays) for (const entry of list) {
                // Accepted keys already passed native-route eligibility.
                // Named outlets reserve budget just like other Jev picks.
                if (!run.selection.worlds.has(entry.world) || entry.disable || entry.ignoreBudget) continue;
                if (run.selection.accepted.has(jevEntryKey(entry))) {
                    entry.__stloReservedJev = true;
                    entry.ignoreBudget = true;
                }
            }
            // Optional display receipt, bound to this scan payload. Never alter
            // injection or fail a reply because a viewer is unavailable.
            if(run.selection.excerpts?.size)run.selection.excerptAppliedKeys=appliedKeys;
            if (typeof receipt==='function'&&appliedKeys) {
                try { receipt(eventData, appliedKeys); } catch { /* display only */ }
            }
        }
        // Older hosts lack a structured budget hook. Do not pre-disable
        // unactivated lore simply because the default global budget is finite.
    } catch (error) {
        typeof slothDebug !== "undefined" && slothDebug.record('budget.scan.failed', null, 'warning');
        console.warn('🦥 STLO', '[STLO] handleWorldInfoEntriesLoaded error:', error);
    }
}

function applyJevSelection(entries, appliedKeys = null) {
    const run = jevGeneration;
    if (!run?.selection || run.preparing || run.preview || !isCurrentJev(run)) return;
    applyJevRecall(entries, run.selection.worlds, run.selection.accepted, appliedKeys, run.nativeOnly, run.automaticLong);
}

let jevDirectKeySaving = null;

function getJevConnection() {
    const settings = extension_settings[EXTENSION_NAME];
    if (settings?.jevConnectionMode === 'direct') return getStoredTypeSafeJevConnection(settings.jevDirectSecretId);
    const profileId = settings?.jevProfileId;
    const profile = extension_settings.connectionManager?.profiles?.find(candidate => candidate?.id === profileId);
    return getJevProfileConnection(profile, getContext().customProviders?.apiVersion === 1);
}

function jevFailureReason(error) {
    if (error?.name === 'TimeoutError') return translate('Request timed out.', 'stlo.jev.timeout');
    if (error?.name === 'JevInputLimitError') return translate('The recent dialogue, background or one lore entry is too large for Jev. Reduce the recent message count or explicitly enable a reading limit.', 'stlo.jev.inputTooLarge');
    const message = String(error?.message ?? '');
    // Only show known safe, locally constructed messages and status codes.
    const unavailable = message.match(/^Jev is unavailable \((\d{3})\)\.$/);
    if (unavailable) return tKey('stlo.jev.unavailableHttp', 'Jev is unavailable (${0}).', unavailable[1]);
    if (message === 'No recent dialogue for Jev.') return translate(message, 'stlo.jev.noDialogue');
    if (message === 'Select a Jev connection profile.') return translate(message, 'stlo.jev.missingProfile');
    if (message === 'No saved TypeSafe key.') return translate('No saved key', 'stlo.jev.directKeyMissing');
    if (message === 'Jev did not return a decision for every candidate.' || message === 'NanoGPT did not return readable Jev decisions.' || message === 'NanoGPT did not complete the Jev request.' || message === 'TypeSafe did not complete the Jev request.' || message === 'TypeSafe did not return readable Jev decisions.') return translate('Invalid or incomplete Jev response.', 'stlo.jev.invalidResponse');
    return translate('Recall could not be completed.', 'stlo.jev.failureReason');
}
async function askJevRetry(run, error, retryAvailable = true) {
    await installStloModalStyles();
    if (!isCurrentJev(run)) return false;
    const reason = jevFailureReason(error);
    updateJevReport(run, { phase: 'retry', error: reason });
    const panel = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = translate('Jev memory recall failed', 'stlo.jev.failureTitle');
    const detail = document.createElement('p');
    detail.textContent = reason;
    const notice = document.createElement('p');
    notice.textContent = retryAvailable
        ? translate('Retry sends one additional Jev request. The RP reply has not been generated.', 'stlo.jev.retryNotice')
        : translate('The reply has not been generated. Cancel and try again after checking your settings.', 'stlo.jev.cancelNotice');
    panel.className = 'stlo-confirm-panel';
    title.className = 'stlo-dialog-heading';
    const icon = document.createElement('i');
    icon.className = 'fa-solid fa-triangle-exclamation';
    icon.setAttribute('aria-hidden', 'true');
    title.prepend(icon);
    detail.className = 'stlo-confirm-reason';
    panel.append(title, detail, notice);
    const popup = markStloPopup(new Popup(panel, POPUP_TYPE.CONFIRM, '', {
        okButton: retryAvailable ? translate('Retry Jev', 'stlo.jev.retryButton') : false,
        cancelButton: translate('Cancel reply', 'stlo.jev.cancelButton'),
        defaultResult: 0,
        allowVerticalScrolling: true,
    }), 'compact');
    const cancel = () => { void popup.completeCancelled(); };
    run.controller.signal.addEventListener('abort', cancel, { once: true });
    try {
        const result = await popup.show();
        return retryAvailable && result === 1 && isCurrentJev(run);
    } finally {
        run.controller.signal.removeEventListener('abort', cancel);
    }
}
function cancelJevReply(run, abort) {
    if (isCurrentJev(run)) {
        updateJevReport(run, { phase: 'cancelled' });
        // Prevent later interceptors and the main model; stop also clears ST's UI.
        abort(true);
        stopGeneration();
    } else {
        abort(true);
    }
}
async function abortJevPreparation(run, abort, error) {
    if (!isCurrentJev(run)) { abort(true); return; }
    typeof slothDebug !== "undefined" && slothDebug.record('jev.prepare.failed', null, 'warning');
    console.warn('🦥 STLO', '[STLO] Jev preparation failed:', error?.name ?? 'Error');
    try {
        await askJevRetry(run, error, false);
    } finally {
        cancelJevReply(run, abort);
    }
}
async function decideJevWithRetry(run, prepared, batches) {
    const queue = [...batches];
    const decisions = [];
    const progress=run.jevProgress??={completed:0,assessed:new Set(),partialQuestions:0,missingAnswers:0};
    const usage=run.metrics.usage;
    while (queue.length && isCurrentJev(run)) {
        const batch = queue[0];
        const connection = getJevConnection();
        // If the user changes provider in the retry dialog, replan only the
        // pending long batch. Never send long-context requests to NanoGPT.
        if (!batch.automaticLong && batch.longContext===true && connection && connection.provider!=='typesafe') {
            const normal=planJevRequests(batch.baseBatch??batch);
            queue.splice(0,1,...normal);
            updateJevReport(run,{plannedBatches:progress.completed+queue.length});
            continue;
        }
        try {
            if (!connection) throw Error(extension_settings[EXTENSION_NAME]?.jevConnectionMode === 'direct'
                ? 'No saved TypeSafe key.' : 'Select a Jev connection profile.');
            updateJevReport(run, { phase: 'running', error: null,
                requests: run.report.requests + 1,
                ...(batch.automaticLong ? {autoLongRequests:(run.report.autoLongRequests ?? 0)+1} : {}),
                estimatedInputTokens: (run.report.estimatedInputTokens ?? 0) + batch.estimatedTokens,
                inputChars: (run.report.inputChars ?? 0) + JSON.stringify(batch.body).length,
            });
            const start = performance.now();
            let result;
            try {
                const signal = AbortSignal.any([run.controller.signal, AbortSignal.timeout(batch.longContext===true?120000:60000)]);
                result = await requestJevRecall(batch, connection, getRequestHeaders(), signal, undefined, true);
            } finally {
                updateJevReport(run, { requestMs: run.report.requestMs + Math.round(performance.now() - start) });
            }
            if (!isCurrentJev(run)) return null;
            if (batch.automaticLong) run.automaticLong = true;
            decisions.push(...result.decisions);
            progress.partialQuestions+=batch.partialPlans?.size??0;
            queue.shift();
            progress.completed++;
            progress.missingAnswers+=result.unresolved?.length??0;
            for (const key of result.unresolved ?? []) (run.unresolved ??= new Set()).add(key);
            for(const key of batch.candidates.values())if(!run.unresolved?.has(key))progress.assessed.add(key);
            usage.add(result);
            updateJevReport(run, {
                completedBatches: progress.completed,
                ...(run.options.partialInjection===true?{partialQuestions:progress.partialQuestions}:{}),
                assessed:progress.assessed.size,
                unassessed: run.report.candidates - progress.assessed.size,
                ...usage.summary(),
            });
        } catch (error) {
            if (!isCurrentJev(run)) return null;
            if (batch.automaticLong) {
                // A failed automatic rescue must neither retry nor veto native triggers.
                for (const key of batch.candidates.values()) run.unresolved.add(key);
                progress.missingAnswers += batch.candidates.size;
                queue.shift();
                continue;
            }
            if (error?.name === 'JevInputLimitError') {
                // Excerpt questions are optional. Prefer the unchanged base
                // request over splitting/retrying solely for an excerpt.
                if(batch.baseBatch){queue[0]=batch.baseBatch;continue;}
                const smaller = splitJevBatch(batch,error.questionId);
                if (smaller.length && batch.candidates.has(error.questionId)) {
                    run.unresolved.add(batch.candidates.get(error.questionId));
                }
                if (!smaller.length) {
                    if (batch.candidates.size!==1 || prepared.candidates.size===1) throw error;
                    (run.unresolved ??= new Set()).add(batch.candidates.values().next().value);
                    queue.shift();
                    updateJevReport(run,{plannedBatches:progress.completed+queue.length});
                    continue;
                }
                // Only an explicit provider size rejection can cause an
                // automatic split. Ordinary errors require user approval.
                queue.splice(0, 1, ...smaller);
                updateJevReport(run, { plannedBatches: progress.completed + queue.length });
                continue;
            }
            if (!await askJevRetry(run, error)) return null;
        }
    }
    if(queue.length||!isCurrentJev(run))return null;
    return decisions;
}

function recordJevDecisions(run,prepared,decisions){
    for(const item of decisions)run.metrics.selected.set(item.key,{decision:'include',score:Number.isFinite(item.score)?item.score:null,
        source:run.candidateSources?.get(item.key)??(run.options.mode==='filtered'?'native':'all')});
    if(run.options.partialInjection===true){
        run.excerpts=new Map(decisions.filter(item=>item.excerpt).map(item=>[item.key,item.excerpt]));
        updateJevReport(run,{partialSelected:run.excerpts.size});
    }
    return rankJevDecisions(prepared, decisions);
}

// The optional filtered mode uses a native dry scan after the existing vector
// interceptor. The scan event exposes matched candidates before its budget
// loop, even when some are not ultimately activated. No extra vector query.
async function collectNativeJevCandidates(run, chat, contextSize, type) {
    const context = getContext();
    const prompts = context.extensionPrompts;
    const oldNote = prompts?.[NOTE_MODULE_NAME] ? { ...prompts[NOTE_MODULE_NAME] } : undefined;
    const hadNote = Boolean(prompts && Object.hasOwn(prompts, NOTE_MODULE_NAME));
    const meta = context.chatMetadata;
    const hadTimed = Boolean(meta && Object.hasOwn(meta, 'timedWorldInfo'));
    const oldTimed = hadTimed ? structuredClone(meta.timedWorldInfo) : undefined;
    const preview = { entries: null, settings: null, candidates: new Set() };
    run.preview = preview;
    try {
        const card = getCharacterCardFields();
        const scanData = {
            trigger: type, personaDescription: card.persona, characterDescription: card.description,
            characterPersonality: card.personality, characterDepthPrompt: card.charDepthPrompt,
            scenario: card.scenario, creatorNotes: card.creatorNotes,
        };
        const messages = (chat ?? []).map(message => world_info_include_names ? message.name + ': ' + message.mes : message.mes).reverse();
        await checkWorldInfo(messages, contextSize, true, scanData);
        if (!preview.entries || !preview.settings) throw Error('Native candidate scan did not complete.');
        return preview;
    } finally {
        run.preview = null;
        // Native dry scans still reset external activations and may touch the
        // Author's Note. Restore those transient values, never persisted books.
        if (isCurrentJev(run)) {
            if (prompts) {
                if (hadNote) prompts[NOTE_MODULE_NAME] = oldNote;
                else delete prompts[NOTE_MODULE_NAME];
            }
            if (meta) {
                if (hadTimed) meta.timedWorldInfo = oldTimed;
                else delete meta.timedWorldInfo;
            }
            // Restore consumed external hits only after successful preparation.

        }
    }
}

async function restoreNativeVectorHits(run) {
    if (run.options.mode !== 'filtered' || !run.forced.size || !isCurrentJev(run)) return;
    run.replaying = true;
    try {
        await eventSource.emit(event_types.WORLDINFO_FORCE_ACTIVATE, [...run.forced.values()]);
    } finally {
        run.replaying = false;
        run.forced.clear();
    }
}

async function prepareJevGeneration(run, chat, contextSize, abort, type) {
    if (!isCurrentJev(run)) { abort(true); return; }
    if (run.preparing || run.selection) return;
    run.preparing = true;
    try {
        const previewStart=performance.now();
        const preview = run.options.mode === 'filtered'
            ? await collectNativeJevCandidates(run, chat, contextSize, type)
            : null;
        if(preview)updateJevReport(run,{previewMs:Math.round(performance.now()-previewStart)});
        const snapshot=run.adaptiveSnapshot;
        run.adaptiveSnapshot=null;
        const entries = preview?.entries ?? snapshot?.entries ?? await getSortedEntries();
        if (!isCurrentJev(run)) { abort(true); return; }
        const settings = preview?.settings ?? snapshot?.settings ?? new Map(EXTENSION_STATE.scanWorldSettings);
        const active = new Set(entries.map(entry => entry.world));
        const worlds = new Set([...getJevWorlds(settings, run.characterRecall)].filter(world => active.has(world)));
        const budget = normalizeJevBudget(extension_settings[EXTENSION_NAME]?.jevBudget);
        let candidateKeys = preview?.candidates ?? null;
        if(run.requestedMode==='adaptive'&&candidateKeys){
            const scope=JSON.stringify([run.chatId,getJevCharacterAvatar(),getContext().groupId,EXTENSION_STATE.currentSpeakingCharacter]);
            if(adaptiveCueScope!==scope){adaptiveCueCache.clear();adaptiveCueScope=scope;}
            const coverage=coverAdaptiveJevCandidates(entries,worlds,candidateKeys,{chatId:run.chatId,messages:chat??getContext().chat??[],cueCache:adaptiveCueCache});
            const report={adaptiveEligible:coverage.eligibleCount,adaptiveNative:coverage.nativeCount,
                adaptiveDurable:coverage.durableCount,adaptiveCompact:coverage.compactCount,adaptiveRoles:coverage.roleCount,adaptiveAnchors:coverage.anchorCount,adaptiveRecent:coverage.recentCount};
            if(!coverage.nativeCount||coverage.candidateKeys.size===coverage.eligibleCount){
                // Preserve existing zero-hit fallback and vector replay. If
                // coverage itself reaches the whole set, report it honestly.
                candidateKeys=null;
                run.candidateSources=null;
                updateJevReport(run,{...report,mode:'all',adaptiveReason:coverage.nativeCount?'coverage-all':'empty-filter'});
            }else{
                candidateKeys=coverage.candidateKeys;
                run.candidateSources=coverage.sources;
                updateJevReport(run,report);
            }
        }
        if (!isCurrentJev(run)) { abort(true); return; }
        const messages = chat ?? getContext().chat ?? [];
        const hasCandidate = entries.some(entry => isJevCandidate(entry, worlds) && (!candidateKeys || candidateKeys.has(jevEntryKey(entry))));
        if (hasCandidate && !messages.some(message => !message?.is_system && typeof message?.mes === 'string' && message.mes.trim())) {
            throw Error('No recent dialogue for Jev.');
        }
        const options=withJevBookReadingModes(run.options,settings,preview?.candidates);
        const prepared=prepareJevRecall(entries,worlds,messages,options,candidateKeys,run.requestedMode==='adaptive'?adaptivePlanCache:null);
        updateJevReport(run, { ...(options.requestMode==='auto-long'?{autoLongRequests:0}:{}), eligibleEntries:prepared?.stats.eligibleEntries??run.report.adaptiveEligible,
            assessed:0, candidates: prepared?.candidates.size ?? 0,
            unassessed: prepared?.candidates.size ?? 0, inputChars: 0, estimatedInputTokens: 0,
            truncatedMessages: prepared?.stats.truncatedMessages ?? 0, truncatedLore: prepared?.stats.truncatedLore ?? 0,
            sharedEntries: prepared?.stats.sharedEntries ?? 0, plannedBatches: 0, completedBatches: 0,
            ...(run.options.partialInjection===true?{partialQuestions:0,partialSelected:0,partialApplied:0,partialSavedChars:0}:{}),
        });
        if (!prepared) {
            // Empty candidates are a successful zero-selection, not a failure.
            run.selection = { accepted: new Map(), worlds, budget, contextSize };
            await restoreNativeVectorHits(run);
            updateJevReport(run, { phase: 'empty', selected: 0, accepted: 0, injected: 0 });
            return;
        }
        // Exact-match reuse is scoped to this chat, speaker, inputs, source
        // contents, connection and settings. Admission/native activation
        // still execute normally on every generation.
        const cacheInput={prepared,entries,worlds,messages,options,scope:[metricsScope(),user_avatar],settings:[...settings],
            connection:getJevConnection(),contextSize};
        const cacheKey=buildJevDecisionKey(cacheInput);
        let decisions=jevDecisionCache.get(cacheKey);
        if(decisions===null){
            run.unresolved=new Set();
            const fallback=new Set();
            const batches=planJevRequestsForConnection(prepared,options,cacheInput.connection,run.unresolved,fallback);
            updateJevReport(run,{plannedBatches:batches.length});
            decisions=await decideJevWithRetry(run,prepared,batches);
            if(decisions===null||!isCurrentJev(run)){cancelJevReply(run,abort);return;}
            const recheck=new Set(decisions.filter(item=>prepared.recheckKeys?.has(item.key)).map(item=>item.key));
            if(recheck.size){
                // Full-text fallback and native hits were already judged.
                // Review only shortlisted summaries a second time.
                const fullOptions={...options,readingMode:'full',bookReadingModes:new Map(),forceFullKeys:null};
                const full=prepareJevRecall(entries,worlds,messages,fullOptions,recheck);
                const next=planJevRequestsForConnection(full,fullOptions,getJevConnection(),run.unresolved,fallback);
                for(const key of recheck)run.jevProgress.assessed.delete(key);
                updateJevReport(run,{plannedBatches:run.jevProgress.completed+next.length,assessed:run.jevProgress.assessed.size,unassessed:prepared.candidates.size-run.jevProgress.assessed.size});
                const confirmed=await decideJevWithRetry(run,full,next);
                if(confirmed===null||!isCurrentJev(run)){cancelJevReply(run,abort);return;}
                decisions=decisions.filter(item=>!recheck.has(item.key)).concat(confirmed);
            }
            if(run.unresolved.size){
                const inputSkipped=run.unresolved.size-run.jevProgress.missingAnswers;
                updateJevReport(run,{unassessed:run.unresolved.size,assessed:prepared.candidates.size-run.unresolved.size,inputSkipped});
            }
            // Never reinstate a positive decision dropped by a budget. Native
            // candidates still need their own trigger and native admission.
            if(fallback.size){
                for(const item of decisions)fallback.delete(item.key);
                run.nativeOnly=new Set([...run.unresolved,...fallback]);
            }else run.nativeOnly=run.unresolved;
            // A retry may have changed the connection profile. Never cache
            // under the old credential/endpoint when it changed.
            if(!run.unresolved.size && JSON.stringify(cacheInput.connection)===JSON.stringify(getJevConnection()))jevDecisionCache.set(cacheKey,{decisions,nativeOnly:run.nativeOnly,automaticLong:run.automaticLong});
        }else{
            run.nativeOnly=decisions.nativeOnly;
            run.automaticLong=decisions.automaticLong;
            decisions=decisions.decisions;
            updateJevReport(run,{assessed:prepared.candidates.size,unassessed:0,successfulRequests:0,actualInputTokens:0,actualOutputTokens:0,usageReportedBatches:0});
        }
        const ranked=recordJevDecisions(run,prepared,decisions);
        const worldInfoBudget = calculateTotalWIBudget(contextSize);
        const bookBudgets = new Map(await Promise.all([...active].map(async world =>
            [world, await calculateLorebookBudget(settings.get(world), worldInfoBudget, contextSize)])));
        const bookPriorities = new Map([...worlds].map(world => {
            const book = settings.get(world);
            const override = book?.characterOverrides?.[EXTENSION_STATE.currentSpeakingCharacter];
            return [world, override?.priority ?? book?.priority ?? PRIORITY_LEVELS.DEFAULT];
        }));
        const diagnostics = new Map();
        // Match the native character/trigger filters without another native
        // scan, tag-map mutation, tokenizer call or provider request.
        let characterName;
        try { characterName = getCharaFilename(); } catch { /* Unknown: reserve conservatively. */ }
        const avatar = characters?.[this_chid]?.avatar;
        const tagMap = getContext()?.tagMap;
        const tags = avatar && tagMap && Array.isArray(tagMap[avatar]) ? tagMap[avatar] : undefined;
        const characterFilters = characterFilterModule ? await characterFilterModule : null;
        const accepted = await fitJevRecall(entries, worlds, ranked, {
            budget, worldInfoBudget: worldInfoBudget || Infinity, bookBudgets, countTokens: getTokenCountAsync, countEntryTokens:entry=>countBudgetEntry(entry,run),
            bookPriorities, diagnostics, activationContext:{type,characterName,tags,persona:user_avatar,characterFilters,nativeBudgetScan:HAS_WORLDINFO_SCAN_DONE}, deferExactCopies:!run.options.prompt,
        });
        if (!isCurrentJev(run)) { abort(true); return; }
        run.metrics.limits=new Map(bookBudgets);
        run.metrics.accepted=new Set(accepted.keys());
        run.metrics.preAdmission=diagnostics;
        for(const [key,reason] of diagnostics){const item=run.metrics.selected.get(key);if(item)item.budget=reason;}
        const excerpts=run.excerpts?new Map([...run.excerpts].filter(([key])=>accepted.has(key))):null;
        run.excerpts=null;
        run.selection = { accepted, worlds, budget, contextSize, ...(excerpts?.size?{excerpts}:{}) };
        await restoreNativeVectorHits(run);
        const reasons = [...diagnostics.values()];
        updateJevReport(run, { phase: 'ready', selected: ranked.length, accepted: accepted.size,
            rejectedBook: reasons.filter(reason => reason === 'book-budget').length,
            rejectedJev: reasons.filter(reason => reason === 'jev-budget').length,
            rejectedWorld: reasons.filter(reason => reason === 'world-budget').length,
        });
    } catch (error) {
        run.selection = null;
        await abortJevPreparation(run, abort, error);
    } finally {
        run.preparing = false;
    }
}

function guardUnpreparedJevReply(_data, dryRun) {
    const run = jevGeneration;
    if(!dryRun&&run?.metrics?.pending?.keys.size===0&&isCurrentJev(run))publishScanMetrics(run,[],true);
    // A parallel background assembly cannot be the visible reply while the
    // visible interceptor is still executing. Keep the missing-vector fail-safe
    // when it returned and is only waiting for the native vector interceptor.
    if (dryRun || run?.intercepting || run?.preparing || !run?.enabled || run.selection || !isCurrentJev(run)) return;
    updateJevReport(run, { phase: 'cancelled', error: translate('Recall preparation did not complete.', 'stlo.jev.vectorMissing') });
    stopGeneration();
    toastr.error(translate('Recall preparation did not complete. The reply was cancelled.', 'stlo.jev.prepareCancelled'), slothToastTitle());
}
function recordJevActivated(entries,fromScan=false) {
    const run = jevGeneration;
    if (!run || !isCurrentJev(run) || run.preview || !Array.isArray(entries)) return;
    if(!fromScan)publishScanMetrics(run,entries,true);
    if(!run.selection)return;
    const keys = (fromScan ? null : run.metrics?.activated) ?? new Set(entries.map(jevEntryKey));
    const injected = [...run.selection.accepted.keys()].filter(key => keys.has(key)).length;
    updateJevReport(run, { phase: 'done', injected });
}

/**
 * Get settings for a specific lorebook
 * @param {string} worldName - Name of the lorebook
 * @returns {Object} Lorebook settings or defaults
 */
async function getLorebookSettings(worldName) {
    try {
        // Cache-first: avoid backend fetches that may be gated by permissions/visibility
        if (worldInfoCache.has(worldName)) {
            const worldData = getCachedLorebook(worldName);
            const extensionData = worldData && typeof worldData === 'object' ? worldData[EXTENSION_NAME] : null;
            return { ...DEFAULT_LOREBOOK_SETTINGS, ...(extensionData ? structuredClone(extensionData) : {}) };
        }

        // Not in cache: intentionally return defaults without fetching
        return { ...DEFAULT_LOREBOOK_SETTINGS };
    } catch (error) {
        console.error('🦥 STLO', `Error reading STLO settings for ${worldName} from cache:`, error);
        return { ...DEFAULT_LOREBOOK_SETTINGS };
    }
}

/**
 * Save settings for a specific lorebook
 * @param {string} worldName - Name of the lorebook
 * @param {Object} settings - Settings to save
 */
function equalBookSetting(a, b) {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key) && equalBookSetting(a[key], b[key]));
}

async function readLorebookSettingsFile(worldName) {
    const response = await fetch('/api/worldinfo/get', {
        method: 'POST', headers: getRequestHeaders(),
        body: JSON.stringify({ name: worldName }), cache: 'no-store',
    });
    if (!response.ok) throw Error('Could not read the selected lorebook.');
    const data = await response.json();
    if (!data?.entries || typeof data.entries !== 'object' || Array.isArray(data.entries)) {
        throw Error('Invalid lorebook data.');
    }
    // ST can return an empty object for a missing file. Check the list only
    // for that ambiguous response, so a deleted book is not recreated.
    if (Object.keys(data).length === 1 && !Object.keys(data.entries).length) {
        const list = await fetch('/api/worldinfo/list', {
            method: 'POST', headers: getRequestHeaders(), body: '{}', cache: 'no-store',
        });
        if (!list.ok || !(await list.json()).some(book => book.file_id === worldName)) {
            throw Error('Lorebook is no longer available.');
        }
    }
    return data;
}

async function rebindSavedWorldEditor(worldName, persisted) {
    try {
        return await rebindNativeWorldAfterWrite(worldName, persisted, {
            cache: worldInfoCache,
            selectedBook: () => selectedNativeWorld(document, world_names),
            showEditor: showWorldEditor,
            equal: equalBookSetting,
        });
    } catch (error) {
        // The disk write was already verified; do not misreport it as failed.
        console.warn('🦥 STLO', '[STLO] Native editor reload failed:', worldName, error);
        toastr.warning(translate('Lorebook saved, but the editor could not reload. Reopen the lorebook before editing.', 'stlo.manager.editorReloadFailed'), slothToastTitle());
        return false;
    }
}

// A stored default may have been chosen explicitly. Only absence is safe.
function unassignedBudget(meta) {
    return meta === undefined || (meta && typeof meta==='object' && !Array.isArray(meta) &&
        !['budget','budgetMode','memoryBudgetApplied'].some(key=>Object.hasOwn(meta,key)));
}

async function applyMemoryBookBudgets(saved) {
    const verified=[];
    const companion=globalThis.STMBSlothBudget;
    if (!companion?.enabled?.('applyStloBudget') || stloSettingsDialog) return verified;
    const candidates=['nexus','memory'].filter(role=>saved?.[role] && unassignedBudget(getCachedLorebook(saved[role])?.[EXTENSION_NAME]));
    if (!candidates.length) return verified;
    const roles=readSlothBudgetRoles(companion);
    if (!roles || roles.memory!==saved.memory || roles.nexus!==saved.nexus) return verified;
    const {scope,linked}=getManagerBookContext();
    const contextSize=Number(getMaxContextSize());
    const plan=makeRecommendedPlan({scope,linked,contextSize,roles,chatId:getCurrentChatId(),jev:false,
        available:world_names,calculateTotal:calculateTotalWIBudget});
    for(const {role,name,budget,priority} of plan?.books??[]){
        if(!candidates.includes(role))continue;
        const current=()=>!stloSettingsDialog && companion.enabled('applyStloBudget') &&
            getCurrentChatId()===plan.chatId && readSlothBudgetRoles(companion)?.[role]===name;
        if(!current())break;
        const patch=await setLorebookSettings(name,{budgetMode:'fixed',budget,priority,memoryBudgetApplied:true},null,current);
        if(patch && typeof patch==='object')verified.push({name,patch});
    }
    return verified;
}

async function setLorebookSettings(worldName, settings, original = null, automatic = null) {
    return withSlothLorebookWriteLane(worldName, async () => {
        let optimistic;
        try {
            if (!world_names.includes(worldName)) throw Error('Lorebook is no longer available.');
            // Read only after the shared lane is acquired; never overwrite a
            // pending native editor change with an older disk snapshot.
            if(automatic && (!automatic() || !unassignedBudget(getCachedLorebook(worldName)?.[EXTENSION_NAME])))return false;
            const loaded = await readLorebookSettingsFile(worldName);
            if(automatic && (!automatic() || !unassignedBudget(loaded[EXTENSION_NAME])))return false;
            if (!world_names.includes(worldName)) throw Error('Lorebook is no longer available.');
            if (worldInfoCache.has(worldName) && !equalBookSetting(worldInfoCache.get(worldName), loaded)) {
                throw Error('Lorebook changed in another editor. Save or reload it before retrying.');
            }
            const existing = loaded[EXTENSION_NAME] || {};
            // Automatic first-collection recommendations never replace a saved priority.
            if(automatic && Object.hasOwn(existing,"priority"))settings={...settings,priority:existing.priority};
            // Null resets only this book's STLO metadata, using the same verified write lane.
            const reset = settings === null;
            if (reset && !Object.hasOwn(loaded, EXTENSION_NAME)) return true;
            const conflict = original && (reset
                ? !equalBookSetting(existing, original) && Object.keys(existing).length > 0
                : Object.entries(settings).some(([key, value]) =>
                    !equalBookSetting(existing[key], original[key]) && !equalBookSetting(existing[key], value)));
            if (conflict) {
                toastr.warning(translate('These settings changed in another editor. Reopen the lorebook to reload them.', 'stlo.manager.saveConflict'), slothToastTitle());
                return false;
            }
            const worldData = { ...loaded };
            // Reset must not opt the book back into the first-collection action.
            if (reset && existing.memoryBudgetApplied===true) worldData[EXTENSION_NAME]={memoryBudgetApplied:true};
            else if (reset) delete worldData[EXTENSION_NAME];
            else worldData[EXTENSION_NAME] = { ...existing, ...settings };
            optimistic = structuredClone(worldData);
            // Native saveWorldInfo(..., true) cancels ST's shared debounced
            // save even if a different book is pending. Use the same host
            // endpoint without touching that debounce.
            worldInfoCache.set(worldName, optimistic);
            const response = await fetch('/api/worldinfo/edit', {
                method: 'POST', headers: getRequestHeaders(),
                body: JSON.stringify({ name: worldName, data: worldData }),
            });
            if (!response.ok) throw Error('Could not save the selected lorebook.');
            const persisted = await readLorebookSettingsFile(worldName);
            if (!equalBookSetting(persisted, optimistic)) throw Error('Saved lorebook does not match.');
            // Do not replace a newer native cache edit while verification was pending.
            if (!worldInfoCache.has(worldName) || equalBookSetting(worldInfoCache.get(worldName), optimistic)) {
                worldInfoCache.set(worldName, persisted);
            }
            // Preserve the host's notification contract after disk verification.
            jevDecisionCache.clear();
            await eventSource.emit(event_types.WORLDINFO_UPDATED, worldName, persisted);
            // Rebind only the selected native editor. A normal refresh would
            // keep its old closure and a later native write could undo STLO.
            await rebindSavedWorldEditor(worldName, persisted);
            return automatic ? {[EXTENSION_NAME]:persisted[EXTENSION_NAME]} : true;
        } catch (error) {
            if (optimistic && worldInfoCache.has(worldName) && equalBookSetting(worldInfoCache.get(worldName), optimistic)) {
                worldInfoCache.delete(worldName);
            }
            if (automatic) {
                slothDebug.error('budget.memory.failed',error);
                return false;
            }
            typeof slothDebug !== "undefined" && slothDebug.record('budget.save.failed', null, 'error');
            console.error('🦥 STLO', '[STLO] Error saving or verifying lorebook settings:', worldName, error);
            return false;
        } finally {
            EXTENSION_STATE.scanWorldSettings = new Map();
            EXTENSION_STATE.scanBudgetWorlds = new Set();
            EXTENSION_STATE.scanHasExplicitBudgets = false;
        }
    });
}

/**
 * Get the currently active/selected lorebook name
 * @returns {string|null} Name of the active lorebook
 */
function getCurrentLorebookName() {
    // Check if we're in the world info editor (matching SillyTavern's pattern)
    const worldSelect = document.querySelector(SELECTORS.WORLD_EDITOR_SELECT);
    if (worldSelect && worldSelect.value !== '' && worldSelect.value !== 'none') {
        const selectedIndex = parseInt(worldSelect.value);
        if (!isNaN(selectedIndex) && world_names && Array.isArray(world_names) &&
            selectedIndex >= 0 && selectedIndex < world_names.length &&
            world_names[selectedIndex]) { // Ensure array element exists
            const selectedName = world_names[selectedIndex];
            // Ensure the selected name is a valid non-empty string
            if (selectedName && typeof selectedName === 'string' && selectedName.trim() !== '') {
                return selectedName;
            }
        }
    }

    return null;
}

// Case-insensitive lorebook index lookup
function findLorebookIndexByName(name) {
    try {
        if (!name) return -1;
        const target = String(name).trim().toLowerCase();
        if (!Array.isArray(world_names)) return -1;
        return world_names.findIndex(n => typeof n === 'string' && n.trim().toLowerCase() === target);
    } catch {
        return -1;
    }
}

// Select a lorebook by index in the World Info selector
async function selectLorebookByIndex(index) {
    const worldSelect = document.querySelector(SELECTORS.WORLD_EDITOR_SELECT);
    if (!worldSelect) return false;
    if (!Array.isArray(world_names) || index < 0 || index >= world_names.length) return false;
    worldSelect.value = String(index);
    worldSelect.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 1));
    return true;
}

// Open STLO modal for a specific lorebook name (required, case-insensitive)
async function openStloForLorebook(name) {
    const trimmed = String(name ?? '').trim();
    if (!trimmed) {
        toastr.warning(translate('Usage: /stlo <lorebook name>', 'stlo.cmd.usage'), slothToastTitle());
        return '';
    }

    const idx = findLorebookIndexByName(trimmed);
    if (idx === -1) {
        toastr.warning(tKey('stlo.cmd.notfound', 'Lorebook not found: ${0}', trimmed), slothToastTitle());
        return '';
    }

    // Attempt selection (silently continue if not possible), then open modal
    await selectLorebookByIndex(idx);
    await openLorebookSettings(world_names[idx]);
    return '';
}

// Register the /stlo slash command
function registerStloSlashCommand() {
    try {
        SlashCommandParser.addCommandObject(SlashCommand.fromProps({
            name: 'stlo',
            callback: async (_args, value) => {
                return await openStloForLorebook(typeof value === 'string' ? value : '');
            },
            unnamedArgumentList: [
                SlashCommandArgument.fromProps({
                    description: translate('lorebook name (case-insensitive)', 'stlo.cmd.arg.name'),
                    typeList: [ARGUMENT_TYPE.STRING],
                    isRequired: true,
                }),
            ],
            helpString: `
                <div>${translate('Open STLO Priority & Budget for a specific lorebook.', 'stlo.cmd.help')}</div>
                <div><code>/stlo My Lorebook</code></div>
            `,
        }));
    } catch (e) {
        console.warn('🦥 STLO', '[STLO] Failed to register /stlo command:', e);
    }
}

/**
 * Open the lorebook settings modal
 */
function infoHelp(key, fallback) {
    return `<details class="stlo-info"><summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary><div class="stlo-info-body"><small data-i18n="${key}">${fallback}</small></div></details>`;
}


function jevReadingOptions(value, { book = false, prefix = '' } = {}) {
    const options = [
        ['full', 'Full text', 'readingModeFull', 'Read the entire entry to decide.'],
        ['summary', 'Summary', 'readingModeSummary', 'Decide from the title and Summary/Result.'],
        ['two-stage', 'Summary, then full text', 'readingModeTwoStage', 'Shortlist from summaries, then review the original entries.'],
    ];
    const base = book ? 'stlo-jev-book-reading-mode' : 'stlo-jev-reading-mode';
    const help = `<details class="stlo-info"><summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary><div class="stlo-info-body">
        ${options.map(([,label,key,description]) => `<small class="stlo-reading-help-row"><strong data-i18n="stlo.jev.${key}">${label}</strong><span data-i18n="stlo.jev.${key}Description">${description}</span></small>`).join('')}
        <small class="stlo-reading-help-note" data-i18n="stlo.jev.readingModeHelp">Without a summary, Jev reads the full entry. By default, the original entry is injected.</small>
        ${book ? '<small data-i18n="stlo.jev.readingModeBookHelp">Override the shared reading method for this lorebook only.</small>' : ''}
    </div></details>`;
    const choices = book ? [['inherit', 'Follow shared setting', 'readingModeInherit', ''], ...options] : options;
    const selected = choices.some(([mode]) => mode === value) ? value : book ? 'inherit' : 'full';
    return `<fieldset id="${base}" class="stlo-jev-reading-options${book ? ' stlo-jev-reading-book' : ''}">
        <legend><span class="stlo-reading-legend"><span data-i18n="stlo.jev.readingMode">Reading method</span>${help}</span></legend>
        ${choices.map(([mode,label,key,description]) => `<label class="${book ? 'stlo-checkrow stlo-policy-radio' : 'stlo-jev-radio'}" for="${base}-${mode}">
            <input type="radio" id="${base}-${mode}" name="${prefix}${base}" value="${mode}" ${mode === selected ? 'checked' : ''}>
            ${book ? `<span data-i18n="stlo.jev.${key}">${label}</span>` : `<span><strong data-i18n="stlo.jev.${key}">${label}</strong>${description ? `<small data-i18n="stlo.jev.${key}Description">${description}</small>` : ''}</span>`}
        </label>`).join('')}
    </fieldset>`;
}

function updateStloJevGlobalBudget(root) {
    const target = root?.querySelector('[data-stlo-jev-global-budget]');
    if (!target) return;
    const budget = calculateTotalWIBudget();
    target.textContent = budget > 0 ? budget.toLocaleString(stloDisplayLocale()) + ' ' + translate('tokens','stlo.manager.tokens') : '—';
}

function mountJevSettings(panel, listeners, isOpen, onChange = () => {}) {
    const avatar = getJevCharacterAvatar();
    const characterName = avatar ? characters?.[this_chid]?.name || avatar : '';
    const enabled = getCharacterJevRecall(avatar) === true;
    const jevOptions = getJevOptions();
    const tr = (fallback, key) => translate(fallback, 'stlo.jev.' + key);
    const promptIcon = (action, icon, key) => '<button type="button" class="menu_button stlo-jev-prompt-icon" data-jev-prompt-action="' + action + '" data-jev-prompt-label="' + key + '"><i class="fa-solid ' + icon + '" aria-hidden="true"></i></button>';
    const jevSwitch = (id, checked, labelKey, fallback, description) => `<label class="stlo-jev-switch" for="${id}">
        <input type="checkbox" role="switch" id="${id}" aria-label="${fallback}" data-i18n="[aria-label]stlo.jev.${labelKey}" aria-describedby="${description}" ${checked ? 'checked' : ''}>
        <span aria-hidden="true"></span>
    </label>`;
    panel.innerHTML = `
            <div class="stlo-modal-ui stlo-jev-settings">
                <div class="world_entry_form_control stlo-section stlo-jev-character">
                    ${HAS_WORLDINFO_SCAN_DONE && avatar ? `
                        <div class="stlo-jev-switch-row">
                            <div class="stlo-character-line">
                                <small data-i18n="stlo.jev.characterTitle">Current character</small>
                                <strong id="stlo-jev-character-name"></strong>
                            </div>
                            ${jevSwitch('stlo-jev-character-choice', enabled, 'characterActivation', 'Use Jev', 'stlo-jev-character-scope')}
                        </div>
                        <div class="stlo-jev-help-line">
                            <small id="stlo-jev-character-scope" data-i18n="stlo.jev.characterChatScope">Applies to every chat with this character.</small>
                            ${infoHelp('stlo.jev.characterActivationHelp', 'Applies to every chat with this character and all active linked lorebooks, except books excluded from Jev.')}
                        </div>` : HAS_WORLDINFO_SCAN_DONE ? `<small data-i18n="stlo.jev.noCharacter">Open a one-to-one chat to set character-level Jev. Group chats use the book settings.</small>` : `<small data-i18n="stlo.jev.unsupported">Jev requires World Info scan support.</small>`}
                </div>
                ${HAS_WORLDINFO_SCAN_DONE ? `
                <div class="world_entry_form_control stlo-section stlo-jev-shared">
                    <details id="stlo-jev-connection" class="stlo-jev-disclosure stlo-jev-callout" ${getJevConnection() ? '' : 'open'}>
                    <summary title="These settings apply to every character and group chat that uses Jev." data-i18n="[title]stlo.jev.sharedScope"><i class="fa-solid fa-link" aria-hidden="true"></i> <span data-i18n="stlo.jev.connectionSettings">Jev connection settings</span><small class="stlo-jev-inline-note" data-i18n="stlo.jev.sharedScopeLabel">Shared settings</small></summary>
                    <div class="stlo-jev-shared-body">
                    <div class="stlo-jev-fields stlo-jev-shared-fields">
                        <div class="stlo-jev-field"><label for="stlo-jev-connection-method" data-i18n="stlo.jev.connectionMethod">Connection method</label><select id="stlo-jev-connection-method" class="text_pole textarea_compact"><option value="profile" data-i18n="stlo.jev.connectionProfileMode">Connection profile</option><option value="direct" data-i18n="stlo.jev.directProfile">TypeSafe direct</option></select></div>
                        <div id="stlo-jev-profile-row" class="stlo-jev-field"><div class="stlo-field-heading"><label for="stlo-jev-profile" data-i18n="stlo.jev.profile">Jev connection profile</label>${infoHelp('stlo.jev.keyHelp', 'NanoGPT Custom profiles and native NanoGPT profiles with a saved key (on compatible SillyTavern builds). The subscription endpoint never uses balance; use a Subscription only key as an extra safeguard. Native profiles use the standard API. It may charge your balance depending on key and account settings. STLO never switches endpoints automatically or inherits the RP billing override. TypeSafe direct also accepts a saved Custom profile using https://api.typesafe.ai/v1/systemone, bearer authentication, model jev-1.14.0 and a TypeSafe key. No server plugin is required.')}</div><select id="stlo-jev-profile" class="text_pole textarea_compact"><option value="" data-i18n="stlo.jev.chooseProfile">Select a profile</option></select></div>
                        <div id="stlo-jev-direct-key-row" class="stlo-jev-field" hidden>
                            <div class="stlo-field-heading"><label for="stlo-jev-direct-key" data-i18n="stlo.jev.directKey">TypeSafe API key</label>${infoHelp('stlo.jev.directKeyHelp', 'The key is stored in SillyTavern, not in STLO settings. Save the key, test if desired, then save settings.')}</div>
                            <input id="stlo-jev-direct-key" type="password" class="text_pole textarea_compact" autocomplete="new-password" spellcheck="false" maxlength="4096" aria-describedby="stlo-jev-direct-key-status">
                        </div>
                        <div id="stlo-jev-direct-test-row" class="stlo-jev-actions stlo-jev-key-actions" hidden><button type="button" id="stlo-jev-direct-key-save" class="menu_button" data-i18n="stlo.jev.directKeySave">Save key</button><button type="button" id="stlo-jev-direct-test" class="menu_button" data-i18n="stlo.jev.directTest">Test direct connection</button><small id="stlo-jev-direct-key-status" role="status"></small></div>
                    </div>
                    </div></details>
                    <details id="stlo-jev-shared" class="stlo-jev-disclosure stlo-jev-callout">
                    <summary title="These settings apply to every character and group chat that uses Jev." data-i18n="[title]stlo.jev.sharedScope"><i class="fa-solid fa-sliders" aria-hidden="true"></i> <span data-i18n="stlo.jev.injectionSettings">Jev injection settings</span><small class="stlo-jev-inline-note" data-i18n="stlo.jev.sharedScopeLabel">Shared settings</small></summary>
                    <div class="stlo-jev-shared-body">
                    <div class="stlo-jev-fields stlo-jev-shared-fields">
                        <div class="stlo-global-budget-context"><span data-i18n="stlo.budget.total">Total lorebook budget</span><strong data-stlo-jev-global-budget></strong></div>
                        <div class="stlo-jev-field"><div class="stlo-field-heading"><label for="stlo-jev-budget" data-i18n="stlo.jev.budget">Total Jev injection budget (tokens)</label>${infoHelp('stlo.jev.budgetHelp', 'Maximum lore tokens admitted across Jev-managed books, including always-on entries. World Info and individual book limits still apply.')}</div><input type="number" id="stlo-jev-budget" class="text_pole textarea_compact" min="1" step="1" aria-describedby="stlo-jev-budget-brief" value="${normalizeJevBudget(extension_settings[EXTENSION_NAME]?.jevBudget)}"><small id="stlo-jev-budget-brief" data-i18n="stlo.jev.budgetBrief">Maximum injected lore, including always-on entries.</small></div>
                    </div>
                <fieldset class="stlo-jev-mode-options">
                    <legend data-i18n="stlo.jev.mode">Jev review scope</legend>
                    <label class="stlo-jev-radio" for="stlo-jev-mode-all">
                        <input type="radio" id="stlo-jev-mode-all" name="stlo-jev-mode" value="all" aria-labelledby="stlo-jev-mode-all-title" aria-describedby="stlo-jev-mode-all-description" ${jevOptions.mode === 'all' ? 'checked' : ''}>
                        <span><strong id="stlo-jev-mode-all-title" data-i18n="stlo.jev.modeAll">All entries</strong><small class="stlo-jev-inline-note" data-i18n="stlo.jev.modeDefault">Default</small><small id="stlo-jev-mode-all-description" data-i18n="stlo.jev.modeAllDescription">Jev reads every eligible lore entry and selects relevant memories.</small></span>
                    </label>
                    <label class="stlo-jev-radio" for="stlo-jev-mode-filtered">
                        <input type="radio" id="stlo-jev-mode-filtered" name="stlo-jev-mode" value="filtered" aria-labelledby="stlo-jev-mode-filtered-title" aria-describedby="stlo-jev-mode-filtered-description" ${jevOptions.mode === 'filtered' ? 'checked' : ''}>
                        <span><strong id="stlo-jev-mode-filtered-title" data-i18n="stlo.jev.modeFiltered">Vector and keyword search candidates</strong><small id="stlo-jev-mode-filtered-description" data-i18n="stlo.jev.modeFilteredDescription">Jev assesses the memories found by the base search.</small></span>
                    </label>
                    <label class="stlo-jev-radio" for="stlo-jev-mode-adaptive">
                        <input type="radio" id="stlo-jev-mode-adaptive" name="stlo-jev-mode" value="adaptive" aria-labelledby="stlo-jev-mode-adaptive-title" aria-describedby="stlo-jev-mode-adaptive-description" ${jevOptions.mode === 'adaptive' ? 'checked' : ''}>
                        <span><strong id="stlo-jev-mode-adaptive-title" data-i18n="stlo.jev.modeAdaptive">Switch by input size</strong><small id="stlo-jev-mode-adaptive-description" data-i18n="stlo.jev.modeAdaptiveDescription">Jev switches between reviewing all entries and supplementing search hits, depending on the amount of lore.</small></span>
                    </label>
                </fieldset>
                <div class="stlo-jev-field" id="stlo-jev-adaptive-field" ${jevOptions.mode==='adaptive'?'':'hidden'}>
                    <label for="stlo-jev-adaptive-threshold" data-i18n="stlo.jev.adaptiveThreshold">Switching threshold (estimated input tokens)</label>
                    <input type="number" id="stlo-jev-adaptive-threshold" class="text_pole textarea_compact" min="1" max="100000000" step="1" aria-describedby="stlo-jev-adaptive-help" value="${jevOptions.adaptiveThreshold??DEFAULT_JEV_ADAPTIVE_THRESHOLD}">
                    <small id="stlo-jev-adaptive-help" data-i18n="stlo.jev.adaptiveHelp">At or below the threshold, Jev assesses all eligible entries. Above it, or if an entry exceeds the request limit, Jev assesses search hits plus extra memory candidates. Jev assesses all eligible entries if World Info vectors are unavailable or return no eligible candidates. The threshold estimates what Jev reads, and the separate injection budget limits what gets injected.

With two-stage reading, only the first pass is estimated.</small>
                </div>
                ${jevReadingOptions(jevOptions.readingMode)}
                <fieldset class="stlo-jev-mode-options" id="stlo-jev-request-mode">
                    <legend data-i18n="stlo.jev.requestMode">Jev request method</legend>
                    <label class="stlo-jev-radio" for="stlo-jev-request-split">
                        <input type="radio" id="stlo-jev-request-split" name="stlo-jev-request-mode" value="split" ${!['single','auto-long'].includes(jevOptions.requestMode)?'checked':''}>
                        <span><strong data-i18n="stlo.jev.requestSplit">Automatic splitting</strong><small class="stlo-jev-inline-note" data-i18n="stlo.jev.modeDefault">Default</small><small data-i18n="stlo.jev.requestSplitDescription">Split requests at the 56K-token threshold.</small></span>
                    </label>
                    <label class="stlo-jev-radio" for="stlo-jev-request-auto-long" style="display:none">
                        <input type="radio" id="stlo-jev-request-auto-long" disabled name="stlo-jev-request-mode" value="auto-long" ${jevOptions.requestMode==='auto-long'?'checked':''}>
                        <span><strong data-i18n="stlo.jev.requestAutoLong">Automatic splitting with long-context fallback</strong><small data-i18n="stlo.jev.requestAutoLongDescription">Only when no entry fits a normal request, try one long-context request if all entries fit. This may increase cost and latency.</small></span>
                    </label>
                    <label class="stlo-jev-radio" for="stlo-jev-request-single">
                        <input type="radio" id="stlo-jev-request-single" name="stlo-jev-request-mode" value="single" ${jevOptions.requestMode==='single'?'checked':''}>
                        <span><strong data-i18n="stlo.jev.requestSingle">Prefer a single request</strong><small data-i18n="stlo.jev.requestSingleDescription">Reduce repeated context; use long context only when needed (230K estimated tokens). Longer contexts may be slower or less accurate.</small></span>
                    </label>
                    <small id="stlo-jev-request-unavailable" data-i18n="stlo.jev.requestUnavailable" hidden>Single-request preference is available only through TypeSafe direct. NanoGPT uses automatic splitting.</small>
                </fieldset>
                    </div></details>
                </div>
                <div class="world_entry_form_control stlo-section stlo-jev-advanced-section">
                <details class="stlo-jev-advanced stlo-jev-callout" id="stlo-jev-advanced"><summary><i class="fa-solid fa-gear" aria-hidden="true"></i> <span data-i18n="stlo.jev.advanced">Advanced Jev settings</span></summary><div class="stlo-jev-advanced-body">
                <div class="stlo-jev-fields stlo-jev-paired-fields">
                <div class="stlo-jev-field"><div class="stlo-field-heading"><label for="stlo-jev-recent" data-i18n="stlo.jev.recent">Recent messages</label>${infoHelp('stlo.jev.recentHelp', 'Jev reads this many recent messages in full by default. Default: 20.')}</div><input type="number" id="stlo-jev-recent" class="text_pole textarea_compact" min="1" max="100" step="1" value="${jevOptions.recent}"></div>
                <div class="stlo-jev-field">
                    <div class="stlo-field-heading"><label for="stlo-jev-preset" data-i18n="stlo.jev.preset">Default selection style</label>${infoHelp('stlo.jev.presetHelp', 'Strict: essential lore only. Cautious: essential lore plus lore with a clear, direct benefit to the imminent reply. Balanced: lore with a concrete benefit to the current scene, even without a direct reference. Generous: also lore with plausible uses in the scene\'s natural continuation. Changing this selects the built-in prompt.')}</div>
                    <select id="stlo-jev-preset" class="text_pole textarea_compact stlo-choice-select stlo-preset-select" aria-label="Default selection style" aria-describedby="stlo-jev-preset-brief" data-i18n="[aria-label]stlo.jev.preset"><option value="strict" data-i18n="stlo.jev.strict">◎  Strict</option><option value="cautious" data-i18n="stlo.jev.cautious">◈  Cautious</option><option value="balanced" data-i18n="stlo.jev.balanced">⚖︎  Balanced</option><option value="generous" data-i18n="stlo.jev.generous">✦  Generous</option></select>
                </div>
                </div>
                <small id="stlo-jev-preset-brief"></small>
                <div class="stlo-jev-switch-row">
                    <div><strong><i class="fa-solid fa-gift" aria-hidden="true"></i> <span data-i18n="stlo.jev.bonus">Bonus</span></strong><small id="stlo-jev-bonus-brief" data-i18n="stlo.jev.bonusHelp">Jev also looks for distinctive lore that could be fun to introduce or recall now, even if unrelated to the current scene.</small></div>
                    ${jevSwitch('stlo-jev-bonus', jevOptions.bonus, 'bonus', 'Bonus', 'stlo-jev-bonus-brief')}
                </div>
                <div class="stlo-jev-switch-row">
                    <div><div class="stlo-jev-help-line"><strong data-i18n="stlo.jev.partial">Partial injection (experimental)</strong>${infoHelp('stlo.jev.partialHelp','With a built-in prompt and no reading limits, Jev selects paragraphs in the same request. Below 0.85 or with incomplete choices, the full entry stays. Budgets use the full text.')}</div><small id="stlo-jev-partial-brief" data-i18n="stlo.jev.partialBrief">Inject the original paragraphs needed for this reply.</small></div>
                    ${jevSwitch('stlo-jev-partial', jevOptions.partialInjection === true, 'partial', 'Partial injection (experimental)', 'stlo-jev-partial-brief')}
                </div>
                <section class="stlo-jev-reading-limits">
                    <h4><span data-i18n="stlo.jev.readingLimits">Reading limits</span><small class="stlo-jev-inline-note" id="stlo-jev-reading-status"></small></h4>
                    <div class="stlo-jev-fields stlo-jev-paired-fields">
                        <div class="stlo-jev-field"><div class="stlo-field-heading"><label for="stlo-jev-message-length" data-i18n="stlo.jev.messageLength">Message character limit</label>${infoHelp('stlo.jev.messageLengthHelp', '0 reads the full message. A positive limit keeps the end.')}</div><input type="number" id="stlo-jev-message-length" class="text_pole textarea_compact" min="0" max="20000" step="1" value="${jevOptions.messageLength}"></div>
                        <div class="stlo-jev-field"><div class="stlo-field-heading"><label for="stlo-jev-lore-length" data-i18n="stlo.jev.loreLength">Lore character limit</label>${infoHelp('stlo.jev.loreLengthHelp', '0 reads the full entry. A positive limit keeps the beginning and end.')}</div><input type="number" id="stlo-jev-lore-length" class="text_pole textarea_compact" min="0" max="20000" step="1" value="${jevOptions.loreLength}"></div>
                    </div>
                    <small data-i18n="stlo.jev.readingZero">0 reads the full text.</small>
                </section>
                <details class="stlo-jev-disclosure" id="stlo-jev-prompt-disclosure">
                    <summary data-i18n="stlo.jev.prompt">Selection prompt</summary>
                <div class="stlo-jev-prompt-library" id="stlo-jev-prompt-library">
                    <header class="stlo-jev-prompt-heading">
                        <div class="stlo-field-heading"><label for="stlo-jev-prompt-choice" data-i18n="stlo.jev.promptPicker">Choose a prompt</label>${infoHelp('stlo.jev.promptHelp', 'Edit decision criteria, not the structured response format. The settings are shared across characters.')}</div>
                        <div class="stlo-jev-prompt-tools">
                            ${promptIcon('expand','fa-expand','promptExpand')}
                            ${promptIcon('export','fa-file-export','promptExport')}
                            ${promptIcon('import','fa-file-import','promptImport')}
                            ${promptIcon('delete','fa-trash','promptDelete')}
                        </div>
                    </header>
                    <div class="stlo-jev-prompt-selection">
                        <select id="stlo-jev-prompt-choice" class="text_pole"></select>
                        ${promptIcon('save','fa-floppy-disk','promptSave')}
                        ${promptIcon('rename','fa-pen','promptRename')}
                        ${promptIcon('copy','fa-file-circle-plus','promptSaveAs')}
                    </div>
                    <textarea id="stlo-jev-prompt" class="text_pole" rows="5" spellcheck="false" aria-label="Jev prompt" data-i18n="[aria-label]stlo.jev.prompt"></textarea>
                    <small class="stlo-jev-prompt-status" id="stlo-jev-prompt-status" role="status" aria-live="polite"></small>
                    <input type="file" id="stlo-jev-prompt-file" accept=".json,application/json" hidden>
                </div>
                </details>
                <div class="stlo-jev-actions"><button type="button" class="menu_button" id="stlo-jev-reset" data-i18n="stlo.jev.reset">Restore defaults</button></div></div></details>
                </div>
                <small id="stlo-jev-draft-status" role="status"></small>` : ''}
            </div>`;
    applyStloLocale(panel);
    if (!HAS_WORLDINFO_SCAN_DONE) return { isDirty: () => false, save: () => false };

    const field = id => panel.querySelector('#stlo-jev-' + id);
    const listen = (element, event, handler) => {
        element.addEventListener(event, handler);
        listeners.push({ element, event, handler });
    };
    const character = field('character-choice');
    if (character) field('character-name').textContent = characterName;
    const profile = field('profile');
    const connections = new Map();
    for (const candidate of extension_settings.connectionManager?.profiles ?? []) {
        const connection = getJevProfileConnection(candidate, getContext().customProviders?.apiVersion === 1);
        if (connection) {
            connections.set(connection.id, connection);
            const billing = connection.provider === 'typesafe' ? tr('TypeSafe direct', 'directProfile')
                : connection.subscriptionOnly ? tr('Subscription only', 'subscriptionOnly')
                    : tr('Balance may be charged', 'balancePossible');
            profile.add(new Option((connection.name || connection.id) + ' · ' + billing, connection.id));
        }
    }
    const storedProfile = extension_settings[EXTENSION_NAME]?.jevProfileId || '';
    if (storedProfile && !Array.from(profile.options).some(option => option.value === storedProfile)) {
        profile.add(new Option(tr('Saved profile (unavailable)', 'unavailableProfile'), storedProfile));
    }
    profile.value = storedProfile;
    const connectionMethod = field('connection-method');
    connectionMethod.value = extension_settings[EXTENSION_NAME]?.jevConnectionMode === 'direct' ? 'direct' : 'profile';
    const profileRow = field('profile-row');
    const directKeyRow = field('direct-key-row');
    const directKey = field('direct-key');
    const keySave = field('direct-key-save');
    const keyStatus = field('direct-key-status');
    const directTestRow = field('direct-test-row');
    const directTest = field('direct-test');
    directTest.title = tr('Connection check (1 request; usage may apply).', 'directTestHelp');
    let directTestBusy = false;
    const inactiveWriteSupported = () => getContext().customProviders?.apiVersion === 1;
    const storedDirect = () => getStoredTypeSafeJevConnection(extension_settings[EXTENSION_NAME]?.jevDirectSecretId);
    const selectedDirect = () => {
        if (connectionMethod.value === 'direct') return storedDirect();
        const candidate = extension_settings.connectionManager?.profiles?.find(item => item.id === profile.value);
        return getJevProfileConnection(candidate, inactiveWriteSupported());
    };
    listen(keySave, 'click', async () => {
        if (connectionMethod.value !== 'direct' || jevDirectKeySaving || directTestBusy || !isOpen() || !directKey.value.trim()) return;
        const key = directKey.value;
        directKey.value = '';
        const saving = (async () => {
            const result = await saveJevDirectKey(key, inactiveWriteSupported(), getRequestHeaders(), AbortSignal.timeout(15000));
            (extension_settings[EXTENSION_NAME] ??= {}).jevDirectSecretId = result.id;
            jevDecisionCache.clear();
            saveSettingsDebounced();
            await readSecretState().catch(() => {});
            return result;
        })();
        jevDirectKeySaving = saving;
        refresh();
        try {
            const result = await saving;
            if (isOpen()) {
                toastr.success(tr('Key saved', 'directKeySaved'), slothToastTitle());
                if (result.activationWarning) toastr.warning(tr('Check the active Custom key in SillyTavern. Older versions may activate newly saved keys.', 'directKeyActiveWarning'), slothToastTitle());
            }
        } catch {
            if (isOpen()) toastr.error(tr('Could not save Jev key.', 'directKeySaveFailed'), slothToastTitle());
        } finally {
            if (jevDirectKeySaving === saving) jevDirectKeySaving = null;
            if (isOpen()) refresh();
        }
    });
    listen(directTest, 'click', async () => {
        // Explicit synthetic test only; no RP text or automatic fallback.
        const connection = selectedDirect();
        if (connection?.provider !== 'typesafe' || directTest.disabled || directTestBusy || jevDirectKeySaving || !isOpen()) return;
        directTestBusy = true;
        refresh();
        try {
            const result = await requestJevRecall({
                body: { model: 'typesafe/jev-1.14', state: 'The lantern is red.',
                    questions: { test: { type: 'choice', instructions: 'Is the lantern red?',
                        criteria: { include: 'Yes', skip: 'No' } } } },
                candidates: new Map([['test', 'test']]),
            }, connection, getRequestHeaders(), AbortSignal.timeout(15000));
            if (!result.decisions.length) throw Error('TypeSafe did not return readable Jev decisions.');
            if (isOpen()) toastr.success(tr('Direct Jev connection succeeded.', 'directTestOk'), slothToastTitle());
        } catch (error) {
            if (isOpen()) toastr.error(jevFailureReason(error), slothToastTitle());
        } finally {
            directTestBusy = false;
            if (isOpen()) refresh();
        }
    });

    const modes = [...panel.querySelectorAll('input[name="stlo-jev-mode"]')];
    const controls = {
        adaptiveThreshold: field('adaptive-threshold'),
        partialInjection: field('partial'),
        bonus: field('bonus'),
        recent: field('recent'),
        messageLength: field('message-length'),
        loreLength: field('lore-length'),
    };
    const budget = field('budget');
    let saveEnabled = false;
    const status = field('draft-status');
    const adaptiveField = field('adaptive-field');
    const readingStatus = field('reading-status');
    const preset = field('preset');
    const presetBrief = field('preset-brief');
    const requestSplit = field('request-split');
    const requestSingle = field('request-single');
    const requestAutoLong = field('request-auto-long');
    const requestUnavailable = field('request-unavailable');
    const presetDescriptions = {
        strict: tr('Select only lore essential to the next reply or continuity.', 'presetBriefStrict'),
        cautious: tr('Include essential lore and nonessential lore with a clear, direct benefit to the imminent reply; skip general enrichment.', 'presetBriefCautious'),
        balanced: tr('Select lore that can meaningfully improve the current scene, even if not essential.', 'presetBriefBalanced'),
        generous: tr('Also select lore with plausible uses in the scene\'s natural continuation.', 'presetBriefGenerous'),
    };
    let saved;
    let promptModel;
    let promptUi;
    let savedPrompt;
    let promptDirty = false;
    const modeValue = () => modes.find(input => input.checked)?.value;
    const read = () => ({
        ...Object.fromEntries(Object.entries(controls).map(([key, input]) => [key, input.type === 'checkbox' ? input.checked : input.type === 'select-one' ? input.value : input.valueAsNumber])),
        mode: modeValue(),
        readingMode: panel.querySelector('input[name="stlo-jev-reading-mode"]:checked')?.value ?? 'full',
        requestMode: requestSingle.checked ? 'single' : requestAutoLong.checked ? 'auto-long' : 'split',
        budget: budget.valueAsNumber,
        profile: profile.value,
        connectionMethod: connectionMethod.value,
        character: character?.checked,
    });
    saved = read();

    const optionsChanged = draft => Object.keys(controls).concat('mode','readingMode','requestMode').filter(key => !Object.is(saved[key], draft[key]));
    const changeScopes = draft => ({
        character: draft.character !== saved.character,
        shared: draft.budget !== saved.budget || draft.profile !== saved.profile || draft.connectionMethod !== saved.connectionMethod || optionsChanged(draft).length > 0 || promptDirty,
    });
    const isDirty = () => Object.values(changeScopes(read())).some(Boolean);
    const refresh = () => {
        const directMode = connectionMethod.value === 'direct';
        const busy = Boolean(jevDirectKeySaving) || directTestBusy;
        const keyStored = Boolean(storedDirect());
        const hideTest = !directMode && connections.get(profile.value)?.provider !== 'typesafe';
        const longAvailable = directMode || connections.get(profile.value)?.provider==='typesafe';
        if (requestSingle.disabled === longAvailable) requestSingle.disabled = !longAvailable;
        if (requestAutoLong.disabled === longAvailable) {
            requestAutoLong.disabled = !longAvailable;
            requestAutoLong.parentElement.style.display = longAvailable ? '' : 'none';
        }
        if (!longAvailable && (requestSingle.checked || requestAutoLong.checked)) requestSplit.checked = true;
        if (requestUnavailable.hidden !== longAvailable) requestUnavailable.hidden = longAvailable;
        if (profileRow.hidden !== directMode) profileRow.hidden = directMode;
        if (directKeyRow.hidden === directMode) directKeyRow.hidden = !directMode;
        if (!directMode && directKey.value) directKey.value = '';
        if (directTestRow.hidden !== hideTest) directTestRow.hidden = hideTest;
        if (keySave.hidden === directMode) keySave.hidden = !directMode;
        if (keyStatus.hidden === directMode) keyStatus.hidden = !directMode;
        // Only a fixed visual mask: never retrieve, populate or submit the saved secret.
        const keyMask = keyStored ? '••••••••••••' : '';
        if (directKey.placeholder !== keyMask) directKey.placeholder = keyMask;
        if (connectionMethod.disabled !== busy) connectionMethod.disabled = busy;
        if (profile.disabled !== busy) profile.disabled = busy;
        if (directKey.disabled !== busy) directKey.disabled = busy;
        const noKeyToSave = busy || !directKey.value.trim();
        if (keySave.disabled !== noKeyToSave) keySave.disabled = noKeyToSave;
        const noTest = busy || (directMode && (!keyStored || Boolean(directKey.value.trim())));
        if (directTest.disabled !== noTest) directTest.disabled = noTest;
        const keyText = keyStored ? tr('Key saved', 'directKeySaved') : tr('No saved key', 'directKeyMissing');
        if (keyStatus.textContent !== keyText) keyStatus.textContent = keyText;
        const hideAdaptive = modeValue() !== 'adaptive';
        if (adaptiveField.hidden !== hideAdaptive) adaptiveField.hidden = hideAdaptive;
        const limited = controls.messageLength.valueAsNumber > 0 || controls.loreLength.valueAsNumber > 0;
        const readingText = limited ? tr('Limit enabled', 'readingLimited') : '';
        if (readingStatus.hidden === limited) readingStatus.hidden = !limited;
        if (readingStatus.textContent !== readingText) readingStatus.textContent = readingText;
        const brief = presetDescriptions[preset.value] ?? presetDescriptions.balanced;
        if (presetBrief.textContent !== brief) presetBrief.textContent = brief;
        const pending = changeScopes(read());
        const clean = !pending.character && !pending.shared;
        const blockSave = clean || busy || (directMode && (!keyStored || Boolean(directKey.value.trim())));
        saveEnabled = !blockSave;
        const state = pending.character && pending.shared ? tr('Unsaved for this character and for all Jev users.', 'draftBoth')
            : pending.character ? tr('Unsaved for this character.', 'draftCharacter')
                : pending.shared ? tr('Unsaved shared settings.', 'draftShared') : '';
        if (status.textContent !== state) status.textContent = state;
        onChange();
    };
    const advanced = field('advanced');
    const initializePrompt = (force = false) => {
        if (promptUi || (force !== true && !advanced.open) || !isOpen()) return;
        promptModel = createJevPromptLibrary(getJevOptions(), extension_settings[EXTENSION_NAME]?.jevPromptLibrary, {
            defaultName: tr('Default prompt', 'promptDefault'), previousName: tr('Previous prompt', 'promptPrevious'),
        });
        savedPrompt = JSON.stringify(promptModel.snapshot());
        const target = field('prompt-library');
        const labelDefaults = {
            promptExpand: 'View full prompt', promptExport: 'Export prompt', promptImport: 'Import prompt',
            promptDelete: 'Delete prompt', promptSave: 'Save', promptRename: 'Rename prompt', promptSaveAs: 'Save as new prompt',
        };
        for (const button of target.querySelectorAll('[data-jev-prompt-label]')) {
            const key = button.dataset.jevPromptLabel;
            const label = tr(labelDefaults[key], key);
            button.title = label;
            button.setAttribute('aria-label', label);
        }
        promptUi = mountJevPromptLibrary({ target, model: promptModel, generosity: field('preset'), Popup, POPUP_TYPE, tr,
            warn: message => toastr.warning(message, slothToastTitle()), isOpen,
            onChange: () => {
                promptDirty = promptModel.dirty() || JSON.stringify(promptModel.snapshot()) !== savedPrompt;
                refresh();
            },
        });
    };
    listen(advanced, 'toggle', initializePrompt);
    const onEdited = event => {
        if (!event.target.closest('#stlo-jev-prompt-library')) refresh();
    };
    listen(panel, 'input', onEdited);
    listen(panel, 'change', onEdited);
    listen(field('reset'), 'click', () => {
        initializePrompt();
        if (!promptUi || promptUi.isBusy()) return;
        const defaults = normalizeJevOptions();
        field('reading-mode-full').checked = true;
        requestSplit.checked = true;
        controls.recent.value = String(defaults.recent);
        controls.messageLength.value = String(defaults.messageLength);
        controls.loreLength.value = String(defaults.loreLength);
        controls.adaptiveThreshold.value = String(DEFAULT_JEV_ADAPTIVE_THRESHOLD);
        controls.partialInjection.checked = false;
        promptModel.chooseBuiltin('balanced');
        promptUi.render();
    });

    const save = () => {
        if (!isOpen() || promptUi?.isBusy() || jevDirectKeySaving || directTestBusy) return false;
        const draft = read();
        if (draft.connectionMethod === 'direct' && (!storedDirect() || directKey.value.trim())) {
            toastr.warning(tr('Save key', 'directKeySave'), slothToastTitle());
            return false;
        }
        const pending = changeScopes(draft);
        if (!pending.character && !pending.shared) return true;
        if (pending.character && avatar !== getJevCharacterAvatar()) {
            toastr.warning(tr('The current character changed. Reopen Jev settings to edit its toggle.', 'draftCharacterChanged'), slothToastTitle());
            return false;
        }
        const promptState = promptDirty ? promptModel.snapshot() : null;
        if (promptDirty && !promptState) {
            toastr.warning(tr('Prompt text cannot be empty.', 'promptEmpty'), slothToastTitle());
            return false;
        }
        const numeric = [
            ['recent', 1, 100], ['messageLength', 100, 20000, true],
            ['loreLength', 100, 20000, true], ['adaptiveThreshold', 1, 100000000],
        ];
        if (numeric.some(([key, min, max, allowZero]) => {
            const value = draft[key];
            return !Number.isSafeInteger(value) || (!(allowZero && value === 0) && (value < min || value > max));
        })) {
            toastr.error(tr('Check the Jev numeric settings and custom prompt.', 'validation'), slothToastTitle());
            return false;
        }
        if (!Number.isSafeInteger(draft.budget) || draft.budget <= 0) {
            toastr.error(tr('Enter a positive whole-number injection budget.', 'invalidBudget'), slothToastTitle());
            return false;
        }
        const settings = extension_settings[EXTENSION_NAME] ??= {};
        if (draft.profile !== saved.profile) settings.jevProfileId = draft.profile;
        if (draft.connectionMethod !== saved.connectionMethod) settings.jevConnectionMode = draft.connectionMethod;
        if (draft.budget !== saved.budget) settings.jevBudget = draft.budget;
        const changed = optionsChanged(draft);
        if (changed.length || promptState) {
            const next = { ...settings.jevOptions, ...getJevOptions() };
            for (const key of changed) next[key] = draft[key];
            if (promptState) {
                next.preset = promptState.preset;
                next.prompt = promptState.prompt;
                settings.jevPromptLibrary = promptState.library;
            }
            settings.jevOptions = next;
        }
        if (pending.character) setCharacterJevRecall(settings, avatar, draft.character ? 'on' : 'off');
        // An injection-cap-only edit does not change what Jev assessed.
        // Recheck admission with the new cap instead of paying to reassess.
        if (pending.character || changed.length || promptState || draft.profile !== saved.profile || draft.connectionMethod !== saved.connectionMethod)
            jevDecisionCache.clear();
        saveSettingsDebounced();
        saved = read();
        if (promptState) {
            promptModel.commit(promptState);
            savedPrompt = JSON.stringify(promptState);
            promptUi.render();
        }
        refresh();
        return true;
    };
    refresh();
    if (jevDirectKeySaving) {
        const pending = jevDirectKeySaving;
        pending.then(() => {}, () => {}).then(() => { if (isOpen()) refresh(); });
    }
    const canStageRecommendation=()=>isOpen()&&!isDirty()&&!jevDirectKeySaving&&!directTestBusy&&!promptUi?.isBusy()&&
        !directKey.value.trim()&&(connectionMethod.value!=="direct"||Boolean(storedDirect()));
    const stageRecommendation=plan=>{
        if(!canStageRecommendation())return false;
        initializePrompt(true);
        budget.value=String(plan.budget);
        modes.find(input=>input.value===plan.mode).checked=true;
        field("reading-mode-full").checked=true;
        controls.bonus.checked=plan.bonus;
        controls.partialInjection.checked=plan.partialInjection;
        controls.messageLength.value=String(plan.messageLength);
        controls.loreLength.value=String(plan.loreLength);
        promptModel.chooseBuiltin(plan.preset);
        promptUi.render(); refresh(); return true;
    };
    return { isDirty, save, canStageRecommendation, stageRecommendation, canSave: () => saveEnabled, isBusy: () => Boolean(jevDirectKeySaving || directTestBusy || promptUi?.isBusy()) };
}

// All IDs inside a book row are namespaced so several editors, including
// nested character cards, can coexist without selector or label collisions.
function bookField(root, id) {
    return root.querySelector('[data-stlo-field="' + id + '"]');
}

function createBookAdvanced(root, currentSettings, characterAvatar, showBookJev, prefix) {
    const policies = ['normal', 'protect', 'guarantee', 'exempt'];
    const policy = policies.includes(currentSettings.alwaysOnPolicy) ? currentSettings.alwaysOnPolicy : getProtectAlwaysOn() ? 'protect' : 'normal';
    const policyLabels = ['Default (no extra protection)', '🔵 Protect first', '🔵 Guarantee injection', '🔵 Exclude from budget'];
    root.innerHTML = `
            <section class="stlo-book-callout stlo-book-order-budget">
                <div class="stlo-book-callout-title stlo-field-heading"><i class="fa-solid fa-arrow-down-up-across-line" aria-hidden="true"></i><h4 data-i18n="stlo.manager.orderBudget">Order and budget</h4></div>
                <div class="stlo-toggle-block">
                    <div class="stlo-option-line">
                        <label class="checkbox_label stlo-checkrow" for="lorebook-order-adjustment-enabled">
                        <input type="checkbox" id="lorebook-order-adjustment-enabled"
                               ${currentSettings.orderAdjustment !== 0 ? 'checked' : ''}>
                        <span class="checkmark"></span>
                        <span data-i18n="stlo.modal.order.enableLabel">Enable Order Adjustment</span>
                    </label>
                    <details class="stlo-info stlo-info-end">
                        <summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary>
                        <div class="stlo-info-body"><small data-i18n="stlo.modal.order.help">Fine-tune processing order within this lorebook's priority level</small></div>
                    </details>
                    </div>
                </div>

                <div class="world_entry_form_control stlo-order-controls" id="lorebook-order-adjustment-container" ${currentSettings.orderAdjustment !== 0 ? '' : 'hidden'}>
                    <div class="stlo-field-heading">
                        <h4 data-i18n="stlo.modal.order.title">Order Adjustment</h4>
                        <details class="stlo-info">
                            <summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary>
                            <div class="stlo-info-body"><small data-i18n="stlo.modal.order.explain">Higher values process first. Examples: +250 for slight boost, -500 for lower priority.</small></div>
                        </details>
                    </div>
                    <div class="stlo-inline-number">
                        <input type="number" id="lorebook-order-adjustment" class="text_pole textarea_compact"
                               value="${Number(currentSettings.orderAdjustment) || 0}" min="-10000" max="10000" step="1"
                               placeholder="0" style="width: 100px;">
                        <details class="stlo-info"><summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary><div class="stlo-info-body"><small data-i18n="stlo.modal.order.range">-10k to +10k</small></div></details>
                    </div>

                    <div class="stlo-toggle-block">
                        <div class="stlo-option-line">
                            <label class="checkbox_label stlo-checkrow" for="lorebook-order-adjustment-group-only">
                                <input type="checkbox" id="lorebook-order-adjustment-group-only"
                                       ${currentSettings.orderAdjustmentGroupOnly ? 'checked' : ''}>
                                <span class="checkmark"></span>
                                <span data-i18n="stlo.modal.order.groupOnly.label">Group Chats Only</span>
                            </label>
                            <details class="stlo-info stlo-info-end">
                                <summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary>
                                <div class="stlo-info-body"><small data-i18n="stlo.modal.order.groupOnly.help">Only apply order adjustment during group chats (ignored in single character chats)</small></div>
                            </details>
                        </div>
                    </div>
                </div>
                <div class="stlo-toggle-block">
                    <label class="checkbox_label stlo-checkrow" for="${SELECTORS.LOREBOOK_RANDOM_TRIM}">
                        <input type="checkbox" id="${SELECTORS.LOREBOOK_RANDOM_TRIM}" ${currentSettings.randomTrim ? 'checked' : ''}>
                        <span class="checkmark"></span>
                        <span data-i18n="stlo.budget.randomTrim">Random trim (drop random entries when over budget)</span>
                    </label>
                </div>
            </section>
                <section class="stlo-book-callout stlo-always-on-policy">
                    <div class="stlo-book-callout-title stlo-field-heading"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i><h4 data-i18n="stlo.alwaysOn.title">Always-on entries</h4>${infoHelp('stlo.alwaysOn.help', 'Default: no extra protection. Protect: prioritize eligible blue entries, but trim them if necessary. Guarantee: retain eligible blue entries even beyond the World Info and book limits; their tokens still count. Exclude: retain them without charging either limit. Existing legacy protection is shown as Protect until changed for this book. Jev limits and native activation conditions still apply. Whole-book Ignore budget takes precedence.')}</div>
                    ${policies.map((value, i) => `<label class="stlo-checkrow stlo-policy-radio" for="stlo-always-on-${value}"><input type="radio" id="stlo-always-on-${value}" name="${prefix}always-on-policy" value="${value}" ${policy === value ? 'checked' : ''} ${!showBookJev ? 'disabled' : ''}><span data-i18n="stlo.alwaysOn.${value}">${policyLabels[i]}</span></label>`).join('')}
                </section>
                ${showBookJev ? `<section class="stlo-book-callout stlo-book-jev-settings">
                    <div class="stlo-book-callout-title stlo-field-heading"><i class="fa-solid fa-brain" aria-hidden="true"></i><h4 data-i18n="stlo.manager.bookJevSettings">Jev settings</h4></div>
                            <div class="stlo-option-line"><label class="checkbox_label stlo-checkrow" for="stlo-jev-exclude"><input type="checkbox" id="stlo-jev-exclude" ${currentSettings.jevExclude === true ? "checked" : ""}><span class="checkmark"></span><span data-i18n="stlo.jev.exclude">Exclude this lorebook from Jev</span></label>${infoHelp('stlo.jev.excludeHelp', 'This book keeps native activation, including configured vector retrieval.')}</div>
                            ${jevReadingOptions(currentSettings.jevReadingMode, { book: true, prefix })}
                            <div class="stlo-legacy-book" ${characterAvatar ? "hidden" : ""}>
                            <div class="stlo-option-line"><label class="checkbox_label stlo-checkrow" for="stlo-jev-recall"><input type="checkbox" id="stlo-jev-recall" ${currentSettings.jevRecall === true ? "checked" : ""}><span class="checkmark"></span><span data-i18n="stlo.jev.legacyBook">Use Jev for this book in group chats</span></label>${infoHelp('stlo.jev.legacyBookHelp', 'Applies when using this book in a group chat.')}</div>
                            </div>
                </section>` : ''}
                <section class="stlo-book-callout stlo-book-vector">
                <div class="stlo-book-callout-title stlo-field-heading">
                    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><h4 data-i18n="stlo.vector.threshold.title">Vector similarity threshold</h4>
                    <details class="stlo-info">
                        <summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary>
                        <div class="stlo-info-body"><small data-i18n="stlo.vector.threshold.help">Enter a value from 0 to 1. Leave blank to use the global setting. Different thresholds can require additional requests, time and cost.</small></div>
                    </details>
                </div>
                <input type="number" id="${SELECTORS.LOREBOOK_VECTOR_THRESHOLD}" class="text_pole textarea_compact"
                       min="0" max="1" step="0.01" placeholder="Leave blank to use global setting" data-i18n="[placeholder]stlo.vector.threshold.placeholder"
                       value="${currentSettings.vectorThresholdEnabled === true
                           && typeof currentSettings.vectorThreshold === 'number'
                           ? currentSettings.vectorThreshold : ''}">
                </section>
            <details class="stlo-advanced-drawer stlo-book-callout stlo-book-group-callout">
                    <summary><i class="fa-solid fa-users" aria-hidden="true"></i> <span data-i18n="stlo.modal.groupOverrides.title">Group Chat Overrides</span></summary>
                    <div class="stlo-group-body">
                        <div class="stlo-toggle-block">
                            <div class="stlo-option-line">
                                <label class="checkbox_label stlo-checkrow" for="lorebook-only-when-speaking">
                                    <input type="checkbox" id="lorebook-only-when-speaking" ${currentSettings.onlyWhenSpeaking ? 'checked' : ''}>
                                    <span class="checkmark"></span>
                                    <span data-i18n="stlo.modal.onlyWhenSpeaking.label">Only use when an assigned character speaks</span>
                                </label>
                                ${infoHelp('stlo.modal.onlyWhenSpeaking.help.1', 'Applies only in group chats. When checked, this lorebook is used only on turns by assigned characters (none assigned means no injection). When unchecked, unassigned characters use the lorebook defaults.')}
                            </div>
                        </div>
                        <div id="advanced-priority-sections" class="stlo-group-cards"></div>
                        <button type="button" class="menu_button stlo-group-add" id="stlo-group-add-character"><i class="fa-solid fa-plus" aria-hidden="true"></i><span data-i18n="stlo.modal.groupOverrides.add">Add character</span></button>
                    </div>
                </details>
        `;
    for (const node of root.querySelectorAll('[id]')) {
        const original = node.id;
        node.dataset.stloField = original;
        node.id = prefix + original;
    }
    for (const label of root.querySelectorAll('label[for]')) label.htmlFor = prefix + label.htmlFor;
    applyStloLocale(root);
}

function readBookAdvancedSettings(root, currentSettings, characterAvatar, showBookJev, validate = true) {
    const field = id => bookField(root, id);
    const required = ['lorebook-order-adjustment-enabled', 'lorebook-order-adjustment',
        'lorebook-order-adjustment-group-only', 'lorebook-only-when-speaking'];
    const fail = (fallback, key) => { toastr.error(translate(fallback, key), slothToastTitle()); return null; };
    if (required.some(id => !field(id))) return fail('Settings form not properly loaded. Please try again.', 'stlo.validation.formNotLoaded');
    const orderEnabled = field('lorebook-order-adjustment-enabled').checked;
    const rawOrder = field('lorebook-order-adjustment').value;
    const orderAdjustment = orderEnabled ? Number(rawOrder) : 0;
    if (validate && ((orderEnabled && !rawOrder.trim()) || !Number.isInteger(orderAdjustment) || Math.abs(orderAdjustment) > 10000)) {
        return fail('Order adjustment must be between -10000 and 10000', 'stlo.validation.orderAdjustmentRange');
    }
    const thresholdField = field(SELECTORS.LOREBOOK_VECTOR_THRESHOLD);
    const rawThreshold = String(thresholdField?.value ?? '').trim();
    const vectorThreshold = thresholdField?.validity.badInput ? NaN : rawThreshold === '' ? null : Number(rawThreshold);
    if (validate && vectorThreshold !== null && (!Number.isFinite(vectorThreshold) || vectorThreshold < 0 || vectorThreshold > 1)) {
        return fail('Enter a vector threshold between 0 and 1.', 'stlo.manager.thresholdRange');
    }
    // A collapsed or unopened drawer does not discard its saved assignments.
    const characterOverrides = getCharacterOverrides(root, currentSettings.characterOverrides || {});
    if (characterOverrides === null) return null;
    const policy = root.querySelector('input[data-stlo-field^="stlo-always-on-"]:checked')?.value;
    const result = {
        alwaysOnPolicy: showBookJev && ['normal', 'protect', 'guarantee', 'exempt'].includes(policy) ? policy : (currentSettings.alwaysOnPolicy ?? 'inherit'),
        orderAdjustment, characterOverrides,
        orderAdjustmentGroupOnly: field('lorebook-order-adjustment-group-only').checked,
        onlyWhenSpeaking: field('lorebook-only-when-speaking').checked,
        randomTrim: Boolean(field(SELECTORS.LOREBOOK_RANDOM_TRIM)?.checked),
        vectorThreshold, vectorThresholdEnabled: rawThreshold !== '',
    };
    if (showBookJev) {
        result.jevExclude = field('stlo-jev-exclude')?.checked === true;
        const readingMode=root.querySelector('input[data-stlo-field^="stlo-jev-book-reading-mode-"]:checked')?.value;
        if(['inherit','full','summary','two-stage'].includes(readingMode))result.jevReadingMode=readingMode;
        if (!characterAvatar) result.jevRecall = field('stlo-jev-recall')?.checked === true;
    }
    return result;
}

function changedBookFields(baseline, next) {
    return Object.fromEntries(Object.entries(next).filter(([key, value]) => !baseline || !equalBookSetting(baseline[key], value)));
}

function removeModalListeners(listeners) {
    for (const { element, event, handler, capture } of listeners) element.removeEventListener(event, handler, Boolean(capture));
    listeners.length = 0;
}

function openLorebookSettings(worldName = null) {
    return openStloSettings('budget', worldName);
}

function mountLorebookBudget(root, worldName = null, onChange = () => {}) {
    root.classList.add('stlo-modal-ui', 'stlo-book-manager');
    const context = getContext();
    const characterAvatar = getJevCharacterAvatar(context);
    const {scope, linked} = getManagerBookContext(context);
    const activeExtras = new Set([...selected_world_info, context.chatMetadata?.[METADATA_KEY], power_user.persona_description_lorebook].filter(Boolean));
    const currentScope = () => managerBookScope() === scope;
    const canRemove = name => {
        const current = getManagerBookContext();
        return current.scope === scope && !current.linked.has(name);
    };
    const showBookJev = HAS_WORLDINFO_SCAN_DONE;
    let maxContext = Number(getMaxContextSize());
    let totalBudget = calculateTotalWIBudget(maxContext);
    const tr = (fallback, key) => translate(fallback, 'stlo.manager.' + key);
    const missingBook = () => tr('This lorebook was removed or renamed. Add it again under its current name.', 'missingBook');
    let listSource, names = new Set();
    const available = () => {
        if (listSource !== world_names) {
            listSource = world_names;
            names = new Set((Array.isArray(listSource) ? listSource : []).filter(name => typeof name === 'string' && name.trim()));
        }
        return names;
    };
    const listeners = new AbortController();
    const cards = new Map();
    const byName = new Map();
    const index = createManagerBookIndex(extension_settings[EXTENSION_NAME]?.managerBookIndex, scope);
    let alive = true, saving = false, serial = 0, mounting = false, indexChanged = false;
    // Read metadata only for visible linked books or books explicitly added.
    let readTail = Promise.resolve();
    const reading = new Map();
    const readMetadata = name => {
        if (reading.has(name)) return reading.get(name);
        const read = readTail.then(async () => {
            if (!alive) return null;
            const cached = getCachedLorebook(name);
            if (cached) return structuredClone(cached[EXTENSION_NAME] || {});
            const response = await fetch('/api/worldinfo/get', {
                method:'POST', headers:getRequestHeaders(), body:JSON.stringify({name}),
                cache:'no-store', signal:listeners.signal,
            });
            if (!response.ok) throw Error('Could not read lorebook settings.');
            const data = await response.json();
            if (!available().has(name) || !data?.entries || typeof data.entries !== 'object' || Array.isArray(data.entries)) throw Error('Invalid lorebook data.');
            return structuredClone(data[EXTENSION_NAME] || {});
        }).finally(()=>reading.delete(name));
        reading.set(name,read);
        readTail = read.catch(()=>{});
        return read;
    };
    const persistIndex = () => {
        if (!indexChanged) return;
        indexChanged = false;
        const settings = extension_settings[EXTENSION_NAME] ??= {};
        settings.managerBookIndex = index.snapshot(settings.managerBookIndex);
        saveSettingsDebounced();
    };
    const markIndex = changed => { if (changed) indexChanged = true; };
    root.innerHTML = `
        <div class="stlo-section stlo-manager-top">
            <div class="stlo-budget-overview">
                <div class="stlo-global-budget-context"><span data-i18n="stlo.budget.context">Current RP context</span><strong data-stlo-global-context></strong></div>
                <div class="stlo-manager-total-row">
                    <span class="stlo-manager-total-label" data-i18n="stlo.budget.total">Total lorebook budget</span>
                    <details class="stlo-info"><summary aria-label="Show help" data-i18n="[aria-label]stlo.ui.showHelp">i</summary><div class="stlo-info-body">
                        <small data-i18n="stlo.budget.totalHelp">Max context × context %. A lower nonzero token cap takes precedence. A cap of 0 removes only the token cap.</small>
                        <small data-i18n="stlo.budget.nativeHelp">Save Settings applies the budget to SillyTavern's World Info settings. Max context follows the current RP preset.</small>
                    </div></details>
                    <strong class="stlo-manager-total"></strong>
                </div>
            </div>
            <div class="stlo-global-budget-fields">
                <label><span data-i18n="stlo.budget.percent">Context budget (%)</span><input type="number" class="text_pole" data-stlo-global-percent min="1" max="100" step="1" required></label>
                <label><span data-i18n="stlo.budget.cap">Budget cap (tokens)</span><input type="number" class="text_pole" data-stlo-global-cap min="0" max="65536" step="1" required></label>
                <small data-stlo-global-status role="status" aria-live="polite"></small>
            </div>
        </div>
        <div class="stlo-book-list-heading stlo-book-row">
            <span data-i18n="stlo.manager.columnBook">Lorebook</span>
            <div class="stlo-priority-heading"><span data-i18n="stlo.priority.label">Priority score</span>${infoHelp('stlo.modal.priority.help', 'Higher scores are processed first: 5 is highest, 1 is lowest, and 3 is the default.')}</div>
            <div class="stlo-priority-heading"><span data-i18n="stlo.manager.columnLimit">Maximum injection</span>${infoHelp('stlo.manager.limitHelp', 'A book can use up to this limit, not a reserved share. Unused budget is shared.')}</div>
            <span></span>
        </div>
        <div class="stlo-book-cards"></div>
        <small class="stlo-manager-empty" role="status"></small>
        <div class="stlo-manager-filter">
            <div class="stlo-option-line">
                <label class="checkbox_label stlo-checkrow" for="stlo-manager-all">
                    <input type="checkbox" id="stlo-manager-all">
                    <span class="checkmark"></span><span data-i18n="stlo.manager.all">Show all lorebooks</span>
                </label>
                ${infoHelp('stlo.manager.filterHelp', 'Show all lorebooks expands the add list only. It does not activate them.')}
            </div>
        </div>
        <div class="stlo-manager-actions">
            <div class="stlo-manager-add-row">
                <select class="text_pole stlo-manager-add-select" aria-label="Choose a lorebook" data-i18n="[aria-label]stlo.manager.choose"></select>
                <button type="button" class="menu_button stlo-manager-add"><i class="fa-solid fa-plus" aria-hidden="true"></i><span data-i18n="stlo.manager.add">Add lorebook</span></button>
            </div>
        </div>
        <small class="stlo-manager-status" role="status" aria-live="polite"></small>`;
    applyStloLocale(root);
    const list = root.querySelector('.stlo-book-cards');
    const heading = root.querySelector('.stlo-book-list-heading');
    const add = root.querySelector('.stlo-manager-add');
    const addPicker = root.querySelector('.stlo-manager-add-select');
    let saveEnabled = false;
    const showAll = root.querySelector('#stlo-manager-all');
    const status = root.querySelector('.stlo-manager-status');
    const empty = root.querySelector('.stlo-manager-empty');
    const formatTokens = value => value.toLocaleString(stloDisplayLocale()) + ' ' + tr('tokens', 'tokens');
    const globalPercent = root.querySelector('[data-stlo-global-percent]');
    const globalCap = root.querySelector('[data-stlo-global-cap]');
    const nativePercent = document.getElementById('world_info_budget');
    const nativeCap = document.getElementById('world_info_budget_cap');
    const globalStatus = root.querySelector('[data-stlo-global-status]');
    const nativeBudgetControls = [[globalPercent,nativePercent],[globalCap,nativeCap]];
    const globalBaseline = new Map();
    const nativeBudgetValue = control => String(control === globalPercent ? world_info_budget : world_info_budget_cap);
    const globalDirty = () => nativeBudgetControls.some(([control,native]) => native && control.value !== nativeBudgetValue(control));
    for (const [control,native] of nativeBudgetControls) {
        control.disabled = !native;
        if (native?.min) control.min = native.min;
        if (native?.max) control.max = native.max;
    }
    if (!nativePercent || !nativeCap) globalStatus.textContent = translate('Native World Info controls are unavailable.', 'stlo.budget.nativeUnavailable');

    const eligible = () => [...available()].filter(name => showAll.checked || activeExtras.has(name));
    let addNames;
    const hasUnsavedChanges = () => globalDirty() || [...cards.values()].some(card => card.dirty || card.membershipDirty);
    const updateChanges = (message = '') => {
        if (mounting) return;
        const dirty = hasUnsavedChanges();
        saveEnabled = !saving && dirty && currentScope() && ![...cards.values()].some(card => card.loading);
        const statusText = message || (dirty ? tr('Unsaved changes', 'dirtyStatus') : '');
        if (status.textContent !== statusText) status.textContent = statusText;
        onChange();
    };
    const updateChoices = () => {
        if (mounting) return;
        const names = eligible().filter(name => !byName.has(name));
        let pending = false;
        for (const card of cards.values()) {
            if (card.loading || !card.name) pending = true;
            if (card.name) continue;
            card.picker.replaceChildren(new Option(tr('Choose a lorebook', 'choose'), ''), ...names.map(name => new Option(name, name)));
            card.picker.disabled = !names.length;
        }
        add.disabled = saving || pending || !names.length;
        if (!addNames || addNames.length !== names.length || names.some((name, index) => name !== addNames[index])) {
            const previouslySelected = addPicker.value;
            addPicker.replaceChildren(...(names.length ? names.map(name => new Option(name, name)) : [new Option(tr('Choose a lorebook', 'choose'), '')]));
            if (names.includes(previouslySelected)) addPicker.value = previouslySelected;
            addNames = names;
        }
        addPicker.disabled = add.disabled;
        add.title = !pending && !names.length
            ? (showAll.checked ? tr('All available books are already listed.', 'allAdded') : tr('No more active non-character books. Enable Show all lorebooks to add another book.', 'linkedAdded'))
            : '';
        heading.hidden = !cards.size;
        empty.textContent = !cards.size && !names.length ? tr('No lorebooks in this list. Enable Show all lorebooks to see other books.', 'empty') : '';
        empty.hidden = !empty.textContent;
    };

    const modeHasAmount = mode => ['fixed', 'percentage_budget', 'percentage_context'].includes(mode);
    const updatePreview = card => {
        if (card.mode.value === 'ignore_budget') {
            card.preview.textContent = HAS_WORLDINFO_SCAN_DONE
                ? tr('Outside the World Info budget; Jev limits still apply.', 'ignoreBudgetHelp')
                : tr('Requires World Info scan support.', 'ignoreBudgetUnsupported');
            return;
        }
        const denominator = card.mode.value === 'percentage_budget' ? totalBudget : card.mode.value === 'percentage_context' ? maxContext : 0;
        const value = card.budget.valueAsNumber;
        card.preview.textContent = denominator > 0 && Number.isInteger(value) && value >= 1 && value <= 100
            ? '≈ ' + formatTokens(Math.floor((value / 100) * denominator)) : '';
    };
    const validGlobal = control => control.value !== '' && Number.isSafeInteger(control.valueAsNumber) && control.checkValidity();
    const previewGlobalBudget = () => {
        maxContext = Number(getMaxContextSize());
        const valid = nativeBudgetControls.every(([control,native]) => !native || validGlobal(control));
        totalBudget = valid ? calculateTotalWIBudget(maxContext, nativePercent ? globalPercent.valueAsNumber : world_info_budget, nativeCap ? globalCap.valueAsNumber : world_info_budget_cap) : 0;
        root.querySelector('[data-stlo-global-context]').textContent = maxContext > 0 ? formatTokens(maxContext) : '—';
        root.querySelector('.stlo-manager-total').textContent = totalBudget > 0 ? formatTokens(totalBudget) : '—';
        for (const card of cards.values()) updatePreview(card);
        updateChanges();
    };
    const refreshGlobalBudget = () => {
        if (!alive) return;
        for (const [control] of nativeBudgetControls) {
            const next = nativeBudgetValue(control);
            if (!globalBaseline.has(control) || control.value === globalBaseline.get(control)) control.value = next;
            globalBaseline.set(control, next);
        }
        previewGlobalBudget();
        updateStloJevGlobalBudget(root.closest('.stlo-settings'));
    };
    for (const [control,native] of nativeBudgetControls) {
        if (!native) continue;
        control.addEventListener('input', previewGlobalBudget, { signal:listeners.signal });
        control.addEventListener('change', previewGlobalBudget, { signal:listeners.signal });
        $(native).on('input.stloGlobalBudget change.stloGlobalBudget', refreshGlobalBudget);
    }
    const applyBudgetMode = card => {
        const mode = card.mode.value;
        if (modeHasAmount(card.activeMode) && card.activeMode !== mode) {
            card.values.set(card.activeMode, card.budget.value);
        }
        if (mode !== card.activeMode) {
            card.budget.hidden = !modeHasAmount(mode);
            card.budget.disabled = !modeHasAmount(mode);
            card.budget.max = mode === 'fixed' ? String(Number.MAX_SAFE_INTEGER) : '100';
            card.budget.value = modeHasAmount(mode) ? (card.values.get(mode) ?? '') : '';
            card.activeMode = mode;
        }
        updatePreview(card);
    };
    const refreshCardDirty = card => {
        if (!card.initial) return;
        const dirty = card.advancedDirty || card.priority.validity.badInput || (modeHasAmount(card.mode.value) && card.budget.validity.badInput)
            || Number(card.priority.value || 0) !== card.initial.priority || card.mode.value !== card.initial.budgetMode
            || (modeHasAmount(card.mode.value) && Number(card.budget.value || 0) !== card.initial.budget)
            || (modeHasAmount(card.mode.value) && card.budget.value === '');
        if (card.dirty === dirty) return;
        card.dirty = dirty;
        card.state.textContent = dirty || card.membershipDirty ? tr('Modified', 'modified') : '';
        updateChanges();
    };
    const removeCard = card => {
        // Linked rows are never removable. Explicit extras use this scope only.
        if (card.name) {
            markIndex(index.remove(card.name, linked));
            persistIndex();
        }
        removeModalListeners(card.editorListeners);
        byName.delete(card.name);
        cards.delete(card.element);
        card.element.remove();
    };
    const loadCard = async (card, name, suppliedMetadata = null) => {
        if (!alive || card.loading || !name || byName.has(name)) return;
        if (!available().has(name)) {
            updateChoices();
            updateChanges(missingBook() + ' ' + name);
            return;
        }
        card.name = name;
        byName.set(name, card);
        card.loading = true;
        const locked = linked.has(name);
        card.remove.firstElementChild.classList.toggle('fa-xmark', !locked);
        card.remove.firstElementChild.classList.toggle('fa-lock', locked);
        card.remove.title = locked
            ? tr('Linked to this character or group: cannot remove or reset', 'linkedLocked')
            : tr('Reset STLO settings and remove this book from the list (keeps lore and links)', 'remove');
        card.remove.setAttribute('aria-label', card.remove.title);
        card.picker.hidden = true;
        card.title.textContent = name;
        card.state.textContent = tr('Loading settings…', 'loading');
        card.remove.disabled = true;
        updateChoices();
        updateChanges();
        let loadError = '';
        try {
            const stored = suppliedMetadata ?? await readMetadata(name);
            if (!alive || !cards.has(card.element)) return;
            if (!stored || !available().has(name)) throw Error('Could not load the selected lorebook.');
            card.membershipDirty = card.manual && !locked && !index.contains(name);
            const settings = { ...DEFAULT_LOREBOOK_SETTINGS, ...stored };
            card.stored = stored;
            card.settings = settings;
            const priority = Number(settings.priority);
            card.priority.value = Number.isInteger(priority) && priority >= 1 && priority <= 5 ? String(priority) : '3';
            const mode = modeHasAmount(settings.budgetMode) || settings.budgetMode === 'ignore_budget' ? settings.budgetMode : 'default';
            card.mode.value = mode;
            const budget = Number(settings.budget);
            card.values = new Map([['fixed', '500'], ['percentage_budget', '25'], ['percentage_context', '25']]);
            if (modeHasAmount(mode) && Number.isSafeInteger(budget) && budget > 0) card.values.set(mode, String(budget));
            applyBudgetMode(card);
            card.initial = { priority: Number(card.priority.value), budgetMode: mode, budget: Number(card.budget.value) };
            card.priority.parentElement.hidden = false;
            card.mode.closest('.stlo-book-limit').hidden = false;
            card.advanced.hidden = false;
            card.state.textContent = card.membershipDirty ? tr('Modified','modified') : '';
        } catch (error) {
            if (!alive || !cards.has(card.element)) return;
            typeof slothDebug !== "undefined" && slothDebug.record('budget.load.failed', null, 'error');
            console.error('🦥 STLO', '[STLO] Could not open book settings:', name, error);
            if (!alive || !cards.has(card.element)) return;
            card.membershipDirty = false;
            if (!locked) {
                byName.delete(name);
                card.name = '';
                card.title.textContent = '';
                card.state.textContent = '';
                card.picker.hidden = false;
            } else card.state.textContent = tr('Could not load lorebook settings.', 'loadFailed');
            loadError = (available().has(name) ? tr('Could not load lorebook settings.', 'loadFailed')
                : missingBook()) + ' ' + name;
        } finally {
            if (alive && cards.has(card.element)) {
                card.loading = false;
                card.remove.disabled = locked;
                card.drag.disabled = !card.initial;
                updateChoices();
                updateChanges(loadError);
            }
        }
    };
    const addCard = (initialName = '', manual = false, metadata = null) => {
        const element = document.createElement('section');
        element.className = 'stlo-book-card';
        const prefix = 'stlo-book-' + (++serial) + '-';
        element.dataset.stloPrefix = prefix;
        element.innerHTML = `
            <div class="stlo-book-row">
                <div class="stlo-book-heading">
                    <button type="button" class="stlo-book-drag" disabled><i class="fa-solid fa-bars" aria-hidden="true"></i></button>
                    <strong class="stlo-book-title"></strong>
                    <select class="text_pole textarea_compact stlo-book-picker" aria-label="Choose a lorebook" data-i18n="[aria-label]stlo.manager.choose"></select>
                </div>
                <div class="stlo-book-priority" hidden>
                    <div class="stlo-row-label stlo-priority-heading"><label for="${prefix}priority" data-i18n="stlo.priority.label">Priority score</label>${infoHelp('stlo.modal.priority.help', 'Higher scores are processed first: 5 is highest, 1 is lowest, and 3 is the default.')}</div>
                    <input class="text_pole textarea_compact" id="${prefix}priority" data-stlo-field="${SELECTORS.LOREBOOK_PRIORITY_SELECT}" type="number" min="1" max="5" step="1" inputmode="numeric" required aria-label="Priority score" data-i18n="[aria-label]stlo.priority.label">
                </div>
                <div class="stlo-book-limit" hidden>
                    <div class="stlo-row-label stlo-priority-heading"><span data-i18n="stlo.manager.columnLimit">Maximum injection</span>${infoHelp('stlo.manager.limitHelp', 'A book can use up to this limit, not a reserved share. Unused budget is shared.')}</div>
                    <div class="stlo-budget-unit">
                        <input type="number" class="text_pole textarea_compact stlo-budget-number" id="${prefix}budget" min="1" step="1" inputmode="numeric" required aria-label="Maximum injection" data-i18n="[aria-label]stlo.manager.columnLimit" aria-describedby="${prefix}preview">
                        <select class="text_pole textarea_compact stlo-budget-mode-select" aria-label="Budget unit" data-i18n="[aria-label]stlo.manager.unit">
                            <option value="default" data-i18n="stlo.manager.individualLimit">No individual limit</option>
                            <option value="percentage_budget" data-i18n="stlo.manager.wiUnit">Lorebook budget %</option>
                            <option value="percentage_context" data-i18n="stlo.manager.contextUnit">Max context %</option>
                            <option value="fixed" data-i18n="stlo.manager.tokens">Tokens</option>
                            <option value="ignore_budget" data-i18n="stlo.manager.ignoreBudget" ${HAS_WORLDINFO_SCAN_DONE ? '' : 'disabled'}>Ignore budget</option>
                        </select>
                    </div>
                    <small id="${prefix}preview" class="stlo-budget-preview"></small>
                </div>
                <button type="button" class="menu_button stlo-book-remove"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
            </div>
            <div class="stlo-book-footer">
                <details class="stlo-book-advanced" hidden>
                    <summary data-i18n="stlo.manager.advanced">Advanced settings</summary>
                    <div class="stlo-book-advanced-body"></div>
                </details>
                <small class="stlo-book-state"></small>
            </div>`;
        const card = {
            element, prefix, picker: element.querySelector('.stlo-book-picker'), title: element.querySelector('.stlo-book-title'),
            state: element.querySelector('.stlo-book-state'), remove: element.querySelector('.stlo-book-remove'), drag: element.querySelector('.stlo-book-drag'),
            priority: element.querySelector('.stlo-book-priority input'), mode: element.querySelector('.stlo-budget-mode-select'),
            budget: element.querySelector('.stlo-budget-number'), preview: element.querySelector('.stlo-budget-preview'),
            advanced: element.querySelector('.stlo-book-advanced'), editorListeners: [], name: '', loading: false,
            dirty: false, advancedDirty: false, membershipDirty:false, manual,
        };
        card.remove.title = tr('Reset STLO settings and remove this book from the list (keeps lore and links)', 'remove');
        card.remove.setAttribute('aria-label', card.remove.title);
        card.drag.title = tr('Reorder books by dragging or using the up/down arrow keys (display order only)', 'reorder');
        card.drag.setAttribute('aria-label', card.drag.title);
        applyStloLocale(element);
        cards.set(element, card);
        list.appendChild(element);
        if (initialName) card.loaded = loadCard(card, initialName, metadata);
        else {
            updateChoices();
            card.picker.focus();
        }
        return card;
    };
    const openBook = name => {
        if (saving || !name || !currentScope()) return;
        const card = byName.get(name);
        if (card) {
            card.element.scrollIntoView({ block: 'nearest' });
            if (!card.loading) card.priority.focus();
        } else if (available().has(name)) {
            const pending = [...cards.values()].find(row => !row.name);
            if (pending) { pending.manual=true; pending.loaded=loadCard(pending,name); }
            else addCard(name,true);
        } else {
            updateChanges(missingBook() + ' ' + name);
        }
    };
    const prepareRecommendation=async plan=>{
        if(!alive||saving||!currentScope()||hasUnsavedChanges()||!nativePercent||!nativeCap)return false;
        const valid=(control,value)=>Number.isSafeInteger(value)&&value>=Number(control.min||0)&&value<=Number(control.max||Number.MAX_SAFE_INTEGER);
        if(!valid(globalPercent,plan.percent)||!valid(globalCap,plan.cap))return false;
        // Ready linked roles are already loaded by this manager. Do not scan or fetch another book.
        const targets=plan.books.map(book=>byName.get(book.name));
        if(targets.some(card=>!card))return false;
        await Promise.all(targets.map(card=>card.loaded));
        return alive&&!saving&&currentScope()&&!hasUnsavedChanges()&&targets.every((card,i)=>card.initial&&!card.loading&&card.name===plan.books[i].name&&byName.get(card.name)===card&&valid(card.priority,plan.books[i].priority));
    };
    const recommendationValues=plan=>{
        const values=Object.create(null);
        for(const book of plan.books){const card=byName.get(book.name), mode=card.mode.value;
            const budget=mode==="fixed"?Number(card.budget.value).toLocaleString(stloDisplayLocale()):modeHasAmount(mode)?card.budget.value+"% ("+tr(mode==="percentage_context"?"Max context %":"Lorebook budget %",mode==="percentage_context"?"contextUnit":"wiUnit")+")":tr(mode==="ignore_budget"?"Ignore budget":"No individual limit",mode==="ignore_budget"?"ignoreBudget":"individualLimit");
            values[book.name]={budget,priority:card.priority.valueAsNumber};}
        return {percent:globalPercent.valueAsNumber,cap:globalCap.valueAsNumber,total:calculateTotalWIBudget(Number(getMaxContextSize()),globalPercent.valueAsNumber,globalCap.valueAsNumber),books:values};
    };
    const stageRecommendation=plan=>{
        globalPercent.value=String(plan.percent);globalCap.value=String(plan.cap);
        for(const book of plan.books){const card=byName.get(book.name);card.priority.value=String(book.priority);card.mode.value="fixed";applyBudgetMode(card);card.budget.value=String(book.budget);card.values.set("fixed",card.budget.value);refreshCardDirty(card);}
        previewGlobalBudget();
    };
    const saveAll = async () => {
        if (saving || !saveEnabled || !currentScope()) return false;
        const globalEdits = nativeBudgetControls.filter(([control,native]) => native && control.value !== nativeBudgetValue(control));
        for (const [control] of globalEdits) {
            if (!validGlobal(control)) { control.reportValidity(); return false; }
        }
        const jobs = [];
        for (const card of cards.values()) {
            if (!card.dirty && !card.membershipDirty) continue;
            if (!card.initial || !available().has(card.name)) return;
            const next = {};
            let advanced;
            const mode = card.mode.value;
            const priority = card.priority.valueAsNumber;
            if (priority !== card.initial.priority) {
                if (!card.priority.reportValidity()) return;
                next.priority = priority === 3 ? null : priority;
            }
            const budget = modeHasAmount(mode) ? card.budget.valueAsNumber : 0;
            if (modeHasAmount(mode) && (mode !== card.initial.budgetMode || budget !== card.initial.budget) && !card.budget.reportValidity()) return;
            if (mode !== card.initial.budgetMode) next.budgetMode = mode;
            if (mode !== card.initial.budgetMode || budget !== card.initial.budget) next.budget = budget;
            if (card.advancedDirty) {
                advanced = readBookAdvancedSettings(card.element, card.settings, characterAvatar, showBookJev);
                if (!advanced) { card.advanced.open = true; card.element.scrollIntoView({ block: 'nearest' }); return; }
                Object.assign(next, changedBookFields(card.advancedBaseline, advanced));
            }
            jobs.push({ card, next, budget, priority, mode, advanced });
        }
        saving = true;
        list.inert = true;
        root.querySelector('.stlo-manager-top').inert = true;
        showAll.disabled = true;
        updateChoices();
        updateChanges(tr('Saving settings…', 'saving'));
        const failed = [];
        let count = 0;
        let message;
        try {
            for (const { card, next, budget, priority, mode, advanced } of jobs) {
                if (Object.keys(next).length) {
                    if (!await setLorebookSettings(card.name, next, card.stored)) { failed.push(card); continue; }
                    count++;
                }
                if (card.membershipDirty) markIndex(index.remember(card.name, linked));
                card.membershipDirty = false;
                Object.assign(card.stored, next);
                Object.assign(card.settings, next);
                if (advanced) card.advancedBaseline = advanced;
                card.initial = { priority, budgetMode: mode, budget };
                card.advancedDirty = false;
                card.dirty = false;
                card.state.textContent = '';
            }
            if (failed.length) {
                const currentNames = available();
                const missing = failed.filter(card => !currentNames.has(card.name));
                message = tr('Saved', 'savedCount') + ': ' + count + ' · ' + tr('Save not verified', 'failedCount') + ': ' + failed.map(card => card.name).join(', ');
                if (missing.length) message += ' · ' + missingBook();
                failed[0].element.scrollIntoView({ block: 'nearest' });
                toastr.error(message, slothToastTitle());
                return;
            }
            for (const [control,native] of globalEdits) {
                // Native handler owns the actual setting, counter and persistence.
                $(native).val(String(control.valueAsNumber)).trigger('input');
                control.value = nativeBudgetValue(control);
            }
            refreshGlobalBudget();
            return true;
        } finally {
            persistIndex();
            saving = false;
            list.inert = false;
            root.querySelector('.stlo-manager-top').inert = false;
            showAll.disabled = false;
            updateChoices();
            updateChanges(message);
        }
    };
    const cardFor = target => cards.get(target.closest?.('.stlo-book-card'));
    installManagerBookReorder(list, {
        signal: listeners.signal,
        canMove: element => alive && !saving && !!cards.get(element)?.initial && !cards.get(element)?.loading,
        onMove: () => {
            markIndex(index.reorder([...list.children].map(element => cards.get(element)?.name).filter(Boolean)));
            persistIndex();
        },
    });
    root.addEventListener('change', event => {
        const target = event.target;
        if (target === showAll) updateChoices();
        else {
            const card = cardFor(target);
            if (!card) return;
            if (target === card.picker) { card.manual=true; card.loaded=loadCard(card,target.value); return; }
            if (target === card.mode) applyBudgetMode(card);
            if (card.advanced.contains(target)) {
                if (target.dataset.stloField === 'lorebook-order-adjustment-enabled') {
                    bookField(card.element, 'lorebook-order-adjustment-container').hidden = !target.checked;
                }
                card.advancedDirty = true;
            }
            refreshCardDirty(card);
        }
    }, { signal: listeners.signal });
    root.addEventListener('input', event => {
        const card = cardFor(event.target);
        if (!card) return;
        if (event.target === card.budget) updatePreview(card);
        if (card.advanced.contains(event.target)) card.advancedDirty = true;
        refreshCardDirty(card);
    }, { signal: listeners.signal });
    root.addEventListener('stlo-book-change', event => {
        const card = cardFor(event.target);
        if (!card) return;
        card.advancedDirty = true;
        refreshCardDirty(card);
    }, { signal: listeners.signal });
    root.addEventListener('toggle', event => {
        const drawer = event.target;
        if (!drawer.open || !drawer.matches('.stlo-book-advanced, .stlo-advanced-drawer')) return;
        const card = cardFor(drawer);
        if (!card?.settings) return;
        if (drawer === card.advanced) {
            if (card.advancedBaseline) return;
            createBookAdvanced(drawer.lastElementChild, card.settings, characterAvatar, showBookJev, card.prefix);
            card.advancedBaseline = readBookAdvancedSettings(card.element, card.settings, characterAvatar, showBookJev, false);
        } else setupAdvancedBehavior(card.editorListeners, card.settings, card.element);
    }, { capture: true, signal: listeners.signal });
    root.addEventListener('click', async event => {
        if (saving || !currentScope()) return;
        const button = event.target.closest?.('button');
        if (button === add && !add.disabled && addPicker.value) addCard(addPicker.value,true);
        else if (button?.classList.contains('stlo-book-remove')) {
            const card = cardFor(button);
            if (!card || card.loading || !canRemove(card.name)) return;
            if (card.dirty || Object.keys(card.stored ?? {}).length) {
                const message = document.createElement('div');
                message.className = 'stlo-confirm-panel';
                message.textContent = tr("Reset this book's STLO settings to defaults and remove it from the list? Unsaved edits will be discarded. The lorebook and its links will remain.", 'discard');
                if (await markStloPopup(new Popup(message, POPUP_TYPE.CONFIRM, '', { allowVerticalScrolling: true }), 'compact').show() !== 1) return;
            }
            if (!alive || !cards.has(card.element) || saving || !canRemove(card.name)) return;
            saving = true;
            list.inert = true;
            showAll.disabled = true;
            updateChoices();
            updateChanges(tr('Saving settings…', 'saving'));
            let removed = false, message = '';
            try {
                // Verify fresh storage on explicit X; an already-default book needs no write.
                if (card.name && !await setLorebookSettings(card.name, null, card.stored ?? {})) {
                    message = tr('Save not verified', 'failedCount') + ': ' + card.name;
                    toastr.error(message, slothToastTitle());
                    return;
                }
                if (alive && cards.has(card.element)) {
                    removeCard(card);
                    removed = true;
                }
            } finally {
                saving = false;
                if (alive) {
                    list.inert = false;
                    showAll.disabled = false;
                    updateChoices();
                    updateChanges(message);
                    if (removed) (add.disabled ? showAll : add).focus();
                }
            }
        }
    }, { signal: listeners.signal });

    // Normal entry is independent of the native editor selection. Explicit
    // named slash commands can still open a particular book.
    const initialNames = index.initial(available(),linked);
    mounting = true;
    for (const name of initialNames) addCard(name);
    if (worldName && available().has(worldName) && !byName.has(worldName)) addCard(worldName,true);
    mounting = false;
    updateChoices();
    updateChanges();
    refreshGlobalBudget();
    return {
        openBook, hasUnsavedChanges, refreshGlobalBudget, prepareRecommendation, recommendationValues, stageRecommendation, save: saveAll, canSave: () => saveEnabled, isBusy: () => saving, isCurrent: currentScope,
        dispose() {
            persistIndex();
            alive = false;
            listeners.abort();
            for (const [,native] of nativeBudgetControls) if (native) $(native).off('input.stloGlobalBudget change.stloGlobalBudget', refreshGlobalBudget);
            for (const card of cards.values()) removeModalListeners(card.editorListeners);
            cards.clear();
            byName.clear();
        },
    };
}

/**
 * Show only one short help popup at a time. Place it directly inside the
 * native popup <dialog>, outside its clipped/scrollable content. A body-level
 * overlay would render *behind* a modal dialog in the browser's top layer.
 * Placement is clamped to the viewport, including narrow mobile screens.
 */
function setupStloInfoPopups(modal) {
    const overlay = document.createElement('div');
    overlay.id = 'stlo-info-popup';
    overlay.className = 'stlo-info-popup';
    overlay.hidden = true;
    overlay.setAttribute('role', 'tooltip');
    const popupLayer = modal.closest('dialog') || document.body;
    popupLayer.appendChild(overlay);

    let current = null;
    let visible;
    const hide = () => {
        if (!current) return;
        visible.abort();
        current.open = false;
        current.querySelector('summary')?.removeAttribute('aria-describedby');
        current = null;
        overlay.hidden = true;
        overlay.replaceChildren();
    };
    const show = (details, summary) => {
        const content = details.querySelector('.stlo-info-body');
        if (!content) return;
        overlay.replaceChildren(...Array.from(content.childNodes, node => node.cloneNode(true)));
        overlay.hidden = false;
        overlay.style.visibility = 'hidden';

        const bounds = summary.getBoundingClientRect();
        const viewWidth = document.documentElement.clientWidth || window.innerWidth;
        const viewHeight = window.innerHeight;
        const margin = 12;
        const width = Math.min(270, Math.max(1, viewWidth - 2 * margin));
        overlay.style.width = width + 'px';
        const height = overlay.getBoundingClientRect().height;
        const left = Math.max(margin, Math.min(bounds.left, viewWidth - margin - width));
        let top = bounds.bottom + 6;
        if (top + height > viewHeight - margin) {
            top = bounds.top - height - 6;
        }
        if (top < margin) top = margin;
        overlay.style.left = left + 'px';
        overlay.style.top = top + 'px';
        overlay.style.visibility = 'visible';

        details.open = true;
        summary.setAttribute('aria-describedby', overlay.id);
        current = details;
        visible = new AbortController();
        const { signal } = visible;
        popupLayer.addEventListener('keydown', onKeyDown, { signal });
        popupLayer.addEventListener('scroll', event => {
            if (!overlay.contains(event.target)) hide();
        }, { capture:true, passive:true, signal });
        window.addEventListener('resize', hide, { passive:true, signal });
    };
    const onClick = event => {
        if (overlay.contains(event.target)) return;
        const summary = event.target.closest?.('summary');
        const details = summary?.parentElement;
        if (!details?.classList.contains('stlo-info') || !modal.contains(details)) {
            hide();
            return;
        }
        event.preventDefault(); // Native <details> would leave a clipped in-modal popup.
        if (details === current) {
            hide();
        } else {
            hide();
            show(details, summary);
        }
    };
    const onKeyDown = event => {
        if (current && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            hide();
        }
    };
    popupLayer.addEventListener('click', onClick);
    return { hide, dispose() {
        hide();
        popupLayer.removeEventListener('click', onClick);
        overlay.remove();
    } };
}


/**
 * Build per-character overrides on first expansion only. Saved keys are the
 * same avatar filenames (without extension) used by the generation path.
 */
function setupAdvancedBehavior(modalEventListeners = [], currentSettings = {}, root) {
    const container = bookField(root, 'advanced-priority-sections');
    const add = bookField(root, 'stlo-group-add-character');
    if (!container || !add || container.dataset.mounted === 'true') return;
    const stored = currentSettings.characterOverrides || {};
    const roster = new Map();
    for (const character of getContext()?.characters || []) {
        const key = character?.avatar?.replace(/\.[^/.]+$/, '') || character?.name || '';
        if (key && !roster.has(key)) roster.set(key, character?.name || key);
    }
    // Preserve overrides for temporarily missing/deleted characters. They can
    // still be removed explicitly, but never disappear merely by opening UI.
    for (const key of Object.keys(stored)) {
        if (!roster.has(key)) roster.set(key, key + ' (' + translate('Not in character list', 'stlo.modal.groupOverrides.missing') + ')');
    }
    const counts = new Map();
    for (const name of roster.values()) counts.set(name, (counts.get(name) || 0) + 1);
    const rows = () => [...container.querySelectorAll('.stlo-group-card')];
    const selectedKeys = () => new Set(rows().map(row => row.querySelector('.stlo-group-character').value).filter(Boolean));
    const syncChoices = () => {
        const selected = selectedKeys();
        const currentRows = rows();
        for (const row of currentRows) {
            const select = row.querySelector('.stlo-group-character');
            for (const option of select.options) {
                option.disabled = option.value === '' || (option.value !== select.value && selected.has(option.value));
            }
        }
        // Finish an empty card before adding another; never create five
        // empty priority groups, and do not re-render existing cards.
        add.disabled = currentRows.some(row => !row.querySelector('.stlo-group-character').value)
            || ![...roster.keys()].some(key => !selected.has(key));
    };
    let serial = 0;
    const addCard = (key = '', saved = {}) => {
        const card = document.createElement('div');
        card.className = 'stlo-group-card';
        const id = root.dataset.stloPrefix + 'group-' + (++serial);
        card.innerHTML = `
            <div class="stlo-group-card-head">
                <label for="${id}-character" data-i18n="stlo.modal.groupOverrides.character">Character</label>
                <button type="button" class="menu_button stlo-group-remove"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>
            </div>
            <select id="${id}-character" class="text_pole textarea_compact stlo-group-character"></select>
            <div class="stlo-group-priority">
                <div class="stlo-priority-heading"><label for="${id}-priority" data-i18n="stlo.modal.groupOverrides.priority">Priority score</label>${infoHelp('stlo.modal.priority.help', 'Higher scores are processed first: 5 is highest, 1 is lowest, and 3 is the default.')}</div>
                <select id="${id}-priority" class="text_pole textarea_compact stlo-group-priority-select stlo-choice-select stlo-priority-select"></select>
            </div>
            <div class="stlo-group-adjust-row">
                <div class="stlo-option-line">
                    <label class="checkbox_label stlo-checkrow" for="${id}-enabled">
                        <input type="checkbox" id="${id}-enabled" class="stlo-group-adjust-enabled">
                        <span class="checkmark"></span>
                        <span data-i18n="stlo.modal.order.enableLabel">Enable Order Adjustment</span>
                    </label>
                    ${infoHelp('stlo.modal.order.explain', 'Higher values process first. Range: -10000 to +10000.')}
                </div>
                <input type="number" id="${id}-adjustment" class="text_pole textarea_compact stlo-group-adjustment" min="-10000" max="10000" step="1" value="0">
            </div>`;
        const select = card.querySelector('.stlo-group-character');
        select.add(new Option(translate('Select a character', 'stlo.modal.groupOverrides.characterPlaceholder'), ''));
        for (const [value, name] of roster) {
            select.add(new Option(counts.get(name) > 1 && name !== value ? name + ' (' + value + ')' : name, value));
        }
        select.value = key;
        const priority = card.querySelector('.stlo-group-priority-select');
        for (const value of [5, 4, 3, 2, 1]) priority.add(new Option(priorityGlyph(value) + '  ' + value + ' - ' + getPriorityName(value), String(value)));
        const base = Number(bookField(root, SELECTORS.LOREBOOK_PRIORITY_SELECT)?.value);
        const validPriority = value => Number.isInteger(value) && value >= 1 && value <= 5;
        const savedPriority = Number(saved?.priority);
        priority.value = String(validPriority(savedPriority) ? savedPriority : validPriority(base) ? base : 3);
        const enabled = card.querySelector('.stlo-group-adjust-enabled');
        const adjustment = card.querySelector('.stlo-group-adjustment');
        const offset = Number(saved?.orderAdjustment) || 0;
        adjustment.value = String(offset);
        enabled.checked = offset !== 0;
        adjustment.hidden = !enabled.checked;
        adjustment.setAttribute('aria-label', translate('Order Adjustment', 'stlo.modal.order.title'));
        const remove = card.querySelector('.stlo-group-remove');
        remove.title = translate('Remove character', 'stlo.modal.groupOverrides.remove');
        remove.setAttribute('aria-label', remove.title);
        container.appendChild(card);
        applyStloLocale(card);
        return card;
    };
    // One delegated listener per event; removing a card releases its DOM.
    const onChange = event => {
        if (event.target.matches('.stlo-group-character')) syncChoices();
        else if (event.target.matches('.stlo-group-adjust-enabled')) {
            const input = event.target.closest('.stlo-group-card').querySelector('.stlo-group-adjustment');
            input.hidden = !event.target.checked;
            if (!event.target.checked) input.value = '0';
        }
    };
    const onClick = event => {
        const button = event.target.closest('.stlo-group-remove');
        if (!button) return;
        button.closest('.stlo-group-card').remove();
        syncChoices();
        root.dispatchEvent(new Event('stlo-book-change', { bubbles: true }));
    };
    const onAdd = () => {
        if (add.disabled) return;
        const card = addCard();
        syncChoices();
        root.dispatchEvent(new Event('stlo-book-change', { bubbles: true }));
        card.querySelector('.stlo-group-character').focus();
    };
    for (const [key, value] of Object.entries(stored)) addCard(key, value);
    for (const [element, event, handler] of [[container, 'change', onChange], [container, 'click', onClick], [add, 'click', onAdd]]) {
        element.addEventListener(event, handler);
        modalEventListeners.push({ element, event, handler });
    }
    container.dataset.mounted = 'true';
    syncChoices();
}

/** Preserve the existing override map and any additional per-character fields. */
function getCharacterOverrides(root, existing = {}) {
    const container = bookField(root, 'advanced-priority-sections');
    if (container?.dataset.mounted !== 'true') return existing;
    const overrides = new Map();
    for (const row of container.querySelectorAll('.stlo-group-card')) {
        const key = row.querySelector('.stlo-group-character').value;
        if (!key) {
            toastr.error(translate('Select a character or remove the empty card.', 'stlo.modal.groupOverrides.emptyCard'), slothToastTitle());
            return null;
        }
        if (overrides.has(key)) {
            toastr.error(translate('Choose each character only once.', 'stlo.modal.groupOverrides.duplicate'), slothToastTitle());
            return null;
        }
        const priority = Number(row.querySelector('.stlo-group-priority-select').value);
        const enabled = row.querySelector('.stlo-group-adjust-enabled').checked;
        const raw = row.querySelector('.stlo-group-adjustment').value;
        const orderAdjustment = enabled ? Number(raw) : 0;
        if (!Number.isInteger(priority) || priority < 1 || priority > 5) {
            toastr.error(translate('Priority value must be between 1 and 5', 'stlo.validation.priorityRange'), slothToastTitle());
            return null;
        }
        if ((enabled && !raw.trim()) || !Number.isInteger(orderAdjustment) || orderAdjustment < -10000 || orderAdjustment > 10000) {
            toastr.error(translate('Order adjustment must be between -10000 and 10000', 'stlo.validation.orderAdjustmentRange'), slothToastTitle());
            return null;
        }
        overrides.set(key, { ...(Object.hasOwn(existing, key) ? existing[key] : {}), priority, orderAdjustment });
    }
    return Object.fromEntries(overrides);
}

/**
 * Get priority level name for display
 * @param {number} priority - Priority level (1-5)
 * @returns {string} Priority name
 */
function getPriorityName(priority) {
    const names = {
        5: translate('Highest', 'stlo.priority.name.5'),
        4: translate('High', 'stlo.priority.name.4'),
        3: translate('Normal', 'stlo.priority.name.3'),
        2: translate('Low', 'stlo.priority.name.2'),
        1: translate('Lowest', 'stlo.priority.name.1')
    };
    return names[priority] || 'Unknown';
}

/**
 * Apply priority ordering to all entries
 * @param {Object} eventData - Contains globalLore, characterLore, chatLore, personaLore arrays
 */
async function applyPriorityOrdering(eventData, stillCurrent = () => true) {
    try {
        if (!eventData || typeof eventData !== 'object' || !stillCurrent()) return false;

        const gl = Array.isArray(eventData.globalLore) ? eventData.globalLore : (eventData.globalLore = []);
        const cl = Array.isArray(eventData.characterLore) ? eventData.characterLore : (eventData.characterLore = []);
        const chat = Array.isArray(eventData.chatLore) ? eventData.chatLore : (eventData.chatLore = []);
        const persona = Array.isArray(eventData.personaLore) ? eventData.personaLore : (eventData.personaLore = []);

        const allEntries = [...gl, ...cl, ...chat, ...persona];

        // Prefetch settings once per unique world
        const settingsCache = new Map();
        const uniqueWorlds = [];
        const seen = new Set();
        for (const e of allEntries) {
            const w = e?.world;
            if (w && !seen.has(w)) {
                seen.add(w);
                uniqueWorlds.push(w);
            }
        }
        if (uniqueWorlds.length) {
            await Promise.all(
                uniqueWorlds.map(async (w) => {
                    const s = await getLorebookSettings(w);
                    settingsCache.set(w, s || {});
                })
            );
        }

        if (!stillCurrent()) return false;

        // Reuse these small settings objects during subsequent scan passes.
        // Avoid reading/cloning a lorebook's settings again for every loop.
        EXTENSION_STATE.scanWorldSettings = settingsCache;
        const budgetWorlds = new Set();
        for (const [world, settings] of settingsCache) {
            const configured = (mode, value) => mode && mode !== 'default' && mode !== 'ignore_budget' && Number(value) > 0;
            const override = EXTENSION_STATE.currentSpeakingCharacter && settings?.characterOverrides?.[EXTENSION_STATE.currentSpeakingCharacter];
            if (configured(settings?.budgetMode, settings?.budget)
                || configured(override?.budgetMode, override?.budget)) {
                budgetWorlds.add(world);
            }
        }
        EXTENSION_STATE.scanBudgetWorlds = budgetWorlds;
        EXTENSION_STATE.scanHasExplicitBudgets = budgetWorlds.size > 0;

        const arrays = [gl, cl, chat, persona];
        const speaker = EXTENSION_STATE.currentSpeakingCharacter;
        const effective = entry => {
            const settings = settingsCache.get(entry?.world) || {};
            const override = speaker && settings.characterOverrides?.[speaker];
            return {
                priority: override?.priority ?? settings.priority ?? PRIORITY_LEVELS.DEFAULT,
                adjustment: settings.orderAdjustmentGroupOnly && !speaker
                    ? 0 : (override?.orderAdjustment ?? settings.orderAdjustment ?? 0),
            };
        };
        let skippedOnlyWhenSpeaking = 0;
        let customOrder = false;
        for (const list of arrays) {
            let write = 0;
            for (const entry of list) {
                const settings = settingsCache.get(entry?.world) || {};
                if (settings.onlyWhenSpeaking && speaker && !Object.hasOwn(settings.characterOverrides || {}, speaker)) {
                    skippedOnlyWhenSpeaking++;
                    continue;
                }
                const { priority, adjustment } = effective(entry);
                if (Number(priority) !== PRIORITY_LEVELS.DEFAULT || Number(adjustment) !== 0) customOrder = true;
                list[write++] = entry;
            }
            list.length = write;
        }
        // Native ignoreBudget bypasses an entry's own cutoff, but the host
        // still includes its text in later cutoff calculations. If an exempt
        // book is present, reserve ordinary scan-local entries too and apply
        // the existing structured total/per-book trimmer to chargeable text.
        // Never change saved flags, activation conditions, or other scans.
        if (HAS_WORLDINFO_SCAN_DONE) {
            const exempt = new Set();
            const policies = new Map();
            for (const [world, settings] of settingsCache) {
                const override = speaker && settings?.characterOverrides?.[speaker];
                const mode = override?.budgetMode && override.budgetMode !== 'default'
                    ? override.budgetMode : settings?.budgetMode;
                if (mode === 'ignore_budget') exempt.add(world);
                if (['protect', 'guarantee', 'exempt'].includes(settings.alwaysOnPolicy)) policies.set(world, settings.alwaysOnPolicy);
            }
            if ((exempt.size || policies.size) && arrays.some(list => list.some(entry => entry && !entry.disable &&
                (exempt.has(entry.world) || (entry.constant === true && policies.has(entry.world)))))) {
                for (const list of arrays) for (let i = 0; i < list.length; i++) {
                    const entry = list[i];
                    if (!entry || entry.disable) continue;
                    const policy = entry.constant === true ? policies.get(entry.world) : undefined;
                    const mark = policy ? { __stloAlwaysOnPolicy: policy } : {};
                    if (exempt.has(entry.world) || policy === 'exempt') {
                        list[i] = { ...entry, ...mark, ignoreBudget: true, __stloBookBudgetExempt: true };
                    } else if (!entry.ignoreBudget) {
                        list[i] = { ...entry, ...mark, ignoreBudget: true, __stloReservedBudgetScan: true };
                    } else if (policy) {
                        list[i] = { ...entry, ...mark };
                    }
                }
            }
        }
        const run = jevGeneration;
        const protect = HAS_WORLDINFO_SCAN_DONE && getProtectAlwaysOn();
        const managed = HAS_WORLDINFO_SCAN_DONE && run?.enabled && isCurrentJev(run)
            ? getJevWorlds(settingsCache, run.characterRecall) : new Set();
        // Bypass native early budget admission only for constants whose
        // priority was explicitly requested, or whose Jev share needs to
        // be counted first. The structured scan hook re-applies the caps.
        // Do not change the entry's order, activation flags or saved data.
        if (protect || managed.size) {
            for (const list of arrays) for (const entry of list) {
                if (entry.constant === true && !entry.disable && !entry.ignoreBudget
                    && ((protect && settingsCache.get(entry.world)?.alwaysOnPolicy !== 'normal') || managed.has(entry.world))) {
                    entry.__stloReservedConstant = true;
                    entry.ignoreBudget = true;
                }
            }
        }
        // Only an explicit effective priority/adjustment requests source
        // consolidation. Filtering and budget protection leave native
        // chat/persona/global/character precedence and order intact.
        if (!customOrder) return true;
        const processedEntries = arrays.flat();
        for (const entry of processedEntries) {
            const { priority, adjustment } = effective(entry);
            entry.order = Number(priority) * 10000 + Number(adjustment) + Math.min(entry.order ?? 100, 9999);
        }
        processedEntries.sort((a,b) => b.order-a.order || (a.uid??0)-(b.uid??0) || String(a.world??'').localeCompare(String(b.world??'')));
        for (const list of arrays) list.length = 0;
        gl.push(...processedEntries);
        if (DEBUG_STLO) {
            stloDebug('applyPriorityOrdering summary:', { processed: processedEntries.length, skippedOnlyWhenSpeaking });
        }
        return true;
    } catch (error) {
        typeof slothDebug !== "undefined" && slothDebug.record('priority.apply.failed', null, 'error');
        console.error('🦥 STLO', 'Error applying priority ordering:', error);
        return false;
    }
}

// Extension initialization
async function init() {
    const initializeExtension = async () => {
        try {
            // Initialize extension
            const context = getContext();
            if (!context) {
                throw new Error('Failed to get SillyTavern context');
            }

            setupEventHandlers();
            await loadStloLocale();
            addLorebookBudgetMenuItem();
            installPerLorebookVectorThresholds();
            registerStloSlashCommand();
            registerBudgetEnforcementHandlers();
            // Register per-loop trimmer only on newer branches
            if (HAS_WORLDINFO_SCAN_DONE) {
                registerPerLoopBudgetTrimmer();
            } else {
                console.warn('🦥 STLO', '[STLO] This SillyTavern version lacks WORLDINFO_SCAN_DONE. Per-book budget trimming is unavailable without unsafe prompt edits.');
            }

        } catch (error) {
            console.error('🦥 STLO', 'Failed to load STLO extension:', error);
        }
    };

    // Wait for SillyTavern to be ready
    eventSource.once(event_types.APP_READY, initializeExtension);
}

init();

// ================== STLO: Per-lorebook Budget Markers & Trimming ==================

/**
 * Discard generation-only caches. Neither the final prompt nor other
 * extensions' messages need to be edited to apply scan-time budget decisions.
 */
function resetBudgetState() {
    EXTENSION_STATE.scanWorldSettings = new Map();
    EXTENSION_STATE.scanBudgetWorlds = new Set();
    EXTENSION_STATE.scanHasExplicitBudgets = false;
    TOKEN_COUNT_CACHE = new WeakMap();
}

// Compute total World Info budget (tokens) from base ST config
function calculateTotalWIBudget(contextSize = null, percent = world_info_budget, budgetCap = world_info_budget_cap) {
    try {
        const usableContext = Number(contextSize ?? (typeof getMaxContextSize === 'function' ? getMaxContextSize() : 0));
        if (!Number.isFinite(usableContext) || usableContext <= 0) {
            return 0; // no trimming without a valid prevailing context
        }

        const wiPercent = (typeof percent === 'number' && percent > 0) ? percent : 25;
        let totalBudget = Math.round(usableContext * (wiPercent / 100));

        const cap = (typeof budgetCap === 'number' && budgetCap > 0) ? budgetCap : 0;
        if (cap > 0 && totalBudget > cap) totalBudget = cap;

        return (Number.isFinite(totalBudget) && totalBudget > 0) ? totalBudget : 0;
    } catch (e) {
        console.warn('🦥 STLO', '[STLO] calculateTotalWIBudget error:', e);
        return 0;
    }
}

// Resolve per-lorebook token budget by mode (default | %budget | %context | fixed | ignore_budget)
// Applies character-specific overrides when present
async function calculateLorebookBudget(settings, totalBudget, contextSize = null) {
    try {
        const usableContext = Number(contextSize ?? (typeof getMaxContextSize === 'function' ? getMaxContextSize() : 0));

        let budgetMode = settings?.budgetMode || 'default';
        let budgetValue = Number(settings?.budget || 0) || 0;

        // Apply character override if present
        if (EXTENSION_STATE.currentSpeakingCharacter && settings?.characterOverrides) {
            const override = settings.characterOverrides[EXTENSION_STATE.currentSpeakingCharacter];
            if (override && override.budgetMode && override.budgetMode !== 'default') {
                budgetMode = override.budgetMode;
                budgetValue = Number(override.budget || 0) || 0;
            }
        }

        switch (budgetMode) {
            case 'percentage_context':
                if (budgetValue >= 1 && budgetValue <= 100 && Number.isFinite(usableContext) && usableContext > 0) {
                    return Math.floor((budgetValue / 100) * usableContext);
                }
                break;
            case 'percentage_budget':
                if (budgetValue >= 1 && budgetValue <= 100 && Number.isFinite(totalBudget) && totalBudget > 0) {
                    return Math.floor((budgetValue / 100) * totalBudget);
                }
                break;
            case 'fixed':
                if (budgetValue > 0) {
                    return budgetValue;
                }
                break;
            default:
                break;
        }

        // null means no known separate cap. A configured percentage may
        // round to zero tokens; that is a real limit, not shared budget.
        return null;
    } catch (e) {
        console.warn('🦥 STLO', '[STLO] calculateLorebookBudget error:', e);
        return null;
    }
}

/**
 * Only generation lifecycle reset handlers are necessary here.
 * The structural WorldInfo scan event owns per-lorebook trimming when present.
 * On older core versions there is no safe structured opportunity to trim a
 * selected entry; never rewrite arbitrary system prompt text by substring.
 */
function registerBudgetEnforcementHandlers() {
    try {
        if (EXTENSION_STATE.budgetHandlersRegistered) return;

        const resetGen = () => {
            if (!isJevPreparationPending(jevGeneration)) resetBudgetState();
        };
        eventSource.on(event_types.GENERATION_ENDED, resetGen);
        eventListeners.push({ source: eventSource, event: event_types.GENERATION_ENDED, handler: resetGen });

        const resetChat = resetBudgetState;
        eventSource.on(event_types.CHAT_CHANGED, resetChat);
        eventListeners.push({ source: eventSource, event: event_types.CHAT_CHANGED, handler: resetChat });

        EXTENSION_STATE.budgetHandlersRegistered = true;
    } catch (e) {
        console.warn('🦥 STLO', '[STLO] Failed to register budget reset handlers:', e);
    }
}

/**
 * Trim only the structured activated-entry Map *before* SillyTavern builds the
 * final prompt. Never perform substring replacement on generated prompt text:
 * identical bodies can belong to different lore entries or unrelated prompts.
 *
 * This also reconciles total WI budget when constants are temporarily marked
 * ignoreBudget to bypass the native Sticky-before-Order scan preference.
 */
function registerPerLoopBudgetTrimmer() {
    try {
        // Host scan identity is its sorted-entry array, not the current chat.
        // Its public budget text can be reconciled; the private recursion
        // buffer is already populated and cannot safely be rewritten here.
        const recursionScans = new WeakMap();
        const budgetScans = new WeakMap();
        // The host keeps this array for the entire native scan. Capture only
        // small budget scalars once per book; never clone lore or fetch it.
        // Unlike the latest global settings, this survives another scan,
        // a settings save, recursion, and an asynchronous tokenizer yield.
        const scanBudgetContext = (args, entries) => {
            const sorted = Array.isArray(args?.sortedEntries) ? args.sortedEntries : null;
            const identity = sorted ?? (entries instanceof Map ? entries : null);
            let context = identity ? budgetScans.get(identity) : null;
            if (!context) {
                const run = jevGeneration;
                const speaker = EXTENSION_STATE.currentSpeakingCharacter;
                const settings = new Map(), worlds = new Set();
                const add = (world, saved) => {
                    if (typeof world !== 'string' || !world || settings.has(world)) return;
                    const override = speaker && saved?.characterOverrides?.[speaker];
                    const effective = override?.budgetMode && override.budgetMode !== 'default' ? override : saved;
                    const item = { budgetMode: effective?.budgetMode ?? 'default', budget: effective?.budget ?? null,
                        randomTrim: Boolean(saved?.randomTrim), alwaysOnPolicy: saved?.alwaysOnPolicy };
                    settings.set(world, item);
                    if (item.budgetMode !== 'default' && item.budgetMode !== 'ignore_budget' && Number(item.budget) > 0) worlds.add(world);
                };
                const addWorld = world => {
                    if (typeof world !== 'string' || !world || settings.has(world)) return;
                    add(world, getCachedLorebook(world)?.[EXTENSION_NAME]);
                };
                if (sorted) {
                    for (const entry of sorted) addWorld(entry?.world);
                } else {
                    // Older/foreign event payloads may omit sortedEntries.
                    // Capture the current small settings snapshot once.
                    for (const [world, saved] of EXTENSION_STATE.scanWorldSettings) add(world, saved);
                }
                const jev = run?.selection;
                const bookExemptScan = (sorted ?? [...(entries instanceof Map ? entries.values() : [])])
                    .some(entry => entry?.__stloBookBudgetExempt === true || entry?.__stloReservedBudgetScan === true || entry?.__stloAlwaysOnPolicy);
                context = { run, jev, protect: getProtectAlwaysOn(), settings, worlds, addWorld, bookExemptScan,
                    contextSize: jev?.contextSize ?? (typeof getMaxContextSize === 'function' ? getMaxContextSize() : null) };
                if (identity) budgetScans.set(identity, context);
            }
            // A companion may contribute an entry absent from sortedEntries.
            if (entries instanceof Map) for (const entry of entries.values()) context.addWorld(entry?.world);
            return context;
        };
        const reconcileRecursiveBudgetText = (args, trimmedKeys) => {
            const sorted = args?.sortedEntries;
            const successful = args?.new?.successful;
            const actual = args?.activated?.text;
            if (!Array.isArray(sorted) || !Array.isArray(successful) || typeof actual !== 'string') return;
            const known = recursionScans.get(sorted);
            if (!known && !actual && args.state.next === 0) return;
            const previous = known ?? { chunks: [], text: '' };
            const chunk = args.state.next !== 0 ? successful.filter(e => !e.preventRecursion)
                .map(e => ({ key: jevEntryKey(e), text: String(e.content ?? '') })) : [];
            const added = chunk.map(e => e.text).join('\n');
            const expected = added ? added + '\n' + previous.text : previous.text;
            // Other extensions and newer hosts may change this text. Only
            // reconcile when the exact structured contributions are known.
            if (actual !== expected) { recursionScans.delete(sorted); return; }
            const chunks = added ? [chunk, ...previous.chunks] : previous.chunks;
            let removed = false;
            const retained = trimmedKeys.size ? chunks.map(items => items.filter(item => {
                if (!trimmedKeys.has(item.key)) return true;
                removed = true;
                return false;
            })) : chunks;
            const text = removed ? retained.map(items => items.map(e => e.text).join('\n'))
                .filter(Boolean).map(value => value + '\n').join('') : expected;
            if (removed) {
                args.activated.text = text;
                // Only suppress a plain recursion pass if every known
                // source was removed, and no native delayed/minimum scan
                // needs to run. Mixed sources retain native recursion.
                if (!text && typeof stloWorldInfo !== 'undefined'
                    && args.state.next === stloWorldInfo.scan_state?.RECURSION
                    && stloWorldInfo.world_info_min_activations === 0
                    && args.recursionDelay?.currentLevel === 0 && args.recursionDelay?.availableLevels?.length === 0) {
                    args.state.next = stloWorldInfo.scan_state.NONE;
                }
            }
            if (args.state.next === 0) recursionScans.delete(sorted);
            else recursionScans.set(sorted, { chunks: retained, text });
        };
        const onScanDone = async (args) => {
            try {
                const current = jevGeneration;
                const entries = args?.activated?.entries;
                const sorted = Array.isArray(args?.sortedEntries) ? args.sortedEntries : null;
                const identity = sorted ?? (entries instanceof Map ? entries : null);
                // An already-bound native scan is never reclassified as
                // another generation's preview.
                if (!(identity && budgetScans.has(identity)) && current?.preview && isCurrentJev(current)) {
                    for (const entry of args?.new?.all ?? []) {
                        if (entry?.world && entry.uid != null) current.preview.candidates.add(jevEntryKey(entry));
                    }
                    return;
                }
                const {run,jev,protect,settings:settingsCache,worlds:budgetWorlds,contextSize,bookExemptScan} = scanBudgetContext(args,entries);
                const hasExplicitBudgets = budgetWorlds.size > 0;
                if (!(entries instanceof Map) || entries.size === 0) {
                    if(run&&isCurrentJev(run)&&args?.state?.next===0&&(run.enabled||hasExplicitBudgets||bookExemptScan)){
                        const total=Number(args?.budget?.current)||calculateTotalWIBudget(contextSize);
                        for(const [world,settings] of settingsCache){
                            const limit=await calculateLorebookBudget(settings,total,contextSize);
                            if(!isCurrentJev(run))return;
                            run.metrics.limits.set(world,limit);
                        }
                        stageScanMetrics(run,[],()=>false);
                    }
                    // An empty scan may resume after a different reply has started.
                    // Never publish its zero activation count to the new run.
                    if (run?.selection && args?.state?.next === 0 && isCurrentJev(run)) recordJevActivated([],true);
                    return;
                }

                let reserved = false;
                let hasTemporaryOrder = false;
                for (const entry of entries.values()) {
                    if (Object.hasOwn(entry, '__stloJevInsertionOrder')) hasTemporaryOrder = true;
                    if (entry.__stloReservedConstant === true || entry.__stloReservedJev === true || entry.__stloReservedBudgetScan === true) reserved = true;
                }
                const finishOrder = () => {
                    if (args?.state?.next !== 0) return;
                    for (const entry of entries.values()) {
                        if (Object.hasOwn(entry, '__stloJevInsertionOrder')) entry.order = entry.__stloJevInsertionOrder;
                        delete entry.__stloJevInsertionOrder;
                        if (entry.__stloReservedConstant || entry.__stloReservedJev || entry.__stloReservedBudgetScan) entry.ignoreBudget = false;
                        delete entry.__stloReservedConstant;
                        delete entry.__stloReservedJev;
                        delete entry.__stloReservedBudgetScan;
                        delete entry.__stloBookBudgetExempt;
                        delete entry.__stloAlwaysOnPolicy;
                    }
                };
                if (!reserved && !hasExplicitBudgets && !jev?.worlds.size && !bookExemptScan) {
                    if (hasTemporaryOrder) finishOrder();
                    return;
                }

                const nativeBudget = Number(args?.budget?.current);
                const totalBudget = Number.isFinite(nativeBudget) && nativeBudget > 0
                    ? nativeBudget : calculateTotalWIBudget(contextSize);
                const byWorld = new Map();
                for (const [key, entry] of entries) {
                    if (!entry?.world) continue;
                    if (!byWorld.has(entry.world)) byWorld.set(entry.world, []);
                    byWorld.get(entry.world).push({ key, entry });
                }

                let dropped = 0;
                const trimmedKeys = new Set();
                const scanEntries = new Map();
                const sourceRank = new Map();
                for (const [index, entry] of (args?.sortedEntries || []).entries()) {
                    const key = jevEntryKey(entry);
                    scanEntries.set(key, entry);
                    sourceRank.set(key, index);
                }
                const countBudgetTokens = async entry => {
                    const count = await countBudgetEntry(entry,run);
                    if (!Number.isFinite(count) || count < 0 || (count === 0 && String(entry.content ?? '').trim())) return Infinity;
                    return count;
                };
                const discard = ({ key, entry },reason) => {
                    if (!entries.has(key)) return;
                    entries.delete(key);
                    trimmedKeys.add(jevEntryKey(entry));
                    if(run?.metrics&&reason&&isCurrentJev(run))run.metrics.trims.set(jevEntryKey(entry),reason);
                    entry.disable = true; // Keep a dropped entry out of recursion rescans.
                    const original = scanEntries.get(jevEntryKey(entry));
                    if (original) original.disable = true;
                    dropped++;
                };
                const orderDescending = (a, b) => (b.entry.order ?? 100) - (a.entry.order ?? 100);
                // Sort items are local to a single synchronous sort, not retained on lore entries.
                const sortKey = item => item.sortKey ??= jevEntryKey(item.entry);
                const nativeOrder = (a,b) => (sourceRank.get(sortKey(a)) ?? Infinity)
                    - (sourceRank.get(sortKey(b)) ?? Infinity) || orderDescending(a,b);
                const recallOrder = (a, b) => {
                    const aRank = jev?.accepted.get(sortKey(a));
                    const bRank = jev?.accepted.get(sortKey(b));
                    return (aRank ?? -1) - (bRank ?? -1) || orderDescending(a, b);
                };
                const sourceEntry = e => scanEntries.get(jevEntryKey(e)) ?? e;
                const policy = e => sourceEntry(e).__stloAlwaysOnPolicy ?? e.__stloAlwaysOnPolicy;
                const guaranteed = e => e.constant === true && policy(e) === 'guarantee';
                const protectedConstant = e => e.constant === true && ((protect && settingsCache.get(e.world)?.alwaysOnPolicy !== 'normal') || Boolean(policy(e)));
                const originallyIgnored = e => {
                    const source = sourceEntry(e);
                    const reserved = x => x.__stloReservedConstant === true || x.__stloReservedJev === true || x.__stloReservedBudgetScan === true;
                    return source.__stloBookBudgetExempt === true || e.__stloBookBudgetExempt === true ||
                        (e.ignoreBudget === true && !reserved(e) && !reserved(source));
                };

                // Preserve ordinary per-book ordering. Spend the remaining
                // budget on Jev picks in relevance order.
                if (hasExplicitBudgets) {
                    for (const [world, list] of byWorld) {
                        if (!budgetWorlds.has(world)) continue; // Shared budget, no separate cap.
                        const settings = settingsCache.get(world);
                        const perBudget = await calculateLorebookBudget(settings, totalBudget, contextSize);
                        if(run?.metrics&&isCurrentJev(run))run.metrics.limits.set(world,perBudget);
                        if (!Number.isFinite(perBudget) || perBudget < 0) continue;

                        const native = [];
                        const selected = [];
                        for (const item of list) {
                            const target = jev?.accepted.has(jevEntryKey(item.entry)) ? selected : native;
                            target.push(item);
                        }
                        let sorted;
                        if ((protect && settings?.alwaysOnPolicy !== 'normal') || jev?.worlds.has(world) || native.some(x => protectedConstant(x.entry))) {
                            const always = native.filter(x => x.entry.constant === true).sort(orderDescending);
                            const optional = native.filter(x => x.entry.constant !== true);
                            if (settings.randomTrim) shuffleInPlace(optional);
                            else optional.sort(orderDescending);
                            sorted = [...always, ...optional];
                        } else {
                            sorted = native;
                            if (settings.randomTrim) shuffleInPlace(sorted);
                            else sorted.sort(orderDescending);
                        }
                        sorted.push(...selected.sort(recallOrder));
                        // A guaranteed constant is charged before any optional entry.
                        sorted.sort((a,b) => Number(guaranteed(b.entry)) - Number(guaranteed(a.entry)));

                        let used = 0;
                        for (const item of sorted) {
                            if (originallyIgnored(item.entry)) continue;
                            const tokens = await countBudgetTokens(item.entry);
                            if (guaranteed(item.entry) || used + tokens <= perBudget) used += tokens;
                            else discard(item,'book');
                        }
                    }
                }

                if (jev?.worlds.size) {
                    const constants = [], native = [], selected = [];
                    for (const [key, entry] of entries) {
                        if (!jev.worlds.has(entry.world)) continue;
                        // A named outlet consumes activation budget, even if
                        // the final preset does not use its macro. An unnamed
                        // outlet cannot be emitted by the native assembler.
                        if (Number(entry.position) === 7 &&
                            (typeof entry.outletName !== 'string' || !entry.outletName.trim())) continue;
                        const item = { key, entry };
                        if (entry.constant === true) constants.push(item);
                        else if (jev.accepted.has(jevEntryKey(entry))) selected.push(item);
                        else native.push(item);
                    }
                    let used = 0;
                    for (const item of [...constants.sort((a,b) => Number(guaranteed(b.entry)) - Number(guaranteed(a.entry)) || nativeOrder(a,b)), ...native.sort(nativeOrder), ...selected.sort(recallOrder)]) {
                        const tokens = await countBudgetTokens(item.entry);
                        if (used + tokens <= jev.budget) used += tokens;
                        else discard(item,'jev');
                    }
                }

                // Reconcile the shared native budget whenever an activated
                // entry temporarily bypassed its early budget check.
                if ((reserved || bookExemptScan) && totalBudget > 0) {
                    const timed = args?.timedEffects;
                    // Cache the native Sticky status once per active entry.
                    // Calling isEffectActive inside sort() would repeatedly scan
                    // the sticky-effect buffer for every comparison.
                    const active = [...entries].map(([key, entry]) => {
                        let sticky = 0;
                        if (!protectedConstant(entry)) {
                            try { sticky = timed?.isEffectActive?.('sticky', entry) ? 1 : 0; }
                            catch { /* Keep the original Order fallback. */ }
                        }
                        return { key, entry, sticky };
                    });
                    active.sort((a, b) => {
                        const mustKeep = Number(guaranteed(b.entry)) - Number(guaranteed(a.entry));
                        if (mustKeep) return mustKeep;
                        const first = Number(protectedConstant(b.entry)) - Number(protectedConstant(a.entry));
                        if (first) return first;
                        const stickyDiff = b.sticky - a.sticky;
                        if (stickyDiff) return stickyDiff;
                        // Core source precedence remains intact for native
                        // entries. Score ordering of Jev picks is enforced
                        // by their own cap and native admission slots.
                        return nativeOrder(a,b);
                    });
                    let used = 0;
                    for (const item of active) {
                        if (originallyIgnored(item.entry)) continue;
                        const tokens = await countBudgetTokens(item.entry);
                        if (guaranteed(item.entry) || used + tokens <= totalBudget) used += tokens;
                        else discard(item,'world');
                    }
                }

                reconcileRecursiveBudgetText(args, trimmedKeys);
                // The core builds the final prompt from activated.entries.
                // All native activation, recursion and budget decisions used
                // full text. Only now may the separate opt-in excerpt replace
                // a generation-local copy; never edit activated.text or books.
                if(run&&isCurrentJev(run)&&args?.state?.next===0&&(run.enabled||hasExplicitBudgets||reserved||bookExemptScan)){
                    for(const [world,settings] of settingsCache){
                        if(!run.metrics.limits.has(world)||budgetWorlds.has(world)){
                            const limit=await calculateLorebookBudget(settings,totalBudget,contextSize);
                            if(!isCurrentJev(run))break;
                            run.metrics.limits.set(world,limit);
                        }
                    }
                    if(isCurrentJev(run))stageScanMetrics(run,entries.values(),originallyIgnored);
                }
                finishOrder();
                if (dropped) { typeof slothDebug !== "undefined" && slothDebug.record('budget.trimmed', { dropped }); stloDebug('Trimmed WI entries structurally:', dropped); }
                if (run?.selection && args?.state?.next === 0 && isCurrentJev(run)) {
                    if(jev?.excerpts?.size){
                        const {applied,savedChars}=applyJevExcerpts(entries,jev.accepted,jev.excerptAppliedKeys,jev.excerpts);
                        updateJevReport(run,{partialApplied:applied,partialSavedChars:savedChars});
                    }
                    recordJevActivated([...entries.values()],true);
                }
            } catch (e) {
                typeof slothDebug !== "undefined" && slothDebug.record('budget.trim.failed', null, 'warning');
                console.warn('🦥 STLO', '[STLO] per-loop budget trimmer error:', e);
            }
        };

        eventSource.on(event_types.WORLDINFO_SCAN_DONE, onScanDone);
        eventListeners.push({ source: eventSource, event: event_types.WORLDINFO_SCAN_DONE, handler: onScanDone });
    } catch (e) {
        console.warn('🦥 STLO', '[STLO] Failed to register per-loop budget trimmer:', e);
    }
}

function openQuickGuide(topic) {
    const ko = /^ko/i.test(stloDisplayLocale());
    const guide = {
  "title": [
    "로어북 예산 관리기 사용 안내",
    "Lorebook Budget Management guide"
  ],
  "starts": {
    "budget": "budget",
    "jev": "jev",
    "report": "report"
  },
  "pages": [
    {
      "key": "start",
      "nav": [
        "시작하기",
        "Start"
      ],
      "heading": [
        "예산 관리만 써도 됩니다",
        "Start with budget management alone"
      ],
      "lead": [
        "입력창 왼쪽 확장 메뉴에서 로어북 예산 관리기를 여세요. Jev 연결은 선택 사항입니다.",
        "Open Lorebook Budget Management from Extensions beside the input. Jev is optional."
      ],
      "steps": [
        {
          "icon": "wand-magic-sparkles",
          "label": [
            "권장 설정",
            "Recommended settings"
          ],
          "body": [
            "예산 관리나 Jev 호출 탭의 우측 상단에서 값을 미리 보고 적용합니다. 설정 저장을 눌러야 실제로 반영됩니다.",
            "Preview and apply recommendations in Budget or Jev recall. Press Save Settings to commit them."
          ]
        },
        {
          "icon": "book",
          "label": [
            "메모리북을 쓴다면",
            "With Memory Books"
          ],
          "body": [
            "Nexus와 Memory가 모두 연결되어 있으면 컨텍스트 20%, 최대 22,000토큰, 두 책 각각 6,000토큰과 우선 점수 Nexus 4, Memory 2를 제안합니다.",
            "With both books linked, recommendations use 20% of context up to 22,000 tokens, 6,000 per book, and priority scores of 4 for Nexus and 2 for Memory."
          ]
        },
        {
          "icon": "sliders",
          "label": [
            "메모리북을 안 쓴다면",
            "Without Memory Books"
          ],
          "body": [
            "전체는 10%, 최대 10,000토큰을 제안하고 개별 책 예산은 유지합니다. 적용 후 직접 조정할 수 있습니다.",
            "Recommendations use 10% up to 10,000 tokens and retain individual book limits. You can change them afterward."
          ]
        },
        {
          "icon": "floppy-disk",
          "label": [
            "저장",
            "Save"
          ],
          "body": [
            "권장값은 Jev 연결과 사용 여부, 보호 및 예산 무시 설정을 바꾸지 않습니다. 다른 책도 그대로입니다.",
            "Recommendations preserve Jev connection and enabled state, protection, budget exemptions and unrelated books."
          ]
        }
      ]
    },
    {
      "key": "budget",
      "nav": [
        "예산 관리",
        "Budget"
      ],
      "heading": [
        "전체 예산과 책별 최대량은 달라요",
        "Total budget and per-book caps are different"
      ],
      "lead": [
        "전체 로어북 예산은 컨텍스트 비율과 토큰 상한으로 계산합니다. 책별 제한은 예약량이 아니라 한 책의 최대 사용량입니다.",
        "The total World Info budget is calculated from context percentage and token cap. A per-book cap is a maximum, not a reservation."
      ],
      "steps": [
        {
          "icon": "scale-balanced",
          "label": [
            "우선 점수",
            "Priority score"
          ],
          "body": [
            "5가 가장 높고 1이 가장 낮습니다. 예산이 부족할 때 어떤 책을 먼저 처리할지 정합니다.",
            "5 is highest and 1 lowest. It determines which books are processed first when space is limited."
          ]
        },
        {
          "icon": "book-open",
          "label": [
            "책별 최대 주입량",
            "Per-book cap"
          ],
          "body": [
            "토큰이나 비율로 최대치를 설정할 수 있습니다. 개별 제한 없음과 예산 무시는 같은 뜻이 아닙니다.",
            "Set a token or percentage cap. No individual limit and Ignore budget are not the same."
          ]
        },
        {
          "icon": "circle",
          "label": [
            "상시 주입 항목",
            "Always-on entries"
          ],
          "body": [
            "각 책에서 상시 항목의 보호 및 예산 설정을 조절합니다. 일반 항목은 남은 예산을 사용합니다.",
            "Adjust protection and budget settings for always-on entries per book. Normal entries use available space."
          ],
          "color": "#5995ed"
        },
        {
          "icon": "floppy-disk",
          "label": [
            "설정 저장",
            "Save Settings"
          ],
          "body": [
            "책을 추가하고 값을 변경한 뒤 저장하세요. 저장하지 않고 닫으면 변경안이 적용되지 않습니다.",
            "Add books, edit values and save. Closing without saving leaves the draft unapplied."
          ]
        }
      ],
      "demo": {
        "type": "budget",
        "title": [
          "책별 예산 체험",
          "Try a book budget"
        ],
        "lead": [
          "상시 기억 2,000토큰이 먼저 들어간 예시입니다.",
          "Example with 2,000 tokens of always-on memories."
        ]
      }
    },
    {
      "key": "jev",
      "nav": [
        "Jev 연결",
        "Jev recall"
      ],
      "heading": [
        "현재 장면에 필요한 기억을 찾게 하기",
        "Find memories relevant to the current scene"
      ],
      "lead": [
        "현재 캐릭터의 Jev 스위치를 켜고 연결 방식과 전체 주입 예산을 정한 뒤 저장하세요. RP 모델은 바꿀 필요가 없습니다.",
        "Enable Jev for the current character, select a connection and total injection budget, then save. Keep your RP model."
      ],
      "steps": [
        {
          "icon": "plug",
          "label": [
            "연결 설정",
            "Connection"
          ],
          "body": [
            "기존 NanoGPT 또는 TypeSafe 프로필을 선택하거나 TypeSafe 직접 연결 키를 저장합니다. 구독 전용 연결은 별도 Custom 프로필을 사용합니다.",
            "Choose a NanoGPT or TypeSafe profile, or save a TypeSafe direct key. Subscription-only NanoGPT uses a dedicated Custom profile."
          ]
        },
        {
          "icon": "magnifying-glass",
          "label": [
            "검토 범위",
            "Review scope"
          ],
          "body": [
            "전체 항목은 키워드가 맞지 않는 기억도 살펴봅니다. 검색 후보 또는 자동 전환은 입력량을 조절합니다.",
            "All entries can find memories without matching keys. Search candidates or adaptive review can reduce input."
          ]
        },
        {
          "icon": "book-open",
          "label": [
            "읽기 방식",
            "Reading mode"
          ],
          "body": [
            "전문 읽기, 요약 읽기, 요약 선별 후 전문 검토는 Jev가 읽는 분량입니다. RP에 넣는 분량을 뜻하지 않습니다.",
            "Full, summary and summary-then-full control what Jev reads, not what the RP receives."
          ]
        },
        {
          "icon": "sliders",
          "label": [
            "판정 성향",
            "Tendency"
          ],
          "body": [
            "엄격, 신중, 균형(기본값), 관대 순으로 관련성 판정 성향을 바꿉니다. 처음에는 균형으로 시작하세요.",
            "Strict, Careful, Balanced (default) and Lenient change relevance judgment. Start with Balanced."
          ]
        },
        {
          "icon": "calculator",
          "label": [
            "Jev 전체 주입 예산",
            "Total Jev injection budget"
          ],
          "body": [
            "선택한 로어에 적용되는 주입 한도입니다. Jev의 입력 토큰 상한은 별도 개념입니다.",
            "Caps the selected lore sent to RP. It is not the input limit of the Jev request."
          ]
        }
      ]
    },
    {
      "key": "partial",
      "nav": [
        "부분 주입",
        "Partial injection"
      ],
      "heading": [
        "필요한 문단을 골라 전달하기",
        "Send only the passages needed"
      ],
      "lead": [
        "부분 주입을 켜면 Jev가 일반 후보 로어의 필요한 원문 문단을 선택할 수 있습니다. 전문이 필요하거나 판단이 불확실하면 전문을 유지합니다.",
        "With Partial injection enabled, Jev can choose needed original passages from ordinary lore candidates. Full context or uncertain judgment keeps the full entry."
      ],
      "steps": [
        {
          "icon": "scissors",
          "label": [
            "비연속 문단 선택",
            "Non-adjacent passages"
          ],
          "body": [
            "필요하다면 떨어져 있는 문단을 함께 가져옵니다. 원본 로어북의 내용은 바뀌지 않습니다.",
            "Select separated passages together when needed. The saved lorebook is unchanged."
          ]
        },
        {
          "icon": "shield-halved",
          "label": [
            "상시 및 기능성 로어",
            "Protected lore"
          ],
          "body": [
            "상시, 네이티브 발동과 Outlet 등 기존 보호 경로는 그대로 유지됩니다.",
            "Always-on, native activation, Outlets and protected paths retain their existing behavior."
          ]
        },
        {
          "icon": "calculator",
          "label": [
            "토큰과 비용",
            "Tokens and cost"
          ],
          "body": [
            "실제 RP 입력은 줄어들 수 있지만 기존 전문 기준 예산을 유지하며 Jev 입력량이 늘 수 있습니다. 총 비용 절감을 보장하지 않습니다.",
            "RP input may shrink, but full-entry budget accounting remains and Jev input may increase. Total savings are not guaranteed."
          ]
        },
        {
          "icon": "gift",
          "label": [
            "보너스",
            "Bonus"
          ],
          "body": [
            "현재 장면에 필수적이지 않아도 자연스럽게 떠올릴 만한 기억을 추가로 고려하는 별도 선택 기능입니다.",
            "An optional, separate feature that considers memories worth recalling even when not strictly necessary."
          ]
        }
      ],
      "demo": {
        "type": "choices",
        "title": [
          "부분 주입 예시",
          "Partial injection example"
        ],
        "options": [
          {
            "label": [
              "원문 전체",
              "Full entry"
            ],
            "body": [
              "1. 첫 만남\n2. 장미를 건넴\n3. 이유를 털어놓음\n4. 카페를 나섬\n5. 기차를 탐\n6. 다음 만남을 약속함",
              "1. First meeting\n2. Gives a rose\n3. Explains the reason\n4. Leaves the cafe\n5. Boards the train\n6. Promises to meet again"
            ],
            "icon": "book-open"
          },
          {
            "label": [
              "실제 주입 내용",
              "Injected passages"
            ],
            "body": [
              "2. 장미를 건넴\n3. 이유를 털어놓음\n6. 다음 만남을 약속함\n\n예시에서는 2, 3, 6번만 전달됩니다. 원문은 그대로 보존됩니다.",
              "2. Gives a rose\n3. Explains the reason\n6. Promises to meet again\n\nOnly these passages are sent in this example. The saved entry remains intact."
            ],
            "icon": "scissors"
          }
        ]
      }
    },
    {
      "key": "report",
      "nav": [
        "검색 결과",
        "Results"
      ],
      "heading": [
        "선택과 실제 주입을 구분하기",
        "Distinguish selection from final injection"
      ],
      "lead": [
        "답변 생성 후 검색 결과에서 후보, Jev 판정, 예산 결과를 읽어 보세요.",
        "After a reply, review candidates, Jev decisions and budget results."
      ],
      "steps": [
        {
          "icon": "list",
          "label": [
            "후보와 선택 점수",
            "Candidates and scores"
          ],
          "body": [
            "Jev가 고려하고 선택한 항목입니다. 점수가 높아도 책별 또는 전체 예산 등의 조건 때문에 빠질 수 있습니다.",
            "These entries were considered or selected. A high score may still fail a book or total budget."
          ]
        },
        {
          "icon": "calculator",
          "label": [
            "예산 결과",
            "Budget results"
          ],
          "body": [
            "책마다 사용량과 제외된 이유를 확인하고 필요한 경우 우선 점수나 한도를 조절하세요.",
            "Check per-book use and exclusions before adjusting priorities or caps."
          ]
        },
        {
          "icon": "book-open",
          "label": [
            "실제 주입 확인",
            "Confirm injection"
          ],
          "body": [
            "월드인포인포를 함께 사용하면 최종 요청에 포함된 로어와 발췌 내용을 확인할 수 있습니다.",
            "WorldInfo Info can confirm lore and passages in the final request."
          ]
        },
        {
          "icon": "circle-info",
          "label": [
            "조정할 때",
            "When to adjust"
          ],
          "body": [
            "필요한 기억을 놓친다면 검토 범위와 판정 성향을 먼저 확인하세요. 많이 들어간다면 예산과 보호 설정을 확인합니다.",
            "If memories are missing, inspect review scope and tendency first. If too much enters, inspect budgets and protection."
          ]
        }
      ]
    }
  ]
};
    const panel = buildAmbasaGuide(document, guide, ko, topic, 'lorebook-ordering');
    return new Popup(panel, POPUP_TYPE.TEXT, '', {
        leftAlign: true, allowVerticalScrolling: true, okButton: ko ? '닫기' : 'Close',
    }).show();
}

function buildAmbasaGuide(doc, guide, ko, topic, slug, options = {}) {
    const lang = ko ? 0 : 1, tr = pair => pair[lang], pages = guide.pages;
    const start = guide.starts?.[topic] || topic;
    let active = Math.max(0, pages.findIndex(p => p.key === start));
    const panel = doc.createElement("section");
    panel.dataset.quickGuide = slug;
    panel.className = "ambasa-guide";
    const add = (parent, tag, cls, text) => {
        const el = doc.createElement(tag);
        if (cls) el.className = cls;
        if (text != null) el.textContent = text;
        if (parent) parent.append(el);
        return el;
    };
    const btn = (parent, label, cls, action) => {
        const b = add(parent, "button", cls, label); b.type = "button"; b.addEventListener("click", action); return b;
    };
    const icons = {"wand-magic-sparkles":"\ue2ca","book-open":"\uf518","book":"\uf02d","brain":"\uf5dc","sliders":"\uf1de","circle-info":"\uf05a","magnifying-glass":"\uf002","link":"\uf0c1","circle":"\uf111","ban":"\uf05e","code-merge":"\uf387","scissors":"\uf0c4","compress":"\uf066","pen":"\uf304","floppy-disk":"\uf0c7","arrow-rotate-left":"\uf2ea","clock":"\uf017","file-lines":"\uf15c","users":"\uf0c0","user":"\uf007","user-plus":"\uf234","globe":"\uf0ac","language":"\uf1ab","calendar-days":"\uf073","comment":"\uf075","comments":"\uf086","shuffle":"\uf074","map-location-dot":"\uf5a0","location-dot":"\uf3c5","rotate":"\uf2f1","list":"\uf03a","tag":"\uf02b","thumbtack":"\uf08d","gear":"\uf013","display":"\ue163","shield-halved":"\uf3ed","bars":"\uf0c9","calculator":"\uf1ec","chart-simple":"\ue473","scale-balanced":"\uf24e","plug":"\uf1e6","code-branch":"\uf126","gift":"\uf06b","eye":"\uf06e","font":"\uf031","sort":"\uf0dc","external-link":"\uf35d","chevron-left":"\uf053","chevron-right":"\uf054"};
    const icon = (parent, name, color) => {
        if (!name) return;
        const i = add(parent, options.web ? "span" : "i", options.web ? "ag-glyph" : "fa-solid fa-" + name);
        if (options.web) i.textContent = icons[name] || "\uf05a";
        i.setAttribute("aria-hidden", "true"); if (color) i.style.color = color;
        return i;
    };
    const style = add(panel, "style");
    style.textContent = (options.web ? "@font-face{font-family:AmbasaGuideGlyphs;src:url('../assets/iriver-native/webfonts/fa-solid-900.woff2') format('woff2');font-weight:900}.ambasa-guide .ag-glyph{font-family:AmbasaGuideGlyphs;font-weight:900;font-style:normal}" : "") +
        `.ambasa-guide{width:100%;max-width:36rem;box-sizing:border-box;margin:0 auto;text-align:start;line-height:1.5;overflow-wrap:anywhere;--ag-line:color-mix(in srgb,currentColor 20%,transparent);--ag-soft:color-mix(in srgb,currentColor 6%,transparent)}
        .ambasa-guide *{box-sizing:border-box}
        .ambasa-guide :is(h3,h4,p){margin:0}
        .ambasa-guide .ag-title{font-size:1.13em;font-weight:650;text-align:start;margin:0 0 .6em}
        .ambasa-guide .ag-nav{display:flex;flex-wrap:wrap;gap:3px 5px;border-bottom:1px solid var(--ag-line);padding-bottom:7px;margin-bottom:12px}
        .ambasa-guide .ag-button{appearance:none;font:inherit;color:inherit;background:transparent;border:1px solid transparent;box-shadow:none;border-radius:5px;padding:4px 8px;min-height:30px;min-width:30px;max-width:100%;cursor:pointer;text-align:center}
        .ambasa-guide .ag-nav .ag-button,.ambasa-guide .ag-demo-choices .ag-button{font-size:.88em;line-height:1.3;white-space:normal}
        .ambasa-guide .ag-button:is(:hover,:focus-visible){background:var(--ag-soft);border-color:var(--ag-line)}
        .ambasa-guide .ag-button[aria-pressed=true]{background:var(--ag-soft);border-color:var(--ag-line);font-weight:650}
        .ambasa-guide .ag-button:disabled{opacity:.35;cursor:default}
        .ambasa-guide .ag-body{display:grid;gap:10px;min-width:0}
        .ambasa-guide .ag-body h4{font-size:1.06em;line-height:1.35;font-weight:650}
        .ambasa-guide .ag-lead{opacity:.87;font-size:.94em}
        .ambasa-guide .ag-steps{display:grid;gap:0;min-width:0}
        .ambasa-guide .ag-step{display:grid;grid-template-columns:27px minmax(0,1fr);align-items:start;gap:8px;padding:9px 0;border-top:1px solid var(--ag-line)}
        .ambasa-guide .ag-step:first-child{border-top:0}
        .ambasa-guide .ag-step-icon{display:grid;place-items:center;border-radius:5px;background:var(--ag-soft);height:27px}
        .ambasa-guide .ag-step strong{display:block;font-weight:650;font-size:.95em;margin:0 0 2px}
        .ambasa-guide .ag-step p{font-size:.92em;line-height:1.48}
        .ambasa-guide .ag-demo{border:1px solid var(--ag-line);padding:10px;border-radius:7px;display:grid;gap:8px;min-width:0}
        .ambasa-guide .ag-demo strong{font-size:.93em}
        .ambasa-guide .ag-demo-choices{display:flex;flex-wrap:wrap;gap:4px}
        .ambasa-guide .ag-demo-choices i,.ambasa-guide .ag-demo-choices .ag-glyph{margin-inline-end:5px}
        .ambasa-guide .ag-example{white-space:pre-line;background:var(--ag-soft);padding:8px;border-radius:5px;font-size:.92em;line-height:1.5;min-width:0}
        .ambasa-guide .ag-demo-note{font-size:.79em;opacity:.68}
        .ambasa-guide .ag-footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:12px;border-top:1px solid var(--ag-line);padding-top:9px}
        .ambasa-guide .ag-manual{display:inline-flex;align-items:center;gap:5px;color:inherit;font-size:.87em;text-decoration:underline;text-underline-offset:2px}
        .ambasa-guide .ag-controls{display:flex;align-items:center;gap:4px;margin-inline-start:auto;flex-shrink:0}
        .ambasa-guide .ag-count{font-size:.82em;font-variant-numeric:tabular-nums;min-width:3.2em;text-align:center;opacity:.8}
        .ambasa-guide .ag-budget-bar{height:12px;border-radius:4px;display:flex;overflow:hidden;background:var(--ag-soft)}
        .ambasa-guide .ag-budget-bar>span:first-child{background:#5995ed}
        .ambasa-guide .ag-budget-bar>span:last-child{flex:1;background:#36a269}
        .ambasa-guide input[type=range]{width:100%;max-width:100%;margin:0}
        .ambasa-guide .ag-budget-caption{font-variant-numeric:tabular-nums;font-size:.88em;white-space:pre-line}
        @media(max-width:360px){.ambasa-guide .ag-button{padding:4px 6px}.ambasa-guide .ag-step{grid-template-columns:24px minmax(0,1fr);gap:6px}.ambasa-guide .ag-step-icon{height:24px}}`;
    add(panel,"h3","ag-title",tr(guide.title));
    const nav = add(panel,"nav","ag-nav"); nav.setAttribute("aria-label",ko?"사용 안내 목차":"Guide contents");
    const body = add(panel,"div","ag-body");
    const footer = add(panel,"div","ag-footer");
    const manual = add(footer,"a","ag-manual");
    manual.href = "https://ambasas2.github.io/"+(ko?"ko":"en")+"/"+slug+".html";
    manual.target="_blank"; manual.rel="noopener noreferrer"; icon(manual,"external-link");
    manual.append(doc.createTextNode(ko?"사용설명서 바로가기":"Open user guide"));
    const controls = add(footer,"div","ag-controls");
    const previous = btn(controls,"","ag-button",()=>show(active-1)); icon(previous,"chevron-left"); previous.setAttribute("aria-label",ko?"이전 페이지":"Previous page");
    const count = add(controls,"span","ag-count"); count.setAttribute("role","status");
    const next = btn(controls,"","ag-button",()=>show(active+1)); icon(next,"chevron-right"); next.setAttribute("aria-label",ko?"다음 페이지":"Next page");
    const tabs = pages.map((p,i)=>{const b=btn(nav,tr(p.nav),"ag-button",()=>show(i)); b.dataset.guidePage=p.key; return b;});
    function renderDemo(parent,demo) {
        const sample=add(parent,"section","ag-demo"); add(sample,"strong","",tr(demo.title));
        if(demo.type==="choices"){
            const group=add(sample,"div","ag-demo-choices"); group.setAttribute("role","group"); group.setAttribute("aria-label",tr(demo.title));
            const example=add(sample,"div","ag-example"); example.setAttribute("aria-live","polite");
            const buttons=demo.options.map((o,i)=>{const b=btn(group,"","ag-button",()=>select(i)); b.dataset.guideDemoChoice=String(i); icon(b,o.icon,o.color); b.append(doc.createTextNode(tr(o.label))); return b;});
            function select(i){buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));example.textContent=tr(demo.options[i].body);}
            select(0);
        } else if(demo.type==="budget"){
            add(sample,"p","ag-lead",tr(demo.lead));
            const range=add(sample,"input"); range.type="range";range.min="2000";range.max="6000";range.step="500";range.value="3000";range.setAttribute("aria-label",ko?"책별 예산 예시":"Example book cap");
            const bar=add(sample,"div","ag-budget-bar"); bar.setAttribute("aria-hidden","true"); const used=add(bar,"span"); add(bar,"span");
            const caption=add(sample,"p","ag-budget-caption"); caption.setAttribute("aria-live","polite");
            const render=()=>{const n=Number(range.value);used.style.width=(2000/n*100)+"%";caption.textContent=ko?`최대 ${n.toLocaleString("ko-KR")}토큰\n상시 2,000 / 추가 가능 ${(n-2000).toLocaleString("ko-KR")}`:`Cap ${n.toLocaleString("en-US")} tokens\nAlways on 2,000 / Remaining ${(n-2000).toLocaleString("en-US")}`;};
            range.addEventListener("input",render);render();
        }
        add(sample,"small","ag-demo-note",ko?"연습용 예시입니다. 실제 설정이나 데이터는 바뀌지 않습니다.":"Practice example. No actual settings or data are changed.");
    }
    function show(index){
        if(index<0||index>=pages.length)return;
        active=index;const p=pages[index];panel.dataset.guideActive=p.key;
        tabs.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
        body.replaceChildren();add(body,"h4","",tr(p.heading));add(body,"p","ag-lead",tr(p.lead));
        const steps=add(body,"div","ag-steps");
        for(const step of p.steps){
            const item=add(steps,"div","ag-step");icon(add(item,"span","ag-step-icon"),step.icon,step.color);
            const text=add(item,"div");add(text,"strong","",tr(step.label));add(text,"p","",tr(step.body));
        }
        if(p.demo)renderDemo(body,p.demo);
        previous.disabled=index===0;next.disabled=index===pages.length-1;count.textContent=(index+1)+" / "+pages.length;
        const scroller = panel.closest(".popup-content, .lm-popup-body, dialog");
        if (scroller) scroller.scrollTop = 0;
    }
    show(active);
    return panel;
}
