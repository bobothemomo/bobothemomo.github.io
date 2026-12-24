// Tek karakter caprazlamasi. Buyuk harf baskin, kucuk harf cekinik.
export const sirala = (a, b) => (a <= b ? a + b : b + a); // 'uU' -> 'Uu'
export const punnett = (p1, p2) => [...p1].map((a) => [...p2].map((b) => sirala(a, b)));
export const cekinikMi = (g) => g[0] === g[0].toLowerCase();
export function oran(p1, p2) { const k = punnett(p1, p2).flat(), s = {}; for (const g of k) s[g] = (s[g] || 0) + 1; return { genotip: s, cekinik: k.filter(cekinikMi).length / 4 }; }
export const melezMi = (g) => g[0] !== g[1];
// Her yavru icin ebeveynlerden birer gen rastgele gelir
export const yavru = (p1, p2, r = Math.random) => sirala(p1[r() < 0.5 ? 0 : 1], p2[r() < 0.5 ? 0 : 1]);
