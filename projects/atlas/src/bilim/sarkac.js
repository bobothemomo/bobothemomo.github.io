// 7. sinif: sarkac. Yukseklikler "cizgi" ile okunur, ogrenciye formul ya da sayi verilmez.
export const L = 4.4, CIZGI = 0.42, G = 9.8;
export const acisi = (k) => Math.acos(1 - k * CIZGI / L);
export const kur = (k, { civi = 0, surtunme = 0 } = {}) => ({ a: -acisi(k), w: 0, civi, c: surtunme, k0: k, yon: 1, isi: 0, bitti: false, tepe: null });
const boy = (d) => (d.civi && d.a > 0 ? L - d.civi : L);
export const yukseklik = (d) => boy(d) * (1 - Math.cos(d.a)) / CIZGI; // cizgi cinsinden
export const kinetik = (d) => 0.5 * (boy(d) * d.w) ** 2 / G / CIZGI; // cizgi cinsinden (E / mg)
// Yari-kapali Euler, kucuk adim; sola donuste civi birakilir. tepe: karsi yanda ulasilan en buyuk yukseklik
export function ilerle(d, dt) {
  const n = Math.ceil(dt / 0.001), h = dt / n; for (let i = 0; i < n; i++) { const l = boy(d), a0 = d.a, w0 = d.w; d.w += (-G / l * Math.sin(d.a) - d.c * d.w) * h; d.a += d.w * h; if (d.civi && a0 <= 0 && d.a > 0) d.w *= L / (L - d.civi); else if (d.civi && a0 > 0 && d.a <= 0) d.w *= (L - d.civi) / L; if (w0 > 0 && d.w <= 0 && d.a > 0 && d.tepe === null) { d.tepe = yukseklik(d); d.bitti = true; } } d.isi = Math.max(0, d.k0 - yukseklik(d) - kinetik(d)); return d;
}
export const ulasilan = (k, o) => { const d = kur(k, o); for (let i = 0; i < 20000 && !d.bitti; i++) ilerle(d, 0.002); return d.tepe; };
