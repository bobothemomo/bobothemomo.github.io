// 8. sinif: kati basinci. Kumdaki batma derinligi modelde basincla orantili (cm). Ogrenciye bagintisi gosterilmez.
export const YUZ = { genis: [2.0, 1.2, 0.7], yan: [2.0, 0.7, 1.2], dik: [1.2, 0.7, 2.0] }; // en, derinlik, yukseklik
export const alan = (y) => YUZ[y][0] * YUZ[y][1];
export const batma = (agirlik, y) => 1.4 * agirlik / alan(y); // agirlik: 1 = 10 N
export const aracBatma = (yuk, palet) => 2 * (2 + yuk) / palet; // cm; 2 cm'yi asinca saplanir
export const SINIR = 2;
