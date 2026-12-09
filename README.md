<a name="english"></a>

# ⚖️ Lorebook Ordering (Sloth)

[English](#english) / [한국어](#korean) | [Four-extension guide / 4종 연동 설명서](docs/four-extensions-guide.md)

## ⬇️ Install Lorebook Ordering

[Download on GitHub](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

```txt
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

This fork uses the same internal identifier as upstream STLO.<br />Please remove the original extension before installing this one.<br />(Do not run them at the same time!)

## Who is this extension for? ✍️(◔◡◔)

- 📚 Anyone frustrated that character settings, world lore and memory lorebooks compete for the same token budget
- 🧮 Anyone who wants to set per-book priorities and token limits so the important books are considered first
- 🔵 Anyone who hates losing recent memories or essential always-on entries
- 🔮 Anyone who wants the right past event or promise recalled without needing an exact keyword match
- 🎁 Anyone who would enjoy an unexpected callback now and then
- 🔍 Anyone who wants to set a different vector search sensitivity for each lorebook
- 🎭 Anyone who wants different lorebook settings depending on the speaking character in group chats
- 📊 Anyone who wants to see how much budget each book uses and which lore entries activated

## ⚡ Quick start

**Just using budget management?**<br />
Extensions menu to the left of the input box → Lorebook Budget Management → Budget.<br />Raise the priority score of important books, limit books that use too many tokens, and save.

**Want to use Jev too?**<br />
Jev recall → enable the current character → set the connection method and total injection budget → Save Settings.<br />Leave the remaining options at their defaults and try RP. Budget management also works without Jev.

<p align="left"><img src="assets/readme/stlo-guide/en/menu.svg" alt="Extensions menu" width="480" /><br /><sub>Select <b>Lorebook Budget Management</b> from the Extensions menu</sub></p>

## 📖 How to use

Use three tabs in one manager:

- **Budget:** which books to prioritize and how much to include.
- **Jev recall:** let AI choose lore that fits the scene.
- **Search results:** see what was selected and how much budget was used.

### ① Set a budget for each lorebook (no Jev required!)

Extensions menu → **Lorebook Budget Management → Budget** → Linked books appear automatically; add others if needed

Linked books for the current character appear automatically. Add other books at the bottom if needed.<br />
Edit the priority score and maximum injection below each book name, then save.

<details>
<summary>💡 Managing the book list</summary>

- Group chats automatically show linked books of their members. Lists saved for other characters and the selected World Info editor book do not carry over.
- The add picker defaults to active global, chat and persona books. Show all lorebooks expands only the picker.
- Manually added books remain in the current character's or group's list after saving. Linked books cannot be removed or reset.
- X resets and removes a manually added, non-linked book from this list. The original lore, links and shared Jev settings remain.
- Drag ≡ to change only the displayed list order, not the priority score or actual injection order.

</details>

<p align="left"><img src="assets/readme/stlo-guide/en/budget-manager.svg" alt="Lorebook budget management" width="480" /></p>

**Priority score:** Higher scores are processed first (5 highest, 1 lowest; default 3); see i for help.<br />Edit priority score and maximum injection directly below the lorebook name.

**Overall budget:** The Budget tab now shows the current RP context and lets you adjust SillyTavern's shared World Info percentage and token cap directly. Changes apply immediately to the native settings; 0 removes only the token cap.

**Injection budget:** The maximum number of tokens allowed for one book.<br />Choose No individual limit or Ignore budget to hide the number field.<br />Percentage modes show the converted token amount.

**Always-on entry management:** Set independently for each lorebook under Advanced settings.

**🔵 Want to keep recent memories and key facts from being dropped?**

Blue-light entries are set to be always active, such as Core, Current and the latest completed Scenes in Memory Books by default.

Budget → Advanced settings for a book → Always-on entries

<p align="left"><img src="assets/readme/stlo-guide/en/always-on-settings.svg" alt="Always-on entry settings" width="480" /></p>

Choose one option. **Default (no extra protection)** preserves native behavior. Books previously using the enabled global default retain protection until changed individually.

**🔵 Protect first**

Give always-on entries priority within the budget.<br />
They can still be dropped if the budget is too small.

Use this when you want to stay within the budget.

**🔵 Guarantee injection**

Keep eligible always-on entries even if the budget is exceeded.<br />
Their tokens still count toward the budget.

Use this when preserving important memories matters more than adding optional lore.

**🔵 Exclude from budget**

Keep eligible always-on entries without deducting their tokens from the World Info or book budget.<br />
The regular lore budget remains available.

Use this when you want to preserve recent memories and still recall older ones.

**💡 What if the book budget is 5,000 and always-on lore totals 6,000 tokens?**

<p align="left"><img src="assets/readme/stlo-guide/en/always-on-budget.svg" alt="Always-on budget comparison" width="480" /></p>

Protect first uses available space for whole always-on entries first.<br />
Guarantee injection keeps 6,000 always-on tokens.<br />
Exclude from budget keeps those 6,000 and allows up to 5,000 ordinary tokens, provided the shared budget, Jev and model limits allow it.

<details>
<summary>💡 Budget details</summary>

Whole-book Ignore budget takes precedence.<br />
Original entry-level Ignore budget flags and activation conditions remain unchanged.<br />
Jev's separate cap still applies to its managed entries, except Outlets.<br />
Switching policies can cause sticky/cooldown effects to be re-evaluated once.

</details>

**What if the total World Info budget is 8,000 tokens?**

- **👤 Character settings:** Priority score 5 / shared total budget
- **🌍 World lore:** Priority score 4 / shared total budget
- **📕 Memory book:** Priority score 3 / maximum 2,000

These settings consider important books first. The 2,000 tokens are a **maximum**, not a guaranteed allocation.<br />Start with no individual limit and priority 3 if you like. Limit a book only if it consumes too much of the budget.

**Does one book consume too many tokens?**

Set a maximum directly or as a percentage of the total budget. If a separate limit isn't needed, choose No individual limit.

<p align="left"><img src="assets/readme/stlo-guide/en/budget-modes.svg" alt="Maximum injection options" width="480" /><br /><sub>Close-up of the maximum injection options</sub></p>

- **No individual limit:** Share the total budget with the other books
- **Lorebook budget %:** Set maximum injection as n% of the total lorebook budget shown above.<br />For example, if the total budget is 8,000 tokens, 25% allows at most 2,000 tokens.
- **Max context %:** Set maximum injection as n% of the model's maximum context size.
- **Tokens:** Enter the desired maximum number of tokens directly
- **Ignore budget:** Exempt the book from the shared World Info budget and its individual cap. Only normally activated entries can be injected; Jev-managed entries still count toward the Jev budget (except Outlets). Requires World Info scan support.

> [!IMPORTANT]
> 1. Always-on entries normally need to fit within the total and per-book budgets.<br />Protection does not mean ignoring the budget.
> 2. Existing "Ignore budget" entries remain exempt from the total and per-book budgets.<br />In Jev-managed books they count toward the Jev total budget; Outlet entries are excluded from that total.
> 3. I treat the combined memory-book budget for Nexus and Memory as 100%, and allocate about 50% to the Memory lorebook.<br />If you use lore beyond your memory books, adjust the allocations separately.

<details>
<summary>💡 Want to know more about budget settings?</summary>

Percentages range from 1 to 100%; fixed token amounts must be positive integers.<br />Always-on management is set per book.<br />See ⑤ for order adjustment, random trimming and group settings.<br />If you don't use Jev, normal keyword/vector activation remains in use. Ignore budget changes only STLO settings and scan-local copies, not the saved entry flags. It does not expand the model context. Switching this mode can cause the host to re-evaluate existing sticky/cooldown effects once because its scan-entry hashes change.

</details>

---

### ② Connect Jev (skip this if you only use budget management)

> Past: “I won't make important decisions on my own again.”
>
> Now: “You promised me back then. Why did you hide it from me again?”

Even without an exact keyword match, Jev can judge whether that promise matters in the current scene.

> [!NOTE]
> **Choose your Jev connection method**<br />**Connection profile:** select a saved NanoGPT (subscription or pay-as-you-go) or TypeSafe Custom profile.<br />**TypeSafe direct:** enter your Jev API key → Save key → Test direct connection (optional) → Save settings. The key is kept in SillyTavern's secret store. No separate server plugin is required.

#### 1. Enable Jev for the current character

Extensions menu → **Lorebook Budget Management → Jev recall**

<p align="left"><img src="assets/readme/stlo-guide/en/jev-settings.svg" alt="Jev recall settings" width="480" /></p>

- Turn on the Jev switch to the right of the current character's name. (Off by default for new characters)
- Open Jev connection settings and select the connection method
- Open Jev injection settings and set the total injection budget (tokens) → Save Settings

<p align="left"><img src="assets/readme/stlo-guide/en/jev-connection-methods.svg" alt="Jev connection profile and direct TypeSafe key entry" width="480" /></p>

**You can leave everything else at its default to start!**

<details>
<summary>💡 Prepare a NanoGPT connection profile (skip for direct TypeSafe or if you already have one)</summary>

If you already use a supported NanoGPT Custom profile or a native NanoGPT profile with a saved key on a compatible SillyTavern build, just select it.

- SillyTavern API connection → Chat Completion → Custom (OpenAI-compatible)
- Choose one of the following base URLs and use the corresponding NanoGPT API key → Save the connection profile

| Billing | Base URL | Key setting |
| --- | --- | --- |
| Subscription only | `https://nano-gpt.com/api/subscription/v1` | Billing: Subscription only |
| Standard API (balance may be charged) | `https://api.nano-gpt.com/api/v1` (legacy: `https://nano-gpt.com/api/v1`) | Billing must allow balance spending for pay-as-you-go |

STLO shows which endpoint type each profile uses and does not switch endpoints automatically. Standard API billing depends on NanoGPT key and account settings; set a spending limit if needed.

Native NanoGPT profiles use the standard API and their own saved key; RP provider and forced pay-as-you-go settings are not inherited. On older SillyTavern builds without managed Custom credentials, use a Custom profile.<br />There is no need to change your main RP model.

</details>

<details>
<summary>💡 Does this apply separately to each character?</summary>

In one-to-one chats, Jev can be enabled or disabled for each character.<br />The connection profile, total budget, review scope and advanced settings are shared.<br />In group chats, Jev is configured per book.<br />To keep the regular search method for a particular book, open its Advanced settings in the Budget tab and select Exclude from Jev.

</details>

#### 2. Does recall work well with the defaults?

If so, leave these settings alone!

- Too much reading time or cost → review scope and reading method
- Too few or too many relevant entries → selection style (⑥)
- Want unexpected but entertaining lore too? → Bonus

<details>
<summary>💡 Adjust how much lore Jev reads</summary>

- **All entries (default):** Also assesses memories that normal search missed (uses the most input tokens)
- **Vector / keyword search candidates:** Only assesses memories found by normal search (vector search may incur costs, but Jev uses fewer input tokens)
- **Switch by input size:** Assess all entries at or below an estimated 56,000 input tokens. Above that, supplement search hits with cues such as long-term memories before assessment (assess all entries if vector search is unavailable or there are no candidates)

**Reading method** (shared; overridable in each book's Advanced settings):
- **Full text (default):** Read candidate originals.
- **Summary:** Read titles and existing Summary/Result sections; use full text if absent.
- **Summary, then full text:** Broadly shortlist summaries, then assess shortlisted originals. Native search hits and entries without summaries receive full assessment directly.

Original text remains the basis for injection and budgets. Summary modes may miss details; the automatic switching estimate covers the first pass, and a second pass may add requests.

**Jev request method** (in Jev injection settings):
- **Automatic splitting (default):** Split requests at the 56K-token threshold.
- **Prefer a single request:** Reduce repeated context; use long context only when needed (230K estimated tokens). Longer contexts may be slower or less accurate. TypeSafe direct only; NanoGPT uses automatic splitting.

</details>

> [!IMPORTANT]
> **The Jev total injection budget limits the tokens of the selected lore that can be injected, not how much lore Jev reads.**<br />It includes always-on entries in Jev-managed books, and the total World Info and per-book budgets still apply.

<details>
<summary>🧮 How are budgets applied?</summary>

World Info and per-book limits apply except for explicitly guaranteed or exempt entries. Jev's total budget always applies to its managed entries (except Outlets).<br />Individual book caps serve as preferred allocation targets, and unused space is shared.

For example, if Memory has a maximum of 3,000 tokens and blue-light entries use 2,000, additional memories can use at most 1,000 tokens.<br />The total and Jev budgets must still be met.<br />Full text is injected by default; even with partial injection, budgeting still uses the full original text.

When there are too many candidates to fit the model or input limit, requests are split into batches.<br />Selected lore must still pass actual activation and injection conditions before entering the RP model.

</details>

#### 🎁 Bonus switch (optional)

Wouldn't it be fun if an old joke, nickname or shared memory popped up unexpectedly, alongside the memories needed for the current scene?<br />That's why I added this.

Jev recall → **Advanced Jev settings** → Turn on the switch in the 🎁 **Bonus** row → Save Settings.

<p align="left"><img src="assets/readme/stlo-guide/en/bonus.svg" alt="Bonus settings" width="480" /></p>

**Jev also looks for distinctive lore that could be fun to introduce or recall now, even if unrelated to the current scene.**

- Off by default.<br />Turn it on if you like!
- Considers any lore, such as unusual customs, curious objects, old nicknames or inside jokes, that could make the scene more fun.
- Picks memories that fit the characters and situation.

It is not a random draw or a separate bonus slot.<br />The bonus criterion is independent of Strict, Balanced and Generous. A lore entry can pass either the ordinary criterion or the bonus criterion. The same candidate scope and budget rules still apply.

---

### ③ Back to RP! Check recall results only when you're curious (for control freaks)

**Lorebook Budget Management → Search results**<br />
The ⚖️ shortcut is also available on a compatible Chat Top Bar when WorldInfo Info is not docked there.

**Using Jev?**

<p align="left"><img src="assets/readme/stlo-guide/en/jev-report-mobile.svg" alt="Jev search results example" width="480" /></p>

- **Memory search results:** Check the number of entries at each stage: Assessed, Jev selected, Within budget, Activated.
- **Jev injection budget usage:** Check how many tokens of the configured injection budget were used and how many remain. (Full-text estimate)
- **Jev AI usage:** Expand the details to see input and output tokens, request count and time spent assessing memories.
- **Actual RP injection:** Shows whether activated Jev entries made it into this RP prompt, were excluded or could not be verified.
- **Activated memories:** Check each entry's title, lorebook and measured token count, and open its current saved text.<br />If the text was edited after the run, it may differ from the text at the time.<br />This list includes all activated entries, including always-on entries, so its count can differ from the Jev counts above.

**Not using Jev?**

<p align="left"><img src="assets/readme/stlo-guide/en/budget-report-mobile.svg" alt="Book budgets example" width="480" /></p>

The Search results tab opens the latest lorebook budget report.<br />
The summary shows total activations, additional activations and scan budget exclusions.<br />
Always-on and additional lore appear in separate groups.<br />
Unmeasured tokens are not displayed as zero.<br />
Expand Book budgets and Recent runs for details.<br />
Each book card shows budget tokens used, activations and exclusions.<br />
Unused books are also visible.<br />
Individual limits, remaining tokens and budget exemptions are shown when applicable.<br />
A budget-check record must exist.

**Want to see what actually made it into this RP request?**

Use [WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo) alongside it.<br />
They share injection evidence and token measurements for the same text.<br />
STLO keeps budget statistics, Jev AI usage and recent runs in Search results.<br />
When WorldInfo Info is active, the overlapping lore list and actual-injection details are collapsed by default.<br />
Docking its book in Chat Top Bar removes only the redundant STLO shortcut.<br />
STLO's own menu and report remain available.

<details>
<summary>💡 Want to read the report in more detail?</summary>

Expand the details to see per-book full-text limits, usage, remaining budget, activated and scan-excluded counts, the last eight completed/cancelled runs, candidate and budget decisions, partial injection details (when used), requests, usage and timing.

Without Jev, the ordinary budget-check report opens.<br />It does not show Jev usage or final RP injection totals.

Jev's input, the full-text budget and individual text tokens actually injected into RP are different numbers.<br />Provider-reported usage and host estimates differ, and cache tokens are not counted twice.<br />Unmeasured does not mean zero, and it does not establish the final bill.<br />Opening the report makes no new AI request.

Special activation rules stay in place and disabled entries are not assessed.<br />Saved lore and activation settings are not changed.

</details>

---

### ④ Set vector-search sensitivity for each book (optional)

Lorebook Budget Management → Budget → the lorebook's **Advanced settings → Vector similarity threshold**.

<p align="left"><img src="assets/readme/stlo-guide/en/advanced.svg" alt="Advanced book settings" width="480" /></p>

Advanced settings are grouped into Order and budget, Always-on entries, Jev settings, Vector similarity threshold and Group Chat Overrides. Book-specific reading and always-on choices use standard radio buttons.

**Threshold settings**

- **Lower:** Broader search
- **Higher:** More similar results only
- **Blank:** Use SillyTavern's global setting

Enter a value from 0 to 1 and save.<br />SillyTavern's Vector Storage must be configured.

<details>
<summary>💡 What if different books use different values?</summary>

Books with the same threshold are processed in one vector search.<br />Different thresholds split the search, remove duplicates and merge results in alternating order.<br />The global maximum number of search results is still shared.<br />There is no separate vector token budget, and more requests can increase cost and latency.

</details>

---

### ⑤ Order adjustment, random trimming and group chats (optional)

Get comfortable with the basic budget settings first, and use these only if needed!

#### 🎛️ Want more control over book order?

Budget → the lorebook's Advanced settings → Order and budget → Enable Order Adjustment

-10,000 to +10,000<br />Positive values are processed earlier; negative values later.<br />A large adjustment can cross priority score bands, so start small.<br />You can also choose to apply it only in group chats.

#### 🎲 Keep getting the same entries?

Budget → Select a numeric budget mode in the book's row → Open Advanced settings → Enable **Random trim (drop random entries when over budget)**.

Random trimming shuffles the budget-processing order of already activated entries.

When no always-on protection is enabled and Jev does not apply to the book, blue-light entries can also be randomly trimmed.

When a book has an active always-on protection policy or Jev applies to the book, blue-light entries keep their order, and only ordinary entries activated through the normal method are shuffled.<br />Jev-selected entries retain their assessment order.

#### 🎭 Different settings for each speaking character in a group chat

Book row → Advanced settings → Group Chat Overrides → Add character → Set priority score and order<br />You can also check the option to use the book only when an assigned character is speaking.

Unassigned characters use the book's default settings.<br />If the speaking-character restriction is enabled and no character is assigned, the book is excluded from group replies. One-to-one chats use the ordinary settings.

The saved lore's insertion position and activation conditions are not changed.<br />However, the processing and injection order for the current generation may change.

---

### ⑥ Advanced Jev settings and how decisions actually work (for those who really want to study it)

#### 1. Jev defaults (leave them alone if everything works!)

Knowing the defaults makes the advanced options easier to understand.

- **Model:** TypeSafe Jev 1.14
- **Recent messages:** 20, excluding system messages
- **Message/lore reading limits:** 0 (read the full original text)
- **Total Jev injection budget:** 10,000 tokens
- **Jev candidate source:** All lorebook entries
- **Default selection style:** Balanced
- **🎁 Bonus:** Off
- **Partial injection (experimental):** Off

Choose Strict, Balanced or Generous, or use a custom prompt.<br />Prompts can be named, saved, duplicated, imported and exported.

All three styles apply to eligible World Info entries of any kind, including worldbuilding, characters, locations, rules, objects and past events.<br />Imagine two characters looking for a restaurant in a village they have never visited:

- **Strict:** Only essential lore, such as a rule required to enter the restaurant.
- **Balanced (default):** Also lore that concretely helps the current scene, such as local menus or dining customs.
- **Generous:** Also lore with plausible uses in the natural next scene, such as a nearby market or an interesting local custom.

Bonus applies the same independent criterion in every selection style. It can select unrelated lore if introducing or recalling it now could be entertaining. No fixed recall count is imposed. The existing injection budgets still apply.

#### 2. What does Jev read, and how does it choose memories?

**① First, it reads.**<br />Recent dialogue + always-on background + candidate lore in the selected reading mode are sent to Jev.<br />Only eligible entries in active lorebooks are considered; disabled entries are excluded.

**② It picks the lore needed now.**<br />Jev assesses each candidate individually for inclusion or exclusion in the current scene.<br />The relevance scores of selected entries are also considered.

**③ It fits them into the budgets.**<br />Always-on entry tokens are calculated first, then remaining budget is allocated according to relevance.<br />SillyTavern's total World Info budget, per-book budgets and the total Jev injection budget all apply.

> [!IMPORTANT]
> **How much Jev reads and how much is actually injected are separate things!**
>
> Even if a character limit only shows Jev part of an entry, budgeting uses the selected entry's full original text.<br />Full text is injected by default, and excerpts are possible only when partial injection is enabled.

#### 3. Lorebooks getting too large?<br />Jev candidate sources and vector search

**All entries (default)**<br />Replaces ordinary World Info vector search for Jev-managed books and assesses every eligible entry.<br />It can also see memories missed by normal search.

**Vector / keyword search candidates**<br />Jev assesses only entries found by normal search.<br />One additional local scan narrows the candidates, but vector search is not repeated.

**Switch by input size**<br />When selected as the Jev candidate source, Jev automatically decides whether to read all entries or supplement the search candidates.

<p align="left"><img src="assets/readme/stlo-guide/en/auto-threshold.svg" alt="Switching threshold" width="480" /></p>

The default switching threshold (estimated input tokens) is **56,000**.

- At or below the threshold: Assess all lorebook entries
- Above the threshold: Assess search candidates plus memories that may have been missed
- If vector search is unavailable or there are no eligible candidates: Assess all entries

<details>
<summary>💡 How are missed memories added to the candidate list?</summary>

Memories with cues such as old promises, habits or secrets, and concise records are added.<br />Explicit long-term (LT) / NPC records, entries with matching specific titles or keywords, and up to three recent memories with comparable source positions in the same chat are also considered.

UIDs or list order alone are not treated as evidence of recency.

Supplementary candidates undergo the same Jev assessment and three budget limits.<br />No separate AI assessment stage or extra vector search is added.<br />If all eligible entries become candidates, the report shows full assessment.

Long memories without cues may still be missed, and a large number of short records can cost about as much as full assessment.<br />The automatic switching threshold refers to estimated input, not the injection budget.

</details>

<details>
<summary>💡 Does this replace all existing vector searches?</summary>

No!<br />Jev-excluded books and chat/data-bank/file vectors keep their existing settings.<br />Books containing special vector entries that need native search may also retain that search.

</details>

#### 4. Long memories too heavy to inject in full?<br />Partial injection (experimental feature)

This selects the needed original paragraphs from a long event record.<br />It does not create and save a new summary or modify the existing lore.

Jev recall → Advanced Jev settings → Turn on **Partial injection (experimental)** (off by default)

<details>
<summary>💡 Which memories qualify?</summary>

Only long memories meeting all of the following conditions:

- Built-in selection prompt
- No message/lore reading limits
- An eligible memory with a clear Timeline/Scene/Result structure

Within the existing Jev request, full text and safe paragraph excerpts are offered as choices.<br />Full text is always an option and no new AI request is added.

If assessment is uncertain, the original text has changed or the selection is invalid, the full text is retained.<br />When excerpts are used, original paragraphs are selected and omitted sections are marked.

</details>

<details>
<summary>💡 Does the space saved by an excerpt let more memories in?</summary>

No.<br />Activation, recursion and budget checks finish using the full original text first.<br />Even if an excerpt frees up space, additional lore is not inserted.<br />The saved original text is also unchanged.

Only excerpts meeting the extension's estimated savings and request-size requirements are offered.<br />The report's removed-character count is not actual token savings.

</details>

> [!IMPORTANT]
> **Token savings are not guaranteed.**
>
> Jev reads extra information to decide on an excerpt, and may ultimately choose not to excerpt.<br />Leave this off if the quality of important memories matters most.

#### 5. Other useful things to know

<details>
<summary>What happens to special activation rules?</summary>

These rules stay in place:

- Always-on entries (blue lights)
- Outlet, side prompts and explicit activation instructions
- Sticky, Cooldown, Delay and recursion-only entries
- Character and generation-type restrictions

An entry that already activated another entry during recursive scanning may later be excluded from the final budget; those earlier activation effects are not necessarily undone.

</details>

<details>
<summary>What if there is too much lore or an error occurs?</summary>

**Too many candidates:** Assess them in multiple requests (batches) sharing common context such as recent dialogue and background, then combine results to determine the final injection amount.

**Shared context too large:** If even one candidate won't fit, reduce the reading range and try again.

**Zero candidates:** This can be a normal result.

**Token-counting preview:** Jev is not called.

**Retry:** Only the failed batch is requested again.

**Cancel reply:** If you cancel or an unrecoverable error occurs, the RP reply is not generated either.<br />The extension does not automatically fall back to ordinary keyword recall.

</details>

<details>
<summary>More information in the Search results details</summary>

- **Assessment and activation:** Candidate count, unassessed count, Jev selections, selections within budget, actual activations, budget exclusions
- **Automatic switching:** Estimated input, candidate route, supplementary memory count (when used)
- **Partial injection:** Excerpt questions, selected and applied excerpts, removed characters (when used; not tokens)
- **AI usage:** Request batch count, attempted input estimates, provider-reported input/output/cache-read/cache-write tokens (when available)
- **Other:** Whether reading limits were applied and elapsed time

</details>

---

## 🧩 Works well with

#### [Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks)

Collects memories into **two lorebooks, Nexus and Memory**.<br />Optimized for lazy people.

**How does it work with Lorebook Ordering?**<br />Set per-book budgets and priorities for the memory lorebooks saved by Memory Books.<br />With Jev, you can choose past events that matter in the current scene.

#### [WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo)

Use the floating book button in chat to check **lore actually injected for this reply and why it activated**.<br />Lore Insight also shows per-book tokens and confirmed exclusion reasons.

**How does it work with Lorebook Ordering?**<br />WorldInfo Info marks Jev-selected entries whose injection was verified with 🔮.<br />Lore Insight shows selection scores, candidate routes and budget admission, and passes matching per-entry token measurements and actual injection evidence to the STLO report.

#### [Lorebook Manager (Sloth)](https://github.com/AmbasaS2/lore-manager)

Read and manage lorebooks in a separate **floating window** that's easy to read.<br />Find lore entries easily on mobile, too.

**How does it work with Lorebook Ordering?**<br />Lorebook Ordering decides which lore to inject and how much; Lorebook Manager handles reading and managing the stored contents.

#### [Four-extension memory integration guide](docs/four-extensions-guide.md)

All integrations are **optional**, and Lorebook Ordering also works on its own!

---

#### 📋 Original work and license

Original: [Upstream STLO repository](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering). [AGPL-3.0 license](LICENSE).

Copyright © 2026 AmbasaS2<br />Licensed under the GNU Affero General Public License v3.0.

---

<details>
<summary>📌 Compatibility, storage and technical reference</summary>

**Tested together (2026-11-30):** SillyTavern 1.19.1 / Chromium (desktop and 390px mobile width), STLO 2.2.4-ambasa.13, WorldInfo Info 1.7.1-ambasa.22, Lorebook Manager 1.4.85-ambasa.103. [Joint stability evidence and limits](https://github.com/AmbasaS2/lore-manager/blob/main/docs/sloth-suite-stability-20261130.md). The STLO and Manager checkpoint version commits follow the verified runtime fixes. The tests use deterministic provider/vector fixtures, not live services; real-device Safari/Termux and cross-device atomic writes are not certified. The subsequent STLO .14 localization update was checked using static and isolated JavaScript tests; it was not part of that joint runtime test ([PR #15](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/pull/15)).

- Jev and per-lorebook trimming require `WORLDINFO_SCAN_DONE`. The fork does not perform final-prompt substring trimming as a fallback on older SillyTavern versions. On older hosts, no unsafe pre-scan budget fallback is used; native activation and budgeting remain in control.
- STLO 2.x no longer requires the older “evenly” insertion strategy check; the inherited older README and guides may describe earlier behavior. This fork does not enforce that check.
- Book settings are stored in the lorebook's existing `stlo` data; managed book names, character-specific Jev switches, the shared Jev budget and connection profile ID are stored in extension settings. Settings are applied with the Save button. If a previously configured book unexpectedly opens with default values, load it in the World Info editor first and reopen the settings before saving.
- Do not enable upstream and this fork simultaneously. Back up your lorebook files before switching. To return to upstream, disable/remove this fork and enable only upstream.

- The original `/stlo <lorebook name>` command remains available. The character-linked picker and Show all lorebooks only change the add list, not book connections.
- Jev is opt-in and does not create or save memories. Recent dialogue, eligible background and candidate text are sent to the selected provider (NanoGPT or TypeSafe); its usage charges and limits apply ([NanoGPT support](https://nano-gpt.com/support)).
- Request planning defaults to 56K estimated tokens per batch and 28K per shared context + question. In Jev injection settings, **Prefer a single request** uses up to 230K estimated tokens per request/question with TypeSafe direct, enabling long context only when necessary; NanoGPT stays on automatic splitting. Long contexts can be slower or less accurate. Only explicit input-size rejection splits a failed batch; ordinary errors need user-approved retry.
- Additional technical references: [adaptive coverage](docs/jev-adaptive-coverage.md), [partial injection](docs/jev-partial-injection.md), [measurement contract](docs/memory-metrics-contract-v1.md), [original guides](guides/).
- [Historical comparison: upstream and fork snapshot](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/compare/c593986c315c60292f8f4b888d1fdda65517ba6c...3ca62a5f98168cad03a6080104cb9f3a45345958).

</details>

---

> 🐞 If you encounter an error, open **Debug logs** at the bottom right of the shared settings window, copy the log and send it to me.

<a name="korean"></a>

# ⚖️ 게으름뱅이 로어북 예산 관리기

[English](#english) / [한국어](#korean) | [4종 연동 설명서](docs/four-extensions-guide.md#한국어-안내)

## ⬇️ 로어북 예산 관리기 설치하기

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

```txt
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

기존 STLO와 같은 내부 식별자를 사용합니다.<br />기존 확장을 삭제한 후 설치해 주세요.<br />(동시에 실행하지 마세요!)

## 이 확장, 누가 쓰면 좋을까? ✍️(◔◡◔)

- 📚 캐릭터 설정, 세계관, 메모리 로어북이 서로 토큰 예산을 잡아먹어서 화나는 사람
- 🧮 로어북별 우선 점수, 최대 토큰을 정해 중요한 책부터 사용하고 싶은 사람
- 🔵 최근 기억이나 반드시 필요한 상시 주입 항목이 밀려나는 게 싫은 사람
- 🔮 정확히 같은 키워드가 없어도 현재 장면에 필요한 과거 사건이나 약속을 알잘딱 불러오길 바라는 사람
- 🎁 가끔은 뜻밖의 기억도 떠올려 줬으면 하는 사람
- 🔍 로어북마다 벡터 검색 민감도를 따로 설정하고 싶은 사람
- 🎭 그룹 채팅에서 발언 캐릭터에 따라 로어북 설정을 다르게 적용하고 싶은 사람
- 📊 어느 책이 예산을 얼마나 쓰고, 어떤 로어가 발동했는지 확인하고 싶은 사람

## ⚡ 간단 사용 설명

<b>예산 관리만 사용한다면?</b><br />
입력창 왼쪽 확장 메뉴 → 로어북 예산 관리기 → 예산 관리.<br />
중요한 책의 우선 점수를 높이고, 너무 많은 토큰을 쓰는 책에 최대 주입량을 설정한 뒤 저장하세요.

<b>Jev도 쓰고 싶다면?</b><br />
Jev 호출 → 현재 캐릭터 스위치 켜기 → 연결 방식과 전체 주입 예산 설정 → 설정 저장.<br />
나머지는 처음엔 기본값 그대로 두고 롤플해 보세요. Jev를 안 써도 예산 관리는 작동합니다.

<p align="left"><img src="assets/readme/stlo-guide/ko/menu.svg" alt="확장 메뉴" width="480" /><br /><sub>확장 메뉴에서 <b>로어북 예산 관리기</b></sub></p>

## 📖 사용 설명서

하나의 관리기에서 세 탭을 사용할 수 있어요.

- 예산 관리: 어떤 책을 먼저 불러올지, 얼마나 넣을지 설정
- Jev 호출: 지금 장면에 어울리는 로어를 AI가 고르도록 설정
- 검색 결과: 어떤 로어가 선택됐고 예산은 얼마나 사용했는지 확인

### ① 로어북마다 예산 정하기 (Jev 안 써도 됩니다!)

확장 메뉴 → <b>로어북 예산 관리기 → 예산 관리</b> → 연결 책 자동 표시, 필요한 책 추가

현재 캐릭터에 연결된 책은 자동으로 나타납니다. 다른 책도 쓰고 싶다면 하단에서 추가하세요.<br />
책 이름 아래에서 우선 점수와 최대 주입량을 바꾸고 설정 저장을 누르면 끝!

<details>
<summary>💡 관리 목록에서 책을 추가하거나 빼고 싶다면</summary>

- 그룹 채팅에서는 멤버들의 연결 책을 자동으로 표시합니다. 다른 캐릭터의 목록이나 월드 인포 편집기에서 고른 책은 따라오지 않습니다.
- 기본 추가 후보는 활성 전역, 채팅, 페르소나 로어북입니다. 모든 로어북 보기는 추가 후보만 넓혀요.
- 직접 추가한 책은 설정 저장 후 현재 캐릭터 또는 그룹의 목록에만 남습니다. 연결 책은 자물쇠로 표시되며 제거하거나 초기화할 수 없습니다.
- X는 연결되지 않은 추가 책의 STLO 설정을 초기화하고 목록에서 뺍니다. 원본 책, 연결 및 공통 Jev 설정은 유지합니다.
- ≡ 핸들은 목록의 표시 순서만 바꿉니다. 실제 주입 순서와 우선 점수는 바뀌지 않아요.

</details>

<p align="left"><img src="assets/readme/stlo-guide/ko/budget-manager.svg" alt="로어북 예산 관리" width="480" /></p>

<b>우선 점수:</b> 숫자가 클수록 먼저 처리합니다. (5 최고, 1 최저, 기본 3) i에서 확인하세요.<br />로어북 이름 아래에서 우선 점수와 최대 주입량을 바로 수정할 수 있습니다.

<b>주입 예산:</b> 책 한 권에 허용할 최대 토큰 수입니다.<br />개별 제한 없음 또는 예산 무시를 선택하면 수치 입력란이 숨겨집니다.<br />비율 방식에서는 환산 토큰 수를 확인할 수 있습니다.

<b>상시 주입 항목 관리:</b> 각 로어북의 세부 설정에서 관리합니다.

<b>🔵 최근 기억이나 핵심 설정이 빠지는 게 싫다면?</b>

파란불은 상시 주입으로 설정한 로어예요. 메모리북의 코어, 현재 상태, 최근 완료 Scene 등이 기본적으로 여기에 해당합니다.

예산 관리 → 해당 로어북의 세부 설정 → 상시 주입 항목 관리

<p align="left"><img src="assets/readme/stlo-guide/ko/always-on-settings.svg" alt="상시 주입 항목 관리" width="480" /></p>

원하는 방식 하나만 선택하세요.<br />
<b>기본 (별도 보호 없음)</b>은 별도 우선 보호를 적용하지 않습니다. 기존 전역 보호를 따르던 책은 해당 책의 보호 설정을 바꾸기 전까지 유지됩니다.

<b>🔵 상시 주입 항목 우선 보호</b>

파란불부터 먼저 넣습니다.<br />
예산이 부족하면 파란불도 빠질 수 있어요.

토큰 예산을 넘기고 싶지 않을 때 사용하세요.

<b>🔵 상시 주입 항목 주입 보장</b>

예산이 부족해도 파란불은 넣습니다.<br />
파란불이 사용한 토큰은 예산에서 차감합니다.

다른 로어가 줄어들더라도 중요한 기억을 유지하고 싶을 때 사용하세요.

<b>🔵 상시 주입 항목 예산 제외</b>

파란불은 넣되 예산에서 차감하지 않습니다.<br />
일반 로어가 사용할 예산은 그대로 남습니다.

최근 기억은 항상 챙기면서 과거 기억도 충분히 불러오고 싶을 때 사용하세요.

<b>💡 예산 5,000토큰에 파란불이 6,000토큰이라면?</b>

<p align="left"><img src="assets/readme/stlo-guide/ko/always-on-budget.svg" alt="파란불과 일반 로어의 예산 비교" width="480" /></p>

우선 보호는 예산 안에서 넣을 수 있는 파란불부터 챙깁니다.<br />
주입 보장은 파란불 6,000토큰을 유지합니다.<br />
예산 제외는 파란불 6,000토큰을 넣고 일반 로어에 최대 5,000토큰을 더 사용할 수 있습니다.<br />
전체 예산과 Jev, 모델 한도에 여유가 있을 때의 계산입니다.

<details>
<summary>💡 예산 설정을 더 알고 싶다면</summary>

책 전체에 예산 무시를 선택하면 상시 주입 항목 관리보다 우선합니다.<br />
기존 엔트리의 예산 무시 설정과 발동 조건도 그대로 유지합니다.<br />
Jev 적용 책에서는 파란불도 Jev 총예산에 포함됩니다.<br />
Outlet은 Jev 총예산에서 제외됩니다.<br />
예산 정책을 변경하면 Sticky/Cooldown이 한 차례 재평가될 수 있습니다.

</details>

<b>예를 들어 전체 월드 인포 예산이 8,000토큰이라면?</b>

- <b>👤 캐릭터 설정:</b> 우선 점수 5 / 전체 예산 공유
- <b>🌍 세계관:</b> 우선 점수 4 / 전체 예산 공유
- <b>📕 메모리북:</b> 우선 점수 3 / 최대 2,000

이렇게 설정하면 중요한 책부터 고려합니다.<br />2,000토큰은 무조건 채워 주겠다는 뜻이 아니라 <b>최대치</b>예요.

처음에는 개별 제한 없음과 기본 우선 점수 3으로 시작해도 됩니다. 특정 책이 예산을 너무 많이 차지할 때 최대치를 줄여 보세요.

<b>책 한 권이 너무 많은 토큰을 쓴다면?</b>

최대 주입량을 직접 정하거나 전체 예산의 비율로 지정하세요. 따로 제한할 필요가 없다면 개별 제한 없음을 선택하면 됩니다.

<p align="left"><img src="assets/readme/stlo-guide/ko/budget-modes.svg" alt="최대 주입량 선택 메뉴" width="480" /><br /><sub>최대 주입량 선택 메뉴 확대</sub></p>

- <b>개별 제한 없음:</b> 다른 책과 전체 예산 공유
- <b>전체 로어북 예산:</b> 예산 관리 탭 맨 위에서 실리태번의 공통 예산 비율과 토큰 상한을 바로 변경할 수 있습니다. 상한 0은 토큰 상한만 없다는 뜻입니다. 최대 컨텍스트는 RP 프리셋을 따릅니다.
- <b>전체 로어북 예산에서 n%:</b> 위에 표시된 전체 로어북 예산의 비율로 최대 주입량을 정합니다.<br />예를 들어 전체 예산이 8,000토큰이면 25%는 최대 2,000토큰입니다.
- <b>최대 컨텍스트에서 n%:</b> 모델의 최대 컨텍스트 크기를 기준으로 최대 주입량을 정합니다.
- <b>토큰:</b> 원하는 최대 토큰 수 직접 입력
- <b>예산 무시:</b> 해당 책은 전체 월드 인포 예산과 책별 제한에서 제외합니다. 기존 활성화 조건을 충족한 항목만 주입되며, Jev 적용 책은 Outlet을 제외하고 Jev 총예산이 계속 적용됩니다. 월드 인포 스캔 지원이 필요합니다.

> [!IMPORTANT]
> 1. 상시 주입도 기본적으로 전체/책별 예산 안에 들어가야 합니다.<br />우선 보호는 예산을 무시하는 기능이 아닙니다.
> 2. 기존 '예산 무시' 항목은 전체/책별 예산의 예외로 유지됩니다.<br />Jev 적용 책에서는 Jev 총예산에 포함되며, Outlet은 Jev 총예산에서 제외됩니다.
> 3. 저는 메모리북의 넥서스(Nexus)와 메모리(Memory)에 쓸 예산을 합쳐 100으로 잡고, 그중 메모리 로어북에 50% 정도를 배정합니다.<br />기억 외의 로어가 있다면 별도로 조절하시는 것이 좋습니다.

<details>
<summary>💡 예산 설정을 더 알고 싶다면</summary>

비율은 1\~100%, 직접 토큰 수는 양의 정수입니다.<br />상시 주입 항목은 책별로 관리합니다.<br />순서, 무작위 제외, 그룹 설정은 ⑤번을 참고하세요.<br />Jev를 쓰지 않는다면 기존 키워드/벡터 호출을 그대로 사용합니다. 예산 무시는 STLO 설정과 스캔 중 임시 복사본에만 적용하며, 저장된 엔트리의 개별 예산 무시 값은 변경하지 않습니다. 모델의 전체 컨텍스트 한도는 늘어나지 않습니다. 이 모드를 전환하면 호스트의 스캔 엔트리 해시가 달라져 기존 Sticky/Cooldown 효과가 한 차례 재평가될 수 있습니다.
</details>

---

### ② Jev 연결하기 (예산 관리만 쓸 거라면 패스)

> 과거: “다시는 중요한 결정을 혼자 내리지 않겠다.”
>
> 현재: “그때 약속해 놓고, 왜 또 나한테 숨겼어?”

정확히 같은 키워드가 없어도 Jev가 그 약속이 지금 장면에 필요한지 판단합니다.

> [!NOTE]
> <b>Jev 연결 방식 선택하기</b><br /><b>연결 프로필:</b> 저장된 나노GPT(구독·종량제) 또는 TypeSafe Custom 프로필을 선택합니다.<br /><b>TypeSafe 직접 연결:</b> Jev API 키 입력 → 키 저장 → 직접 연결 테스트(선택) → 설정 저장. 키는 실리태번의 키 저장소에 보관되며, 별도 서버 플러그인은 필요하지 않습니다.

#### 1. 현재 캐릭터에서 Jev 켜기

확장 메뉴 → <b>로어북 예산 관리기 → Jev 호출</b>

<p align="left"><img src="assets/readme/stlo-guide/ko/jev-settings.svg" alt="Jev 호출 설정" width="480" /></p>

- 현재 캐릭터 이름 오른쪽 Jev 스위치를 켭니다. (새 캐릭터는 기본 꺼짐)
- Jev 연결 설정을 펼치고 연결 방식 선택
- Jev 주입 설정을 펼치고 전체 주입 예산 (토큰) 지정 → 설정 저장

<p align="left"><img src="assets/readme/stlo-guide/ko/jev-connection-methods.svg" alt="Jev 연결 프로필 및 TypeSafe 직접 연결 키 입력" width="480" /></p>

<b>처음엔 나머지 설정을 그대로 두셔도 됩니다!</b>

<details>
<summary>💡 나노GPT 연결 프로필 준비하기 (직접 연결을 쓰거나 이미 있다면 패스)</summary>

기존에 지원되는 나노GPT Custom 연결 프로필이나 호환되는 실리태번에서 키를 저장한 내장 NanoGPT 프로필이 있다면 그대로 선택하시면 됩니다.

- 실리태번 API 연결 → Chat Completion → Custom (OpenAI-compatible) 선택
- 아래 중 원하는 주소와 해당 나노GPT API 키 입력 → 연결 프로필 저장

| 결제 방식 | 기본 URL | 키 설정 |
| --- | --- | --- |
| 구독 전용 | `https://nano-gpt.com/api/subscription/v1` | Billing: Subscription only |
| 일반 API (잔액 결제 가능) | `https://api.nano-gpt.com/api/v1` (기존 주소: `https://nano-gpt.com/api/v1`) | 종량제를 쓰려면 잔액 결제를 허용하는 Billing 설정 |

STLO의 프로필 목록에 주소 유형이 표시되며 연결 주소를 자동으로 전환하지 않습니다. 일반 API의 실제 결제 방식은 나노GPT 키 및 계정 설정에 따라 달라집니다. 필요하면 사용 한도를 설정하세요.

내장 NanoGPT 프로필은 저장된 해당 키로 일반 API를 사용하며 롤플의 제공자 및 종량제 강제 설정은 가져오지 않습니다. 관리형 Custom 인증을 지원하지 않는 구형 실리태번에서는 Custom 연결 프로필을 사용하세요.<br />메인 롤플 모델을 변경할 필요는 없습니다.
</details>

<details>
<summary>💡 캐릭터마다 적용되나요?</summary>

1:1 채팅은 캐릭터마다 Jev를 켜고 끌 수 있습니다.<br />연결 프로필, 총예산, Jev 검토 범위와 고급 설정은 공통입니다.<br />그룹 채팅은 책별로 사용 여부를 정합니다.<br />특정 책만 기존 방식으로 사용하고 싶다면 예산 관리 탭에서 해당 로어북 행의 세부 설정을 열고 Jev 제외를 선택하세요.
</details>

#### 2. 기본 설정으로 잘 불러오고 있나요?

그렇다면 아래 설정은 건드리지 않아도 돼요!

- 너무 많은 로어를 읽어서 비용이나 시간이 부담된다면 → 검토 범위, 읽기 방식
- 관련된 기억을 너무 적게 또는 많이 불러온다면 → 판정 성향 (⑥ 참고)
- 뜬금없지만 재미있는 로어도 보고 싶다면 → 보너스

<details>
<summary>💡 Jev가 읽는 범위와 분량을 조절하고 싶다면</summary>

- <b>전체 항목 (기본값): </b>기존 검색에서 놓친 기억도 판단 (입력 토큰이 가장 많음)
- <b>벡터 및 키워드 검색 후보:</b> 기존 검색에 잡힌 기억만 판단 (벡터 검색 비용은 들지만 입력 토큰은 줄어듦)
- <b>입력량에 따라 자동 전환:</b> 예상 입력량이 56,000토큰 이하면 전체를, 넘으면 검색 후보에 장기 기억 등의 단서를 보강해 판정 (벡터 검색이 불가능하거나 후보가 없으면 전체 판정)

<b>읽기 방식</b> (공통 설정 · 책별 세부 설정에서 변경 가능)
- <b>전문 읽기 (기본값):</b> 후보 원문을 읽습니다.
- <b>요약 읽기:</b> 제목과 기존 Summary/Result를 읽고, 없으면 전문을 읽습니다.
- <b>요약 선별 후 전문 검토:</b> 요약으로 넓게 선별한 뒤 통과한 원문을 검토합니다. 기존 검색 후보와 요약이 없는 항목은 바로 전문을 판정합니다.

주입 및 예산은 원문 기준입니다. 요약에서 세부 단서를 놓칠 수 있으며, 자동 전환은 1차 입력량을 예상하므로 2차 검토 요청이 추가될 수 있습니다.

<b>Jev 요청 방식</b> (Jev 주입 설정)
- <b>자동 분할 (기본값):</b> 56K 토큰 기준으로 요청을 나누어 판정합니다.
- <b>단일 요청 우선:</b> 공통 맥락의 중복 전송을 줄이고, 필요할 때만 장문 모드를 사용합니다. (예상 230K 토큰) 장문에서는 속도와 정확도가 저하될 수 있습니다. TypeSafe 직접 연결에서만 지원하며 나노GPT는 자동 분할을 사용합니다.

</details>

> [!IMPORTANT]
> <b>Jev가 읽을 로어의 양이 아니라, 골라낸 로어를 주입할 최대 토큰 수입니다.</b><br />Jev 적용 책의 상시 주입 로어도 포함하며 전체 월드 인포 예산과 책별 예산도 함께 적용합니다.

<details>
<summary>🧮 예산은 어떻게 적용될까?</summary>

주입 보장·예산 제외 등 명시적인 예외를 제외하면 전체·책별 예산을 지켜야 합니다. Jev 적용 항목은 Outlet을 제외하고 Jev 총예산을 지켜야 합니다.<br />책별 최대치는 우선 배정의 기준이며 남는 공간은 공유합니다.

예를 들어 Memory의 최대 3,000토큰 중 파란불에 2,000토큰을 썼다면 추가 기억은 최대 1,000토큰입니다.<br />전체 예산과 Jev 예산도 충족해야 합니다.<br />기본은 전문 주입이며 부분 주입을 사용해도 전문 기준 예산은 그대로입니다.

후보가 너무 많아 모델 또는 입력 한도의 예산을 초과하게 되면 요청을 나누어 처리합니다.<br />선택된 로어도 실제 발동과 주입 조건을 통과해야 롤플 모델에 들어갑니다.
</details>

#### 🎁 보너스 스위치 (선택 사항입니다)

지금 장면에 필요한 기억 말고도 예전의 장난, 별명, 오래된 추억이 불쑥 떠오르면 재밌지 않을까?<br />싶어서 넣은 기능입니다.

Jev 호출 → <b>Jev 고급 설정</b> → 🎁 <b>보너스</b> 행의 스위치 켜기 → 설정 저장.

<p align="left"><img src="assets/readme/stlo-guide/ko/bonus.svg" alt="보너스 설정" width="480" /></p>

<b>Jev가 현재 장면과 관계없어도 불쑥 등장하거나 회상하면 재미있을 로어를 함께 찾습니다.</b>

- 기본 꺼짐.<br />취향에 따라 켜세요!
- 독특한 세계관 풍습, 신기한 물건, 오래된 별명이나 둘만의 농담처럼 장면을 더 재미있게 만들 로어를 고려합니다.
- 캐릭터와 상황에 어울리는 기억을 고릅니다.

무작위 추첨이나 별도의 추가 슬롯이 아닙니다.<br />엄격, 균형, 관대와 별개로 동일한 보너스 기준을 적용합니다.<br />일반 판정과 보너스 판정 중 하나라도 충족하면 선택할 수 있으며 기존 후보 범위와 예산 규칙은 그대로 적용됩니다.

---

### ③ 다시 롤플! 궁금할 때만 호출 결과 확인하기 (통제광 전용)

<b>로어북 예산 관리기 → 검색 결과</b><br />
월드인포인포의 책 버튼을 챗탑바에 표시하지 않은 경우 호환 챗탑바의 ⚖️ 아이콘으로도 열 수 있습니다.

<b>Jev를 쓴다면?</b>

<p align="left"><img src="assets/readme/stlo-guide/ko/jev-report-mobile.svg" alt="Jev 검색 결과 예시" width="480" /></p>

- <b>기억 검색 결과:</b> 판정 완료, Jev 선택, 예산 내 선택, 실제 발동 순으로 각 단계의 로어 수를 확인합니다.
- <b>Jev 주입 예산 사용량:</b> 설정한 주입 예산 중 몇 토큰을 사용했고 얼마나 남았는지 확인합니다. (원문 전체 기준 추정치)
- <b>Jev AI 사용량:</b> 상세 영역을 펼쳐 입력 및 출력 토큰, 요청 횟수, 기억을 판정하는 데 걸린 시간을 확인합니다.
- <b>실제 주입 여부:</b> 발동한 Jev 로어가 이번 롤플 프롬프트에 실제로 들어갔는지, 제외됐는지, 확인할 수 없는지 표시합니다.
- <b>발동한 기억:</b> 로어 제목, 소속 로어북, 계측 토큰 수를 확인하고 현재 저장된 원문을 열 수 있습니다.<br />실행 후 원문을 수정했다면 당시 내용과 다를 수 있습니다.<br />상시 주입을 포함한 전체 발동 목록이므로 상단 Jev 집계와 항목 수가 다를 수 있습니다.

<b>Jev를 안 쓴다면?</b>

<p align="left"><img src="assets/readme/stlo-guide/ko/budget-report-mobile.svg" alt="로어북별 예산 예시" width="480" /></p>

검색 결과 탭에서 최근 로어북 예산 보고서를 엽니다.<br />
상단에서 전체 발동, 추가 발동, 예산 탈락 수를 확인합니다.<br />
상시 발동과 추가 발동 로어는 별도 그룹으로 표시합니다.<br />
미계측 토큰은 0으로 표시하지 않습니다.<br />
로어북별 예산과 최근 실행 비교를 펼쳐 세부 정보를 확인합니다.<br />
책별 카드에는 예산 사용 토큰, 발동 수, 탈락 수를 표시합니다.<br />
사용량이 0인 책도 숨기지 않습니다.<br />
개별 한도와 잔여량, 예산 면제 항목은 해당하는 경우 표시합니다.<br />
예산 검사 기록이 있을 때 사용할 수 있습니다.

<b>이번 롤플에 진짜 들어갔는지도 보고 싶다면?</b>

게으름뱅이 월드인포인포를 같이 쓰세요.<br />
주입 확인 근거와 동일 본문의 토큰 계측을 공유합니다.<br />
예산 통계, Jev AI 사용량, 최근 실행 비교는 STLO 검색 결과에 유지됩니다.<br />
월드인포인포가 활성화되어 있으면 겹치는 발동 목록과 실제 주입 상세는 기본적으로 접어 둡니다.<br />
월드인포인포의 책 버튼을 챗탑바에 표시하면 STLO의 중복 바로가기만 사라집니다.<br />
STLO 자체 메뉴와 검색 결과는 그대로 이용할 수 있습니다.

<details>
<summary>💡 보고서를 더 자세히 읽고 싶을 때</summary>

책별 전문 기준 한도, 사용량, 잔여량, 발동 수와 스캔 탈락 수, 최근 8회 완료/취소 실행 숫자 기록, 후보 및 예산 판정 및 부분 주입 상세(사용 시), 요청, 사용량, 시간을 펼쳐 확인할 수 있습니다.

Jev를 끄면 일반 예산 검사 보고서가 열립니다.<br />Jev 사용량이나 최종 RP 주입량을 표시하지 않습니다.

Jev가 읽은 입력, 전문 기준 예산, 실제 RP에 들어간 개별 본문 토큰은 서로 다른 숫자예요.<br />공급자 보고값과 호스트 추정값은 다르며 캐시 토큰은 중복 더하지 않습니다.<br />미계측은 0이 아니고 청구액을 확정하지 못합니다.<br />보고서를 여는 데 새 AI 요청은 없습니다.

특수 발동 규칙은 그대로이며 비활성 항목은 판정하지 않습니다.<br />저장된 원문이나 발동 설정을 변경하지 않아요.
</details>

---

### ④ 책마다 벡터 검색 민감도 조절하기 (선택 사항)

로어북 예산 관리기 → 예산 관리 → 해당 로어북 행의 <b>세부 설정 → 벡터 유사도 임계값</b>.

<p align="left"><img src="assets/readme/stlo-guide/ko/advanced.svg" alt="로어북 세부 설정" width="480" /></p>

세부 설정은 순서 및 예산 / 상시 주입 항목 관리 / Jev 설정 / 벡터 유사도 임계값 / 그룹 채팅 캐릭터별 설정으로 나뉩니다. 책별 읽기 방식과 상시 주입 항목은 일반 라디오로 하나씩 선택합니다.

<b>임계값 설정</b>

- <b>낮게:</b> 좀 더 폭넓게
- <b>높게:</b> 더 비슷한 내용만
- <b>빈 칸:</b> 실리태번 전체 설정값 사용

0\~1 사이에서 지정하고 저장하세요.<br />실리태번 벡터 저장소 설정이 필요합니다.

<details>
<summary>💡 책마다 다른 값을 쓸 경우</summary>

같은 값은 한 번의 벡터 검색으로 처리합니다.<br />다른 값은 검색을 나눠 중복을 제거하고 결과를 번갈아 합칩니다.<br />전체 검색 최대 개수 한도는 공유합니다.<br />별도의 벡터 토큰 예산은 생기지 않으며 요청이 늘면 비용과 시간도 늘 수 있습니다.
</details>

---

### ⑤ 순서 조정, 무작위 제외, 그룹 채팅 (선택 사항)

기본 예산 관리에 익숙해진 뒤 필요한 분만 설정하세요!

#### 🎛️ 책의 순서를 더 조절하고 싶다면

예산 관리 → 해당 로어북 행의 세부 설정 → 순서 및 예산 → 세부 순서 조정

-10,000\~+10,000<br />양수는 먼저, 음수는 나중에 처리합니다.<br />값이 너무 크면 우선 점수 구간을 넘어갈 수 있으므로 작은 값부터 쓰세요.<br />그룹 채팅에서만 적용하도록 선택할 수도 있습니다.

#### 🎲 같은 로어만 반복해서 선택된다면

예산 관리 → 해당 로어북 행에서 수치가 있는 예산 방식 선택 → 세부 설정의 <b>예산 초과 시 항목을 무작위로 제외</b>를 선택합니다.

무작위 제외는 이미 발동한 항목의 예산 처리 순서를 섞는 기능입니다.

로어북별 상시 주입 설정이 기본(별도 보호 없음)이고 Jev도 적용되지 않은 책은 파란불도 무작위 제외 대상이 됩니다.

로어북별 상시 주입 보호·보장·예산 제외를 선택하거나 Jev를 적용하면 파란불 순서는 유지하고, 기존 방식으로 발동한 일반 항목만 섞습니다.<br />Jev가 고른 항목은 판정 순서를 유지합니다.

#### 🎭 그룹 채팅에서 발언 캐릭터마다 다르게

해당 로어북 행 → 세부 설정 → 그룹 채팅 캐릭터별 설정 → 캐릭터 추가 → 우선 점수와 순서 지정<br />지정한 캐릭터가 발언할 때만 사용하도록 체크할 수 있습니다.

별도 지정이 없는 캐릭터는 책의 기본 설정을 따릅니다.<br />발언 캐릭터 제한을 켰는데 지정된 캐릭터가 없으면 그룹 발언에서 책이 제외됩니다. 1:1은 일반 설정을 따릅니다.

저장된 로어의 주입 위치나 발동 조건은 변경하지 않습니다.<br />다만 이번 생성에서 적용되는 처리 순서와 주입 순서에는 영향을 줄 수 있습니다.

---

### ⑥ Jev 고급 설정과 실제 판정 방식 (제대로 공부하고 싶은 사람만)

#### 1. Jev의 기본 설정 (잘 된다면 그대로!)

기본값부터 알아 두면 고급 설정을 이해하기 쉽습니다.

- <b>사용 모델:</b> TypeSafe Jev 1.14
- <b>최근 메시지 수:</b> 시스템 메시지를 제외한 20개
- <b>메시지/로어 글자 제한:</b> 0 (원문 전체를 읽음)
- <b>Jev 전체 주입 예산:</b> 10,000토큰
- <b>Jev 검토 범위:</b> 전체 로어북 항목
- <b>기본 판정 성향:</b> 균형
- <b>🎁 보너스:</b> 꺼짐
- <b>부분 주입 (실험):</b> 꺼짐

판정 성향은 엄격/균형/관대 중에서 선택하거나 사용자 프롬프트를 사용할 수 있습니다.<br />프롬프트는 이름을 정해 저장, 복제, 가져오기, 내보내기가 가능해요.

세 성향 모두 기억뿐 아니라 세계관, 인물, 장소, 물건, 규칙 등 모든 판정 가능한 로어에 적용됩니다.<br />
예를 들어 두 사람이 처음 가는 마을에서 식당을 찾는 장면이라면:

- <b>엄격:</b> 꼭 필요한 설정만. 예를 들어 지금 식당에 들어가려는데 반드시 알아야 하는 출입 규칙.
- <b>균형 (기본):</b> 꼭 필요한 것은 아니어도 지금 장면에 구체적으로 도움이 되는 로어. 예를 들어 마을 식당의 메뉴나 영업 관습.
- <b>관대:</b> 지금 당장 쓰지 않더라도 자연스럽게 이어질 상황에서 활용할 수 있는 로어까지. 예를 들어 식사 후 들를 만한 인근 시장이나 흥미로운 지역 풍습.

보너스는 모든 성향에서 동일한 별도의 기준으로 작동합니다.<br />현재 장면과 관계없는 로어도 불쑥 등장하거나 회상하면 재미있을 경우 선택할 수 있습니다.<br />개수를 강제하지 않으며 기존 주입 예산은 그대로 적용합니다.

#### 2. Jev는 대체 뭘 읽고, 어떻게 기억을 고를까?

<b>① 먼저 읽습니다.</b><br />최근 대화 + 상시 주입 배경 + 읽기 방식에 따른 판정 대상 로어를 Jev에 보냅니다.<br />활성화된 로어북의 판정 가능한 항목만 대상이고, 비활성 항목은 제외합니다.

<b>② 지금 필요한 로어를 고릅니다.</b><br />Jev가 후보 하나하나를 보고 이번 장면에 포함할지 제외할지 판단합니다.<br />선택된 로어의 관련성 점수도 반영합니다.

<b>③ 예산에 맞게 추립니다.</b><br />상시 주입 로어의 토큰을 먼저 계산하고, 남은 예산을 관련성에 따라 배분합니다.<br />실리태번 전체 월드 인포 예산, 책별 예산, Jev 전체 주입 예산을 모두 지킵니다.

> [!IMPORTANT]
> <b>Jev가 읽는 분량과 실제 주입할 분량은 별개입니다!</b>
>
> 글자 제한으로 Jev에게 로어의 일부만 보여 주더라도 예산은 선택된 로어의 원문 전체를 기준으로 계산합니다.<br />기본적으로 원문 전체를 주입하며, 부분 주입 기능을 켠 경우에만 발췌할 수 있습니다.

#### 3. 로어북이 너무 커졌다면?<br />Jev 검토 범위와 벡터 검색

<b>전체 항목 (기본값)</b><br />Jev 대상 책의 일반 월드 인포 벡터 검색을 대체하고 모든 적격 로어를 판정합니다.<br />기존 검색에서 놓친 기억도 볼 수 있어요.

<b>벡터 및 키워드 검색 후보</b><br />기존 검색에 걸린 로어만 Jev가 판정합니다.<br />추가 로컬 스캔 1회로 후보를 좁히지만 벡터 검색을 다시 실행하지는 않습니다.

<b>입력량에 따라 자동 전환</b><br />Jev 검토 범위에서 선택하면 전체를 읽을지, 검색 후보를 보강해서 읽을지 자동으로 결정합니다.

<p align="left"><img src="assets/readme/stlo-guide/ko/auto-threshold.svg" alt="자동 전환 기준" width="480" /></p>

자동 전환 기준(예상 입력 토큰)의 기본값은 <b>56,000</b>입니다.

- 기준 이하: 전체 로어북 항목 판정
- 기준 초과: 검색 후보 + 검색에서 놓쳤을 수 있는 기억 후보 판정
- 벡터 검색을 쓸 수 없거나 적격 후보가 없음: 전체 판정

<details>
<summary>💡 검색에서 놓친 기억을 어떻게 보강하나요?</summary>

오래된 약속, 습관, 비밀 같은 단서가 있는 기억이나 짧은 기록을 추가로 후보에 넣습니다.<br />LT(장기 기억)/NPC로 명시된 항목, 구체적인 제목이나 키워드가 일치하는 항목, 같은 채팅에서 출처 위치로 최근 여부를 비교할 수 있는 기억(최대 3개)도 고려합니다.

UID나 목록 순서만으로 최근 기억이라고 판단하지는 않습니다.

이렇게 추가한 후보도 Jev의 판정과 세 예산을 똑같이 적용받습니다.<br />별도의 AI 판정 단계나 벡터 검색은 추가되지 않습니다.<br />모든 적격 항목이 후보가 되면 보고서에는 전체 판정으로 표시합니다.

단서가 없는 긴 기억은 놓칠 수 있고, 짧은 기록이 많으면 비용이 전체 판정과 비슷할 수 있어요.<br />자동 전환 기준은 예상 입력량이지 주입 예산이 아닙니다.
</details>

<details>
<summary>💡 기존 벡터 검색은 모두 사라지나요?</summary>

아니요!<br />Jev에서 제외한 책과 채팅/데이터뱅크/파일 벡터는 기존 설정을 유지합니다.<br />특수 벡터 항목에 기존 검색이 필요한 책은 그 검색도 보존될 수 있습니다.
</details>

#### 4. 긴 기억이 통째로 들어가는 게 부담스럽다면?<br />부분 주입 (실험 기능)

긴 사건 기록에서 필요한 원문 문단만 골라 넣는 기능입니다.<br />새로 요약해서 저장하거나 기존 로어를 수정하는 기능은 아니에요.

Jev 호출 → Jev 고급 설정 → <b>부분 주입 (실험)</b> 스위치 켜기 (기본 꺼짐)

<details>
<summary>💡 어떤 기억에 적용되나요?</summary>

아래 조건을 모두 충족하는 긴 기억에만 적용합니다.

- 내장 판정 프롬프트 사용
- 메시지/로어 읽기 제한 없음
- Timeline/Scene/Result 구조가 분명한 적격 기억

기존 Jev 요청 안에서 원문 전체와 안전한 문단 발췌를 선택지로 제시합니다.<br />원문 전체도 항상 선택할 수 있고 새 AI 요청은 추가하지 않습니다.

판정이 불확실하거나 원문이 바뀌었거나 선택이 유효하지 않으면 원문 전체를 유지합니다.<br />발췌할 때는 원문 문단을 골라 생략된 부분을 표시합니다.
</details>

<details>
<summary>💡 발췌하고 남은 예산에 다른 기억을 더 넣나요?</summary>

아니요.<br />발동, 재귀, 예산 검사를 원문 전체 기준으로 먼저 끝냅니다.<br />발췌로 공간이 남아도 다른 로어를 추가로 넣지 않습니다.<br />저장된 원문 역시 그대로 유지합니다.

확장 자체의 추정치와 요청 크기 조건에 맞는 발췌만 제안합니다.<br />보고서에 표시되는 줄인 문자 수는 실제 토큰 절감량이 아닙니다.
</details>

> [!IMPORTANT]
> <b>토큰이 무조건 절약되는 것은 아닙니다.</b>
>
> Jev가 발췌를 판단하기 위해 추가 정보를 읽어야 하고, 결과적으로 발췌하지 않을 수도 있어요.<br />중요한 기억의 품질이 우선이라면 꺼 두세요.

#### 5. 그 밖에 알아 두면 좋은 것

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

<b>답변 취소:</b> 답변 취소를 선택하거나 복구할 수 없는 오류가 발생하면 롤플 답변도 생성하지 않습니다.<br />기존 키워드 호출 방식으로 자동 대체하지 않습니다.
</details>

<details>
<summary>검색 결과의 상세 영역에서 더 자세히 볼 수 있는 정보</summary>

- <b>판정 및 발동:</b> 판정 대상 수, 미판정 수, Jev 선택 수, 예산 내 선택 수, 실제 발동 수, 예산 제외 수
- <b>자동 전환:</b> 예상 입력량, 후보 선정 경로, 추가한 기억 후보 수 (사용 시)
- <b>부분 주입:</b> 발췌 질문 수, 선택 수, 최종 적용 수, 줄인 문자 수 (사용 시, 토큰 수는 아님)
- <b>AI 사용량:</b> 요청 배치 수, 요청 시도 입력량 추정치, 공급자 보고 입력/출력/캐시 읽기/쓰기 토큰 (있는 경우)
- <b>기타:</b> 읽기 제한 적용 여부와 소요 시간
</details>

---

## 🧩 함께 쓰면 좋은 확장

#### [게으름뱅이 메모리북 Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

넥서스와 메모리, <b>두 가지 로어북으로 나눠 기억을 수집하는 확장</b>입니다.<br />게으른 사람에게 최적화되어 있습니다.

<b>로어북 예산 관리기와 어떤 호환?</b><br />게으름뱅이 메모리북이 저장해 둔 기억 로어북에 책별 예산과 우선 점수를 지정할 수 있습니다.<br />Jev까지 사용하면 지금 장면에 필요한 과거 사건을 골라 호출할 수 있습니다.

#### [게으름뱅이 월드인포인포 WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)

채팅 화면에 떠 있는 책 버튼으로 <b>이번 답변에 실제로 주입된 로어와 발동 이유</b>를 확인하는 확장입니다.<br />로어 인사이트에서는 로어북별 토큰과 확인된 제외 이유도 볼 수 있습니다.

<b>로어북 예산 관리기와 어떤 호환?</b><br />게으름뱅이 인포인포에서는 예산 관리기의 Jev가 고른 항목 중 실제 주입이 확인된 로어를 🔮로 표시합니다.<br />로어 인사이트에 선택 점수, 후보 경로, 예산 통과를 보여 주고, 동일한 개별 토큰 계측과 실제 주입 근거를 STLO 보고서에도 전달합니다.

#### [로어북 매니저: 게으름뱅이 Lorebook Manager (Sloth)](https://github.com/AmbasaS2/lore-manager#korean)

로어북을<b> 별도의 플로팅 창을 통해</b> 가독성 좋게 읽고 관리할 수 있는 확장입니다.<br />모바일에서도 쉽게 로어 항목을 찾아낼 수 있습니다.

<b>로어북 예산 관리기와 어떤 호환?</b><br />어떤 로어를 얼마나 주입할지는 예산 관리기가, 저장된 내용을 읽고 관리하는 일은 로어북 매니저가 담당합니다.

#### [게으름뱅이 기억 확장 프로그램 4종 연동 사용설명서](docs/four-extensions-guide.md#한국어-안내)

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
- 로어북별 설정은 기존 로어북의 `stlo` 데이터에 저장하고, 캐릭터별 Jev 사용 여부, Jev 전체 주입 예산과 연결 프로필 ID는 확장 설정에 저장합니다. 설정 저장 버튼을 눌러 변경 사항을 반영합니다. 전에 설정한 책이 기본값으로 열린다면 바로 저장하지 말고 월드 정보 편집기에서 책을 불러온 후 다시 확인하세요.
- 원본과 포크를 동시에 활성화하지 마세요. 전환 전 로어북 파일을 백업하세요.

- 기존 `/stlo <로어북 이름>` 명령어도 사용할 수 있습니다. 현재 캐릭터의 연결 책과 해당 캐릭터에서 직접 추가해 저장한 책만 표시합니다. 모든 로어북 보기는 하단 추가 후보만 바꾸며, 연결 책은 잠겨 있습니다. X는 비연동 추가 책의 STLO 설정을 초기화하고 관리 목록에서 제거합니다.
- Jev는 선택 기능이며 기억을 새로 만들거나 저장하지 않습니다. 최근 대화, 적격 배경 및 후보 원문은 선택한 공급자(나노GPT 또는 TypeSafe)에 전달되며, 해당 사용량과 결제 및 공급자 한도가 적용됩니다. [나노GPT 지원 안내](https://nano-gpt.com/support)
- 요청 방식은 기본 자동 분할(묶음당 56K, 공통 맥락 + 질문 하나당 28K 추정 토큰)입니다. Jev 주입 설정의 **단일 요청 우선**은 TypeSafe 직접 연결에서만 필요한 경우 장문 모드를 사용합니다(요청·질문당 230K 추정 토큰). 장문에서는 속도와 정확도가 저하될 수 있으며, 나노GPT는 자동 분할을 유지합니다. 명확한 입력 한도 오류에만 실패한 묶음을 나누고, 일반 오류의 재시도에는 사용자 선택이 필요합니다.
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

> 🐞 오류가 생기면 통합 설정창 오른쪽 아래의 **디버그 로그** 버튼에서 로그를 복사해 제보해 주세요.
