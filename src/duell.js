// Schneeballschlacht: Zweispielermodus im Weihnachtsdorf.
//
// Zwei Kinder treten auf einem abgesteckten Schneefeld gegeneinander an. Das Feld ist
// genau einen Bildschirm groß (15 x 10 Kacheln), damit die Kamera stillsteht und beide
// Spieler immer zu sehen sind. Schneebälle fliegen geradeaus, bleiben an Deckungen
// hängen und geben einen Punkt. Wer zuerst sieben Treffer hat, gewinnt.
//
// Steuerung: Spieler 1 Pfeiltasten + Leertaste, Spieler 2 WASD + Umschalt/F.
// Dazu je ein Gamepad oder, auf dem Touchscreen, je ein Steuerkreuz links und rechts.

import { makeMap, T, TILE, drawTiles, miniText } from './world.js';
import { charSprite } from './sprites.js';
import { HEROES } from './npcs.js';
import { input2, setZweiSpieler } from './input.js';

const W = 240, H = 160;
export const SIEG = 7;          // so viele Treffer braucht man
const RUNDE = 99;               // Sekunden, falls niemand sieben schafft
const TEMPO = 62;               // Laufgeschwindigkeit
const BALL_TEMPO = 118;
const BALL_WEITE = 108;
const WURF_PAUSE = 0.42;
const STARR = 0.9;              // so lange ist man nach einem Treffer benommen
const DIRV = [[0, 1], [0, -1], [-1, 0], [1, 0]];
const SCHRITT = [0, 1, 0, 2];        // Laufbilder wie im Hauptspiel (0 = stehen)

// Das Feld: Rand aus verschneiten Bäumen, dazwischen spiegelsymmetrische Deckungen,
// damit keiner der beiden im Vorteil ist.
export function createDuellMap() {
  const { map, b } = makeMap({ id: 'duell', w: 15, h: 10, fill: T.GRASS, edge: T.TREE, theme: 'winter' });
  b.rect(0, 0, 15, 1, T.TREE); b.rect(0, 9, 15, 1, T.TREE);
  b.rect(0, 0, 1, 10, T.TREE); b.rect(14, 0, 1, 10, T.TREE);
  // spiegelsymmetrisch zur Mittelspalte, damit keiner im Vorteil ist
  for (const [x, y] of [[4, 2], [10, 2], [4, 7], [10, 7], [7, 1], [7, 8]]) b.set(x, y, T.ROCK);
  for (const [x, y] of [[6, 4], [8, 4], [6, 5], [8, 5]]) b.set(x, y, T.ROCK);   // Schneewall in der Mitte
  return map;
}

export class DuellUI {
  // opts: { onQuit() }
  constructor(game, fx, opts = {}) {
    Object.assign(this, opts);
    this.game = game;
    this.fx = fx;
    this.closed = false;
    this.map = createDuellMap();
    // Jelly ist eine Katze und wirft keine Schneebälle
    const party = game.party.map((m) => m.id).filter((id) => id !== 'jelly');
    const wer = [party[0] || 'theo', party[1] || (party[0] === 'lino' ? 'theo' : 'lino')];
    this.spieler = [
      this.neu(wer[0], 2 * TILE, 2 * TILE, 3),
      this.neu(wer[1], 12 * TILE, 7 * TILE, 2),
    ];
    this.baelle = [];
    this.punkte = [0, 0];
    this.zeit = RUNDE;
    this.mode = 'start';
    this.t = 3.2;
    this.sieger = -1;
    this.flocken = Array.from({ length: 60 }, () => ({
      x: Math.random() * W, y: Math.random() * H, v: 14 + Math.random() * 26,
      s: Math.random() < 0.3 ? 2 : 1, p: Math.random() * 6.28,
    }));
    setZweiSpieler(true);
  }

  neu(id, x, y, dir) {
    return { id, pal: id, x, y, dir, anim: 0, laeuft: false, cd: 0, starr: 0, treffer: 0 };
  }

  name(i) { return (HEROES[this.spieler[i].id] || {}).name || 'Spieler ' + (i + 1); }

  fest(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    return this.map.isSolidTile(tx, ty);
  }

  // Dieselbe Eckenprüfung wie im Hauptspiel: der Körper ist 10 x 6 Pixel am Boden
  wand(x, y) {
    return this.fest(x + 3, y + 10) || this.fest(x + 12, y + 10)
      || this.fest(x + 3, y + 15) || this.fest(x + 12, y + 15);
  }

