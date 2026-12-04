// Names only: the native lorebook remains the source of its settings.
// Explicit removal overrides both character links and legacy saved metadata.
export function createManagerBookIndex(raw) {
    const names = value => new Set(Array.isArray(value) ? value.filter(name => typeof name === 'string' && name.trim()) : []);
    const saved = names(raw?.saved);
    const excluded = names(raw?.excluded);
    const inspected = names(raw?.inspected);
    const snapshot = () => ({version:1,saved:[...saved],excluded:[...excluded],inspected:[...inspected]});
    return {
        snapshot,
        initial(available, linked) {
            return [...new Set([...(linked ?? []), ...saved])].filter(name => available.has(name) && !excluded.has(name));
        },
        needsInspection(name) { return !saved.has(name) && !excluded.has(name) && !inspected.has(name); },
        observe(name, settings) {
            if (excluded.has(name)) return false;
            let changed = false;
            if (!inspected.has(name)) { inspected.add(name); changed = true; }
            if (settings && typeof settings === 'object' && !Array.isArray(settings) &&
                Object.keys(settings).length && !saved.has(name)) { saved.add(name); changed = true; }
            return changed;
        },
        contains(name) { return saved.has(name) && !excluded.has(name); },
        hidden(name) { return excluded.has(name); },
        remember(name) {
            const changed = !saved.has(name) || excluded.has(name) || !inspected.has(name);
            saved.add(name); excluded.delete(name); inspected.add(name);
            return changed;
        },
        remove(name) {
            if (excluded.has(name)) return false;
            excluded.add(name); saved.delete(name); inspected.add(name);
            return true;
        },
    };
}
