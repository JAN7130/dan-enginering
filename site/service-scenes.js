// One small interactive 3D scene per service. All values shown are illustrative.
import * as THREE from 'three';
import { revolve, ring } from './studio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = t => Math.min(1, Math.max(0, t)), ease = t => t * t * (3 - 2 * t);
const lineGeo = a => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
const lines = (a, color, opacity = 1) => new THREE.LineSegments(lineGeo(a), new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

/* Planning: a blueprint that rises into building volumes */
function planning({ scene, ui }) {
  const L = [], seg = (a, b, c, d) => L.push(a, 0, b, c, 0, d), circle = (x, z, r, n = 40) => { for (let i = 0; i < n; i++) { const p = i / n * 6.2832, q = (i + 1) / n * 6.2832; seg(x + r * Math.cos(p), z + r * Math.sin(p), x + r * Math.cos(q), z + r * Math.sin(q)); } };
  const grid = []; for (let i = -14; i <= 14; i++) grid.push(i / 2, -.01, -4.5, i / 2, -.01, 4.5); for (let i = -9; i <= 9; i++) grid.push(-7, -.01, i / 2, 7, -.01, i / 2);
  scene.add(lines(grid, 0xffffff, .16));
  seg(-7, -4.5, 7, -4.5); seg(7, -4.5, 7, 4.5); seg(7, 4.5, -7, 4.5); seg(-7, 4.5, -7, -4.5);
  const B = [[-6, -3.6], [5.6, -3.6], [6.1, 1.4], [4.2, 2.3], [-6, 2.3]]; B.forEach((p, i) => seg(...p, ...B[(i + 1) % 5]));
  seg(-7, 2.8, 4.3, 2.8); seg(-7, 3.7, 4.6, 3.7); for (let i = 0; i < 20; i++) seg(-6.8 + i * .56, 3.25, -6.5 + i * .56, 3.25);
  seg(4.3, 2.8, 6.8, 1.6); seg(4.6, 3.7, 7, 2.55);
  for (const x of [-5.5, -4.6, -3.7, 3.4, 4.3, 5.1]) { circle(x, -3.1, .3); seg(x - .1, -3.1, x + .1, -3.1); seg(x, -3.2, x, -3); }
  seg(-6, -4.05, 5.6, -4.05); seg(-6, -4.2, -6, -3.9); seg(5.6, -4.2, 5.6, -3.9); seg(-6.5, -3.6, -6.5, 2.3); seg(-6.65, -3.6, -6.35, -3.6); seg(-6.65, 2.3, -6.35, 2.3);
  const plan = lines(L, 0xffffff); scene.add(plan);
  // x, z, width, depth, height. One unit is 10 m.
  const O = { A: [[-2.8, -.6, 5, 2.4, 1.0], [2.4, -.6, 3.4, 2.4, 1.0], [-4, 1.4, 1.6, .8, .5], [3, 1.4, 1.6, .8, .5]], B: [[-3.6, -.5, 2.4, 3.2, 1.6], [-.2, -.5, 2.4, 3.2, 2.2], [3.2, -.5, 2.4, 3.2, 1.6], [-.2, 1.7, 1, .5, .3]], C: [[-3.2, -.8, 3.6, 1.6, .7], [1.2, .1, 2, 2, 4.0], [4, .3, 1.8, 1.8, .7], [-3.6, 1.3, 2.4, .8, .4]] };
  const note = { A: 'Two low, wide buildings. Simple to build, but uses the most land.', B: 'Three equal blocks. Can be built and paid for in phases.', C: 'One tall building. Leaves the most open ground, with the heaviest foundations.' };
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), edge = new THREE.EdgesGeometry(box);
  const cur = O.A.map(b => [...b]), vol = cur.map(() => { const g = new THREE.Group(); g.add(new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide })), new THREE.LineSegments(edge, new THREE.LineBasicMaterial({ color: 0xffffff }))); const floors = []; for (let i = 0; i < 12; i++) { const f = new THREE.LineLoop(lineGeo([-.5, 0, -.5, .5, 0, -.5, .5, 0, .5, -.5, 0, .5]), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45 })); g.add(f); floors.push(f); } g.userData.floors = floors; scene.add(g); return g; });
  let pick = 'A', rise = 1;
  const show = k => { pick = k; const area = O[k].reduce((s, b) => s + b[2] * b[3] * 100, 0), h = Math.max(...O[k].map(b => b[4])) * 10; ui.out(`${note[k]} Footprint ${(Math.round(area / 10) * 10).toLocaleString('en-GB')} m², tallest point ${Math.round(h)} m.`); };
  ui.seg('Layout option', [['A', 'Option A'], ['B', 'Option B'], ['C', 'Option C']], show); ui.slider('Rise', 0, 100, 100, v => rise = v / 100); show('A');
  return { cam: { yaw: -.55, pitch: .62, dist: 19.5, y: .1 }, update(dt, t, k) {
    plan.geometry.setDrawRange(0, Math.floor(clamp(t / 2.2) * L.length / 6) * 2); const up = ease(clamp((t - 1.6) / 1.4)) * rise;
    cur.forEach((c, i) => { O[pick][i].forEach((v, j) => c[j] += (v - c[j]) * k); const g = vol[i], h = Math.max(.002, c[4] * up); g.position.set(c[0], 0, c[1]); g.scale.set(c[2], h, c[3]); g.visible = t > 1; g.userData.floors.forEach((f, n) => { f.position.y = (n + 1) * .35 / h; f.visible = (n + 1) * .35 < h - .1; }); });
  } };
}

