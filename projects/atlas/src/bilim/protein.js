// 12. sinif: genetik sifre. Kalip DNA 3'-5' okunur, mRNA 5'-3' yazilir. Yalnizca oyunda gecen kodonlar.
const ES = { A: 'U', T: 'A', G: 'C', C: 'G' }, RNA = { A: 'U', U: 'A', G: 'C', C: 'G' };
export const yazilim = (kalip) => [...kalip].map((b) => ES[b]).join('');
export const antikodon = (kodon) => [...kodon].map((b) => RNA[b]).join('');
export const SIFRE = { AUG: 'Met', CCU: 'Pro', CCC: 'Pro', CAU: 'His', AAG: 'Lys', UAG: 'Dur', UAA: 'Dur', UUU: 'Phe', GGU: 'Gly', GCU: 'Ala', UCU: 'Ser' };
export const uclu = (s) => s.match(/.{1,3}/g) || [];
export function cevir(mrna) { const l = []; for (const k of uclu(mrna)) { const a = SIFRE[k]; if (!a || a === 'Dur') break; l.push(a); } return l; }
