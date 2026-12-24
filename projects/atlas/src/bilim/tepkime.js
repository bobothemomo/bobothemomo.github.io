// 11. sinif: A + B -> urun. Carpisma kuramina uygun yalin model; hiz denklemi ogrenciye gosterilmez.
const R = 8.314, EA = 40000, K0 = 0.006;
export const sabit = (C, kat) => K0 * Math.exp(-EA / R * (1 / (C + 273) - 1 / 293)) * (kat ? 4 : 1);
// n: bir kaptaki her tepken turunden tanecik sayisi, t: model saniyesi
export const urun = (t, { n, isi, kat }) => n - n / (1 + sabit(isi, kat) * n * t);
export const sureye = (hedef, q) => (hedef >= q.n ? Infinity : (1 / (q.n - hedef) - 1 / q.n) / sabit(q.isi, q.kat));
export const maliyet = ({ n, isi, kat }) => (n / 10) * 2 + (isi - 20) * 0.15 + (kat ? 3 : 0);