/* Site investigation: a block of ground with contours, layers and boreholes */
function ground({ scene, ui }) {
  const W = 10, D = 7.5, N = 90, K = 68;
  const top = (x, z) => .55 + 1.5 * Math.exp(-((x + 2.4) ** 2 + (z + 1.6) ** 2) / 6) + .9 * Math.exp(-((x - 3.6) ** 2 + (z + 2.4) ** 2) / 5) - .55 * Math.exp(-((x - .9 - z * .35) ** 2) / 1.1) + .08 * Math.sin(x * 1.7 + z) + .05 * Math.sin(z * 2.9 - x);
  const f = [top, (x, z) => top(x, z) - .22 - .05 * Math.sin(x), (x, z) => top(x, z) * .55 - .75 + .12 * Math.sin(x * .8 + z * .5), (x, z) => top(x, z) * .25 - 1.45 + .18 * Math.sin(x * .6 - z * .4), () => -2.5];
  const names = ['Topsoil', 'Clay', 'Sand and gravel', 'Rock'], cols = [0xd5dbe2, 0x8c9aac, 0x5a687a, 0x2b3645];
  const layers = names.map((n, i) => { const pos = [], idx = [], A = f[i], B = f[i + 1], X = a => -W / 2 + W * a / N, Z = b => -D / 2 + D * b / K;
    for (let b = 0; b <= K; b++) for (let a = 0; a <= N; a++) pos.push(X(a), A(X(a), Z(b)), Z(b)); for (let b = 0; b < K; b++) for (let a = 0; a < N; a++) { const o = b * (N + 1) + a; idx.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); }
    const strip = (n2, at) => { const s = pos.length / 3; for (let q = 0; q <= n2; q++) { const [x, z] = at(q); pos.push(x, A(x, z), z, x, B(x, z), z); if (q < n2) { const o = s + q * 2; idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } } };
    strip(N, q => [X(q), D / 2]); strip(K, q => [W / 2, Z(K - q)]); strip(N, q => [X(N - q), -D / 2]); strip(K, q => [-W / 2, Z(q)]);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = mesh(g, new THREE.MeshStandardMaterial({ color: cols[i], roughness: .82, metalness: .12, side: THREE.DoubleSide })); scene.add(m); return m; });
  // Contours by marching squares
  const minor = [], major = []; for (let l = 0; l < 22; l++) { const lv = .02 + l * .13, out = l % 5 ? minor : major; for (let b = 0; b < K; b++) for (let a = 0; a < N; a++) { const x = -W / 2 + W * a / N, z = -D / 2 + D * b / K, dx = W / N, dz = D / K, c = [[x, z], [x + dx, z], [x + dx, z + dz], [x, z + dz]], h = c.map(p => top(...p) - lv), p = []; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; if (h[e] * h[g] < 0) { const r = h[e] / (h[e] - h[g]); p.push([c[e][0] + (c[g][0] - c[e][0]) * r, c[e][1] + (c[g][1] - c[e][1]) * r]); } } if (p.length >= 2) out.push(p[0][0], lv + .012, p[0][1], p[1][0], lv + .012, p[1][1]); } }
  const con = new THREE.Group(); con.add(lines(minor, 0x4f6f98), lines(major, 0x0062e0)); scene.add(con);
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(.05, D), new THREE.MeshBasicMaterial({ color: 0x3a9bff, transparent: true, opacity: .9 })); scan.rotation.x = -Math.PI / 2; const sweep = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x2f95ff })); scene.add(sweep);
  const holes = [[-2.6, 1.7], [.9, .6], [3.4, 1.9]], rods = holes.map(([x, z], i) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.06, .06, 1, 20).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: 0x007bff, roughness: .4, emissive: 0x003a80 }))); const head = mesh(new THREE.SphereGeometry(.15, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x335577, roughness: .3 })); g.add(head); g.position.set(x, 0, z); scene.add(g); ui.label(`Borehole ${i + 1}`, () => V(x, head.position.y + .25, z)); return { g, head }; });
  let gap = .0, want = .35, chosen = 0;
  const show = i => { chosen = +i; const [x, z] = holes[i], t0 = top(x, z), m = v => ((t0 - v) * 10).toFixed(1); ui.out(`Borehole ${chosen + 1}, sample log. ` + names.map((n, k) => k < 3 ? `${n} to ${m(f[k + 1](x, z))} m` : `${n} below`).join(', ') + '.'); };
  ui.seg('Borehole', holes.map((_, i) => [String(i), `Borehole ${i + 1}`]), show); ui.slider('Separate layers', 0, 100, 35, v => want = v / 100); show(0);
  return { cam: { yaw: .55, pitch: .5, dist: 21.5, y: -1.3 }, update(dt, t, k) {
    gap += (want - gap) * k; layers.forEach((m, i) => m.position.y = -i * gap * 1.15 + gap * .9); con.position.y = gap * .9;
    rods.forEach((r, i) => { const [x, z] = holes[i], hi = top(x, z) + gap * .9 + .45, lo = -1.9 - gap * 2.5; r.g.children[0].position.y = lo; r.g.children[0].scale.set(i === chosen ? 1.5 : 1, hi - lo, i === chosen ? 1.5 : 1); r.head.position.y = hi; r.head.scale.setScalar(i === chosen ? 1.35 : 1); });
    const x = -W / 2 + W * ((t * .09) % 1), p = []; for (let i = 0; i <= K; i++) { const z = -D / 2 + D * i / K; p.push(x, top(x, z) + .03 + gap * .9, z); } sweep.geometry.dispose(); sweep.geometry = lineGeo(p);
  } };
}

