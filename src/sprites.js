// Eigene Pixel-Sprites im GBA-Stil. Zeilen sind lauflängenkodiert:
// "3.o2po" = "...o" + "pp" + "o". Zeichen werden über eine Palette eingefärbt, '.' ist transparent.

function rle(s) {
  let out = '', n = '';
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') { n += ch; continue; }
    out += ch.repeat(n ? parseInt(n, 10) : 1);
    n = '';
  }
  return out;
}

function rows(list, width) {
  return list.map((r) => {
    const s = rle(r);
    if (s.length !== width) console.warn('Sprite-Zeile hat falsche Breite:', r, s.length);
    return s.padEnd(width, '.').slice(0, width);
  });
}

// --- Figuren-Bausteine (16 breit) ---------------------------------------------

const HEADS = {
  normal: {
    down: ['5.6o5.', '4.o6ho4.', '3.o8ho3.', '2.o10ho2.', '2.oh8sho2.', '2.o2se4se2so2.', '2.o10so2.', '3.2o6s2o3.'],
    up: ['5.6o5.', '4.o6ho4.', '3.o8ho3.', '2.o10ho2.', '2.o10ho2.', '2.o10ho2.', '2.o10ho2.', '3.2o6h2o3.'],
    side: ['6.5o5.', '5.o5ho4.', '4.o7ho3.', '3.o9ho2.', '3.o4h5so2.', '3.o3h4seso2.', '3.o2h7so2.', '4.2o4s2o4.'],
  },
  // Stoppelbart (b) – Papa
  stubble: {
    down: ['5.6o5.', '4.o6ho4.', '3.o8ho3.', '2.o10ho2.', '2.oh8sho2.', '2.o2se4se2so2.', '2.os8bso2.', '3.2o6b2o3.'],
    up: ['5.6o5.', '4.o6ho4.', '3.o8ho3.', '2.o10ho2.', '2.o10ho2.', '2.o10ho2.', '2.o10ho2.', '3.2o6h2o3.'],
    side: ['6.5o5.', '5.o5ho4.', '4.o7ho3.', '3.o9ho2.', '3.o4h5so2.', '3.o3h4seso2.', '3.o2h4s3bo2.', '4.2o4b2o4.'],
  },
  // Cap mit Schirm (m/M), darunter blonde Haare (Lino)
  cap: {
    down: ['5.6o5.', '4.o6mo4.', '3.o8mo3.', '.o12Mo.', '2.oh8sho2.', '2.o2se4se2so2.', '2.o10so2.', '3.2o6s2o3.'],
    up: ['5.6o5.', '4.o6mo4.', '3.o8mo3.', '2.o10mo2.', '2.o10ho2.', '2.o10ho2.', '2.o10ho2.', '3.2o6h2o3.'],
    side: ['6.5o5.', '5.o5mo4.', '4.o7mo3.', '3.o9m2Mo', '3.o4h5so2.', '3.o3h4seso2.', '3.o2h7so2.', '4.2o4s2o4.'],
  },
  // Locken: buschiger Umriss, zweifarbiges Haar (h/H)
  curly: {
    down: ['2.2o.2o2.2o.2o2.', '.oHhHhHhHhHhHho.', 'ohHhHhHhHhHhHhHo', 'oHhHhHhHhHhHhHho', 'oHho8soHho', '.2o2se4se2s2o.', '2.o10so2.', '3.2o6s2o3.'],
    up: ['2.2o.2o2.2o.2o2.', '.oHhHhHhHhHhHho.', 'ohHhHhHhHhHhHhHo', 'oHhHhHhHhHhHhHho', 'ohHhHhHhHhHhHhHo', '.oHhHhHhHhHhHho.', '2.o10ho2.', '3.2o6h2o3.'],
    side: ['4.2o.2o.2o4.', '3.oHhHhHhHhHo2.', '2.oHhHhHhHhHhHo.', '2.oHhHh6so2.', '3.oHh7so2.', '3.oHho4seso2.', '3.o2h7so2.', '4.2o4s2o4.'],
  },
};

const BODIES = {
  normal: {
    front: ['2.o10co2.', '.o12co.', '.o5c2k5co.', '.os10Cso.', '2.o10Co2.'],
    back: ['2.o10co2.', '.o12co.', '.o5c2k5co.', '.os10Cso.', '2.o10Co2.'],
    side: ['3.o8co3.', '3.o8co3.', '3.o3c2k3co3.', '3.o3c2s3co3.', '3.o8Co3.'],
  },
  // Sakko: Jacke j/J, weißes Hemd c, Krawatte K
  jacket: {
    front: ['2.o4j2c4jo2.', '.o5j2c5jo.', '.o5j2K5jo.', '.os4j2c4jso.', '2.o10Jo2.'],
    back: ['2.o10jo2.', '.o12jo.', '.o12jo.', '.os10jso.', '2.o10Jo2.'],
    side: ['3.o8jo3.', '3.o5j3co3.', '3.o5j2cKo3.', '3.o3j2s3jo3.', '3.o8Jo3.'],
  },
};

// Weste: schwarz (j/J) über weitem weißem Shirt (c/C)
BODIES.vest = {
  front: ['2.o3j4c3jo2.', '.o4j4c4jo.', '.o4j4c4jo.', '.os3j4c3jso.', '2.o10Co2.'],
  back: ['2.o10jo2.', '.o12jo.', '.o12jo.', '.os10jso.', '2.o10Co2.'],
  side: ['3.o8jo3.', '3.o5j3co3.', '3.o5j3co3.', '3.o3j2s3jo3.', '3.o8Co3.'],
};

