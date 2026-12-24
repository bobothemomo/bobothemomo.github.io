// 11. sinif: donme dolap. h(t) = s - k cos(2 pi t / T): t = 0'da en altta
export const yuk = (t, { s, k, T }) => s - k * Math.cos(2 * Math.PI * t / T);
// Bir turda h yuksekligine ulasilan anlar
export function anlar(h, { s, k, T }) { const c = (s - h) / k; if (Math.abs(c) > 1) return []; const a = Math.acos(c) / (2 * Math.PI) * T; return [+a.toFixed(4), +(T - a).toFixed(4)]; }
