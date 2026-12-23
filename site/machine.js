// Illustrative demonstration model: a two-stage axial fan unit, built in code.
// Axis runs along world X, inlet towards +X. Replace with a GLB when real models exist.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { revolve, ring } from './studio.js';

const TAU = Math.PI * 2;

function blades(count, rHub, rTip, chord, b0, b1, dir = 1) {
  const S = 9, P = 16, one = [];
  for (let k = 0; k <= S; k++) {
    const f = k / S, r = rHub + (rTip - rHub) * f, b = (b0 + (b1 - b0) * f) * dir, ch = chord * (1 - .18 * f + .12 * Math.sin(f * 3.14)), th = .075 * (1 - .6 * f) * ch * 2;
    for (let i = 0; i < P; i++) {
      const a = i / P * TAU, c = Math.cos(a) * ch / 2, u = Math.cos(a);
      const t = Math.sin(a) * th * (.55 + .45 * u) + .14 * ch * (1 - u * u) * dir;
      const tan = c * Math.sin(b) + t * Math.cos(b) + .1 * f * f * dir, y = c * Math.cos(b) - t * Math.sin(b);
      one.push([r, y, tan]);
    }
  }
  const list = [];
  for (let n = 0; n < count; n++) {
    const q = n / count * TAU, c = Math.cos(q), s = Math.sin(q), pos = [], idx = [];
    one.forEach(([r, y, t]) => { const w = t / r, R = r; const A = q + w; pos.push(R * Math.cos(A), y, R * Math.sin(A)); });
    for (let k = 0; k < S; k++) for (let i = 0; i < P; i++) { const a = k * P + i, b = k * P + (i + 1) % P; idx.push(a, b, a + P, b, b + P, a + P); }
    for (let i = 1; i < P - 1; i++) idx.push(S * P, S * P + i, S * P + i + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); list.push(g);
  }
  return mergeGeometries(list);
}
function around(geo, count, radius, y, phase = 0) {
  return mergeGeometries(Array.from({ length: count }, (_, i) => { const a = phase + i / count * TAU; const g = geo.clone(); g.rotateY(-a); g.translate(radius * Math.cos(a), y, radius * Math.sin(a)); return g; }));
}

