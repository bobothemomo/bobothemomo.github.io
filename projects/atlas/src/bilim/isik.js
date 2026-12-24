// Duzlem aynada yansima (x-z duzlemi, aci radyan). Ayna: {x, z, a: normalin acisi, y: yari boy}
export const RAD = Math.PI / 180;
export function izle(kaynak, aci, { aynalar = [], engeller = [], hedefler = [], sinir = { x0: -6, x1: 6, z0: -5, z1: 4 } }, enCok = 8) {
  let x = kaynak[0], z = kaynak[1], dx = Math.cos(aci), dz = Math.sin(aci); const noktalar = [[x, z]], vurus = []; let hedef = null;
  for (let k = 0; k <= enCok; k++) {
    let s = 1e9, tur = 'sinir', ne = null;
    for (const [n, p] of [[dx, sinir.x0 - x], [dx, sinir.x1 - x], [dz, sinir.z0 - z], [dz, sinir.z1 - z]]) if (Math.abs(n) > 1e-9 && p / n > 1e-6 && p / n < s) s = p / n;
    for (const m of aynalar) { const nx = Math.cos(m.a), nz = Math.sin(m.a), c = dx * nx + dz * nz; if (Math.abs(c) < 1e-9) continue; const t = ((m.x - x) * nx + (m.z - z) * nz) / c; if (t < 1e-4 || t >= s) continue; const u = (x + dx * t - m.x) * -nz + (z + dz * t - m.z) * nx; if (Math.abs(u) <= m.y) { s = t; tur = c < 0 ? 'ayna' : 'sirt'; ne = m; } }
    for (const [l, ad] of [[engeller, 'engel'], [hedefler, 'hedef']]) for (const e of l) { const ex = e.x - x, ez = e.z - z, b = ex * dx + ez * dz, d = ex * ex + ez * ez - b * b; if (b < 0 || d > e.r * e.r) continue; const t = b - Math.sqrt(e.r * e.r - d); if (t > 1e-4 && t < s) { s = t; tur = ad; ne = e; } }
    x += dx * s; z += dz * s; noktalar.push([x, z]); if (tur === 'hedef') { hedef = ne; break; } if (tur !== 'ayna') break;
    const nx = Math.cos(ne.a), nz = Math.sin(ne.a), c = dx * nx + dz * nz, gelme = Math.acos(Math.min(1, -c)) / RAD; dx -= 2 * c * nx; dz -= 2 * c * nz; const yansima = Math.acos(Math.min(1, dx * nx + dz * nz)) / RAD; vurus.push({ ayna: ne, gelme, yansima }); if (k === enCok) break;
  }
  return { noktalar, vurus, hedef };
}
// Isini a'dan c'ye b uzerinden goturen aynanin normal acisi (aciortay)
export function aciortay(a, b, c) { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(...u), m = Math.hypot(...v); return Math.atan2(u[1] / l + v[1] / m, u[0] / l + v[0] / m); }
