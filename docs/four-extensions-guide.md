# 📚 Four Sloth extensions: one optional workflow

[한국어 안내 ↓](#한국어-안내)

> **Do I need all four? No!** Keep your existing books. Use the extensions you need.
>
> **Set up once. Roleplay as usual!**<br />Collect memories with Memory Books → use STLO to recall and budget lore on later replies → verify insertion with WorldInfo Info → read it in Lorebook Manager. The last three steps are optional.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/final/en/quickstart-and-integration-mobile.svg" width="480" alt="quickstart and integration mobile" />

## Who does what?

| Extension | Job |
| --- | --- |
| 🦥 [Memory Books](https://github.com/AmbasaS2/SillyTavern-MemoryBooks) | Save memories |
| ⚖️ [STLO](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering) | Manage budgets and optional Jev recall |
| 🔖 [WorldInfo Info](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo) | Verify actual insertion |
| 🦦 [Lorebook Manager](https://github.com/AmbasaS2/lore-manager) | Read, search, translate and edit stored lore |

## 📖 Set up once

### ① Install

Install each chosen extension from its repository. Back up chats, settings, lorebooks and translation data. Do not run a fork and its upstream together. For Lorebook Manager, back up translations and settings and replace only the code: uninstalling the original through the extension manager deletes its translations and settings.

### ② 🦥 Choose two memory books

Individual chat → Extensions → Memory Books → Sloth mode.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/03-lorebooks.svg" width="480" alt="lorebook roles" />

**Nexus:** who are we now? **Memory:** how did we get here?

Prepare two distinct books → collection AI → older-Scene Vector or Keyword recall. If you have no books yet, they can be created on your first approved save.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/04-collection-ai.svg" width="480" alt="collection settings" />

Try manual collection first. Choose a summary preset: Default (no length limit), Dense (500 words), Compact (300), or Essential (150). Each target is for one completed Scene, not the whole collection.

<details>
<summary>Existing books, AUs and role options</summary>

No books yet? First successful collection can create them. Use chat-only assignments for separate AUs. Register verified previously summarized ranges for manual memories; old metadata alone is not proof of coverage. Core/Current Continuity default to Always on; Anchor (legacy LT) and NPC default to the existing detail mode, normally Vector. Existing Nexus injection changes must be applied explicitly. Set up native vectors when needed. Groups use Original Memory Books; tab and mode are distinct.

</details>

### ③ ⚖️ Set book budgets

**Extensions → Lorebook Budget Management → Budget.**<br />Linked books appear automatically. Add other books at the bottom if needed, edit priority scores and maximum injection, then save.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-LorebookOrdering/fec8480cfce9a7dfcb2cce992806df9a4cc174f5/assets/readme/stlo-guide/en/budget-manager.svg" width="480" alt="budget manager" />

Example: total World Info budget 8,000 tokens; Nexus priority 5/shared, world lore 4/shared, Memory 3/max 2,000.<br />A maximum is not a promise to fill it. To prioritize recent memories and key facts, open the book's Advanced settings → Always-on entries → Protect first.

### ④ 🔮 Want Jev? (Optional)

Choose one connection method:

- **TypeSafe direct:** enter the Jev API key, save the key, and optionally test the connection. No separate server plugin is needed.
- **Connection profile:** select a saved NanoGPT (subscription or pay-as-you-go) or TypeSafe Custom profile. For a NanoGPT subscription-only profile, use `https://nano-gpt.com/api/subscription/v1`. For the standard API, use `https://api.nano-gpt.com/api/v1` and a key that allows balance spending.

**Extensions → Lorebook Ordering → Jev recall → enable for the current character → choose a connection and total injection budget → Save Settings.**

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-LorebookOrdering/fec8480cfce9a7dfcb2cce992806df9a4cc174f5/assets/readme/stlo-guide/en/jev-connection-methods.svg" width="480" alt="Jev connection methods" />

Start with all eligible entries, full-text reading and Balanced selection. Change the review scope or reading method only if cost or time becomes a concern. Jev chooses relevant stored lore; your RP model stays unchanged.

<details>
<summary>Candidate modes and experimental options</summary>

- Candidate scope: all eligible entries (default), native vector/keyword candidates, or automatic switching at an estimated 56,000 input tokens. Above the threshold, native hits are supplemented with memory cues. If vectors or candidates are unavailable, all eligible entries are assessed.
- Reading method: full text (default), summary, or summary followed by full-text assessment. The latter may add requests. Injection budgets use the original full text.
- Selection: Strict requires essential lore, Balanced (default) selects concretely useful lore, and Generous includes plausible near-term uses. Optional Bonus can select entertaining unrelated lore under the same budget. It is off by default.
- Request method: automatic splitting (default 56K estimated tokens). TypeSafe direct also offers Prefer a single request (up to 230K estimated tokens when needed). NanoGPT uses automatic splitting.
- Partial injection (experimental, default off) may use eligible original excerpts. Full-text budgeting and recursion remain; freed space is not refilled.

Jev's injection budget is not an API input cap. World Info and per-book limits and their explicit exceptions still apply. Jev is optional, configured per character in one-to-one chats and per book in groups. Ordinary failures require retry or cancellation, not an automatic fallback to keyword recall.

</details>

### ⑤ 🔖 + 🦦 Open the library from the book

**Right-click the book / long-press on mobile → Link Lorebook Library.**

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/en/wii-ui-insight-settings-mobile-wide.svg" width="480" alt="insight settings" />

Click a verified entry to open the exact saved entry in the compatible library. Link off opens the built-in reader. Reading existing lore needs no AI.

## 🎮 Now go roleplay!

### ① Save today's memory

> “I will never make important decisions without you again.”

Finish the event → **Collect memories** (`/nextmemory`).

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/01-workflow.svg" width="480" alt="memory books workflow mobile" />

Latest three eligible completed Scenes stay always-on; older managed Scenes rotate to Vector or Keywords. Stored text remains intact.

<details>
<summary>Collection and Hide</summary>

Manual collection offers a one-time request before generation. Review the new Scenes and Nexus changes in the scrollable confirmation window, then save or cancel. Automatic collection saves without this confirmation.

Default: one AI request per source chunk. Optional summary review can add one. Unfinished source remains available for the next collection. Failed AI responses are not retained for reuse.

Hide is on by default and only hides verified saved ranges. Manual and automatic collection use the same Hide and recent-message settings. Hide does not delete chat.

</details>

#### Memory Books mini menu

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/06-mini-menu.svg" width="480" alt="Memory Books mini menu" />

- **Collect memories:** confirm the range, count, destination, AI, summary prompt and Hide setting. Optionally enter a one-time request, then start collection.
- **Collect a range:** collect a specific message range (such as 120–145) or marked Scene. Already collected messages are excluded.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/09-range-dialog.svg" width="480" alt="Collect a range and source range" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/11-collection-result.svg" width="480" alt="Collection progress and result" />

- **Side Prompts:** choose chat messages or a stored Scene, select prompts, then review, edit, optionally translate and save selected drafts. The settings section supports the same workflow inline.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/12-mini-side-prompts.svg" width="480" alt="Side Prompt selection" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/14-side-prompt-draft.svg" width="480" alt="Inline Side Prompt run and draft review" />

- **Set collection start:** choose the message where future normal collection begins. Earlier messages are not marked collected or hidden.
- **Clear collection start:** clears only the manually chosen start; existing memories and verified collection records remain intact.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/15-collection-start.svg" width="480" alt="Set or clear the collection start" />

While collection is running, tap the icon to see its stage and elapsed time. Manual collection can be cancelled before saving begins.

<details>
<summary>Automatic collection, optional review, Side Prompts and NPC records</summary>

Automatic collection is off by default. Set a token interval (default 50,000) or message interval (default 50) to collect after a reply when both memory books are linked. Optional summary review is off by default and can add at most one AI request; select a separate review AI under Advanced settings → AI settings if desired. Manual collection has a read-only result review before saving. There is no separate plan approval or final draft editor.

Hide is on by default; recent collected messages to keep visible defaults to 0. Manual and automatic collection use the same Hide settings. Only verified saved messages may be hidden. Uncollected messages remain visible, and hiding is not deletion.

Commands: /nextmemory (collect), /scenememory 120-145 (range collection), /sideprompt 120-145 (Side Prompts), /stmb-set-highest 119 (start at 120), /stmb-set-highest none (clear manual start). Registering previous summary coverage is a separate Workshop feature.

Diary, Memorable Quotes and custom Side Prompts can use their own destination and injection mode (No injection by default). Hidden messages are included in manually selected chat ranges. Review, edit and approve drafts. Automatic memory collection does not run these follow-ups; individual Side Prompt trackers can run independently (0 disables them) without collecting Scenes or hiding chat. Connect an existing NPC book or use Memory Workshop → Organize NPCs to organize person-specific records. Normal collection does not create an NPC book. Configure NPC recording in NPC management; select NPC records in the Run Side Prompts dialog for a one-time update. Collection, optional review, Workshop and draft translation may use separate AI profiles. Draft translation follows the SillyTavern UI language and translates a proposal's related texts together.

</details>

<details>
<summary>Want to tidy up or undo saved memories?</summary>

Open **Memory Workshop** next to Current memory on the Sloth home screen.

- Memory overview: see stored memories and their sizes.
- Nexus analysis and cleanup: tidy duplicate or conflicting facts.
- Memory revision: change the story, add events or request a time skip.
- Scene maintenance: merge, split or shorten events.
- Change memory injection: choose how stored memories are recalled.
- Undo the latest collection / Undo Workshop changes: restore the corresponding operation.

See [Memory Books](https://github.com/AmbasaS2/SillyTavern-MemoryBooks) for the detailed steps and safeguards.

</details>

<details>
<summary>Memory revision: change or add memories</summary>

Memory Books works independently for this feature.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/21-revision-menu.svg" width="480" alt="Memory revision menu" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/22-revision-input.svg" width="480" alt="Memory revision input" />

1. Memory Books → Memory Workshop → Memory revision.
2. Describe the desired change and select Analyze memories.
   - Make it so the two have never traveled together.
   - Add a birthday celebration before their first date.
   - Create five years of memories in which they stay together, start their careers and move in together. Invent the important events in between.
3. Expand proposals, select the changes to apply, and save. After a time skip, continue in a new chat linked to the same books.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/en/23-revision-review.svg" width="480" alt="Select and review proposed memory revisions" />

View translation shows the reason, before and after together; saves use the original-language draft. Memory Books saves approved revisions to the actual lorebooks. Jev uses the current saved memories under existing activation and budget rules; WorldInfo Info checks actual injection and Lorebook Manager reads the updated text. Saved translations must still match the source.

Restore an operation through Memory Workshop → Undo maintenance changes. No separate backup download is required, and undo does not call AI. Later lorebook changes may block restoration. Chat history and unchecked memories stay unchanged.

See [Memory Books](https://github.com/AmbasaS2/SillyTavern-MemoryBooks) for the detailed Workshop guide.

</details>

### ② Later, the memory matters

> “Why did you hide it from me again?”

Jev ON can judge the promise's relevance without matching keywords. Jev OFF uses ordinary activation. Just send the RP message!

### ③ Did it really go in?

Tap the floating book, or enable Show book button in Chat Top Bar when that extension is installed.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/en/wii-ui-activated-lore-mobile-wide.svg" width="480" alt="activated lore" />

Only verified inserted lore appears. Compatible Jev entries have 🔮.

Not there? Right-click/long-press → **View Lore Insight.**

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/en/wii-ui-lore-insight-mobile-wide.svg" width="480" alt="lore insight" />

- Inserted: confirmed items and reasons.
- Activated but not inserted: confirmed exclusions and reasons.
- Unconfirmed: count and collapsed details in WorldInfo Info .26 or later. Unknown does not mean excluded.

See book/reason token estimates. Click terms/icons for explanations.

Curious what Jev selected? Open Lorebook Ordering → Search results, or the scale button in the compatible Chat Top Bar. If WorldInfo Info's book is docked there, STLO hides only its duplicate shortcut.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-LorebookOrdering/fec8480cfce9a7dfcb2cce992806df9a4cc174f5/assets/readme/stlo-guide/en/jev-report-mobile.svg" width="480" alt="jev report" />

Assessed → Jev selected → Within budget → Activated shows the number of entries at each stage. Actual RP injection is a separate result, as are Jev injection budget usage and Jev AI usage. Jev off? A recorded budget run can show the budget report.

<details>
<summary>If a memory is missing</summary>

Check book linkage, conditions, overall/book caps and Jev exclusions. Lore Insight covers activated entries; it does not list all inactive ones. /wi-report shows recorded keyword/recursion information for confirmed entries. Compatible STLO and WII share exact entry/tokenizer measurements and actual request evidence. Unknown is not zero. Verified pre-send inclusion does not guarantee the model uses it or prove provider-side processing.

</details>

### ④ Read the memory, beautifully

Tap a verified lore title to open WorldInfo Info's built-in reader. Stored translations are available for supported translation extensions; right-click or long-press the book and select Original to see the source. If library linking is enabled, tapping an entry instead opens the exact saved entry in Lorebook Manager; without linking or when it is unavailable, the built-in reader opens.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/final/en/ui-library-reader.svg" width="480" alt="library reader" />

Nexus: Card file or Character directory. Memory: Timeline, Continuous full text or Page-by-page. World lore: Encyclopedia. Search and read stored translations. Reading styles don't change recall or injection order. The reader shows current saved text, not a historical request snapshot.

Close it and go back to RP!

## 🧮 Which number should I look at?

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/final/en/ui-four-metrics.svg" width="480" alt="four metrics" />

| Question | Where |
| --- | --- |
| AI used for collection? | Memory Books → Recent collection statistics |
| Nexus stored size? | Memory Workshop → Memory overview |
| Jev use and full-text budget? | STLO → Jev search result / budget report |
| Confirmed RP insertion? | WorldInfo Info → Lore Insight |
| Saved content? | Lorebook Manager → library |

<details>
<summary>Costs, backup and compatibility</summary>

Collection/review/Side Prompts, AI maintenance, Jev and new AI translation/editing may send data to providers. Reading stored records and ordinary budget checks make no extra AI requests; native vectors may have separate usage. Reported usage, estimates and billing differ. Back up both books, chat, settings and manager translation data (user/files/). Original JSON ZIP is not a translation backup. Changing modes does not unhide messages; recovery is not a full backup.

Earlier guide and verification baseline: Memory Books 9.4.0-ambasa.7 ([d6c87d1](https://github.com/AmbasaS2/SillyTavern-MemoryBooks/commit/d6c87d1a0cbbdbc14ffcfda9d9e391cefd344687)), STLO 2.2.4-ambasa.12 ([8a9c197](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/commit/8a9c197a18bdb5d1be853b8ec678411e6dcbef79)), WorldInfo Info 1.7.1-ambasa.14 ([1d58bb1](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo/commit/1d58bb1f331418bf7d8b322123a76af9409f0214)), Lorebook Manager 1.4.85-ambasa.86 ([3242559](https://github.com/AmbasaS2/lore-manager/commit/3242559015e6e83392614a57e696adaff9ea9568)). Use a host supporting the structured World Info scan event; WII request verification is scoped to supported Chat Completion routes. Individual test records are in the repositories; this guide is not a claim of new joint testing on every device. All integrations are optional.

Current compatibility check (2026-12-08): Memory Books .98, STLO .37, WorldInfo Info .38, Lorebook Manager .143. [Four-extension contract CI](https://github.com/AmbasaS2/SillyTavern-MemoryBooks/actions/runs/48013052269) passed all 6 cross-extension contract tests and 5 reader fixture tests, including 16 reader/theme combinations. This is not a new full live-provider or installed-device test.

</details>

Every integration is optional.


---

---

## 한국어 안내

# 📚 실리태번 로어북 4종 연동 사용설명서

## 네 개 다 깔아야 하나요? 아니요! ✍️(◔◡◔)

필요한 것만 골라 쓰시면 됩니다. 이미 만든 로어북도 그대로!

<b>처음 설정한 뒤에는 평소처럼 롤플하면 됩니다!</b><br />
메모리북으로 기억 수집 → 다음 롤플에서 STLO가 로어를 호출하고 예산 관리 → 월드인포인포로 실제 주입 확인 → 로어북 매니저에서 읽기.<br />
뒤의 세 확장은 필요한 경우에만 사용하세요.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/final/ko/ko-medium-four-extensions-workflow-440-blue.svg" width="480" alt="네 확장, 서로 다른 네 가지 일" />

## 🧩 각 확장, 어떤 기능을 하나요?

[게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

넥서스와 메모리, <b>두 가지 로어북으로 나눠 기억을 수집하는 확장</b>입니다.<br />게으른 사람에게 최적화되어 있습니다.

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-MemoryBooks)

```txt
https://github.com/AmbasaS2/SillyTavern-MemoryBooks
```

[게으름뱅이 로어북 예산 관리기 / Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering#korean) 🔮

어떤 로어북을 먼저 불러올지, 얼마나 넣을지 정하는 확장입니다.<br />
Jev를 켜면 정확히 같은 키워드가 없어도 지금 장면에 필요한 로어를 골라 줍니다.

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

```txt
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

[게으름뱅이 월드인포인포 / WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)

이번 답변에 실제로 들어간 로어와 발동 이유를 확인하는 확장입니다.<br />
책 버튼을 누르면 목록이 열리고, 로어 인사이트에서 왜 빠졌는지도 확인할 수 있어요.

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo)

```txt
https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo
```

[로어북 매니저: 게으름뱅이 / Lorebook Manager (Sloth)](https://github.com/AmbasaS2/lore-manager#korean)

저장한 로어북을 서재처럼 읽고 검색하거나 번역, 수정할 수 있는 확장입니다.<br />
월드인포인포와 연결하면 궁금한 로어를 서재에서 바로 열 수 있어요.

[GitHub 다운로드](https://github.com/AmbasaS2/lore-manager)

```txt
https://github.com/AmbasaS2/lore-manager
```

<b>어떤 확장을 설치해야 할까요?</b>

- 기억 수집이 귀찮다 → 메모리북
- 저장한 기억을 잘 불러오고 싶다 → STLO
- 이번에 뭐가 들어갔는지 궁금하다 → 월드인포인포
- 기록을 책처럼 읽고 싶다 → 로어북 매니저

전부 해당된다면 네 개 다 사용하셔도 됩니다! (모든 연동은 선택 사항입니다.)

## 📖 사용 설명서

## ① 설치하기

실리태번 → 확장 설치 → 위의 GitHub 주소 붙여넣기 → 설치 → 새로고침

해당 단계에서 가장 중요한 것은 원본과 포크를 동시에 켜지 않는 것입니다. <br />날아가면 안 되는 설정, 번역 파일은 먼저 백업!<br /><b>특히 기존 로어북 매니저를 쓰는 분은 삭제/초기화하지 말고 설정과 번역 기록을 백업한 뒤 코드만 교체하세요.</b> 기존 로북매 삭제 시 번역문과 설정이 사라질 수 있습니다.
---

## ② 메모리북 설정하기

<i>1:1 캐릭터 채팅 → 확장 메뉴 → 메모리 북 → </i><i><b>For 게으름뱅이</b></i><i> 모드</i>

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/03-lorebooks.svg" width="480" alt="로어북 준비" />

<b>Nexus</b>

지금 우리는 어떤 사이인가?
핵심 사실, 관계, 현재 상태, 장기 기억, NPC

<b>Memory</b>

우리는 어떻게 여기까지 왔나?
지나간 사건 하나하나!

서로 다른 두 책을 지정하세요. <br />책이 없다면 첫 저장 때 생성할 수 있어요.

<i>수집 설정 → 수집에 사용할 AI 선택</i>

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/04-collection-ai.svg" width="480" alt="수집 설정" />

이전 Scene의 호출 방식(벡터/키워드)을 확인하면 준비 끝!<br />요약 프롬프트는 디폴트(분량 제한 없음), 밀도형(500단어), 압축형(300단어), 핵심형(150단어) 중 선택할 수 있어요. 분량은 Scene 하나당 영어 단어 수입니다.
<details>
<summary>💡 기존 로어북이나 여러 AU를 쓰는 분만</summary>

- 한 권만 있으면 부족한 책을 지정하거나 첫 수집 저장 때 생성할 수 있습니다.
- 같은 캐릭터의 여러 AU는 고급 설정 → 채팅 및 기억 관리 → 채팅별 로어북 / 분기에서 <b>이 채팅에만 로어북 따로 지정</b>을 선택하세요. 분기 채팅은 기본적으로 기존 책을 공유하므로 따로 관리하려면 원본 로어북 복사(마지막 저장 시점 일치 조건) 또는 빈 로어북으로 시작을 선택하세요.
- 기존 수동 요약을 이어받을 때는 기억 정비소 → 요약 범위 등록에서 이미 저장한 원문 범위만 등록합니다. 예: <code>0-18, 22-25</code>. 기존 STMB\_start/end만으로 수집 완료나 최근 Scene 회전이 보장되는 것은 아닙니다. 시작점 지정과는 다른 기능이에요.
- Nexus의 Core Memory와 Current Continuity는 기본 상시, Anchor(기존 LT)와 NPC는 기존 상세 방식(보통 벡터). 주입 설정에서 각 역할을 선택하고 기존 Nexus 항목 변경은 정비소에서 적용합니다. 관리되는 이전 Scene은 다음 수집 때 호출 방식이 갱신됩니다.
- 벡터는 실리태번 벡터 저장소 설정이 필요합니다.
- 모드와 탭은 별개이며 그룹 채팅은 기존 메모리북 모드입니다.
</details>

<b>⚡ 입력창의 메모리북 미니 메뉴</b>

입력창 옆 메모리북 아이콘으로 기억 수집과 다른 수집 기능을 바로 사용할 수 있어요.
고급 설정에서 아이콘 표시 여부, 위치, 모양과 크기를 선택할 수 있습니다.<br />
아이콘은 20개 중 선택하며 기본값은 메모리북 책입니다.

버튼별 자세한 사용법은 메모리북 사용 설명서 ②번을 참고하세요.

더 자세한 설명은: [게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

---

## ③ 로어북 예산 설정하기

확장 메뉴 → <b>로어북 예산 관리기 → 예산 관리</b><br />
현재 캐릭터에 연결된 책은 자동으로 표시됩니다. 다른 책을 쓰고 싶다면 하단에서 추가하세요.<br />
우선 점수와 최대 주입량을 정하고 설정 저장을 누르면 됩니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-LorebookOrdering/fec8480cfce9a7dfcb2cce992806df9a4cc174f5/assets/readme/stlo-guide/ko/budget-manager.svg" width="480" alt="로어북 예산 관리" />

<b>예시: 전체 로어북 예산 8,000토큰</b>

- Nexus: 우선순위 5 / 전체 예산 공유
- 세계관: 우선순위 4 / 전체 예산 공유
- Memory: 우선순위 3 / 최대 2,000

중요한 책부터 고려하게 해 줍니다. 2,000은 꼭 채우는 양이 아니라 최대치!

최근 기억이나 핵심 설정이 먼저 들어가길 원한다면 해당 책의 세부 설정 → <b>상시 주입 항목 관리 → 우선 보호</b>를 선택하세요.

전체 예산과 책별 예산은 그대로 지킵니다.

<details>
<summary>💡 책마다 예산이나 벡터 검색을 더 세밀하게 설정하고 싶다면</summary>

- 예산 방식: 개별 제한 없음 / 전체 로어북 예산에서 n% / 최대 컨텍스트에서 n% / 토큰 / 예산 무시. 우선 점수 기본값은 3입니다.
- 책별 세부 설정 → 상시 주입 항목 관리에서 기본, 우선 보호, 주입 보장, 예산 제외 중 하나를 선택하세요. 주입 보장과 예산 제외는 전체/책별 예산의 예외이며 Jev 예산은 별도로 적용됩니다.
- 기존 '예산 무시' 로어는 전체/책별 예산의 예외를 유지합니다. Jev 적용 책에서는 Jev 총예산에 포함되며 Outlet은 Jev 총예산에서 제외됩니다.
- 해당 책 → 고급 설정 → 벡터 유사도 임계값(0\~1). 낮을수록 넓게, 높을수록 비슷한 기억만 검색합니다. 빈 칸은 실리태번 공통 설정을 따릅니다. 검색 최대 개수는 공유하며 책마다 다른 값은 추가 검색 비용이 발생할 수 있어요.
- 고급 설정의 순서 조정, 책별 예산 초과 시 무작위 제외, 그룹 채팅의 발언 캐릭터별 우선순위/사용 제한도 선택할 수 있습니다. 세부 조건은 예산 관리기 설명서 ④\~⑤번을 참고하세요.
</details>

---

## ④ Jev 연결하기 (안 쓸 거라면 패스!)

- <b>TypeSafe 직접 연결:</b> Jev API 키 입력 → 키 저장 → 직접 연결 테스트(선택). 별도 서버 플러그인은 필요하지 않습니다.
- <b>연결 프로필:</b> 저장된 나노GPT(구독 또는 종량제)나 TypeSafe Custom 프로필을 선택합니다. 나노GPT 구독 전용 주소는 `https://nano-gpt.com/api/subscription/v1`, 일반 API 주소는 `https://api.nano-gpt.com/api/v1`입니다. 일반 API의 결제는 키와 계정 설정을 따릅니다.

확장 메뉴 → <b>로어북 예산 관리기 → Jev 호출 → 현재 캐릭터 스위치 켜기 → Jev 연결 설정 → Jev 주입 설정에서 전체 예산 지정 → 설정 저장</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-LorebookOrdering/fec8480cfce9a7dfcb2cce992806df9a4cc174f5/assets/readme/stlo-guide/ko/jev-connection-methods.svg" width="480" alt="Jev 연결 방식" />

처음엔 기본값 그대로 쓰시는 것을 추천합니다. <br />1:1 채팅의 Jev ON/OFF는 캐릭터별, 연결 프로필, 총예산, 고급 설정은 공통입니다. <br />특정 책만 기존 호출 방식으로 쓰고 싶다면 예산 관리 카드에서 <b>Jev 제외</b>를 선택하세요. <br />그룹 채팅은 책별로 설정합니다.

처음엔 전체 항목, 전문 읽기, 균형 성향을 그대로 사용해 보세요.<br />
비용이나 시간이 부담될 때만 검토 범위나 읽기 방식을 바꾸면 됩니다.

<b>🎁 가끔 뜻밖의 기억도 떠올랐으면?</b>

Jev 고급 설정 → 🎁 보너스 행의 스위치 켜기 (기본 꺼짐)

지금 장면과 관련이 없어도 불쑥 등장하거나 회상하면 재미있을 로어를 선택할 수 있어요.<br />기억과 세계관 로어 모두 대상이며 기존 주입 예산은 그대로 적용합니다.

<details>
<summary>💡 판정 방식이나 예산을 더 만지고 싶을 때만</summary>

- 전체 로어북 항목: 기본값. 적격 기억 전체 판단
- 벡터/키워드 검색 후보: 기존 검색에 잡힌 것만 판단
- 입력량에 따라 자동 전환: 예상 입력 기준 기본 56,000토큰. 기준 이하면 전체, 넘으면 검색 후보와 기억 단서를 판단합니다. 벡터 검색이 불가능하거나 후보가 없으면 전체를 판단합니다.
- 읽기 방식: 전문(기본), 요약, 요약 선별 후 전문 검토. 공통 설정과 책별 Jev 설정에서 선택합니다. 요약 선별 후 전문 검토는 AI 요청이 추가될 수 있습니다. 예산은 원문 기준입니다.
- 요청 방식: 자동 분할(기본 56K 추정 토큰). TypeSafe 직접 연결은 단일 요청 우선도 선택할 수 있습니다(필요 시 230K 추정 토큰). 나노GPT는 자동 분할을 사용합니다.
- 부분 주입(실험): 기본 꺼짐. 내장 판정 프롬프트, 읽기 제한 없음, Timeline/Scene/Result 구조가 분명한 적격 긴 Scene에서 원문 발췌가 가능합니다. 전문 기준 발동, 재귀, 예산은 그대로. 남는 공간에 다른 기억을 더 넣지 않으며 품질이나 절약을 보장하지 않습니다.
- 기본 설정: TypeSafe Jev 1.14 / 최근 메시지 20개(시스템 제외) / 글자 제한 0 / 총 주입 예산 10,000토큰 / 균형 성향.
- 판정 성향: 엄격은 다음 답변에 필수적인 로어, 균형은 현재 장면에 구체적으로 유용한 로어, 관대는 자연스럽게 이어질 장면에 활용 가능한 로어까지 선택합니다. 관련 없는 재미있는 로어는 보너스의 영역입니다.
- Jev가 읽는 입력량과 골라 주입할 전문 예산은 다릅니다. 후보가 많으면 요청을 나누며, 실패한 배치만 재시도합니다. 복구 불가 또는 답변 취소 시 롤플 생성도 중단되고 기존 키워드 방식으로 자동 대체되지 않습니다.

전체 월드 인포 예산, 책별 예산, Jev 예산을 모두 지킵니다. Jev 예산은 API 입력 상한이 아니에요. 파란불, Sticky, Outlet 등 특수 규칙은 유지됩니다. 실패하면 재시도 또는 답변 취소. 그룹은 책별 Jev 설정을 사용합니다. TypeSafe 직접 연결과 나노GPT 연결 프로필을 지원합니다.
</details>

자세한 설명서는: [게으름뱅이 로어북 예산 관리기 / Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering#korean)

---

## ⑤ 월드인포인포와 로어북 매니저 연동하기 (선택 사항)

월드인포인포 책 버튼 → PC 우클릭 / 모바일 꾹 → <b>로어북 서가 연동</b> 체크

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/ko/ko-medium-four-ui-insight-settings-mobile-wide.svg" width="480" alt="책 버튼의 설정 메뉴" />

주입 확인 로어의 제목을 누르면 호환 로어북 매니저의 해당 항목이 열립니다. <br />연동을 끄면 기본 게으름뱅이 월드인포인포 전용 열람창이 열립니다.

서재만 쓰고 싶다면 매니저의 화면/고급 설정 → 실리태번 기본 화면. 편집과 번역까지 한 화면에서 하려면 로어북 매니저 통합 화면, Foldy를 함께 쓰면 Foldy 연동 화면을 선택하세요. 어느 방식이든 독립 서재를 열 수 있습니다. <br /><b>실제 발동 이유를 보려면 월드인포인포의 기본 열람창(서가 연동 OFF)을 사용하세요!</b>

더 자세한 사용법: <br />[게으름뱅이 월드인포인포 / WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)<br />[로어북 매니저: 게으름뱅이 / Lorebook Manager (Sloth)](https://github.com/AmbasaS2/lore-manager#korean)

---

## 여기까지만 설정하면 됩니다!

평소에는 확장 네 개를 돌아가며 설정하지 않아도 됩니다.

## 🎮 평소 롤플할 때는 이렇게!

## ① 롤플하다 기억 수집하기

> 두 사람이 크게 다퉜다가 화해했습니다.
>
> “다시는 중요한 결정을 혼자 내리지 않을게.”

기억을 요약하고 싶을 때 <br /><i>입력창 옆 메모리북 아이콘 → </i><i><b>기억 수집</b></i><i>을 선택</i>

수집 범위와 메시지 수, 대상 로어북, 수집 AI, 요약 프롬프트 및 Hide 설정을 확인하세요.<br />이번에만 반영할 내용은 이번 수집 요청에 입력합니다.<br />수동 수집에서는 작성된 Scene과 Nexus 변경을 확인하고 저장하거나 취소합니다. 긴 목록은 내부에서 스크롤할 수 있어요.<br />완료된 사건은 기억으로 저장하고 진행 중인 사건은 다음 수집을 위해 남겨 둡니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/01-workflow.svg" width="480" alt="롤플 → 기억 수집 → 다시 롤플" />

완료 사건은 Memory, <br />현재 상태는 Nexus로!
최근 완료 Scene 3개는 상시<br />이전 Scene은 키워드/벡터

<b>🦥 미니 메뉴에서 할 수 있는 것</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/06-mini-menu.svg" width="480" alt="메모리북 미니 메뉴" />

- <b>기억 수집:</b> 범위, 메시지 수, 대상 로어북, 수집 AI, 요약 프롬프트와 Hide 설정을 확인하고 필요하면 이번 수집 요청을 입력한 뒤 시작합니다.
- <b>구간 수집:</b> 특정 메시지 범위(예: 120-145) 또는 표시한 장면만 수집. 이미 수집한 메시지는 제외합니다

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/09-range-dialog.svg" width="480" alt="기억 수집과 구간 수집" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/11-collection-result.svg" width="480" alt="수집 진행과 결과" />

- <b>사이드 프롬프트:</b> 채팅 메시지 범위 또는 저장된 Scene 선택 → 실행할 프롬프트 체크 → 초안 확인·편집·번역 → 선택 저장. 설정의 사이드 프롬프트에서도 같은 작업을 인라인으로 실행할 수 있습니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/12-mini-side-prompts.svg" width="480" alt="사이드 프롬프트 실행" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/14-side-prompt-draft.svg" width="480" alt="사이드 프롬프트 인라인 실행 및 초안" />

- <b>수집 시작점 지정:</b> 이후 일반 수집을 시작할 메시지 번호 지정<br />이전 메시지를 수집 완료로 표시하거나 숨기지 않습니다.
- <b>수집 시작점 해제:</b> 수동 지정한 시작점만 초기화<br />기존 기억과 실제 수집 기록은 그대로입니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/15-collection-start.svg" width="480" alt="수집 시작점과 경계 초기화" />

수집 중 아이콘을 다시 누르면 진행 단계와 경과 시간을 확인할 수 있어요. <br />수동 수집은 저장이 시작되기 전까지 취소할 수 있습니다.

<details>
<summary>💡 수집할 때 알아두면 좋은 것</summary>

요약 검증은 기본 꺼짐입니다. 큰 누락이나 왜곡이 걱정될 때 켜 보세요. AI 요청이 최대 한 번 더 발생할 수 있어요.<br />
수동 수집에서는 결과 확인 후 저장 또는 취소를 선택합니다. 진행 중인 사건은 다음 수집을 위해 남겨 두고, 실패한 AI 응답을 재사용하지 않습니다.<br />
저장이나 Hide 경고가 나왔다면 재수집하기 전에 실제로 저장된 기억과 숨긴 메시지를 확인해 주세요.

/hide 처리는 고급 설정 → 채팅 및 기억 관리에서 설정합니다. (기본 켜짐, 남길 최근 수집 메시지 수 기본 0)<br />최신 메모리북에서는 수동 수집과 자동 수집 모두 같은 숨김 설정을 적용합니다. 검증 및 저장된 메시지만 숨기며 채팅 삭제가 아닙니다. 아직 수집하지 않은 원문은 그대로 남겨 둡니다.

명령어로도 같은 기능을 사용할 수 있습니다. <code>/nextmemory</code> (기억 수집), <code>/scenememory 120-145</code> (구간 수집), <code>/sideprompt 120-145</code> (사이드 프롬프트), <code>/stmb-set-highest 119</code> (120번부터 수집), <code>/stmb-set-highest none</code> (수동 시작점 해제). 시작점 지정은 요약 범위 등록과 다릅니다.
</details>

<details>
<summary>💡 자동 수집, 일기, 명대사, NPC까지 모으고 싶다면</summary>

- 자동 수집: 기본 꺼짐. 토큰(기본 50,000) 또는 메시지(기본 50개) 간격을 정하면 두 기억 책이 연결된 채팅에서 답변 종료 후 수집합니다.
- 사이드 프롬프트: 일기, 명대사 모음 등 내장 또는 사용자 프롬프트를 선택하고 대상 책과 주입 방식을 지정합니다. 단독 실행의 채팅 범위에는 숨긴 메시지도 포함됩니다. 기본 미주입이며 초안을 확인, 편집, 승인합니다. 자동 기억 수집 자체는 사이드 프롬프트를 후속 실행하지 않지만, 각 사이드 프롬프트의 트래커는 독립적으로 자동 실행할 수 있습니다(0 = 끄기). 트래커만 실행할 때 Scene 수집이나 Hide는 하지 않습니다.
- NPC 관리(선택): 기존 NPC 로어북을 연결하거나 기억 정비소 → NPC 정리에서 인물별 기록을 정리할 수 있습니다. 일반 기억 수집만으로 별도 NPC 책이 자동 생성되지는 않습니다. 저장처와 자동 실행은 NPC 관리에서 설정하며, 단독 실행창에서 NPC 기록을 선택할 수 있습니다.
- AI 프로필은 수집, 선택 검증, 기억 정비소, 초안 번역 용도로 따로 지정할 수 있습니다. 초안 번역은 실리태번 UI 언어를 따르며, 기억 정비소에서는 제안당 버튼 하나로 관련 내용을 함께 번역합니다. 자세한 설정은 메모리북 설명서 ①, ③번과 NPC 관리 부분을 참고하세요.
</details>

<details>
<summary>💡 저장한 기억을 정리하거나 되돌리고 싶다면?</summary>

메모리북 기본 화면의 현재 기억 옆 <b>기억 정비소</b>를 누르세요.

- 기억 개요: 저장된 기억과 분량 확인
- Nexus 분석 및 정리: 중복되거나 충돌하는 설정 정리
- 기억 조작: 기존 이야기 변경, 새 사건 추가, 타임스킵
- Scene 정비: 사건 합치기, 나누기, 줄이기
- 기억 주입 변경: 저장된 기억을 언제 불러올지 설정
- 마지막 수집 되돌리기 / 정비 변경 되돌리기: 원하는 작업 복원

자세한 조작법과 안전장치는 [메모리북 사용설명서](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean) ④를 참고하세요.

</details>

<details>
<summary>💡 이미 저장된 기억을 원하는 설정으로 바꾸고 싶다면? 기억 조작</summary>

기억 조작은 메모리북 단독으로 사용할 수 있습니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/21-revision-menu.svg" width="480" alt="기억 편집에서 기억 조작 선택" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/22-revision-input.svg" width="480" alt="기억 조작 입력 화면" />

기억 조작 입력 화면

1. 메모리북 → 기억 정비소 → 기억 조작.
2. 원하는 변경 입력 → 기억 분석하기.
   - 두 사람이 지금까지 한 번도 함께 여행한 적 없는 설정으로 바꿔줘.
   - 첫 데이트 전에 함께 생일을 보낸 기억을 추가해줘.
   - 앞으로 5년간 두 사람이 연애를 이어가고, 각자의 직업을 갖고 동거를 시작한 기억을 만들어줘. 그 사이의 중요한 사건은 자연스럽게 구성해줘.
3. 제안을 펼쳐 확인 → 원하는 변경만 체크 → <b>선택한 변경 N개 적용</b>.

타임스킵 후에는 같은 로어북을 연결한 새 채팅에서 이어가세요.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/notion-guide/ko/23-revision-review.svg" width="480" alt="기억 조작 수정 제안 3개 중 2개 선택" />

수정 제안 3개 중 2개 선택

기억별 번역문 보기로 변경 이유 / 이전 / 이후를 함께 확인할 수 있습니다. 실제 저장은 원문 기준이며 백업 다운로드는 필요하지 않습니다.

<b>다른 확장과는 어떻게 연동되나요?</b>

- 메모리북: 승인된 기억을 실제 로어북에 수정해 저장합니다.
- 로어북 예산 관리기 / Jev: 다음 RP 요청에서 현재 기억을 기존 발동 조건과 예산에 따라 선택합니다.
- 월드인포인포: 수정한 기억이 실제 주입됐는지 확인합니다.
- 로어북 매니저: 수정된 로어북 본문을 서재에서 열람합니다. 기존 번역은 원문 변경 여부를 확인하세요.

<b>잘못 조작했다면?</b><br />기억 정비소 → 정비 변경 되돌리기 → 이력 선택 → 복원 검토 → 복원.<br />이후 로어북이 변경되면 제한될 수 있으며 AI 호출은 없어요.

채팅 원문과 선택하지 않은 기억은 그대로입니다.

[게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean) ④ 기억 정비소에서 자세한 사용법을 확인하세요.
</details>

---

## ② 평소처럼 롤플하기

> 캐릭터가 또 혼자 일을 해결하려고 합니다.
>
> “왜 또 나한테 숨겼어?”

<b>로어북 예산기 </b>

<b>Jev ON 🔮:</b> 같은 키워드가 없어도 예전 약속이 필요한지 판단

<b>Jev OFF:</b> 기존 상시/키워드/벡터 호출. 책별 예산과 우선순위는 Jev를 끄더라도 사용할 수 있습니다.

어느 쪽이든 평소처럼 채팅을 보내시면 돼요!

---

## ③ 실제로 들어간 로어 확인하기

<b>책 버튼</b>을 누르세요.<br />챗탑바가 설치되어 있다면 책 버튼 설정에서 책 버튼을 챗탑바에 표시할 수 있어요.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/ko/wii-docked-lore-mobile.svg" width="480" alt="챗탑바 로어 목록" />

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/ko/ko-medium-four-ui-activated-lore-mobile-wide.svg" width="480" alt="책 버튼과 주입 로어 목록" />

실제 주입 확인 로어만 표시합니다.
Jev 항목은 🔮!<br />숫자 배지는 마지막 일반 롤플의 실제 주입 확인 항목 수입니다. <br />새로고침하거나 채팅을 바꾼 뒤에는 다시 답변을 생성해야 합니다. <br />전송 직전 요청에서 실제 삽입이 확인된 항목을 표시하며, 근거가 없는 경우 미확인으로 남습니다. <br />목록의 발동 방식 아이콘은 저장된 설정, 열람창의 발동 이유는 이번에 실제 기록된 원인입니다.

<b>분명 저장했는데 왜 없지?</b>

책 버튼 우클릭(모바일은 꾹) → <b>로어 인사이트 보기</b>

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/ko/ko-medium-four-ui-lore-insight-mobile-wide.svg" width="480" alt="로어 인사이트" />

- 주입 확인: 실제 들어간 항목과 이유
- 미주입: 발동 조건을 충족했지만 빠진 것이 확인된 항목과 이유
- 미확인: 근거가 부족한 항목(개수와 접힌 상세 목록, 월드인포인포 .26 이상). 미주입이라는 뜻이 아닙니다.

책별/발동 방식별 토큰과 전체 입력 대비 확인된 로어 비중도 볼 수 있어요. <br />용어나 아이콘을 누르면 설명이 펼쳐집니다. 인사이트를 열 때 자동 추정하며 별도 AI 호출은 없습니다. <br />확인된 개별 본문 토큰의 합과 전체 본문을 한 번에 계산한 토큰은 다를 수 있습니다.

<b>Jev가 뭘 골랐는지도 궁금하다면?</b>

로어북 예산 관리기 → <b>검색 결과</b><br />월드인포인포 책 버튼을 챗탑바에 표시하지 않은 경우 호환 챗탑바의 ⚖️ 버튼으로도 열 수 있어요. 책 버튼을 표시하면 STLO의 중복 바로가기만 사라집니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-LorebookOrdering/fec8480cfce9a7dfcb2cce992806df9a4cc174f5/assets/readme/stlo-guide/ko/jev-report-mobile.svg" width="480" alt="Jev 검색 결과" />

판정 완료 → Jev 선택 → 예산 내 선택 → 실제 발동의 항목 수와 <b>실제 주입 여부<br /></b>를 따로 확인합니다.
Jev 주입 예산과 Jev AI 사용량도 별도로 볼 수 있어요.<br />Jev 없이도 예산 검사 기록이 있으면 예산 보고서를 볼 수 있습니다.<br />월드인포인포를 함께 사용하면 겹치는 발동 목록과 실제 주입 상세는 기본적으로 접혀 있습니다. <br />호환 월드인포인포와 함께 쓰면 실제 주입 근거, 후보 경로, 선택 점수 및 예산 통과 기록(제공되는 경우)을 확인할 수 있습니다.

<details>
<summary>🔎 기억이 안 들어왔을 때 체크</summary>

- 현재 채팅에 책이 연결됐나요?
- 로어가 활성화되어 있고 조건에 맞나요?
- 전체/책별 예산에서 밀렸나요?
- Jev 대상에서 제외하지 않았나요?

로어 인사이트는 발동된 항목을 중심으로 확인하며 미발동 항목은 개별 목록에 넣지 않습니다. /wi-report는 확인된 주입 항목의 키워드 및 재귀 기록입니다. 호환 STLO와 월드인포인포는 실제 요청 근거와 동일 본문과 토크나이저의 개별 토큰을 공유합니다. 미확인은 미주입이 아니며 미계측은 0이 아닙니다. 실제 주입되어도 모델 활용을 보장하지는 않습니다.
</details>

<details>
<summary>💡 정확한 주입 위치나 키워드를 확인하고 싶다면</summary>

- 책 버튼 우클릭/길게 누르기 → 로어북별로 묶기 OFF / 주입 순서대로 표시 ON / 대화 메시지 위치 표시 ON. 책 구분 없이 실제 배치 위치를 확인할 수 있습니다.
- Sticky의 📌 숫자는 남은 활성 유지 횟수이며 실제 주입을 보장하지 않습니다. 주입 로어 토큰 합계 표시도 설정에서 켤 수 있습니다(기본 꺼짐).
- <code>/wi-report</code>: 기록된 키워드 일치 횟수와 재귀 발동 확인. Jev는 키워드 빈도에 포함되지 않습니다. 저장된 보고서는 새로고침 후에도 확인할 수 있습니다.
- <code>/wi-triggered</code>: 마지막 표시 로어 목록을 JSON으로 반환. <code>/wi-position-reset</code>: 책 버튼 위치 초기화.
</details>

---

## ④ 궁금한 로어 제목 누르기

주입된 로어 목록에서 궁금한 제목을 누르면 <b>월드인포인포의 기본 열람창</b>이 열립니다.

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-WorldInfoInfo/0dbd51099f192eaae592e6a18ad5782bc43be9a5/assets/readme/final/ko/ko-medium-wii-reader-mobile-wide.svg" width="480" alt="로어 열람창" />

- 로어 제목과 마크다운으로 렌더링된 본문
- 이번 답변에서 기록된 실제 발동 이유 (키워드, 상시 주입, 벡터, Jev 등)
- 저장된 전체 본문: Jev 부분 주입을 사용했어도 열람창에는 전문이 표시됩니다. <br />실제 발췌 여부는 STLO 보고서를 확인하세요.
- 호환 로어북 매니저(원본/포크)와 로어북 번역기의 유효한 저장 번역을 읽을 수 있습니다. <br />새 AI 번역 요청은 발생하지 않으며, 원문으로 보기 설정도 가능합니다. <br />원문이 바뀌었거나 유효한 번역이 없으면 원문을 표시하고, 서가 연동 시에는 서가 자체의 번역 표시 설정을 따릅니다.

<b>이번에 왜 주입됐는지 궁금하다면 기본 열람창을 사용하세요!</b>

### ④-1 로어북 매니저 연동하기 (선택 사항)

기억을 책처럼 예쁘게 읽고 싶다면 로어북 매니저의 서재로 바로 연결할 수도 있어요.

책 버튼 → PC 우클릭 / 모바일 꾹 → <b>로어북 서가 연동</b> 체크

이제 주입된 로어의 제목을 누르면 호환 로어북 매니저의 서재에서 해당 항목이 열립니다. 이번 답변의 실제 발동 이유는 월드인포인포 기본 열람창에서 확인할 수 있으니, 필요할 때는 연동을 꺼 주세요. (기본값: 꺼짐)

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/final/ko/ko-medium-ui-library-reader-440.svg" width="480" alt="서재 열람" />

- 🧭 Nexus: 카드파일/인물록
- 📕 Memory: 타임라인/연속 기록장/페이지 넘김
- 🌍 세계관: 백과사전

취향대로 읽고, 검색하고, 저장 번역을 확인하세요. <br />읽기 방식은 실제 발동 및 주입 순서를 바꾸지 않습니다.

<details>
<summary>💡 서재를 더 잘 활용하고 싶다면</summary>

- 돋보기 → 제목, 키워드, 본문(원문과 저장 번역) 검색 → Enter. 전체 서가 또는 현재 책만 검색할 수 있습니다.
- 서가 톱니바퀴: 현재 캐릭터 연결 책만 보기, 태그/즐겨찾기, 마지막 항목 다시 열기, 테마와 메모리 보기 방식 선택.
- 항목의 … 메뉴에서 원문/번역 수정, 번역, 월드 인포 해당 항목 열기 등을 할 수 있습니다. 통합 화면에서는 여러 로어의 발동 조건, 위치, 순서 등 일괄 편집도 가능합니다.
- 번역 설정에서는 AI 연결 프로필 또는 구글 번역, 본문/제목/호출 키워드 번역을 선택합니다. 번역된 제목과 키워드는 읽기용이며 실제 호출 키워드를 바꾸지 않습니다. 원문 자동 반영은 필요할 때만 켜세요.
- 여러 책의 일괄 번역, 원문 변경 시 재번역, 저장 번역 표시 등은 개별 로어북 매니저 설명서 ④번을 참고하세요.
</details>

연동하지 않아도 확장 메뉴 → <b>로어북 매니저</b>에서 언제든 서재를 열 수 있어요.

<b>다 읽었으면 다시 롤플!</b> 또 기억을 수집하고 싶을 때 ①부터 반복하면 됩니다.

---

## 🧮 각 확장에서 확인할 수 있는 토큰 정보 (궁금한 분만)

<img src="https://raw.githubusercontent.com/AmbasaS2/SillyTavern-MemoryBooks/f7120ee1224c16d24437844f1d6bf710cd789e56/assets/readme/final/ko/ko-medium-four-ui-four-metrics-440-blue.svg" width="480" alt="토큰 통계의 범위" />

<b>어떤 숫자가 궁금한가요?</b>

- 저장한 기억이 얼마나 큰지 → 메모리북 기억 개요 / 로어북 매니저 토큰 통계
- 기억 수집에 쓴 AI 토큰과 비용 → 메모리북 최근 수집 통계
- Jev가 읽은 양과 골라낸 로어의 예산 → STLO 검색 결과
- 이번 롤플에 실제로 들어간 로어 분량 → 월드인포인포 로어 인사이트

이 숫자들은 서로 다른 분량이므로 같을 필요가 없습니다.

<details>
<summary>💡 비용, 백업, 호환성 (궁금하신 분들만 확인해 주세요)</summary>

<b>AI 요청이 발생하는 기능</b>

- 메모리북 수집, 검증, 사이드 프롬프트(독립 트래커 포함), AI 기억 정리 / 기억 조작 / 사건 정비 / AI NPC 정리, 사용자가 요청한 초안 번역
- STLO의 선택형 Jev
- 로어북 매니저의 새 AI 번역/AI 수정/키워드 추천

기본 예산 관리, 수집 통계/기억 개요 열람, 월드인포인포, 서재 및 저장 번역 열람은 별도 AI 요청 없이 쓸 수 있습니다. 기존 벡터 제공자 사용량은 별도입니다. AI에 대화/로어가 전달될 수 있으며 보고값, 추정값, 실제 청구액은 구분합니다.

<b>연동 확인 기준 (2026-12-08)</b>

메모리북 .98 / STLO .37 / 월드인포인포 .38 / 로어북 매니저 .143 조합의 [4종 연동 계약 테스트](https://github.com/AmbasaS2/SillyTavern-MemoryBooks/actions/runs/48013052269)가 통과했습니다. 계약 테스트 6개와 서재 연결 테스트 5개를 확인했으며 실제 사용자 설치 환경과 실시간 AI 공급자까지 통합 검증한 것은 아닙니다.

<b>백업</b>

두 기억 책, 채팅, 설정, 번역 기록(user/files/)을 보존하세요. 원본 로어북 ZIP과 번역 포함 백업은 별개입니다. 숨긴 메시지는 모드를 바꿔도 자동 복원되지 않으며 복구 기록은 전체 백업을 대신하지 않습니다.

로어북 매니저 → 로어북 백업에서 지금 백업, 자동 백업(기본 꺼짐), 전체 백업 내보내기와 복원을 사용할 수 있습니다. 번역 기록은 서버의 사용자별 <code>user/files/</code> 폴더에 <code>lore-manager-translation-*.json</code>, <code>lore-manager-translation-index-v1.json</code> 및 관련 복구 파일로 보관됩니다. 버전 교체를 위해 번역본/백업/전체 데이터 초기화 버튼을 누르지 마세요.
</details>

#### 📋 원작 및 라이선스

<b>🦥 게으름뱅이 메모리북</b>

[원작 저장소](https://github.com/aikohanasaki/SillyTavern-MemoryBooks) / [게으름뱅이 버전 저장소](https://github.com/AmbasaS2/SillyTavern-MemoryBooks) / [AGPL-3.0 라이선스](https://github.com/AmbasaS2/SillyTavern-MemoryBooks/blob/main/LICENSE)

[원본 시작 안내](https://github.com/AmbasaS2/SillyTavern-MemoryBooks/blob/main/Start_Here.md) / [실리태번 기억 방식 설명](https://www.hanasaki.ai/ref/stmemory.html)

<b>⚖️ 게으름뱅이 로어북 예산 관리기</b>

[STLO 원작 저장소](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering) / [게으름뱅이 버전 저장소](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering) / [AGPL-3.0 라이선스](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/blob/main/LICENSE)

<b>🔖 게으름뱅이 월드인포인포</b>

[원작 저장소](https://github.com/LenAnderson/SillyTavern-WorldInfoInfo) / [기반 포크 저장소](https://github.com/aikohanasaki/SillyTavern-WorldInfoInfo) / [게으름뱅이 버전 저장소](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo) / [AGPL-3.0 라이선스](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo/blob/master/LICENSE)

<b>🦦 로어북 매니저: 게으름뱅이</b>

[원작 저장소](https://github.com/foreverharibo-boop/lore-manager) / [게으름뱅이 버전 저장소](https://github.com/AmbasaS2/lore-manager) / [원본 README](https://github.com/AmbasaS2/lore-manager/blob/main/docs/UPSTREAM_README.md) / [AGPL-3.0-only 라이선스](https://github.com/AmbasaS2/lore-manager/blob/main/LICENSE) / [NOTICE](https://github.com/AmbasaS2/lore-manager/blob/main/NOTICE)

---

Copyright © 2026 AmbasaS2<br />Licensed under the GNU Affero General Public License v3.0.