/* Project engineering: a steel frame that assembles, with coordinated services */
function engineering({ scene, M, ui }) {
  const own = { frame: M.steel.clone(), pipe: M.blue.clone(), power: M.dark.clone(), bolt: M.polished.clone(), deck: new THREE.MeshStandardMaterial({ color: 0xa9b6c4, roughness: .7, metalness: .3 }), base: new THREE.MeshStandardMaterial({ color: 0x8794a4, roughness: .95 }) };
  own.frame.color.set(0x8796a8); own.frame.metalness = .35; own.frame.roughness = .7; own.power.color.set(0x3a4a5e); own.power.metalness = .4; Object.values(own).forEach(m => { m.transparent = true; m.clippingPlanes = null; });
  const items = [], put = (o, kind, order, from) => { o.userData = { kind, order, home: o.position.clone(), from }; scene.add(o); items.push(o); return o; };
  const I = (len, h = .34, b = .26, tf = .045, tw = .035) => { const s = new THREE.Shape([[-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, -h / 2 + tf], [tw / 2, -h / 2 + tf], [tw / 2, h / 2 - tf], [b / 2, h / 2 - tf], [b / 2, h / 2], [-b / 2, h / 2], [-b / 2, h / 2 - tf], [-tw / 2, h / 2 - tf], [-tw / 2, -h / 2 + tf], [-b / 2, -h / 2 + tf]].map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2); };
  const X = [-3.6, 0, 3.6], Z = [-1.7, 1.7], H = [2.1, 4.2], col = I(4.5).rotateX(Math.PI / 2);
  X.forEach((x, i) => Z.forEach((z, j) => { put(mesh(new THREE.BoxGeometry(1, .4, 1), own.base, x, -.2, z), 'frame', 0, V(0, -1.6, 0)); put(mesh(col, own.frame, x, 2.25, z), 'frame', .1 + i * .05, V(0, 4.5, 0)); put(mesh(new THREE.BoxGeometry(.6, .06, .6), own.frame, x, .03, z), 'frame', .08, V(0, 2, 0)); }));
  H.forEach((y, f) => { for (const z of Z) for (const x of [-1.8, 1.8]) { put(mesh(I(3.3).rotateY(Math.PI / 2), own.frame, x, y, z), 'frame', .28 + f * .12, V(0, 1, Math.sign(z) * 4)); for (const e of [-1.66, 1.66]) for (const k of [-.08, .08]) put(mesh(new THREE.CylinderGeometry(.035, .035, .1, 6).rotateZ(Math.PI / 2), own.bolt, x + e, y + k, z + .08), 'frame', .4 + f * .1, V(0, 0, Math.sign(z) * 3)); }
    X.forEach(x => put(mesh(I(3.05), own.frame, x, y, 0), 'frame', .32 + f * .12, V((x || 1) * 1.1, 1.5, 0))); for (const x of [-2.4, -1.2, 1.2, 2.4]) put(mesh(I(3.2, .2, .14, .03, .025), own.frame, x, y + .06, 0), 'frame', .36 + f * .12, V(0, 2.6, 0)); });
  put(mesh(new THREE.BoxGeometry(3.7, .08, 3.6), own.deck, -1.8, 2.31, 0), 'frame', .55, V(-3.5, 2.2, 0));
  const tube = (a, b, r, m, kind, order, from) => { const A = V(...a), B = V(...b), o = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 32), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); return put(o, kind, order, from); };
  for (const z of Z) tube([z > 0 ? .15 : -3.5, .15, z], [z > 0 ? 3.5 : -.15, 1.95, z], .035, own.frame, 'frame', .5, V(0, 0, Math.sign(z) * 3));
  const P = (a, b, r, o) => tube(a, b, r, own.pipe, 'pipe', o, V(5, 0, 0)), J = (x, y, z, r) => put(mesh(new THREE.SphereGeometry(r, 24, 16), own.pipe, x, y, z), 'pipe', .7, V(5, 0, 0));
  P([-4.6, 3.55, .75], [2.7, 3.55, .75], .17, .66); P([2.7, 3.55, .75], [2.7, .55, .75], .17, .72); J(2.7, 3.55, .75, .175); P([-4.6, 3.55, .25], [1.9, 3.55, .25], .12, .68); P([1.9, 3.55, .25], [1.9, .55, .25], .12, .72); J(1.9, 3.55, .25, .125);
  for (const x of [-4.1, -2.4, -.7, .9]) put(mesh(revolve(ring(.12, .28, -.04, .04, .01)).rotateZ(Math.PI / 2), own.bolt, x, 3.55, .75), 'pipe', .74, V(5, 0, 0));
  put(mesh(new THREE.CylinderGeometry(.55, .55, .9, 40), own.pipe, 2.4, .5, .5), 'pipe', .62, V(4, 0, 2));
  for (const z of [-.95, -.55]) put(mesh(new THREE.BoxGeometry(8.6, .16, .03), own.power, -.2, 3.6, z), 'power', .82, V(-6, 0, 0)); for (let i = 0; i < 22; i++) put(mesh(new THREE.BoxGeometry(.05, .03, .4), own.power, -4.3 + i * .39, 3.55, -.75), 'power', .82, V(-6, 0, 0)); for (const z of [-.85, -.75, -.65]) tube([-4.4, 3.6, z], [3.2, 3.6, z], .035, own.pipe.clone(), 'power', .88, V(-6, 0, 0)).material.color.set(0x0a1220);
  put(mesh(new THREE.BoxGeometry(.9, 1.7, .5), own.power, 3.1, .87, -.9), 'power', .78, V(0, 0, -5)); tube([3.1, 1.7, -.75], [3.1, 3.6, -.75], .06, own.power, 'power', .86, V(0, 2, -3));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.4; floor.receiveShadow = true; scene.add(floor);
  const text = { all: 'All three disciplines share one model, so each can see what the others need.', frame: 'Steelwork: columns, main beams, floor beams and bracing.', pipe: 'Pipework: two lines threaded through the frame below the upper beams.', power: 'Power: cable tray kept on the opposite side from the pipework.' };
  let want = 1, now = 1, pick = 'all', first = true; const op = { frame: 1, pipe: 1, power: 1 };
  ui.seg('Discipline', [['all', 'All'], ['frame', 'Structure'], ['pipe', 'Pipework'], ['power', 'Power']], v => { pick = v; ui.out(text[v]); }); ui.slider('Assemble', 0, 100, 100, v => { want = v / 100; first = false; }); ui.out(text.all);
  return { cam: { yaw: .62, pitch: .28, dist: 17.5, y: 1.95 }, update(dt, t, k) {
    const goal = first ? clamp(t / 4) : want; now += (goal - now) * Math.min(1, k * 1.4); if (first && t < .05) now = 0;
    for (const o of items) { const u = o.userData, q = 1 - ease(clamp((now * 1.02 - u.order * .8) / .2)); o.position.copy(u.home).addScaledVector(u.from, q); o.visible = q < .995; }
    for (const g in op) op[g] += ((pick === 'all' || pick === g ? 1 : .13) - op[g]) * k;
    for (const o of items) { const a = op[o.userData.kind]; if (o.material === own.bolt) { own.bolt.opacity = Math.max(op.frame, op.pipe); own.bolt.depthWrite = own.bolt.opacity > .6; } else { o.material.opacity = a; o.material.depthWrite = a > .6; } }
  } };
}

