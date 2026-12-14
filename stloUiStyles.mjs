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
        /* Like Memory Books' Sloth workspace, use the native standard Popup
           width, responsive maximum and padding. The editor remains separate. */
        .popup.stlo-settings-popup {
            --stlo-control-height:max(30px,calc(var(--mainFontSize,15px) * 2.1));
            height:fit-content !important; min-height:0;
        }
        .popup.stlo-settings-popup:focus { outline:none; }
        @media (pointer:coarse) {
            .popup.stlo-settings-popup { --stlo-control-height:max(32px,calc(var(--mainFontSize,15px) * 2.1)); }
        }
        .popup.stlo-settings-popup .popup-body { height:auto; min-height:0; }
        .popup.stlo-settings-popup .popup-content { min-width:0; min-height:0; overflow-wrap:anywhere; }
        .popup.stlo-settings-popup .popup-controls { flex-wrap:wrap; justify-content:center; align-items:center; gap:8px; }
        .popup.stlo-settings-popup .popup-controls .popup-button-ok {
            min-width:64px; min-height:var(--stlo-control-height); padding:3px 12px; margin:0;
            font-family:inherit; font-size:var(--mainFontSize,1rem); line-height:1.32;
            background:transparent; border-color:color-mix(in srgb,currentColor 30%,transparent);
        }
        .stlo-settings {
            --stlo-settings-rule:color-mix(in srgb,var(--SmartThemeBorderColor) 74%,var(--SmartThemeBodyColor) 26%);
            --stlo-settings-accent:var(--SmartThemeQuoteColor,currentColor);
            display:grid; gap:8px; min-width:0; text-align:start; overflow-wrap:anywhere;
            font-size:var(--mainFontSize,1rem); line-height:1.32;
            -webkit-text-size-adjust:100%; text-size-adjust:100%;
        }
        .stlo-settings .stlo-settings-header { display:flex; align-items:center; flex-wrap:wrap; gap:4px 8px; min-width:0; }
        .stlo-settings-header .stlo-header-actions { display:flex; flex:0 1 auto; align-items:center; justify-content:flex-end; gap:4px; min-width:0; max-width:100%; margin-inline-start:auto; }
        .stlo-settings-header .stlo-header-actions > * { flex-shrink:0; }
        .stlo-settings-header .stlo-header-actions > .stlo-recommend-row { flex:0 1 auto; min-width:0; }
        .stlo-settings .stlo-title-group { display:flex; align-items:center; flex:1 1 auto; min-width:min(100%,10em); gap:3px; }
        .stlo-settings .stlo-settings-title { flex:0 1 auto; min-width:0; margin:0; font-size:1.08em; line-height:1.25; text-align:start; word-break:keep-all; overflow-wrap:anywhere; }
        .stlo-settings :is(.sloth-debug-icon-button,.stlo-guide-button) {
            display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto;
            width:28px !important; height:28px; min-width:0; min-height:0; box-sizing:border-box;
            margin:0 !important; padding:0 !important; border:0 !important; background:transparent !important;
            box-shadow:none !important; color:inherit; cursor:pointer; opacity:.55;
        }
        .stlo-settings :is(.sloth-debug-icon-button,.stlo-guide-button) > i { font-size:.9em; }
        .stlo-settings :is(.sloth-debug-icon-button,.stlo-guide-button):is(:hover,:focus-visible) { opacity:1; }
        @media (pointer:coarse) { .stlo-settings :is(.sloth-debug-icon-button,.stlo-guide-button) { width:32px !important; height:32px; } }
        .stlo-settings :is(input:not([type="checkbox"]):not([type="radio"]),select,textarea,button) {
            font-family:inherit; font-size:var(--mainFontSize,1rem) !important; line-height:1.32;
        }
        .stlo-settings .stlo-modal-ui :is(h3,h4,h5) { font-size:1em; font-weight:600; }
        .stlo-settings .stlo-modal-ui small { font-size:.9em; line-height:1.35; }
        .stlo-settings .stlo-modal-ui :is(select.text_pole,input.text_pole:not([type="checkbox"]):not([type="radio"]):not([type="file"])) {
            box-sizing:border-box; min-height:var(--stlo-control-height);
            height:var(--stlo-control-height); margin:0 !important; padding-block:3px;
        }
        .stlo-settings .stlo-modal-ui select.text_pole { padding-inline:6px 22px; }
        .stlo-settings .stlo-modal-ui input.text_pole:not([type="checkbox"]):not([type="radio"]) { padding-inline:6px; }
        .stlo-settings .stlo-modal-ui .menu_button { min-height:var(--stlo-control-height); }
        .stlo-settings [hidden] { display:none !important; }
        .stlo-settings .stlo-panel { min-width:0; }
        .stlo-settings .stlo-tabs {
            display:flex; gap:14px; padding-inline:2px; margin:0;
            border-block-end:1px solid var(--stlo-settings-rule);
        }
        .stlo-settings .stlo-tab {
            width:auto; min-width:0; min-height:36px; margin:0 0 -1px; padding:4px 0;
            appearance:none; box-sizing:border-box; border:0; border-block-end:2px solid transparent;
            border-radius:0; background:transparent; color:inherit; font:inherit; line-height:1.25;
            white-space:normal; word-break:keep-all; overflow-wrap:anywhere; opacity:.84; cursor:pointer;
        }
        .stlo-settings .stlo-tab:hover { opacity:1; }
        .stlo-settings .stlo-tab[aria-selected="true"] { border-block-end-color:var(--stlo-settings-accent); font-weight:700; opacity:1; }
        .stlo-settings :is(button,input,select,textarea,summary):focus-visible { outline:2px solid var(--SmartThemeQuoteColor,currentColor); outline-offset:2px; }
        .stlo-settings .stlo-tab:focus-visible { outline:none; text-decoration:underline dotted; text-underline-offset:.24em; }
        .stlo-settings .stlo-primary-action.menu_button {
            min-height:var(--stlo-control-height); padding:3px 8px; margin:0 !important;
            line-height:1.32; font-weight:600; white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-settings .stlo-primary-action.menu_button:disabled { opacity:.65; }
        .stlo-settings .stlo-report-toolbar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px 12px; }
        .stlo-settings .stlo-report-toolbar .menu_button, .stlo-settings .stlo-activated .menu_button {
            width:auto !important; min-width:0; max-width:100%; min-height:32px; margin:0 !important; padding:4px 7px; white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-settings .stlo-activated-list { display:grid; gap:8px; min-width:0; }
        .stlo-settings .stlo-memory-text { margin-block:6px; overflow-wrap:anywhere; white-space:pre-wrap; text-align:start; }
        .stlo-settings .stlo-activated-identity { display:grid; min-width:0; gap:3px; }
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
            width:100%; min-width:0; display:flex; flex-direction:column; gap:10px; text-align:start; box-sizing:border-box;
            --stlo-report-rule:color-mix(in srgb,var(--SmartThemeBodyColor) 18%,transparent);
            --stlo-report-tint:color-mix(in srgb,var(--SmartThemeBodyColor) 7%,transparent);
            --stlo-report-group-tint:color-mix(in srgb,var(--SmartThemeBodyColor) 4%,transparent);
        }
        .stlo-jev-report *, .stlo-jev-report *::before { box-sizing:border-box; }
        .stlo-jev-report h3 { margin:0; font-size:1.06em; line-height:1.35; text-align:start; }
        .stlo-jev-report h4 { margin:0; font-size:.98em; line-height:1.4; text-align:start; }
        .stlo-jev-report .stlo-report-toolbar > h3 { font-size:.86em; font-weight:500; opacity:.82; flex:1 1 150px; }
        .stlo-jev-report .stlo-report-tools { margin-inline-start:auto; }
        .stlo-report-tools { display:flex; align-items:center; gap:6px; min-width:0; }
        .stlo-report-timestamp { font-size:.82em; opacity:.72; white-space:nowrap; }
        .stlo-settings .stlo-report-toolbar .stlo-report-refresh.menu_button {
            display:inline-grid; width:34px !important; min-height:34px; place-items:center; padding:0; border:0; background:transparent; opacity:.75;
        }
        .stlo-report-overview { display:grid; gap:8px; min-width:0; padding:10px; background:var(--stlo-report-tint); border-radius:10px; }
        .stlo-report-summary-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); min-width:0; gap:0; }
        .stlo-report-summary-grid .stlo-report-stat { text-align:center; padding:2px 5px 4px; }
        .stlo-report-summary-grid .stlo-report-stat:not(:last-child) { border-inline-end:1px solid var(--stlo-report-rule); }
        .stlo-report-summary-grid .stlo-report-stat > small { font-size:.82em; opacity:.84; }
        .stlo-report-summary-grid .stlo-report-stat > strong { font-size:1.5em; font-weight:650; line-height:1.2; }
        .stlo-report-overview > .stlo-report-status { border-top:1px solid var(--stlo-report-rule); padding-top:6px; }
        .stlo-report-overview .stlo-report-time { margin-inline-start:auto; text-align:end; }
        .stlo-report-overview .stlo-report-done { color:inherit; opacity:.85; }
        .stlo-report-status { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:5px 10px; }
        .stlo-report-time { font-size:.86em; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
        .stlo-report-done { color:var(--stlo-settings-accent,inherit); }
        .stlo-report-hero { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 7px; min-width:0; }
        .stlo-report-hero > strong { font-size:1.22em; font-weight:700; line-height:1.1; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
        .stlo-report-hero > span { font-size:.9em; font-weight:600; }
        .stlo-report-hero > small { flex:0 1 auto; }
        .stlo-report-funnel,.stlo-report-rp-grid,.stlo-report-search-grid { display:grid; gap:6px; min-width:0; }
        .stlo-report-funnel { grid-template-columns:repeat(4,minmax(0,1fr)); gap:0; margin-block-start:2px; padding:6px 2px; border:1px solid var(--stlo-report-rule); border-radius:6px; background:var(--stlo-report-tint); }
        .stlo-report-rp-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .stlo-report-search-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px 12px; }
        .stlo-report-stat { display:grid; align-content:start; gap:3px; min-width:0; text-align:start; }
        .stlo-report-stat small { font-size:.86em; line-height:1.35; opacity:.78; overflow-wrap:anywhere; }
        .stlo-report-stat strong { font-size:1.1em; font-variant-numeric:tabular-nums; line-height:1.3; overflow-wrap:anywhere; }
        .stlo-report-funnel .stlo-report-stat,.stlo-report-rp-grid .stlo-report-stat { text-align:center; }
        .stlo-report-funnel .stlo-report-stat { padding-inline:3px; }
        .stlo-jev-report :is(.stlo-report-funnel,.stlo-report-rp-grid) .stlo-report-stat > strong { grid-row:1; font-size:1.15em; }
        .stlo-report-funnel .stlo-report-stat { border-inline-end:1px solid var(--stlo-report-rule); }
        .stlo-report-funnel .stlo-report-stat:last-child { border:0; }
        .stlo-report-primary { display:grid; gap:6px; min-width:0; padding:10px; border-radius:10px; background:var(--stlo-report-group-tint); }
        .stlo-report-primary.stlo-activated { padding:0; background:none; gap:8px; }
        .stlo-report-primary.stlo-activated > .stlo-report-heading { flex-wrap:wrap; justify-content:space-between; }
        .stlo-report-primary.stlo-activated > .stlo-report-heading > h4 { font-size:.95em; font-weight:600; }
        .stlo-report-primary.stlo-activated > .stlo-report-heading > small { margin-inline-start:auto; }
        .stlo-activated-group { display:grid; gap:0; min-width:0; padding:8px 10px 4px; border-radius:9px; background:var(--stlo-report-group-tint); border:1px solid var(--stlo-report-rule); }
        .stlo-activated-group-heading { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:2px 8px; padding-bottom:7px; border-bottom:1px solid var(--stlo-report-rule); }
        .stlo-activated-group-heading > h4 { font-weight:600; font-size:.9em; }
        .stlo-activated-group-heading > small { font-size:.8em; margin-inline-start:auto; text-align:end; }
        .stlo-settings .stlo-activated-group .stlo-activated-list { gap:0; }
        .stlo-activated-identity > strong { font-weight:550; line-height:1.35; overflow-wrap:anywhere; }
        .stlo-activated-identity > small { font-size:.8em; }
        .stlo-report-summary-identity { display:grid; gap:2px; min-width:0; }
        .stlo-report-summary-identity > small { font-weight:400; }
        .stlo-report-heading { display:flex; align-items:center; gap:7px; min-width:0; }
        .stlo-report-heading i { flex:none; width:16px; text-align:center; opacity:.78; }
        .stlo-report-budget-number > strong { font-size:1.15em; }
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
        .stlo-report-note { display:block; opacity:.8; font-size:.86em; line-height:1.45; overflow-wrap:anywhere; }
        .stlo-report-section { border:1px solid var(--stlo-report-rule); border-radius:8px; margin:0; min-width:0; width:100%; }
        .stlo-report-section > summary { display:flex; align-items:center; gap:8px; min-width:0; list-style:none; cursor:pointer; font-weight:600; padding:5px 8px; line-height:1.4; overflow-wrap:anywhere; }
        .stlo-report-section > summary::-webkit-details-marker { display:none; }
        .stlo-report-section > summary::before { content:""; flex:none; border-inline-start:6px solid currentColor; border-block:4px solid transparent; opacity:.75; }
        .stlo-report-section[open] > summary::before { transform:rotate(90deg); }
        .stlo-report-section > summary:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-report-section-body { display:grid; gap:3px; padding:3px 10px 10px; min-width:0; }
        .stlo-report-section[open] > .stlo-report-section-body { border-top:1px solid var(--stlo-report-rule); }
        .stlo-report-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,42%); align-items:baseline; gap:6px; padding-block:2px; font-size:.95em; line-height:1.4; min-width:0; }
        .stlo-report-row > span:first-child { min-width:0; overflow-wrap:anywhere; }
        .stlo-report-value { min-width:0; text-align:end; overflow-wrap:anywhere; font-variant-numeric:tabular-nums; font-weight:500; }
        .stlo-report-book-budget-list { display:grid; gap:7px; min-width:0; margin-block-start:5px; }
        .stlo-report-book-budget-card {
            display:grid; gap:5px; min-width:0; padding:9px 10px;
            border-radius:8px; background:var(--stlo-report-tint);
        }
        .stlo-jev-report .stlo-report-book-budget-card > h4 {
            font-size:.95em; font-weight:600; line-height:1.35; overflow-wrap:anywhere;
        }
        .stlo-report-book-budget-card > .stlo-report-note { font-size:.83em; }
        .stlo-report-book-budget-grid { display:grid; grid-template-columns:minmax(0,1.45fr) repeat(2,minmax(0,1fr)); gap:0; min-width:0; margin-block:2px; }
        .stlo-report-book-budget-grid > .stlo-report-stat { text-align:center; gap:2px; padding-inline:4px; }
        .stlo-report-book-budget-grid > .stlo-report-stat:not(:last-child) { border-inline-end:1px solid var(--stlo-report-rule); }
        .stlo-report-book-budget-grid .stlo-report-stat > small { font-size:.8em; line-height:1.35; }
        .stlo-report-book-budget-grid .stlo-report-stat > strong { font-size:1.16em; line-height:1.25; font-weight:600; }
        .stlo-report-book-budget-grid .stlo-report-stat > .stlo-report-note { font-size:.76em; }
        .stlo-report-book-budget-card > .stlo-report-row { font-size:.85em; }
        .stlo-report-book-card { display:grid; gap:2px; min-width:0; padding:8px 0; border-bottom:1px solid var(--stlo-report-rule); }
        .stlo-report-book-card:last-child { border-bottom:0; }
        .stlo-report-book-card > strong { overflow-wrap:anywhere; line-height:1.4; margin-bottom:3px; }
        .stlo-report-book-card > .stlo-report-section { border:0; background:var(--stlo-report-tint); }
        .stlo-report-book-card > .stlo-report-section > summary { font-size:.83em; font-weight:500; padding:5px 7px; }
        .stlo-jev-report > .stlo-report-section { border:1px solid var(--stlo-report-rule); border-radius:9px; background:var(--stlo-report-group-tint); }
        .stlo-jev-report .stlo-activated-list > .stlo-report-section { border:0; border-radius:0; }
        .stlo-jev-report .stlo-activated-list > .stlo-report-section:not(:last-child) { border-bottom:1px solid var(--stlo-report-rule); }
        .stlo-jev-report > .stlo-report-section > summary,
        .stlo-jev-report .stlo-activated-list > .stlo-report-section > summary { min-height:38px; gap:8px; padding:8px 10px; font-size:.93em; font-weight:550; }
        .stlo-jev-report .stlo-activated-list > .stlo-report-section > summary { padding-inline:0; font-size:.95em; }
        .stlo-jev-report > .stlo-report-section > summary::before,
        .stlo-jev-report .stlo-activated-list > .stlo-report-section > summary::before { content:none; }
        .stlo-jev-report > .stlo-report-section > summary::after,
        .stlo-jev-report .stlo-activated-list > .stlo-report-section > summary::after { content:""; flex:none; width:7px; height:7px; margin-inline-start:auto; margin-inline-end:3px; border-inline-end:1.5px solid currentColor; border-block-end:1.5px solid currentColor; transform:rotate(45deg); opacity:.7; }
        .stlo-jev-report > .stlo-report-section[open] > summary::after,
        .stlo-jev-report .stlo-activated-list > .stlo-report-section[open] > summary::after { transform:rotate(225deg); }
        .stlo-jev-report .stlo-activated-list > .stlo-report-section > .stlo-report-section-body { padding-inline:0; }
        .stlo-report-error { overflow-wrap:anywhere; }
        @media (max-width:360px) {
            .stlo-report-row { gap:6px; }
            .stlo-report-overview,.stlo-report-primary:not(.stlo-activated) { padding:8px; }
            .stlo-report-summary-grid .stlo-report-stat { padding-inline:3px; }
            .stlo-report-summary-grid .stlo-report-stat > strong { font-size:1.35em; }
            .stlo-report-funnel { grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px 0; }
            .stlo-report-funnel .stlo-report-stat:nth-child(2) { border:0; }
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
        .stlo-book-manager .stlo-policy-radio { display:flex; width:100%; cursor:pointer; font-weight:400; padding-block:3px; }
        .stlo-book-manager .stlo-policy-radio > span { font-weight:400; }
        .stlo-book-manager .stlo-policy-radio input { flex:0 0 1em; width:1em; height:1em; margin:0; accent-color:var(--stlo-settings-accent); }
        .stlo-book-manager .stlo-policy-radio span { min-width:0; overflow-wrap:anywhere; }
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
        .stlo-info-popup .stlo-reading-help-row strong { display:block; font-weight:600; }
        .stlo-info-popup .stlo-reading-help-row span { display:block; overflow-wrap:anywhere; }
        .stlo-info-popup .stlo-reading-help-row + .stlo-reading-help-row { margin-top:9px; }
        .stlo-info-popup .stlo-reading-help-note { margin-top:9px; padding-top:7px; border-top:1px solid var(--SmartThemeBorderColor); }
        .stlo-modal-ui .stlo-jev-advanced { width: 100%; box-sizing: border-box; margin: 2px 0; }
        .stlo-modal-ui .stlo-jev-advanced > summary { cursor: pointer; font-weight: 600; padding: 4px 0; }
        .stlo-modal-ui .stlo-jev-advanced-body { display: flex; flex-direction: column; gap: 7px; padding: 7px 0 0 6px; width:100%; box-sizing:border-box; min-width:0; }
        .stlo-modal-ui .stlo-scope-name { font-weight: 600; overflow-wrap: anywhere; }
        .stlo-jev-settings .stlo-character-line { display:grid; gap:3px; }
        .stlo-jev-settings .stlo-character-line > strong { font-size:1em; }
        .stlo-modal-ui .stlo-legacy-book { width: 100%; margin: 2px 0 0; }
        .stlo-modal-ui .stlo-legacy-book[hidden] { display: none !important; }
        .stlo-jev-settings { gap:0; }
        .stlo-jev-settings > .stlo-section { gap:6px; padding:0; border:0; }
        .stlo-jev-settings .stlo-jev-shared { margin-block-start:8px; padding-block-start:8px; gap:7px; border-block-start:1px solid var(--stlo-settings-rule); }
        .stlo-jev-settings .stlo-jev-shared-body { display:flex; flex-direction:column; gap:8px; width:100%; min-width:0; box-sizing:border-box; padding:8px 10px 10px; }
        .stlo-jev-settings :is(.stlo-jev-disclosure,.stlo-jev-advanced).stlo-jev-callout {
            width:100%; min-width:0; box-sizing:border-box; margin:0;
            border:1px solid var(--stlo-settings-rule); border-radius:7px;
            background:color-mix(in srgb,var(--stlo-settings-accent) 4%,transparent);
        }
        .stlo-jev-settings .stlo-jev-callout > summary {
            padding:8px 10px; min-height:var(--stlo-control-height); overflow-wrap:anywhere;
            border-radius:6px;
            background:color-mix(in srgb,var(--stlo-settings-accent) 9%,transparent);
        }
        .stlo-jev-settings .stlo-jev-callout[open] > summary { border-block-end:1px solid var(--stlo-settings-rule); border-end-start-radius:0; border-end-end-radius:0; }
        .stlo-jev-settings .stlo-jev-callout > summary > i { margin-inline-end:4px; color:var(--stlo-settings-accent); font-size:.9em; }
        .stlo-jev-settings .stlo-jev-callout > .stlo-jev-advanced-body { padding:8px 10px 10px; }
        .stlo-modal-ui .stlo-jev-key-actions[hidden], .stlo-modal-ui .stlo-jev-key-actions > [hidden] { display:none !important; }
        .stlo-modal-ui .stlo-jev-key-actions > small { min-width:0; overflow-wrap:anywhere; }
        .stlo-jev-settings #stlo-jev-direct-key::placeholder { color:inherit; opacity:.75; letter-spacing:.08em; }
        .stlo-jev-settings .stlo-jev-help-line { display:flex; align-items:center; gap:5px; width:100%; min-width:0; }
        .stlo-jev-settings .stlo-jev-inline-note { display:inline; font-weight:400; }
        .stlo-jev-settings .stlo-jev-inline-note::before { content:" · "; }
        .stlo-jev-settings .stlo-jev-switch-row { display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; min-width:0; }
        .stlo-jev-settings .stlo-jev-switch-row > div { min-width:0; }
        .stlo-jev-settings .stlo-jev-switch-row > div small { margin-block-start:3px; }
        .stlo-jev-settings .stlo-jev-switch {
            position:relative; flex:0 0 38px; min-width:38px; min-height:34px; display:grid; place-items:center;
            margin:0; cursor:pointer;
        }
        .stlo-jev-settings .stlo-jev-switch input {
            position:absolute; inset:0; width:100% !important; height:100% !important; max-width:none !important;
            margin:0 !important; opacity:0; cursor:pointer;
        }
        .stlo-jev-settings .stlo-jev-switch > span {
            position:relative; width:34px; height:20px; box-sizing:border-box; border-radius:999px;
            background:color-mix(in srgb,currentColor 16%,transparent); border:1px solid var(--stlo-settings-rule);
            pointer-events:none;
        }
        .stlo-jev-settings .stlo-jev-switch > span::after {
            content:""; position:absolute; inset-block-start:2px; inset-inline-start:2px; width:14px; height:14px;
            border-radius:50%; background:currentColor;
        }
        .stlo-jev-settings .stlo-jev-switch input:checked + span {
            border-color:var(--stlo-settings-accent); background:color-mix(in srgb,var(--stlo-settings-accent) 42%,transparent);
        }
        .stlo-jev-settings .stlo-jev-switch input:checked + span::after { inset-inline-start:auto; inset-inline-end:2px; }
        .stlo-jev-settings .stlo-jev-switch input:focus-visible + span { outline:2px solid var(--stlo-settings-accent); outline-offset:2px; }
        .stlo-jev-settings .stlo-jev-advanced-section { margin-block-start:7px; }
        .stlo-jev-settings .stlo-jev-advanced { margin:0; }
        .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure) { width:100%; min-width:0; border-block-end:1px solid var(--stlo-settings-rule); }
        .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure) > summary { min-height:30px; padding:5px 0; box-sizing:border-box; cursor:pointer; font-weight:650; }
        .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure).stlo-jev-callout > summary { padding:8px 10px; min-height:var(--stlo-control-height); }
        .stlo-jev-settings .stlo-jev-advanced-body { gap:8px; padding:6px 0 11px; }
        .stlo-jev-settings .stlo-jev-reading-limits { display:grid; gap:6px; width:100%; margin-block-start:4px; padding-block-start:9px; border-block-start:1px solid var(--stlo-settings-rule); }
        .stlo-jev-settings .stlo-jev-fields { display:grid; gap:5px 8px; align-items:stretch; width:100%; min-width:0; }
        .stlo-jev-settings .stlo-jev-paired-fields { grid-template-columns:repeat(2,minmax(0,1fr)); }
        .stlo-jev-settings .stlo-jev-field { display:flex; flex-direction:column; justify-content:space-between; align-items:stretch; gap:4px; min-width:0; }
        .stlo-jev-settings .stlo-jev-field[hidden] { display:none; }
        .stlo-jev-settings .stlo-jev-field .stlo-field-heading { gap:4px; }
        .stlo-jev-settings label { min-width:0; overflow-wrap:anywhere; text-align:left; }
        .stlo-jev-settings .stlo-jev-mode-options { display:block; flex:none; box-sizing:border-box; min-width:0; width:100%; padding:0; margin:4px 0 0; border:0; }
        .stlo-jev-settings .stlo-jev-mode-options > .stlo-jev-radio + .stlo-jev-radio,
        .stlo-jev-settings .stlo-jev-mode-options > small:not([hidden]) { margin-block-start:6px; }
        .stlo-jev-settings .stlo-jev-mode-options legend { padding:0 0 4px; font-weight:600; max-width:100%; }
        .stlo-jev-settings .stlo-jev-radio { display:grid; grid-template-columns:1em minmax(0,1fr); align-items:start; gap:8px; box-sizing:border-box; min-width:0; min-height:var(--stlo-control-height); height:auto; max-height:none; width:100%; padding:6px 8px; margin:0; border:1px solid var(--SmartThemeBorderColor); border-radius:5px; cursor:pointer; font-weight:normal; }
        .stlo-jev-settings .stlo-jev-radio:has(input:checked) { border-color:var(--stlo-settings-accent); background:color-mix(in srgb,var(--stlo-settings-accent) 10%,transparent); }
        .stlo-jev-settings .stlo-jev-radio > span { display:block; min-width:0; white-space:normal; word-break:keep-all; overflow-wrap:anywhere; }
        .stlo-jev-settings #stlo-jev-draft-status { min-width:0; overflow-wrap:anywhere; }
        .stlo-jev-settings .stlo-jev-radio input { flex:none; margin:.18em 0 0; width:1em; height:1em; accent-color:var(--stlo-settings-accent); }
        .stlo-jev-settings .stlo-jev-radio strong { font-size:1em; font-weight:600; }
        .stlo-jev-settings .stlo-jev-mode-options legend { font-weight:600; line-height:1.32; }
        .stlo-jev-settings :is(.stlo-jev-radio:focus-within, #stlo-jev-save:focus-visible) { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-modal-ui .stlo-jev-reading-options {
            display:grid; gap:5px; width:100%; min-width:0; padding:0; margin:5px 0 0; border:0; box-sizing:border-box;
        }
        .stlo-jev-settings .stlo-jev-reading-options { display:block; flex:none; }
        .stlo-jev-settings .stlo-jev-reading-options > .stlo-jev-radio + .stlo-jev-radio { margin-block-start:5px; }
        .stlo-modal-ui .stlo-jev-reading-options legend { padding:0 0 4px; font-weight:600; max-width:100%; }
        .stlo-modal-ui .stlo-reading-legend { display:flex; align-items:center; gap:4px; min-width:0; }
        .stlo-modal-ui .stlo-jev-reading-options .stlo-jev-radio {
            display:grid; grid-template-columns:1em minmax(0,1fr); align-items:start; gap:8px; width:100%; min-width:0; min-height:var(--stlo-control-height); height:auto; max-height:none; box-sizing:border-box;
            padding:6px 8px; margin:0; border:1px solid var(--SmartThemeBorderColor); border-radius:5px; cursor:pointer; font-weight:normal; text-align:start;
        }
        .stlo-modal-ui .stlo-jev-reading-options .stlo-jev-radio:has(input:checked) {
            border-color:var(--stlo-settings-accent); background:color-mix(in srgb,var(--stlo-settings-accent) 10%,transparent);
        }
        .stlo-modal-ui .stlo-jev-reading-options .stlo-jev-radio:focus-within { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-modal-ui .stlo-jev-reading-options .stlo-jev-radio input { flex:none; width:1em; height:1em; margin:.18em 0 0; accent-color:var(--stlo-settings-accent); }
        .stlo-modal-ui .stlo-jev-reading-options .stlo-jev-radio > span { display:block; min-width:0; white-space:normal; word-break:keep-all; overflow-wrap:anywhere; }
        .stlo-modal-ui .stlo-jev-reading-options .stlo-jev-radio strong { display:block; font-weight:600; font-size:1em; }
        .stlo-modal-ui .stlo-jev-reading-options.stlo-jev-reading-book { gap:0; }
        .stlo-modal-ui .stlo-jev-reading-options.stlo-jev-reading-book legend { padding-block-end:2px; }
        .stlo-jev-settings #stlo-jev-adaptive-field { width:100%; padding:4px 9px; box-sizing:border-box; }
        .stlo-jev-settings #stlo-jev-adaptive-help { white-space:pre-line; }
        .stlo-jev-settings #stlo-jev-draft-status:empty { display:none; }
        .stlo-jev-settings #stlo-jev-draft-status:empty { display:none; }
        .stlo-jev-settings .stlo-jev-field > :is(select,input[type="number"],input[type="password"]) { width:100% !important; min-width:0; max-width:100%; min-height:var(--stlo-control-height); box-sizing:border-box; margin:0 !important; }
        @media (pointer:coarse) {
            .stlo-jev-settings :is(.stlo-jev-advanced,.stlo-jev-disclosure) > summary { min-height:var(--stlo-control-height); align-content:center; }
            .stlo-jev-settings .stlo-jev-prompt-library .stlo-jev-prompt-icon.menu_button { width:32px !important; min-width:32px !important; min-height:32px; }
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
        .stlo-book-manager { gap:5px; container-type:inline-size; }
        .stlo-book-manager[hidden], .stlo-book-manager [hidden] { display:none !important; }
        .stlo-book-manager .stlo-manager-top { gap:3px; padding-bottom:5px; }
        .stlo-book-manager .stlo-manager-total-row { width:100%; display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-start; gap:0 5px; font-size:1em; line-height:1.32; }
        .stlo-book-manager .stlo-manager-total-label { font-weight:500; }
        .stlo-book-manager .stlo-manager-total-label::after { content:none; }
        .stlo-book-manager .stlo-manager-total { white-space:nowrap; font-size:inherit; font-weight:500; font-variant-numeric:tabular-nums; }
        .stlo-book-manager .stlo-manager-total-row .stlo-info { margin-inline-start:2px; }
        .stlo-book-manager .stlo-book-row {
            display:grid;
            grid-template-columns:minmax(0,1fr) minmax(78px,max-content) minmax(132px,1.25fr) 30px;
            gap:6px 8px; align-items:start; min-width:0;
        }
        .stlo-book-manager .stlo-book-list-heading {
            font-size:.86em; font-weight:600; padding:2px 0;
            border-bottom:1px solid var(--SmartThemeBorderColor);
        }
        .stlo-book-manager .stlo-book-list-heading span { overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-list-heading > span:last-child { text-align:center; }
        .stlo-book-manager .stlo-priority-heading { display:flex; align-items:center; gap:2px; min-width:0; }
        .stlo-book-manager .stlo-priority-heading > :is(span,label) { min-width:0; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-priority-heading .stlo-info > summary { width:16px; height:18px; justify-content:center; }
        .stlo-book-manager .stlo-book-cards { display:grid; min-width:0; gap:5px; }
        .stlo-book-manager .stlo-book-cards:empty { display:none; }
        .stlo-book-manager .stlo-book-card { position:relative; min-width:0; padding:5px 7px; border-radius:8px; box-shadow:inset 0 0 0 1px var(--stlo-settings-rule); background:color-mix(in srgb,var(--stlo-settings-accent) 3%,transparent); }
        .stlo-book-manager .stlo-book-card[data-stlo-drop]::after { content:''; position:absolute; inset-inline:3px; height:2px; background:var(--stlo-settings-accent); border-radius:2px; pointer-events:none; }
        .stlo-book-manager .stlo-book-card[data-stlo-drop="before"]::after { top:0; }
        .stlo-book-manager .stlo-book-card[data-stlo-drop="after"]::after { bottom:0; }
        .stlo-book-manager .stlo-book-dragging { opacity:.55; }
        .stlo-book-manager .stlo-book-heading { display:grid; grid-template-columns:24px minmax(0,1fr); column-gap:4px; min-width:0; align-self:center; align-items:center; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-drag { display:inline-grid; place-items:center; width:24px; height:28px; padding:0; margin:0; border:0; box-shadow:none; background:transparent; color:inherit; opacity:.65; cursor:grab; touch-action:none; user-select:none; }
        .stlo-book-manager .stlo-book-drag:active { cursor:grabbing; }
        .stlo-book-manager .stlo-book-drag:is(:hover,:focus-visible) { opacity:1; }
        .stlo-book-manager .stlo-book-drag:disabled { opacity:.35; cursor:default; }
        .stlo-book-manager .stlo-book-footer { position:relative; min-width:0; }
        .stlo-book-manager .stlo-book-footer > .stlo-book-state { display:block; text-align:end; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-footer:has(> .stlo-book-advanced:not([hidden])) > .stlo-book-state:not(:empty) { position:absolute; inset-inline-end:0; inset-block-start:4px; max-width:40%; }
        .stlo-book-manager .stlo-book-footer:has(> .stlo-book-state:not(:empty)) > .stlo-book-advanced > summary { max-width:58%; }
        .stlo-book-manager .stlo-book-picker { grid-column:2/-1; }
        .stlo-book-manager .stlo-book-title { font-size:1em; font-weight:600; line-height:1.32; }
        .stlo-book-manager :is(.stlo-book-state,.stlo-budget-preview):empty { display:none; }
        .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button {
            grid-column:4; grid-row:1; justify-self:center; display:inline-grid; place-items:center;
            width:32px !important; min-width:32px; min-height:30px; padding:0; margin:0 !important;
            background:transparent !important; border:0 !important; box-shadow:none !important; color:inherit; opacity:.68;
        }
        .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button:not(:disabled):is(:hover,:focus-visible) { opacity:1; }
        .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button:disabled { opacity:.45; cursor:default; }
        .stlo-book-manager .stlo-book-row :is(input,select) {
            width:100% !important; min-width:0; min-height:var(--stlo-control-height); margin:0 !important; padding-block:3px; box-sizing:border-box;
        }
        .stlo-book-manager :is(.stlo-book-priority,.stlo-book-limit) { display:grid; min-width:0; gap:3px; margin:0; }
        .stlo-book-manager .stlo-row-label { display:none; }
        .stlo-book-manager .stlo-budget-unit { display:flex; align-items:stretch; gap:0; min-width:0; }
        .stlo-book-manager .stlo-budget-unit input { flex:0 1 37%; min-width:min(55px,40%); }
        /* Native numeric steppers use the browser's palette, not ST themes. */
        .stlo-book-manager .stlo-budget-number { -moz-appearance:textfield; appearance:textfield; }
        .stlo-book-manager .stlo-budget-number::-webkit-inner-spin-button,
        .stlo-book-manager .stlo-budget-number::-webkit-outer-spin-button { -webkit-appearance:none; margin:0; }
        .stlo-book-manager .stlo-budget-unit select { flex:1 1 60%; text-overflow:ellipsis; }
        .stlo-book-manager .stlo-budget-unit:not(:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked)) input { border-start-end-radius:0; border-end-end-radius:0; }
        .stlo-book-manager .stlo-budget-unit:not(:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked)) input:not([hidden]) + select { border-inline-start-width:0 !important; border-start-start-radius:0; border-end-start-radius:0; }
        /* Percentage labels name their calculation base; wrap only when they need more space. */
        .stlo-book-manager .stlo-budget-unit:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked) { flex-wrap:wrap; gap:3px; }
        .stlo-book-manager .stlo-budget-unit:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked) input { flex:1 0 4em; width:auto !important; min-width:min(100%,4em); }
        .stlo-book-manager .stlo-budget-unit:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked) select { flex:1 0 max-content; width:auto !important; max-width:100%; }
        .stlo-book-manager .stlo-budget-preview { overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-advanced { width:100%; }
        .stlo-book-manager .stlo-book-advanced > summary { cursor:pointer; width:fit-content; max-width:100%; padding:4px 0 2px; overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-advanced-body { display:flex; flex-direction:column; gap:7px; padding-block:6px; min-width:0; }
        .stlo-book-manager .stlo-book-advanced-body .stlo-book-callout {
            width:100%; min-width:0; box-sizing:border-box; border:1px solid var(--stlo-settings-rule);
            border-radius:7px; background:color-mix(in srgb,var(--stlo-settings-accent) 4%,transparent); margin:0;
        }
        .stlo-book-manager .stlo-book-advanced-body section.stlo-book-callout {
            display:flex; flex-direction:column; align-items:stretch; gap:4px; padding:8px 10px 9px;
        }
        .stlo-book-manager .stlo-book-callout-title {
            gap:6px; padding-block-end:5px; margin-block-end:2px; border-block-end:1px solid var(--stlo-settings-rule);
        }
        .stlo-book-manager .stlo-book-callout-title h4 { font-size:1em; font-weight:600; overflow-wrap:anywhere; }
        .stlo-book-manager :is(.stlo-book-callout-title,.stlo-book-group-callout > summary) > i { flex:none; color:var(--stlo-settings-accent); font-size:.9em; }
        .stlo-book-manager .stlo-book-callout .stlo-toggle-block { margin:0; }
        .stlo-book-manager .stlo-book-callout .stlo-checkrow { font-weight:400; }
        .stlo-book-manager .stlo-book-callout .stlo-checkrow > span { overflow-wrap:anywhere; min-width:0; }
        .stlo-book-manager .stlo-book-group-callout > summary { padding:8px 10px; border-radius:7px; background:color-mix(in srgb,var(--stlo-settings-accent) 9%,transparent); overflow-wrap:anywhere; }
        .stlo-book-manager .stlo-book-group-callout[open] > summary { border-block-end:1px solid var(--stlo-settings-rule); border-end-start-radius:0; border-end-end-radius:0; }
        .stlo-book-manager .stlo-book-group-callout > .stlo-group-body { padding:8px 10px 10px; }
        .stlo-book-manager .stlo-book-group-callout .stlo-group-card { background:transparent; }
        .stlo-book-manager .stlo-book-vector { display:flex; flex-direction:column; gap:4px; width:100%; min-width:0; margin-top:4px; }
        .stlo-book-manager .stlo-book-vector input { width:min(100%,156px) !important; margin:0 !important; }
        .stlo-book-manager .stlo-manager-filter { width:100%; min-width:0; margin-block-start:2px; }
        .stlo-book-manager .stlo-manager-filter .stlo-option-line { display:flex; align-items:center; gap:3px; }
        .stlo-book-manager .stlo-manager-filter .stlo-checkrow { width:auto; flex:0 1 auto; }
        .stlo-book-manager .stlo-manager-actions { width:100%; margin-block-start:0; }
        .stlo-book-manager .stlo-manager-add-row { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:5px; }
        .stlo-book-manager .stlo-manager-actions .stlo-manager-add.menu_button { width:auto !important; }
        .stlo-book-manager .stlo-manager-add-select { width:100%; min-width:0; min-height:var(--stlo-control-height); padding-block:3px; margin:0 !important; }
        .stlo-book-manager .stlo-manager-actions .menu_button {
            display:inline-flex; align-items:center; justify-content:center; gap:6px;
            width:auto !important; min-width:0; max-width:100%; min-height:var(--stlo-control-height); padding:3px 8px; margin:0 !important;
            white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-book-manager :is(summary,button,input,select):focus-visible { outline:2px solid currentColor; outline-offset:2px; }
        .stlo-book-manager .stlo-manager-status:empty { display:none; }
        @container (max-width: 480px) {
            .stlo-book-manager .stlo-book-card { padding:2px 5px; }
            .stlo-book-manager .stlo-book-cards { gap:3px; }
            .stlo-book-manager .stlo-book-list-heading { display:grid; grid-template-columns:minmax(82px,22%) minmax(0,1fr); gap:3px 7px; padding:0 5px 2px; border:0; }
            .stlo-book-manager .stlo-book-list-heading > span:first-child,
            .stlo-book-manager .stlo-book-list-heading > span:last-child { display:none; }
            .stlo-book-manager .stlo-book-card > .stlo-book-row { grid-template-columns:minmax(82px,22%) minmax(0,1fr) 26px; gap:2px 7px; }
            .stlo-book-manager .stlo-book-heading { grid-column:1 / 3; grid-row:1; }
            .stlo-book-manager .stlo-book-heading .stlo-book-picker { grid-column:2/-1; }
            .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button { grid-column:3; width:32px !important; min-width:32px; min-height:30px; }
            .stlo-book-manager :is(.stlo-book-priority,.stlo-book-limit) { display:contents; }
            .stlo-book-manager .stlo-book-priority > input { grid-column:1; grid-row:2; }
            .stlo-book-manager .stlo-book-limit > .stlo-budget-unit { grid-column:2 / -1; grid-row:2; }
            .stlo-book-manager .stlo-book-limit > .stlo-budget-preview { grid-column:2 / -1; grid-row:3; }
            .stlo-book-manager .stlo-book-advanced > summary { min-height:22px; box-sizing:border-box; padding-block:2px; }
        }
        @container (max-width: 255px) {
            .stlo-book-manager .stlo-book-cards { gap:2px; }
            .stlo-book-manager .stlo-book-card { padding-block:2px; }
            .stlo-book-manager .stlo-book-list-heading { display:none; }
            .stlo-book-manager .stlo-book-priority > .stlo-row-label { display:flex; grid-column:1; grid-row:2; }
            .stlo-book-manager .stlo-book-limit > .stlo-row-label { display:flex; grid-column:2/-1; grid-row:2; }
            .stlo-book-manager .stlo-book-priority > input, .stlo-book-manager .stlo-book-limit > .stlo-budget-unit { grid-row:3; }
            .stlo-book-manager .stlo-book-limit > .stlo-budget-preview { grid-row:4; }
            .stlo-book-manager .stlo-book-limit:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked) > .stlo-row-label { grid-column:1/-1; grid-row:4; }
            .stlo-book-manager .stlo-book-limit:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked) > .stlo-budget-unit { grid-column:1/-1; grid-row:5; }
            .stlo-book-manager .stlo-book-limit:has(option:is([value="percentage_budget"],[value="percentage_context"]):checked) > .stlo-budget-preview { grid-column:1/-1; grid-row:6; }
        }
        @container (max-width: 360px) {
            .stlo-book-manager .stlo-manager-add-row { grid-template-columns:minmax(0,1fr); }
        }
        @media (max-width: 480px) {
            .stlo-modal-ui { gap: 6px; }
            .stlo-modal-ui .stlo-section { gap: 5px; padding-bottom: 8px; }
            .stlo-settings .stlo-book-manager { gap:5px; }
            .stlo-settings .stlo-book-manager .stlo-manager-top { gap:3px; padding-bottom:5px; }
            .stlo-settings .stlo-jev-settings > .stlo-section { gap:5px; padding-bottom:0; }
            .stlo-modal-ui .stlo-jev-prompt-heading .stlo-field-heading { flex:1 1 130px; }
            .stlo-modal-ui .stlo-group-card .stlo-group-priority { grid-template-columns:minmax(0,1fr) minmax(0,132px); }
        }
        @media (max-width:360px) {
            .stlo-modal-ui .stlo-group-card .stlo-group-priority { grid-template-columns:minmax(0,1fr); }
        }

        /* Overview and controls share a compact theme-native card. */
        .stlo-settings .stlo-book-manager .stlo-manager-top {
            gap:6px; padding:8px; border:1px solid color-mix(in srgb,var(--stlo-settings-rule) 65%,transparent); border-radius:8px;
            background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 3%,transparent);
        }
        .stlo-settings-header .stlo-recommend-row { flex-direction:row; width:auto; max-width:100%; gap:4px; align-items:center; }
        .stlo-settings-header .stlo-recommend-row[hidden] { display:none; }
        .stlo-settings-header .stlo-recommended { width:auto; min-width:0; display:inline-flex; align-items:center; gap:5px; padding-inline:8px; margin:0; }
        .stlo-settings-header .stlo-recommended span { min-width:0; white-space:normal; word-break:keep-all; overflow-wrap:anywhere; }
        @media (max-width: 480px) {
            .stlo-settings .stlo-settings-header { gap:4px; }
            .stlo-settings-header .stlo-header-actions { gap:2px; }
            .stlo-settings-header .stlo-recommended { padding-inline:6px; }
        }
.stlo-recommend-preview-row { display:flex; justify-content:space-between; align-items:baseline; gap:8px; padding-block:3px; }
.stlo-recommend-preview-row > * { min-width:0; overflow-wrap:anywhere; }
.stlo-recommend-preview-row strong { text-align:end; }
.stlo-budget-overview { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; width:100%; align-items:stretch; }
        .stlo-book-manager :is(.stlo-global-budget-context,.stlo-manager-total-row) {
            display:grid; grid-template-columns:minmax(0,1fr) auto; grid-template-rows:auto auto; gap:1px 2px; align-items:center;
            padding:6px 7px; box-sizing:border-box; min-width:0; width:100%; border-radius:5px; font-size:.88em;
        }
        .stlo-book-manager .stlo-manager-total-row {
            background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 7%,transparent);
        }
        .stlo-book-manager .stlo-manager-total-row .stlo-info { margin:0; }
        .stlo-book-manager .stlo-manager-total-row .stlo-info > summary { width:16px; height:16px; justify-content:center; }
        .stlo-book-manager :is([data-stlo-global-context],.stlo-manager-total) {
            grid-column:1/-1; font-size:1.17em; line-height:1.25; font-weight:700; font-variant-numeric:tabular-nums; white-space:normal; overflow-wrap:anywhere;
        }
        .stlo-global-budget-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:3px 8px; width:100%; margin:0; }
        .stlo-global-budget-fields label { display:grid; grid-template-rows:1fr auto; align-items:end; gap:2px; min-width:0; font-size:.88em; line-height:1.25; }
        .stlo-global-budget-fields input { width:100%; min-width:0; max-width:100%; min-height:var(--stlo-control-height); margin:0!important; box-sizing:border-box; }
        .stlo-global-budget-fields small { grid-column:1/-1; line-height:1.35; }
        .stlo-global-budget-fields small:empty { display:none; }
        .stlo-book-manager .stlo-book-card { box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stlo-settings-rule) 70%,transparent); }
        .stlo-book-manager .stlo-book-heading { align-self:center; }
        .stlo-book-manager .stlo-book-drag { height:24px; }
        .stlo-book-manager .stlo-book-row .stlo-book-remove.menu_button { min-height:26px; }
        .stlo-book-manager .stlo-book-advanced > summary { padding-block:2px; }
        .stlo-book-manager .stlo-budget-preview { font-size:.82em; line-height:1.25; }
        .popup.stlo-settings-popup .popup-controls { justify-content:flex-end; gap:6px; }
        .popup.stlo-settings-popup .stlo-footer-save.menu_button {
            width:auto !important; min-width:0; min-height:var(--stlo-control-height); padding:3px 12px; margin:0 !important;
            font-family:inherit; font-size:var(--mainFontSize,1rem); font-weight:600; line-height:1.32; white-space:normal; overflow-wrap:anywhere;
            color:var(--SmartThemeBodyColor,inherit) !important;
            background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 16%,var(--SmartThemeBlurTintColor,transparent)) !important;
            border-color:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 40%,var(--SmartThemeBorderColor,transparent)) !important;
            text-shadow:none !important;
        }
        .popup.stlo-settings-popup .stlo-footer-save.menu_button:disabled { opacity:.48; cursor:default; }
        .popup.stlo-settings-popup .stlo-footer-save.menu_button:not(:disabled):is(:hover,:focus-visible) {
            background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 23%,var(--SmartThemeBlurTintColor,transparent)) !important;
        }
        @container (max-width: 255px) {
            .stlo-budget-overview { grid-template-columns:minmax(0,1fr); gap:3px; }
        }
        @media (pointer:coarse) {
            .stlo-book-manager .stlo-book-advanced > summary { min-height:28px; padding-block:4px; }
            .stlo-book-manager .stlo-book-drag { height:28px; }
        }
        /* Shorter STLO manager and recommendation preview. Native popup footer
           stays outside the scrollable body; no resize observers or listeners. */
        .popup:is(.stlo-settings-popup,.stlo-recommend-popup) {
            height:fit-content !important; min-height:0 !important;
            max-height:80vh !important; max-height:min(80dvh,calc(100dvh - 24px)) !important;
        }
        .popup:is(.stlo-settings-popup,.stlo-recommend-popup) .popup-body {
            flex:1 1 auto; height:auto; min-height:0; max-height:100%;
        }
        .popup:is(.stlo-settings-popup,.stlo-recommend-popup) .popup-content {
            flex:1 1 auto; min-height:0; margin-top:6px; overflow-y:auto; overscroll-behavior:contain;
        }
        .popup:is(.stlo-settings-popup,.stlo-recommend-popup) .popup-controls {
            flex-shrink:0; margin-top:6px;
        }
        .stlo-settings { gap:5px; }
        .stlo-settings .stlo-tab { min-height:32px; }
        .stlo-settings .stlo-book-manager .stlo-manager-top { gap:4px; padding:6px; }
        .stlo-settings .stlo-budget-overview { gap:6px; }
        .stlo-settings .stlo-jev-settings .stlo-jev-shared { margin-block-start:5px; padding-block-start:5px; }
        .stlo-recommend-panel { gap:5px; line-height:1.32; }
        .stlo-recommend-panel .stlo-recommend-heading { position:relative; min-height:24px; }
        .stlo-recommend-panel .stlo-recommend-heading h3 { margin:0; padding-inline-end:28px; }
        .stlo-recommend-help { margin:0; }
        .stlo-recommend-help > summary {
            position:absolute; inset-block-start:0; inset-inline-end:0; display:grid; place-items:center;
            width:24px; height:24px; cursor:pointer; list-style:none; font-size:0;
        }
        .stlo-recommend-help > summary::marker { content:""; }
        .stlo-recommend-help > summary::-webkit-details-marker { display:none; }
        .stlo-recommend-help > summary::before {
            content:"i"; display:grid; place-items:center; width:14px; height:14px; box-sizing:border-box;
            border:1px solid currentColor; border-radius:50%; font-size:10px; font-weight:700; line-height:1;
        }
        .stlo-recommend-help > summary:focus-visible { outline:2px solid currentColor; }
        .stlo-recommend-help-body {
            margin-block:5px 2px; padding:6px 8px; border:1px solid var(--SmartThemeBorderColor);
            border-radius:5px; font-size:.9em; overflow-wrap:anywhere;
        }
        .stlo-recommend-help-body > p+p { margin-block-start:5px; }
        .stlo-recommend-help:not([open]) > .stlo-recommend-help-body { display:none; }
        .stlo-recommend-panel .stlo-recommend-caption { font-size:.9em; opacity:.85; }
        .stlo-recommend-panel .stlo-recommend-section {
            margin:2px 0 0; padding-block-start:5px; font-size:.95em; border-block-start:1px solid var(--SmartThemeBorderColor);
        }
        .stlo-recommend-panel .stlo-recommend-preview-row { padding-block:1px; }
        .stlo-recommend-panel .stlo-recommend-preview-row strong { flex-shrink:0; max-width:55%; font-variant-numeric:tabular-nums; }
        .stlo-recommend-options {
            display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px 9px;
            padding:6px 8px; border-radius:6px; background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 6%,transparent);
        }
        .stlo-recommend-option { display:grid; align-content:start; gap:1px; min-width:0; overflow-wrap:anywhere; }
        .stlo-recommend-option small { font-size:.82em; opacity:.85; }
        .stlo-recommend-option strong { font-size:.95em; font-weight:600; }
        /* Native popup action labels must remain legible on light and dark themes. */
        .popup:is(.stlo-settings-popup,.stlo-popup-shell) .popup-controls :is(.popup-button-ok,.popup-button-cancel,.popup-button-close) {
            color:var(--SmartThemeBodyColor,inherit) !important;
            background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 9%,var(--SmartThemeBlurTintColor,transparent)) !important;
            border-color:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 40%,var(--SmartThemeBorderColor,transparent)) !important;
            text-shadow:none !important;
        }
        .popup:is(.stlo-settings-popup,.stlo-popup-shell) .popup-controls :is(.popup-button-ok,.popup-button-cancel,.popup-button-close):not(:disabled) {
            opacity:1; filter:none;
        }
        .popup:is(.stlo-settings-popup,.stlo-popup-shell) .popup-controls :is(.popup-button-ok,.popup-button-cancel,.popup-button-close):is(:hover,:focus-visible):not(:disabled) {
            background:color-mix(in srgb,var(--SmartThemeBodyColor,currentColor) 17%,var(--SmartThemeBlurTintColor,transparent)) !important;
        }
        .popup:is(.stlo-settings-popup,.stlo-popup-shell) .popup-controls :is(.popup-button-ok,.popup-button-cancel,.popup-button-close) :is(i,span) {
            color:inherit !important;
        }
`;