const LEGS = {
  front: [
    ['3.o2po2.o2po3.', '3.o2po2.o2po3.', '3.4o2.4o3.'],
    ['3.o2po2.o2po3.', '3.4o2.o2po3.', '9.4o3.'],
    ['3.o2po2.o2po3.', '3.o2po2.4o3.', '3.4o9.'],
  ],
  side: [
    ['4.o2po2po5.', '4.o2po2po5.', '4.7o5.'],
    ['3.o2po.o2po4.', '2.o2po3.o2po3.', '2.3o5.3o3.'],
    ['3.o2po.o2po4.', '2.o2po3.o2po3.', '2.3o5.3o3.'],
  ],
};

const SKIN = '#f8c8a0', OUT = '#1a1020', EYE = '#2a1a10';

export const PALETTES = {
  theo:      { o: OUT, s: SKIN, e: EYE, h: '#6b3a1e', c: '#3a7bd5', C: '#2a5aa5', k: '#8b5a2b', p: '#4a3a2a' },
  felix:     { o: OUT, s: '#f0c098', e: EYE, h: '#c08a3a', c: '#d84848', C: '#a02e2e', k: '#3a3030', p: '#3a4a7a' },
  ferdinand:      { o: OUT, s: SKIN, e: EYE, h: '#5a3418', H: '#8a5428', j: '#3a4a6a', J: '#283450', c: '#f4f4f4', K: '#c83040', p: '#2e2e3a' },
  friedrich: { o: OUT, s: '#fcd4b0', e: EYE, h: '#f4d860', c: '#f0a030', C: '#c07818', k: '#6a4a2a', p: '#3a6ab0' },
  mama:      { o: OUT, s: SKIN, e: EYE, h: '#4a2a1a', c: '#3aa8a0', C: '#2a7a74', k: '#e8d070', p: '#2a7a74' },
  merchant:  { o: OUT, s: SKIN, e: EYE, h: '#d86a2a', c: '#e0b030', C: '#b08020', k: '#7a4a20', p: '#5a4a3a' },
  guard:     { o: OUT, s: '#e8b890', e: EYE, h: '#a0a8b8', c: '#b03a3a', C: '#802a2a', k: '#3a3a3a', p: '#4a4a5a' },
  teacher:   { o: OUT, s: SKIN, e: EYE, h: '#8a8a94', c: '#4a9a5a', C: '#2e6a3c', k: '#e8e0c0', p: '#2e6a3c' },
  bruno:     { o: OUT, s: '#e8b890', e: EYE, h: '#3a2414', c: '#e8e0d0', C: '#b8a890', k: '#6a3a1a', p: '#4a3a2a' },
  papa:      { o: OUT, s: '#f0c098', e: EYE, h: '#5a3418', b: '#9a6a48', c: '#4a7a5a', C: '#2e5a3e', k: '#3a3030', p: '#3a3a4a' },
  lino:      { o: OUT, s: SKIN, e: EYE, h: '#f0d050', m: '#d83a3a', M: '#9a2424', j: '#2a2a32', J: '#16161c', c: '#f4f4f4', C: '#d0d0d8', p: '#3a6ad0' },
  santa:     { o: OUT, s: '#f4c8a0', e: EYE, h: '#f4f4f8', b: '#f8f8fc', c: '#d02a2a', C: '#9a1818', k: '#f8f8fc', p: '#6a2020' },
  elf:       { o: OUT, s: '#f0c098', e: EYE, h: '#c88a3a', c: '#2e8a4a', C: '#1e6a34', k: '#d8c040', p: '#2a5a34' },
};

// Körperbau je Figur: Friedrich klein, Felix groß, Ferdinand mit Locken und Sakko
const STYLE = {
  felix: { tall: true },
  ferdinand: { head: 'curly', body: 'jacket' },
  friedrich: { small: true },
  lino: { head: 'cap', body: 'vest' },
  papa: { head: 'stubble' },
  santa: { head: 'stubble', tall: true },
  elf: { head: 'cap', small: true },
};

const cache = new Map();

function render(map, pal, flip) {
  const h = map.length, w = map[0].length;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = map[y][flip ? w - 1 - x : x];
      if (ch === '.' || !pal[ch]) continue;
      g.fillStyle = pal[ch];
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

// dir: 0 runter, 1 hoch, 2 links, 3 rechts · frame: 0 stehen, 1/2 Schritt.
// Liefert ein Canvas, dessen Unterkante auf den Füßen liegt (Höhe 14–18 px).
export function charSprite(palName, dir, frame) {
  if (palName === 'jelly') return catSprite(dir, frame);
  const key = `${palName}:${dir}:${frame}`;
  let c = cache.get(key);
  if (c) return c;
  const st = STYLE[palName] || {};
  const side = dir >= 2;
  const heads = HEADS[st.head || 'normal'];
  const bodies = BODIES[st.body || 'normal'];
  const head = [...(side ? heads.side : dir === 1 ? heads.up : heads.down)];
  const body = [...(side ? bodies.side : dir === 1 ? bodies.back : bodies.front)];
  const legs = [...(side ? LEGS.side : LEGS.front)[frame]];
  if (st.small) { head.splice(2, 1); body.splice(1, 1); }      // 14 px hoch
  if (st.tall) { body.splice(1, 0, body[1]); legs.unshift(legs[0]); } // 18 px hoch
  c = render(rows([...head, ...body, ...legs], 16), PALETTES[palName], dir === 2);
  cache.set(key, c);
  return c;
}

// --- Herzen (7x6) -------------------------------------------------------------

const HEART = ['.2o.2o.', 'owro2ro', 'o5ro', '.o3ro.', '2.oro2.', '3.o3.'];

export function heartSprite(full) {
  const key = `heart:${full}`;
  let c = cache.get(key);
  if (!c) {
    const pal = full ? { o: '#2a0a10', r: '#e83848', w: '#ffd0d8' } : { o: '#2a0a10', r: '#4a3038', w: '#5a4048' };
    c = render(rows(HEART, 7), pal, false);
    cache.set(key, c);
  }
  return c;
}

// --- Prozedurale Sprites: Gegner, Troll, Gegenstände -------------------------------

function canvasSprite(key, w, h, paint) {
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const px = (col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      if (d <= 1) { const col = typeof fn === 'function' ? fn(dx, dy, d) : fn; if (col) px(col, x, y); }
    }
  };
  paint(px, ell);
  cache.set(key, c);
  return c;
}

