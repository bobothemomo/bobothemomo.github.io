// 10. sinif: ideal davranan gaz. Oyunda ogrenciye hesap yaptirilmaz, yalnizca iliskiler olculur.
export const R = 0.0821; // L atm / (mol K)
export const basinc = (n, T, V) => n * R * T / V;
export const hacim = (n, T, P) => n * R * T / P;
export const hizOrani = (T, T0 = 300) => Math.sqrt(T / T0); // ortalama tanecik hizi mutlak sicakligin karekokuyle artar
