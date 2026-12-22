// Vollbild. Vor allem auf dem Handy wichtig: im Querformat fressen Adressleiste und
// Systemleisten so viel Höhe, dass vom Spielfeld kaum etwas übrig bleibt.
//
// Der Browser lässt Vollbild nur als Antwort auf eine Berührung oder einen Tastendruck
// zu. Darum merkt sich das Spiel nur den Wunsch und schaltet beim nächsten Tippen wieder
// ein, statt es beim Laden zu versuchen.

const KEY = 'theos-vollbild';
const wurzel = () => document.documentElement;

function merken(an) {
  try { localStorage.setItem(KEY, an ? '1' : '0'); } catch { /* egal */ }
}

export const Vollbild = {
  moeglich() {
    const e = wurzel();
    if (!(e.requestFullscreen || e.webkitRequestFullscreen)) return false;
    return document.fullscreenEnabled !== false;
  },

  an() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },

  label() { return Vollbild.an() ? 'an' : 'aus'; },

  gewuenscht() { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },

  async ein() {
    const e = wurzel();
    try {
      if (e.requestFullscreen) await e.requestFullscreen({ navigationUI: 'hide' });
      else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
      else return false;
    } catch { return false; }
    // Quer einrasten, damit das Bild beim Spielen nicht umspringt (darf fehlschlagen)
    try {
      const o = screen.orientation;
      if (o && o.lock) await o.lock('landscape');
    } catch { /* viele Browser erlauben das nicht – nicht schlimm */ }
    merken(true);
    return true;
  },

  async aus() {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch { /* egal */ }
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch { return false; }
    merken(false);
    return true;
  },

  umschalten() { return Vollbild.an() ? Vollbild.aus() : Vollbild.ein(); },
};

export default Vollbild;
