import * as THREE from 'three';
const v = new THREE.Vector3(), w = new THREE.Vector3();
const yumusak = (t) => t * t * (3 - 2 * t);

export class Kamera {
  constructor(kam) { this.kam = kam; this.yaw = 0; this.egim = 0.36; this.uzak = 8; this.uzakSimdi = 8; this.enUzak = 15; this.bakis = new THREE.Vector3(0, 1.2, 0); this.odakta = null; this.gecis = null; }
  // Gorev gorunumu: sabit noktadan bakar. panel: ekranin sol kismi panelle kapaliysa sahne saga kaydirilir
  odak(konum, bak, sure = 1.1, panel = true) { this.odakta = { konum: new THREE.Vector3(...konum), bak: new THREE.Vector3(...bak), panel }; this.basla(sure); }
  serbest(sure = 0.9) { this.odakta = null; this.basla(sure); }
  basla(sure) { this.gecis = { t: 0, sure: Math.max(0.01, sure), p: this.kam.position.clone(), b: this.bakis.clone(), k: this.kay || 0 }; }
  guncelle(dt, hedef, girdi, engeller, sakin) {
    if (!this.odakta && girdi) {
      this.yaw -= girdi.bak.x * 0.0052; this.egim = THREE.MathUtils.clamp(this.egim + girdi.bak.y * 0.004, -0.05, 1.25); this.uzak = THREE.MathUtils.clamp(this.uzak + girdi.yakin, 4, this.enUzak);
    }
    let kay = 0;
    if (this.odakta) { // gorev kareleri 1,23 oranli bos alana gore kurulur; alan darsa kamera geri cekilir
      v.copy(this.odakta.konum); w.copy(this.odakta.bak); kay = this.odakta.panel ? 1 : 0; const W = innerWidth, H = innerHeight, yatay = W >= H * 0.95, p = kay ? this.panelPay() : 0, oran = yatay ? (W - p) / H : W / (H - p);
      const k = (this.odakta.panel ? 1.23 : 1.5) / oran * (yatay ? 1 : (H / (H - p)) * Math.tan(23 * Math.PI / 180) / Math.tan(this.kam.fov / 2 * Math.PI / 180) * (oran / 1.23 < 1 ? 1 : oran / 1.23)); if (k > 1) v.sub(w).multiplyScalar(Math.min(k, 2.4)).add(w); }
    else {
      w.copy(hedef); w.y += 1.35;
      const ce = Math.cos(this.egim), dx = Math.sin(this.yaw) * ce, dy = Math.sin(this.egim), dz = Math.cos(this.yaw) * ce;
      let d = this.uzak;
      for (const e of engeller) if (e.yap) { // agac yapraklari: isin kureye giriyorsa kamera kurenin onunde kalir
        const ex = e.x - w.x, ey = e.yap[0] - w.y, ez = e.z - w.z, r = e.yap[1] + 0.3, t = ex * dx + ey * dy + ez * dz, s2 = ex * ex + ey * ey + ez * ez - t * t; if (t > 0 && s2 < r * r) { const g = t - Math.sqrt(r * r - s2); if (g < d) d = Math.max(2.2, g); }
      } else if (e.h > 2.2) { // yuksek yapi araya girerse kamera one gelir
        const ex = e.x - w.x, ez = e.z - w.z, L = Math.hypot(dx, dz), t = (ex * dx + ez * dz) / (L * L); if (t <= 0 || t > d) continue;
        const sap = Math.hypot(ex - dx * t, ez - dz * t), y = w.y + dy * t; if (sap < e.r + 0.35 && y < (e.y || 0) + e.h) d = Math.min(d, Math.max(2.2, t - Math.sqrt((e.r + 0.35) ** 2 - sap * sap) / L));
      }
      this.uzakSimdi += (d - this.uzakSimdi) * (1 - Math.exp(-dt * (d < this.uzakSimdi ? 14 : 4)));
      v.set(w.x + dx * this.uzakSimdi, w.y + dy * this.uzakSimdi, w.z + dz * this.uzakSimdi);
    }
    if (this.gecis) {
      const g = this.gecis; g.t += dt / (sakin ? 0.01 : g.sure); const k = yumusak(Math.min(1, g.t));
      this.kam.position.lerpVectors(g.p, v, k); this.bakis.lerpVectors(g.b, w, k); this.kay = g.k + (kay - g.k) * k; if (g.t >= 1) this.gecis = null;
    } else { this.kam.position.copy(v); if (this.odakta) this.bakis.copy(w); else this.bakis.lerp(w, 1 - Math.exp(-dt * 16)); this.kay = kay; }
    this.kam.lookAt(this.bakis);
    // Panel acikken goruntunun merkezini panelin disina kaydir
    const p = this.kay > 0.01 ? this.panelPay() * this.kay : null, W = innerWidth, H = innerHeight;
    if (p === null) { if (this.kam.view?.enabled) this.kam.clearViewOffset(); } else if (W >= H * 0.95) this.kam.setViewOffset(W, H, -p * 0.5, 0, W, H); else this.kam.setViewOffset(W, H, 0, p * 0.5, W, H);
  }
  panelPay() { const el = document.querySelector('#gorev-panel'); if (!el || el.hidden) return 0; const r = el.getBoundingClientRect(); return innerWidth >= innerHeight * 0.95 ? r.right : innerHeight - r.top; }
}