  bewege(s, dx, dy, dt) {
    const d = dx && dy ? 0.7071 : 1;
    const nx = s.x + dx * TEMPO * dt * d;
    const ny = s.y + dy * TEMPO * dt * d;
    if (!this.wand(nx, s.y)) s.x = nx;
    if (!this.wand(s.x, ny)) s.y = ny;
    s.anim += dt;
    s.laeuft = true;
  }

  wirf(i) {
    const s = this.spieler[i];
    if (s.cd > 0 || s.starr > 0) return;
    s.cd = WURF_PAUSE;
    const [dx, dy] = DIRV[s.dir];
    this.baelle.push({ x: s.x + 8 + dx * 9, y: s.y + 9 + dy * 9, dx, dy, von: i, weg: 0, dreh: 0 });
    this.fx.sfx.swing();
  }

  treffer(ball, i) {
    const s = this.spieler[i];
    s.starr = STARR;
    s.x = Math.max(TILE, Math.min((this.map.w - 2) * TILE, s.x + ball.dx * 9));
    s.y = Math.max(TILE, Math.min((this.map.h - 2) * TILE, s.y + ball.dy * 9));
    this.punkte[ball.von]++;
    this.fx.sfx.pop();
    this.schnee = { x: s.x + 8, y: s.y + 8, t: 0.4 };
    if (this.punkte[ball.von] >= SIEG) this.ende(ball.von);
  }

  ende(wer) {
    this.sieger = wer;
    this.mode = 'ende';
    this.t = 0;
    this.fx.sfx.levelUp();
  }

  update(input, dt, tap) {
    void tap;
    if (input.menuPressed) { this.beenden(); return; }
    for (const f of this.flocken) {
      f.y += f.v * dt; f.p += dt * 1.6; f.x += Math.sin(f.p) * 9 * dt;
      if (f.y > H + 2) { f.y = -2; f.x = Math.random() * W; }
    }
    if (this.schnee) { this.schnee.t -= dt; if (this.schnee.t <= 0) this.schnee = null; }

    if (this.mode === 'start') {
      this.t -= dt;
      if (this.t <= 0) { this.mode = 'kampf'; this.fx.sfx.confirm(); }
      return;
    }
    if (this.mode === 'ende') {
      this.t += dt;
      if (this.t > 1.2 && (input.aPressed || input2.aPressed || input.bPressed)) this.beenden();
      return;
    }

    this.zeit -= dt;
    if (this.zeit <= 0) {
      this.zeit = 0;
      this.ende(this.punkte[0] === this.punkte[1] ? -1 : (this.punkte[0] > this.punkte[1] ? 0 : 1));
      return;
    }

    const steuer = [
      { dir: input.dir, wurf: input.aPressed },
      { dir: input2.dir, wurf: input2.aPressed },
    ];
    for (let i = 0; i < 2; i++) {
      const s = this.spieler[i], c = steuer[i];
      s.cd = Math.max(0, s.cd - dt);
      s.starr = Math.max(0, s.starr - dt);
      s.laeuft = false;
      if (s.starr > 0) continue;
      if (c.dir.x || c.dir.y) {
        s.dir = c.dir.y > 0 ? 0 : c.dir.y < 0 ? 1 : c.dir.x < 0 ? 2 : 3;
        this.bewege(s, c.dir.x, c.dir.y, dt);
      }
      if (c.wurf) this.wirf(i);
    }

    for (let k = this.baelle.length - 1; k >= 0; k--) {
      const ball = this.baelle[k];
      const schritt = BALL_TEMPO * dt;
      ball.x += ball.dx * schritt;
      ball.y += ball.dy * schritt;
      ball.weg += schritt;
      ball.dreh += dt * 12;
      if (this.fest(ball.x + 2, ball.y + 2) || ball.weg > BALL_WEITE) { this.baelle.splice(k, 1); continue; }
      const ziel = 1 - ball.von;
      const z = this.spieler[ziel];
      if (z.starr <= 0 && ball.x + 4 > z.x + 2 && ball.x < z.x + 14 && ball.y + 4 > z.y + 2 && ball.y < z.y + 16) {
        this.treffer(ball, ziel);
        this.baelle.splice(k, 1);
      }
    }
  }

