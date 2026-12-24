// 6. sinif: ortak kat ve ortak bolen (terim olarak yalnizca "ortak kat / ortak bolen" kullanilir)
export const bolenler = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
export const ortakBolenler = (a, b) => bolenler(a).filter((d) => b % d === 0);
export function ilkOrtakKat(a, b) { let k = Math.max(a, b); const s = k; while (k % a || k % b) k += s; return k; }
export const fidanSayisi = (a, b, d) => 2 * (a + b) / d; // dikdortgen yolun cevresi, koseler dahil