/* Quality assurance: a probe checks hole positions against a limit */
function quality({ scene, M, ui }) {
  for (const m of Object.values(M)) m.clippingPlanes = null;
  const plate = M.steel.clone(); plate.metalness = .55; plate.color.set(0xb4c0cd); const frame = M.dark.clone(); frame.metalness = .45; frame.color.set(0x5c6c80); const beam = plate.clone(); beam.color.set(0x8b9bad);
  const s = new THREE.Shape().absarc(0, 0, 2.5, 0, Math.PI * 2); const pos = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832 + .3927; return [1.85 * Math.cos(a), 1.85 * Math.sin(a)]; });
  pos.forEach(([x, y]) => s.holes.push(new THREE.Path().absarc(x, y, .27, 0, Math.PI * 2, true))); s.holes.push(new THREE.Path().absarc(0, 0, .8, 0, Math.PI * 2, true));
  const g = new THREE.ExtrudeGeometry(s, { depth: .36, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 72 }).rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .2, uv.getY(i) * .3);
  scene.add(mesh(g, plate), mesh(revolve([[.8, .3], [1.25, .3], [1.18, .5], [1.12, .95], [1.08, 1], [.84, 1], [.8, .96]]), M.steel));
  const table = mesh(new THREE.BoxGeometry(9, .5, 7), new THREE.MeshPhysicalMaterial({ color: 0x18222f, roughness: .32, metalness: .2 }), 0, -.3, 0); scene.add(table);
  const pcd = []; for (let i = 0; i < 96; i += 2) { const a = i / 96 * 6.2832, b = (i + 1.3) / 96 * 6.2832; pcd.push(1.85 * Math.cos(a), .41, 1.85 * Math.sin(a), 1.85 * Math.cos(b), .41, 1.85 * Math.sin(b)); } scene.add(lines(pcd, 0x3a9bff));
  const bridge = new THREE.Group(); for (const x of [-4, 4]) bridge.add(mesh(new THREE.BoxGeometry(.45, 4.1, .7), frame, x, 2, 0)); bridge.add(mesh(new THREE.BoxGeometry(8.6, .6, .6), beam, 0, 4.1, 0)); scene.add(bridge);
  const ram = new THREE.Group(); ram.add(mesh(new THREE.BoxGeometry(.75, .95, .95), frame, 0, 4.1, .05)); const quill = new THREE.Group(); quill.add(mesh(new THREE.BoxGeometry(.34, 3, .34), beam, 0, 2.6, 0), mesh(new THREE.CylinderGeometry(.13, .08, .35, 24), frame, 0, .95, 0), mesh(new THREE.CylinderGeometry(.022, .022, .75, 12), M.polished, 0, .45, 0), mesh(new THREE.SphereGeometry(.085, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x0a84ff, emissive: 0x0050c0, roughness: .15 }), 0, .07, 0)); ram.add(quill); bridge.add(ram);
  const limit = .2, good = [.04, .07, .03, .11, .06, .09, .05, .08], bad = [.04, .07, .03, .11, .06, .31, .05, .08]; let set = good, start = null, forced = false;
  const marks = pos.map(([x, z], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(.36, .028, 12, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a9bff })); m.position.set(x, .42, z); m.visible = false; scene.add(m); m.userData.l = ui.label('', () => V(x, .5, z)); return m; });
  let done = -1; const say = () => { const f = set.findIndex(v => v > limit), n = done + 1; ui.out(n < 8 ? `Measuring hole ${Math.min(8, n + 1)} of 8. Limit ${limit.toFixed(2)} mm. Sample data.` : f < 0 ? `All eight holes are within ${limit.toFixed(2)} mm of true position. Accept.` : `Hole ${f + 1} is ${set[f].toFixed(2)} mm out, over the ${limit.toFixed(2)} mm limit. Hold the part and raise a non-conformance report.`); };
  const reset = () => { start = null; done = -1; marks.forEach(m => { m.visible = false; m.userData.l.textContent = ''; }); say(); };
  ui.seg('Sample part', [['good', 'Good part'], ['bad', 'Part with a fault']], v => { set = v === 'good' ? good : bad; reset(); }); ui.button('Measure again', reset); say();
  return { cam: { yaw: .5, pitch: .55, dist: 16.5, y: 1.25 }, update(dt, t, k, still) {
    if (start === null) start = t; const e = still ? 99 : (t - start) / 1.15, i = Math.min(7, Math.floor(e)), u = e >= 8 ? 1 : e - i, a = i ? pos[i - 1] : [0, 2.6], b = pos[i], q = ease(clamp(u / .55));
    let x = a[0] + (b[0] - a[0]) * q, z = a[1] + (b[1] - a[1]) * q, y = e >= 8 ? .75 : 1.15 - .98 * Math.sin(clamp((u - .5) / .45) * Math.PI); bridge.position.z = z; ram.position.x = x; quill.position.y = y - .05;
    const n = e >= 8 ? 7 : u > .75 ? i : i - 1; while (done < n) { done++; const m = marks[done], v = set[done], ok = v <= limit; m.visible = true; m.material.color.set(ok ? 0x3a9bff : 0xff7a6b); m.userData.l.textContent = ok ? v.toFixed(2) : `${v.toFixed(2)} fail`; m.userData.l.classList.toggle('fail', !ok); say(); }
  } };
}

