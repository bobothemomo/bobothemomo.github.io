// Kareli duzlemde vektorler: [sag, yukari]
export const topla = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
export const esit = (a, b) => a[0] === b[0] && a[1] === b[1];
// a noktasindan b'ye giden dogru parcasi hucreden (merkezi c, yari kenari .45) geciyor mu?
export function hucredenGecer(a, b, c, y = 0.45) { for (let i = 0; i <= 60; i++) { const t = i / 60; if (Math.abs(a[0] + (b[0] - a[0]) * t - c[0]) <= y && Math.abs(a[1] + (b[1] - a[1]) * t - c[1]) <= y) return true; } return false; }
// Uc uca eklenen vektorlerin izledigi yol
export const yol = (bas, ...v) => v.reduce((p, q) => [...p, topla(p.at(-1), q)], [bas]);
