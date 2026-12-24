import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

// Ag bir an tekleyince oyun acilmadan kalmasin: birkac kez yeniden dener
export async function dene(f, n = 4) { for (let i = 0; ; i++) { try { return await f(); } catch (e) { if (i >= n - 1) throw e; await new Promise((r) => setTimeout(r, 250 * 2 ** i)); } } }

export const KARAKTERLER = ['sergio', 'havuc', 'brokoli', 'limon', 'patlican'];

// Karakterlere kenar isigi: dusuk poligonlu govde arka plandan ayrilsin
function kenarIsigi(m) {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float kn=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6); outgoingLight+=vec3(1.,.93,.78)*kn*.32;\n#include <opaque_fragment>'); };
  return m;
}

export class Varlik {
  async yukle(ilerleme) {
    const L = new GLTFLoader(), hepsi = ['cevre', 'piksel', ...KARAKTERLER]; let n = 0; this.g = {};
    await Promise.all(hepsi.map(async (k) => { this.g[k] = await dene(() => L.loadAsync(`varlik/model/${k}.glb`)); ilerleme?.(++n / hepsi.length); }));
    this.boya = new THREE.MeshLambertMaterial({ vertexColors: true }); this.insan = kenarIsigi(new THREE.MeshLambertMaterial({ vertexColors: true }));
    this.cam = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    this.parcalar = {}; this.g.cevre.scene.traverse((o) => { if (o.isMesh) this.parcalar[o.name] = o.geometry; });
    this.klipler = this.g.sergio.animations;
  }
  geo(ad) { const g = this.parcalar[ad]; if (!g) throw new Error('Model yok: ' + ad); return g; }
  mesh(ad, { golge = true, malzeme } = {}) { const m = new THREE.Mesh(this.geo(ad), malzeme || (ad.endsWith('_cam') || ad === 'beher' ? this.cam : this.boya)); m.castShadow = golge && !m.material.transparent; m.receiveShadow = true; return m; }
  karakter(ad) {
    const kok = ad === 'piksel' ? this.g.piksel.scene.clone() : clone(this.g[ad].scene);
    kok.traverse((o) => { if (o.isMesh) { o.material = this.insan; o.castShadow = true; o.frustumCulled = false; } });
    return new Karakter(ad, kok, ad === 'piksel' ? null : this.klipler);
  }
}

const TEK = new Set(['sasir', 'toparla', 'zipla']);
export class Karakter {
  constructor(ad, kok, klipler) {
    this.ad = ad; this.kok = new THREE.Group(); this.ic = kok; this.kok.add(kok); this.t = Math.random() * 5; this.simdi = null; this.gecici = 0;
    if (klipler) { this.mixer = new THREE.AnimationMixer(kok); this.eylem = Object.fromEntries(klipler.map((k) => [k.name, this.mixer.clipAction(k)])); this.oyna('dur', 0); this.mixer.update(Math.random() * 2); } else kok.position.y = 1.15;
  }
  oyna(ad, gecis = 0.18, hiz = 1) {
    if (!this.mixer) return; const a = this.eylem[ad]; if (!a) return; a.timeScale = hiz; if (this.simdi === a) return;
    a.reset(); a.setLoop(TEK.has(ad) ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = true; a.fadeIn(gecis).play(); this.simdi?.fadeOut(gecis); this.simdi = a; this.adi = ad;
  }
  // Kisa tepki: sure bitince asil animasyona donulur
  tepki(ad, sure = 1.4) { this.oyna(ad, 0.12); this.gecici = sure; }
  guncelle(dt) { this.t += dt; if (this.gecici > 0) this.gecici -= dt; if (this.mixer) this.mixer.update(dt); else { this.ic.position.y = 1.15 + Math.sin(this.t * 2) * 0.09; this.ic.rotation.z = Math.sin(this.t * 1.3) * 0.05; } }
  don(x, z, dt) { const h = Math.atan2(x - this.kok.position.x, z - this.kok.position.z); let k = h - this.kok.rotation.y; k = Math.atan2(Math.sin(k), Math.cos(k)); this.kok.rotation.y += k * Math.min(1, dt * 6); }
}
