// 8. sinif: gunluk maddelerin yaklasik pH degerleri ve kirmizi lahana suyunun yaklasik renkleri
export const MADDE = [['Limon suyu', 2], ['Sirke', 3], ['Saf su', 7], ['Karbonatlı su', 8.5], ['Sabunlu su', 10]].map(([ad, ph]) => ({ ad, ph }));
export const renk = (ph) => (ph < 3 ? 0xe0355a : ph < 5 ? 0xd65a8c : ph < 7.5 ? 0x7a4fb0 : ph < 9 ? 0x3a6fc0 : ph < 11 ? 0x2f9a8a : 0xb8b83a);
export const renkAd = (ph) => (ph < 3 ? 'kırmızı' : ph < 5 ? 'pembe' : ph < 7.5 ? 'mor' : ph < 9 ? 'mavi' : 'mavi yeşil');
export const tur = (ph) => (ph < 6.9 ? 0 : ph > 7.1 ? 2 : 1); // asit, notr, baz
// Mermerden bir haftada eksilen kutle (g), model
export const asinma = (ph) => (ph >= 7 ? 0 : +(0.4 * (7 - ph) ** 1.6 / 2).toFixed(1));
// Yagmurun pH'i: onlemler azot ve kukurt oksit salimini azaltir. Kirlenmemis yagmur yaklasik 5,6
export const ONLEM = { filtre: ['Baca filtresi', 0.6, 4], ulasim: ['Toplu taşıma', 0.35, 2], ruzgar: ['Rüzgâr türbini', 0.35, 4], temizlik: ['Göl kıyısını süpürmek', 0, 1] };
export const yagmur = (sec) => +(4.3 + sec.reduce((t, k) => t + ONLEM[k][1], 0)).toFixed(2);
export const maliyet = (sec) => sec.reduce((t, k) => t + ONLEM[k][2], 0);
