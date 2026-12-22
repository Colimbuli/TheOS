// Kleine Chiptune-Soundeffekte per WebAudio – keine Audiodateien nötig.

let ctx = null;
export const audioCtx = () => ctx;

export function unlockAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, { type = 'square', vol = 0.06, when = 0, slide = null } = {}) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  blip: () => tone(920, 0.025, { vol: 0.025 }),
  confirm: () => { tone(660, 0.06); tone(990, 0.09, { when: 0.06 }); },
  swing: () => tone(520, 0.09, { type: 'sawtooth', vol: 0.035, slide: 180 }),
  cut: () => { tone(320, 0.06, { vol: 0.05, slide: 110 }); tone(180, 0.08, { type: 'triangle', when: 0.03, slide: 80 }); },
  bump: () => tone(110, 0.05, { vol: 0.03 }),
  item: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.1, { when: i * 0.08 })),
  levelUp: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, { vol: 0.07, when: i * 0.1 }));
    tone(1047, 0.4, { type: 'triangle', vol: 0.07, when: 0.4 });
  },
  shield: () => tone(300, 0.18, { type: 'triangle', vol: 0.07, slide: 900 }),
  block: () => { tone(1400, 0.05, { vol: 0.05 }); tone(1800, 0.08, { vol: 0.04, when: 0.04 }); },
  hurt: () => tone(220, 0.18, { type: 'sawtooth', vol: 0.06, slide: 70 }),
  push: () => tone(90, 0.22, { type: 'sawtooth', vol: 0.06, slide: 60 }),
  dig: () => { tone(140, 0.07, { type: 'square', vol: 0.05 }); tone(110, 0.08, { type: 'square', vol: 0.05, when: 0.09 }); },
  invisOn: () => tone(1200, 0.3, { type: 'sine', vol: 0.06, slide: 300 }),
  invisOff: () => tone(300, 0.25, { type: 'sine', vol: 0.06, slide: 1100 }),
  pop: () => { tone(500, 0.06, { vol: 0.06, slide: 1400 }); tone(1600, 0.05, { vol: 0.04, when: 0.06 }); },
  hit: () => tone(180, 0.07, { vol: 0.05, slide: 120 }),
  fire: () => tone(160, 0.25, { type: 'sawtooth', vol: 0.04, slide: 60 }),
  door: () => tone(70, 0.45, { type: 'sawtooth', vol: 0.05, slide: 110 }),
  alarm: () => { for (let i = 0; i < 4; i++) { tone(880, 0.12, { vol: 0.06, when: i * 0.25 }); tone(660, 0.12, { vol: 0.06, when: i * 0.25 + 0.12 }); } },
  boom: () => { tone(120, 0.4, { type: 'sawtooth', vol: 0.08, slide: 40 }); tone(60, 0.5, { type: 'square', vol: 0.06, when: 0.05, slide: 30 }); },
  clang: () => { tone(1500, 0.06, { vol: 0.05 }); tone(1100, 0.1, { vol: 0.04, when: 0.05 }); },
  swap: () => { tone(500, 0.05); tone(750, 0.06, { when: 0.05 }); },
  // Glockenspiel am Bergpfad: Grundton plus Oktave und Duodezime, damit es glockig klingt
  bell: (hz) => {
    tone(hz, 1.1, { type: 'sine', vol: 0.075 });
    tone(hz * 2, 0.8, { type: 'sine', vol: 0.045 });
    tone(hz * 3, 0.5, { type: 'triangle', vol: 0.022 });
  },
  clunk: () => { tone(150, 0.14, { type: 'square', vol: 0.05, slide: 70 }); tone(98, 0.2, { type: 'sawtooth', vol: 0.04, when: 0.05, slide: 60 }); },
  start: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.09, { when: i * 0.07 })),
};
