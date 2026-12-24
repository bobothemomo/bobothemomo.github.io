// Kareli calisma tahtasi: matematik gorevlerinin ortak zemini. (x, y) kare koordinati, y yukari (sahnede -z).
import * as THREE from 'three';
export class Izgara {
  constructor(gorev, { nx, ny, k, zemin = 0x2b2440, cizgi = 0x8b7fd0, cerceve = 0xf2c14e, z = 3 }) {
    Object.assign(this, { g: gorev, nx, ny, k, x0: -nx * k / 2, z0: z }); this.o = new THREE.Group(); gorev.g.add(this.o); const cz = z - ny * k / 2, B = (...a) => new THREE.BoxGeometry(...a);
    gorev.sekil(B(nx * k + 0.6, 0.2, ny * k + 0.6), cerceve, 0, 0.1, cz, { ust: this.o }); gorev.sekil(B(nx * k + 0.12, 0.06, ny * k + 0.12), zemin, 0, 0.21, cz, { ust: this.o }); const p = [];
    for (let i = 0; i <= nx; i++) p.push(this.x0 + i * k, 0.25, z, this.x0 + i * k, 0.25, z - ny * k); for (let j = 0; j <= ny; j++) p.push(this.x0, 0.25, z - j * k, this.x0 + nx * k, 0.25, z - j * k); this.o.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: cizgi, transparent: true, opacity: 0.6 })));
  }
  n(x, y, h = 0.25) { return new THREE.Vector3(this.x0 + x * this.k, h, this.z0 - y * this.k); }
  olaydan(e) { const q = this.g.duzlemde(e, [0, 0.25, 0], [0, 1, 0]); return q ? [(q.x - this.x0) / this.k, (this.z0 - q.z) / this.k] : null; }
}
