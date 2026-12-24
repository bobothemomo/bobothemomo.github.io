// 12. sinif: galvanik hucre, standart kosullar (25 C, 1 M). Standart indirgenme potansiyelleri (V)
export const E0 = { Zn: -0.76, Fe: -0.44, Cu: 0.34, Ag: 0.8 };
export const AD = { Zn: 'Çinko', Fe: 'Demir', Cu: 'Bakır', Ag: 'Gümüş' };
export const UCRET = { Zn: 1, Fe: 1, Cu: 2, Ag: 6 };
// Potansiyeli kucuk olan anottur (yukseltgenir)
export function hucre(a, b) { if (a === b) return { anot: null, katot: null, E: 0 }; const [an, ka] = E0[a] < E0[b] ? [a, b] : [b, a]; return { anot: an, katot: ka, E: +(E0[ka] - E0[an]).toFixed(2) }; }
export const seri = (a, b, n) => +(hucre(a, b).E * n).toFixed(2);
export const maliyet = (a, b, n) => (UCRET[a] + UCRET[b]) * n;
