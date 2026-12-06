// Spielstände im Browser (localStorage): ein Autosave plus drei feste Speicherplätze.
// Dazu ein kurzer Speichercode zum Abschreiben – falls der Browser-Speicher gesperrt ist
// (z. B. in manchen eingebetteten Seiten) oder um auf einem anderen Gerät weiterzuspielen.

const AUTO = 'theos-save-v1';
const SLOT = (n) => `theos-slot-${n}`;
export const SLOTS = 3;

export function snapshot(game) {
  const L = game.party[0];
  return {
    v: 1, savedAt: Date.now(),
    mapId: game.mapId, x: L.x, y: L.y, dir: L.dir,
    party: game.party.map((m) => m.id),
    stats: game.stats, step: game.step, owned: game.owned,
    k9: game.k9, x10: game.x10, quizWrong: game.quizWrong, starter: game.starter, rec: game.rec, dw: game.dw, lab: game.lab, drg: { won: game.drg.won }, climb: game.climb, mama: game.mama, theoFound: game.theoFound, mtn: game.mtn,
    diamonds: game.diamonds, ammo: game.ammo, hasCloak: game.hasCloak,
    cave: game.cave, haunt: game.haunt, valley: game.valley, quizStats: game.quizStats, quizIntro: game.quizIntro,
    seenHints: game.seenHints, checkpoint: game.checkpoint,
    bushes: game.bushes, treasures: game.treasures, kills: game.kills,
  };
}

function write(key, data) { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; } }
function read(key) {
  try {
    const s = localStorage.getItem(key);
    if (!s) return null;
    const d = JSON.parse(s);
    return d && d.v === 1 ? d : null;
  } catch { return null; }
}

export const saveGame = (game) => write(AUTO, snapshot(game));
export const loadGame = () => read(AUTO);
export const hasSave = () => !!loadGame();
export const saveSlot = (game, n) => write(SLOT(n), snapshot(game));
export const loadSlot = (n) => read(SLOT(n));

// --- Speichercode -----------------------------------------------------------------
// 36 Zeichen (ältere Codes mit 16, 20, 24, 28 oder 32 Zeichen gelten weiter).
// Enthält Fortschritt, Fähigkeiten, Diamanten, Level.
// Man startet am Anfang der jeweiligen Karte; Gegenstände in Höhle/Spukhaus liegen wieder da.

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O und 1/I/L-Verwechslung
const OWN = ['shield', 'strength', 'dig', 'invis', 'sling', 'shovel', 'shield2', 'sword', 'legs', 'magnet', 'tornado', 'boxen'];
const VALLEY = ['sword', 'key', 'lever', 'door', 'troll', 'done'];
const CAVE = ['dug', 'boulder', 'key', 'door', 'statue', 'troll', 'lever', 'secret', 'done'];
const HAUNT = ['gate', 'front', 'count', 'chest', 'lib', 'candles', 'king', 'door6', 'done'];
const MAPS = ['village', 'cave', 'haunted', 'valley', 'under', 'mountain', 'lair', 'dwarf', 'maze1', 'maze2', 'maze3', 'arena', 'cliff', 'ruehrberg', 'fhouse', 'kcellar', 'kshop', 'kleinfeld', 'xmas', 'xpath'];
const LATE = ['gate', 'done', 'won'];
const DW = ['theo', 'felix', 'ferd', 'fried', 'lino', 'jelly', 'plates', 'lock', 'done'];
const STARTERS = ['theo', 'felix', 'ferdinand', 'friedrich', 'lino'];
const MTN = ['statue', 'wall', 'rocks', 'key', 'boss', 'jelly', 'done'];

const mapIndex = (s) => Math.max(0, MAPS.indexOf(s.mapId === 'school' || s.mapId === 'shop' ? 'village' : s.mapId));

// Feldliste: [Bitbreite, Wert lesen]. v = 1 (16), 2 (20), 3 (24), 4 (28) oder 5 (aktuell, 32 Zeichen)
function fields(v = 3) {
  const flags = (names, obj) => names.reduce((v, n, i) => v | ((obj && obj[n] ? 1 : 0) << i), 0);
  // Kapitel 5 und die freie Startfigur stecken in den obersten 14 Bits – die waren in v2-Codes
  // immer 0, deshalb bleiben alte Codes gültig (Startfigur Theo, Kapitel 5 nicht begonnen).
  return [
    ...(v >= 5 ? [
      [2, (s) => Math.min(3, (s.x10 && s.x10.stage) || 0)],
      [5, (s) => Math.min(24, (s.x10 && s.x10.delivered) || 0)],
      [3, (s) => ((s.x10 && s.x10.painting ? 1 : 0) | (s.x10 && s.x10.door ? 2 : 0) | (s.x10 && s.x10.done ? 4 : 0))],
    ] : []),
    ...(v >= 4 ? [
      [3, (s) => Math.min(7, (s.k9 && s.k9.stage) || 0)],
      [1, (s) => (s.k9 && s.k9.back ? 1 : 0)],
    ] : []),
    ...(v >= 3 ? [
      [1, (s) => (s.climb && s.climb.done ? 1 : 0)],
      [2, (s) => mapIndex(s) >> 3],
      [3, (s) => flags(LATE, { gate: s.lab && s.lab.gate, done: s.lab && s.lab.done, won: s.drg && s.drg.won })],
      [9, (s) => flags(DW, s.dw)],
    ] : []),
    ...(v === 1 ? [] : [
      [v >= 3 ? 3 : 2, (s) => Math.max(0, STARTERS.indexOf(s.starter || 'theo'))],
      [v >= 3 ? 5 : 4, (s) => flags(STARTERS, s.rec)],
      [1, (s) => (s.mama === 2 ? 1 : 0)],
      [7, (s) => flags(MTN, s.mtn)],
    ]),
    [3, (s) => s.step],
    [1, (s) => (s.hasCloak ? 1 : 0)],
    [v === 1 ? 7 : v === 2 ? 8 : v === 3 || v === 4 ? 9 : v === 5 ? 10 : 12, (s) => flags(OWN, s.owned)],
    [2, (s) => Math.min(3, (s.owned && s.owned.heart) || 0)],
    [10, (s) => Math.min(1023, s.diamonds)],
    [8, (s) => Math.min(255, s.ammo)],
    [5, (s) => Math.min(31, s.stats.level)],
    [9, (s) => Math.min(511, s.stats.xp)],
    [9, (s) => flags(CAVE, s.cave)],
    [9, (s) => flags(HAUNT, s.haunt)],
    [5, (s) => (s.haunt && s.haunt.target) || 5],
    ...(v === 1 ? [] : [[6, (s) => flags(VALLEY, s.valley)]]),
    [v === 1 ? 2 : 3, (s) => mapIndex(s) & 7],
  ];
}

