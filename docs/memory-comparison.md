# Memory search comparison — recovery candidate, not a completed feature

The four requested modes are retained in the UI. Native-dependent routes are disabled before execution. If automatic resolves to all entries, it is labeled as the same route; selecting both is optional and shares a request. This does not constitute a working comparison of independent native and Jev retrieval methods. Do not release this as complete until the native isolation blocker is resolved.

Open **Search results** → **Compare memory searches**. The view quotes the latest captured message and marks your current mode. Expand **Chat and comparison conditions** to review the chat, captured message range, active lorebooks, saved budgets, and subscription profile. Choose at least two modes. The comparison button shows the selected count. Starting the comparison authorizes requests to the displayed NanoGPT subscription profile for supported Jev routes. Refresh the conditions to take a new snapshot.

Jev’s **All entries** route uses the same candidate rules, model, prompt choices, input limits, batches and full-text budget admission as ordinary Jev. In a one-to-one chat this models Jev enabled for the selected character and honors book exclusions. In a group it uses the known speaker and the existing per-book opt-ins. The snapshot uses recorded dialogue and attached lore prior to generation-time preprocessing. Managed lore that depends on a companion’s live story or cast filters is unavailable for detached comparison.

The table shows each mode’s selection count, original-text tokens, and elapsed time, followed by each memory’s selection and full-text budget admission. Each memory is identified by lorebook and UID. Open its title to read the original entry. **Show differences only** hides memories selected by every completed mode. Original-text tokens come from the local SillyTavern tokenizer when available. AI input and output totals come from provider usage. Request figures describe the displayed attempt. Retrying can reuse completed batches from the same snapshot. RP activation and injection are unmeasured because comparison generates no RP reply. **Use this mode** stages the change in the Jev tab for review and saving.

## SillyTavern isolation

SillyTavern 1.19.1 exposes `checkWorldInfo()` with a dry-run flag. That flag suppresses storage of new timed effects and some activity, but the call still:

- Emits `WORLDINFO_ENTRIES_LOADED` and `WORLDINFO_SCAN_DONE`, reaching installed extensions and allowing those extensions to modify the scan.
- Constructs `WorldInfoTimedEffects`, which initializes or cleans timed metadata, while the dry scan skips existing sticky and cooldown checks.
- Can write the Author’s Note extension prompt and clears the scan buffer’s externally activated entries.

The native vector interceptor can synchronize the persistent vector index and emits `WORLDINFO_FORCE_ACTIVATE`. Restoring a few known objects afterward would leave the already delivered events, index changes, and potential interactions with concurrent generation. See [World Info source](https://github.com/SillyTavern/SillyTavern/blob/4415f91041b9f716b5de6f32b3401684319bd7cc/public/scripts/world-info.js#L4710) and [vector activation source](https://github.com/SillyTavern/SillyTavern/blob/4415f91041b9f716b5de6f32b3401684319bd7cc/public/scripts/extensions/vectors/index.js#L1625).

The comparison reports built-in search and Jev's filtered route as unavailable on this host. **Switch by input size** follows the saved threshold. It can run and share the result of **All entries** when its route resolves to all entries under the captured conditions. A filtered route stays unavailable, including cases where a real scan could later fall back to all entries due to candidate coverage. Completing native modes requires a host interface that accepts detached scan inputs, uses a read-only vector query, and returns candidates without touching live metadata, prompts, activation state or extension events.

Comparison is loaded on demand. It never runs during ordinary generation, persists no comparison state, and sends no provider request on opening the settings or comparison views. The isolated host regression uses synthetic provider transport and checks the events, chat, metadata, cache, settings and normal generation after comparison.
