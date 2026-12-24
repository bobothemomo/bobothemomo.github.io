// Goruntu kalitesi: elle secilir ya da "oto" ile gercek kare hizina gore ayarlanir.
import * as THREE from 'three';
const KADEME = { dusuk: { oran: 0.75, golge: 0, ot: 0.3 }, orta: { oran: 1, golge: 1024, ot: 0.7 }, yuksek: { oran: 1.75, golge: 2048, ot: 1 } }, SIRA = ['dusuk', 'orta', 'yuksek'];

export class Kalite {
  constructor(oyun) { this.o = oyun; this.kade = 'orta'; this.fps = 60; this.t = 0; this.n = 0; const r = oyun.renderer = new THREE.WebGLRenderer({ canvas: oyun.tuval, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.type = THREE.PCFShadowMap; }
  uygula(kade) {
    const s = this.o.kayit.ayar.kalite; this.kade = kade || (s === 'oto' ? this.kade : s); const k = KADEME[this.kade], { renderer: r, gunes: g } = this.o; r.setPixelRatio(Math.min(devicePixelRatio, k.oran)); this.o.boyut();
    if (!!k.golge !== r.shadowMap.enabled) { r.shadowMap.enabled = !!k.golge; this.o.sahne.traverse((m) => { if (m.material) [m.material].flat().forEach((q) => { q.needsUpdate = true; }); }); } g.castShadow = !!k.golge; if (k.golge && g.shadow.mapSize.x !== k.golge) { g.shadow.mapSize.set(k.golge, k.golge); g.shadow.map?.dispose(); g.shadow.map = null; }
    for (const m of this.o.dunya.otlar || []) m.count = Math.round(m.userData.tam * k.ot);
  }
  olc(s) { // sekme arka plandayken gelen seyrek kareler sayilmaz
    if (s <= 0 || s > 0.25) return; this.t += s; this.n++; if (this.t < 3) return; this.fps = this.n / this.t; this.t = this.n = 0; if (this.o.kayit.ayar.kalite !== 'oto') return;
    const i = SIRA.indexOf(this.kade); if (this.fps < 38 && i > 0) { this.uygula(SIRA[i - 1]); this.dusurdu = true; } else if (this.fps > 57 && i < 2 && !this.dusurdu) this.uygula(SIRA[i + 1]);
  }
}
