// 9. sinif: 2. ve 3. periyot A grubu elementleri. r: kovalent yaricap (pm, Cordero 2008), ie: 1. iyonlasma enerjisi (kJ/mol), en: Pauling
export const EL = [
  ['Li', 2, 1, 128, 520, 0.98], ['Be', 2, 2, 96, 900, 1.57], ['B', 2, 3, 84, 801, 2.04], ['C', 2, 4, 76, 1086, 2.55], ['N', 2, 5, 71, 1402, 3.04], ['O', 2, 6, 66, 1314, 3.44], ['F', 2, 7, 57, 1681, 3.98], ['Ne', 2, 8, 58, 2081, null],
  ['Na', 3, 1, 166, 496, 0.93], ['Mg', 3, 2, 141, 738, 1.31], ['Al', 3, 3, 121, 578, 1.61], ['Si', 3, 4, 111, 786, 1.9], ['P', 3, 5, 107, 1012, 2.19], ['S', 3, 6, 105, 1000, 2.58], ['Cl', 3, 7, 102, 1251, 3.16], ['Ar', 3, 8, 106, 1521, null],
].map(([s, p, g, r, ie, en]) => ({ s, p, g, r, ie, en }));
export const K = { s: 'K', p: 4, g: 1, r: 203, ie: 419, en: 0.82 };
export const bul = (p, g) => EL.find((e) => e.p === p && e.g === g);
// Soldan saga artis egilimini bozan elementler (kendinden oncekinden kucuk)
export const bozan = (p) => EL.filter((e) => e.p === p && e.g > 1 && e.ie < bul(p, e.g - 1).ie).map((e) => e.s);
