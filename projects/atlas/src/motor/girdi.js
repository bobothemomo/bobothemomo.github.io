// Klavye, fare, dokunmatik kumanda ve "yere dokun, yuru" girdileri tek yerde toplanir.
const TUS = { ileri: ['KeyW', 'ArrowUp'], geri: ['KeyS', 'ArrowDown'], sol: ['KeyA', 'ArrowLeft'], sag: ['KeyD', 'ArrowRight'], yavas: ['ShiftLeft', 'ShiftRight'] };
const EYLEM = { Space: 'zipla', KeyE: 'etkiles', KeyF: 'etkiles', Enter: 'etkiles', KeyM: 'harita', KeyQ: 'takla', KeyC: 'takla', Escape: 'geri' };

export class Girdi {
  constructor(tuval) {
    this.tuval = tuval; this.tus = new Set(); this.eylemler = new Set(); this.cubuk = { x: 0, y: 0, id: null };
    this.bak = { x: 0, y: 0 }; this.yakin = 0; this.isaret = new Map(); this.yakalayici = null; this.acik = false; this.tik = null;
    this.dokunmatik = matchMedia('(pointer: coarse)').matches; this.dinle = [];
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input,select,textarea')) return;
      const a = EYLEM[e.code];
      // Dugme odaktayken Enter/Bosluk dugmeye aittir
      if (e.target.closest?.('button,[role=button]') && (e.code === 'Enter' || e.code === 'Space')) return;
      if (a && !e.repeat) this.eylemler.add(a);
      this.tus.add(e.code);
      if (this.acik && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.tus.delete(e.code));
    addEventListener('blur', () => { this.tus.clear(); this.sifirla(); });
    tuval.addEventListener('pointerdown', (e) => this.bas(e));
    addEventListener('pointermove', (e) => this.surukle(e));
    addEventListener('pointerup', (e) => this.birak(e)); addEventListener('pointercancel', (e) => this.birak(e));
    tuval.addEventListener('wheel', (e) => { this.yakin += Math.sign(e.deltaY) * 0.8; }, { passive: true });
    tuval.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bas(e) {
    if (e.pointerType === 'touch' && !this.dokunmatik) { this.dokunmatik = true; this.dinle.forEach((f) => f()); }
    document.activeElement?.blur?.();
    if (this.yakalayici?.bas?.(e)) { this.isaret.set(e.pointerId, { gorev: true }); return; }
    const sol = e.pointerType === 'touch' && this.cubuk.id === null && !this.tahta && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.38;
    this.isaret.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), cubuk: sol, yol: 0 });
    if (sol) { this.cubuk.id = e.pointerId; this.cubuk.x0 = e.clientX; this.cubuk.y0 = e.clientY; }
  }
  surukle(e) {
    const p = this.isaret.get(e.pointerId);
    if (!p) { this.yakalayici?.gez?.(e); return; }
    if (p.gorev) { this.yakalayici?.surukle?.(e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.yol += Math.abs(dx) + Math.abs(dy);
    if (p.cubuk) {
      const R = 62, x = (e.clientX - this.cubuk.x0) / R, y = (e.clientY - this.cubuk.y0) / R, l = Math.max(1, Math.hypot(x, y));
      this.cubuk.x = x / l; this.cubuk.y = y / l; return;
    }
    const iki = [...this.isaret.values()].filter((q) => !q.cubuk && !q.gorev);
    if (iki.length === 2) { const o = iki.find((q) => q !== p), once = Math.hypot(p.x - dx - o.x, p.y - dy - o.y), simdi = Math.hypot(p.x - o.x, p.y - o.y); this.yakin += (once - simdi) * 0.02; return; }
    if (p.yol > 6) { this.bak.x += dx; this.bak.y += dy; }
  }
  birak(e) {
    const p = this.isaret.get(e.pointerId); if (!p) return; this.isaret.delete(e.pointerId);
    if (p.gorev) { this.yakalayici?.birak?.(e); return; }
    if (p.cubuk) { this.cubuk.id = null; this.cubuk.x = this.cubuk.y = 0; }
    if (p.yol < 9 && performance.now() - p.t < 420) this.tik = { x: p.x, y: p.y };
  }
  sifirla() { this.atesD = false; if ([...this.isaret.values()].some((p) => p.gorev)) this.yakalayici?.birak?.(); this.cubuk.id = null; this.cubuk.x = this.cubuk.y = 0; this.isaret.clear(); this.bak.x = this.bak.y = 0; }
  var(ad) { return TUS[ad].some((k) => this.tus.has(k)); }
  // x: sag, y: ileri; l: 0..1
  hareket() {
    if (!this.acik) return { x: 0, y: 0, l: 0 };
    let x = (this.var('sag') ? 1 : 0) - (this.var('sol') ? 1 : 0), y = (this.var('ileri') ? 1 : 0) - (this.var('geri') ? 1 : 0), l = Math.hypot(x, y);
    if (l) { x /= l; y /= l; l = this.var('yavas') ? 0.45 : 1; } else { x = this.cubuk.x; y = -this.cubuk.y; l = Math.hypot(x, y); if (l < 0.12) return { x: 0, y: 0, l: 0 }; x /= l; y /= l; }
    return { x, y, l };
  }
  get ates() { return this.tus.has('KeyF') || this.tus.has('KeyJ') || !!this.atesD; }
  basildi(ad) { return this.eylemler.delete(ad); }
  kare() { this.eylemler.clear(); this.bak.x = this.bak.y = 0; this.yakin = 0; this.tik = null; }
}
