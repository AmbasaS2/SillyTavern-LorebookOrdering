// Version 2 stores only explicit extra books and display order per context.
// Do not assign v1's global saved/excluded names to the current character:
// those names have no owner, and native per-book settings remain untouched.
export function createManagerBookIndex(raw, scope) {
    const names = value => new Set(Array.isArray(value) ? value.filter(name => typeof name === 'string' && name.trim()) : []);
    const scopes = value => value?.version === 2 && value.scopes && typeof value.scopes === 'object' && !Array.isArray(value.scopes) ? value.scopes : {};
    const own = scopes(raw);
    const current = Object.hasOwn(own, scope) ? own[scope] : null;
    const added = names(current?.added);
    let order = [...names(current?.order)];
    return {
        snapshot(latest = raw) {
            return {version:2, scopes:{...scopes(latest),[scope]:{added:[...added],order:[...order]}}};
        },
        initial(available, linked) {
            const members = new Set([...linked, ...added]);
            return [...new Set([...order.filter(name => members.has(name)), ...members])].filter(name => available.has(name));
        },
        reorder(visible) {
            const next = [...names(visible)];
            if (next.length === order.length && next.every((name, i) => name === order[i])) return false;
            order = next;
            return true;
        },
        contains(name) { return added.has(name); },
        remember(name, linked) {
            if (linked.has(name) || added.has(name)) return false;
            added.add(name);
            return true;
        },
        remove(name, linked) {
            if (linked.has(name)) return false;
            const changed = added.delete(name);
            const previous = order.length;
            order = order.filter(item => item !== name);
            return changed || previous !== order.length;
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
