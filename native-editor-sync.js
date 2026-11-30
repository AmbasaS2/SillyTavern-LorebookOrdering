// ST's world_refresh redraws the old editor closure, not the world cache.
// Only explicit verified saves call this helper; no listener or polling.
export function selectedNativeWorld(document, names) {
    const value = document?.getElementById('world_editor_select')?.value;
    if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
    return names[Number(value)] ?? null;
}
export async function rebindNativeWorldAfterWrite(book, persisted, { cache, selectedBook, showEditor, equal }) {
    if (selectedBook() !== book) return false;
    // A new native edit may have entered the cache while we awaited disk.
    // Never replace that newer edit with our verified but older snapshot.
    if (cache.has(book) && !equal(cache.get(book), persisted)) {
        throw Error('Native editor changed while saving; reopen the lorebook before editing again.');
    }
    if (!cache.has(book)) cache.set(book, structuredClone(persisted));
    if (selectedBook() !== book) return false;
    await showEditor(book);
    return true;
}