export function slimeSprite(frame) {
  return canvasSprite(`slime${frame}`, 16, 16, (px, ell) => {
    const sq = frame ? 1 : 0;
    ell(8, 11 + sq * 0.5, 7 + sq, 5 - sq, (dx, dy, d) => d > 0.8 ? '#14501e' : (dx < -0.2 && dy < -0.3) ? '#9af0a0' : dy > 0.4 ? '#2a8a3a' : '#46c05a');
    px('#ffffff', 5, 9 + sq, 2, 2); px('#ffffff', 9, 9 + sq, 2, 2);
    px('#1a1a1a', 6, 10 + sq); px('#1a1a1a', 10, 10 + sq);
    px('#14501e', 7, 13, 2, 1);
  });
}

export function koboldSprite(flip, frame) {
  return canvasSprite(`kobold${flip}${frame}`, 16, 16, (px, ell) => {
    const f = (x) => (flip ? 15 - x : x);
    const P = (c, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) px(c, f(x + i), y, 1, h); };
    P('#3a2a1a', 5, 13, 2, 3); P('#3a2a1a', 9, 13, 2, 3);
    if (frame) { P('#3a2a1a', 5, 14, 2, 2); P('#3a2a1a', 10, 12, 2, 3); }
    P('#1a1020', 4, 8, 8, 6); P('#8a5a32', 5, 9, 6, 4); P('#a8784a', 5, 9, 2, 4);
    P('#1a1020', 3, 2, 10, 7); P('#8ab04a', 4, 3, 8, 5); P('#b0d070', 4, 3, 3, 2);
    P('#8ab04a', 1, 4, 2, 2); P('#8ab04a', 13, 4, 2, 2);
    P('#fff060', 5, 5, 2, 1); P('#fff060', 9, 5, 2, 1); P('#1a1a1a', 6, 5); P('#1a1a1a', 10, 5);
    P('#3a4a1a', 6, 7, 4, 1);
    P('#d83838', 4, 1, 8, 2); P('#d83838', 6, 0, 4, 1); P('#ffffff', 10, 0, 1, 1);
    P('#7a9a3a', 12, 9, 2, 2);
  });
}

export function trollSprite(frame) {
  return canvasSprite(`troll${frame}`, 24, 26, (px, ell) => {
    px('rgba(0,0,0,0.3)', 3, 23, 18, 3);
    px('#3a4250', 5, 18, 5, 7); px('#3a4250', 14, 18, 5, 7);
    ell(12, 15, 11, 8, (dx, dy, d) => d > 0.85 ? '#2a3240' : dx < -0.4 ? '#9aaac0' : dy > 0.4 ? '#5a6a80' : '#7a8aa0');
    px('#6a4a2a', 4, 18, 16, 3); px('#e0c060', 11, 18, 2, 3);
    ell(12, 7, 7, 6, (dx, dy, d) => d > 0.82 ? '#2a3240' : (dx < -0.3 && dy < 0) ? '#aabace' : '#8090a8');
    px('#3a3020', 9, 1, 6, 2);
    const eye = frame ? '#ff5a3a' : '#ffffff';
    px(eye, 8, 6, 3, 2); px(eye, 13, 6, 3, 2); px('#1a1a1a', 9, 7); px('#1a1a1a', 14, 7);
    px('#3a3a4a', 9, 10, 6, 1); px('#f0f0e0', 9, 9, 1, 2); px('#f0f0e0', 14, 9, 1, 2);
    px('#7a8aa0', 0, 12, 3, 9); px('#7a8aa0', 21, 12, 3, 9);
  });
}

