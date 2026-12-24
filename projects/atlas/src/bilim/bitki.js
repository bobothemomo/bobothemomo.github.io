// 11. sinif: yonelme (tropizma) modeli. Uc, uyarana dogru asimetrik buyuyerek kivrilir. Aci radyan, y yukari.
export const ADIM = 0.05;
export const filiz = (x, y, a) => ({ n: [[x, y]], a });
// hedef: [x, y] uyaran; yoksa ya da uc kapaliysa yon degismez (govde yukari duzelir)
export function uzat(f, hedef, { kivrim = 1.5, dik = Math.PI / 2, dikGuc = 0.12 } = {}) {
  const [x, y] = f.n.at(-1); let d = dikGuc * Math.sin(dik - f.a); if (hedef) d += kivrim * Math.sin(Math.atan2(hedef[1] - y, hedef[0] - x) - f.a);
  f.a += d * ADIM; const p = [x + Math.cos(f.a) * ADIM, y + Math.sin(f.a) * ADIM]; f.n.push(p); return p;
}
export const icinde = ([x, y], [x0, y0, x1, y1], pay = 0.07) => x > x0 - pay && x < x1 + pay && y > y0 - pay && y < y1 + pay;
export const egim = (f) => 90 - f.a * 180 / Math.PI; // dikeyden sapma, saga arti
// Isik uca ulasiyor mu? Dogru parcasi engellerden (dikdortgen) gecmemeli
export function gorur([x0, y0], [x1, y1], engeller) {
  return !engeller.some(([a, b, c, d]) => { let t0 = 0, t1 = 1; for (const [p, q, alt, ust] of [[x0, x1 - x0, a, c], [y0, y1 - y0, b, d]]) { if (Math.abs(q) < 1e-9) { if (p < alt || p > ust) return false; continue; } const u = (alt - p) / q, v = (ust - p) / q; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t0 <= t1; });
}
// Bir buyume parcasi. Doner: 'surer' | 'carpti' | 'vardi' | 'disari'
export function parca(f, uyaran, v, ara) {
  const kok = v.tur === 'kok', o = { dik: kok ? -Math.PI / 2 : Math.PI / 2 };
  for (let i = 0; i < v.parca; i++) { const uc = f.n.at(-1), p = uzat(f, kok || gorur(uc, uyaran, v.engeller) ? uyaran : null, o); ara?.(p); if (Math.hypot(p[0] - v.hedef[0], p[1] - v.hedef[1]) < v.hedef[2]) return 'vardi'; if (v.engeller.some((e) => icinde(p, e))) return 'carpti'; if (Math.abs(p[0]) > 4 || p[1] < 0.2 || p[1] > 5.6) return 'disari'; }
  return 'surer';
}