  beenden() {
    setZweiSpieler(false);
    this.closed = true;
    if (this.onQuit) this.onQuit(this.sieger, this.punkte.slice());
  }

  render(g, text) {
    drawTiles(g, this.map, 0, 0, this.game.time, W, H);
    // Spielfiguren, von oben nach unten sortiert
    const reihe = [0, 1].sort((a, b) => this.spieler[a].y - this.spieler[b].y);
    for (const i of reihe) {
      const s = this.spieler[i];
      if (s.starr > 0 && Math.floor(this.game.time * 20) % 2) continue;
      const sx = Math.round(s.x), sy = Math.round(s.y);
      g.fillStyle = 'rgba(40,60,90,0.25)';
      g.fillRect(sx + 3, sy + 14, 10, 3);
      const spr = charSprite(s.pal, s.dir, s.laeuft ? SCHRITT[Math.floor(s.anim * 8) % 4] : 0);
      g.drawImage(spr, sx, sy + 16 - spr.height);
      // Spielernummer über dem Kopf
      g.fillStyle = i === 0 ? '#f8d848' : '#88e0ff';
      g.fillRect(sx + 5, sy - 8, 5, 7);
      miniText(g, i === 0 ? '1' : '2', '#101c2c', sx + 6, sy - 7);
    }
    for (const ball of this.baelle) {
      const x = Math.round(ball.x), y = Math.round(ball.y);
      g.fillStyle = '#ffffff';
      g.fillRect(x, y + 1, 5, 3);
      g.fillRect(x + 1, y, 3, 5);
      g.fillStyle = '#c8daf0';
      g.fillRect(x + 3, y + 3, 1, 1);
    }
    if (this.schnee) {
      const a = this.schnee.t / 0.4;
      g.fillStyle = `rgba(255,255,255,${(a * 0.9).toFixed(2)})`;
      const r = Math.round((1 - a) * 12) + 3;
      g.fillRect(Math.round(this.schnee.x - r), Math.round(this.schnee.y - 2), r * 2, 3);
      g.fillRect(Math.round(this.schnee.x - 2), Math.round(this.schnee.y - r), 3, r * 2);
    }
    for (const f of this.flocken) {
      g.fillStyle = f.s > 1 ? 'rgba(255,255,255,0.85)' : 'rgba(230,240,255,0.6)';
      g.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
    // Anzeige oben
    g.fillStyle = 'rgba(10,14,32,0.82)';
    g.fillRect(0, 0, W, 13);
    if (this.mode !== 'kampf') {
      g.fillStyle = 'rgba(10,14,32,0.76)';
      g.fillRect(0, 50, W, 63);
    }

    text(`${this.name(0)}  ${this.punkte[0]}`, 6, 3, { size: 6, color: '#f8d848' });
    text(`${this.punkte[1]}  ${this.name(1)}`, W - 6, 3, { size: 6, align: 'right', color: '#88e0ff' });
    text(`${Math.ceil(this.zeit)}`, W / 2, 3, { size: 6, align: 'center', color: '#e8f0ff' });

    if (this.mode === 'start') {
      const n = Math.ceil(this.t - 0.2);
      text('SCHNEEBALLSCHLACHT', W / 2, 55, { size: 9, align: 'center', color: '#a8e0ff' });
      text(n > 0 ? String(n) : 'LOS!', W / 2, 69, { size: 14, align: 'center', color: '#f8d848' });
      text(`${this.name(0)}: Pfeiltasten + Leertaste`, W / 2, 89, { size: 5, align: 'center', color: '#f8d848' });
      text(`${this.name(1)}: W A S D + Umschalt`, W / 2, 97, { size: 5, align: 'center', color: '#88e0ff' });
      text('Esc oder Start: zurück ins Dorf', W / 2, 105, { size: 5, align: 'center', color: '#9ab0cc' });
    } else if (this.mode === 'ende') {
      const s = this.sieger;
      text(s < 0 ? 'UNENTSCHIEDEN!' : `${this.name(s).toUpperCase()} GEWINNT!`, W / 2, 58,
        { size: 11, align: 'center', color: s === 1 ? '#88e0ff' : '#f8d848' });
      text(`${this.punkte[0]} : ${this.punkte[1]}`, W / 2, 75, { size: 10, align: 'center', color: '#e8f0ff' });
      text('A drücken – zurück ins Dorf', W / 2, 96, { size: 6, align: 'center', color: '#c8e0ff' });
    }
  }
}