const ITEM_PAINT = {
  crystal: (px) => {
    px('rgba(0,0,0,0.25)', 2, 11, 8, 2);
    for (let y = 0; y < 11; y++) {
      const w = y < 4 ? y + 1 : Math.max(1, Math.round((11 - y) * 0.6));
      for (let x = -w; x <= w; x++) px(x < 0 ? (y < 4 ? '#c8ffff' : '#58d8f0') : (y < 4 ? '#88f0ff' : '#2a9ac8'), 6 + x, y);
    }
    px('#ffffff', 5, 2); px('#ffffff', 4, 3);
  },
  apple: (px, ell) => {
    ell(6, 7, 5, 4.5, (dx, dy) => (dx < -0.3 && dy < -0.2 ? '#ff9a9a' : dy > 0.5 ? '#9a1818' : '#d82a2a'));
    px('#5a3a1a', 6, 1, 1, 3); px('#3aa040', 7, 1, 3, 2);
  },
  bag: (px, ell) => {
    ell(6, 8, 5, 4, (dx) => (dx < -0.3 ? '#c8a070' : '#9a7448'));
    px('#5a3a1a', 3, 4, 6, 1);
    for (const x of [3, 6, 9]) { px('#7a3a12', x - 1, 1, 2, 2); }
  },
  diamond: (px) => {
    px('rgba(0,0,0,0.25)', 3, 11, 6, 2);
    px('#0a3a5a', 3, 1, 6, 1); px('#0a3a5a', 2, 2, 8, 1);
    px('#58d8f0', 3, 2, 6, 1); px('#c8ffff', 4, 2, 2, 1);
    px('#2a9ac8', 3, 3, 6, 2); px('#88f0ff', 3, 3, 2, 2);
    px('#2a9ac8', 4, 5, 4, 2); px('#2a9ac8', 5, 7, 2, 2); px('#0a3a5a', 5, 9, 2, 1);
  },
  gift: (px) => {
    px('rgba(0,0,0,0.25)', 2, 11, 8, 2);
    px('#c02a2a', 1, 4, 10, 7); px('#e85050', 2, 5, 8, 5);      // Schachtel
    px('#f0c838', 5, 4, 2, 7); px('#f0c838', 1, 7, 10, 2);       // Band
    px('#f0c838', 3, 1, 3, 3); px('#f0c838', 6, 1, 3, 3);        // Schleife
    px('#fff0a0', 4, 2, 1, 1); px('#fff0a0', 7, 2, 1, 1);
  },
  key: (px, ell) => {
    ell(3.5, 6, 3, 3, '#f0c838'); px('#3a2a10', 3, 5, 1, 2);
    px('#f0c838', 6, 5, 6, 2); px('#fff0a0', 6, 5, 6, 1);
    px('#f0c838', 9, 7, 1, 2); px('#f0c838', 11, 7, 1, 2);
  },
  cloak: (px) => {
    const rows = ['...oooo...', '..ommmmo..', '.ommmMmmo.', '.ommMmmmo.', 'ommmMmmmmo', 'ommMmmmmmo', 'ommmmmmmmo', '.oooooooo.'];
    const pal = { o: '#1a1020', m: '#7a4ac8', M: '#b090f0' };
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) px(pal[ch], x + 1, y + 2); }));
  },
  candy: (px) => {
    px('#1a1020', 1, 4, 10, 5);
    px('#e83a8a', 3, 5, 6, 3); px('#ff9ac8', 4, 5, 2, 1);
    px('#f0c838', 0, 3, 2, 2); px('#f0c838', 0, 7, 2, 2); px('#f0c838', 10, 3, 2, 2); px('#f0c838', 10, 7, 2, 2);
  },
  chestnut: (px) => { px('#2a1408', 0, 0, 4, 4); px('#8a4a1a', 1, 0, 2, 4); px('#8a4a1a', 0, 1, 4, 2); px('#c88040', 1, 1, 1, 1); },
};

export function itemSprite(type) {
  const size = type === 'chestnut' ? 4 : 12;
  return canvasSprite(`it:${type}`, size, size, ITEM_PAINT[type]);
}

export function fireSprite(frame, reflected) {
  return canvasSprite(`fire${frame}${reflected}`, 8, 8, (px, ell) => {
    const [a, b, c] = reflected ? ['#ffffff', '#a8e8ff', '#3a8af0'] : ['#fff6b0', '#ffb040', '#e85020'];
    ell(4, 4, 4 - frame * 0.5, 4 - frame * 0.5, (dx, dy, d) => (d < 0.25 ? a : d < 0.6 ? b : c));
  });
}

// --- Spukhaus-Figuren ------------------------------------------------------------

const GHOST_TINT = { white: ['#f4f4fc', '#c8c8dc'], blue: ['#d8ecff', '#98bce8'], green: ['#e0ffe8', '#a0d8b0'] };

export function ghostSprite(tint = 'white', frame = 0, glasses = false) {
  return canvasSprite(`ghost${tint}${frame}${glasses}`, 16, 18, (px, ell) => {
    const [c, d] = GHOST_TINT[tint];
    ell(8, 7, 6.5, 6.5, (dx, dy, dd) => (dd > 0.85 ? '#5a5a78' : dx > 0.4 ? d : c));
    px('#5a5a78', 1, 7, 1, 8); px('#5a5a78', 14, 7, 1, 8);
    px(c, 2, 7, 12, 7); px(d, 11, 7, 3, 7);
    for (let x = 1; x < 15; x += 3) { const o = (x + frame) % 2; px(c, x + 1, 14 + o, 2, 2); px('#5a5a78', x, 14 + o, 1, 2); }
    px('#1a1020', 5, 6, 2, 3); px('#1a1020', 9, 6, 2, 3);
    px('#1a1020', 7, 10, 2, 2);
    if (glasses) { px('#3a2a10', 4, 5, 4, 1); px('#3a2a10', 8, 5, 4, 1); px('#3a2a10', 4, 5, 1, 4); px('#3a2a10', 11, 5, 1, 4); px('#3a2a10', 4, 9, 8, 1); }
  });
}

export function witchSprite(frame = 0) {
  return canvasSprite(`witch${frame}`, 16, 22, (px) => {
    // Hut
    px('#1a1020', 7, 0, 3, 2); px('#1a1020', 6, 2, 5, 3); px('#1a1020', 5, 5, 7, 2); px('#1a1020', 1, 7, 15, 2);
    px('#5a2a7a', 7, 1, 2, 1); px('#5a2a7a', 7, 3, 3, 2); px('#5a2a7a', 6, 5, 5, 2);
    px('#f0c838', 6, 6, 5, 1);
    // Gesicht
    px('#1a1020', 3, 9, 10, 6); px('#a8d890', 4, 9, 8, 5);
    px('#1a1020', 5, 11, 1, 1); px('#1a1020', 10, 11, 1, 1); px('#78a860', 7, 11, 2, 2); px('#c84a4a', 6, 13, 4, 1);
    px('#8a3ac8', 2, 9, 2, 6); px('#8a3ac8', 12, 9, 2, 6); // Haare
    // Kleid
    px('#1a1020', 2, 15, 12, 7); px('#5a2a7a', 3, 15, 10, 6); px('#7a4a9a', 3, 15, 2, 6);
    px('#f0c838', 7, 16, 2, 1);
    px('#3a2a1a', 4, 21, 3, 1); px('#3a2a1a', 9, 21, 3, 1);
    if (frame) { px('#a8d890', 13, 16, 2, 2); px('#ffffff', 14, 14, 1, 1); }
  });
}

