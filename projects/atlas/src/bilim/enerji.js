// Ray uzerinde mekanik enerji. Yukseklik profili kosinus gecislerle duzgunlestirilir.
export const G = 10;
export const profil = (h, tepe) => [[0, h], [2, h], [9, 0], [12, 0], [18, tepe], [19, tepe], [25, 0], [29, 0]];
export function yuk(p, x) { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, y0] = p[i - 1], [b, y1] = p[i], t = (x - a) / (b - a); return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * Math.max(0, t))) / 2; } return p.at(-1)[1]; }
export const EGIM = (p, x) => (yuk(p, x + 0.01) - yuk(p, x - 0.01)) / 0.02;
// d: {x, yon, E, isi} ; puruz: {x0, x1, f} (f: surtunme kuvveti, N)
export const BAS = 1.9; // araba egimin hemen basinda bekler
export function baslat(p, m) { return { x: BAS, yon: 1, E: m * G * yuk(p, BAS) + 0.02 * m, isi: 0, v: 0.2, bitti: null }; }
export function ilerle(d, p, m, dt, puruz) {
  if (d.bitti) return d; const N = 8;
  for (let i = 0; i < N; i++) {
    const Ek = d.E - m * G * yuk(p, d.x); if (Ek <= 0.0005 * m && d.x > 2.05) { if (d.yon > 0 && EGIM(p, d.x) > 0.001) { d.yon = -1; d.dondu = true; } else if (Ek <= 0) { d.v = 0; } }
    d.v = Math.sqrt(Math.max(0.02, 2 * Math.max(0, Ek) / m)); const e = Math.hypot(1, EGIM(p, d.x)), dx = d.v * dt / N / e; if (puruz && d.x >= puruz.x0 && d.x <= puruz.x1) { const w = puruz.f * dx * e; d.E -= w; d.isi += w; if (d.E - m * G * yuk(p, d.x) <= 0) { d.bitti = 'durdu'; d.v = 0; return d; } }
    d.x += d.yon * dx; if (d.x >= 28.6) { d.bitti = 'gecti'; return d; } if (d.yon < 0 && d.x <= 10.5) { d.bitti = 'dondu'; return d; }
  }
  return d;
}
export const hizdan = (v) => v * v / (2 * G); // bu hiz icin gereken yukseklik
