<a name="english"></a>

# 📚 Lorebook Ordering (Sloth)

**Scene-aware lore recall with Jev, plus lorebook priorities, token budgets, always-on protection, and optional per-lorebook vector thresholds for SillyTavern.**

This fork is based on [ST Lorebook Ordering by aikohanasaki](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering) v2.2.4. It retains the original priority, budget, order adjustment, random trimming and group-chat features, and adds Jev-based selection, always-on protection and per-book vector settings. Many thanks to the original creator!

[English](#english) / [한국어](#korean) · [Four-extension guide / 4종 연동 설명서](docs/four-extensions-guide.md)

**Interface language:** Automatically follows SillyTavern's UI language (English fallback). Lorebook contents, prompts and saved settings are not translated.

## 📥 Install Lorebook Ordering

**Current version: 2.2.4-ambasa.17**. [Version history](CHANGELOG.md).

SillyTavern Extensions → Install extension → paste the URL below → install and reload

```txt
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

This fork uses the same internal identifier as upstream STLO. Back up your lorebooks and settings, then remove the original extension before installing this one. (= Don't run both at once!)

The bilingual illustrations below are based on the UI, with example data. Your theme may look different.

## Who is this for? ✍️(◔◡◔)

- 📚 Anyone frustrated that character settings, world lore and memory books compete for the same token budget
- 🧮 Anyone who wants to set each book's priority and maximum tokens so important books are considered first
- 🔵 Anyone who hates losing recent memories or essential always-on entries
- 🔮 Anyone who wants the right old event or promise recalled without needing an exact keyword match
- 🎁 Anyone who would enjoy a surprising callback now and then
- 🔍 Anyone who wants a different vector similarity threshold for each lorebook
- 🎭 Anyone who wants different lorebook settings for each speaking character in group chats
- 📊 Anyone who wants to see how much budget each book uses and which lore entries activate

## ⚡ Quick start

**Compatibility:** Jev and per-lorebook budget trimming require SillyTavern's `WORLDINFO_SCAN_DONE` event. SillyTavern 1.19.1 was used for the joint runtime checks described below. On older hosts without this event, per-book trimming and Jev are unavailable; native activation and budgeting remain in control. No special “evenly” insertion strategy is required.

**Just using budget management?**  
Extensions menu to the left of the input box → Lorebook Budget Management → Budget → Choose a lorebook and click **Add lorebook** → Edit its row → **Save Settings**

**Want Jev as well?**  
Prepare a NanoGPT subscription-only connection profile → Lorebook Budget Management → Jev recall → Turn on the switch to the right of the current character → Choose the profile and total injection budget → **Save Settings** → RP!

<p align="left"><img src="assets/readme/mobile/ui-extension-menu.svg" alt="확장 메뉴 / Extensions menu" width="440" /></p>

## 📖 How to use

Lorebook Budget Management opens one window with **Budget**, **Jev recall**, and **Search results**. The current tab is underlined. Changes stay in the window while you switch tabs, and each settings tab has its own save button.

### ① Set a budget for each lorebook (no Jev required!)

Extensions menu → **Lorebook Budget Management** → **Budget**

<p align="left"><img src="assets/readme/mobile/ui-budget-manager.svg" alt="예산 관리 화면 / Budget manager" width="440" /></p>

Choose a book from the picker below the list and click **Add lorebook**. Edit priority and maximum injection amount directly in the book's row, choose the budget unit beside the amount, then use **Save Settings** at the bottom. Expand **Advanced settings** in that row for the book's other controls.

**Priority:** Higher numbers are considered first (default: 3).

**Injection budget:** The maximum tokens allowed for one book.

**Protect always-on entries first:** Check this if you want blue-light entries considered first (off by default).

Set the values you want for each book, then save!

**For example, if the total World Info budget is 8,000 tokens:**

- **👤 Character settings:** Priority 5 / shared total budget
- **🌍 World lore:** Priority 4 / shared total budget
- **📕 Memory book:** Priority 3 / maximum 2,000

This is an example of giving important books priority. The 2,000 tokens are a **maximum**, not a guaranteed allocation.

**Four budget modes!**

<p align="left"><img src="assets/readme/mobile/ui-budget-modes.svg" alt="예산 방식 선택 / Budget mode selector" width="440" /></p>

- **No individual cap:** Share the total budget with the other books
- **Percentage of the World Info budget:** 25% of 8,000 → maximum 2,000
- **Percentage of maximum context size:** Set a cap relative to the model's context size
- **Fixed tokens:** Enter the desired maximum token count directly

> [!IMPORTANT]
> 1. Always-on entries normally need to fit within the total and per-book budgets. Protection does not mean ignoring budgets.
> 2. Existing "Ignore budget" entries retain their exemption from the total World Info and per-book budgets. In Jev-managed books they still count toward the Jev total budget; Outlet entries are excluded from that Jev total.
> 3. I treat the combined memory-book budget for Nexus and Memory as 100% and allocate about 50% of it to the Memory lorebook. If you use lore beyond your memory books, adjust those allocations separately.

<details>
<summary>💡 Want to know more about budget settings?</summary>

Percentages range from 1 to 100%; fixed tokens must be a positive integer. Protect always-on entries first is a global setting. See ⑤ for order adjustment, random trimming and group settings. Without Jev, normal keyword/vector activation is still used.

</details>

---

### ② Connect Jev (skip this if you only use budget management)

> Past: “I won't make important decisions on my own again.”
>
> Now: “You promised me back then. Why did you hide it from me again?”

Even without an exact keyword match, Jev can judge whether that promise matters in the current scene.

**💡 Why NanoGPT only? Why can't I connect a Jev key directly?**  
This fork supports Jev through NanoGPT's subscription-only endpoint. Connecting a Jev key directly would require an additional server plugin... and I was lazyyy.  
Maybe one day SillyTavern will make that possible without a plugin... 🦥

#### 1. Enable Jev for the current character

Extensions menu → **🦥 Lorebook Budget Management** → **Jev recall**

<p align="left"><img src="assets/readme/mobile/ui-jev-main.svg" alt="Jev 기억 호출 설정 / Lorebook Jev Recall" width="440" /></p>

- Turn on the switch at the right of the current character's name. It is off by default for new characters.
- Select the connection profile and set the total Jev injection budget in the shared settings.
- Choose the review scope and use **Save Settings** at the bottom.

**You can leave everything else at its default to start!**

<details>
<summary>💡 Prepare a NanoGPT connection profile (skip if you already have one)</summary>

If you already use a subscription-only Custom connection profile, just select it.

- NanoGPT API key Billing → Subscription only
- SillyTavern API connection → Chat Completion → Custom (OpenAI-compatible)
- Enter the URL below and your API key → Save the connection profile

```txt
https://nano-gpt.com/api/subscription/v1
```

Use a Custom connection profile, not SillyTavern's dedicated NanoGPT connection profile. There is no need to change your main RP model.

</details>

<details>
<summary>💡 Does this apply separately to each character?</summary>

In one-to-one chats, Jev can be enabled or disabled for each character. The connection profile, total budget, review scope and advanced settings are shared across all characters and group chats using Jev. You can switch tabs while editing and save your changes in the Jev recall tab.

In group chats, Jev is configured per book. To keep the regular search method for a particular book, choose **Exclude from Jev** in that book's **Advanced settings** on the budget tab.

</details>

#### 2. Which memories should Jev see?

- **All eligible lorebook entries (default):** Also assesses memories that normal search missed (largest input token usage)
- **Vector / keyword search candidates:** Only assesses memories found by normal search (vector search may incur costs, but Jev uses fewer input tokens)
- **Switch by input size:** Assess all entries at or below an estimated 56,000 input tokens. Above that, supplement search hits with long-term memory cues and other candidates. If vector search is unavailable or there are no eligible search candidates, assess all entries.

Start with all eligible lorebook entries. Consider automatic switching in ⑥ only when your lorebooks become really large.

> [!IMPORTANT]
> **The Jev total injection budget limits the lore selected for injection, not how much lore Jev reads.**
>
> It includes always-on entries in Jev-managed books. The total World Info budget and individual book budgets still apply.

<details>
<summary>🧮 How are budgets applied?</summary>

The total World Info budget, per-book budget and total Jev budget must all be satisfied. Individual book caps also serve as preferred allocation targets, and unused space is shared.

For example, if Memory has a maximum of 3,000 tokens and blue-light entries use 2,000, additional memories can use at most 1,000. The World Info and Jev limits must still be met. Full text is injected by default; even with partial injection, budgeting still uses the complete original text.

When there are too many candidates to fit the model or input limits, the assessment is split into requests. Selected lore must still pass actual activation and injection conditions before entering the RP model.

</details>

#### 🎁 Bonus switch (optional)

Wouldn't it be fun if, alongside the memories needed for the current scene, an old joke, a nickname or a shared memory popped up unexpectedly? That's why I added this.

Jev recall → **Advanced Jev settings** → Turn on the switch at the right of the **🎁 Bonus** row → **Save Settings**

<p align="left"><img src="assets/readme/mobile/ui-jev-bonus.svg" alt="보너스 / Bonus" width="440" /></p>

**Jev also looks for memories that could make the scene more entertaining or surprising.**

- Off by default. Turn it on if you like!
- Considers memories such as an old nickname or an inside joke that could make the scene more fun
- Picks memories that fit the characters and the situation

It is not a random draw or a separate bonus slot. It broadens the selection criteria; the same budget rules still apply.

---

### ③ Back to RP! Check recall results only when you're curious (for control freaks)

**Lorebook Budget Management → Search results**

Or use the ⚖️ icon beside Memory Books on a compatible chat top bar.

**Using Jev?**

<p align="left"><img src="assets/readme/mobile/ui-jev-report.svg" alt="Jev 검색 결과 / Jev search result" width="440" /></p>

- **Run summary** shows the latest status, elapsed time, and count at each stage: Assessed → Jev selected → Within budget → Activated.
- **Jev injection budget usage** shows used and remaining tokens and the amounts for always-on and additional entries. These are full-text estimates.
- **Actual RP injection** shows whether activated entries were inserted into the RP prompt, excluded, or could not be verified.
- **Activated memories** lists each entry’s title, lorebook, and available token count. Open an entry to read its original text.

The **Compare memory searches** button is below the activated memories. Expand the sections underneath it for Jev AI usage, per-book budgets, recent runs, candidate and budget decisions, partial injection, and technical diagnostics.

**Not using Jev?**

<p align="left"><img src="assets/readme/mobile/ui-budget-report.svg" alt="최근 로어북 예산 보고서 / Budget-only report" width="440" /></p>

The same button opens the latest lorebook budget report. You can inspect activated entries, entries excluded by the budget and individual book budgets. A budget-check record must exist.

**Want to see what actually made it into this RP request?**

Use compatible [WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo) (.13 or later). It shares injection evidence and token measurements for the same text. Without evidence, the result remains unmeasured.

#### Compare memory searches

In **Search results**, choose **Compare memory searches**. A quote shows the latest captured message, and **Chat and comparison conditions** expands to show the full message range, active lorebooks, saved budgets, and NanoGPT subscription profile. Your current mode is marked. Select at least two modes. The run button shows how many are selected. Running supported Jev modes can send the displayed messages and eligible lore to the selected profile. You can cancel and retry unsuccessful modes.

In SillyTavern 1.19.1, the built-in vector and keyword search can update chat state and emit events. STLO marks both that search and Jev’s search-candidate mode as unavailable in the comparison. Jev can review all entries. Switch by input size is available when it routes to all entries and can reuse an identical request. In group chats, Jev uses the books with Jev enabled.

See the captured inputs, separate result stages and host requirements. [Comparison details](docs/memory-comparison.md)

The comparison table puts one mode in each column. The first rows show selected-memory count, original-text tokens, and elapsed time. The remaining rows show which modes selected each memory and whether it fit the full-text budget. Open the title to read the original entry or enable **Show differences only** to hide memories selected by every completed mode. Each mode shows its available API token and request counts. Comparison runs on demand and generates no RP reply. **Use this mode** opens a draft in Jev recall so you can review character and shared setting changes before saving. Group activation remains per lorebook.

<details>
<summary>💡 Want to read the report in more detail?</summary>

Expand **Jev AI usage** for input and output tokens, requests, and timing. Per-book details include full-text limits, usage, remaining budget, and counts of activated or dropped entries. Recent runs covers the last eight completed or cancelled runs. Candidate and budget decisions, partial injection when used, and technical diagnostics have their own sections.

Without Jev, the ordinary budget-check report opens. It does not show Jev usage or final RP injection totals.

Jev's input, the full-text budget and individual text tokens actually injected into RP are different numbers. Provider-reported usage and host estimates differ, and cache tokens are not added twice. Unmeasured does not mean zero, and it does not establish the final bill. Opening the report makes no new AI request.

Special activation rules are preserved, disabled entries are not assessed, and saved lore or activation settings are not changed.

</details>

---

### ④ Set vector-search sensitivity for each book (optional)

Lorebook Budget Management → Choose a book → **Advanced settings → Vector similarity threshold**

<p align="left"><img src="assets/readme/mobile/ui-book-advanced.svg" alt="고급 설정 / Advanced book settings" width="440" /></p>

**Threshold settings**

- **Lower:** Broader search
- **Higher:** More similar results only
- **Blank:** Use SillyTavern's global setting

Enter a value from 0 to 1 and save. SillyTavern's Vector Storage must be configured.

<details>
<summary>💡 What if different books use different values?</summary>

Books with the same threshold are processed in one vector search. Different thresholds split the search; duplicates are removed and results are merged in alternating order. The global maximum number of search results is still shared. There is no separate vector token budget, and more requests can increase cost and latency.

</details>

---

### ⑤ Order adjustment, random trimming and group chats (optional)

Get comfortable with the basic budget settings first, and use these only if needed!

#### 🎛️ Want more control over book order?

Advanced settings → Enable Order Adjustment

−10,000 to +10,000  
Positive values are processed earlier; negative values later. A large adjustment can cross priority bands, so start small. You can also choose to apply it only in group chats.

#### 🎲 Keep getting the same entries?

Lorebook Budget Management → **Budget** → Select a capped budget mode in the book's row → Open **Advanced settings** → Enable **Random trim (drop random entries when over budget)**.

Random trimming shuffles the budget-processing order of already activated entries.

When always-on protection is off and Jev does not apply to the book, blue-light entries can also be randomly trimmed.

When always-on protection is enabled or Jev applies to that book, blue-light entries keep their order and only normally activated nonconstant entries are shuffled. Jev-selected entries retain their assessment order.

#### 🎭 Different settings for each speaking character in a group chat

Book card → Group Chat Overrides → Add character → Set priority and order  
You can also check the option to use the book only when an assigned character is speaking.

Unassigned characters use the book's default settings. If the speaking-character restriction is enabled and no character is assigned, that book is excluded from group replies. One-to-one chats use the ordinary settings.

The saved lore's insertion position and activation conditions are not changed. However, the processing and insertion order for the current generation may change.

---

### ⑥ Advanced Jev settings and how decisions actually work (for those who really want to study it)

#### 1. Jev defaults (leave them alone if everything works!)

Knowing the defaults makes the advanced options easier to understand.

- **Model:** [TypeSafe Jev 1.14](https://nano-gpt.com/models/decisions/typesafe/jev-1.14)
- **Recent messages:** 20, excluding system messages
- **Message/lore reading limits:** 0 (read the full original text)
- **Total Jev injection budget:** 10,000 tokens
- **Candidate source:** All eligible lorebook entries
- **Default selection style:** Balanced
- **🎁 Bonus:** Off
- **Partial injection (experimental):** Off

Choose Strict, Balanced or Generous, or use a custom prompt. Prompts can be named, saved, duplicated, imported and exported.

#### 2. What does Jev read, and how does it choose memories?

**① First, it reads.**  
Recent dialogue + always-on background + original candidate lore are sent to Jev. Only eligible entries in active lorebooks are considered; disabled entries are excluded.

**② It picks the lore needed now.**  
Jev assesses each candidate individually for inclusion or exclusion in the current scene. The relevance scores of selected entries are also considered.

**③ It fits them into the budgets.**  
Always-on entry tokens are calculated first, then the remaining budget is allocated according to relevance. The total World Info budget, per-book limits and the total Jev injection budget all apply.

> [!IMPORTANT]
> **How much Jev reads and how much is actually injected are separate things!**
>
> Even if a reading limit only shows Jev part of an entry, budgeting uses the full original text. Full text is injected by default, and excerpts are possible only when partial injection is enabled.

#### 3. Lorebooks getting too large? Jev candidate sources and vector search

**All eligible lorebook entries (default)**  
Replaces ordinary World Info vector search for Jev-managed books and assesses every eligible entry, including memories missed by normal search.

**Vector / keyword search candidates**  
Jev assesses only the entries caught by normal search. One additional local candidate scan narrows the list; vector search is not repeated.

**Switch by input size**

When selected, Jev automatically decides whether to assess all entries or supplement the search candidates.

<p align="left"><img src="assets/readme/mobile/ui-jev-auto-threshold.svg" alt="자동 전환 기준 / Automatic switching threshold" width="440" /></p>

The default switching threshold (estimated input tokens) is **56,000**.

- At or below the threshold: Assess all eligible entries
- Above it: Assess search candidates plus memories that may have been missed
- If vector search is unavailable or there are no eligible search candidates: Assess all entries

<details>
<summary>💡 How are missed memories added to the candidate list?</summary>

Memories with cues such as old promises, habits or secrets, and concise records are added. Explicit long-term (LT) / NPC records, entries with matching specific titles or keywords, and up to three recent memories with comparable source positions in the same chat are also considered.

UIDs or list order alone are not treated as evidence of recency.

Supplementary candidates undergo the same Jev assessment and three budget limits. No separate AI assessment stage or extra vector search is added. If the supplemented list covers all eligible entries, the report shows full assessment.

Long memories without cues may still be missed, and a large number of short records can cost about as much as full assessment. The threshold refers to estimated input, not the injection budget.

</details>

<details>
<summary>💡 Does this replace all existing vector searches?</summary>

No! Jev-excluded books and chat/data-bank/file vectors keep their existing settings. A book containing special vector entries that need native search may also retain that search.

</details>

#### 4. Long memories too heavy to inject in full? Partial injection (experimental)

This selects the needed original paragraphs from a long event record. It does not create a new summary, save it or modify the existing lore.

Jev recall → Advanced Jev settings → Turn on the switch to the right of **Partial injection (experimental)** (off by default)

<details>
<summary>💡 Which memories qualify?</summary>

Only long eligible memories that meet all of these conditions:

- Built-in selection prompt
- No message/lore reading limits
- A clear Timeline/Scene/Result structure

Within the existing Jev request, full text and safe paragraph excerpts are offered as choices. Full text is always an option; no new AI request is added.

If the choice is uncertain, the original text has changed or the selection is invalid, the full text is retained. When an excerpt is used, omitted sections are marked.

</details>

<details>
<summary>💡 Does the space saved by an excerpt let more memories in?</summary>

No. Activation, recursion and budget checks finish using the full original text. Excerpt savings do not admit additional entries. Saved source text is unchanged.

Only excerpts meeting the extension's estimated savings and request-size requirements are offered. The report's removed-character count is not actual token savings.

</details>

> [!IMPORTANT]
> **Token savings are not guaranteed.**
>
> Jev reads extra information to decide on an excerpt, and may ultimately choose the full text. Leave this off if memory quality matters most.

#### 5. Other useful things to know

<details>
<summary>What happens to special activation rules?</summary>

These rules stay in place:

- Always-on entries (blue lights)
- Outlet, side prompts and explicit activation instructions
- Sticky, Cooldown, Delay and recursion-only entries
- Character and generation-type restrictions

An entry dropped from the final budget may already have triggered another entry during recursive scanning; those earlier effects are not necessarily undone.

</details>

<details>
<summary>What if there is too much lore or an error occurs?</summary>

**Too many candidates:** Assess them in multiple requests (batches) sharing common context such as recent dialogue and background, then combine the results to determine the final injection.

**Shared context too large:** If even one candidate won't fit, reduce the reading range and try again.

**Zero candidates:** This can be a normal result.

**Token-counting preview:** Jev is not called.

**Retry:** Only the failed batch is requested again.

**Cancel reply:** If you cancel or an unrecoverable error occurs, the RP reply is not generated. The extension does not silently fall back to ordinary keyword recall.

</details>

<details>
<summary>More details in the latest injection calculation</summary>

- **Assessment and activation:** Candidates, unassessed entries, Jev selections, selections within budget, actual activations and budget exclusions
- **Automatic switching:** Estimated input, candidate route and supplementary memory counts (when used)
- **Partial injection:** Excerpt questions, selected and applied excerpts, removed characters (when used; not tokens)
- **AI usage:** Request batches, attempted input estimates and provider-reported input/output/cache-read/cache-write tokens (when available)
- **Other:** Reading limits and timing

</details>

---

## 🧩 Works well with

#### [Memory Books (Sloth) / 게으름뱅이 메모리북](https://github.com/AmbasaS2/SillyTavern-MemoryBooks)

Collects memories into **two lorebooks, Nexus and Memory**. Optimized for lazy people.

**How does it work with Lorebook Ordering?**  
Set per-book budgets and priorities for the memory lorebooks created by Memory Books. With Jev, you can select past events that matter in the current scene.

#### [WorldInfo Info (Sloth) / 게으름뱅이 월드인포인포](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo)

Use the floating book button in chat to see **lore actually inserted for this reply and its activation reasons**. Lore Insight shows per-book tokens and confirmed exclusion reasons.

**How does it work with Lorebook Ordering?**  
The viewer marks Jev-selected entries whose injection was verified with 🔮. Lore Insight shows selection scores, candidate routes and budget admission, and passes matching per-entry token measurements and injection evidence to the STLO report.

#### [Lorebook Manager (Sloth) / 게으름뱅이 로어북 매니저](https://github.com/AmbasaS2/lore-manager)

Read and manage lorebooks in a separate floating window. Easily find entries on mobile, too.

**How does it work with Lorebook Ordering?**  
Lorebook Ordering decides which lore to inject and how much; Lorebook Manager reads and manages the stored contents.

**Four-extension workflow**

Memory Books creates memories → Lorebook Manager lets you read and edit them → Lorebook Ordering selects and budgets lore for the current generation → WorldInfo Info shows the available evidence of actual injection. These are complementary roles, not mandatory sequential actions or installation requirements.

All integrations are **optional**. Lorebook Ordering also works on its own!

<details>
<summary>📌 Compatibility, storage and technical reference</summary>

**Tested together (2026-11-30):** SillyTavern 1.19.1 / Chromium (desktop and 390px mobile width), STLO 2.2.4-ambasa.13, WorldInfo Info 1.7.1-ambasa.22, Lorebook Manager 1.4.85-ambasa.103. [Joint stability evidence and limits](https://github.com/AmbasaS2/lore-manager/blob/main/docs/sloth-suite-stability-20261130.md). The STLO and Manager checkpoint version commits follow the verified runtime fixes. The tests use deterministic provider/vector fixtures, not live services; real-device Safari/Termux and cross-device atomic writes are not certified. The subsequent STLO .14 localization update was checked using static and isolated JavaScript tests; it was not part of that joint runtime test ([PR #15](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/pull/15)).

- Jev and per-lorebook trimming require `WORLDINFO_SCAN_DONE`. The fork does not perform final-prompt substring trimming as a fallback on older SillyTavern versions. On older hosts, no unsafe pre-scan budget fallback is used; native activation and budgeting remain in control.
- STLO 2.x no longer requires the older “evenly” insertion strategy check; the inherited older README and guides may describe earlier behavior. This fork does not enforce that check.
- Book settings are stored in the lorebook's existing `stlo` data; Protect Always-On, character-specific Jev switches, the shared Jev budget and connection profile ID are stored in extension settings. Settings are applied with the Save button. If a previously configured book unexpectedly opens with default values, load it in the World Info editor first and reopen the settings before saving.
- Do not enable upstream and this fork simultaneously. Back up your lorebook files before switching. To return to upstream, disable/remove this fork and enable only upstream.

- The original `/stlo <lorebook name>` command remains available. The character-linked picker and Show all lorebooks only change the add list, not book connections.
- Jev is opt-in and does not create or save memories. Recent dialogue, eligible background and candidate text are sent to NanoGPT; subscription usage and provider limits still apply ([NanoGPT support](https://nano-gpt.com/support)).
- Request planning uses 56K estimated tokens per batch and 28K per shared context + question. The provider may reject an oversized request; ordinary errors need user-approved retry.
- Additional technical references: [adaptive coverage](docs/jev-adaptive-coverage.md), [partial injection](docs/jev-partial-injection.md), [measurement contract](docs/memory-metrics-contract-v1.md), [original guides](guides/).
- [Historical comparison: upstream and fork snapshot](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/compare/c593986c315c60292f8f4b888d1fdda65517ba6c...3ca62a5f98168cad03a6080104cb9f3a45345958).

</details>

---

<a name="korean"></a>

# 📚 게으름뱅이 로어북 예산 관리기

<b>로어북 예산 관리기 설치하기</b>

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

```txt
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

기존 STLO와 같은 내부 식별자를 사용합니다. <br />기존 확장을 삭제한 후 설치해 주세요. <br />(= 동시에 실행하지 마세요!)

## 이 확장, 누가 쓰면 좋을까? ✍️(◔◡◔)

- 📚 캐릭터 설정, 세계관, 메모리 로어북이 서로 토큰 예산을 잡아먹어서 화나는 사람
- 🧮 로어북별 우선순위, 최대 토큰을 정해 중요한 책부터 사용하고 싶은 사람
- 🔵 최근 기억이나 반드시 필요한 상시 주입 항목이 밀려나는 게 싫은 사람
- 🔮 정확히 같은 키워드가 없어도 현재 장면에 필요한 과거 사건이나 약속을 알잘딱 불러오길 바라는 사람
- 🎁 가끔은 뜻밖의 기억도 떠올려 줬으면 하는 사람
- 🔍 로어북마다 벡터 검색 민감도를 따로 설정하고 싶은 사람
- 🎭 그룹 채팅에서 발언 캐릭터에 따라 로어북 설정을 다르게 적용하고 싶은 사람
- 📊 어느 책이 예산을 얼마나 쓰고, 어떤 로어가 발동했는지 확인하고 싶은 사람

## ⚡ 간단 사용 설명

<b>예산 관리만 사용한다면?</b><br />입력창 왼쪽 확장 메뉴 → 로어북 예산 관리기 → 예산 관리 → 목록 아래에서 로어북 선택 후 <b>로어북 추가</b> → 행에서 우선순위와 최대 주입량 편집 → <b>설정 저장</b>

<b>Jev도 쓰고 싶다면?</b><br />나노GPT 구독 전용 연결 프로필 준비 → 로어북 예산 관리기 → Jev 호출 → 현재 캐릭터 오른쪽 스위치 켜기 → 연결 프로필과 총예산 설정 → <b>설정 저장</b>

<img src="assets/readme/final/ko/ko-medium-stlo-menu-440.svg" width="440" alt="확장 메뉴" />

## 📖 사용 설명서

로어북 예산 관리기 창에서 **예산 관리**, **Jev 호출**, **검색 결과**를 엽니다. 현재 탭은 밑줄로 표시됩니다. 탭을 옮겨도 편집 중인 값은 창에 남으며 각 설정 탭에서 따로 저장할 수 있습니다.

## ① 로어북마다 예산 정하기 (Jev 안 써도 됩니다!)

확장 메뉴 → <b>로어북 예산 관리기</b> → <b>예산 관리</b>

<img src="assets/readme/final/ko/ko-medium-four-ui-budget-manager-440-blue.svg" width="440" alt="로어북 예산 관리" />

목록 아래 선택란에서 로어북을 고른 후 **로어북 추가**를 누릅니다. 책의 행에서 우선순위와 최대 주입량 및 단위를 바로 편집하고 아래 **설정 저장**을 누릅니다. 책별 고급 옵션은 각 행의 **세부 설정**에서 펼칠 수 있습니다.

<b>우선순위:</b> 숫자가 높을수록 먼저 고려합니다. (기본 3)

<b>주입 예산:</b> 책 한 권에 허용할 최대 토큰 수.

<b>상시 주입 우선 보호:</b> 파란불을 먼저 챙기고 싶을 때 체크. (기본 꺼짐)

책마다 원하는 값을 정한 뒤 저장하세요!

<b>예를 들어 전체 월드 인포 예산이 8,000토큰이라면?</b>

- <b>👤 캐릭터 설정:</b> 우선순위 5 / 전체 예산 공유
- <b>🌍 세계관:</b> 우선순위 4 / 전체 예산 공유
- <b>📕 메모리북:</b> 우선순위 3 / 최대 2,000

중요한 책부터 고려하도록 정해 주는 예시입니다. 2,000토큰은 무조건 채워 주겠다는 뜻이 아니라 <b>최대치</b>예요.

<b>예산 방식은 네 가지!</b>

<img src="assets/readme/final/ko/ko-medium-stlo-modes-440.svg" width="440" alt="로어북 주입 예산 방식" />

- <b>개별 제한 없음:</b> 다른 책과 전체 예산 공유
- <b>전체 월드 정보 예산의 비율 (%):</b> 전체 8,000의 25% → 최대 2,000
- <b>최대 컨텍스트 크기의 비율 (%):</b> 모델의 전체 컨텍스트 대비 상한 설정
- <b>직접 토큰 수 지정:</b> 원하는 최대 토큰 수 직접 입력

1. 상시 주입도 기본적으로 전체/책별 예산 안에 들어가야 합니다. 우선 보호는 예산을 무시하는 기능이 아닙니다.
2. 기존 '예산 무시' 항목은 전체/책별 예산의 예외로 유지됩니다. Jev 적용 책에서는 Jev 총예산에 포함되며, Outlet은 Jev 총예산에서 제외됩니다.
3. 저는 메모리북의 넥서스(Nexus)와 메모리(Memory)에 쓸 예산을 합쳐 100으로 잡고, 그중 메모리 로어북에 50% 정도를 배정합니다. 기억 외의 로어가 있다면 별도로 조절하시는 것이 좋습니다.

<details>
<summary>💡 예산 설정을 더 알고 싶다면</summary>

비율은 1\~100%, 직접 토큰 수는 양의 정수입니다. 상시 주입 우선 보호는 모든 책에 공통 적용됩니다. 순서, 무작위 제외, 그룹 설정은 ⑤ 참고. Jev를 쓰지 않는다면 기존 키워드/벡터 호출을 그대로 사용합니다.
</details>

---

## ② Jev 연결하기 (예산 관리만 쓸 거라면 패스)

> 과거: “다시는 중요한 결정을 혼자 내리지 않겠다.”
>
> 현재: “그때 약속해 놓고, 왜 또 나한테 숨겼어?”

정확히 같은 키워드가 없어도 Jev가 그 약속이 지금 장면에 필요한지 판단합니다.
<b>왜 Jev 키는 직접 연동할 수 없고 나노GPT만 되나요?</b><br />이 포크에서는 Jev를 나노GPT 구독 전용 경로로만 사용할 수 있습니다. Jev 키를 직접 연동하려면 별도 서버 플러그인까지 설치해야 하는데요… 제가 귀찮았습니다아… <br />실리가 언젠가… 플러그인 없어도 되도록 업데이트해주길… 🦥

<b>1. 현재 캐릭터에서 Jev 켜기</b>

확장 메뉴 → <b>🦥 로어북 예산 관리기</b> → <b>Jev 호출</b>

<img src="assets/readme/final/ko/ko-medium-jev-settings-v12-440.svg" width="440" alt="Jev 기억 호출 설정" />

- 현재 캐릭터 이름 오른쪽 스위치를 켭니다. 새 캐릭터는 기본 꺼짐입니다.
- 공통 설정에서 연결 프로필과 Jev 전체 주입 예산을 지정합니다.
- 검토 범위를 선택하고 아래 **설정 저장**을 누릅니다.

<b>처음엔 나머지 설정을 그대로 두셔도 됩니다!</b>

<details>
<summary>💡 나노GPT 연결 프로필 준비하기 (이미 있다면 패스)</summary>

기존에 사용 중인 구독 전용 Custom 연결 프로필이 있다면 그대로 선택하시면 됩니다.

- 나노GPT API 키의 Billing → Subscription only 설정
- 실리태번 API 연결 → Chat Completion → Custom (OpenAI-compatible) 선택
- 아래 주소와 API 키 입력 → 연결 프로필 저장

```txt
https://nano-gpt.com/api/subscription/v1
```

실리태번의 기본 NanoGPT 연결 프로필이 아닌 Custom 연결 프로필을 사용합니다. 메인 롤플 모델을 변경할 필요는 없습니다.
</details>

<details>
<summary>💡 캐릭터마다 적용되나요?</summary>

1:1 채팅은 캐릭터마다 Jev를 켜고 끌 수 있습니다. 연결 프로필, 총예산, 검토 범위, 고급 설정은 공통입니다. 그룹 채팅은 책별로 사용 여부를 정합니다. 특정 책에 기존 검색 방식을 쓰려면 **예산 관리**에서 해당 행의 **세부 설정**을 열고 **Jev 제외**를 선택하세요.
</details>

<b>2. 제브에게 어떤 기억을 보여 줄까?</b>

- <b>전체 로어북 항목 (기본값): </b>기존 검색에서 놓친 기억도 판단 (인풋 토큰이 가장 큼)
- <b>벡터/키워드 검색 후보:</b> 기존 검색에 잡힌 기억만 판단 (벡터를 쓰면 벡터 비용이 나가지만 인풋 토큰은 적어짐)
- <b>입력량에 따라 자동 전환:</b> 예상 입력량이 56,000토큰 이하면 전체를, 넘으면 검색 후보에 장기 기억 등의 단서를 보강해 판정합니다. 벡터 검색을 쓸 수 없거나 후보가 없으면 전체를 판정합니다.

처음에는 전체 로어북 항목으로 쓰세요. 로어북이 정말 커졌을 때만 ⑥의 자동 전환을 고려해 보세요.

<b>Jev가 읽을 로어의 양이 아니라, 골라낸 로어를 주입할 최대 토큰 수입니다.</b><br />Jev 적용 책의 상시 주입 로어도 포함하며 전체 월드 인포 예산과 책별 예산도 함께 적용합니다.
<details>
<summary>🧮 예산은 어떻게 적용될까?</summary>

전체 월드 인포 예산, 책별 예산, Jev 총예산을 모두 만족해야 합니다. 책별 최대치는 우선 배정의 기준이며 남는 공간은 공유합니다.

예를 들어 Memory의 최대 3,000토큰 중 파란불에 2,000토큰을 썼다면 추가 기억은 최대 1,000토큰입니다. 전체 예산과 Jev 예산도 충족해야 합니다. 기본은 전문 주입이며 부분 주입을 사용해도 전문 기준 예산은 그대로입니다.

후보가 너무 많아 모델 또는 인풋 한도의 예산을 초과하게 되면 요청을 나누어 처리합니다. 선택된 로어도 실제 발동과 주입 조건을 통과해야 롤플 모델에 들어갑니다.
</details>

<b>🎁 보너스 스위치 (선택 사항입니다)</b>

지금 장면에 필요한 기억 말고도 예전의 장난, 별명, 오래된 추억이 불쑥 떠오르면 재밌지 않을까? 싶어서 넣은 기능입니다.

Jev 호출 → <b>Jev 고급 설정</b> → 🎁 <b>보너스</b> 행 오른쪽의 스위치 켜기 → <b>설정 저장</b>.

<img src="assets/readme/final/ko/ko-medium-stlo-bonus-440.svg" width="440" alt="Jev 고급 설정에서 보너스 켜기" />

<b>Jev가 지금 장면에 재미나 의외성을 더할 기억도 함께 찾습니다.</b>

- 기본 꺼짐. 취향에 따라 켜세요!
- 오래된 별명이나 둘만의 농담처럼 장면을 더 재미있게 만들 기억도 함께 고려합니다.
- 캐릭터와 상황에 어울리는 기억을 고릅니다.

무작위 추첨이나 별도의 추가 슬롯이 아닙니다. 선택 기준을 넓히는 옵션일 뿐이고 기존 예산 규칙이 똑같이 적용됩니다.

---

## ③ 다시 롤플! 궁금할 때만 호출 결과 확인하기 (통제광 전용)

<b>로어북 예산 관리기 → 검색 결과</b><br />또는 호환 챗탑바의 메모리북 옆 ⚖️ 아이콘

<b>Jev를 쓴다면?</b>

<img src="assets/readme/final/ko/ko-medium-jev-report-v12-440-blue.svg" width="440" alt="Jev 검색 결과" />

- <b>실행 요약</b>에서 최근 상태와 소요 시간, 판정 완료 → Jev 선택 → 예산 내 선택 → 실제 발동 순서의 항목 수를 확인합니다.
- <b>Jev 주입 예산 사용량</b>에서 사용량과 잔여량, 상시 항목과 추가 발동 항목이 각각 사용한 토큰을 확인합니다. 수치는 원문 전체 기준 추정치입니다.
- <b>실제 RP 주입</b>에서 이번 롤플 프롬프트에 들어갔는지, 들어가지 않았는지, 확인할 수 없었는지 확인합니다.
- <b>발동한 기억</b>에는 제목, 소속 로어북, 계측된 토큰 수가 표시됩니다. 제목을 눌러 원문을 읽을 수 있습니다.

발동한 기억 아래에는 **기억 검색 비교** 버튼이 있습니다. 그 아래의 상세 영역을 펼치면 Jev AI 사용량, 로어북별 예산, 최근 실행 기록, 후보·예산 판정, 부분 주입, 기술 진단 정보를 확인할 수 있습니다.

<b>Jev를 안 쓴다면?</b>

<img src="assets/readme/final/ko/ko-medium-stlo-budget-report-440-blue.svg" width="440" alt="Jev 미사용 예산 검사 결과" />

같은 버튼으로 최근 로어북 예산 보고서를 엽니다. 발동된 로어와 예산 때문에 제외된 항목을 확인하고 책별 예산도 살펴볼 수 있습니다. 예산 검사 기록이 있을 때 사용할 수 있습니다.

<b>이번 롤플에 진짜 들어갔는지도 보고 싶다면?</b>

호환 월드인포인포(.13 이상)를 같이 쓰세요. 주입 확인 근거와 동일 본문의 토큰 계측을 공유합니다. 근거가 없으면 미계측으로 남아요.

### 기억 검색 비교

**검색 결과**에서 **기억 검색 비교**를 열면 최근 대화의 마지막 메시지가 인용되고 현재 사용 중인 방식이 표시됩니다. 비교 조건을 펼치면 전체 대화 범위, 활성 로어북, 저장된 예산과 나노GPT 구독 연결 프로필을 볼 수 있습니다. 두 가지 이상 선택하면 실행할 수 있고, 버튼에서 선택한 방식의 수를 확인할 수 있습니다. 실행 가능한 Jev 방식은 화면에 표시된 대화와 적격 로어를 선택한 프로필로 전송할 수 있습니다. 실행을 취소하거나 실패한 방식만 다시 시도할 수 있습니다.

SillyTavern 1.19.1에서 기본 벡터·키워드 검색은 채팅 발동 상태를 변경하거나 다른 확장에 이벤트를 보낼 수 있습니다. 비교에서 기본 검색과 Jev의 검색 후보 방식을 실행할 수 없습니다. Jev의 전체 항목 방식은 실행할 수 있습니다. 자동 전환에서 전체 항목 경로를 선택하면 실행할 수 있고, 요청 조건이 같으면 같은 응답을 재사용합니다. 그룹에서는 Jev를 켜 둔 로어북에 적용됩니다.

비교에 사용하는 입력과 결과 단계, 현재 호스트의 조건을 확인할 수 있습니다. [비교 기능 상세](docs/memory-comparison.md)

비교 표에는 방식별로 열이 생깁니다. 위쪽에서 선택된 기억 수, 원문 토큰 수, 소요 시간을 보고 아래쪽에서 각 방식이 기억을 선택했는지와 전문 기준 예산에 들었는지 확인합니다. 항목의 제목을 누르면 원문이 열립니다. **차이만 보기**를 켜면 완료된 모든 방식이 공통으로 고른 기억을 숨깁니다. 방식별 API 토큰과 요청 횟수는 계측값이 있을 때 표시됩니다. 비교는 실행 버튼을 눌렀을 때만 진행되며 롤플 답변을 생성하지 않습니다. **이 방식 사용하기**를 누르면 **Jev 호출** 탭에서 캐릭터 및 공통 설정의 변경 범위를 확인한 뒤 저장할 수 있습니다. 그룹에서 Jev 사용 여부는 각 로어북 설정을 따릅니다.

<details>
<summary>💡 보고서를 더 자세히 읽고 싶을 때</summary>

**Jev AI 사용량**을 펼치면 입력·출력 토큰, 요청 횟수, 소요 시간을 볼 수 있습니다. 책별 전문 기준 한도, 사용량, 잔여량과 발동 및 탈락 수는 로어북별 예산에서 확인합니다. 최근 기록에는 완료하거나 취소한 실행이 최대 8회 표시됩니다. 후보·예산 판정, 사용한 경우의 부분 주입, 기술 진단 정보도 각각 펼쳐 볼 수 있습니다.

Jev를 끄면 일반 예산 검사 보고서가 열립니다. Jev 사용량이나 최종 RP 주입량을 표시하지 않습니다.

Jev가 읽은 입력, 전문 기준 예산, 실제 RP에 들어간 개별 본문 토큰은 서로 다른 숫자예요. 공급자 보고값과 호스트 추정값은 다르며 캐시 토큰은 중복 더하지 않습니다. 미계측은 0이 아니고 청구액을 확정하지 못합니다. 보고서를 여는 데 새 AI 요청은 없습니다.

특수 발동 규칙은 그대로이며 비활성 항목은 판정하지 않습니다. 저장된 원문이나 발동 설정을 변경하지 않아요.
</details>

---

## ④ 책마다 벡터 검색 민감도 조절하기 (선택 사항)

로어북 예산 관리 → 해당 책 → <b>고급 설정 → 벡터 유사도 임계값</b>.

<img src="assets/readme/final/ko/ko-medium-stlo-advanced-440.svg" width="440" alt="책별 고급 설정" />

<b>임계값 설정</b>

- <b>낮게:</b> 좀 더 폭넓게
- <b>높게:</b> 더 비슷한 내용만
- <b>빈 칸:</b> 실리태번 전체 설정값 사용

0\~1 사이에서 지정하고 저장하세요. 실리태번 벡터 저장소 설정이 필요합니다.

<details>
<summary>💡 책마다 다른 값을 쓸 경우</summary>

같은 값은 한 번의 벡터 검색으로 처리합니다. 다른 값은 검색을 나눠 중복을 제거하고 결과를 번갈아 합칩니다. 전체 검색 최대 개수 한도는 공유합니다. 별도의 벡터 토큰 예산은 생기지 않으며 요청이 늘면 비용과 시간도 늘 수 있습니다.
</details>

---

## ⑤ 순서 조정, 무작위 제외, 그룹 채팅 (선택 사항)

기본 예산 관리에 익숙해진 뒤 필요한 분만 설정하세요!

<b>🎛️ 책의 순서를 더 조절하고 싶다면</b>

고급 설정 → 순서 조정 사용

−10,000\~+10,000 <br />양수는 먼저, 음수는 나중에 처리합니다. 값이 너무 크면 우선순위 구간을 넘어갈 수 있으므로 작은 값부터 쓰세요. 그룹 채팅에서만 적용하도록 선택할 수도 있습니다.

<b>🎲 같은 로어만 반복해서 선택된다면</b>

로어북 예산 관리기 → **예산 관리** → 책의 행에서 상한이 있는 예산 방식 선택 → **세부 설정** 열기 → <b>예산 초과 시 항목을 무작위로 제외</b> 켜기.

무작위 제외는 이미 발동한 항목의 예산 처리 순서를 섞는 기능입니다.

상시 주입 우선 보호가 꺼져 있고 Jev도 적용되지 않은 책은 파란불도 무작위 제외 대상이 됩니다.

상시 주입 우선 보호를 켜거나 해당 책에 Jev를 적용하면 파란불 순서는 유지하고, 기존 방식으로 발동한 일반 항목만 섞습니다. Jev가 고른 항목은 판정 순서를 유지합니다.

<b>🎭 그룹 채팅에서 발언 캐릭터마다 다르게</b>

책 카드 → 그룹 채팅 설정 → 캐릭터 추가 → 우선순위와 순서 지정 <br />지정한 캐릭터가 발언할 때만 사용하도록 체크할 수 있습니다.

별도 지정이 없는 캐릭터는 책의 기본 설정을 따릅니다. 발언 캐릭터 제한을 켰는데 지정된 캐릭터가 없으면 그룹 발언에서 책이 제외됩니다. 1:1은 일반 설정을 따릅니다.

저장된 로어의 주입 위치나 발동 조건은 변경하지 않습니다. 다만 이번 생성에서 적용되는 처리 순서와 주입 순서에는 영향을 줄 수 있습니다.

---

## ⑥ Jev 고급 설정과 실제 판정 방식 (제대로 공부하고 싶은 사람만)

<b>1. Jev의 기본 설정 (잘 된다면 그대로!)</b>

기본값부터 알아 두면 고급 설정을 이해하기 쉽습니다.

- <b>사용 모델:</b> TypeSafe Jev 1.14
- <b>최근 메시지 수:</b> 시스템 메시지를 제외한 20개
- <b>메시지/로어 글자 제한:</b> 0 (원문 전체를 읽음)
- <b>Jev 전체 주입 예산:</b> 10,000토큰
- <b>판정 대상:</b> 전체 로어북 항목
- <b>기본 판정 성향:</b> 균형
- <b>🎁 보너스:</b> 꺼짐
- <b>부분 주입 (실험):</b> 꺼짐

판정 성향은 엄격/균형/관대 중에서 선택하거나 사용자 프롬프트를 사용할 수 있습니다. 프롬프트는 이름을 정해 저장, 복제, 가져오기, 내보내기가 가능해요.

<b>2. Jev는 대체 뭘 읽고, 어떻게 기억을 고를까?</b>

<b>① 먼저 읽습니다.</b><br />최근 대화 + 상시 주입 배경 + 판정 대상 로어의 원문을 Jev에 보냅니다. 활성화된 로어북의 판정 가능한 항목만 대상이고, 비활성 항목은 제외합니다.

<b>② 지금 필요한 로어를 고릅니다.</b><br />Jev가 후보 하나하나를 보고 이번 장면에 포함할지 제외할지 판단합니다. 선택된 로어의 관련성 점수도 반영합니다.

<b>③ 예산에 맞게 추립니다.</b><br />상시 주입 로어의 토큰을 먼저 계산하고, 남은 예산을 관련성에 따라 배분합니다. 실리태번 전체 월드 인포 예산, 책별 예산, Jev 전체 주입 예산을 모두 지킵니다.

<b>Jev가 읽는 분량과 실제 주입할 분량은 별개입니다!</b>

글자 제한으로 Jev에게 로어의 일부만 보여 주더라도 예산은 선택된 로어의 원문 전체를 기준으로 계산합니다. 기본적으로 원문 전체를 주입하며, 부분 주입 기능을 켠 경우에만 발췌할 수 있습니다.

<b>3. 로어북이 너무 커졌다면? Jev 판정 대상과 벡터 검색</b>

<b>전체 로어북 항목 (기본값)</b><br />Jev 대상 책의 일반 월드 인포 벡터 검색을 대체하고 모든 적격 로어를 판정합니다. 기존 검색에서 놓친 기억도 볼 수 있어요.

<b>벡터/키워드 검색 후보</b><br />기존 검색에 걸린 로어만 Jev가 판정합니다. 추가 로컬 스캔 1회로 후보를 좁히지만 벡터 검색을 다시 실행하지는 않습니다.

<b>입력량에 따라 자동 전환</b><br />Jev 검토 범위에서 선택하면 전체를 읽을지, 검색 후보를 보강해서 읽을지 자동으로 결정합니다.

<img src="assets/readme/final/ko/ko-medium-stlo-auto-threshold-440.svg" width="440" alt="자동 전환 기준 설정" />

자동 전환 기준(예상 입력 토큰)의 기본값은 <b>56,000</b>입니다.

- 기준 이하: 전체 로어북 항목 판정
- 기준 초과: 검색 후보 + 검색에서 놓쳤을 수 있는 기억 후보 판정
- 벡터 검색을 쓸 수 없거나 적격 후보가 없음: 전체 판정

<details>
<summary>💡 검색에서 놓친 기억을 어떻게 보강하나요?</summary>

오래된 약속, 습관, 비밀 같은 단서가 있는 기억이나 짧은 기록을 추가로 후보에 넣습니다. LT(장기 기억)/NPC로 명시된 항목, 구체적인 제목이나 키워드가 일치하는 항목, 같은 채팅에서 출처 위치로 최근 여부를 비교할 수 있는 기억(최대 3개)도 고려합니다.

UID나 목록 순서만으로 최근 기억이라고 판단하지는 않습니다.

이렇게 추가한 후보도 Jev의 판정과 세 예산을 똑같이 적용받습니다. 별도의 AI 판정 단계나 벡터 검색은 추가되지 않습니다. 모든 적격 항목이 후보가 되면 보고서에는 전체 판정으로 표시합니다.

단서가 없는 긴 기억은 놓칠 수 있고, 짧은 기록이 많으면 비용이 전체 판정과 비슷할 수 있어요. 자동 전환 기준은 예상 입력량이지 주입 예산이 아닙니다.
</details>

<details>
<summary>💡 기존 벡터 검색은 모두 사라지나요?</summary>

아니요! Jev에서 제외한 책과 채팅/데이터뱅크/파일 벡터는 기존 설정을 유지합니다. 특수 벡터 항목에 기존 검색이 필요한 책은 그 검색도 보존될 수 있습니다.
</details>

<b>4. 긴 기억이 통째로 들어가는 게 부담스럽다면? 부분 주입 (실험)</b>

긴 사건 기록에서 필요한 원문 문단만 골라 넣는 기능입니다. 새로 요약해서 저장하거나 기존 로어를 수정하는 기능은 아니에요.

Jev 호출 → Jev 고급 설정 → <b>부분 주입 (실험)</b> 행 오른쪽의 스위치 켜기 (기본 꺼짐)

<details>
<summary>💡 어떤 기억에 적용되나요?</summary>

아래 조건을 모두 충족하는 긴 기억에만 적용합니다.

- 내장 판정 프롬프트 사용
- 메시지/로어 읽기 제한 없음
- Timeline/Scene/Result 구조가 분명한 적격 기억

기존 Jev 요청 안에서 원문 전체와 안전한 문단 발췌를 선택지로 제시합니다. 원문 전체도 항상 선택할 수 있고 새 AI 요청은 추가하지 않습니다.

판정이 불확실하거나 원문이 바뀌었거나 선택이 유효하지 않으면 원문 전체를 유지합니다. 발췌할 때는 원문 문단을 골라 생략된 부분을 표시합니다.
</details>

<details>
<summary>💡 발췌하고 남은 예산에 다른 기억을 더 넣나요?</summary>

아니요. 발동, 재귀, 예산 검사를 원문 전체 기준으로 먼저 끝냅니다. 발췌로 공간이 남아도 다른 로어를 추가로 넣지 않습니다. 저장된 원문 역시 그대로 유지합니다.

확장 자체의 추정치와 요청 크기 조건에 맞는 발췌만 제안합니다. 보고서에 표시되는 줄인 문자 수는 실제 토큰 절감량이 아닙니다.
</details>

<b>토큰이 무조건 절약되는 것은 아닙니다.</b>

Jev가 발췌를 판단하기 위해 추가 정보를 읽어야 하고, 결과적으로 발췌하지 않을 수도 있어요. 중요한 기억의 품질이 우선이라면 꺼 두세요.

<b>5. 그 밖에 알아 두면 좋은 것</b>

<details>
<summary>기존 로어의 특수 발동 규칙은 어떻게 되나요?</summary>

다음 규칙은 그대로 유지합니다.

- 상시 주입(파란불)
- Outlet, 사이드 프롬프트, 명시적 활성화 지시
- Sticky, Cooldown, Delay, 재귀 전용
- 캐릭터 및 생성 유형 제한

재귀 스캔에서 이미 다른 로어를 발동시킨 항목이 최종 예산에서 제외되더라도 앞선 발동 효과가 모두 취소되는 것은 아닙니다.
</details>

<details>
<summary>로어가 많거나 오류가 발생하면 어떻게 하나요?</summary>

<b>후보가 많을 때:</b> 최근 대화와 배경 같은 공통 맥락을 공유하는 여러 요청(배치)으로 나눠 판정하고, 결과를 합쳐 최종 주입량을 정합니다.

<b>공통 맥락이 너무 클 때:</b> 후보 하나도 넣을 수 없다면 읽기 범위를 줄여 다시 시도하세요.

<b>후보가 0개일 때:</b> 정상 결과일 수도 있습니다.

<b>토큰 계산용 미리보기:</b> Jev를 호출하지 않습니다.

<b>재시도:</b> 실패한 배치만 다시 요청합니다.

<b>답변 취소:</b> 답변 취소를 선택하거나 복구할 수 없는 오류가 발생하면 롤플 답변도 생성하지 않습니다. 기존 키워드 호출 방식으로 자동 대체하지 않습니다.
</details>

<details>
<summary>최근 주입 계산에서 더 자세히 볼 수 있는 정보</summary>

- <b>판정 및 발동:</b> 판정 대상 수, 미판정 수, Jev 선택 수, 예산 내 선택 수, 실제 발동 수, 예산 제외 수
- <b>자동 전환:</b> 예상 입력량, 후보 선정 경로, 추가한 기억 후보 수 (사용 시)
- <b>부분 주입:</b> 발췌 질문 수, 선택 수, 최종 적용 수, 줄인 문자 수 (사용 시, 토큰 수는 아님)
- <b>AI 사용량:</b> 요청 배치 수, 요청 시도 입력량 추정치, 공급자 보고 입력/출력/캐시 읽기/쓰기 토큰 (있는 경우)
- <b>기타:</b> 읽기 제한 적용 여부와 소요 시간
</details>

---

## 🧩 함께 쓰면 좋은 확장

[게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

넥서스와 메모리, <b>두 가지 로어북으로 나눠 기억을 수집하는 확장</b>입니다.<br />게으른 사람에게 최적화되어 있습니다.

<b>로어북 예산 관리기와 어떤 호환?</b><br />게으름뱅이 메모리북이 저장해 둔 기억 로어북에 책별 예산과 우선순위를 지정할 수 있습니다. Jev까지 사용하면 지금 장면에 필요한 과거 사건을 골라 호출할 수 있습니다.

[게으름뱅이 월드인포인포 / WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)

채팅 화면에 떠 있는 책 버튼으로 <b>이번 답변에 실제로 주입된 로어와 발동 이유</b>를 확인하는 확장입니다.<br />로어 인사이트에서는 로어북별 토큰과 확인된 제외 이유도 볼 수 있습니다.

<b>로어북 예산 관리기와 어떤 호환?</b><br />게으름뱅이 인포인포에서는 예산 관리기의 Jev가 고른 항목 중 실제 주입이 확인된 로어를 🔮로 표시합니다. <br />로어 인사이트에 선택 점수, 후보 경로, 예산 통과를 보여 주고, 동일한 개별 토큰 계측과 실제 주입 근거를 STLO 보고서에도 전달합니다.

[로어북 매니저: 게으름뱅이 / Lorebook Manager (Sloth)](https://github.com/AmbasaS2/lore-manager#korean)

로어북을<b> 별도의 플로팅 창을 통해</b> 가독성 좋게 읽고 관리할 수 있는 확장입니다.<br />모바일에서도 쉽게 로어 항목을 찾아낼 수 있습니다.

<b>로어북 예산 관리기와 어떤 호환?</b><br />어떤 로어를 얼마나 주입할지는 예산 관리기가, 저장된 내용을 읽고 관리하는 일은 로어북 매니저가 담당합니다.
[실리태번 로어북 4종 연동 사용설명서](docs/four-extensions-guide.md#한국어-안내)

다만 모든 연동은 <b>선택 사항</b>이며, 로어북 예산 관리기는 단독으로도 사용할 수 있습니다!

---

#### 📋 원작 및 라이선스

원작: [STLO 원작 저장소](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering). [AGPL-3.0 라이선스](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/blob/main/LICENSE).

Copyright © 2026 AmbasaS2<br />Licensed under the GNU Affero General Public License v3.0.

---

<details>
<summary>📌 호환성, 저장 및 기술 참고</summary>

**함께 검증한 버전 (2026-11-30):** 실리태번 1.19.1 / Chromium (PC 및 모바일 폭 390px), STLO 2.2.4-ambasa.13, 월드인포인포 1.7.1-ambasa.22, 로어북 매니저 1.4.85-ambasa.103. [통합 안정성 검증과 한계](https://github.com/AmbasaS2/lore-manager/blob/main/docs/sloth-suite-stability-20261130.md)를 참고하세요. STLO와 매니저의 버전 표기 갱신은 검증한 기능 수정 이후에 이루어졌습니다. 모의 AI 및 벡터 응답으로 검증했으며 실제 Safari/Termux, 기기 간 동시 저장은 보장하지 않습니다. 이후 STLO .14의 다국어 표시 수정은 정적 검사 및 격리된 JavaScript 테스트로 검증했으며, 위 통합 실행 검증에 포함된 것은 아닙니다([PR #15](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/pull/15)).


- Jev와 로어북별 예산 트리밍에는 `WORLDINFO_SCAN_DONE`이 필요합니다. 해당 이벤트가 없는 버전에서는 최종 프롬프트 문자열 제거를 대체 수단으로 사용하지 않습니다. 이벤트가 없는 구버전에는 안전하지 않은 사전 스캔 대체 제한을 적용하지 않고 기존 실리태번 동작을 유지합니다.
- STLO 2.x부터 이전 버전의 '균등 정렬' 강제 확인은 제거되었습니다. 기존 가이드에는 이전 버전의 동작이 설명되어 있을 수 있습니다.
- 로어북별 설정은 기존 로어북의 `stlo` 데이터에 저장하고, 상시 주입 우선 보호, 캐릭터별 Jev 사용 여부, Jev 전체 주입 예산과 연결 프로필 ID는 확장 설정에 저장합니다. 설정 저장 버튼을 눌러 변경 사항을 반영합니다. 전에 설정한 책이 기본값으로 열린다면 바로 저장하지 말고 월드 정보 편집기에서 책을 불러온 후 다시 확인하세요.
- 원본과 포크를 동시에 활성화하지 마세요. 전환 전 로어북 파일을 백업하세요.

- 기존 `/stlo <로어북 이름>` 명령어도 사용할 수 있습니다. 캐릭터 연결 책 필터와 모든 로어북 보기는 추가 목록만 바꾸며 책의 연결은 변경하지 않습니다.
- Jev는 선택 기능이며 기억을 새로 만들거나 저장하지 않습니다. 최근 대화, 적격 배경 및 후보 원문은 나노GPT에 전달되며, 구독 사용량과 공급자 한도가 적용됩니다. [나노GPT 지원 안내](https://nano-gpt.com/support)
- 요청 계획은 묶음당 56K, 공통 맥락 + 질문 하나당 28K 추정 토큰을 사용합니다. 실제 공급자 한도를 초과할 수 있으며 일반 오류의 재시도에는 사용자 선택이 필요합니다.
- 더 자세한 기술 기록: [자동 전환](docs/jev-adaptive-coverage.md), [부분 주입](docs/jev-partial-injection.md), [계측 규칙](docs/memory-metrics-contract-v1.md), [원작 가이드](guides/)
- [원본과 포크의 과거 코드 비교](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/compare/c593986c315c60292f8f4b888d1fdda65517ba6c...3ca62a5f98168cad03a6080104cb9f3a45345958)

</details>

---

## 🙏 Credits, Original Documentation & License

- **Original ST Lorebook Ordering:** [aikohanasaki](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering)
- **SillyTavern-MemoryBooks:** [STMB](https://github.com/aikohanasaki/SillyTavern-MemoryBooks) and the original [STMB + STLO guides](guides/).
- **Original documentation:** [upstream README](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering), [translated readmes](readmes/), [guides](guides/). These document the upstream extension and may not reflect this fork's new controls.
- **Version history:** [Changelog](CHANGELOG.md) (fork and upstream changes).
- **Fork modifications and documentation:** AmbasaS2.
- **Decision model:** [TypeSafe Jev 1.14 via NanoGPT](https://nano-gpt.com/models/decisions/typesafe/jev-1.14).
- **License:** [GNU Affero General Public License v3.0](LICENSE). Original author attribution, license, and upstream history are retained.

Copyright © 2026 AmbasaS2. Licensed under the GNU Affero General Public License v3.0.

Thank you to the original STLO creator and contributors for making this work possible.
