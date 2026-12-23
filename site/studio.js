// Shared 3D studio: lighting environment, metal materials and turned-part geometry.
import * as THREE from 'three';

export function makeEnvironment(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x2b3646, side: THREE.BackSide })));
  const panel = (x, y, z, w, h, colour, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(0, 17, 4, 22, 9, 0xffffff, 9);      // overhead softbox
  panel(17, 5, 9, 5, 20, 0xeaf2ff, 7);      // key strip
  panel(-16, 3, 10, 3, 22, 0xffffff, 5);    // fill strip
  panel(-12, -4, -14, 16, 6, 0x007bff, 7);  // blue rim
  panel(13, -9, 6, 14, 3, 0x007bff, 3.5);   // blue kick from below
  panel(3, 2, 19, 2, 14, 0xffffff, 2.5);
  panel(19, 0, -7, 12, 16, 0x8fa6c4, 2);   // broad soft fill so inlet-facing discs never go black
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.015).texture; g.dispose();
  return t;
}

function brushed() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#999'; x.fillRect(0, 0, 256, 512);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const v = 90 + rnd() * 130 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`;
    x.fillRect(rnd() * 256 - 60, rnd() * 512, 60 + rnd() * 260, .5 + rnd() * 1.6);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.anisotropy = 8;
  return t;
}

export function makeMaterials() {
  const map = brushed();
  const metal = (color, roughness, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, roughnessMap: map, bumpMap: map, bumpScale: .25, ...extra });
  return {
    steel: metal(0xbfc7d0, .46),
    dark: metal(0x4a5563, .55),
    graphite: metal(0x2a333f, .62),
    polished: new THREE.MeshPhysicalMaterial({ color: 0xe6ebf0, metalness: 1, roughness: .1 }),
    blade: new THREE.MeshPhysicalMaterial({ color: 0xccd3db, metalness: 1, roughness: .27, side: THREE.DoubleSide }),
    blue: new THREE.MeshPhysicalMaterial({ color: 0x0070f0, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .15 }),
  };
}

// Revolve a closed [radius, height] profile about Y with crisp machined edges.
export function revolve(profile, { from = 0, sweep = Math.PI * 2, seg = 112 } = {}) {
  let area = 0; const n = profile.length;
  profile.forEach((a, i) => { const b = profile[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; });
  const p = area < 0 ? [...profile].reverse() : profile;
  const pos = [], nor = [], uv = [], idx = []; let run = 0;
  // Blend normals across shallow joints so curves stay smooth while real corners stay sharp
  const face = p.map((a, k) => { const b = p[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / L, (a[0] - b[0]) / L]; });
  const blend = (k, j) => { const f = face[k], g = face[(j + n) % n]; if (f[0] * g[0] + f[1] * g[1] < .93) return f; const x = f[0] + g[0], y = f[1] + g[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  for (let k = 0; k < n; k++) {
    const a = p[k], b = p[(k + 1) % n], dr = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dr, dy);
    if (L < 1e-6 || (a[0] < 1e-6 && b[0] < 1e-6)) continue;
    const base = pos.length / 3, na = blend(k, k - 1), nb = blend(k, k + 1);
    for (let i = 0; i <= seg; i++) {
      const t = from + sweep * i / seg, c = Math.cos(t), s = Math.sin(t);
      for (const [q, v, m] of [[a, run, na], [b, run + L, nb]]) {
        pos.push(q[0] * c, q[1], q[0] * s); nor.push(m[0] * c, m[1], m[0] * s); uv.push(t / 6.2832, v * .6);
      }
      if (i < seg) { const o = base + i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
    run += L;
  }
  if (sweep < 6.28) for (const end of [0, 1]) {
    const t = from + sweep * end, c = Math.cos(t), s = Math.sin(t), sg = end ? 1 : -1, base = pos.length / 3;
    p.forEach(q => { pos.push(q[0] * c, q[1], q[0] * s); nor.push(-s * sg, 0, c * sg); uv.push(q[0], q[1]); });
    THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(...q)), []).forEach(f => end ? idx.push(base + f[0], base + f[1], base + f[2]) : idx.push(base + f[0], base + f[2], base + f[1]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.userData = { profile: p, from, sweep }; return g;
}

// Rectangle profile with a small chamfer on every corner.
export const ring = (r0, r1, y0, y1, c = .025) => [[r0 + c, y0], [r1 - c, y0], [r1, y0 + c], [r1, y1 - c], [r1 - c, y1], [r0 + c, y1], [r0, y1 - c], [r0, y0 + c]];
