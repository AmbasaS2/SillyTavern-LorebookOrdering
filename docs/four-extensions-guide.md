# 📚 Four Sloth extensions — one optional workflow

[한국어 안내 ↓](#한국어-안내)

> **Do I need all four? No!** Keep your existing books. Use the extensions you need.
>
> Set up once. Roleplay as usual!

<img src="../assets/readme/final/en/quickstart-and-integration-mobile.svg" width="440" alt="quickstart and integration mobile" />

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

<img src="../assets/readme/final/en/ui-lorebook-roles.svg" width="440" alt="lorebook roles" />

**Nexus:** who are we now? **Memory:** how did we get here?

Choose two distinct linked books → collection AI → older-Scene Vector or Keyword recall.

<img src="../assets/readme/final/en/ui-collection-settings.svg" width="440" alt="collection settings" />

Try manual collection first.

<details>
<summary>Existing books, AUs and role options</summary>

No books yet? First successful collection can create them. Use chat-only assignments for separate AUs. Register verified previously summarized ranges for manual memories; old metadata alone is not proof of coverage. Core/Current Continuity default to Always on; Anchor (legacy LT) and NPC default to the existing detail mode, normally Vector. Existing Nexus injection changes must be applied explicitly. Set up native vectors when needed. Groups use Original Memory Books; tab and mode are distinct.

</details>

### ③ ⚖️ Set book budgets

**Extensions → Lorebook Budget Management → Budget → current linked books appear automatically; add other books from the bottom picker → edit priority score and maximum injection → Save Settings.**

<img src="../assets/readme/final/en/ui-budget-manager.svg" width="440" alt="budget manager" />

Only the current character's primary and additional linked lorebooks appear automatically (all member-linked books in group chats). Previously saved books from other characters do not appear. Add other books manually and save to keep them in this character's or group's list. The unchecked picker offers active global, chat and persona books; Show all lorebooks expands only the add picker. Linked books are locked against removal and reset. X resets a manually added non-linked book's STLO settings to defaults and removes it from the current list; its lore and links remain. Drag the ≡ handle on each book to save its display order; this does not change priority scores or injection order. Priority score: 5 highest, 1 lowest, default 3 (i for help).

Example: total World Info budget 8,000 tokens; Nexus priority score 5/shared, world lore 4/shared, Memory 3/max 2,000.<br />
A maximum is not a promise to fill it.<br />
Choose Ignore budget for a whole operating book.

<img src="../assets/readme/stlo-guide/en/always-on-settings.svg" width="440" alt="Always-on entries" />

Under each book's Advanced settings, choose one always-on policy. Default means no extra protection; old inherited protection remains until changed per book.

- **Protect first:** Prioritize always-on entries within the budget.
- **Guarantee injection:** Keep them even over budget, but charge their tokens.
- **Exclude from budget:** Keep them without charging the World Info or book budget.

Jev's independent cap and activation conditions remain.

### ④ 🔮 Want Jev? (Optional)

**TypeSafe direct:** in Jev connection settings, choose TypeSafe direct → enter your API key → Save key → Test direct connection (optional) → Save settings. No server plugin is required.

**NanoGPT connection profile:** select an existing native NanoGPT profile with a saved key on a compatible SillyTavern build (standard API), or save a NanoGPT Custom Chat Completion connection profile with either base URL:

- Subscription only: `https://nano-gpt.com/api/subscription/v1` (Billing: Subscription only).
- Standard API: `https://api.nano-gpt.com/api/v1` (legacy: `https://nano-gpt.com/api/v1`); use a key that allows balance spending for pay-as-you-go.

The standard API may charge your balance. STLO never automatically switches endpoints.

**Extensions → Lorebook Budget Management → Jev recall → turn on the current character switch → connection settings → injection budget → Save Settings.**

<img src="../assets/readme/stlo-guide/en/jev-connection-methods.svg" width="440" alt="Jev connection profile and TypeSafe key entry" />

<img src="../assets/readme/final/en/ui-jev-settings.svg" width="440" alt="Jev injection settings" />

Start with defaults. Jev chooses relevant saved lore; the RP model stays unchanged.

<details>
<summary>Review scope and partial injection</summary>

Review all eligible entries (default), native vector and keyword candidates, or switch by input size. Automatic switching supplements native hits with memory cues above the estimated threshold (default 56,000), falling back to all eligible entries when vectors or hits are unavailable. Partial injection (experimental, default off) may use eligible original-paragraph excerpts; full-text admission, budget and recursion remain. No refill from freed space and no guaranteed savings. World Info, per-book and Jev ceilings all apply. Jev budget is not an API input cap. Existing special activation rules remain. Retry or cancel on failure. Groups use per-book Jev. For direct TypeSafe Jev, select the direct connection method in STLO and save your key. No separate server plugin is required. Jev injection settings offers automatic splitting (56K estimated tokens) or single-request preference (TypeSafe direct only; up to 230K estimated tokens when long context is needed). Long contexts may be slower or less accurate.

</details>

### ⑤ 🔖 + 🦦 Open the library from the book

**Right-click the book / long-press on mobile → Link Lorebook Library.**

<img src="../assets/readme/final/en/ui-insight-settings.svg" width="440" alt="insight settings" />

Click a verified entry to open the exact saved entry in the compatible library. Link off opens the built-in reader. Reading existing lore needs no AI.

## 🎮 Now go roleplay!

### ① Save today's memory

> “I will never make important decisions without you again.”

Finish the event → **Collect memories** (`/nextmemory`).

<img src="../assets/readme/final/en/memory-books-workflow-mobile.svg" width="440" alt="memory books workflow mobile" />

Latest three eligible completed Scenes stay always-on; older managed Scenes rotate to Vector or Keywords. Stored text remains intact.

<details>
<summary>Collection and Hide</summary>

Normal collection has no plan approval popup. Default one request per source chunk; optional review can add one. Validated results save; unfinished/unverified source stays. Retained responses may be safely reused. Hide is opt-in, only for verified saved ranges. The same Hide and recent-message settings apply to manual and automatic collection. Hide does not delete chat.

</details>

#### Memory Books mini menu

<img src="../assets/readme/final/en/ui-sloth-mini-menu.svg" width="440" alt="Memory Books mini menu" />

- **Collect memories:** check the source range and message count, then start the normal collection.
- **Partial collection:** collect a specific message range (such as 120–145) or marked Scene. Already collected messages are excluded.

<img src="../assets/readme/final/en/ui-sloth-mini-range.svg" width="440" alt="Partial collection and source range" />

- **Side Prompts:** choose chat messages or a stored Scene, select the prompts, review and approve the drafts.

<img src="../assets/readme/final/en/ui-sloth-mini-side.svg" width="440" alt="Side Prompt selection" />

- **Set collection start:** choose the message where future normal collection begins. Earlier messages are not marked collected or hidden.
- **Clear collection boundary:** clears only the manually chosen start; existing memories and verified collection records remain intact.

<img src="../assets/readme/final/en/ui-sloth-mini-boundary.svg" width="440" alt="Set or clear the collection start" />

While collection is running, tap the icon to see its stage and elapsed time. Manual collection can be cancelled before saving begins.

<details>
<summary>Automatic collection, optional review, Side Prompts and NPC records</summary>

Automatic collection is off by default. Set a token interval (default 50,000) or message interval (default 50) to collect after a reply when both memory books are linked. Optional summary review is off by default and can add at most one AI request; select a separate review AI under Advanced settings → AI settings if desired. Retained responses may be reused without an extra review request. Normal collection has no plan approval or final draft editor.

Hide is off by default; recent collected messages to keep visible defaults to 0. Manual and automatic collection use the same Hide settings. Only verified saved messages may be hidden. Uncollected messages remain visible, and hiding is not deletion.

Commands: /nextmemory (collect), /scenememory 120-145 (partial collection), /sideprompt 120-145 (Side Prompts), /stmb-set-highest 119 (start at 120), /stmb-set-highest none (clear manual start). Registering previous summary coverage is a separate Workshop feature.

Diary, NPC Directory, Memorable Quotes and custom Side Prompts can use their own destination and injection mode (No injection by default). Review, edit and approve drafts. Automatic memory collection does not run these follow-ups; individual Side Prompt trackers can run independently (0 disables them) without collecting Scenes or hiding chat. Connect an existing NPC book or use Memory Workshop → Manage NPCs to organize person-specific records. Normal collection does not create an NPC book; use the NPC records Side Prompt for later updates. Collection, optional review, Workshop and draft translation may use separate AI profiles. Draft translation follows the SillyTavern UI language and translates a proposal's related texts together.

</details>

<details>
<summary>Memory Workshop and undo</summary>

Extensions → Memory Books → Memory Workshop below Advanced settings.

- Memory overview: read-only stored sizes, always-on token estimates, role sizes and duplicate paragraphs.
- AI memory review and cleanup: approve selected exact duplicate removal or Core-to-Anchor proposals. Moved Anchor memories may not be injected every turn.
- Scene maintenance: merge, split or shorten selected events. Back up original memories and review the proposals; unverifiable source ranges may restrict the operation.
- Change existing injection: select allowed recall modes by role and review the changes; the latest three completed Scenes remain always-on.
- Undo latest collection: restore the last verified collection and eligible messages hidden by it. External edits or changed linkage may block undo. Automatic rollback after verified tail deletion is separate and off by default.
- Undo memory revision: undo the latest revision for this story, without choosing a backup file. Later lorebook changes may block restoration.
- Recent collection statistics (Collection settings): last 30 collections in this browser, including AI usage, cost, duration, saves and recovery. The two memory books are not an atomic save, so keep backups.

</details>

<details>
<summary>Memory revision — change an already saved memory</summary>

Memory Books works independently for this feature.

<img src="../assets/readme/final/ko/ko-medium-ui-retcon-location-v53-unified-440.svg" width="440" alt="Memory revision menu (Korean UI)" />

<img src="../assets/readme/final/ko/ko-medium-ui-retcon-input-v53-unified-440.svg" width="440" alt="Memory revision input (Korean UI)" />

1. Memory Books → Memory Workshop → Memory revision.
2. Describe the desired change and select Analyze memories. Example: make it so the two of them have never traveled alone together.
3. Expand proposals, check only the memories to change, and apply the selected revisions.

<img src="../assets/readme/final/ko/ko-medium-ui-retcon-review-v53-unified-440.svg" width="440" alt="Select and review proposed memory revisions (Korean UI)" />

View translation shows the reason, before and after together; saves use the original-language draft. Memory Books saves approved revisions to the actual lorebooks. Jev uses the current saved memories under existing activation and budget rules; WorldInfo Info checks actual injection and Lorebook Manager reads the updated text. Saved translations must still match the source.

Undo the latest revision through Memory Workshop → Undo memory revision. No separate backup download is required, and undo does not call AI. Later lorebook changes may block restoration. Chat history and unchecked memories stay unchanged.

See [Memory Books](https://github.com/AmbasaS2/SillyTavern-MemoryBooks) for the detailed Workshop guide.

</details>

### ② Later, the memory matters

> “Why did you hide it from me again?”

Jev ON can judge the promise's relevance without matching keywords. Jev OFF uses ordinary activation. Just send the RP message!

### ③ Did it really go in?

Tap the floating book.

<img src="../assets/readme/final/en/ui-activated-lore.svg" width="440" alt="activated lore" />

Only verified inserted lore appears. Compatible Jev entries have 🔮.

Not there? Right-click/long-press → **View Lore Insight.**

<img src="../assets/readme/final/en/ui-lore-insight.svg" width="440" alt="lore insight" />

- Inserted: confirmed items and reasons.
- Activated but not inserted: confirmed exclusions and reasons.
- Unconfirmed: count and collapsed details in WorldInfo Info .26 or later. Unknown does not mean excluded.

See book/reason token estimates. Click terms/icons for explanations.

Curious what Jev selected? Open Lorebook Budget Management → Search results, or the scale button in the compatible Chat Top Bar.

<img src="../assets/readme/final/en/ui-jev-report.svg" width="440" alt="jev report" />

Assessed → Jev selected → Within budget → Activated shows the number of entries at each stage. Actual RP injection is a separate result, as are Jev injection budget usage and Jev AI usage. Jev off? A recorded budget run can show the budget report.

<details>
<summary>If a memory is missing</summary>

Check book linkage, conditions, overall/book caps and Jev exclusions. Lore Insight covers activated entries; it does not list all inactive ones. /wi-report shows recorded keyword/recursion information for confirmed entries. Compatible STLO and WII share exact entry/tokenizer measurements and actual request evidence. Unknown is not zero. Verified pre-send inclusion does not guarantee the model uses it or prove provider-side processing.

</details>

### ④ Read the memory, beautifully

Tap a verified lore title to open WorldInfo Info's built-in reader. Stored translations are available for supported translation extensions; right-click or long-press the book and select Original to see the source. If library linking is enabled, tapping an entry instead opens the exact saved entry in Lorebook Manager; without linking or when it is unavailable, the built-in reader opens.

<img src="../assets/readme/final/en/ui-library-reader.svg" width="440" alt="library reader" />

Nexus: Card file or Character directory. Memory: Timeline, Continuous full text or Page-by-page. World lore: Encyclopedia. Search and read stored translations. Reading styles don't change recall or injection order. The reader shows current saved text, not a historical request snapshot.

Close it and go back to RP!

## 🧮 Which number should I look at?

<img src="../assets/readme/final/en/ui-four-metrics.svg" width="440" alt="four metrics" />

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

This documentation refresh follows the final user guides and the current repository manifests; it is a documentation-only change, not a new joint runtime test.

</details>

Illustrations are UI-based examples, not live screenshots. Every integration is optional.


---

---

## 한국어 안내

# 📚 실리태번 로어북 4종 연동 사용설명서

## 네 개 다 깔아야 하나요? 아니요! ✍️(◔◡◔)

필요한 것만 골라 쓰시면 됩니다. 이미 만든 로어북도 그대로!

<b>기본 설정은 처음 한 번만!</b>

<img src="../assets/readme/final/ko/ko-medium-four-extensions-workflow-440-blue.svg" width="440" alt="네 확장, 서로 다른 네 가지 일" />

## 🧩 각 확장, 어떤 기능을 하나요?

[게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

넥서스와 메모리, <b>두 가지 로어북으로 나눠 기억을 수집하는 확장</b>입니다.<br />게으른 사람에게 최적화되어 있습니다.

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-MemoryBooks)

```txt
https://github.com/AmbasaS2/SillyTavern-MemoryBooks
```

[게으름뱅이 로어북 예산 관리기 / Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering#korean) 🔮

각 로어북의 중요도 등을 설정해<b> 로어북 인풋 예산을 관리하는 확장</b>입니다.<br />Jev 기능을 사용하면<b> Jev가 직접 주요도를 판단해 주입</b>할 수도 있습니다.

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering)

```txt
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

[게으름뱅이 월드인포인포 / WorldInfo Info (Sloth)](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo#korean)

채팅 화면에 떠 있는 책 버튼으로 <b>이번 답변에 실제로 주입된 로어와 발동 이유</b>를 확인하는 확장입니다.<br />로어 인사이트에서는 로어북별 토큰과 확인된 제외 이유도 볼 수 있습니다.

[GitHub 다운로드](https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo)

```txt
https://github.com/AmbasaS2/SillyTavern-WorldInfoInfo
```

[로어북 매니저: 게으름뱅이 / Lorebook Manager (Sloth)](https://github.com/AmbasaS2/lore-manager#korean)

로어북을<b> 별도의 플로팅 창을 통해</b> 가독성 좋게 읽고 관리할 수 있는 확장입니다.<br />모바일에서도 쉽게 로어 항목을 찾아낼 수 있습니다.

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

<img src="../assets/readme/final/ko/ko-medium-ui-lorebook-roles-440.svg" width="440" alt="로어북 준비" />

<b>Nexus</b>

지금 우리는 어떤 사이인가?
핵심 사실, 관계, 현재 상태, 장기 기억, NPC

<b>Memory</b>

우리는 어떻게 여기까지 왔나?
지나간 사건 하나하나!

서로 다른 두 책을 지정하세요. <br />책이 없다면 첫 저장 때 생성할 수 있어요.

<i>수집 설정 → 수집에 사용할 AI 선택</i>

<img src="../assets/readme/final/ko/ko-medium-ui-collection-settings-440.svg" width="440" alt="수집 설정" />

이전 Scene의 호출 방식(벡터/키워드)만 확인하면 준비 끝!
<details>
<summary>💡 기존 로어북이나 여러 AU를 쓰는 분만</summary>

- 한 권만 있으면 부족한 책을 지정하거나 첫 수집 저장 때 생성할 수 있습니다.
- 같은 캐릭터의 여러 AU는 <b>이 채팅에만 로어북 따로 지정</b> 체크. 분기 채팅은 기본적으로 기존 책을 공유하므로 따로 관리하려면 원본 로어북 복사(마지막 저장 시점 일치 조건) 또는 빈 로어북으로 시작을 선택하세요.
- 기존 수동 요약을 이어받을 때는 기억 정비소 → 기존 요약 범위 등록에서 이미 저장한 원문 범위만 등록합니다. 예: <code>0-18, 22-25</code>. 기존 STMB\_start/end만으로 수집 완료나 최근 Scene 회전이 보장되는 것은 아닙니다. 시작점 지정과는 다른 기능이에요.
- Nexus의 Core Memory와 Current Continuity는 기본 상시, Anchor(기존 LT)와 NPC는 기존 상세 방식(보통 벡터). 주입 설정에서 각 역할을 선택하고 기존 Nexus 항목 변경은 정비소에서 적용합니다. 관리되는 이전 Scene은 다음 수집 때 호출 방식이 갱신됩니다.
- 벡터는 실리태번 벡터 저장소 설정이 필요합니다.
- 모드와 탭은 별개이며 그룹 채팅은 기존 메모리북 모드입니다.
</details>

<b>⚡ 입력창의 메모리북 미니 메뉴</b>

입력창 옆 메모리북 아이콘으로 기억 수집과 다른 수집 기능을 바로 사용할 수 있어요.
고급 설정에서 아이콘 표시 여부, 위치, 모양과 크기를 선택할 수 있습니다. <br />아이콘 선택지의 첫 번째는 메모리북 책, 기본값은 수달(늘보 아이콘이 없어서…)입니다.

버튼별 자세한 사용법은 메모리북 사용 설명서 ②번을 참고하세요.

더 자세한 설명은: [게으름뱅이 메모리북 / Memory Books (Sloth)](https://github.com/AmbasaS2/SillyTavern-MemoryBooks#korean)

---

## ③ 로어북 예산 설정하기

<i>확장 메뉴 → </i><i><b>로어북 예산 관리기 → 예산 관리</b></i><i> → 현재 연동 책 자동 표시, 필요한 책은 하단에서 추가 → 우선 점수와 최대 주입량 편집 → 설정 저장</i>

<img src="../assets/readme/final/ko/ko-medium-four-ui-budget-manager-440-blue.svg" width="440" alt="로어북 예산 관리" />

현재 캐릭터의 기본·추가 연결 로어북만 자동 표시합니다(그룹 채팅은 모든 멤버의 연결 책). 다른 캐릭터에서 저장한 책은 따라오지 않습니다. 그 외 책은 직접 추가하고 저장하면 현재 캐릭터·그룹의 목록에만 남습니다. 기본 추가 후보는 활성 전역·채팅·페르소나 로어북이며, 모든 로어북 보기는 추가 후보만 넓힙니다. 연결 책은 제거·초기화할 수 없습니다. X는 현재 캐릭터·그룹에 연결되지 않은 수동 추가 책의 STLO 설정을 초기화하고 목록에서 제외하며 원본과 연결은 유지합니다. 각 책 왼쪽 ≡ 핸들을 드래그하면 관리 목록의 표시 순서만 저장되며, 우선 점수와 실제 주입 순서는 바뀌지 않습니다.

<b>예시: 전체 로어북 예산 8,000토큰</b>

- Nexus: 우선 점수 5 / 전체 예산 공유
- 세계관: 우선 점수 4 / 전체 예산 공유
- Memory: 우선 점수 3 / 최대 2,000

중요한 책부터 고려하게 해 줍니다. 2,000은 꼭 채우는 양이 아니라 최대치!

파란불(상시 주입 요소)부터 보호하고 싶다면 해당 책의 세부 설정 → <b>상시 주입 항목 관리 → 우선 보호</b> 선택!

전체 예산과 책별 예산은 그대로 지킵니다.

<details>
<summary>💡 책마다 예산이나 벡터 검색을 더 세밀하게 설정하고 싶다면</summary>

- 예산 방식: 개별 제한 없음 / 전체 로어북 예산에서 n% / 최대 컨텍스트에서 n% / 토큰 / 예산 무시. 우선 점수는 5가 가장 높고 1이 가장 낮으며 기본값은 3입니다. 상시 주입 항목은 책별로 관리합니다.
- 책별 세부 설정에서 상시 주입 항목 관리 방식 하나를 선택합니다. 기본(별도 보호 없음)은 별도 보호를 적용하지 않으며 기존 보호를 상속하던 책은 개별 변경 전까지 유지됩니다.
  - 우선 보호: 예산 안에서 파란불부터 넣습니다.
  - 주입 보장: 예산을 넘겨도 파란불을 넣고 토큰은 차감합니다.
  - 예산 제외: 파란불을 넣되 예산에서는 차감하지 않습니다.
  - Jev 예산과 원래 발동 조건은 유지됩니다.

<img src="../assets/readme/stlo-guide/ko/always-on-settings.svg" width="440" alt="상시 주입 항목 관리" />
- 기존 '예산 무시' 로어는 전체/책별 예산의 예외를 유지합니다. Jev 적용 책에서는 Jev 총예산에 포함되며 Outlet은 Jev 총예산에서 제외됩니다.
- 해당 책 → 세부 설정 → 벡터 유사도 임계값(0\~1). 낮을수록 넓게, 높을수록 비슷한 기억만 검색합니다. 빈 칸은 실리태번 공통 설정을 따릅니다. 검색 최대 개수는 공유하며 책마다 다른 값은 추가 검색 비용이 발생할 수 있어요.
- 세부 설정 → 순서 및 예산의 순서 조정, 책별 예산 초과 시 무작위 제외, 그룹 채팅의 발언 캐릭터별 우선 점수/사용 제한도 선택할 수 있습니다. 세부 조건은 예산 관리기 설명서 ④\~⑤번을 참고하세요.
</details>

---

## ④ Jev 연결하기 (안 쓸 거라면 패스!)

<b>TypeSafe 직접 연결:</b> Jev 연결 설정 → TypeSafe 직접 연결 → API 키 입력 → 키 저장 → 직접 연결 테스트(선택) → 설정 저장. 별도 서버 플러그인은 필요하지 않습니다.

<b>나노GPT 연결 프로필:</b> 호환되는 실리태번에서는 키가 저장된 내장 NanoGPT 프로필(일반 API)을 선택하거나, Chat Completion → Custom → 원하는 나노GPT 주소와 키로 연결 프로필 저장

- 구독 전용: `https://nano-gpt.com/api/subscription/v1` (Billing: Subscription only).
- 일반 API: `https://api.nano-gpt.com/api/v1` (기존 주소: `https://nano-gpt.com/api/v1`); 종량제 사용 시 잔액 결제를 허용하는 키.

일반 API는 잔액이 차감될 수 있으며 STLO가 연결 주소를 자동으로 전환하지 않습니다.

확장 메뉴 → <b>로어북 예산 관리기 → Jev 호출 → 현재 캐릭터 스위치 켜기 → Jev 연결 설정 → Jev 주입 설정에서 전체 예산 지정 → 설정 저장</b>

<img src="../assets/readme/stlo-guide/ko/jev-connection-methods.svg" width="440" alt="Jev 연결 프로필 및 TypeSafe 직접 연결 키 입력" />

<img src="../assets/readme/final/ko/ko-medium-jev-settings-v12-440.svg" width="440" alt="Jev 주입 설정" />

처음엔 기본값 그대로 쓰시는 것을 추천합니다. <br />1:1 채팅의 Jev ON/OFF는 캐릭터별, 연결 프로필, 총예산, 고급 설정은 공통입니다. <br />특정 책만 기존 호출 방식으로 쓰고 싶다면 예산 관리의 해당 로어북 행의 세부 설정에서 <b>Jev 제외</b>를 선택하세요. <br />그룹 채팅은 책별로 설정합니다.

로어북이 아주 큰 경우엔 판정 대상을 변경해 보세요.

<b>🎁 가끔 뜻밖의 기억도 떠올랐으면?</b>

Jev 고급 설정 → 🎁 보너스 스위치 켜기 (기본 꺼짐)

Jev가 지금 장면에 재미나 의외성을 더할 기억도 함께 찾습니다. <br />둘만의 농담이나 뜻밖의 추억도 장면에 어울린다면 선택할 수 있어요. <br />기존 예산은 그대로!

<details>
<summary>💡 판정 방식이나 예산을 더 만지고 싶을 때만</summary>

- 전체 로어북 항목: 기본값. 적격 기억 전체 판단
- 벡터/키워드 검색 후보: 기존 검색에 잡힌 것만 판단
- 입력량에 따라 자동 전환: 예상 입력 기준 기본 56,000토큰입니다. 기준 이하에서는 전체를, 기준을 넘으면 검색 후보에 기억 단서를 보강해 판정합니다. 벡터 검색을 쓸 수 없거나 적격 후보가 없으면 전체를 판정합니다.
- 부분 주입(실험): 기본 꺼짐. 내장 판정 프롬프트, 읽기 제한 없음, Timeline/Scene/Result 구조가 분명한 적격 긴 Scene에서 원문 발췌가 가능합니다. 전문 기준 발동, 재귀, 예산은 그대로. 남는 공간에 다른 기억을 더 넣지 않으며 품질이나 절약을 보장하지 않습니다.
- Jev 요청 방식: 자동 분할(기본 56K 추정 토큰) 또는 단일 요청 우선(TypeSafe 직접 연결에서만 필요 시 장문 모드, 230K 추정 토큰). 장문에서는 속도와 정확도가 저하될 수 있습니다.
- 기본 설정: TypeSafe Jev 1.14 / 최근 메시지 20개(시스템 제외) / 글자 제한 0 / 총 주입 예산 10,000토큰 / 균형 성향. 엄격/관대/사용자 프롬프트도 선택 가능합니다.
- Jev가 읽는 입력량과 골라 주입할 전문 예산은 다릅니다. 후보가 많으면 요청을 나누며, 실패한 배치만 재시도합니다. 복구 불가 또는 답변 취소 시 롤플 생성도 중단되고 기존 키워드 방식으로 자동 대체되지 않습니다.

전체 월드 인포 예산, 책별 예산, Jev 예산을 모두 지킵니다. Jev 예산은 API 입력 상한이 아니에요. 파란불, Sticky, Outlet 등 특수 규칙은 유지됩니다. 실패하면 재시도 또는 답변 취소. 그룹은 책별 Jev 설정을 사용합니다. TypeSafe 직접 연결은 STLO에서 연결 방식 선택 → 키 저장 → 설정 저장. 별도 서버 플러그인은 필요하지 않습니다.
</details>

자세한 설명서는: [게으름뱅이 로어북 예산 관리기 / Lorebook Ordering (Sloth)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering#korean)

---

## ⑤ 월드인포인포와 로어북 매니저 연동하기 (선택 사항)

월드인포인포 책 버튼 → PC 우클릭 / 모바일 꾹 → <b>로어북 서가 연동</b> 체크

<img src="../assets/readme/final/ko/ko-medium-four-ui-insight-settings-440.svg" width="440" alt="책 버튼의 설정 메뉴" />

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

수집 범위와 메시지 수를 확인하고 요약하세요!<br />AI가 미수집 원문에서 완료된 사건을 찾아 저장하고, 진행 중인 사건은 다음 수집을 위해 남겨 둡니다.

<img src="../assets/readme/final/ko/ko-medium-memory-books-workflow-mobile-440-blue.svg" width="440" alt="롤플 → 기억 수집 → 다시 롤플" />

완료 사건은 Memory, <br />현재 상태는 Nexus로!
최근 완료 Scene 3개는 상시<br />이전 Scene은 키워드/벡터

<b>🦥 미니 메뉴에서 할 수 있는 것</b>

<img src="../assets/readme/final/ko/ko-medium-ui-sloth-mini-menu-440-blue.svg" width="440" alt="메모리북 미니 메뉴" />

- <b>기억 수집:</b> 수집 범위와 메시지 수를 확인한 뒤 시작하는 기본 수집
- <b>부분 수집:</b> 특정 메시지 범위(예: 120-145) 또는 표시한 장면만 수집. 이미 수집한 메시지는 제외합니다

<img src="../assets/readme/final/ko/ko-medium-ui-sloth-mini-range-440-blue.svg" width="440" alt="기억 수집과 부분 수집" />

- <b>사이드 프롬프트:</b> 채팅 메시지 범위 또는 저장된 Scene 선택 → 실행할 프롬프트 체크 → 초안 확인 및 승인

<img src="../assets/readme/final/ko/ko-medium-ui-sloth-mini-side-440-blue.svg" width="440" alt="사이드 프롬프트 실행" />

- <b>수집 시작점 지정:</b> 이후 일반 수집을 시작할 메시지 번호 지정<br />이전 메시지를 수집 완료로 표시하거나 숨기지 않습니다.
- <b>수집 경계 초기화:</b> 수동 지정한 시작점만 초기화<br />기존 기억과 실제 수집 기록은 그대로입니다.

<img src="../assets/readme/final/ko/ko-medium-ui-sloth-mini-boundary-440-blue.svg" width="440" alt="수집 시작점과 경계 초기화" />

수집 중 아이콘을 다시 누르면 진행 단계와 경과 시간을 확인할 수 있어요. <br />수동 수집은 저장이 시작되기 전까지 취소할 수 있습니다.

<details>
<summary>💡 수집할 때 알아두면 좋은 것</summary>

요약 검증 기능은 기본 꺼짐이며 AI 요청이 최대 한 번 더 발생합니다. 고급 설정 → AI 설정의 요약 검증 AI에서 수집 AI 또는 별도 검증 AI를 선택할 수 있어요. 진행 중이거나 검증되지 않은 원문은 남겨 두고 보류 응답은 조건이 맞으면 추가 검증 요청 없이 검토하고 재사용합니다. 일반 기억 수집에는 계획 승인이나 최종 본문 편집 팝업이 없으므로 중요한 기억은 저장 후 확인하세요.

/hide 처리는 고급 설정 → 채팅 및 기억 관리에서 켭니다. (기본 꺼짐, 남길 최근 수집 메시지 수 기본 0)<br />최신 메모리북에서는 수동 수집과 자동 수집 모두 같은 숨김 설정을 적용합니다. 검증 및 저장된 메시지만 숨기며 채팅 삭제가 아닙니다. 아직 수집하지 않은 원문은 그대로 남겨 둡니다.

명령어로도 같은 기능을 사용할 수 있습니다. <code>/nextmemory</code> (기억 수집), <code>/scenememory 120-145</code> (부분 수집), <code>/sideprompt 120-145</code> (사이드 프롬프트), <code>/stmb-set-highest 119</code> (120번부터 수집), <code>/stmb-set-highest none</code> (수동 시작점 해제). 시작점 지정은 기존 요약 범위 등록과 다릅니다.
</details>

<details>
<summary>💡 자동 수집, 일기, 명대사, NPC까지 모으고 싶다면</summary>

- 자동 수집: 기본 꺼짐. 토큰(기본 50,000) 또는 메시지(기본 50개) 간격을 정하면 두 기억 책이 연결된 채팅에서 답변 종료 후 수집합니다.
- 사이드 프롬프트: Diary, NPC Directory, Memorable Quotes 등 내장 또는 사용자 프롬프트를 선택하고 대상 책과 주입 방식을 지정합니다. 기본 미주입이며 초안을 확인, 편집, 승인합니다. 자동 기억 수집 자체는 사이드 프롬프트를 후속 실행하지 않지만, 각 사이드 프롬프트의 트래커는 독립적으로 자동 실행할 수 있습니다(0 = 끄기). 트래커만 실행할 때 Scene 수집이나 Hide는 하지 않습니다.
- NPC 관리(선택): 기존 NPC 로어북을 연결하거나 기억 정비소 → NPC 정리하기에서 인물별 기록을 정리할 수 있습니다. 일반 기억 수집만으로 별도 NPC 책이 자동 생성되지는 않습니다. 이후 갱신은 사이드 프롬프트에서 NPC 기록을 선택해 실행하세요.
- AI 프로필은 수집, 선택 검증, 기억 정비소, 초안 번역 용도로 따로 지정할 수 있습니다. 초안 번역은 실리태번 UI 언어를 따르며, 기억 정비소에서는 제안당 버튼 하나로 관련 내용을 함께 번역합니다. 자세한 설정은 메모리북 설명서 ①, ③번과 NPC 관리 부분을 참고하세요.
</details>

<details>
<summary>💡 기억이 쌓였거나 수집을 되돌리고 싶다면? 기억 정비소</summary>

확장 메뉴 → 메모리 북 → 고급 설정 아래 기억 정비소.

- 기억 현황: 저장 분량, 상시 설정 토큰, 역할별 분량, 중복 문단 등을 읽기 전용으로 확인합니다.
- AI 기억 분석 및 정리: 중복 문단 제거, Core → Anchor 이동 등 제안을 보고 원하는 변경만 승인합니다. Anchor로 옮기면 상시 주입되지 않을 수 있어요.
- 기억 조작: 원하는 설정을 입력하면 관련 Nexus / Memory / 연결된 NPC 기록의 수정안을 제안합니다. 승인한 항목만 변경합니다. 자세한 사용 순서는 아래 기억 조작 항목을 참고하세요.
- 사건 정비: 사건 합치기/나누기/줄이기를 필요한 항목에만 적용합니다. 원본 백업 후 변경안을 확인하세요. 원문과 범위를 검증할 수 없는 경우 제한됩니다.
- 기존 기억 주입 방식 변경: 역할별 아이콘 선택기에서 원하는 주입 방식을 지정하고 변경 내용을 검토합니다. 최근 완료 Scene 3개는 상시 주입을 유지하며, 본문과 신규 항목 기본값은 그대로입니다.
- 마지막 수집 되돌리기: 마지막으로 검증 및 저장된 수집과 해당 수집에서 숨긴 메시지를 조건에 따라 복원합니다. 외부 수정이나 연결 변경 등으로 제한될 수 있어요. 메시지 삭제 시 자동 롤백은 별도 선택 기능(기본 꺼짐)입니다.
- 기억 조작 되돌리기: 해당 서사의 마지막 기억 조작을 파일 선택 없이 복원합니다. 이후 로어북이 변경되면 제한됩니다. 마지막 수집 되돌리기와는 별개입니다.
- 수집 설정 → 최근 수집 통계: 최근 30회의 수집 AI 사용량, 비용, 시간, 저장 및 복구 결과를 현재 브라우저에서 확인합니다. 두 기억 책의 저장이 한 번에 성공하거나 취소되는 원자적 저장은 아니므로 별도 백업을 권장합니다.

세부 사용법은 메모리북 설명서 ④\~⑤번을 참고하세요.
</details>

<details>
<summary>💡 이미 저장된 기억을 원하는 설정으로 바꾸고 싶다면? 기억 조작</summary>

기억 조작은 메모리북 단독으로 사용할 수 있습니다.

<img src="../assets/readme/final/ko/ko-medium-ui-retcon-location-v53-unified-440.svg" width="440" alt="기억 분석에서 기억 조작 선택" />

<img src="../assets/readme/final/ko/ko-medium-ui-retcon-input-v53-unified-440.svg" width="440" alt="기억 조작 입력 화면" />

기억 조작 입력 화면 · 설명용 SVG

1. 메모리북 → 기억 정비소 → 기억 조작.
2. 원하는 변경 입력 → 기억 분석하기. 예시) 단둘이 한번도 여행한 적 없는 걸로 조작할래!
3. 여러 수정 제안을 펼쳐 확인 → 바꿀 기억만 체크 → <b>선택한 기억 N개 수정</b>.

<img src="../assets/readme/final/ko/ko-medium-ui-retcon-review-v53-unified-440.svg" width="440" alt="기억 조작 수정 제안 3개 중 2개 선택" />

수정 제안 3개 중 2개 선택 · 설명용 SVG

기억별 번역문 보기로 변경 이유 / 이전 / 이후를 함께 확인할 수 있습니다. 실제 저장은 원문 기준이며 백업 다운로드는 필요하지 않습니다.

<b>다른 확장과는 어떻게 연동되나요?</b>

- 메모리북: 승인된 기억을 실제 로어북에 수정해 저장합니다.
- 로어북 예산 관리기 / Jev: 다음 RP 요청에서 현재 기억을 기존 발동 조건과 예산에 따라 선택합니다.
- 월드인포인포: 수정한 기억이 실제 주입됐는지 확인합니다.
- 로어북 매니저: 수정된 로어북 본문을 서재에서 열람합니다. 기존 번역은 원문 변경 여부를 확인하세요.

<b>잘못 조작했다면?</b> 기억 정비소 → 기억 조작 되돌리기 → 확인. 파일 선택 없이 해당 서사의 마지막 조작 한 건을 복원합니다. 이후 로어북이 변경되면 제한될 수 있으며 AI 호출은 없어요.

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

<b>Jev OFF:</b> 기존 상시/키워드/벡터 호출. 책별 예산과 우선 점수는 Jev를 끄더라도 사용할 수 있습니다.

어느 쪽이든 평소처럼 채팅을 보내시면 돼요!

---

## ③ 실제로 들어간 로어 확인하기

<b>떠 있는 책 버튼</b>을 누르세요

<img src="../assets/readme/final/ko/ko-medium-four-ui-activated-lore-440.svg" width="440" alt="책 버튼과 주입 로어 목록" />

실제 주입 확인 로어만 표시합니다.
Jev 항목은 🔮!<br />숫자 배지는 마지막 일반 롤플의 실제 주입 확인 항목 수입니다. <br />새로고침하거나 채팅을 바꾼 뒤에는 다시 답변을 생성해야 합니다. <br />전송 직전 요청에서 실제 삽입이 확인된 항목을 표시하며, 근거가 없는 경우 미확인으로 남습니다. <br />목록의 발동 방식 아이콘은 저장된 설정, 열람창의 발동 이유는 이번에 실제 기록된 원인입니다.

<b>분명 저장했는데 왜 없지?</b>

책 버튼 우클릭(모바일은 꾹) → <b>로어 인사이트 보기</b>

<img src="../assets/readme/final/ko/ko-medium-four-ui-lore-insight-440.svg" width="440" alt="로어 인사이트" />

- 주입 확인: 실제 들어간 항목과 이유
- 미주입: 발동 조건을 충족했지만 빠진 것이 확인된 항목과 이유
- 미확인: 근거가 부족한 항목(개수와 접힌 상세 목록, 월드인포인포 .26 이상). 미주입이라는 뜻이 아닙니다.

책별/발동 방식별 토큰과 전체 입력 대비 확인된 로어 비중도 볼 수 있어요. <br />용어나 아이콘을 누르면 설명이 펼쳐집니다. 인사이트를 열 때 자동 추정하며 별도 AI 호출은 없습니다. <br />확인된 개별 본문 토큰의 합과 전체 본문을 한 번에 계산한 토큰은 다를 수 있습니다.

<b>Jev가 뭘 골랐는지도 궁금하다면?</b>

로어북 예산 관리기 → <b>검색 결과</b> 또는 호환 챗탑바의 ⚖️ 버튼

<img src="../assets/readme/final/ko/ko-medium-jev-report-v12-440-blue.svg" width="440" alt="Jev 검색 결과" />

판정 완료 → Jev 선택 → 예산 내 선택 → 실제 발동의 항목 수와 <b>실제 주입 여부<br /></b>를 따로 확인합니다.
Jev 주입 예산과 Jev AI 사용량도 별도로 볼 수 있어요. <br />Jev 없이도 예산 검사 기록이 있으면 예산 보고서를 볼 수 있습니다. <br />호환 월드인포인포와 함께 쓰면 실제 주입 근거, 후보 경로, 선택 점수 및 예산 통과 기록(제공되는 경우)을 확인할 수 있습니다.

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

<img src="../assets/readme/final/ko/ko-medium-wii-reader-440.svg" width="440" alt="로어 열람창" />

- 로어 제목과 마크다운으로 렌더링된 본문
- 이번 답변에서 기록된 실제 발동 이유 (키워드, 상시 주입, 벡터, Jev 등)
- 저장된 전체 본문: Jev 부분 주입을 사용했어도 열람창에는 전문이 표시됩니다. <br />실제 발췌 여부는 STLO 보고서를 확인하세요.
- 호환 로어북 매니저(원본/포크)와 로어북 번역기의 유효한 저장 번역을 읽을 수 있습니다. <br />새 AI 번역 요청은 발생하지 않으며, 원문으로 보기 설정도 가능합니다. <br />원문이 바뀌었거나 유효한 번역이 없으면 원문을 표시하고, 서가 연동 시에는 서가 자체의 번역 표시 설정을 따릅니다.

<b>이번에 왜 주입됐는지 궁금하다면 기본 열람창을 사용하세요!</b>

### ④-1 로어북 매니저 연동하기 (선택 사항)

기억을 책처럼 예쁘게 읽고 싶다면 로어북 매니저의 서재로 바로 연결할 수도 있어요.

책 버튼 → PC 우클릭 / 모바일 꾹 → <b>로어북 서가 연동</b> 체크

이제 주입된 로어의 제목을 누르면 호환 로어북 매니저의 서재에서 해당 항목이 열립니다. 이번 답변의 실제 발동 이유는 월드인포인포 기본 열람창에서 확인할 수 있으니, 필요할 때는 연동을 꺼 주세요. (기본값: 꺼짐)

<img src="../assets/readme/final/ko/ko-medium-ui-library-reader-440.svg" width="440" alt="서재 열람" />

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

<img src="../assets/readme/final/ko/ko-medium-four-ui-four-metrics-440-blue.svg" width="440" alt="토큰 통계의 범위" />

저장량, 수집 AI 사용량, 전문 예산, 실제 주입량은 각각 다른 숫자입니다. <br />그림에 나온 해당 보고서를 열어 보세요. <br />로어북 매니저의 통계 역시 저장된 책의 분량입니다.

<details>
<summary>💡 비용, 백업, 호환성 (궁금하신 분들만 확인해 주세요)</summary>

<b>AI 요청이 발생하는 기능</b>

- 메모리북 수집, 검증, 사이드 프롬프트(독립 트래커 포함), AI 기억 정리 / 기억 조작 / 사건 정비 / AI NPC 정리, 사용자가 요청한 초안 번역
- STLO의 선택형 Jev
- 로어북 매니저의 새 AI 번역/AI 수정/키워드 추천

기본 예산 관리, 수집 통계/기억 현황 열람, 월드인포인포, 서재 및 저장 번역 열람은 별도 AI 요청 없이 쓸 수 있습니다. 기존 벡터 제공자 사용량은 별도입니다. AI에 대화/로어가 전달될 수 있으며 보고값, 추정값, 실제 청구액은 구분합니다.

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