const LEN = { 1: 16, 2: 20, 3: 24, 4: 28, 5: 32, 6: 36 };
const BYTES = { 1: 10, 2: 12, 3: 14, 4: 15, 5: 18, 6: 20 };

// FNV-1a über alle Bytes – erkennt Tippfehler zuverlässig
function checksum(n, v = 3) { return checksumN(n, BYTES[v]); }

function checksumN(n, bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes; i++) { h ^= Number((n >> BigInt(i * 8)) & 255n); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h ^ (h >>> 8) ^ (h >>> 16) ^ (h >>> 24)) & 255;
}

export function encodeCode(snap) {
  let n = 0n;
  for (const [bits, get] of fields(6)) n = (n << BigInt(bits)) | BigInt(get(snap) & ((1 << bits) - 1));
  n = (n << 8n) | BigInt(checksum(n, 6));
  let s = '';
  for (let i = 0; i < LEN[6]; i++) { s = ABC[Number(n & 31n)] + s; n >>= 5n; }
  return s.match(/.{4}/g).join('-');
}

// Liefert die Rohwerte oder null, wenn der Code ungültig ist
export function decodeCode(code) {
  const clean = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/0/g, 'O').replace(/1/g, 'I');
  const v = { 16: 1, 20: 2, 24: 3, 28: 4, 32: 5, 36: 6 }[clean.length] || 0;
  if (!v) return null;
  let n = 0n;
  for (const ch of clean) {
    const i = ABC.indexOf(ch);
    if (i < 0) return null;
    n = (n << 5n) | BigInt(i);
  }
  const sum = Number(n & 255n);
  n >>= 8n;
  // v3-Codes von vor Kapitel 6 hatten nur 12 Prüfbytes (oberstes Byte war 0)
  // Ältere v3-Codes hatten weniger Prüfbytes (die oberen Bytes waren 0)
  const ok = checksum(n, v) === sum
    || (v === 3 && (n >> 104n) === 0n && checksumN(n, 13) === sum)
    || (v === 3 && (n >> 96n) === 0n && checksumN(n, 12) === sum);
  if (!ok) return null;
  const f = fields(v);
  const vals = [];
  for (let i = f.length - 1; i >= 0; i--) { const bits = f[i][0]; vals.unshift(Number(n & BigInt((1 << bits) - 1))); n >>= BigInt(bits); }
  if (n !== 0n) return null; // ungenutzte Bits müssen 0 sein (fängt Tippfehler am Anfang ab)
  if (v === 1) { vals.splice(11, 0, 0); vals.unshift(0, 0, 0, 0); } // alte Codes: kein Tal-Fortschritt
  if (v < 3) vals.unshift(0, 0, 0, 0);
  if (v < 4) vals.unshift(0, 0);
  if (v < 5) vals.unshift(0, 0, 0);
  const [x10stage, x10deliv, x10flags, k9stage, k9back, climb, mapExt, late, dw, starter, rec, mama, mtn, step, cloak, own, hearts, diamonds, ammo, level, xp, cave, haunt, target, valley, map] = vals;
  const unpack = (names, v) => Object.fromEntries(names.map((nm, i) => [nm, !!(v >> i & 1)]));
  const owned = Object.fromEntries(OWN.filter((_, i) => own >> i & 1).map((k) => [k, true]));
  if (hearts) owned.heart = hearts;
  return {
    step, hasCloak: !!cloak, owned, diamonds, ammo, level: Math.max(1, level), xp,
    cave: unpack(CAVE, cave), haunt: { ...unpack(HAUNT, haunt), target: Math.max(5, target) }, valley: unpack(VALLEY, valley),
    starter: STARTERS[starter], rec: unpack(STARTERS, rec), mama: mama ? 2 : 0, mtn: unpack(MTN, mtn), dw: unpack(DW, dw),
    lab: { gate: !!(late & 1), done: !!(late & 2) }, drg: { won: !!(late & 4) }, climb: { done: !!climb }, k9: { stage: k9stage, back: !!k9back },
    x10: { stage: x10stage, delivered: x10deliv, carried: 0, painting: !!(x10flags & 1), door: !!(x10flags & 2), done: !!(x10flags & 4) },
    mapId: MAPS[(mapExt << 3) | map] || 'village',
  };
}
