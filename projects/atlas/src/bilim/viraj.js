// Yatay virajda merkezcil kuvveti yanal surtunme saglar: mu*m*g >= m*v^2/r. Hava direnci ve devrilme modele katilmaz.
export const G = 10; // m/s^2, ders kitaplarindaki yuvarlama
export const sinirHiz = (mu, r) => Math.sqrt(mu * G * r);
export const tutunur = (v, r, mu) => v * v / r <= mu * G + 1e-9;
// Tutunamayan arac ancak v^2/(mu g) yaricapli yay cizebilir: viraj disina acilir.
export const izYaricap = (v, r, mu) => (tutunur(v, r, mu) ? r : v * v / (mu * G));
// Giris duzlugu (L1) + 90 derecelik viraj + cikis. s: alinan yol (m) -> {x, y, a} ; x ileri, y sola
export function konum(s, L1, r, R = r) {
  if (s < L1) return { x: s, y: 0, a: 0 }; const t = (s - L1) / R; if (t <= Math.PI / 2) return { x: L1 + R * Math.sin(t), y: R * (1 - Math.cos(t)), a: t };
  return { x: L1 + R, y: R + (s - L1 - R * Math.PI / 2), a: Math.PI / 2 };
}
// Aracin yol ortasindan uzakligi (m)
export function sapma(p, L1, r) { if (p.x <= L1) return Math.abs(p.y); if (p.y >= r) return Math.abs(p.x - (L1 + r)); return Math.abs(Math.hypot(p.x - L1, p.y - r) - r); }
