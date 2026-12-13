# Adaptive recall coverage

The full and native-filtered modes retain their previous behavior. Above the adaptive input estimate threshold, native hits are supplemented with positive durable-memory cues (including promises, routines, secrets, boundaries and relationship-specific cues), plus up to three explicitly comparable recent source positions from the same chat. All supplemental candidates still receive the existing full Jev judgement. No extra vector search, new model stage, automatic activation, or persistent lore/settings mutation. Explicit reading limits still apply.

The heuristic is deliberately permissive and bounded only by existing request/injection budgets; cue matching is not semantic understanding. Nonmatching implicit or unfamiliar-language memories can still be missed. No native hits still falls back to full judgement. If the coverage union already contains all eligible entries it is reported as full. Unreliable dates, other chat IDs, UID and list ordering cannot establish recency. The in-memory cue cache is scoped to chat/character/group, invalidated by exact content/title changes, bounded to 1024 entries and two million characters, cleared on chat changes. No background work or persistent index.

## Coverage and limitations

Adaptive coverage may approach the full request cost when many eligible entries match. Longer implicit memories without useful metadata or cue overlap can still be missed. No recall heuristic guarantees complete semantic coverage.

Eligible concise entries (up to 512 UTF-16 code units) can be included without requiring a durable cue. Existing Jev judgment, budgets, native search and no-hit fallback remain unchanged.

## Request planning and cache

The routing estimate now computes the same full base plan cost without building every serialized question or every batch on warm cache hits. A bounded in-memory numeric per-entry cache (2048 entries / 2M characters of exact matching inputs) compares world+UID, content, title, normalized keys and reading limit; ID digit length and shared recent dialogue/background are recalculated. It also reuses exact costs in actual adaptive batches. Scope includes chat/character/group/speaker/active book set; chat change clears it. Cache state is not written to settings. Tests compare cold/warm/reordered/edited/limited/oversized plans and 1000+ candidate IDs against the existing estimator. This does not change recall candidate selection or claim actual provider token counts.

### Implicit long memories: metadata lanes

Eligible explicit Memory Books `STMB_slothNexusKind: lt/npc` records are supplemented without requiring a durable keyword. This is read-only, optional metadata. Untyped long memories can be supplemented by two distinct nontrivial normalized terms from bounded title/keys and the latest four visible dialogue messages (at most 4,000 characters); current speaker names alone do not qualify. Intl.Segmenter supports multilingual word boundaries when available. No additional body scan, host tokenizer, vector query, AI call, setting or inferred AU membership. All earlier eligibility exclusions and Jev assessment remain. Role tags and lexical matches can be broad; untyped memories without metadata overlap can still be missed. This is not semantic recall proof.

Metadata term sets use a bounded in-memory cache scoped by the existing adaptive cue cache. Exact bounded title/key text changes invalidate the term set. Latin and space-delimited scripts use a small word matcher; CJK/Thai use Intl.Segmenter when available. No persisted index or extra book reads.

Large books use a bounded working set in the durable-cue cache. Uncached entries run the same cue test; caching does not change candidate inclusion or add model calls.