export function grafSprite(frame = 0) {
  return canvasSprite(`graf${frame}`, 18, 22, (px, ell) => {
    // Kürbiskopf mit Krone
    px('#f0c838', 5, 0, 8, 3); px('#f0c838', 5, 0, 1, 1); px('#1a1020', 6, 0, 1, 1); px('#1a1020', 8, 0, 1, 1); px('#1a1020', 10, 0, 1, 1);
    px('#e83a3a', 8, 1, 2, 1);
    ell(9, 8, 7.5, 5.5, (dx, dy, dd) => (dd > 0.8 ? '#3a1a08' : dx < -0.4 ? '#f8a040' : '#e07a20'));
    const f = frame ? '#fff060' : '#ffc030';
    px('#2a1008', 5, 6, 3, 2); px(f, 6, 6, 1, 1); px('#2a1008', 10, 6, 3, 2); px(f, 11, 6, 1, 1);
    px('#2a1008', 5, 10, 8, 2); px(f, 6, 10, 1, 1); px(f, 9, 10, 1, 1); px(f, 11, 11, 1, 1);
    // Umhang
    px('#1a1020', 2, 13, 14, 9); px('#7a1a2a', 3, 14, 12, 7); px('#a82a3a', 3, 14, 3, 7);
    px('#e8e0d0', 7, 13, 4, 3); px('#f0c838', 8, 16, 2, 1);
  });
}

export function batSprite(frame = 0) {
  return canvasSprite(`bat${frame}`, 16, 12, (px) => {
    px('#1a1020', 6, 3, 4, 6); px('#3a2a4a', 7, 4, 2, 4);
    px('#1a1020', 6, 2, 1, 1); px('#1a1020', 9, 2, 1, 1);
    px('#ff4040', 7, 5, 1, 1); px('#ff4040', 8, 5, 1, 1);
    if (frame) { px('#2a1a34', 1, 1, 5, 3); px('#2a1a34', 10, 1, 5, 3); px('#2a1a34', 0, 0, 2, 2); px('#2a1a34', 14, 0, 2, 2); }
    else { px('#2a1a34', 1, 5, 5, 3); px('#2a1a34', 10, 5, 5, 3); px('#2a1a34', 0, 7, 2, 2); px('#2a1a34', 14, 7, 2, 2); }
  });
}

// --- Tal der Trolle --------------------------------------------------------------

// Schwertwächter: Ritter mit Helm, Schild und Schwert
export function guardSprite(flip, frame) {
  return canvasSprite(`guard${flip}${frame}`, 16, 18, (px) => {
    const f = (x) => (flip ? 15 - x : x);
    const P = (c, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) px(c, f(x + i), y, 1, h); };
    P('#1a1020', 4, 0, 8, 7); P('#8a8a9a', 5, 1, 6, 5); P('#c8c8d8', 5, 1, 2, 4); // Helm
    P('#1a1020', 5, 3, 6, 1); P('#ff4040', 6, 3, 1, 1); P('#ff4040', 9, 3, 1, 1);  // Visier
    P('#c83a3a', 7, 0, 2, 1);                                                       // Federbusch
    P('#1a1020', 3, 7, 10, 7); P('#5a5a6a', 4, 8, 8, 5); P('#7a7a8a', 4, 8, 2, 5);   // Rüstung
    P('#8a2a2a', 4, 11, 8, 1);
    P('#1a1020', 0, 7, 4, 7); P('#3a58c8', 1, 8, 2, 5); P('#f0c838', 1, 10, 2, 1);   // Schild
    const sy = frame ? 2 : 5;
    P('#d8d8e8', 13, sy, 1, 8); P('#ffffff', 13, sy, 1, 2); P('#6a4a2a', 12, sy + 8, 3, 1); // Schwert
    P('#1a1020', 4, 14, 3, 4); P('#1a1020', 9, 14, 3, 4);
    P('#4a4a5a', 5, 14, 1, 3); P('#4a4a5a', 10, 14, 1, 3);
  });
}

// Bombenwerfer: Kobold mit Bombe
export function bomberSprite(flip, frame) {
  return canvasSprite(`bomber${flip}${frame}`, 16, 16, (px) => {
    const f = (x) => (flip ? 15 - x : x);
    const P = (c, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) px(c, f(x + i), y, 1, h); };
    P('#3a2a1a', 5, 13, 2, 3); P('#3a2a1a', 9, 13, 2, 3);
    P('#1a1020', 4, 8, 8, 6); P('#5a4a7a', 5, 9, 6, 4);
    P('#1a1020', 3, 2, 10, 7); P('#c8a060', 4, 3, 8, 5); P('#e0c080', 4, 3, 3, 2);
    P('#c8a060', 1, 4, 2, 2); P('#c8a060', 13, 4, 2, 2);
    P('#1a1a1a', 5, 5, 2, 1); P('#1a1a1a', 9, 5, 2, 1);
    P('#3a3a3a', 4, 1, 8, 2); // Mütze
    if (frame) { P('#1a1a22', 11, 2, 4, 4); P('#5a5a6a', 11, 2, 1, 1); P('#f0c838', 14, 1, 1, 1); }
    else { P('#1a1a22', 12, 9, 4, 4); P('#5a5a6a', 12, 9, 1, 1); P('#f0c838', 15, 8, 1, 1); }
  });
}

