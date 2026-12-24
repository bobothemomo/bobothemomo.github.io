// 10. sinif: karasal besin agi. PAY: modelde bir basamaktan otekine aktarilan pay (gercekte ture ve ortama gore degisir)
export const CANLI = { cimen: 'Çimen', cekirge: 'Çekirge', tavsan: 'Tavşan', kertenkele: 'Kertenkele', yilan: 'Yılan', sahin: 'Şahin' };
export const YENIR = [['cimen', 'cekirge'], ['cimen', 'tavsan'], ['cekirge', 'kertenkele'], ['kertenkele', 'yilan'], ['tavsan', 'yilan'], ['tavsan', 'sahin'], ['yilan', 'sahin'], ['kertenkele', 'sahin']]; // enerji: ilk -> ikinci
export const PAY = 0.1;
export const yer = (a, b) => YENIR.some(([p, q]) => p === a && q === b);
export const zincirMi = (l) => l[0] === 'cimen' && l.slice(1).every((x, i) => yer(l[i], x));
export const ulasan = (baslangic, basamak) => baslangic * PAY ** basamak;
export const birikim = (basamak) => 10 ** basamak; // gorece madde derisimi: vucuttan atilamayan madde
