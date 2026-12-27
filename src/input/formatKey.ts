const LABELS: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: 'Shift', Escape: 'Esc' }

/** A key code as it is printed on a keyboard. */
export function formatKey(code: string) { return LABELS[code] ?? code.replace(/^Key/, '').replace(/^Digit/, '') }