export function bombSprite(blink) {
  return canvasSprite(`bomb${blink}`, 10, 10, (px, ell) => {
    ell(5, 6, 4, 4, (dx, dy, d) => (d > 0.7 ? '#0a0a10' : (dx < -0.2 && dy < -0.2) ? '#6a6a7a' : blink ? '#c83a3a' : '#2a2a34'));
    px('#8a6a3a', 5, 0, 1, 3); px(blink ? '#ffffff' : '#ffc040', 5, 0, 1, 1);
  });
}

export function rockSprite() {
  return canvasSprite('rockball', 10, 10, (px, ell) => {
    ell(5, 5, 4.6, 4.2, (dx, dy, d) => (d > 0.75 ? '#2e2620' : (dx + dy < -0.5) ? '#c8b49a' : (dx + dy > 0.5) ? '#6e5a48' : '#9c8670'));
  });
}

export function swordIcon() {
  return canvasSprite('swordicon', 12, 12, (px) => {
    for (let i = 0; i < 8; i++) { px('#d8d8e8', 3 + i, 8 - i, 1, 1); px('#ffffff', 4 + i, 8 - i, 1, 1); }
    px('#6a4a2a', 1, 8, 4, 2); px('#6a4a2a', 2, 7, 2, 4); px('#f0c838', 1, 10, 2, 2);
  });
}

// --- Kapitel 5: Der Bergpfad ------------------------------------------------------

// Jelly: graue Katze mit weißer Brust, türkisem Halsband und Glöckchen (eigenes Design)
const CAT = { o: '#1a1020', f: '#9aa4b8', d: '#6a7488', l: '#c8d0dc', w: '#f4f4f8', e: '#58d070', n: '#f08aa0', c: '#30b8b0', b: '#f0c838' };

export function catSprite(dir, frame) {
  const side = dir >= 2;
  return canvasSprite(`cat${side ? 's' : dir}${frame}${dir === 2 ? 'L' : ''}`, 16, 16, (pxRaw, ell) => {
    const flip = dir === 2;
    const px = (c, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) pxRaw(c, flip ? 15 - (x + i) : x + i, y, 1, h); };
    const E = (cx, cy, rx, ry, fn) => ell(flip ? 16 - cx : cx, cy, rx, ry, fn);
    const step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    if (!side) {
      const front = dir === 0;
      // Schwanz
      if (front) { px(CAT.o, 13, 8, 2, 5); px(CAT.d, 13, 9, 1, 3); }
      else { px(CAT.o, 7, 3, 3, 6); px(CAT.f, 8, 4, 1, 5); px(CAT.d, 8, 3, 1, 1); }
      // Körper
      E(8, 12, 5, 3.6, (dx, dy, d) => (d > 0.72 ? CAT.o : front && Math.abs(dx) < 0.35 && dy < 0.5 ? CAT.w : dx < -0.3 ? CAT.l : CAT.f));
      // Pfoten
      px(CAT.o, 4, 14, 3, 2); px(CAT.w, 5, 14 + (step > 0 ? -1 : 0), 1, 1);
      px(CAT.o, 9, 14, 3, 2); px(CAT.w, 10, 14 + (step < 0 ? -1 : 0), 1, 1);
      // Kopf
      E(8, 5.5, 5.4, 4.4, (dx, dy, d) => (d > 0.74 ? CAT.o : front && dy > 0.3 && Math.abs(dx) < 0.45 ? CAT.w : dx < -0.35 && dy < 0 ? CAT.l : CAT.f));
      px(CAT.o, 3, 0, 2, 3); px(CAT.f, 4, 1, 1, 2); px(CAT.n, 4, 2, 1, 1);
      px(CAT.o, 11, 0, 2, 3); px(CAT.f, 11, 1, 1, 2); px(CAT.n, 11, 2, 1, 1);
      if (front) {
        px(CAT.d, 6, 2, 1, 2); px(CAT.d, 8, 2, 1, 2); px(CAT.d, 10, 2, 1, 2); // Streifen
        px(CAT.e, 5, 5, 2, 2); px(CAT.o, 6, 5, 1, 2); px(CAT.e, 9, 5, 2, 2); px(CAT.o, 9, 5, 1, 2);
        px(CAT.n, 7, 7, 2, 1); px(CAT.o, 7, 8, 2, 1);
        px(CAT.c, 4, 9, 8, 1); px(CAT.b, 7, 10, 2, 1);
      } else {
        px(CAT.d, 6, 3, 1, 3); px(CAT.d, 8, 2, 1, 4); px(CAT.d, 10, 3, 1, 3);
        px(CAT.c, 4, 9, 8, 1);
      }
      return;
    }
    // Seitenansicht (nach rechts; links wird gespiegelt)
    px(CAT.o, 0, 4, 2, 7); px(CAT.f, 1, 5, 1, 5); px(CAT.d, 1, 4, 1, 1);  // Schwanz
    E(7, 10.5, 6.2, 3.4, (dx, dy, d) => (d > 0.72 ? CAT.o : dy > 0.4 && dx > 0 ? CAT.w : dy < -0.3 ? CAT.l : CAT.f));
    px(CAT.d, 5, 8, 1, 2); px(CAT.d, 8, 8, 1, 2);
    const legs = [[3, step], [5, -step], [9, -step], [11, step]];
    for (const [x, o] of legs) { px(CAT.o, x, 13, 2, 3); px(x < 7 ? CAT.d : CAT.f, x, 13 + Math.max(0, o), 1, 2 - Math.max(0, o)); }
    E(12, 6, 4.2, 3.8, (dx, dy, d) => (d > 0.72 ? CAT.o : dx > 0.3 && dy > 0.2 ? CAT.w : dy < -0.3 ? CAT.l : CAT.f));
    px(CAT.o, 9, 1, 2, 3); px(CAT.f, 10, 2, 1, 1);
    px(CAT.o, 13, 1, 2, 3); px(CAT.n, 13, 2, 1, 1);
    px(CAT.e, 13, 5, 2, 2); px(CAT.o, 14, 5, 1, 2);
    px(CAT.n, 15, 7, 1, 1);
    px(CAT.c, 10, 9, 4, 1); px(CAT.b, 12, 10, 1, 1);
  });
}

