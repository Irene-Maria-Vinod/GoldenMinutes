"use strict";
// Keyboard: `held(code)` for continuous keys, `onPress(code, fn)` for one-shot keys.
const _down = {}, _press = {};
const held = c => (_down[c] ? 1 : 0);
const onPress = (c, fn) => { (_press[c] = _press[c] || []).push(fn); };
const clearKeys = () => { for (const k in _down) _down[k] = false; };

addEventListener("keydown", e => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  _down[e.code] = true;
  (_press[e.code] || []).forEach(f => f());
  if (/^Digit[1-4]$/.test(e.code)) (_press.digit || []).forEach(f => f(+e.code.slice(5)));
});
addEventListener("keyup", e => { _down[e.code] = false; });
addEventListener("blur", clearKeys);
document.addEventListener("visibilitychange", () => { if (document.hidden) clearKeys(); });
