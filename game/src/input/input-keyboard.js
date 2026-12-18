// Keyboard input mapped to game actions: 1-9 pick a hand card, S / ArrowUp send it to STRIKE, D /
// ArrowDown to WARD, Backspace recalls the last card, Space or Enter ends the turn, H help, M mute,
// Escape back, R restart.

const MAP = {
  ' ': 'confirm',
  Enter: 'confirm',
  s: 'strike',
  S: 'strike',
  ArrowUp: 'strike',
  d: 'ward',
  D: 'ward',
  ArrowDown: 'ward',
  Backspace: 'recall',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  h: 'help',
  H: 'help',
  m: 'mute',
  M: 'mute',
  Escape: 'back',
  r: 'restart',
  R: 'restart',
};

/** The action a key event means: { action, index? } or null. */
export function actionForKey(key) {
  if (/^[1-9]$/.test(key)) return { action: 'pick', index: Number(key) - 1 };
  const action = MAP[key];
  return action ? { action } : null;
}

export function attachKeyboard(onAction) {
  window.addEventListener('keydown', (event) => {
    const found = actionForKey(event.key);
    if (found === null) return;
    event.preventDefault();
    onAction(found);
  });
}
