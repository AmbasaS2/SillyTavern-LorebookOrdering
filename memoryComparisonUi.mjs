import { getMemoryComparisonAvailability, runMemoryComparison } from './memoryComparison.mjs';

const modes = ['basic', 'all', 'filtered', 'adaptive'];

function element(parent, tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    parent.append(node);
    return node;
}

export function mountMemoryComparison(root, { capture, tr, number, elapsed, back, stageMode }) {
    const t = (key, fallback) => tr(fallback, `stlo.compare.${key}`);
    const makeButton = (parent, text, click) => {
        const button = element(parent, 'button', 'menu_button', text);
        button.type = 'button';
        button.onclick = click;
        return button;
    };
    const jevModes = {
        all: ['All entries', 'stlo.jev.modeAll'],
        filtered: ['Vector and keyword candidates', 'stlo.jev.modeFiltered'],
        adaptive: ['Switch automatically by input size', 'stlo.jev.modeAdaptive'],
    };
    const labelFor = mode => mode === 'basic' ? t('basic', 'Built-in vector and keyword search') : `Jev · ${tr(...jevModes[mode])}`;
    const shortLabels = {
        basic: t('shortBasic', 'Built-in search'), all: t('shortAll', 'Jev all'),
        filtered: t('shortFiltered', 'Jev candidates'), adaptive: t('shortAdaptive', 'Jev automatic'),
    };
    const modeHelp = {
        basic: t('basicHelp', 'Use the built-in search with Jev off.'),
        all: t('allHelp', 'Review all eligible lore.'),
        filtered: t('filteredHelp', 'Choose relevant memories from the built-in search results.'),
        adaptive: t('adaptiveHelp', 'Adjust the search scope to the amount of input.'),
    };
    const explanation = {
        'native-isolation-unavailable': ['nativeUnavailable', 'This SillyTavern version cannot run the native search here without changing live chat state.'],
        'speaker-unavailable': ['speakerUnavailable', 'A group speaker could not be determined for these settings.'],
        'no-subscription-profile': ['profileUnavailable', 'Select a NanoGPT subscription connection profile in Jev.'],
        'no-recent-dialogue': ['noDialogue', 'There are no recent chat messages to compare.'],
        'stale-context': ['stale', 'The comparison context changed. Refresh the conditions before running or applying a mode.'],
        'provider-error': ['providerError', 'Jev did not complete the request.'],
        'tokenizer-unavailable': ['tokenizerUnavailable', 'The current tokenizer cannot provide isolated budget measurements.'],
        'tokenizer-error': ['tokenizerUnavailable', 'The current tokenizer cannot provide isolated budget measurements.'],
        'companion-lore-unavailable': ['companionUnavailable', 'Active companion lore cannot be reproduced outside live generation.'],
        'lorebook-read-error': ['readError', 'The active lorebooks could not be read.'],
        'no-jev-enabled-lorebooks': ['noJevBooks', 'No active lorebooks have Jev enabled for this group.'],
    };
    const reasonText = reason => t(...(explanation[reason] ?? ['failed', 'The search could not be completed.']));
    const lifetime = new AbortController();
    let running;
    let preparing;
    let snapshot;
    let availability;
    const results = new Map();
    const heading = element(root, 'header', 'stlo-report-toolbar');
    element(heading, 'h3', '', t('title', 'Compare memory searches'));
    makeButton(heading, t('back', 'Back to search results'), back).focus();
    element(root, 'p', 'stlo-comparison-muted', t('intro', 'Compare searches using the current chat and lorebooks.'));
    const preview = element(root, 'div', 'stlo-comparison-preview');
    preview.hidden = true;
    const choices = element(root, 'fieldset', 'stlo-comparison-choices');
    element(choices, 'legend', 'stlo-comparison-visually-hidden', t('choose', 'Choose at least two search modes'));
    const checks = modes.map(mode => {
        const label = element(choices, 'label', 'stlo-comparison-choice');
        const input = element(label, 'input');
        input.type = 'checkbox';
        input.value = mode;
        input.onchange = () => {
            output.hidden = true;
            updateButtons();
        };
        const body = element(label, 'span', 'stlo-comparison-choice-body');
        element(body, 'strong', '', labelFor(mode));
        const current = element(body, 'small', 'stlo-comparison-current', t('current', 'Currently used'));
        current.hidden = true;
        element(body, 'small', 'stlo-comparison-mode-help', modeHelp[mode]);
        const unavailable = element(body, 'small', 'stlo-comparison-mode-help');
        return { mode, input, current, unavailable };
    });
    const actions = element(root, 'div', 'stlo-comparison-actions');
    const start = makeButton(actions, t('run', 'Run comparison'), () => run(checks.filter(item => item.input.checked).map(item => item.mode), true));
    start.classList.add('stlo-comparison-run');
    const retry = makeButton(actions, t('retry', 'Retry unsuccessful modes'), () => run([...results].filter(([, result]) => canRetry(result)).map(([mode]) => mode)));
    const refresh = makeButton(actions, t('refresh', 'Refresh conditions'), prepare);
    const cancel = makeButton(actions, t('cancel', 'Cancel comparison'), () => running?.abort());
    const notice = element(root, 'p', 'stlo-comparison-muted', t('api', 'Jev modes can send recent messages and eligible lore to the displayed NanoGPT subscription profile.'));
    const conditions = element(root, 'section', 'stlo-comparison-conditions');
    const status = element(root, 'div', 'stlo-comparison-status');
    status.setAttribute('role', 'status');
    const output = element(root, 'section', 'stlo-comparison-results');

    function canRetry(result) {
        return ['failed', 'cancelled'].includes(result.status);
    }

    function updateButtons() {
        const busy = !!running || !!preparing;
        const count = checks.filter(item => item.input.checked && !item.input.disabled).length;
        start.disabled = busy || !snapshot || count < 2;
        start.textContent = count < 2 ? t('choose', 'Choose at least two search modes') : t('runCount', 'Compare ${0} modes').replace('${0}', number(count));
        choices.disabled = busy || !snapshot;
        retry.hidden = output.hidden || ![...results.values()].some(canRetry);
        retry.disabled = busy || !snapshot;
        refresh.disabled = busy;
        cancel.hidden = !running;
        notice.hidden = !checks.some(item => item.mode !== 'basic' && item.input.checked);
    }

    async function prepare() {
        if (preparing || running || lifetime.signal.aborted) return;
        preparing = true;
        snapshot = null;
        results.clear();
        preview.hidden = true;
        preview.replaceChildren();
        conditions.replaceChildren();
        output.replaceChildren();
        status.textContent = t('loading', 'Loading memory comparison…');
        updateButtons();
        try {
            const captured = await capture({ signal: lifetime.signal });
            if (lifetime.signal.aborted) return;
            snapshot = captured;
            availability = getMemoryComparisonAvailability(snapshot);
            for (const { mode, input, current, unavailable } of checks) {
                const { reason, resolvedMode } = availability[mode];
                current.hidden = mode !== snapshot.mode;
                input.disabled = !!reason;
                input.checked = !reason && (mode === 'basic' || mode === (snapshot.mode === 'basic' ? 'all' : snapshot.mode));
                unavailable.textContent = reason ? reasonText(reason) : resolvedMode && resolvedMode !== mode
                    ? `${t('route', 'Search route')} · ${labelFor(resolvedMode)}` : '';
            }
            // Do not preselect a second equivalent route merely to enable the button.
            if (!checks.some(item => item.input.checked)) {
                const first = checks.find(item => !item.input.disabled);
                if (first) first.input.checked = true;
            }
            renderConditions();
            status.textContent = '';
        } catch (error) {
            if (lifetime.signal.aborted) return;
            status.textContent = reasonText(error?.code ?? error?.message);
        } finally {
            preparing = false;
            if (!lifetime.signal.aborted) updateButtons();
        }
    }

    function renderConditions() {
        const recent = snapshot.messages.at(-1);
        if (recent) {
            element(preview, 'small', 'stlo-comparison-muted', [t('messages', 'Recent messages'), recent.name].filter(Boolean).join(' · '));
            element(preview, 'q', 'stlo-memory-text', recent.mes);
            preview.hidden = false;
        }
        const details = element(conditions, 'details', 'stlo-report-section');
        element(details, 'summary', '', t('conditions', 'Chat and comparison conditions'));
        const body = element(details, 'div', 'stlo-report-section-body');
        element(body, 'strong', '', [snapshot.characterName, snapshot.chatId].filter(Boolean).join(' · '));
        element(body, 'div', '', `${t('profile', 'Subscription profile')} · ${snapshot.subscriptionProfileName || number(null)}`);
        element(body, 'div', '', `${t('worldBudget', 'World Info budget')} ${number(snapshot.worldInfoBudget)} · ${t('jevBudget', 'Jev budget')} ${number(snapshot.jevBudget)}`);
        const limit = value => value === 0 ? t('unlimited', 'Unlimited') : number(value);
        element(body, 'div', '', `${t('conditionsCaps', 'Jev reading limits (per message / lore entry)')} · ${limit(snapshot.messageLength)} / ${limit(snapshot.loreLength)}`);
        element(body, 'div', '', `${t('books', 'Active lorebooks')} (${number(snapshot.lorebooks.length)})`);
        if (snapshot.lorebooks.length) element(body, 'div', '', snapshot.lorebooks.join(' · '));
        const messages = element(body, 'details', 'stlo-report-section');
        element(messages, 'summary', '', `${t('messages', 'Recent messages')} (${number(snapshot.messages.length)})`);
        messages.ontoggle = () => {
            if (!messages.open) return;
            messages.ontoggle = null;
            const list = element(messages, 'ol', 'stlo-comparison-messages');
            for (const message of snapshot.messages) {
                const item = element(list, 'li');
                if (message.name) element(item, 'strong', '', message.name);
                element(item, 'div', 'stlo-memory-text', message.mes);
            }
        };
        element(body, 'p', 'stlo-comparison-muted', t('budgetRule', 'Jev uses its shared injection cap and the applicable individual lorebook and World Info caps.'));
        element(body, 'p', 'stlo-comparison-muted', reasonText('native-isolation-unavailable'));
    }

    async function run(selected, clear = false) {
        if (running || !snapshot || !selected.length || lifetime.signal.aborted) return;
        if (clear && (selected.length < 2 || selected.some(mode => availability[mode]?.reason))) return;
        if (snapshot.isCurrent && !snapshot.isCurrent()) {
            status.textContent = reasonText('stale-context');
            return;
        }
        if (clear) {
            results.clear();
            output.replaceChildren();
        }
        const abort = running = new AbortController();
        status.textContent = t('running', 'Comparing the selected modes…');
        updateButtons();
        try {
            const updates = await runMemoryComparison(snapshot, selected, {
                signal: abort.signal,
                onProgress({ mode, requests }) {
                    if (lifetime.signal.aborted || abort.signal.aborted) return;
                    status.textContent = `${t('running', 'Comparing the selected modes…')} ${labelFor(mode)} · ${t('requests', 'AI requests')} ${number(requests)}`;
                },
            });
            if (lifetime.signal.aborted) return;
            for (const result of updates) results.set(result.mode, result);
            status.textContent = abort.signal.aborted ? t('cancelled', 'Comparison cancelled.')
                : [...results.values()].every(result => result.status === 'complete')
                    ? t('finished', 'Comparison complete.') : reasonText();
            renderResults();
        } catch {
            if (!lifetime.signal.aborted) status.textContent = reasonText();
        } finally {
            running = null;
            if (!lifetime.signal.aborted) updateButtons();
        }
    }

    function renderResults() {
        output.replaceChildren();
        output.hidden = false;
        const selected = modes.filter(mode => results.has(mode));
        const completed = selected.filter(mode => results.get(mode).status === 'complete');
        const rows = new Map();
        for (const mode of completed) {
            for (const row of results.get(mode).rows) {
                if (!rows.has(row.key)) rows.set(row.key, { entry: row, matches: new Map() });
                rows.get(row.key).matches.set(mode, row);
            }
        }
        element(output, 'h3', '', t('resultHeading', 'Comparison results'));
        if (selected.length) renderMatrix(selected, completed, rows);
        element(output, 'p', 'stlo-comparison-muted', t('boundary', 'The snapshot uses saved settings and active lore before generation hooks. Jev results show model selection and budget admission. RP activation and injection are unmeasured.'));
        const details = element(output, 'details', 'stlo-report-section stlo-comparison-method-details');
        element(details, 'summary', '', t('resultsDetails', 'Mode status, budget, and usage'));
        details.open = selected.some(mode => results.get(mode).status !== 'complete');
        const summary = element(details, 'div', 'stlo-comparison-summaries');
        for (const mode of selected) {
            const result = results.get(mode);
            const card = element(summary, 'section', 'stlo-comparison-summary');
            element(card, 'h4', '', labelFor(mode));
            const addApply = () => {
                if (snapshot.group && mode === 'basic') {
                    element(card, 'p', '', tr('In group chats, Jev is configured per lorebook.', 'stlo.jev.noCharacter'));
                    return;
                }
                makeButton(card, t('use', 'Use this mode'), () => {
                    if (snapshot.isCurrent && !snapshot.isCurrent()) status.textContent = reasonText('stale-context');
                    else if (!stageMode(mode)) status.textContent = reasonText('speaker-unavailable');
                });
            };
            if (result.status !== 'complete') {
                element(card, 'p', '', result.status === 'cancelled' ? t('cancelled', 'Comparison cancelled.') : reasonText(result.reason));
                continue;
            }
            if (result.resolvedMode && result.resolvedMode !== mode) element(card, 'p', '', `${t('route', 'Search route')} · ${labelFor(result.resolvedMode)}`);
            if (result.reusedFrom) element(card, 'p', '', `${t('reused', 'Used the same request as')} ${labelFor(result.reusedFrom)}`);
            if (result.reason) element(card, 'p', '', reasonText(result.reason));
            if (result.budgetStatus) element(card, 'p', '', reasonText(result.budgetStatus));
            const metrics = [
                [t('withinBudget', 'Within budget'), number(result.withinBudgetCount)],
                [t('input', 'AI input tokens'), number(result.inputTokens)],
                [t('output', 'AI output tokens'), number(result.outputTokens)],
                [t('requests', 'AI requests'), number(result.requests)],
            ];
            for (const [label, value] of metrics) element(card, 'div', '', `${label} · ${value}`);
            addApply();
        }
    }

    function renderMatrix(selected, completed, rows) {
        const compare = completed.length > 1;
        const label = element(output, 'label', 'stlo-comparison-differences');
        const diff = element(label, 'input');
        diff.type = 'checkbox';
        label.hidden = !compare || !rows.size;
        element(label, 'span', '', t('differences', 'Show differences only'));
        const table = element(output, 'table', 'stlo-comparison-table');
        const headings = element(element(table, 'thead'), 'tr');
        for (const title of [t('matrixMemory', 'Memory / metric'), ...selected.map(mode => shortLabels[mode])]) element(headings, 'th', '', title).scope = 'col';
        const measures = element(table, 'tbody', 'stlo-comparison-measures');
        const metrics = [
            [t('selectedMemories', 'Memories selected'), result => number(result.selectedCount)],
            [t('originalTokens', 'Original-text tokens'), result => number(result.rows.every(row => Number.isFinite(row.originalTokens)) ? result.rows.reduce((sum, row) => sum + row.originalTokens, 0) : null)],
            [t('time', 'Elapsed time'), result => elapsed(result.elapsedMs)],
        ];
        for (const [label, value] of metrics) {
            const row = element(measures, 'tr');
            element(row, 'th', '', label).scope = 'row';
            for (const mode of selected) {
                const result = results.get(mode);
                const cell = element(row, 'td');
                element(cell, 'small', 'stlo-comparison-mode', shortLabels[mode]);
                element(cell, 'span', '', result.status === 'complete' ? value(result) : '—');
            }
        }
        const body = element(table, 'tbody');
        const more = makeButton(output, t('more', 'Show more memories'), () => appendRows());
        let remaining;
        function appendRows() {
            for (const { entry, matches } of remaining.splice(0, 30)) {
                const row = element(body, 'tr', 'stlo-comparison-memory-row');
                const header = element(row, 'th');
                header.scope = 'row';
                const detail = element(header, 'details', 'stlo-report-section');
                const summary = element(detail, 'summary');
                const identity = element(summary, 'span', 'stlo-comparison-entry-label');
                element(identity, 'span', '', entry.title || `#${entry.uid}`);
                element(identity, 'small', '', `${entry.world} #${entry.uid} · ${number(entry.originalTokens)}`);
                detail.ontoggle = () => {
                    if (!detail.open) return;
                    detail.ontoggle = null;
                    element(detail, 'div', 'stlo-memory-text', entry.content);
                };
                for (const mode of selected) {
                    const value = matches.get(mode);
                    const cell = element(row, 'td');
                    element(cell, 'small', 'stlo-comparison-mode', shortLabels[mode]);
                    const selection = value ? t('selected', 'Jev selected') : results.get(mode).status === 'complete' ? t('notSelected', 'Not selected') : number(null);
                    const budget = value?.withinBudget === true ? t('withinBudget', 'Within budget') : value?.withinBudget === false ? t('outsideBudget', 'Outside budget') : number(null);
                    const mark = element(cell, 'span', value ? 'stlo-comparison-selected' : '', value ? '✓' : results.get(mode).status === 'complete' ? '—' : '?');
                    mark.title = value ? `${selection} · ${budget}` : selection;
                    mark.setAttribute('role', 'img');
                    mark.setAttribute('aria-label', mark.title);
                }
            }
            more.hidden = !remaining.length;
        }
        diff.onchange = () => {
            body.replaceChildren();
            remaining = [...rows.values()].filter(row => !diff.checked || row.matches.size !== completed.length);
            appendRows();
        };
        diff.onchange();
        if (compare) {
            const values = [...rows.values()];
            element(output, 'p', 'stlo-comparison-muted', `${t('common', 'Shared by completed modes')} · ${number(values.filter(row => row.matches.size === completed.length).length)}`);
            for (const mode of completed) {
                const unique = values.filter(row => row.matches.size === 1 && row.matches.has(mode)).length;
                element(output, 'div', 'stlo-comparison-muted', `${t('unique', 'Only in')} ${labelFor(mode)} · ${number(unique)}`);
            }
        }
    }

    void prepare();
    return {
        dispose() {
            lifetime.abort();
            running?.abort();
        },
    };
}
