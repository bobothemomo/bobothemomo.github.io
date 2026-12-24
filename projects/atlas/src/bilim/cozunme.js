// Cozunme hizi modeli (Noyes-Whitney bicimi): dm/dt = -K * m^(2/3) * (1 - c*(1-m)), m: cozunmemis pay.
// K carpanlari oyun icin secildi; gercek deney olcumu degildir. Yonleri (hangisi hizlandirir) bilimsel olarak dogrudur.
export const ETKEN = { isi: [1, 1.6, 2.4], tane: [1, 2.2], karistir: [1, 2.2] };
const K0 = 3 / 40, C = 0.12;
export const K = (d) => K0 * ETKEN.isi[d.isi] * ETKEN.tane[d.tane] * ETKEN.karistir[d.karistir];
export function adim(m, d, dt) { if (m <= 0) return 0; const y = m - K(d) * Math.cbrt(m) ** 2 * (1 - C * (1 - m)) * dt; return y < 1e-4 ? 0 : y; }
export function sure(d) { let m = 1, t = 0; const dt = 0.02; while (m > 0 && t < 400) { m = adim(m, d, dt); t += dt; } return t; }
// Kontrollu deney denetimi: iki kapta farkli olan etkenler
export const farklar = (a, b) => ['isi', 'tane', 'karistir'].filter((k) => a[k] !== b[k]);
