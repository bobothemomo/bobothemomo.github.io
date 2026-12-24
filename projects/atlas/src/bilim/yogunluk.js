// 6. sinif: yogunluk = kutle / hacim (g/cm3)
export const MADDE = { 'Alüminyum': 2.7, 'Demir': 7.9, 'Bakır': 8.9, 'Altın': 19.3 };
export const CISIM = { kucuk: { m: 27, V: 10, renk: 0xb9c4cc }, buyuk: { m: 54, V: 20, renk: 0xb9c4cc }, tac: { m: 178, V: 20, renk: 0xe0a13a } };
export const yogunluk = (m, V) => m / V;
export const SIVI = { yag: 0.92, su: 1, bal: 1.4 };
export const konum = (d) => (d < SIVI.yag ? 'ust' : d < SIVI.su ? 'yag-su' : d === SIVI.su ? 'su' : d < SIVI.bal ? 'su-bal' : 'dip');
