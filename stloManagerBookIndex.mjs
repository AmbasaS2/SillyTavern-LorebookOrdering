// Names only: the native lorebook remains the source of its settings.
// Explicit removal overrides both character links and legacy saved metadata.
export function createManagerBookIndex(raw) {
    const names = value => new Set(Array.isArray(value) ? value.filter(name => typeof name === 'string' && name.trim()) : []);
    const saved = names(raw?.saved);
    const excluded = names(raw?.excluded);
    const inspected = names(raw?.inspected);
    let order = [...names(raw?.order)];
    const snapshot = () => ({version:1,saved:[...saved],excluded:[...excluded],inspected:[...inspected],...(order.length ? {order:[...order]} : {})});
    return {
        snapshot,
        initial(available, linked) {
            const members = new Set([...(linked ?? []), ...saved]);
            return [...new Set([...order.filter(name => members.has(name)), ...members])].filter(name => available.has(name) && !excluded.has(name));
        },
        reorder(visible) {
            // Keep names outside the current character's view in their previous slots.
            const nextNames = [...names(visible)], visibleSet = new Set(nextNames);
            let cursor = 0;
            const next = order.map(name => visibleSet.has(name) ? nextNames[cursor++] : name);
            next.push(...nextNames.slice(cursor));
            if (next.length === order.length && next.every((name, i) => name === order[i])) return false;
            order = next;
            return true;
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
            order = order.filter(item => item !== name);
            return true;
        },
    };
}

/**
 * Manager-only drag interaction. The list has one delegated start listener and
 * a keyboard fallback; movement/cancel listeners exist only during a gesture.
 * Only the insertion marker changes while dragging. Move the original node
 * once on drop, without rebuilding its controls or touching lorebook contents.
 */
export function installManagerBookReorder(list, { signal, canMove, onMove }) {
    let cancelActive = null;
    const move = (source, target, after) => {
        if (!canMove(source) || !canMove(target) || source === target ||
            source.parentElement !== list || target.parentElement !== list) return false;
        const before = after ? target.nextElementSibling : target;
        if (before === source || source.nextElementSibling === before) return false;
        const focus = list.ownerDocument.activeElement;
        list.insertBefore(source, before);
        if (source.contains(focus)) focus.focus({ preventScroll: true });
        onMove();
        return true;
    };
    const handleFor = event => event.target.closest?.('.stlo-book-drag');
    list.addEventListener('keydown', event => {
        const handle = handleFor(event);
        if (!handle || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        const source = handle.closest('.stlo-book-card');
        if (!canMove(source) || cancelActive) return;
        const after = event.key === 'ArrowDown';
        const target = after ? source.nextElementSibling : source.previousElementSibling;
        event.preventDefault();
        if (target && move(source, target, after)) handle.scrollIntoView({ block: 'nearest' });
    }, { signal });
    list.addEventListener('pointerdown', event => {
        const handle = handleFor(event);
        if (!handle || event.button !== 0 || !event.isPrimary || cancelActive) return;
        const source = handle.closest('.stlo-book-card');
        if (!canMove(source)) return;
        const pointerId = event.pointerId, startY = event.clientY;
        const gesture = new AbortController();
        let dragging = false, marker = null, side = '';
        const scroller = list.closest('.popup-content');
        const mark = (target, nextSide = '') => {
            if (target === marker && nextSide === side) return;
            if (marker) marker.removeAttribute('data-stlo-drop');
            marker = target; side = nextSide;
            if (marker) marker.dataset.stloDrop = side;
        };
        const findTarget = e => {
            const target = list.ownerDocument.elementFromPoint(e.clientX, e.clientY)?.closest('.stlo-book-card');
            if (!target || target === source || target.parentElement !== list || !canMove(target)) return mark(null);
            const bounds = target.getBoundingClientRect();
            mark(target, e.clientY >= bounds.top + bounds.height / 2 ? 'after' : 'before');
        };
        const finish = () => {
            gesture.abort();
            signal.removeEventListener('abort', finish);
            mark(null);
            if (dragging) source.classList.remove('stlo-book-dragging');
            cancelActive = null;
            if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
        };
        try { handle.setPointerCapture(pointerId); } catch { return; }
        cancelActive = finish;
        event.preventDefault();
        handle.focus({ preventScroll: true });
        const options = { signal: gesture.signal };
        handle.addEventListener('pointermove', e => {
            if (e.pointerId !== pointerId) return;
            if (!dragging) {
                if (Math.abs(e.clientY - startY) < 6) return;
                dragging = true;
                source.classList.add('stlo-book-dragging');
            }
            // Scroll only in response to movement near the viewport edge.
            // No timers or animation loop, and ordinary card touches still scroll.
            if (scroller && scroller.scrollHeight > scroller.clientHeight) {
                const r = scroller.getBoundingClientRect();
                if (e.clientY < r.top + 28) scroller.scrollTop -= 20;
                else if (e.clientY > r.bottom - 28) scroller.scrollTop += 20;
            }
            findTarget(e);
        }, options);
        handle.addEventListener('pointerup', e => {
            if (e.pointerId !== pointerId) return;
            if (dragging || Math.abs(e.clientY - startY) >= 6) findTarget(e);
            const target = marker, after = side === 'after';
            finish();
            if (target) move(source, target, after);
        }, options);
        const cancel = e => { if (e.pointerId === pointerId) finish(); };
        handle.addEventListener('pointercancel', cancel, options);
        handle.addEventListener('lostpointercapture', cancel, options);
        signal.addEventListener('abort', finish, { once: true });
    }, { signal });
}
