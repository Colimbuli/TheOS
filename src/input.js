// Eingabe: Tastatur, Touch (Steuerkreuz + A/B) und Gamepad werden zusammengeführt.
// Logische Tasten: up, down, left, right, a (reden/bestätigen), b (schlagen).
//
// Für die Schneeballschlacht gibt es einen zweiten Kanal (input2): Spieler 2 spielt
// mit WASD und Umschalt/F, mit dem zweiten Gamepad oder mit dem rechten Steuerkreuz
// auf dem Touchscreen. Solange input.duell aus ist, bleibt WASD wie bisher zusätzlich
// Steuerung für Spieler 1.

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'a', Enter: 'a', KeyE: 'a',
  KeyJ: 'b', KeyK: 'b', KeyX: 'b',
  KeyQ: 'swap', Tab: 'swap',
  Escape: 'menu', KeyP: 'menu',
  KeyT: 'tilt',
  KeyM: 'music',
  KeyV: 'full',
  KeyG: 'split',
};

const KEYMAP2 = {
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  ShiftLeft: 'a', ShiftRight: 'a', KeyF: 'a',
};
// Diese Tasten gehören im Duell nur noch Spieler 2
const NUR_P2 = new Set(['KeyW', 'KeyS', 'KeyA', 'KeyD']);

const codes = new Set();   // gedrückte Tasten, damit sich beide Kanäle trennen lassen
const kb = {};
const kb2 = {};
const tc = {};
const tc2 = {};
const latched2 = {};
const latched = {}; // kurze Drücke merken, auch wenn sie zwischen zwei Frames wieder losgelassen werden
let prevA = false, prevB = false, prevS = false, prevM = false, prevG = false;
let onGesture = () => {};

export const input = {
  dir: { x: 0, y: 0 },
  a: false, b: false,
  aPressed: false, bPressed: false, swapPressed: false, menuPressed: false, tiltPressed: false, musicPressed: false, splitPressed: false, fullPressed: false,
  tapY: 0, // kurzer Tipp hoch/runter (für Menüs), auch wenn zwischen zwei Frames losgelassen
  device: 'keyboard',
  duell: false,            // zwei Spieler: WASD gehört dann Spieler 2
};

// Zweiter Spieler (nur im Duell gefüllt)
export const input2 = { dir: { x: 0, y: 0 }, a: false, aPressed: false };
let prevA2 = false;

// Rechtes Steuerkreuz und der zweite Wurfknopf werden nur im Duell gezeigt
export function setZweiSpieler(an) {
  input.duell = !!an;
  document.body.classList.toggle('duell', !!an);
  if (!an) { for (const k in kb2) kb2[k] = false; for (const k in tc2) tc2[k] = false; }
  dispatchEvent(new Event('resize'));          // hochkant wird Platz fürs zweite Steuerkreuz gebraucht
}

export function isTouch() {
  return document.body.classList.contains('touch');
}

export function initInput(gestureCallback) {
  onGesture = gestureCallback || onGesture;
  const neuBerechnen = () => {
    for (const k in kb) kb[k] = false;
    for (const k in kb2) kb2[k] = false;
    for (const c of codes) {
      const k = KEYMAP[c], k2 = KEYMAP2[c];
      if (k && !(input.duell && NUR_P2.has(c))) kb[k] = true;
      if (k2) kb2[k2] = true;
    }
  };
  addEventListener('keydown', (e) => {
    const k = KEYMAP[e.code], k2 = KEYMAP2[e.code];
    if (!k && !k2) return;
    e.preventDefault();
    codes.add(e.code);
    if (!e.repeat) {
      if (k && !(input.duell && NUR_P2.has(e.code))) latched[k] = true;
      if (k2) latched2[k2] = true;
    }
    neuBerechnen();
    input.device = 'keyboard';
    onGesture();
  });
  addEventListener('keyup', (e) => {
    if (!KEYMAP[e.code] && !KEYMAP2[e.code]) return;
    codes.delete(e.code);
    neuBerechnen();
    e.preventDefault();
  });
  addEventListener('blur', () => { codes.clear(); neuBerechnen(); });
  setupTouch();
}

