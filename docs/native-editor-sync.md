# Native editor rebind — 2026-11-30

ST 1.19.1 (82b64a45) keeps the native editor's previous full-book data object after a cache replacement. world_refresh only redraws that old object. After verified STLO per-book settings save, call the host showWorldEditor once for the currently selected matching world, even when the drawer is closed. Do not replace newer native cache or switch the selected book. No generation-path work, polling, watchers, or additional backend reads when the cache is present. Native rebind may reset page/open entry. Storage success and rebind failure are distinct. Cross-device CAS and writes initiated during the small asynchronous save window remain outside the guarantee.

Source-only change; rollback parent 8a9c197a18bdb5d1be853b8ec678411e6dcbef79.