export function buildMachine(M) {
  const root = new THREE.Group(), axis = new THREE.Group(); axis.rotation.z = -Math.PI / 2; root.add(axis);
  const metalPlane = new THREE.Plane(), drawPlane = new THREE.Plane();
  const line = new THREE.LineBasicMaterial({ color: 0x5fb0ff, clippingPlanes: [drawPlane], transparent: true });
  const mask = new THREE.MeshBasicMaterial({ colorWrite: false, clippingPlanes: [drawPlane], polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2, side: THREE.DoubleSide });
  Object.values(M).forEach(m => { m.clippingPlanes = [metalPlane]; });
  const parts = {}, metals = [], lines = [], masks = [], outlines = [];

  const part = (id, offset, anchor, spin, meshes) => {
    const g = new THREE.Group();
    for (const [geo, mat, angle = 28] of meshes) {
      const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); metals.push(m);
      const k = new THREE.Mesh(geo, mask); k.renderOrder = 1; g.add(k); masks.push(k);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, angle), line); e.renderOrder = 2; g.add(e); lines.push(e);
      // Section outline, so turned parts read as a proper side view
      const u = geo.userData; if (u.profile && !u.hide) for (const a of [Math.PI, TAU]) { if (u.sweep < 6.28 && (a < u.from || a > u.from + u.sweep)) continue;
        const o = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(u.profile.map(q => new THREE.Vector3(q[0] * Math.cos(a), q[1], 0))), line); o.renderOrder = 2; g.add(o); lines.push(o); outlines.push([o, spin]); }
    }
    axis.add(g); parts[id] = { group: g, offset, anchor, spin };
  };

  // Inlet nose
  const nose = [[0, .95]]; nose.push([.6, .95], [.62, .98]);
  for (let i = 0; i <= 18; i++) { const f = i / 18; nose.push([.62 * Math.cos(f * Math.PI / 2) ** .8, 1.02 + 1.0 * Math.sin(f * Math.PI / 2)]); }
  part('nose', 3.1, [.55, 1.45], 1, [[revolve(nose), M.blue, 40]]);

  const hub = (y0, y1, r) => revolve([[.24, y0], [r - .03, y0], [r, y0 + .03], [r, y1 - .03], [r - .03, y1], [r - .16, y1], [r - .2, y1 - .1], [.46, y1 - .1], [.42, y1], [.24, y1]]);
  part('rotor1', 2.35, [1.62, .72], 1, [[hub(.5, .94, .64), M.dark], [blades(22, .62, 1.66, .46, .5, 1.05).translate(0, .72, 0), M.blade, 50]]);
  part('stator', 1.6, [1.7, .1], 0, [[revolve(ring(1.6, 1.72, -.18, .36)), M.steel], [revolve(ring(.52, .64, -.16, .34)), M.steel], [blades(16, .62, 1.62, .4, -.25, -.35, 1).translate(0, .09, 0), M.graphite, 50]]);
  part('rotor2', .9, [1.62, -.5], 1, [[hub(-.74, -.28, .66), M.dark], [blades(28, .64, 1.66, .42, .55, 1.08).translate(0, -.5, 0), M.blade, 50]]);

  // Casing with inspection cut-away
  const cas = [[1.76, -.9], [2.26, -.9], [2.28, -.88], [2.28, -.72], [2.26, -.7], [1.96, -.7], [1.9, -.62], [1.9, -.1], [1.97, -.06], [1.97, .1], [1.9, .14], [1.9, .95], [1.96, 1.03], [2.2, 1.03], [2.22, 1.05], [2.22, 1.2], [2.2, 1.22], [2.06, 1.24], [1.95, 1.36], [1.86, 1.36], [1.78, 1.24], [1.76, 1.1]];
  const cut = { from: 190 * Math.PI / 180, sweep: 248 * Math.PI / 180 };
  const cap = (r, h, s) => new THREE.CylinderGeometry(r, r, h, s);
  const arcBolts = (y, r) => { const l = []; for (let i = 0; i < 11; i++) { const a = cut.from + .14 + i * (cut.sweep - .28) / 10; const g = cap(.075, .1, 6); g.translate(r * Math.cos(a), y, r * Math.sin(a)); l.push(g); } return mergeGeometries(l); };
  part('casing', -1.3, [2.25, .1], 0, [[revolve(cas, cut), M.steel], [arcBolts(1.27, 2.13), M.polished]]);

  // Shaft
  part('shaft', 0, [.3, -2.3], 1, [[revolve([[0, -2.75], [.2, -2.75], [.23, -2.72], [.23, -1.95], [.29, -1.92], [.29, -1.42], [.27, -1.4], [.27, -.95], [.23, -.9], [.23, 1.0], [.2, 1.03], [0, 1.03]]), M.polished], [new THREE.BoxGeometry(.1, .5, .12).translate(.23, -2.35, 0), M.dark]]);

  // Bearing
  const race = (r0, r1, g, out) => { const p = ring(r0, r1, -1.35, -1.0, .03); return revolve(p); };
  part('bearing', -1.65, [.62, -1.17], 0, [[race(.6, .7), M.polished], [race(.29, .39), M.polished], [around(new THREE.SphereGeometry(.1, 24, 16), 13, .495, -1.175), M.polished, 60], [revolve(ring(.46, .53, -1.2, -1.15, .01)), M.blue]]);

  // Rear housing with ribs
  const hou = [[.71, -.92], [.71, -1.4], [.34, -1.4], [.34, -1.62], [.8, -1.62], [.86, -1.56], [.88, -1.3], [1.5, -1.12], [2.25, -1.12], [2.28, -1.09], [2.28, -.95], [2.25, -.92], [1.72, -.92], [1.7, -.96], [1.35, -1.0], [.9, -1.12], [.86, -.92]];
  const rib = new THREE.Shape([[.86, -1.55], [1.95, -1.13], [1.4, -1.08], [.86, -1.2]].map(p => new THREE.Vector2(...p)));
  const ribs = []; for (let i = 0; i < 8; i++) { const g = new THREE.ExtrudeGeometry(rib, { depth: .1, bevelEnabled: false }); g.translate(0, 0, -.05); g.rotateY(i / 8 * TAU + .2); ribs.push(g); }
  part('housing', -2.5, [2.2, -1.02], 0, [[revolve(hou), M.dark], [mergeGeometries(ribs), M.dark]]);

  const head = mergeGeometries([cap(.085, .11, 6).translate(0, -.055, 0), cap(.045, .42, 16).translate(0, .2, 0), cap(.12, .025, 24).translate(0, .012, 0)]);
  part('bolts', -3.7, [2.1, -1.2], 0, [[around(head, 16, 2.1, -1.13), M.polished, 35]]);

  // Sweep ring shown while the drawing turns into metal
  const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(0, 2.42 * Math.cos(i / 128 * TAU), 2.42 * Math.sin(i / 128 * TAU)));
  const scan = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x007bff, transparent: true })); root.add(scan);
  // Centre line of the drawing
  const cl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-7, 0, 0), new THREE.Vector3(7.5, 0, 0)]), new THREE.LineDashedMaterial({ color: 0x5fb0ff, dashSize: .35, gapSize: .12, clippingPlanes: [drawPlane], transparent: true })); cl.computeLineDistances(); root.add(cl);

  const v = new THREE.Vector3();
  let spin = 0;
  return {
    root, parts,
    setLineColour(c) { line.color.set(c); cl.material.color.set(c); },
    anchor(id, up = 1) { const p = parts[id]; return v.set(p.anchor[1] + p.group.position.y, p.anchor[0] * up, 0).applyMatrix4(root.matrixWorld); },
    centre(id) { const p = parts[id]; return p.anchor[1] + p.group.position.y; },
    // explode 0..1, drawing 0..1 (0 = metal), xray shows hidden edges
    update({ explode, drawing, xray, dt, focus }) {
      spin += dt * .35;
      for (const id in parts) { const p = parts[id]; p.group.position.y = p.offset * explode; if (p.spin) p.group.rotation.y = spin; p.group.visible = !focus || focus === id; }
      outlines.forEach(([o, turns]) => { if (turns) o.rotation.y = -spin; });
      const reach = 2.9 + 3.4 * explode, t = -reach + 2 * reach * drawing;
      metalPlane.normal.set(1, 0, 0); metalPlane.constant = -t; drawPlane.normal.set(-1, 0, 0); drawPlane.constant = t;
      const hasMetal = drawing < .999, hasDraw = drawing > .001;
      metals.forEach(m => m.visible = hasMetal); lines.forEach(m => m.visible = hasDraw); masks.forEach(m => m.visible = hasDraw && !xray); cl.visible = hasDraw;
      scan.visible = hasMetal && hasDraw; scan.position.x = t; line.opacity = xray ? .55 : 1;
    },
  };
}