// Bergtroll: kleiner, moosgrüner Troll mit Hauern und Fellschurz
export function mtrollSprite(flip, frame) {
  return canvasSprite(`mtroll${flip}${frame}`, 16, 16, (px, ell) => {
    const f = (x) => (flip ? 15 - x : x);
    const P = (c, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) px(c, f(x + i), y, 1, h); };
    P('#1a1020', 4, 13, 3, 3); P('#1a1020', 9, 13, 3, 3);
    P('#5a6a3a', 5, 13 + (frame ? 1 : 0), 1, 2); P('#5a6a3a', 10, 13 + (frame ? 0 : 1), 1, 2);
    ell(8, 9.5, 6.5, 4.5, (dx, dy, d) => (d > 0.75 ? '#1a1020' : dy > 0.3 ? '#7a5a3a' : dx < -0.3 ? '#a0b070' : '#7a8a4a'));
    P('#5a3a20', 3, 11, 10, 1);
    ell(8, 5, 5.5, 4.5, (dx, dy, d) => (d > 0.75 ? '#1a1020' : dx < -0.3 && dy < 0 ? '#b0c080' : '#8a9a5a'));
    P('#1a1020', 7, 5, 2, 3); P('#6a7a3a', 7, 5, 2, 2); // Nase
    P('#ffffff', 4, 4, 2, 1); P('#1a1020', 5, 4); P('#ffffff', 10, 4, 2, 1); P('#1a1020', 10, 4);
    P('#2a3a1a', 4, 3, 2, 1); P('#2a3a1a', 10, 3, 2, 1);
    P('#f0f0e0', 5, 8, 1, 1); P('#f0f0e0', 10, 8, 1, 1);
    P('#1a1020', 13, frame ? 6 : 8, 2, 4); P('#8a9a5a', 13, frame ? 7 : 9, 1, 2);
  });
}

// Felsmonster: runder Fels mit Gesicht, Armen und kurzen Beinen. Schlafend ohne Arme.
export function rockmonSprite(awake, frame) {
  return canvasSprite(`rockmon${awake}${frame}`, 16, 16, (px, ell) => {
    const stone = (dx, dy, d) => (d > 0.76 ? '#2a2430' : (dx + dy < -0.6) ? '#c4bcc8' : (dx + dy > 0.6) ? '#5e5664' : '#8e8696');
    if (awake) { px('#2a2430', 4, 13, 3, 3); px('#2a2430', 9, 13, 3, 3); px('#6e6676', 5, 13, 1, 2); px('#6e6676', 10, 13, 1, 2); }
    ell(8, awake ? 8 : 10, 6.8, awake ? 6.2 : 5.4, stone);
    if (awake) {
      const ay = frame ? 4 : 7;
      px('#2a2430', 0, ay, 3, 5); px('#8e8696', 1, ay + 1, 1, 3);
      px('#2a2430', 13, ay, 3, 5); px('#8e8696', 14, ay + 1, 1, 3);
      px('#1a1020', 4, 5, 3, 1); px('#1a1020', 9, 5, 3, 1);            // Brauen
      px('#ffffff', 5, 6, 2, 2); px('#ff4a3a', 6, 7); px('#ffffff', 9, 6, 2, 2); px('#ff4a3a', 9, 7);
      px('#1a1020', 5, 10, 6, 2); px('#f0f0e0', 6, 10, 1, 1); px('#f0f0e0', 9, 10, 1, 1);
    } else {
      px('#2a2430', 5, 9, 2, 1); px('#2a2430', 9, 9, 2, 1);            // geschlossene Augen
      px('#2a2430', 7, 12, 2, 1);
    }
    px('#4a4250', 11, 4 + (awake ? 0 : 3), 1, 3); px('#4a4250', 3, 8 + (awake ? 0 : 2), 2, 1); // Risse
    ell(5, awake ? 4 : 7, 1.5, 1, '#3e8a3a');                                // Moos
  });
}

// Riesiges Felsmonster (Boss), 32x32
export function rockBossSprite(mode, frame) {
  return canvasSprite(`rockboss${mode}${frame}`, 32, 32, (px, ell) => {
    const stone = (dx, dy, d) => (d > 0.84 ? '#221c28' : (dx + dy < -0.7) ? '#cac2ce' : (dx + dy > 0.6) ? '#5a5260' : '#8e8696');
    px('rgba(0,0,0,0.3)', 5, 29, 22, 3);
    px('#221c28', 8, 24, 6, 7); px('#221c28', 18, 24, 6, 7); px('#6e6676', 9, 25, 3, 5); px('#6e6676', 19, 25, 3, 5);
    ell(16, 15, 12.5, 11.5, stone);
    const up = mode === 'wind' ? (frame ? 2 : 6) : mode === 'stuck' ? 14 : frame ? 9 : 12;
    // Arme mit Fäusten
    px('#221c28', 0, up, 6, 11); px('#8e8696', 1, up + 1, 4, 9); px('#cac2ce', 1, up + 1, 1, 6);
    px('#221c28', 26, up, 6, 11); px('#8e8696', 27, up + 1, 4, 9);
    ell(3, up + 12, 3.2, 2.8, stone); ell(29, up + 12, 3.2, 2.8, stone);
    if (mode === 'stuck') {
      px('#221c28', 9, 11, 4, 1); px('#221c28', 19, 11, 4, 1);
      px('#ffffff', 10, 12, 3, 2); px('#ffffff', 19, 12, 3, 2); px('#221c28', 11, 13); px('#221c28', 20, 13);
      ell(16, 20, 3, 2.4, '#221c28');
    } else {
      px('#221c28', 8, 9, 6, 2); px('#221c28', 18, 9, 6, 2);
      px('#ffffff', 9, 11, 4, 3); px('#ffffff', 19, 11, 4, 3);
      px(mode === 'charge' ? '#ff3a2a' : '#c83a2a', 11, 12, 2, 2); px(mode === 'charge' ? '#ff3a2a' : '#c83a2a', 19, 12, 2, 2);
      px('#221c28', 10, 18, 12, 4);
      for (const x of [11, 14, 17, 20]) px('#f0f0e0', x, 18, 1, 2);
    }
    px('#4a4250', 23, 5, 1, 5); px('#4a4250', 24, 9, 2, 1); px('#4a4250', 6, 17, 3, 1);
    ell(10, 5, 3, 1.6, '#3e8a3a'); ell(22, 24, 2.4, 1.2, '#3e8a3a');
  });
}

