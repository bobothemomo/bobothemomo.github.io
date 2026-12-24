// 10. sinif: dik ucgende oranlar, 30-45-60
export const RAD = Math.PI / 180;
export const kenar = (aci, hip) => ({ karsi: hip * Math.sin(aci * RAD), komsu: hip * Math.cos(aci * RAD), hip });
export const boyDan = (aci, komsu) => komsu * Math.tan(aci * RAD);
export const teleferik = (aci, h) => ({ halat: h / Math.sin(aci * RAD), taban: h / Math.tan(aci * RAD) });