function setupTouch() {
  const enable = () => {
    if (isTouch()) return;
    document.body.classList.add('touch');
    dispatchEvent(new Event('resize'));
  };
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  addEventListener('touchstart', enable, { passive: true });

  const dpad = document.getElementById('dpad');
  const clear = () => { tc.up = tc.down = tc.left = tc.right = false; };
  const setDir = (e) => {
    const r = dpad.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const dead = r.width * 0.12;
    clear();
    if (Math.hypot(dx, dy) < dead) return;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax > ay * 0.5) { tc.left = dx < 0; tc.right = dx > 0; }
    if (ay > ax * 0.5) { tc.up = dy < 0; tc.down = dy > 0; }
  };
  dpad.addEventListener('pointerdown', (e) => {
    dpad.setPointerCapture(e.pointerId);
    setDir(e); input.device = 'touch'; onGesture(); e.preventDefault();
  });
  dpad.addEventListener('pointermove', (e) => { if (dpad.hasPointerCapture(e.pointerId)) setDir(e); });
  dpad.addEventListener('pointerup', clear);
  dpad.addEventListener('pointercancel', clear);

  // Zweites Steuerkreuz rechts – nur im Duell sichtbar
  const dpad2 = document.getElementById('dpad2');
  if (dpad2) {
    const clear2 = () => { tc2.up = tc2.down = tc2.left = tc2.right = false; };
    const setDir2 = (e) => {
      const r = dpad2.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      clear2();
      if (Math.hypot(dx, dy) < r.width * 0.12) return;
      const ax = Math.abs(dx), ay = Math.abs(dy);
      if (ax > ay * 0.5) { tc2.left = dx < 0; tc2.right = dx > 0; }
      if (ay > ax * 0.5) { tc2.up = dy < 0; tc2.down = dy > 0; }
    };
    dpad2.addEventListener('pointerdown', (e) => {
      dpad2.setPointerCapture(e.pointerId);
      setDir2(e); input.device = 'touch'; onGesture(); e.preventDefault();
    });
    dpad2.addEventListener('pointermove', (e) => { if (dpad2.hasPointerCapture(e.pointerId)) setDir2(e); });
    dpad2.addEventListener('pointerup', clear2);
    dpad2.addEventListener('pointercancel', clear2);
  }
  const btn2 = document.getElementById('btnA2');
  if (btn2) {
    const up2 = () => { tc2.a = false; btn2.classList.remove('on'); };
    btn2.addEventListener('pointerdown', (e) => {
      tc2.a = true; latched2.a = true; btn2.classList.add('on'); input.device = 'touch'; onGesture(); e.preventDefault();
    });
    btn2.addEventListener('pointerup', up2);
    btn2.addEventListener('pointercancel', up2);
    btn2.addEventListener('pointerleave', up2);
  }

  for (const [id, k] of [['btnA', 'a'], ['btnB', 'b'], ['btnS', 'swap'], ['btnM', 'menu'], ['btnG', 'split'], ['btnF', 'full']]) {
    const el = document.getElementById(id);
    const up = () => { tc[k] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', (e) => {
      tc[k] = true; latched[k] = true; el.classList.add('on'); input.device = 'touch'; onGesture(); e.preventDefault();
    });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }
}

// nur = null: alle Pads zusammenfassen (Einzelspieler). Sonst nur dieses Pad.
function readGamepads(nur = null) {
  const gp = {};
  let pads = [];
  try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch { return gp; } // im iframe evtl. gesperrt
  const aktiv = pads.filter(Boolean);
  for (let i = 0; i < aktiv.length; i++) {
    if (nur !== null && i !== nur) continue;
    const p = aktiv[i];
    const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (ay < -0.5 || b(12)) gp.up = true;
    if (ay > 0.5 || b(13)) gp.down = true;
    if (ax < -0.5 || b(14)) gp.left = true;
    if (ax > 0.5 || b(15)) gp.right = true;
    if (b(0)) gp.a = true;             // unten (A/Kreuz)
    if (b(9)) gp.menu = true;           // Start: Pause-Menü
    if (b(8)) gp.split = true;          // Select: Gruppe trennen/sammeln
    if (b(1) || b(2)) gp.b = true;     // rechts oder links (B/X)
    if (b(3) || b(4) || b(5)) gp.swap = true; // Y, L, R: Anführer wechseln
  }
  if (Object.keys(gp).length) input.device = 'gamepad';
  return gp;
}

export function pollInput() {
  const gp = readGamepads(input.duell ? 0 : null);
  const held = (k) => !!(kb[k] || tc[k] || gp[k]);
  input.dir.x = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
  input.dir.y = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
  input.a = held('a');
  input.b = held('b');
  input.aPressed = (input.a && !prevA) || !!latched.a;
  input.bPressed = (input.b && !prevB) || !!latched.b;
  const swap = held('swap');
  input.swapPressed = (swap && !prevS) || !!latched.swap;
  prevS = swap;
  const menu = held('menu');
  input.menuPressed = (menu && !prevM) || !!latched.menu;
  prevM = menu;
  input.tiltPressed = !!latched.tilt;
  input.musicPressed = !!latched.music;
  input.fullPressed = !!latched.full;
  const split = held('split');
  input.splitPressed = (split && !prevG) || !!latched.split;
  prevG = split;
  input.tapY = latched.up ? -1 : latched.down ? 1 : 0;
  latched.a = latched.b = latched.swap = latched.up = latched.down = latched.menu = latched.tilt = latched.music = latched.split = latched.full = false;
  if (input.aPressed || input.bPressed) onGesture();
  prevA = input.a;
  prevB = input.b;

  // Spieler 2
  if (input.duell) {
    const gp2 = readGamepads(1);
    const held2 = (k) => !!(kb2[k] || tc2[k] || gp2[k]);
    input2.dir.x = (held2('right') ? 1 : 0) - (held2('left') ? 1 : 0);
    input2.dir.y = (held2('down') ? 1 : 0) - (held2('up') ? 1 : 0);
    input2.a = held2('a');
    input2.aPressed = (input2.a && !prevA2) || !!latched2.a;
    prevA2 = input2.a;
  } else {
    input2.dir.x = input2.dir.y = 0;
    input2.a = input2.aPressed = false;
    prevA2 = false;
  }
  latched2.a = latched2.up = latched2.down = latched2.left = latched2.right = false;
}
