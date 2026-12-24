// Illustrative building site, built in code. A 52-week programme runs from build = 0 to 1.
// Each chunk of work has a start, a length, a system (for filtering) and the direction it arrives from.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = t => Math.min(1, Math.max(0, t)), ease = t => 1 - (1 - t) ** 3;
export const FLOORS = 5, H = .98, BX = -.6, BZ = -1.5, TOP = .16 + FLOORS * H;
const XS = [-3, -1, 1, 3], ZS = [-1.8, 0, 1.8];

const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tube = (a, b, r, s = 12) => { const A = V(...a), B = V(...b), g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), s); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); const m = A.add(B).multiplyScalar(.5); return g.translate(m.x, m.y, m.z); };
const ball = (r, x, y, z) => new THREE.SphereGeometry(r, 14, 10).translate(x, y, z);

export function buildSite() {
  const root = new THREE.Group(), chunks = [], mats = {};
  const mat = (sys, name, o) => { const m = new THREE.MeshStandardMaterial({ roughness: .75, metalness: .05, envMapIntensity: .75, ...o }); m.userData = { sys, base: o.opacity ?? 1 }; m.transparent = true; mats[name] = m; return m; };
  mat('ground', 'soil', { color: 0x5f4d3e, roughness: 1 }); mat('ground', 'crust', { color: 0x7f6e5e, roughness: 1 }); mat('ground', 'gravel', { color: 0xaeb4bb, roughness: 1 }); mat('ground', 'road', { color: 0x4c5664, roughness: .95 }); mat('ground', 'leaf', { color: 0x5b8a5a, roughness: 1 });
  mat('frame', 'concrete', { color: 0x9ea8b3, roughness: .9 }); mat('frame', 'steel', { color: 0x7f90a4, metalness: .4, roughness: .55 });
  mat('pipes', 'water', { color: 0x0a78ff, roughness: .3, metalness: .1 }); mat('pipes', 'waste', { color: 0xd5dbe2, roughness: .5 });
  mat('wires', 'cable', { color: 0xff8a1f, roughness: .5 }); mat('wires', 'tray', { color: 0x55647a, metalness: .5, roughness: .5 });
  mat('walls', 'wall', { color: 0xe9eef4, roughness: .8 }); mat('walls', 'trim', { color: 0x1d2a3d, roughness: .5, metalness: .3 }); mat('walls', 'glass', { color: 0x7fb4f0, roughness: .06, metalness: .35, opacity: .42, envMapIntensity: 1.5 });
  mat('plant', 'yellow', { color: 0xffc21a, roughness: .45 }); mat('plant', 'black', { color: 0x1a222d, roughness: .7 }); mat('plant', 'cabin', { color: 0x0b57c9, roughness: .5 }); mat('plant', 'pole', { color: 0xc6ced7, metalness: .7, roughness: .4 }); mat('plant', 'plank', { color: 0xc49a63, roughness: .9 }); mat('plant', 'vest', { color: 0xff7a1a, roughness: .7 }); mat('plant', 'skin', { color: 0x9b6a4b }); mat('plant', 'hat', { color: 0xffffff, roughness: .4 });

  const lineMats = { base: new THREE.LineBasicMaterial({ color: 0x6fb8ff, transparent: true }), water: new THREE.LineBasicMaterial({ color: 0x0a84ff, transparent: true }), cable: new THREE.LineBasicMaterial({ color: 0xff8a1f, transparent: true }) };
  const flat = gs => mergeGeometries(gs.map(g => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }));
  // parts: { materialName: [geometry] }. draw: include in the blueprint. gone: time it leaves site.
  const chunk = (start, len, from, parts, { draw = true, gone = 9, parent = root } = {}) => {
    const solid = new THREE.Group(), ghost = new THREE.Group();
    for (const [n, gs] of Object.entries(parts)) { const g = flat(gs), m = new THREE.Mesh(g, mats[n]); m.castShadow = n !== 'glass'; m.receiveShadow = true; solid.add(m); if (draw) ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 40), n === 'water' ? lineMats.water : n === 'cable' ? lineMats.cable : lineMats.base)); }
    parent.add(solid); root.add(ghost); const c = { start, len, from, solid, ghost, gone, draw }; chunks.push(c); return c;
  };

  // Ground, cut away along the front so the services trench can be seen
  const gx = 7.6;
  chunk(-1, .1, V(0, 0, 0), { soil: [box(gx * 2, 1.45, 7.4, 0, -.79, -1.4), box(gx * 2, .5, 1.75, 0, -1.265, 3.12)], crust: [box(gx * 2, .07, 7.4, 0, -.035, -1.4)] });
  chunk(0, .03, V(0, .6, 0), { gravel: [box(gx * 2, .1, 1.5, 0, -.965, 3)] }, { draw: false });
  // Trench: drain, water main and power ducts
  const run = (y, z, r, s) => Array.from({ length: 6 }, (_, i) => tube([-gx + .02 + i * 2.53, y, z], [-gx + 2.5 + i * 2.53, y, z], r, s)), collars = (y, z, r) => Array.from({ length: 5 }, (_, i) => tube([-gx + 2.42 + i * 2.53, y, z], [-gx + 2.66 + i * 2.53, y, z], r, 20));
  chunk(.03, .07, V(-6, 1.5, 0), { waste: [...run(-.7, 2.62, .2, 24), ...collars(-.7, 2.62, .235), tube([2.4, -.72, 2.62], [2.4, .02, 2.62], .28, 24)] });
  chunk(.07, .06, V(6, 1.5, 0), { water: [...run(-.78, 3.1, .12, 20), ...collars(-.78, 3.1, .15)] });
  chunk(.11, .06, V(-6, 1.5, 0), { cable: [-.1, 0, .1].flatMap(d => [tube([-gx + .02, -.85, 3.5 + d], [gx - .02, -.85, 3.5 + d], .042, 10)]).concat([tube([-gx + .02, -.765, 3.45], [gx - .02, -.765, 3.45], .042, 10), tube([-gx + .02, -.765, 3.55], [gx - .02, -.765, 3.55], .042, 10)]) });
  // Connections from the trench into the building
  const fz = BZ + 1.8;
  chunk(.15, .04, V(0, 1.5, 0), { waste: [tube([BX - 2, -.6, 2.62], [BX - 2, -.5, fz - .3], .11, 18), tube([BX - 2, -.5, fz - .3], [BX - 2, .2, fz - .3], .11, 18)], water: [tube([BX - 1.55, -.72, 3.1], [BX - 1.55, -.62, fz - .3], .065, 14), tube([BX - 1.55, -.62, fz - .3], [BX - 1.55, .2, fz - .3], .065, 14)], cable: [tube([BX + .3, -.8, 3.45], [BX + .3, -.7, fz - .3], .045, 10), tube([BX + .3, -.7, fz - .3], [BX + .3, .2, fz - .3], .045, 10)] });
  // Foundations and ground slab
  chunk(.12, .06, V(0, 2, 0), { concrete: XS.flatMap(x => ZS.map(z => box(.9, .3, .9, BX + x, -.12, BZ + z))) });
  chunk(.18, .05, V(0, 1.4, 0), { concrete: [box(6.9, .14, 4.5, BX, .09, BZ)] });

  for (let k = 0; k < FLOORS; k++) {
    const y = .16 + k * H, t = .23 + k * .062, up = V(0, 3.2, 0);
    chunk(t, .035, up, { steel: XS.flatMap(x => ZS.flatMap(z => [box(.17, H - .12, .05, BX + x, y + (H - .12) / 2, BZ + z - .07), box(.17, H - .12, .05, BX + x, y + (H - .12) / 2, BZ + z + .07), box(.04, H - .12, .12, BX + x, y + (H - .12) / 2, BZ + z)])) });
    chunk(t + .022, .035, up, { steel: [...ZS.map(z => box(6.2, .16, .09, BX, y + H - .2, BZ + z)), ...XS.map(x => box(.09, .16, 3.7, BX + x, y + H - .2, BZ)), ...[-2, 0, 2].map(x => box(.06, .11, 3.6, BX + x, y + H - .18, BZ))] });
    chunk(t + .04, .035, up, { concrete: [box(6.6, .1, 4.2, BX, y + H - .05, BZ)] });
    // First fix: pipes, then wiring
    const c = y + H - .34, pz = fz - .3, p = .45 + k * .048, w = .5 + k * .048;
    chunk(p, .04, V(0, 0, 2.6), { waste: [tube([BX - 2, y, pz], [BX - 2, y + H, pz], .1, 16), tube([BX - 2, c - .05, pz], [BX - 2, c + .02, BZ - 1.3], .06, 12)], water: [tube([BX - 1.55, y, pz], [BX - 1.55, y + H, pz], .055, 12), tube([BX - 1.55, c, pz], [BX + 2.8, c, pz], .045, 12), ...[-.6, 1.4, 2.6].map(x => tube([BX + x, c, pz], [BX + x, y + .3, pz], .032, 10)), ...[-.6, 1.4, 2.6].map(x => tube([BX + x, y + .3, pz], [BX + x, y + .3, pz - .3], .032, 10)), ...[-.6, 1.4, 2.6].map(x => box(.42, .28, .06, BX + x, y + .3, pz - .3)), ball(.07, BX - 1.55, c, pz)] });
    const tz = BZ + .75, wy = c + .06; chunk(w, .04, V(0, 0, 2.6), { tray: [box(6, .02, .26, BX, wy - .03, tz), box(6, .07, .015, BX, wy, tz + .13), box(6, .07, .015, BX, wy, tz - .13), box(.3, .42, .1, BX + .3, y + .42, pz)], cable: [...[-.08, -.03, .03, .08].map(d => tube([BX - 2.95, wy, tz + d], [BX + 2.95, wy, tz + d], .018, 6)), ...[-.04, .04].map(d => tube([BX + .3 + d, y, pz], [BX + .3 + d, y + H, pz], .024, 8)), tube([BX + .3, wy, pz], [BX + .3, wy, tz], .024, 8), ...[-2.5, -.2, .9, 2.1].flatMap(x => [tube([BX + x, wy, tz], [BX + x, wy, tz + .5], .018, 6), tube([BX + x, wy, tz + .5], [BX + x, y + .22, tz + .5], .018, 6), box(.11, .11, .05, BX + x, y + .2, tz + .5)])] });
    // Envelope
    const e = .68 + k * .045, hh = H - .12, my = y + hh / 2, wall = [], trim = [], glass = [], F = fz + .22, B = BZ - 1.8 - .22;
    for (const x of [-2, 0, 2]) for (const s of [-.5, .5]) { glass.push(box(.88, hh - .1, .03, BX + x + s, my, F)); trim.push(box(.05, hh, .08, BX + x + s - .46, my, F), box(.05, hh, .08, BX + x + s + .46, my, F)); }
    trim.push(box(6.74, .07, .1, BX, y + .02, F), box(6.74, .07, .1, BX, y + hh - .02, F)); wall.push(box(6.86, .13, .16, BX, y + hh + .055, F));
    for (const [a, len, at] of [['z', 4.4, BX - 3.36], ['z', 4.4, BX + 3.36], ['x', 6.7, B]]) { const n = a === 'z' ? 4 : 6, sp = len / n; const add = (arr, l, h, yy, o, d = .1) => arr.push(a === 'z' ? box(d, h, l, at, yy, BZ + o) : box(l, h, d, BX + o, yy, at)); add(wall, len, .3, y + .14, 0); add(wall, len, .24, y + hh - .02, 0); for (let i = 0; i <= n; i++) add(wall, .42, hh, my, -len / 2 + i * sp + (i === 0 ? .2 : i === n ? -.2 : 0)); for (let i = 0; i < n; i++) add(glass, sp - .38, .5, y + .52, -len / 2 + (i + .5) * sp, .03); }
    chunk(e, .05, V(0, 0, 0).set(0, .2, 3), { wall, trim, glass });
  }
  // Roof
  chunk(.9, .04, V(0, 2, 0), { wall: [box(6.9, .26, .12, BX, TOP + .1, BZ + 2.02), box(6.9, .26, .12, BX, TOP + .1, BZ - 2.02), box(.12, .26, 4.1, BX - 3.38, TOP + .1, BZ), box(.12, .26, 4.1, BX + 3.38, TOP + .1, BZ)], trim: [box(1.3, .5, .9, BX - 1.6, TOP + .25, BZ - .6), ...range(8).map(i => box(.62, .035, .9, BX + .2 + (i % 4) * .72, TOP + .16, BZ - .9 + Math.floor(i / 4) * 1.2).rotateX(0))], glass: [box(.9, .06, .9, BX - 1.6, TOP + .53, BZ - .6)] });
  // Finished surroundings
  chunk(.93, .04, V(0, .5, 0), { road: [box(gx * 2, .03, 1.15, 0, .012, 1.6)], gravel: [box(gx * 2, .05, .2, 0, .02, 2.2), box(gx * 2, .05, .2, 0, .02, .95)], leaf: [[-6.3, -3.8], [-5.4, -.6], [-6.4, 0], [4.6, -4.2], [5.9, -3.2], [4.4, -.4], [6.4, -.6]].flatMap(([x, z], i) => [new THREE.IcosahedronGeometry(.52 + (i % 3) * .1, 1).translate(x, 1.15 + (i % 2) * .2, z), box(2 - i % 2, .04, 1.1, x, .015, z)]), plank: [[-6.3, -3.8], [-5.4, -.6], [-6.4, 0], [4.6, -4.2], [5.9, -3.2], [4.4, -.4], [6.4, -.6]].map(([x, z]) => tube([x, 0, z], [x, .8, z], .06, 8)) });

  // Temporary works and plant. These leave before handover.
  const leave = { draw: false, gone: .91 };
  const sx = BX + 3.75, poles = [], planks = []; for (let i = 0; i < 6; i++) for (const d of [0, .55]) poles.push(tube([sx + d, 0, BZ - 2.1 + i * .84], [sx + d, TOP + .5, BZ - 2.1 + i * .84], .025, 6)); for (let k = 1; k <= FLOORS; k++) { const y = .1 + k * H - .3; planks.push(box(.55, .04, 4.3, sx + .275, y, BZ)); for (const h of [.02, .22, .42]) poles.push(tube([sx + .55, y + h, BZ - 2.1], [sx + .55, y + h, BZ + 2.1], .02, 6)); for (let i = 0; i < 5; i += 2) poles.push(tube([sx + .55, y - H + .1, BZ - 2.1 + i * .84], [sx + .55, y, BZ - 2.1 + (i + 1) * .84], .018, 6)); }
  chunk(.4, .06, V(3, 0, 0), { pole: poles, plank: planks }, leave);
  const cab = (x, y, z) => ({ cabin: [box(1.9, .75, .9, x, y + .4, z)], glass: [box(.42, .3, .02, x - .5, y + .48, z + .46), box(.42, .3, .02, x + .15, y + .48, z + .46)], pole: [box(.3, .58, .02, x + .68, y + .34, z + .46), box(1.96, .05, .96, x, y + .79, z)] });
  chunk(-1, .1, V(0, 0, 0), cab(-6.2, 0, -3.6), leave); chunk(-1, .1, V(0, 0, 0), cab(-6.2, .82, -3.6), leave);
  const stack = []; for (const [i, j] of [[0, 0], [1, 0], [2, 0], [3, 0], [.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2]]) stack.push(tube([-6.9, .15 + j * .24, .1 + i * .28], [-4.7, .15 + j * .24, .1 + i * .28], .135, 18)); chunk(-1, .1, V(0, 0, 0), { water: stack }, { draw: false, gone: .72 });
  const drum = (x, z) => ({ plank: [-.24, .24].map(d => tube([x + d - .03, .46, z], [x + d + .03, .46, z], .46, 28)), cable: [tube([x - .2, .46, z], [x + .2, .46, z], .33, 28)] }); chunk(-1, .1, V(0, 0, 0), drum(-3.6, 1.35), { draw: false, gone: .76 }); chunk(-1, .1, V(0, 0, 0), drum(-2.75, 1.5), { draw: false, gone: .76 });
  const fence = []; for (let i = 0; i <= 14; i++) fence.push(box(.05, .72, .05, -7.5 + i * 1.07, .36, -5)); fence.push(box(15, .6, .03, 0, .4, -5)); for (let i = 0; i <= 5; i++) fence.push(box(.05, .72, .05, -7.5, .36, -5 + i)); fence.push(box(.03, .6, 5, -7.5, .4, -2.5)); chunk(-1, .1, V(0, 0, 0), { cabin: fence }, leave);

  // Tower crane: mast is fixed, the top slews
  const cx = 5.6, cz = -3.5, ch = 7.9, mast = [box(1.3, .3, 1.3, cx, .12, cz)], lattice = (a, b, w, n, along) => { const o = []; for (const p of [-w, w]) for (const q of [-w, w]) o.push(along === 'y' ? tube([cx + p, a, cz + q], [cx + p, b, cz + q], .035, 5) : tube([a, p, q], [b, p, q], .03, 5)); for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n, s = i % 2 ? 1 : -1; for (const q of [-w, w]) o.push(along === 'y' ? tube([cx - w * s, u, cz + q], [cx + w * s, v, cz + q], .02, 4) : tube([u, -w * s, q], [v, w * s, q], .018, 4), along === 'y' ? tube([cx + q, u, cz - w * s], [cx + q, v, cz + w * s], .02, 4) : tube([u, q, -w * s], [v, q, w * s], .018, 4)); } return o; };
  chunk(.16, .05, V(0, -8, 0), { yellow: lattice(.2, ch, .2, 18, 'y'), concrete: mast }, leave);
  const slew = new THREE.Group(); slew.position.set(cx, ch + .2, cz); root.add(slew);
  chunk(.19, .04, V(0, 3, 0), { yellow: [...lattice(-6.8, 1.9, .15, 26, 'x'), tube([0, 0, 0], [0, 1.25, 0], .07, 8)], black: [box(.7, .5, .5, 1.5, -.1, 0), tube([0, 1.25, 0], [-4.6, .15, 0], .018, 4), tube([0, 1.25, 0], [1.7, .15, 0], .018, 4)], hat: [box(.42, .5, .42, -.35, -.35, .3)], glass: [box(.3, .3, .02, -.35, -.3, .52)] }, { ...leave, parent: slew });
  const hook = new THREE.Group(); slew.add(hook); chunk(.21, .03, V(0, 2, 0), { black: [tube([0, 0, 0], [0, -1, 0], .012, 4)] }, { ...leave, parent: hook }); const load = new THREE.Group(); slew.add(load); chunk(.21, .03, V(0, 2, 0), { steel: [box(1.7, .13, .1, 0, -.35, 0), box(1.7, .03, .16, 0, -.28, 0), box(1.7, .03, .16, 0, -.42, 0)], black: [tube([0, 0, 0], [-.6, -.3, 0], .012, 4), tube([0, 0, 0], [.6, -.3, 0], .012, 4)] }, { ...leave, parent: load, gone: .66 });

  // Excavator beside the trench
  const dig = new THREE.Group(); dig.position.set(4.6, 0, 1.35); root.add(dig); const cabG = new THREE.Group(); dig.add(cabG);
  chunk(-1, .1, V(0, 0, 0), { black: [-.36, .36].flatMap(z => [box(1.3, .26, .26, 0, .17, z), tube([-.62, .17, z - .13], [-.62, .17, z + .13], .15, 14), tube([.62, .17, z - .13], [.62, .17, z + .13], .15, 14)]) }, { ...leave, parent: dig });
  chunk(-1, .1, V(0, 0, 0), { yellow: [box(1.25, .36, .86, .12, .56, 0), box(.5, .3, .8, .52, .85, 0), tube([-.4, .75, -.12], [-1.25, 1.55, -.12], .085, 8), tube([-1.25, 1.55, -.12], [-1.85, .72, -.12], .065, 8)], black: [box(.32, .26, .42, -1.88, .55, -.12), box(.52, .06, .46, -.18, 1.24, .2), box(.05, .5, .05, -.42, .98, .42), box(.05, .5, .05, .06, .98, .42)], glass: [box(.48, .48, .42, -.18, .98, .2)] }, { ...leave, parent: cabG });

  // People
  const crew = [[-1.2, 0, 1.55, .3], [-.8, 0, 1.75, 2.6], [2.6, 0, 1.7, 1], [-4.2, 0, -1.2, 1.7], [-5, 0, 2, .7], [-2.6, -.9, 3.25, 1.2], [.9, -.9, 3.3, 4]].map(([x, y, z, r]) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; root.add(g); chunk(-1, .1, V(0, 0, 0), { black: [box(.07, .2, .08, -.05, .1, 0), box(.07, .2, .08, .05, .1, 0)], vest: [box(.2, .2, .12, 0, .3, 0), box(.05, .18, .06, -.13, .3, .02), box(.05, .18, .06, .13, .3, .02)], skin: [ball(.055, 0, .45, 0)], hat: [new THREE.SphereGeometry(.07, 12, 6, 0, 6.2832, 0, 1.5708).translate(0, .465, 0), tube([0, .465, 0], [0, .475, 0], .09, 12)] }, { ...leave, parent: g }); return g; });

  let time = 0, shown = {}; const p = V(0, 0, 0);
  const op = { ground: 1, frame: 1, pipes: 1, wires: 1, walls: 1, plant: 1 };
  return {
    root, mats,
    setLineColour(c) { lineMats.base.color.set(c); },
    point(a) { return p.set(...a).applyMatrix4(root.matrixWorld); },
    // build 0..1 is progress, ghost 0..1 is the blueprint, only = one system or null
    update({ build, ghost, dt = 0, only = null, k = 1 }) {
      time += dt;
      for (const c of chunks) { const u = clamp((build - c.start) / c.len), out = clamp((build - c.gone) / .03), on = u > .002 && out < 1 && (c.draw || ghost < .5); c.solid.visible = on; if (on) c.solid.position.copy(c.from).multiplyScalar(1 - ease(u)).add(p.set(0, out * out * 9, 0)); c.ghost.visible = ghost > .01; }
      for (const n in lineMats) lineMats[n].opacity = ghost * (n === 'base' ? .62 : 1);
      for (const s in op) { const want = !only || only === s ? 1 : s === 'ground' ? (only === 'pipes' || only === 'wires' ? .45 : 1) : s === 'plant' ? 0 : .1; op[s] += (want - op[s]) * k; }
      for (const n in mats) { const m = mats[n], y = m.userData.sys, a = op[y] * (y === 'ground' || y === 'plant' ? 1 - ghost : 1); m.opacity = m.userData.base * a; m.visible = a > .02; m.depthWrite = m.opacity > .6; }
      slew.rotation.y = .25 + Math.sin(time * .17) * .55; const r = -3.9 + Math.sin(time * .13) * 1.1, drop = 1.1 + (Math.sin(time * .21) + 1) * .35; hook.position.x = load.position.x = r; hook.scale.y = drop; load.position.y = -drop; load.rotation.y = Math.sin(time * .3) * .3;
      cabG.rotation.y = -.7 + Math.sin(time * .35) * .45; crew.forEach((g, i) => { g.rotation.y += Math.sin(time * .8 + i * 2) * dt * .35; });
    },
  };
}
function range(n) { return Array.from({ length: n }, (_, i) => i); }
