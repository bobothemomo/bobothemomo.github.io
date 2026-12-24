// 7. sinif: kucuk ve buyuk kan dolasimi. Kalbin odaciklari ve ozel damar adlari kullanilmaz.
export const YOL = ['vucut', 'kalp', 'akciger', 'kalp', 'vucut'];
export const ETKINLIK = [{ ad: 'Dinlenme', ihtiyac: 70 }, { ad: 'Yürüyüş', ihtiyac: 100 }, { ad: 'Koşu', ihtiyac: 150 }];
// Modelde kaslara ulasan oksijen dakikadaki kalp atisiyla orantili (gercekte her atista pompalanan kan da degisir)
export const denge = (atis, ihtiyac) => (atis < ihtiyac - 8 ? 'az' : atis > ihtiyac + 12 ? 'cok' : 'tam');
