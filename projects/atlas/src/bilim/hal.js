// 5. sinif: 1 kg saf su, deniz duzeyi. Isitici dakikada 104,5 kJ verir. Baslangic -20 C buz.
const GUC = 104.5, BUZ = 2.1, SU = 4.18, ERI = 334, BUH = 2257, T0 = -20;
export function durum(dk) {
  let q = dk * GUC; const a = -T0 * BUZ; if (q < a) return { C: T0 + q / BUZ, kati: 1, gaz: 0 }; q -= a; if (q < ERI) return { C: 0, kati: 1 - q / ERI, gaz: 0 }; q -= ERI; if (q < 100 * SU) return { C: q / SU, kati: 0, gaz: 0 }; q -= 100 * SU; return { C: 100, kati: 0, gaz: Math.min(1, q / BUH) };
}
export const ad = ({ C, kati, gaz }) => (kati === 1 ? 'Buz' : kati > 0 ? 'Buz ve su' : C >= 100 ? 'Kaynayan su' : 'Su');
