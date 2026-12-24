// Gorevlerde kamera acilari ve son denemenin yeniden izlenmesi. Her aci, gorevin kendi "genel" acisindan turetilir.
import * as THREE from 'three';
export const ACI_AD = { genel: 'Genel', yakin: 'Yakın', ustten: 'Üstten', yandan: 'Yandan', takip: 'Takip' };
// Hareketi izlenen nesne: takip acisi ve yeniden izleme yalniz bu gorevlerde
export const TAKIP = { viraj: (g) => g.arac, kargo: (g) => g.kargo?.[0], rampa: (g) => g.ar, sarkac: (g) => g.top, vektor: (g) => g.robot?.kok, halat: (g) => g.mak, basinc: (g) => g.arac, trig: (g) => g.kab };
// Gorevi bozan ya da bir sey gostermeyen acilar (32 gorevin goruntusune bakilarak secildi). yon: yandan acisinin tarafi
const Y = (yok, yakin, yon) => ({ yok: yok ? yok.split(' ') : [], yakin, ...(yon ? { yon } : {}) });
export const AYAR = {
  golge: Y('yakin', 1, 1), bahce: Y('', 0.82), hucre: Y('ustten', 0.76, 1), hal: Y('ustten', 0.76), isin: Y('yakin'), fener: Y('yakin'), cimlen: Y('', 0.76), yogun: Y('ustten', 0.78),
  cozunme: Y('', 0.8), mozaik: Y('yakin yandan'), sarkac: Y('ustten', 0.82), dolasim: Y('ustten', 0.7, 1), bezelye: Y('', 0.76), halat: Y('ustten', 0.8), basinc: Y('yakin ustten'), asit: Y('ustten', 0.86),
  vektor: Y('yakin yandan'), benzer: Y('ustten', 0.84), periyot: Y('', 0.88), enzim: Y('ustten', 0.78, 1), rampa: Y('yakin ustten'), gaz: Y('ustten', 0.74), ag: Y('', 0.84, 1), trig: Y('ustten', 0.78),
  kargo: Y('yakin yandan'), fidan: Y('ustten', 0.8, 1), hiz: Y('', 0.84), dolap: Y('ustten', 0.8), viraj: Y('yakin'), kutu: Y('', 0.84), pil: Y('', 0.8), protein: Y('ustten', 0.82, 1),
};
export function aciKonum([k, b], ad, { yon = 1, yakin = 0.66 } = {}) {
  const v = k.map((q, i) => q - b[i]), d = Math.hypot(...v); if (ad === 'yakin') return [v.map((q, i) => b[i] + q * yakin), b];
  if (ad === 'ustten') return [[b[0], b[1] + d * 0.97, b[2] + d * 0.24], b];
  if (ad === 'yandan') { const a = 0.82 * yon, c = Math.cos(a), s = Math.sin(a); return [[b[0] + v[0] * c + v[2] * s, k[1], b[2] - v[0] * s + v[2] * c], b]; } return [k, b];
}
export const gorunur = (m) => { for (let q = m; q; q = q.parent) if (!q.visible) return false; return !!m; };

const HIZ = 0.55, ARA = 1 / 30, ENCOK = 14, A = new THREE.Quaternion(), B = new THREE.Quaternion();
// Canlandirma surerken nesnelerin yerini kaydeder, sonra agir cekimde oynatir. Denemenin sonucuna dokunmaz
export class Film {
  constructor(g, hedef) { Object.assign(this, { g, hedef, l: null, kare: [], hazir: false, oynuyor: false }); }
  cek() { const d = new Float32Array(this.l.length * 10), v = new Uint8Array(this.l.length); this.l.forEach((m, i) => { m.position.toArray(d, i * 10); m.quaternion.toArray(d, i * 10 + 3); m.scale.toArray(d, i * 10 + 7); v[i] = m.visible ? 1 : 0; }); return { d, v, et: this.g.et.map((e) => [e, e.gor, e.p.x, e.p.y, e.p.z, e.m]) }; }
  koy(p, q = p, t = 0) {
    this.l.forEach((m, i) => { const k = i * 10; m.visible = !!p.v[i]; m.position.set(...[0, 1, 2].map((j) => p.d[k + j] + (q.d[k + j] - p.d[k + j]) * t)); m.quaternion.copy(A.fromArray(p.d, k + 3).slerp(B.fromArray(q.d, k + 3), t)); m.scale.fromArray(p.d, k + 7); });
    for (const [e, gor, x, y, z, m] of p.et) { e.gor = gor; e.p.set(x, y, z); if (m !== undefined) e.yaz(m); }
  }
  kaydet(dt) { // her kare cagrilir; mesgulken kayit yapar
    if (this.g.mesgul) {
      if (!this.yeni) { this.yeni = []; this.t = ARA; this.l = []; this.g.g.traverse((m) => { if (!m.isInstancedMesh && !m.isBone) this.l.push(m); }); this.eskiL = this.l; }
      if ((this.t += dt) >= ARA && this.yeni.length < ENCOK / ARA) { this.t %= ARA; this.yeni.push(this.cek()); } return;
    }
    if (!this.yeni) return; const y = this.yeni, h = this.hedef(this.g), i = this.l.indexOf(h); this.yeni = null; if (i < 0 || y.length < 14) return this.geriAl();
    let yol = 0; for (let k = 1; k < y.length; k++) yol += Math.hypot(...[0, 1, 2].map((j) => y[k].d[i * 10 + j] - y[k - 1].d[i * 10 + j])); if (yol < 0.8) return this.geriAl(); this.kare = y; this.filmL = this.l; this.hazir = true;
  }
  geriAl() { if (this.filmL) this.l = this.filmL; }
  sil() { this.dur(); this.kare = []; this.filmL = null; this.hazir = false; }
  oynat(bitti) { if (!this.hazir || this.oynuyor) return false; this.l = this.filmL; this.once = this.cek(); this.oynuyor = true; this.z = 0; this.bitti = bitti; this.koy(this.kare[0]); /* yalniz hareket ederken gorunen nesne (halattaki yuk) izlenebilsin */ return true; }
  ilerle(dt) { this.z += dt * HIZ; const n = this.kare.length - 1, x = this.z / ARA, i = Math.min(n, Math.floor(x)); this.koy(this.kare[i], this.kare[Math.min(n, i + 1)], i < n ? x - i : 0); if (x > n + 0.35 / ARA * HIZ) this.dur(); }
  dur() { if (!this.oynuyor) return; this.oynuyor = false; this.koy(this.once); this.once = null; const f = this.bitti; this.bitti = null; f?.(); }
}
