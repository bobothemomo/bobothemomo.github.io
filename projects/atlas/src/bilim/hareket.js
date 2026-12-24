// Yalniz yer cekimi ivmesi: yatayda sabit hiz, duseyde sabit ivme. Hava direnci yok.
export const G = 10;
export const konum = (vx, vy, h, t) => [vx * t, h + vy * t - G * t * t / 2];
export const ucus = (vy, h) => (vy + Math.sqrt(vy * vy + 2 * G * h)) / G; // y = 0'a varis suresi
export const menzil = (vx, vy, h) => vx * ucus(vy, h);
export const yukseklik = (vx, vy, h, x) => { const t = x / vx; return h + vy * t - G * t * t / 2; };