// --- Kapitel 8: Der Drache vom Buttenberg (nach Theos Zeichnung: rot, gelbe Flügel, Hörner und Stacheln) ---
export function dragonSprite(mode = 'idle', frame = 0) {
  return canvasSprite(`dragon${mode}${frame}`, 64, 56, (px, ell) => {
    const R = '#c8282a', RD = '#7a1418', RL = '#e8584a', Y = '#f0e040', YD = '#b8a020', O = '#1a0808';
    const up = mode === 'fly' ? (frame ? -6 : -2) : frame && mode === 'idle' ? -1 : 0;
    // Schwanz mit Stacheln (rechts hinten)
    for (let i = 0; i < 14; i++) {
      const x = 40 + i, y = 46 - Math.round(Math.sin(i / 4) * 5) - (i > 10 ? i - 10 : 0);
      px(O, x, y - 1, 2, 4); px(R, x, y, 2, 2);
      if (i % 3 === 0) { px(Y, x, y - 3, 1, 2); px(O, x, y - 4, 1, 1); }
    }
    // Flügel
    const wing = (dir) => {
      const cx = 32 + dir * 6;
      for (let i = 0; i < 18; i++) {
        const x = cx + dir * (4 + i), top = 18 + up - Math.round((18 - i) * 0.55) + (mode === 'fly' ? -4 : 0), bot = 34 - Math.round(i * 0.5);
        if (bot <= top) continue;
        px(O, x, top - 1, 1, bot - top + 2);
        px(Y, x, top, 1, bot - top);
        px(R, x, top, 1, 2);
        if (i % 6 === 5) px(YD, x, top + 2, 1, bot - top - 2);
      }
    };
    wing(-1); wing(1);
    // Beine mit gelben Krallen
    if (mode !== 'fly') for (const x of [20, 37]) { px(O, x, 40, 8, 10); px(R, x + 1, 41, 6, 8); px(Y, x, 49, 2, 2); px(Y, x + 3, 50, 2, 1); px(Y, x + 6, 49, 2, 2); }
    // Körper
    ell(32, 32 + up, 12, 13, (dx, dy, d) => (d > 0.86 ? O : dx < -0.4 ? RL : dy > 0.5 ? RD : R));
    // Streifen auf dem Bauch
    for (const y of [28, 33, 38]) px(RD, 27, y + up, 10, 1);
    // Arme
    for (const s of [-1, 1]) {
      const x = s < 0 ? 15 : 43, y = 26 + up;
      px(O, x, y, 6, 9); px(R, x + 1, y + 1, 4, 7);
      px(Y, x - (s < 0 ? 1 : -4), y + 8, 2, 2); px(Y, x + 2, y + 9, 1, 2); px(Y, x + (s < 0 ? 4 : 1), y + 8, 2, 2);
    }
    // Rückenstacheln
    for (const x of [24, 28, 36, 40]) { px(O, x, 20 + up, 3, 4); px(Y, x + 1, 21 + up, 1, 2); }
    // Kopf
    ell(32, 13 + up, 9, 8, (dx, dy, d) => (d > 0.84 ? O : dx < -0.4 && dy < 0 ? RL : R));
    px(O, 23, 1 + up, 3, 6); px(Y, 24, 2 + up, 1, 4);   // Hörner
    px(O, 38, 1 + up, 3, 6); px(Y, 39, 2 + up, 1, 4);
    if (mode === 'stun') {
      px(O, 27, 10 + up, 3, 1); px(O, 28, 9 + up, 1, 3); px(O, 34, 10 + up, 3, 1); px(O, 35, 9 + up, 1, 3);
    } else {
      px(Y, 27, 9 + up, 3, 2); px(O, 28, 10 + up, 1, 1);
      px(Y, 34, 9 + up, 3, 2); px(O, 35, 10 + up, 1, 1);
    }
    if (mode === 'roar' || mode === 'fly') {
      px(O, 27, 14 + up, 10, 6); px('#ff8a2a', 28, 16 + up, 8, 3); px('#ffd060', 30, 17 + up, 4, 1);
      for (const x of [28, 30, 33, 35]) px('#ffffff', x, 14 + up, 1, 2);
    } else {
      px(O, 28, 16 + up, 8, 1);
      for (const x of [29, 34]) px('#ffffff', x, 17 + up, 1, 1);
    }
    px(RD, 30, 13 + up, 1, 1); px(RD, 33, 13 + up, 1, 1); // Nasenlöcher
  });
}
