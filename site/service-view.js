// Viewer for the service landing pages: camera, controls, labels and fallback.
const view = document.querySelector('#view'), tools = document.querySelector('#tools'), out = document.querySelector('#readout'), calm = matchMedia('(prefers-reduced-motion:reduce)');
async function start() {
  const THREE = await import('three'); const [{ makeEnvironment, makeMaterials }, { scenes }] = await Promise.all([import('./studio.js'), import('./service-scenes.js')]);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; let ratio = Math.min(devicePixelRatio, 1.75);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100); scene.environment = makeEnvironment(r); scene.environmentIntensity = .9;
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 }); scene.add(sun);
  view.append(r.domElement);
  let dirty = 3; const labels = [];
  const ui = {
    out: t => { if (out.textContent !== t) out.textContent = t; },
    label: (t, at) => { const e = document.createElement('span'); e.className = 'tag'; e.textContent = t; e.setAttribute('aria-hidden', 'true'); view.append(e); labels.push([e, at]); return e; },
    seg: (name, opts, cb) => { const d = document.createElement('div'); d.className = 'seg'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', name); opts.forEach(([v, t], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', !i); b.onclick = () => { d.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); cb(v); dirty = 3; }; d.append(b); }); tools.append(d); },
    button: (t, cb) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn line'; b.textContent = t; b.onclick = () => { cb(); dirty = 3; }; tools.append(b); },
    slider: (t, min, max, val, cb, unit) => { const l = document.createElement('label'), i = document.createElement('input'), n = document.createElement('output'); l.className = 'slide'; i.type = 'range'; i.id = 's-' + t.toLowerCase().replace(/\W/g, '-'); i.min = min; i.max = max; i.value = val; const w = () => { n.textContent = unit ? `${i.value} ${unit}` : ''; if (unit) i.setAttribute('aria-valuetext', n.textContent); }; i.oninput = () => { w(); cb(+i.value); dirty = 3; }; w(); l.append(t + ' ', i); if (unit) l.append(n); tools.append(l); },
  };
  const s = scenes[view.dataset.scene]({ scene, M: makeMaterials(), ui }), goal = { ...s.cam }, now = { ...s.cam };
  let W = 1, H = 1; const size = () => { W = view.clientWidth; H = view.clientHeight; r.setPixelRatio(ratio); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = 3; }; const ro = new ResizeObserver(size); ro.observe(view); size();
  let drag = null, last = performance.now(), t = 0, slow = 0, frames = 0, seen = true; const lim = () => goal.pitch = Math.max(.05, Math.min(1.45, goal.pitch));
  view.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); }); view.addEventListener('pointermove', e => { if (!drag) return; goal.yaw -= (e.clientX - drag[0]) * .007; goal.pitch += (e.clientY - drag[1]) * .005; lim(); drag = [e.clientX, e.clientY]; dirty = 3; }); for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, () => drag = null);
  view.addEventListener('keydown', e => { const k = { ArrowLeft: ['yaw', .15], ArrowRight: ['yaw', -.15], ArrowUp: ['pitch', .1], ArrowDown: ['pitch', -.1], '+': ['dist', -1.5], '=': ['dist', -1.5], '-': ['dist', 1.5] }[e.key]; if (!k) return; goal[k[0]] += k[1]; goal.dist = Math.max(9, Math.min(30, goal.dist)); lim(); dirty = 3; e.preventDefault(); });
  const io = new IntersectionObserver(e => seen = e[0].isIntersecting); io.observe(view);
  const step = (dt, still) => { t += dt; const k = still ? 1 : 1 - Math.exp(-dt * 5); for (const q in goal) now[q] += (goal[q] - now[q]) * k; s.update(dt, still ? 99 : t, k, still);
    const yaw = now.yaw + (still ? 0 : Math.sin(t * .22) * .13), d = now.dist * Math.max(1, 1.42 / cam.aspect); cam.position.set(Math.sin(yaw) * Math.cos(now.pitch) * d, now.y + Math.sin(now.pitch) * d, Math.cos(yaw) * Math.cos(now.pitch) * d); cam.lookAt(0, now.y, 0); cam.updateMatrixWorld(); r.render(scene, cam);
    for (const [e, at] of labels) { const p = at().project(cam); e.style.transform = `translate(${(p.x + 1) / 2 * W}px,${(1 - p.y) / 2 * H}px)`; } };
  const frame = n => { const raw = n - last, dt = Math.min(.05, raw / 1000); last = n; if (!seen) return; if (calm.matches) { if (dirty-- > 0) step(.016, true); return; } step(dt, false); if (++frames > 20 && raw < 500) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && ratio > .8) { ratio *= .78; slow = 0; size(); } } };
  window.view3d = { step, r, goal }; view.classList.add('live'); if (!window.holdFrames) r.setAnimationLoop(frame);
}
start().catch(e => { console.warn('3D unavailable, showing still image', e); tools.hidden = true; out.textContent = 'The interactive model needs WebGL, which this browser has turned off. A still image is shown instead.'; });
