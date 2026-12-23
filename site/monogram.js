// The DE monogram as five machined parts. 92 x 100 unit grid, stroke 20, joint gap 4.
import * as THREE from 'three';

const P = (...a) => new THREE.Shape(a.map(p => new THREE.Vector2(p[0], -p[1])));
export function buildMonogram(M) {
  const bow = new THREE.Shape(); bow.moveTo(42, 0); bow.absarc(42, -50, 50, Math.PI / 2, -Math.PI / 2, true); bow.lineTo(42, -80); bow.absarc(42, -50, 30, -Math.PI / 2, Math.PI / 2, false); bow.closePath();
  const defs = [
    ['spine', P([0, 0], [20, 0], [20, 100], [14, 100], [0, 86]), M.steel, [-90, 10, 60], [0, 2.4, .5]],
    ['top', P([20, 0], [38, 0], [38, 20], [20, 20]), M.steel, [-10, 90, 90], [2.2, 0, 1.2]],
    ['foot', P([20, 80], [38, 80], [38, 100], [20, 100]), M.steel, [0, -90, 70], [-2.4, .6, 0]],
    ['bow', bow, M.steel, [110, 20, 30], [.6, -2.6, .4]],
    ['pin', P([20, 40], [62, 40], [62, 60], [20, 60]), M.blue, [34, 6, 150], [1.6, .9, 0]],
  ];
  const g = new THREE.Group(), parts = {};
  for (const [id, shape, mat, from, rot] of defs) {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 18, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1.2, bevelOffset: -1.2, bevelSegments: 3, curveSegments: 64 });
    geo.translate(-46, 50, -9); geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new THREE.Vector3()); geo.translate(-c.x, -c.y, -c.z);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 90, uv.getY(i) / 60);
    const m = new THREE.Mesh(geo, mat.clone()); m.material.clippingPlanes = null; m.castShadow = m.receiveShadow = true;
    m.userData = { home: c, from: new THREE.Vector3(...from).add(c), rot }; m.position.copy(c); g.add(m); parts[id] = m;
  }
  // Setting-out lines
  const L = [], seg = (a, b, c, d) => L.push(a - 46, 50 - b, 12, c - 46, 50 - d, 12);
  for (const x of [0, 20, 38, 42]) seg(x, -14, x, 114);
  for (const y of [0, 20, 40, 60, 80, 100]) seg(-14, y, 106, y);
  for (const r of [50, 30]) for (let i = 0; i < 96; i++) { const a = i / 96 * 6.2832, b = (i + 1) / 96 * 6.2832; seg(42 + r * Math.cos(a), 50 + r * Math.sin(a), 42 + r * Math.cos(b), 50 + r * Math.sin(b)); }
  seg(0, -22, 92, -22); seg(0, -26, 0, -18); seg(92, -26, 92, -18); seg(116, 0, 116, 100); seg(112, 0, 120, 0); seg(112, 100, 120, 100);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x5fb0ff, transparent: true })); g.add(lines);
  const text = (s, x, y) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const k = c.getContext('2d'); k.font = '500 44px "Space Grotesk",sans-serif'; k.fillStyle = '#9fd0ff'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(s, 64, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(x - 46, 50 - y, 12); g.add(m); return m; };
  const dims = [text('92', 46, -28), text('100', 126, 50), text('R50', 96, 6)];
  return { group: g, parts, lines, dims, count: L.length / 3 };
}
