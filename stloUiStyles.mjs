// Loaded when an STLO popup first opens.
export const popupStyles = `
        /* Size only STLO dialogs; no viewport listeners or global popup overrides. */
        .popup.stlo-popup-shell {
            --stlo-popup-width:540px;
            box-sizing:border-box;
            width:min(var(--stlo-popup-width),calc(100vw - 24px)) !important;
            max-width:calc(100vw - 24px) !important;
            max-width:calc(100dvw - 24px) !important;
            min-width:0 !important;
            min-height:0; max-height:calc(100dvh - 24px);
        }
        .popup.stlo-popup-compact { --stlo-popup-width:420px; }
        .popup.stlo-popup-editor { --stlo-popup-width:680px; }
        .popup.stlo-popup-shell .popup-body { min-height:0; }
        .popup.stlo-popup-shell .popup-content { min-height:0; min-width:0; max-width:100%; overflow-wrap:anywhere; }
        .popup.stlo-popup-shell .popup-controls { flex-wrap:wrap; gap:6px; }
        .popup.stlo-popup-shell .popup-controls .menu_button { max-width:100%; white-space:normal; overflow-wrap:anywhere; }
        .popup.stlo-settings-popup .popup-controls .popup-button-ok {
            min-width:72px; min-height:44px; background:transparent;
            border-color:color-mix(in srgb,currentColor 30%,transparent);
        }
        .stlo-settings {
            --stlo-settings-rule:color-mix(in srgb,currentColor 24%,transparent);
            --stlo-settings-accent:var(--SmartThemeQuoteColor,currentColor);
            display:grid; gap:12px; min-width:0; text-align:start; overflow-wrap:anywhere;
        }
        .stlo-settings .stlo-settings-title { margin:0; font-size:1.15em; line-height:1.35; text-align:start; }
        .stlo-settings [hidden] { display:none !important; }
        .stlo-settings .stlo-panel { min-width:0; }
        .stlo-settings .stlo-tabs {
            display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); margin-block-end:4px;
            border-block-end:1px solid var(--stlo-settings-rule);
        }
        .stlo-settings .stlo-tab {
            width:100%; min-width:0; min-height:44px; margin:0 0 -1px; padding:8px 3px;
            appearance:none; box-sizing:border-box; border:0; border-block-end:2px solid transparent;
            border-radius:0; background:transparent; color:inherit; font:inherit; line-height:1.25;
            white-space:normal; overflow-wrap:anywhere; opacity:.74; cursor:pointer;
        }
        .stlo-settings .stlo-tab:hover { opacity:1; }
        .stlo-settings .stlo-tab[aria-selected="true"] { border-block-end-color:var(--stlo-settings-accent); font-weight:700; opacity:1; }
        @media (max-width:430px) {
            .stlo-settings .stlo-tab { font-size:.9em; }
        }
        .stlo-settings :is(button,input,select,textarea,summary):focus-visible { outline:2px solid var(--SmartThemeQuoteColor,currentColor); outline-offset:2px; }
        .stlo-settings .stlo-tab:focus-visible { outline-offset:-3px; }
        .stlo-settings .stlo-primary-action.menu_button {
            min-height:44px; border:1px solid var(--stlo-settings-accent) !important;
            background:color-mix(in srgb,var(--stlo-settings-accent) 23%,transparent) !important;
            color:inherit !important; font-weight:650; white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-settings .stlo-primary-action.menu_button:disabled { opacity:.52; }
        .stlo-settings .stlo-report-toolbar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px 12px; }
        .stlo-settings .stlo-report-toolbar .menu_button, .stlo-settings .stlo-activated .menu_button,
        .stlo-settings .stlo-open-comparison.menu_button, .stlo-settings .stlo-comparison .menu_button {
            width:auto !important; min-width:0; max-width:100%; min-height:38px; margin:0 !important; padding:5px 9px; white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-settings .stlo-activated-list, .stlo-settings .stlo-comparison-results,
        .stlo-settings .stlo-comparison, .stlo-settings .stlo-comparison-conditions { display:grid; gap:8px; min-width:0; }
        .stlo-settings .stlo-comparison {
            --stlo-compare-rule:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 22%,transparent);
            --stlo-compare-tint:color-mix(in srgb,var(--SmartThemeQuoteColor,currentColor) 9%,transparent);
            width:100%; max-width:560px; margin-inline:auto; box-sizing:border-box;
            border:1px solid var(--stlo-compare-rule); border-radius:8px; padding:clamp(7px,2.7vw,15px); gap:9px;
        }
        .stlo-settings .stlo-memory-text { margin-block:6px; overflow-wrap:anywhere; white-space:pre-wrap; text-align:start; }
        .stlo-settings .stlo-activated-identity { display:grid; min-width:0; gap:3px; }
        .stlo-settings .stlo-comparison :is(p,h3,h4) { margin:0; text-align:start; }
        .stlo-settings .stlo-comparison-muted, .stlo-settings .stlo-comparison-mode-help { font-size:.85em; opacity:.8; }
        .stlo-settings .stlo-comparison-preview { border-inline-start:2px solid var(--SmartThemeQuoteColor,currentColor); background:var(--stlo-compare-tint); padding:8px 9px; }
        .stlo-settings .stlo-comparison-preview small { display:block; margin-block-end:3px; }
        .stlo-settings .stlo-comparison-preview q { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:3; overflow:hidden; margin:0; }
        .stlo-settings .stlo-comparison-actions { display:flex; flex-wrap:wrap; gap:6px; }
        .stlo-settings .stlo-comparison .stlo-comparison-run.menu_button {
            width:100% !important; min-height:44px; flex:1 0 100%; font-weight:600;
            background:color-mix(in srgb,var(--SmartThemeQuoteColor,currentColor) 20%,transparent);
            border-color:var(--SmartThemeQuoteColor,currentColor); color:var(--SmartThemeBodyColor,inherit);
        }
        .stlo-settings .stlo-comparison-choices { display:grid; min-width:0; padding:0; margin:0; border:0; }
        .stlo-settings .stlo-comparison-visually-hidden {
            position:absolute; width:1px; height:1px; padding:0; margin:-1px; border:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap;
        }
        .stlo-settings .stlo-comparison-choice {
            display:flex; align-items:flex-start; justify-content:start; gap:9px; padding:10px 9px; min-height:44px; margin:0;
            border-block-end:1px solid var(--stlo-compare-rule); cursor:pointer;
        }
        .stlo-settings .stlo-comparison-choice:has(input:checked) { background:var(--stlo-compare-tint); }
        .stlo-settings .stlo-comparison-choice-body { min-width:0; text-align:start; }
        .stlo-settings .stlo-comparison-current { margin-inline-start:6px; opacity:.8; }
        .stlo-settings .stlo-comparison-mode-help { display:block; margin-block-start:2px; }
        .stlo-settings .stlo-comparison :is(.stlo-comparison-choice,.stlo-comparison-differences) input {
            box-sizing:border-box; width:17px; height:17px; flex:none; margin:2px 0 0; accent-color:var(--SmartThemeQuoteColor,currentColor);
        }
        .stlo-settings .stlo-comparison-differences { display:flex; align-items:center; gap:7px; margin:0; cursor:pointer; justify-self:start; }
        .stlo-settings .stlo-comparison-status:empty, .stlo-settings .stlo-comparison-results:empty { display:none; }
        .stlo-settings .stlo-comparison-messages { padding-inline-start:1.4em; margin:6px 0 0; }
        .stlo-settings .stlo-comparison-messages li + li { margin-block-start:8px; }
        .stlo-settings .stlo-comparison-summaries { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr)); align-items:start; gap:8px; padding:8px; }
        .stlo-settings .stlo-comparison-summary { display:grid; gap:5px; align-content:start; padding:8px; border:1px solid var(--SmartThemeBorderColor,currentColor); border-radius:6px; }
        .stlo-settings .stlo-comparison-table { width:100%; table-layout:fixed; border-collapse:collapse; font-size:.85em; }
        .stlo-settings .stlo-comparison-table :is(th,td) { padding:8px 4px; border-bottom:1px solid var(--stlo-compare-rule); text-align:center; vertical-align:middle; }
        .stlo-settings .stlo-comparison-table th:first-child { width:36%; text-align:start; }
        .stlo-settings .stlo-comparison-table .stlo-report-section { border:0; }
        .stlo-settings .stlo-comparison-table .stlo-report-section > summary { padding:0; }
        .stlo-settings .stlo-comparison-table summary { align-items:flex-start; }
        .stlo-settings .stlo-comparison-table summary::before { margin-block-start:.45em; }
        .stlo-settings .stlo-comparison-entry-label { min-width:0; }
        .stlo-settings .stlo-comparison-entry-label small { display:block; opacity:.85; font-weight:normal; }
        .stlo-settings .stlo-comparison-table .stlo-memory-text { font-weight:normal; }
        .stlo-settings .stlo-comparison-selected { color:var(--SmartThemeQuoteColor,currentColor); font-size:1.4em; line-height:1; }
        .stlo-settings .stlo-comparison-mode { display:none; }
        @media (max-width:480px) {
            .stlo-settings .stlo-comparison-table thead { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
            .stlo-settings .stlo-comparison-table :is(table,tbody,tr,th,td) { display:block; width:auto; box-sizing:border-box; }
            .stlo-settings .stlo-comparison-table th:first-child { width:auto; }
            .stlo-settings .stlo-comparison-table tr { padding-block:4px; border-bottom:1px solid var(--stlo-compare-rule); }
            .stlo-settings .stlo-comparison-table :is(th,td) { border:0; padding:4px 0; }
            .stlo-settings .stlo-comparison-table td { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:6px; padding-inline-start:8px; text-align:start; }
            .stlo-settings .stlo-comparison-table td span { justify-self:end; text-align:end; }
            .stlo-settings .stlo-comparison-mode { display:block; }
        }
        .stlo-dialog-heading { display:flex; align-items:center; gap:8px; min-width:0; text-align:start; }
        .stlo-dialog-heading > i { flex:none; opacity:.8; }
        .stlo-dialog-heading > span { min-width:0; overflow-wrap:anywhere; }
        .stlo-confirm-panel { display:grid; gap:10px; min-width:0; text-align:start; line-height:1.45; }
        .stlo-confirm-panel :is(h3,p) { margin:0; }
        .stlo-confirm-reason { border-inline-start:2px solid var(--SmartThemeQuoteColor,currentColor); padding-inline-start:9px; }
        .stlo-modal-ui .stlo-choice-select {
            line-height:1.4; min-height:2em; padding:4px 7px; font-variant-numeric:tabular-nums;
            --stlo-choice-ink:var(--SmartThemeBodyColor,currentColor);
            color:var(--stlo-choice-ink) !important;
        }
        .stlo-modal-ui .stlo-choice-select option { color:var(--SmartThemeBodyColor); background:var(--SmartThemeBlurTintColor); }
        .stlo-modal-ui .stlo-priority-select:has(option[value="5"]:checked),
        .stlo-modal-ui .stlo-priority-select option[value="5"] { --stlo-choice-ink:color-mix(in srgb,var(--SmartThemeBodyColor) 56%,#dc6863); color:var(--stlo-choice-ink); }
        .stlo-modal-ui .stlo-priority-select:has(option[value="4"]:checked),
        .stlo-modal-ui .stlo-priority-select option[value="4"] { --stlo-choice-ink:color-mix(in srgb,var(--SmartThemeBodyColor) 56%,#d29a49); color:var(--stlo-choice-ink); }
        .stlo-modal-ui .stlo-priority-select:has(option:is([value="1"],[value="2"]):checked),
        .stlo-modal-ui .stlo-priority-select option:is([value="1"],[value="2"]) { --stlo-choice-ink:color-mix(in srgb,var(--SmartThemeBodyColor) 56%,#6290cf); color:var(--stlo-choice-ink); }
        .stlo-modal-ui .stlo-budget-mode-select:has(option:not([value="default"]):checked),
        .stlo-modal-ui .stlo-budget-mode-select option:not([value="default"]) { --stlo-choice-ink:color-mix(in srgb,var(--SmartThemeBodyColor) 65%,#6290cf); color:var(--stlo-choice-ink); }
        .stlo-modal-ui .stlo-preset-select:has(option[value="strict"]:checked),
        .stlo-modal-ui .stlo-preset-select option[value="strict"] { --stlo-choice-ink:color-mix(in srgb,var(--SmartThemeBodyColor) 65%,#6290cf); color:var(--stlo-choice-ink); }
        .stlo-modal-ui .stlo-preset-select:has(option[value="generous"]:checked),
        .stlo-modal-ui .stlo-preset-select option[value="generous"] { --stlo-choice-ink:color-mix(in srgb,var(--SmartThemeBodyColor) 65%,#a67bca); color:var(--stlo-choice-ink); }
        .stlo-jev-expanded h3 { overflow-wrap:anywhere; text-align:start; }
        .stlo-jev-report {
            width:100%; min-width:0; display:flex; flex-direction:column; gap:11px; text-align:start; box-sizing:border-box;
            --stlo-report-rule:color-mix(in srgb,var(--SmartThemeBodyColor) 21%,transparent);
            --stlo-report-tint:color-mix(in srgb,var(--SmartThemeBodyColor) 5%,transparent);
        }
        .stlo-jev-report *, .stlo-jev-report *::before { box-sizing:border-box; }
        .stlo-jev-report h3 { margin:0; font-size:1.15em; line-height:1.35; text-align:start; }
        .stlo-jev-report h4 { margin:0; font-size:.98em; line-height:1.4; text-align:start; }
        .stlo-jev-report .stlo-report-toolbar > h3 { font-size:.86em; font-weight:550; opacity:.72; }
        .stlo-report-tools { display:flex; align-items:center; gap:6px; min-width:0; }
        .stlo-report-timestamp { font-size:.82em; opacity:.72; white-space:nowrap; }
        .stlo-settings .stlo-report-toolbar .stlo-report-refresh.menu_button {
            display:inline-grid; width:34px !important; min-height:34px; place-items:center; padding:0; border:0; background:transparent; opacity:.75;
        }
        .stlo-report-overview { display:grid; gap:7px; min-width:0; }
        .stlo-report-status { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:5px 10px; }
        .stlo-report-time { font-size:.86em; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
        .stlo-report-done { color:var(--stlo-settings-accent,inherit); }
        .stlo-report-hero { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 7px; min-width:0; }
        .stlo-report-hero > strong { font-size:1.85em; font-weight:700; line-height:1.1; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
        .stlo-report-hero > span { font-size:.9em; font-weight:600; }
        .stlo-report-hero > small { flex:0 1 auto; }
        .stlo-report-funnel,.stlo-report-rp-grid,.stlo-report-search-grid { display:grid; gap:6px; min-width:0; }
        .stlo-report-funnel { grid-template-columns:repeat(4,minmax(0,1fr)); gap:0; margin-block-start:3px; padding:9px 3px; border:1px solid var(--stlo-report-rule); border-radius:6px; background:var(--stlo-report-tint); }
        .stlo-report-rp-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .stlo-report-search-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px 12px; }
        .stlo-report-stat { display:grid; align-content:start; gap:3px; min-width:0; text-align:start; }
        .stlo-report-stat small { font-size:.79em; line-height:1.35; opacity:.78; overflow-wrap:anywhere; }
        .stlo-report-stat strong { font-size:1.22em; font-variant-numeric:tabular-nums; line-height:1.3; overflow-wrap:anywhere; }
        .stlo-report-funnel .stlo-report-stat,.stlo-report-rp-grid .stlo-report-stat { text-align:center; }
        .stlo-report-funnel .stlo-report-stat { padding-inline:3px; }
        .stlo-jev-report :is(.stlo-report-funnel,.stlo-report-rp-grid) .stlo-report-stat > strong { grid-row:1; font-size:1.38em; }
        .stlo-report-funnel .stlo-report-stat { border-inline-end:1px solid var(--stlo-report-rule); }
        .stlo-report-funnel .stlo-report-stat:last-child { border:0; }
        .stlo-report-primary { display:grid; gap:7px; min-width:0; padding-block-start:11px; border-top:1px solid var(--stlo-report-rule); }
        .stlo-report-heading { display:flex; align-items:center; gap:7px; min-width:0; }
        .stlo-report-heading i { flex:none; width:16px; text-align:center; opacity:.78; }
        .stlo-report-budget-number > strong { font-size:1.5em; }
        .stlo-report-budget-summary { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:5px 10px; }
        .stlo-report-budget-bar {
            --stlo-bar-accent:var(--stlo-settings-accent,var(--SmartThemeQuoteColor,currentColor));
            --stlo-bar-other:color-mix(in srgb,currentColor 48%,var(--SmartThemeBlurTintColor,transparent));
            --stlo-bar-fill:var(--stlo-bar-accent);
            appearance:none; display:block; width:100%; height:8px; border:0; border-radius:5px; overflow:hidden; background:var(--stlo-report-rule);
        }
        .stlo-report-budget-split { --stlo-bar-fill:linear-gradient(to right,var(--stlo-bar-other) 0 var(--stlo-other-share),var(--stlo-bar-accent) var(--stlo-other-share) 100%); }
        .stlo-report-budget-bar::-webkit-progress-bar { background:transparent; }
        .stlo-report-budget-bar::-webkit-progress-value { background:var(--stlo-bar-fill); }
        .stlo-report-budget-bar::-moz-progress-bar { background:var(--stlo-bar-fill); }
        .stlo-report-note { display:block; opacity:.77; font-size:.79em; line-height:1.45; overflow-wrap:anywhere; }
        .stlo-report-section { border:1px solid var(--stlo-report-rule); border-radius:8px; margin:0; min-width:0; width:100%; }
        .stlo-report-section > summary { display:flex; align-items:center; gap:8px; min-width:0; list-style:none; cursor:pointer; font-weight:600; padding:9px 10px; line-height:1.4; overflow-wrap:anywhere; }
        .stlo-report-section > summary::-webkit-details-marker { display:none; }
        .stlo-report-section > summary::before { content:""; flex:none; border-inline-start:6px solid currentColor; border-block:4px solid transparent; opacity:.75; }
        .stlo-report-section[open] > summary::before { transform:rotate(90deg); }
        .stlo-report-section > summary:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-report-section-body { display:grid; gap:3px; padding:3px 10px 10px; min-width:0; }
        .stlo-report-section[open] > .stlo-report-section-body { border-top:1px solid var(--stlo-report-rule); }
        .stlo-report-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,42%); align-items:baseline; gap:8px; padding-block:4px; font-size:.88em; line-height:1.4; min-width:0; }
        .stlo-report-row > span:first-child { min-width:0; overflow-wrap:anywhere; }
        .stlo-report-value { min-width:0; text-align:end; overflow-wrap:anywhere; font-variant-numeric:tabular-nums; font-weight:600; }
        .stlo-report-book-card { display:grid; gap:2px; min-width:0; padding:8px 0; border-bottom:1px solid var(--stlo-report-rule); }
        .stlo-report-book-card:last-child { border-bottom:0; }
        .stlo-report-book-card > strong { overflow-wrap:anywhere; line-height:1.4; margin-bottom:3px; }
        .stlo-report-book-card > .stlo-report-section { border:0; background:var(--stlo-report-tint); }
        .stlo-report-book-card > .stlo-report-section > summary { font-size:.83em; font-weight:500; padding:5px 7px; }
        .stlo-jev-report > .stlo-report-section,
        .stlo-jev-report .stlo-activated-list > .stlo-report-section { border:0; border-radius:0; border-block-end:1px solid var(--stlo-report-rule); }
        .stlo-jev-report :is(.stlo-report-section,.stlo-activated-list > .stlo-report-section) > summary { min-height:40px; padding-inline:0; }
        .stlo-jev-report > .stlo-report-section > .stlo-report-section-body,
        .stlo-jev-report .stlo-activated-list > .stlo-report-section > .stlo-report-section-body { border:0; padding-inline:12px 0; }
        .stlo-settings .stlo-jev-report .stlo-open-comparison.menu_button { width:100% !important; min-height:44px; margin-block:2px 5px !important; }
        .stlo-report-error { overflow-wrap:anywhere; }
        @media (max-width:360px) {
            .stlo-report-funnel .stlo-report-stat small { font-size:.72em; }
            .stlo-report-row { gap:6px; }
        }
        .stlo-modal-ui { display: flex; flex-direction: column; align-items: stretch; gap: 7px; width: 100%; min-width: 0; box-sizing: border-box; text-align: left; }
        .stlo-modal-ui .stlo-section { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; width: 100%; min-width: 0; margin: 0; padding: 0 0 10px; border-bottom: 1px solid var(--SmartThemeBorderColor); text-align: left; box-sizing: border-box; }
        .stlo-modal-ui .stlo-section:last-child { padding-bottom: 0; border-bottom: none; }
        .stlo-modal-ui .stlo-section[hidden] { display: none; }
        .stlo-modal-ui h3, .stlo-modal-ui h4, .stlo-modal-ui h5 { margin: 0; line-height: 1.35; text-align: left; }
        .stlo-modal-ui h3 { margin-bottom: 3px; }
        .stlo-modal-ui small { display: block; margin: 0; line-height: 1.4; text-align: left; opacity: .85; }
        .stlo-modal-ui .stlo-section > select { width: min(100%, 320px) !important; max-width: 100%; min-width: 0; box-sizing: border-box; margin: 2px 0 0 !important; }
        .stlo-modal-ui .stlo-section > input[type="number"] { width: min(100%, 220px) !important; max-width: 100%; min-width: 0; box-sizing: border-box; margin: 2px 0 0 !important; }
        .stlo-modal-ui .stlo-field-heading, .stlo-modal-ui .stlo-option-line { display: flex; align-items: center; justify-content: flex-start; gap: 7px; width: 100%; min-width: 0; }
        .stlo-modal-ui .stlo-option-line { gap: 6px; }
        .stlo-modal-ui .stlo-toggle-block { display: flex; flex-direction: column; align-items: flex-start; gap: 0; width: 100%; margin: 2px 0 0; }
        .stlo-modal-ui .stlo-checkrow { display: inline-flex; align-items: center; justify-content: flex-start; gap: 7px; width: auto; max-width: 100%; min-width: 0; margin: 0; line-height: 1.35; text-align: left; }
        .stlo-modal-ui .stlo-checkrow input[type="checkbox"] { width: 16px !important; height: 16px !important; min-width: 16px !important; max-width: 16px !important; min-height: 16px !important; max-height: 16px !important; flex: 0 0 16px; aspect-ratio: 1; border-radius: 3px !important; box-sizing: border-box; margin: 0 !important; padding: 0 !important; }
        .stlo-modal-ui .checkbox_label > .checkmark { display: none; }
        .stlo-modal-ui .stlo-info { position: relative; display: inline-flex; align-items: center; flex: 0 0 auto; margin: 0; padding: 0; }
        .stlo-modal-ui .stlo-info > summary { display: inline-flex; align-items: center; justify-content: flex-start; width: 22px; height: 22px; box-sizing: border-box; border: 0; border-radius: 50%; font-size: 0; line-height: 1; opacity: .8; list-style: none; cursor: pointer; user-select: none; }
        .stlo-modal-ui .stlo-info > summary::before { content: "i"; display: inline-flex; align-items: center; justify-content: center; width: 12px; height: 12px; border: 1px solid currentColor; border-radius: 50%; box-sizing: border-box; font-size: 9px; font-style: normal; font-weight: 700; line-height: 1; }
        .stlo-modal-ui .stlo-info > summary::-webkit-details-marker { display: none; }
        .stlo-modal-ui .stlo-info > summary::marker { content: ""; }
        .stlo-modal-ui .stlo-info > summary:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
        .stlo-modal-ui .stlo-info[open] > summary { opacity: 1; }
        .stlo-modal-ui .stlo-info-body { display: none; }
        .stlo-info-popup { position: fixed; z-index: 2147483000; width: min(270px, calc(100vw - 24px)); max-width: calc(100vw - 24px); max-height: calc(100dvh - 24px); overflow-y: auto; box-sizing: border-box; padding: 9px 11px; border: 1px solid var(--SmartThemeBorderColor); border-radius: 7px; background: var(--SmartThemeBlurTintColor, #f8f3e9); color: var(--SmartThemeBodyColor, #333); box-shadow: 0 3px 12px rgba(0,0,0,.18); text-align: left; }
        .stlo-info-popup[hidden] { display: none !important; }
        .stlo-info-popup small { display: block; margin: 0; font-size: 14px; line-height: 1.5; color: inherit; }
        .stlo-info-popup small + small { margin-top: 6px; }
        .stlo-modal-ui .stlo-jev-advanced { width: 100%; box-sizing: border-box; margin: 2px 0; }
        .stlo-modal-ui .stlo-jev-advanced > summary { cursor: pointer; font-weight: 600; padding: 4px 0; }
        .stlo-modal-ui .stlo-jev-advanced-body { display: flex; flex-direction: column; gap: 7px; padding: 7px 0 0 6px; width:100%; box-sizing:border-box; min-width:0; }
        .stlo-modal-ui .stlo-scope-name { font-weight: 600; overflow-wrap: anywhere; }
        .stlo-jev-settings .stlo-character-line { display:grid; gap:3px; }
        .stlo-jev-settings .stlo-character-line > strong { font-size:1.15em; }
        .stlo-modal-ui .stlo-legacy-book { width: 100%; margin: 2px 0 0; }
        .stlo-modal-ui .stlo-legacy-book[hidden] { display: none !important; }
        .stlo-jev-settings { gap:0; }
        .stlo-jev-settings > .stlo-section { gap:6px; padding:0; border:0; }
        .stlo-jev-settings .stlo-jev-shared { margin-block-start:12px; padding-block-start:10px; border-block-start:1px solid var(--stlo-settings-rule); }
        .stlo-jev-settings .stlo-jev-help-line { display:flex; align-items:center; gap:5px; width:100%; min-width:0; }
        .stlo-jev-settings .stlo-jev-inline-note { display:inline; font-weight:400; }
        .stlo-jev-settings .stlo-jev-inline-note::before { content:" · "; }
        .stlo-jev-settings .stlo-jev-switch-row { display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; min-width:0; }
        .stlo-jev-settings .stlo-jev-switch-row > div { min-width:0; }
        .stlo-jev-settings .stlo-jev-switch-row > div small { margin-block-start:3px; }
        .stlo-jev-settings .stlo-jev-switch {
            position:relative; flex:0 0 44px; min-width:44px; min-height:44px; display:grid; place-items:center;
            margin:0; cursor:pointer;
        }
        .stlo-jev-settings .stlo-jev-switch input {
            position:absolute; inset:0; width:100% !important; height:100% !important; max-width:none !important;
            margin:0 !important; opacity:0; cursor:pointer;
        }
        .stlo-jev-settings .stlo-jev-switch > span {
            position:relative; width:38px; height:23px; box-sizing:border-box; border-radius:999px;
            background:color-mix(in srgb,currentColor 16%,transparent); border:1px solid var(--stlo-settings-rule);
            pointer-events:none;
        }
        .stlo-jev-settings .stlo-jev-switch > span::after {
            content:""; position:absolute; inset-block-start:2px; inset-inline-start:2px; width:17px; height:17px;
            border-radius:50%; background:currentColor;
        }
        .stlo-jev-settings .stlo-jev-switch input:checked + span {
            border-color:var(--stlo-settings-accent); background:color-mix(in srgb,var(--stlo-settings-accent) 42%,transparent);
        }
        .stlo-jev-settings .stlo-jev-switch input:checked + span::after { inset-inline-start:auto; inset-inline-end:2px; }
        .stlo-jev-settings .stlo-jev-switch input:focus-visible + span { outline:2px solid var(--stlo-settings-accent); outline-offset:2px; }
        .stlo-jev-settings .stlo-jev-advanced-section { padding-block-start:7px; }
        .stlo-jev-settings .stlo-jev-advanced { margin:0; }
        .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure) { width:100%; min-width:0; border-block-end:1px solid var(--stlo-settings-rule); }
        .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure) > summary { min-height:38px; padding:9px 0; box-sizing:border-box; cursor:pointer; font-weight:650; }
        .stlo-jev-settings .stlo-jev-advanced-body { gap:8px; padding:6px 0 11px; }
        .stlo-jev-settings .stlo-jev-reading-limits { display:grid; gap:6px; width:100%; margin-block-start:4px; padding-block-start:9px; border-block-start:1px solid var(--stlo-settings-rule); }
        .stlo-jev-settings .stlo-jev-fields { display:grid; gap:8px 10px; align-items:stretch; width:100%; min-width:0; }
        .stlo-jev-settings .stlo-jev-paired-fields { grid-template-columns:repeat(2,minmax(0,1fr)); }
        .stlo-jev-settings .stlo-jev-field { display:flex; flex-direction:column; justify-content:space-between; align-items:stretch; gap:4px; min-width:0; }
        .stlo-jev-settings .stlo-jev-field[hidden] { display:none; }
        .stlo-jev-settings .stlo-jev-field .stlo-field-heading { gap:4px; }
        .stlo-jev-settings label { min-width:0; overflow-wrap:anywhere; text-align:left; }
        .stlo-jev-settings .stlo-jev-mode-options { display:grid; gap:6px; box-sizing:border-box; min-width:0; width:100%; padding:0; margin:7px 0 0; border:0; }
        .stlo-jev-settings .stlo-jev-mode-options legend { padding:0 0 4px; font-weight:600; }
        .stlo-jev-settings .stlo-jev-radio { display:flex; align-items:flex-start; gap:8px; box-sizing:border-box; min-height:44px; width:100%; padding:9px; margin:0; border:1px solid var(--stlo-settings-rule); border-radius:6px; cursor:pointer; font-weight:normal; }
        .stlo-jev-settings .stlo-jev-radio:has(input:checked) { border-color:var(--stlo-settings-accent); background:color-mix(in srgb,var(--stlo-settings-accent) 10%,transparent); }
        .stlo-jev-settings .stlo-jev-radio > span, .stlo-jev-settings #stlo-jev-draft-status { min-width:0; overflow-wrap:anywhere; }
        .stlo-jev-settings .stlo-jev-radio input { flex:none; margin-top:.22em; accent-color:var(--stlo-settings-accent); }
        .stlo-jev-settings :is(.stlo-jev-radio:focus-within, #stlo-jev-save:focus-visible) { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-jev-settings #stlo-jev-adaptive-field { width:100%; padding:4px 9px; box-sizing:border-box; }
        .stlo-jev-settings #stlo-jev-adaptive-help { white-space:pre-line; }
        .stlo-jev-settings .stlo-jev-save-row { display:grid; grid-template-columns:minmax(0,1fr); margin-block-start:11px; }
        .stlo-jev-settings .stlo-jev-save-row > #stlo-jev-save { width:100% !important; min-width:0 !important; min-height:44px; white-space:normal !important; }
        .stlo-jev-settings #stlo-jev-draft-status:empty { display:none; }
        .stlo-jev-settings .stlo-jev-field > :is(select,input[type="number"]) { width:100% !important; min-width:0; max-width:100%; min-height:36px; box-sizing:border-box; margin:0 !important; }
        @media (pointer:coarse) {
            .stlo-jev-settings .stlo-jev-field > :is(select,input[type="number"]),
            .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure) > summary { min-height:44px; align-content:center; }
            .stlo-jev-settings .stlo-jev-prompt-library .stlo-jev-prompt-icon.menu_button { width:40px !important; min-width:40px !important; min-height:40px; }
        }
        .stlo-modal-ui .stlo-jev-prompt-library { display:grid; gap:5px; width:100%; min-width:0; text-align:start; margin-block:7px; }
        .stlo-modal-ui .stlo-jev-prompt-library :is(.stlo-jev-prompt-heading,.stlo-jev-prompt-selection,.stlo-jev-prompt-tools) { display:flex; align-items:center; gap:4px; min-width:0; }
        .stlo-modal-ui .stlo-jev-prompt-heading { justify-content:space-between; flex-wrap:wrap; }
        .stlo-modal-ui .stlo-jev-prompt-heading .stlo-field-heading { flex:1 1 auto; width:auto; min-width:0; }
        .stlo-modal-ui .stlo-jev-prompt-tools { flex:0 0 auto; }
        .stlo-modal-ui .stlo-jev-prompt-selection select { flex:1 1 0; min-width:0; width:auto !important; margin:0 !important; }
        .stlo-modal-ui .stlo-jev-prompt-library .stlo-jev-prompt-icon.menu_button { display:inline-flex; flex:0 0 max(24px,1.75em); align-items:center; justify-content:center; width:max(24px,1.75em) !important; min-width:24px !important; max-width:none !important; min-height:24px; height:max(24px,1.75em); padding:2px; font-size:.9em; margin:0 !important; box-sizing:border-box; white-space:nowrap; }
        .stlo-modal-ui .stlo-jev-prompt-icon i { pointer-events:none; }
        .stlo-modal-ui .stlo-jev-prompt-library textarea.text_pole, .stlo-jev-expanded textarea.text_pole { margin:0; width:100%; box-sizing:border-box; line-height:1.4; resize:vertical; }
        .stlo-modal-ui .stlo-jev-prompt-library textarea[readonly] { opacity:.86; }
        .stlo-jev-expanded h3 { margin:0 0 7px; }
        .stlo-jev-expanded textarea.text_pole { min-height:7em; max-height:min(52dvh,30rem); }
        .stlo-modal-ui .stlo-jev-prompt-library :is(.stlo-jev-prompt-status:empty,input[type="file"]) { display:none !important; }
        .stlo-modal-ui .stlo-jev-actions { display:flex; flex-wrap:wrap; align-items:center; gap:6px; width:100%; min-width:0; }
        .stlo-modal-ui .stlo-jev-actions > .menu_button { display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto; width:auto !important; min-width:max-content !important; max-width:100%; margin:0 !important; padding:4px 8px; white-space:nowrap !important; word-break:keep-all; overflow-wrap:normal; }
        #stlo-jev-topbar[data-status="running"], #stlo-jev-topbar[data-status="preparing"] { opacity: .65; }
        #stlo-jev-topbar[data-status="retry"], #stlo-jev-topbar[data-status="cancelled"] { color: var(--SmartThemeQuoteColor, inherit); }
        .stlo-modal-ui .stlo-order-controls { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; margin: 3px 0 0; padding: 7px 0 0 12px; width: 100%; box-sizing: border-box; }
        .stlo-modal-ui .stlo-order-controls[hidden] { display: none !important; }
        .stlo-modal-ui .stlo-inline-number { display: flex; align-items: center; justify-content: flex-start; flex-wrap: wrap; gap: 7px; }
        .stlo-modal-ui .stlo-inline-number input[type="number"] { width: 110px !important; max-width: 100%; }
        .stlo-modal-ui .stlo-advanced-drawer { width:100%; margin:3px 0 0; box-sizing:border-box; }
        .stlo-modal-ui .stlo-advanced-drawer > summary { cursor:pointer; font-weight:600; padding:4px 0; }
        .stlo-modal-ui .stlo-advanced-drawer > .stlo-group-body { padding-top:6px; width:100%; box-sizing:border-box; }
        .stlo-modal-ui .stlo-group-cards { display:flex; flex-direction:column; gap:8px; margin-top:8px; width:100%; min-width:0; }
        .stlo-modal-ui .stlo-group-cards:empty { margin-top:0; }
        .stlo-modal-ui .stlo-group-card { display:flex; flex-direction:column; gap:6px; border:1px solid var(--SmartThemeBorderColor); border-radius:7px; padding:9px; width:100%; min-width:0; box-sizing:border-box; }
        .stlo-modal-ui .stlo-group-card-head { display:flex; align-items:center; justify-content:space-between; gap:6px; }
        .stlo-modal-ui .stlo-group-card select { min-width:0; max-width:100%; margin:0 !important; box-sizing:border-box; }
        .stlo-modal-ui .stlo-group-card > select { width:100% !important; }
        .stlo-modal-ui .stlo-group-card .stlo-group-priority { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,156px); gap:6px; align-items:center; }
        .stlo-modal-ui .stlo-group-card .stlo-group-priority select { width:100% !important; }
        .stlo-modal-ui .stlo-group-card .stlo-group-adjust-row { display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
        .stlo-modal-ui .stlo-group-card .stlo-group-adjust-row .stlo-option-line { width:auto; flex:1 1 auto; }
        .stlo-modal-ui .stlo-group-card input.stlo-group-adjustment { width:86px !important; max-width:100%; min-width:0; margin:0 !important; box-sizing:border-box; }
        .stlo-modal-ui .stlo-group-card input.stlo-group-adjustment[hidden] { display:none !important; }
        .stlo-modal-ui .stlo-group-card .stlo-group-remove.menu_button { display:inline-flex; flex:0 0 25px; width:25px !important; min-width:25px; height:25px; align-items:center; justify-content:center; margin:0 !important; }
        .stlo-modal-ui .stlo-group-add.menu_button { display:inline-flex; align-items:center; justify-content:center; gap:6px; width:auto !important; min-width:max-content; max-width:100%; margin:8px 0 0 !important; padding:4px 10px; white-space:nowrap; word-break:keep-all; }
        .stlo-modal-ui .stlo-advanced-drawer .stlo-group-body > .stlo-toggle-block { margin-top:5px; }
        .stlo-book-manager { gap:8px; }
        .stlo-book-manager[hidden], .stlo-book-manager [hidden] { display:none !important; }
        .stlo-book-manager .stlo-manager-top { gap:6px; padding-bottom:9px; }
        .stlo-book-manager .stlo-manager-top h4 { min-width:0; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-manager-total-row { width:100%; display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:4px 12px; }
        .stlo-book-manager .stlo-manager-total-row .stlo-field-heading { flex:1 1 auto; width:auto; }
        .stlo-book-manager .stlo-manager-total { margin-inline-start:auto; white-space:nowrap; font-size:1.62em; font-variant-numeric:tabular-nums; line-height:1.18; }
        .stlo-book-manager .stlo-book-row {
            display:grid;
            grid-template-columns:minmax(60px,1fr) 66px minmax(130px,1.8fr) 32px;
            gap:6px 8px; align-items:start; min-width:0;
        }
        .stlo-book-manager .stlo-book-list-heading {
            font-size:.86em; font-weight:600; padding:2px 0;
            border-bottom:1px solid var(--SmartThemeBorderColor);
        }
        .stlo-book-manager .stlo-book-list-heading span { overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-list-heading span:last-child { text-align:center; }
        .stlo-book-manager .stlo-book-cards { display:grid; min-width:0; }
        .stlo-book-manager .stlo-book-cards:empty { display:none; }
        .stlo-book-manager .stlo-book-card { min-width:0; padding:7px 0; border-bottom:1px solid var(--SmartThemeBorderColor); }
        .stlo-book-manager .stlo-book-heading { display:grid; min-width:0; align-self:center; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-title { line-height:1.35; }
        .stlo-book-manager :is(.stlo-book-state,.stlo-budget-preview):empty { display:none; }
        .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button {
            grid-column:4; grid-row:1; justify-self:center; display:inline-grid; place-items:center;
            width:32px !important; min-width:32px; min-height:40px; padding:0; margin:0 !important;
            background:transparent; border:0; box-shadow:none; color:inherit; opacity:.68;
        }
        .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button:is(:hover,:focus-visible) { opacity:1; }
        .stlo-book-manager .stlo-book-row :is(input,select) {
            width:100% !important; min-width:0; min-height:38px; margin:0 !important; box-sizing:border-box;
        }
        .stlo-book-manager :is(.stlo-book-priority,.stlo-book-limit) { display:grid; min-width:0; gap:3px; margin:0; }
        .stlo-book-manager .stlo-row-label { display:none; }
        .stlo-book-manager .stlo-budget-unit { display:flex; min-width:0; }
        .stlo-book-manager .stlo-budget-unit input { flex:0 1 37%; min-width:min(55px,40%); border-start-end-radius:0; border-end-end-radius:0; }
        .stlo-book-manager .stlo-budget-unit select { flex:1 1 60%; text-overflow:ellipsis; }
        .stlo-book-manager .stlo-budget-unit input:not([hidden]) + select { border-inline-start-width:0; border-start-start-radius:0; border-end-start-radius:0; }
        .stlo-book-manager .stlo-budget-preview { overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-advanced { width:100%; }
        .stlo-book-manager .stlo-book-advanced > summary { cursor:pointer; width:fit-content; max-width:100%; padding:8px 0 3px; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-advanced-body { display:flex; flex-direction:column; gap:7px; padding-block:6px; min-width:0; }
        .stlo-book-manager .stlo-book-vector { display:flex; flex-direction:column; gap:4px; width:100%; min-width:0; margin-top:4px; }
        .stlo-book-manager .stlo-book-vector input { width:min(100%,156px) !important; margin:0 !important; }
        .stlo-book-manager .stlo-manager-actions { display:grid; gap:10px; width:100%; margin-block-start:6px; }
        .stlo-book-manager .stlo-manager-add-row { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:8px; align-items:center; min-width:0; }
        .stlo-book-manager .stlo-manager-add-select { width:100%; min-width:0; min-height:42px; margin:0 !important; }
        .stlo-book-manager .stlo-manager-actions .stlo-manager-save.menu_button { width:100% !important; min-height:44px; }
        .stlo-book-manager .stlo-manager-actions .menu_button {
            display:inline-flex; align-items:center; justify-content:center; gap:6px;
            width:auto !important; min-width:0; max-width:100%; min-height:42px; padding:6px 10px; margin:0 !important;
            white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-book-manager :is(summary,button,input,select):focus-visible { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-book-manager .stlo-manager-status:empty { display:none; }
        @media (max-width: 540px) {
            .stlo-book-manager .stlo-book-list-heading { display:none; }
            .stlo-book-manager .stlo-book-row { grid-template-columns:69px minmax(0,1fr) 36px; row-gap:4px; }
            .stlo-book-manager .stlo-book-heading { grid-column:1 / 3; }
            .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button { grid-column:3; width:36px !important; min-width:36px; min-height:44px; }
            .stlo-book-manager :is(.stlo-book-priority,.stlo-book-limit) { display:contents; }
            .stlo-book-manager .stlo-book-priority > .stlo-row-label { grid-column:1; grid-row:2; }
            .stlo-book-manager .stlo-book-priority > input { grid-column:1; grid-row:3; }
            .stlo-book-manager .stlo-book-limit > .stlo-row-label { grid-column:2 / -1; grid-row:2; }
            .stlo-book-manager .stlo-book-limit > .stlo-budget-unit { grid-column:2 / -1; grid-row:3; }
            .stlo-book-manager .stlo-book-limit > .stlo-budget-preview { grid-column:2 / -1; grid-row:4; }
            .stlo-book-manager .stlo-row-label { display:block; font-size:.86em; overflow-wrap:anywhere; }
            .stlo-book-manager .stlo-book-row :is(input,select) { min-height:42px; font-size:max(16px,1em); }
            .stlo-book-manager .stlo-book-advanced > summary { min-height:42px; box-sizing:border-box; padding-block:12px; }
        }
        @media (max-width: 480px) {
            .stlo-modal-ui { gap: 6px; }
            .stlo-modal-ui .stlo-section { gap: 5px; padding-bottom: 8px; }
            .stlo-modal-ui .stlo-jev-prompt-heading .stlo-field-heading { flex:1 1 130px; }
            .stlo-modal-ui .stlo-group-card .stlo-group-priority { grid-template-columns:minmax(0,1fr) minmax(0,132px); }
        }
        @media (max-width:360px) {
            .stlo-modal-ui .stlo-group-card .stlo-group-priority { grid-template-columns:minmax(0,1fr); }
        }
`;
