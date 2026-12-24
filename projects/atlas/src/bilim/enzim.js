// 9. sinif: insan tukuruk amilazi icin yalin model. En iyi: yaklasik 37 C ve pH 7. Etkinlik 0..100.
export const isiEtki = (C) => (C <= 37 ? Math.exp(-(((37 - C) / 17) ** 2)) : Math.exp(-(((C - 37) / 13) ** 2)));
export const phEtki = (p) => Math.exp(-(((p - 7) / 1.35) ** 2));
export const etkinlik = (C, p) => Math.round(100 * isiEtki(C) * phEtki(p));
export const bozuk = (C) => C >= 60; // bu sicaklikta bekleyen enzim yapisini kaybeder, soguyunca geri donmez
// dk dakikada parcalanan nisasta yuzdesi
export const parcalanan = (C, p, dk) => Math.round(100 * (1 - Math.exp(-etkinlik(C, p) / 100 * dk * 0.3)));
export const maliyet = (C, dk) => Math.abs(C - 20) * 0.2 + dk * 0.5;
