// Matematik gorevlerinin modelleri
export const cevre = (a, b) => 2 * (a + b);
export const hipotenus = (a, b) => Math.hypot(a, b);
export const benzerBoy = (cubuk, cubukGolge, golge) => cubuk * golge / cubukGolge; // ayni anda olculen golgeler
// Kenari L olan karton, koseden x kesilip katlaninca: V(x) = x (L - 2x)^2
export const kutuHacim = (L, x) => x * (L - 2 * x) ** 2;
export const kutuTurev = (L, x) => (L - 2 * x) * (L - 6 * x);
export const enIyiKesim = (L) => L / 6;
// Yansima: eksen {tur: 'dikey'|'yatay'|'egik', c}; kare merkezleri tam sayi + 0,5
export function yansit([x, y], { tur, c }) { return tur === 'dikey' ? [2 * c - x - 1, y] : tur === 'yatay' ? [x, 2 * c - y - 1] : [y + c, x - c]; }