/* Project planning: a small network, calculated live */
export function schedule(delay = {}) {
  const T = [['plan', 'Planning', 4, []], ['site', 'Site investigation', 5, ['plan']], ['design', 'Design', 8, ['site']], ['approve', 'Approvals', 4, ['design']], ['buy', 'Procurement', 7, ['design']], ['build', 'Construction', 12, ['approve', 'buy']], ['test', 'Testing', 3, ['build']]].map(([id, name, d, pre]) => ({ id, name, d: d + (delay[id] || 0), pre }));
  const by = Object.fromEntries(T.map(t => [t.id, t])); for (const t of T) { t.s = Math.max(0, ...t.pre.map(p => by[p].e)); t.e = t.s + t.d; } const end = Math.max(...T.map(t => t.e));
  for (const t of [...T].reverse()) { const after = T.filter(q => q.pre.includes(t.id)); t.lf = after.length ? Math.min(...after.map(q => q.lf - q.d)) : end; t.float = t.lf - t.e; } return { tasks: T, end };
}
function programme({ scene, M, ui }) {
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x0068e8, roughness: .35, metalness: .2, clearcoat: .6 }), grey = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: .4, metalness: .1, clearcoat: .4 }), navy = new THREE.MeshPhysicalMaterial({ color: 0x0a1220, roughness: .3, metalness: .4 });
  const u = .27, x = w => (w - 23) * u, z = i => (i - 3) * 1.2, delay = { approve: 0, buy: 0 }; let S = schedule(), base = S.end; const grid = []; for (let w = 0; w <= 48; w += 4) grid.push(x(w), 0, -4.2, x(w), 0, 4.2); for (let i = 0; i <= 7; i++) grid.push(x(0), 0, z(i) - .6, x(48), 0, z(i) - .6); scene.add(lines(grid, 0x64748b));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .22 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.01; floor.receiveShadow = true; scene.add(floor);
  const g = new THREE.BoxGeometry(1, 1, 1).translate(.5, .5, 0), bars = S.tasks.map((t, i) => { const m = mesh(g, t.float ? grey : blue, x(t.s), 0, z(i)); m.scale.set(t.d * u, .5, .56); scene.add(m); const e = ui.label(t.name, () => V(m.position.x, 0, z(i) + .56)); e.classList.add('flat'); const dia = mesh(new THREE.OctahedronGeometry(.2), navy, 0, .75, z(i)); if (['design', 'build', 'test'].includes(t.id)) scene.add(dia); return { m, dia }; });
  const links = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x0a1220 })); scene.add(links);
  const today = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.5), new THREE.MeshBasicMaterial({ color: 0x0a1220, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); today.rotation.y = Math.PI / 2; today.position.y = .75; scene.add(today); ui.label('Progress', () => V(today.position.x, 1.6, -4.2));
  const say = () => { S = schedule(delay); const d = S.end - base, a = S.tasks.find(t => t.id === 'approve'), b = S.tasks.find(t => t.id === 'buy'); const room = a.float ? `Approvals have ${a.float} ${a.float === 1 ? 'week' : 'weeks'} to spare.` : b.float ? `Approvals now control the finish. Procurement has ${b.float} ${b.float === 1 ? 'week' : 'weeks'} to spare.` : 'Approvals and procurement are both critical.'; ui.out(`Finish: week ${S.end}${d ? `, ${d} ${d === 1 ? 'week' : 'weeks'} late` : ', on time'}. ${room}`); };
  ui.slider('Delay approvals', 0, 6, 0, v => { delay.approve = +v; say(); }, 'weeks'); ui.slider('Delay procurement', 0, 3, 0, v => { delay.buy = +v; say(); }, 'weeks'); say();
  return { cam: { yaw: -.32, pitch: .8, dist: 20.5, y: 0 }, update(dt, t, k, still) {
    const p = []; S.tasks.forEach((q, i) => { const { m, dia } = bars[i], grow = still ? 1 : ease(clamp((t - i * .22) / .7)); m.position.x += (x(q.s) - m.position.x) * k; m.scale.x += (q.d * u - m.scale.x) * k; m.scale.y = Math.max(.01, .5 * grow); m.material = q.float ? grey : blue; dia.position.x = m.position.x + m.scale.x; dia.rotation.y = t * .6; dia.visible = grow > .9;
      for (const id of q.pre) { const j = S.tasks.findIndex(r => r.id === id), A = bars[j].m, ex = A.position.x + A.scale.x; p.push(ex, .02, z(j), ex, .02, z(i), ex, .02, z(i), m.position.x, .02, z(i)); } });
    links.geometry.dispose(); links.geometry = lineGeo(p); today.position.x = x(still ? 16 : (t * 1.6) % (S.end + 3));
  } };
}
export const scenes = { planning, 'site-investigation': ground, 'project-engineering': engineering, 'quality-assurance': quality, 'project-planning': programme };
