// 6. sinif: fasulye tohumunun cimlenmesi. Su 0-10 (saksidaki nem), sicaklik derece. Isik fasulyenin cimlenmesini etkilemez.
const yamuk = (x, a, b, c, d) => (x <= a || x >= d ? 0 : x < b ? (x - a) / (b - a) : x > c ? (d - x) / (d - c) : 1);
export const isiEtki = (T) => yamuk(T, 7, 20, 30, 41);
export const suEtki = (s) => yamuk(s, 0, 4, 6, 10); // cok suda tohum havasiz kalir
export const cimlenen = ({ su, isi }, n = 10) => Math.round(n * 0.92 * isiEtki(isi) * suEtki(su));
export const gun = ({ isi }) => 3 / Math.max(0.35, isiEtki(isi)); // cimlenmenin basladigi yaklasik gun
export const enerji = ({ isi, isik }) => Math.abs(isi - 15) * 0.5 + (isik ? 7 : 0); // disarisi 15 derece
