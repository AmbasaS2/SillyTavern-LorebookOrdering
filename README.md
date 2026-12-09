<a name="english"></a>

# ⚖️ Lorebook Ordering (Sloth)

[English](#english) / [한국어](#korean)

**[📖 Interactive user guide](https://ambasas2.github.io/en/lorebook-ordering.html)** | [Four-extension guide](https://ambasas2.github.io/en/sloth-guide.html)

Manage lorebook priorities and token budgets in SillyTavern. Optionally use Jev to recall lore relevant to the current scene.

## Install

Paste this URL into SillyTavern's extension installer:

```text
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

Back up your lorebooks and remove the original STLO before installing this fork. Both use the same internal identifier and must not run together.

## Quick start

- **Budget:** Open Extensions → Lorebook Budget Management → Budget. Set priority scores and maximum injection amounts for your books, then save.
- **Jev recall (optional):** Enable Jev for the current character, choose a connection method and total injection budget, then save.
- **Search results:** Inspect the latest recall or budget report.

Per-book always-on protection, vector sensitivity, group-chat overrides, Jev settings and interactive walkthroughs are in the [full guide](https://ambasas2.github.io/en/lorebook-ordering.html).

## Compatibility & support

Jev and per-book budget trimming require a SillyTavern version supporting `WORLDINFO_SCAN_DONE`. Jev sends recent dialogue and eligible lore to your selected provider (NanoGPT or TypeSafe); provider charges and limits apply. Jev is not required for budget management.

For issues, open **Debug logs** at the bottom right of the manager and copy the relevant log before reporting.

[Changelog](CHANGELOG.md) · [Technical references](#technical-references) · [Issues](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/issues)

---

<a name="korean"></a>

# ⚖️ 게으름뱅이 로어북 예산 관리기

[English](#english) / [한국어](#korean)

**[📖 인터랙티브 사용설명서](https://ambasas2.github.io/ko/lorebook-ordering.html)** | [기억 4종 연동 설명서](https://ambasas2.github.io/ko/sloth-guide.html)

실리태번에서 로어북별 우선 점수와 주입 예산을 관리합니다. Jev를 함께 사용하면 현재 장면에 필요한 로어를 골라 불러올 수 있어요.

## 설치하기

실리태번 확장 설치창에 아래 주소를 입력하세요.

```text
https://github.com/AmbasaS2/SillyTavern-LorebookOrdering
```

로어북을 백업하고 기존 STLO를 삭제한 뒤 설치해 주세요. 내부 식별자가 같아 두 확장을 동시에 실행할 수 없습니다.

## 간단 사용 설명

- **예산 관리:** 확장 메뉴 → 로어북 예산 관리기 → 예산 관리. 책별 우선 점수와 최대 주입량을 지정하고 저장하세요.
- **Jev 호출 (선택):** 현재 캐릭터의 Jev 스위치를 켜고 연결 방식과 전체 주입 예산을 정한 뒤 저장하세요.
- **검색 결과:** 최근 로어북 예산 및 Jev 호출 결과를 확인하세요.

상시 주입 항목 보호, 벡터 민감도, 그룹 채팅 설정, Jev 고급 설정은 [사용설명서](https://ambasas2.github.io/ko/lorebook-ordering.html)에서 직접 눌러 보며 확인할 수 있어요.

## 호환성과 오류 제보

Jev와 로어북별 예산 트리밍에는 `WORLDINFO_SCAN_DONE`을 지원하는 실리태번이 필요합니다. Jev를 사용하면 최근 대화와 적격 로어가 선택한 공급자(나노GPT 또는 TypeSafe)에 전송되며 해당 공급자의 요금과 한도가 적용됩니다. 예산 관리는 Jev 없이도 사용할 수 있습니다.

오류가 생기면 통합 설정창 오른쪽 아래의 **디버그 로그**에서 관련 로그를 복사해 제보해 주세요.

[변경 기록](CHANGELOG.md) · [기술 참고 자료](#technical-references) · [오류 제보](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/issues)

---

<a name="technical-references"></a>

## Technical references / 기술 참고 자료

- [Adaptive coverage](docs/jev-adaptive-coverage.md)
- [Partial injection](docs/jev-partial-injection.md)
- [Measurement contract](docs/memory-metrics-contract-v1.md)
- [Joint stability evidence and limitations](https://github.com/AmbasaS2/lore-manager/blob/main/docs/sloth-suite-stability-20261130.md)
- [Previous full README (historical reference)](https://github.com/AmbasaS2/SillyTavern-LorebookOrdering/blob/5ddbc8d12972ef5d15d0f9b5e1d92aa403786468/README.md)

## Credits & license

- Original ST Lorebook Ordering: [aikohanasaki](https://github.com/aikohanasaki/SillyTavern-LorebookOrdering).
- [Original STMB](https://github.com/aikohanasaki/SillyTavern-MemoryBooks), [upstream translated readmes](readmes/), and [original guides](guides/).
- Decision model: [TypeSafe Jev](https://nano-gpt.com/models/decisions/typesafe/jev-1.14).
- Fork modifications and documentation: AmbasaS2.
- License: [GNU Affero General Public License v3.0](LICENSE).

Copyright © 2026 AmbasaS2. Original author attribution, license and upstream history are retained.
