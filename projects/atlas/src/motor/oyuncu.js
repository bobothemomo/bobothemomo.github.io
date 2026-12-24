import * as THREE from 'three';

export class Oyuncu {
  constructor(karakter, dunya, ses) { Object.assign(this, { k: karakter, dunya, ses, vy: 0, yerde: true, kilit: false, hedef: null, adimT: 0, hiz: 0, poz: 'dur' }); this.p = karakter.kok.position; }
  taklaBitir() { this.taklaT = 0; this.k.ic.rotation.x = 0; if (this.k.mixer) this.k.ic.position.set(0, 0, 0); }
  koy(x, z, don = 0) { this.taklaBitir(); this.yonA = don; this.p.set(x, this.dunya.zemin(x, z) ?? 0, z); this.k.kok.rotation.y = don; this.hedef = null; this.hiz = 0; this.vy = 0; this.yerde = true; }
  // Takla: 0,45 saniye, basilan yone. carpan uzun takla gucudur
  takla(carpan = 1) { if (this.taklaT > 0 || this.taklaB > 0 || !this.yerde || this.kilit) return; this.taklaT = 0.45; this.taklaB = 0.75; this.taklaK = carpan; this.hedef = null; const a = this.k.kok.rotation.y; this.tx = this.hiz > 1 && this.yx !== undefined ? this.yx : Math.sin(a); this.tz = this.hiz > 1 && this.yx !== undefined ? this.yz : Math.cos(a); this.k.kok.rotation.y = Math.atan2(this.tx, this.tz); this.ses.cal('takla'); }
  // Kosarken yalnizca sag kol hedefe uzanir
  kolNisan(dt) { this.nisanT = Math.max(0, (this.nisanT || 0) - dt); if (!this.nisanT) return; const e = this.k.eylem?.ates; if (!e) return; this.kemik ??= ['kol_R', 'onkol_R'].map((n) => { const b = this.k.ic.getObjectByName(n), t = e.getClip().tracks.find((q) => q.name === `${n}.quaternion`); return b && t ? [b, new THREE.Quaternion(t.values[0], t.values[1], t.values[2], t.values[3])] : null; }).filter(Boolean); for (const [b, q] of this.kemik) b.quaternion.copy(q); }
  yuru(x, z, bitince) { this.hedef = { x, z, bitince, takili: 0 }; }
  guncelle(dt, girdi, yaw) {
    this.taklaB = Math.max(0, (this.taklaB || 0) - dt);
    if (this.taklaT > 0) { this.taklaT -= dt; const u = 1 - Math.max(0, this.taklaT) / 0.45, H = 0.72; this.dunya.tasi(this.p, this.tx * 9 * this.taklaK * dt, this.tz * 9 * this.taklaK * dt); this.p.y = this.dunya.zemin(this.p.x, this.p.z) ?? this.p.y; const a = u * Math.PI * 2, i = this.k.ic; i.rotation.x = a; i.position.set(0, H - Math.cos(a) * H + Math.sin(u * Math.PI) * 0.12, -Math.sin(a) * H); if (this.taklaT <= 0) this.taklaBitir(); this.k.oyna('takla', 0.05); this.k.guncelle(dt); girdi.basildi('zipla'); return; }
    const y0 = this.dunya.zemin(this.p.x, this.p.z) ?? this.p.y; let h = this.kilit ? { x: 0, y: 0, l: 0 } : girdi.hareket(), dx = 0, dz = 0;
    if (h.l) { this.hedef = null; const s = Math.sin(yaw), c = Math.cos(yaw); dx = h.x * c - h.y * s; dz = -h.x * s - h.y * c; }
    else if (this.hedef && !this.kilit) { const q = this.hedef, ex = q.x - this.p.x, ez = q.z - this.p.z, l = Math.hypot(ex, ez); if (l < 0.3 || q.takili > 0.7) { this.hedef = null; if (l < 1.6) q.bitince?.(); } else { dx = ex / l; dz = ez / l; h = { l: l < 1.2 ? 0.45 : 1 }; } }
    const istek = h.l ? (h.l < 0.6 ? 2.3 : this.dunya.arena ? 5.6 : 7.2) : 0; this.hiz += (istek - this.hiz) * Math.min(1, dt * 11); const onceX = this.p.x, onceZ = this.p.z;
    if (h.l || this.nisanT > 0) { if (h.l) { this.yx = dx; this.yz = dz; this.yonA = Math.atan2(dx, dz); } const a = this.nisanT > 0 ? this.nisanA : Math.atan2(dx, dz); let k = a - this.k.kok.rotation.y; k = Math.atan2(Math.sin(k), Math.cos(k)); this.k.kok.rotation.y += k * Math.min(1, dt * 12); }
    if (this.hiz > 0.15 && this.yx !== undefined) this.dunya.tasi(this.p, this.yx * this.hiz * dt, this.yz * this.hiz * dt);
    const gercek = Math.hypot(this.p.x - onceX, this.p.z - onceZ) / Math.max(dt, 1e-4); if (this.hedef) this.hedef.takili = gercek < 0.8 ? this.hedef.takili + dt : 0;
    const zem = this.dunya.zemin(this.p.x, this.p.z) ?? y0;
    if (this.yerde && !this.kilit && girdi.basildi('zipla')) { this.vy = 6.4; this.yerde = false; this.ses.cal('zipla'); }
    if (!this.yerde) { this.vy -= 17 * dt; this.p.y += this.vy * dt; if (this.p.y <= zem) { this.p.y = zem; this.yerde = true; this.ses.cal('kon'); } } else this.p.y += (zem - this.p.y) * Math.min(1, dt * 14);
    // animasyon
    if (this.k.gecici > 0 && gercek < 0.8 && this.yerde) { /* tepki suruyor */ } else if (!this.yerde) this.k.oyna('zipla', 0.1); else if (gercek > 3.4 && this.hiz > 3) this.k.oyna('kos', 0.15, Math.min(1.25, this.hiz / 5.2)); else if (gercek > 0.5) this.k.oyna('yuru', 0.15, Math.max(0.7, this.hiz / 2)); else this.k.oyna(this.poz, 0.22);
    if (this.yerde && gercek > 1 && (this.adimT -= dt * gercek) <= 0) { this.adimT = 1.7; this.ses.cal('adim', this.hiz > 3 ? 1 : 0.6); }
    this.k.guncelle(dt); this.kolNisan(dt);
  }
}
