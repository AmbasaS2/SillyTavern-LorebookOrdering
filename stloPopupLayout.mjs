// STLO-owned dialogs only. Native controls remain the source of truth.
export function markStloPopup(popup, size = 'standard') {
    popup.dlg.classList.add('stlo-popup-shell', 'stlo-popup-' + size);
    return popup;
}
export function priorityGlyph(value) {
    return ({5:'⇈',4:'↑',3:'−',2:'↓',1:'⇊'})[value] ?? '−';
}
