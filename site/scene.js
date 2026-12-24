// One renderer drives the opening, the scroll story and the showroom.
import { buildStages as info, WEEKS } from './content.js';
const $ = s => document.querySelector(s), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)');
const endIntro = () => { clearTimeout(window.introFailsafe); root.classList.remove('intro', 'play'); try { sessionStorage.setItem('de-intro', '1'); } catch {} };
$('#skipintro').onclick = endIntro;

async function start() {
  const THREE = await import('three');
  const [{ makeEnvironment, makeMaterials }, { buildSite }, { buildMonogram }] = await Promise.all([import('./studio.js'), import('./building.js'), import('./monogram.js')]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.localClippingEnabled = true; renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 200);
  scene.environment = makeEnvironment(renderer);
  const M = makeMaterials(), machine = buildSite(); scene.add(machine.root);
  const sun = new THREE.DirectionalLight(0xfff4e6, 2); sun.position.set(-8, 15, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 45 }); sun.shadow.normalBias = .03; sun.shadow.bias = -.0005; scene.add(sun);
  const paint = () => machine.setLineColour(root.dataset.theme === 'light' ? 0x0062cc : 0x6fb8ff); paint(); new MutationObserver(paint).observe(root, { attributeFilter: ['data-theme'] });

  const canvas = renderer.domElement, A = $('#mountA'), B = $('#mountB'); let W = 1, H = 1, ratio = Math.min(devicePixelRatio, 1.75), mount;
  const size = () => { W = mount.clientWidth; H = mount.clientHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); cam.aspect = W / H; };
  const attach = m => { if (m !== mount) { mount = m; m.append(canvas); size(); } };
  const ro = new ResizeObserver(() => size()); attach(A); ro.observe(A); ro.observe(B);

  // Named camera set-ups. build is progress through the job, ghost is the blueprint.
  const wide = { hero: { yaw: -.5, pitch: .17, dist: 30, tx: -.2, ty: 3.5, build: .7, ghost: 0, sx: .235, sy: 0, roll: 0 }, draw: { yaw: -.75, pitch: .32, dist: 30, tx: -.2, ty: 2.3, build: 0, ghost: 1, sx: .22, sy: 0, roll: 0 }, done: { yaw: .42, pitch: .24, dist: 35, tx: 0, ty: 2.6, build: 1, ghost: 0, sx: .06, sy: .14, roll: 0 } };
  const tall = { hero: { ...wide.hero, dist: 64, sx: 0, sy: .235 }, draw: { ...wide.draw, dist: 60, sx: 0, sy: .2 }, done: { ...wide.done, dist: 60, sx: 0, sy: .18 } };
  const s = { ...(innerWidth > 820 ? wide : tall).hero }, room = { yaw: -.55, pitch: .28, dist: 25, tx: 0, ty: 2.2, build: 33 / WEEKS, ghost: 0, sx: 0, sy: 0, roll: 0 };
  let heroMode = 'metal', only = null, chosen = null, opening = false, mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; }, ease = t => t * t * (3 - 2 * t), clamp = t => Math.min(1, Math.max(0, t));
  const target = () => {
    const v = innerWidth > 820 ? wide : tall, a = $('#about').offsetTop, end = $('#stage').offsetHeight - innerHeight, y = scrollY;
    let h = v.hero; if (heroMode === 'parts') h = { ...h, build: 1 }; if (heroMode === 'draw') h = { ...h, build: 0, ghost: 1 };
    const t1 = clamp((y - a * .15) / (a * .75)), t2 = clamp((y - a - innerHeight * .25) / (end - a - innerHeight * .25) * 1.12);
    if (!t2) return mix(h, v.draw, ease(t1)); const m = mix(v.draw, v.done, ease(t2)); m.build = t2; m.ghost = clamp(1 - t2 * 1.5); return m;
  };

  const keys = Object.keys(info), stageAt = w => keys.filter(k => info[k].from <= w).pop() || keys[0], week = b => Math.round(b * WEEKS);
  const labels = $('#labels'), tag = document.createElement('p'); tag.className = 'clock'; labels.append(tag);
  const clock = b => { const w = week(b); return `Week ${w}: ${w >= WEEKS ? 'handed over' : info[stageAt(w)].name.toLowerCase()}`; };
  const pins = keys.map(id => { const e = document.createElement('button'); e.className = 'pinpt'; e.setAttribute('aria-label', info[id].name); e.onclick = () => choose(id); B.append(e); return [id, e]; });
  const place = (id, el) => { const p = machine.point(info[id].at).project(cam); el.style.transform = `translate(${(p.x + 1) / 2 * W}px,${(1 - p.y) / 2 * H}px)`; };
  const t = new THREE.Vector3();
  const look = (c, sway) => {
    const yaw = c.yaw + sway, cp = Math.cos(c.pitch + (sway ? my * .08 : 0)); t.set(c.tx, c.ty, 0);
    cam.position.set(Math.sin(yaw) * cp, Math.sin(c.pitch + (sway ? my * .08 : 0)), Math.cos(yaw) * cp).multiplyScalar(c.dist).add(t); cam.lookAt(t); cam.rotateZ(c.roll);
    cam.setViewOffset(W, H, -c.sx * W, c.sy * H, W, H); cam.updateMatrixWorld();
  };

  // Site viewer controls
  let goal = { ...room }, playing = false;
  const cams = { iso: [-.55, .28, 25, 0, 2.2], front: [0, .12, 25, 0, 2.2], above: [-.35, 1.05, 27, 0, 1], trench: [-.35, .42, 13, -1, .2] };
  const press = (q, on) => document.querySelectorAll(q).forEach(b => b.setAttribute('aria-pressed', b === on)), slider = $('#explode');
  const setCam = k => { [goal.yaw, goal.pitch, goal.dist, goal.tx, goal.ty] = cams[k]; };
  const mark = id => { document.querySelectorAll('#partlist button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); pins.forEach(([k, e]) => e.setAttribute('aria-pressed', k === id)); if (id === chosen) return; chosen = id; const i = info[id]; $('#partinfo').innerHTML = `<h3>${i.name}</h3><p class="note">Weeks ${i.from} to ${i.to}</p><p>${i.text}</p><p><b>On the project manager's list</b></p><ul>${i.checks.map(c => `<li>${c}</li>`).join('')}</ul>`; };
  const setWeek = (w, id) => { goal.build = w / WEEKS; slider.value = w; const c = clock(goal.build); slider.setAttribute('aria-valuetext', c); $('#week').textContent = c; mark(id || stageAt(w)); };
  const layer = v => { only = v === 'all' ? null : v; press('[data-layer]', $(`[data-layer=${v}]`)); };
  const play = on => { playing = on; $('#play').textContent = on ? 'Pause' : 'Play the build'; };
  function choose(id) { play(false); const i = info[id]; setWeek(i.show, id); layer(i.layer || 'all'); [goal.yaw, goal.pitch, goal.dist, goal.tx, goal.ty] = i.cam; }
  $('#partlist').innerHTML = keys.map(id => `<button data-id="${id}" aria-pressed="false">${info[id].name}</button>`).join('');
  $('#partlist').onclick = e => e.target.dataset.id && choose(e.target.dataset.id); slider.max = WEEKS; setWeek(33);
  slider.oninput = e => { play(false); setWeek(+e.target.value); };
  $('#play').onclick = () => { if (playing) return play(false); if (goal.build >= 1) { setWeek(0); if (!calm.matches) roomNow.build = 0; } layer('all'); setCam('iso'); if (calm.matches) return setWeek(WEEKS); play(true); };
  document.querySelectorAll('[data-layer]').forEach(b => b.onclick = () => layer(b.dataset.layer));
  document.querySelectorAll('[data-cam]').forEach(b => b.onclick = () => setCam(b.dataset.cam));
  const zoom = k => goal.dist = Math.min(40, Math.max(8, goal.dist * (k > 0 ? .82 : 1.22)));
  document.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => zoom(+b.dataset.zoom));
  $('[data-reset]').onclick = () => { play(false); goal = { ...room }; layer('all'); setWeek(33); };
  let drag = null;
  B.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = [e.clientX, e.clientY]; B.setPointerCapture(e.pointerId); });
  B.addEventListener('pointermove', e => { if (!drag) return; goal.yaw -= (e.clientX - drag[0]) * .008; goal.pitch = Math.max(.02, Math.min(1.4, goal.pitch + (e.clientY - drag[1]) * .006)); drag = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) B.addEventListener(n, () => drag = null);
  B.addEventListener('keydown', e => { const k = { ArrowLeft: ['yaw', .15], ArrowRight: ['yaw', -.15], ArrowUp: ['pitch', .1], ArrowDown: ['pitch', -.1] }[e.key]; if (k) { goal[k[0]] += k[1]; goal.pitch = Math.max(.02, Math.min(1.4, goal.pitch)); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoom(1); if (e.key === '-') zoom(-1); });
  document.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { heroMode = b.dataset.hero; press('[data-hero]', b); });

  // Render loop: only runs work while a 3D view is on screen
  let last = performance.now(), time = 0, slow = 0, frames = 0, tl = null; const roomNow = { ...room };
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000), raw = now - last; last = now;
    const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect(), inB = rb.top < innerHeight && rb.bottom > 0, inA = $('#stage').getBoundingClientRect().bottom > 0;
    if (!inA && !inB) return;
    const still = calm.matches; time += still ? 0 : dt; const k = still ? 1 : 1 - Math.exp(-dt * 5);
    if (opening) { attach(A); }
    else if (inB && !inA) {
      attach(B); if (playing) { const b = Math.min(1, goal.build + dt / 20); setWeek(b * WEEKS); slider.value = Math.round(b * WEEKS); if (b >= 1) play(false); }
      for (const q in goal) roomNow[q] += (goal[q] - roomNow[q]) * k; look({ ...roomNow, dist: roomNow.dist * Math.max(1, 1.45 / cam.aspect) }, 0); machine.update({ ...roomNow, dt: still ? 0 : dt, only, k });
      pins.forEach(([id, e]) => { place(id, e); e.style.visibility = roomNow.build * WEEKS >= info[id].from + 1 ? '' : 'hidden'; });
    } else {
      attach(A); const g = target(); for (const q in g) s[q] += (g[q] - s[q]) * k;
      look(s, still ? .0001 : Math.sin(time * .2) * .1 + mx * .16); machine.update({ ...s, dt: still ? 0 : dt });
      const on = scrollY > $('#about').offsetTop + innerHeight * .3; labels.style.opacity = on ? 1 : 0; if (on) tag.textContent = clock(s.build);
    }
    cam.updateProjectionMatrix(); renderer.render(scene, cam);
    // Drop resolution on devices that cannot keep up
    if (++frames > 20 && raw < 500) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && ratio > .8) { ratio *= .78; slow = 0; size(); } }
  }

  function playIntro() {
    const mono = buildMonogram(M), G = window.gsap; scene.add(mono.group); mono.group.scale.setScalar(.03); machine.root.visible = false; opening = true;
    const c = { yaw: -.5, pitch: .22, dist: 15, tx: 0, sx: 0, sy: .045, roll: 0, ty: 0, draw: 0, ghost: 1, build: 0, m: 0, light: 0 };
    mono.dims.forEach(d => d.material.opacity = 0); mono.group.children.forEach(m => m.isMesh && m.userData.home && (m.visible = false));
    root.classList.add('play'); scrollTo(0, 0);
    const done = () => { if (!opening) return; opening = false; tl.kill(); scene.remove(mono.group); machine.root.visible = true; Object.assign(s, target()); scene.environmentIntensity = 1; G.set('.reveal span,.opening', { clearProps: 'all' }); endIntro(); };
    const hero = (innerWidth > 820 ? wide : tall).hero, narrow = Math.max(1, 1.1 / cam.aspect);
    tl = G.timeline({ onUpdate() { look({ ...c, dist: c.dist * (c.m ? 1 : narrow) }, 0); mono.lines.geometry.setDrawRange(0, c.draw * mono.count | 0); scene.environmentIntensity = .25 + .75 * c.light; if (c.m) machine.update({ build: c.build, ghost: c.ghost, dt: .016 }); }, onComplete: done });
    tl.to(c, { light: 1, duration: 1.8, ease: 'power1.in' }, 0).to(c, { yaw: -.12, pitch: .06, dist: 12.6, duration: 2.5, ease: 'power2.out' }, 0);
    ['spine', 'bow', 'top', 'foot', 'pin'].forEach((id, i) => { const m = mono.parts[id], u = m.userData, at = i * .2; m.position.copy(u.from); m.rotation.set(...u.rot);
      tl.set(m, { visible: true }, at).from(m.scale, { x: .01, y: .01, z: .01, duration: .4 }, at).to(m.rotation, { x: 0, y: 0, z: 0, duration: 1.35, ease: 'power3.inOut' }, at).to(m.position, { x: u.home.x, y: u.home.y, z: u.home.z, duration: 1.45, ease: 'power4.inOut' }, at + .05); });
    tl.to(c, { draw: 1, duration: 1.1, ease: 'power1.inOut' }, .5).to(mono.dims.map(d => d.material), { opacity: 1, duration: .3, stagger: .15 }, 1.0)
      .to([mono.lines.material, ...mono.dims.map(d => d.material)], { opacity: 0, duration: .35 }, 2.15)
      .fromTo('.reveal span', { yPercent: 0, y: '110%' }, { y: '0%', duration: .6, ease: 'power3.out' }, 1.95)
      .to(c, { yaw: .28, duration: .9, ease: 'power1.inOut' }, 2.2)
      // Pull back: the logo leaves for the header as the machine is drawn, then turns to metal
      .to('.reveal span', { y: '-110%', duration: .4, ease: 'power2.in' }, 2.95)
      .to(mono.group.scale, { x: .0001, y: .0001, z: .0001, duration: .5, ease: 'power3.in' }, 2.95)
      .to(mono.group.position, { x: -3.6, y: 3, duration: .5, ease: 'power2.in' }, 2.95)
      .add(() => { machine.root.visible = true; c.m = 1; Object.assign(c, { yaw: -1.1, ty: hero.ty, dist: hero.dist * .72, sx: hero.sx * .5, sy: hero.sy }); }, 3.3)
      .to(c, { yaw: hero.yaw, pitch: hero.pitch, dist: hero.dist, sx: hero.sx, tx: hero.tx, duration: 1.3, ease: 'power2.out' }, 3.31)
      .to('.opening', { opacity: 0, duration: .8 }, 3.35).to(c, { build: hero.build, duration: 1.3, ease: 'power1.out' }, 3.35).to(c, { ghost: 0, duration: .7 }, 3.9)
      .add(() => { root.classList.remove('intro'); }, 3.55);
    clearTimeout(window.introFailsafe);
    $('#skipintro').onclick = () => { c.m = 0; done(); }; const any = e => { if (opening && root.classList.contains('intro') && (e.type !== 'keydown' || e.key === 'Escape')) { c.m = 0; done(); } }; for (const n of ['wheel', 'touchmove', 'keydown']) addEventListener(n, any, { passive: true, once: n !== 'keydown' });
  }
  $('#replay').onclick = () => { if (calm.matches || !window.gsap) return scrollTo(0, 0); root.style.scrollBehavior = 'auto'; scrollTo(0, 0); root.style.scrollBehavior = ''; root.classList.add('intro'); playIntro(); };

  await document.fonts?.ready;
  if (root.classList.contains('intro') && window.gsap && scrollY < 10) playIntro(); else endIntro();
  window.de3d = { frame, s, room: goal, now: roomNow, get tl() { return tl; } }; // used by tests
  if (!window.holdFrames) renderer.setAnimationLoop(frame);
}
start().catch(e => { console.warn('3D unavailable, showing still image', e); root.classList.add('no3d'); endIntro(); $('#replay').hidden = true;
  $('#partlist').innerHTML = ''; $('#partinfo').innerHTML = Object.values(info).map(i => `<p><b>${i.name}, weeks ${i.from} to ${i.to}.</b> ${i.text}</p>`).join(''); document.querySelectorAll('.tools,.hero .seg').forEach(x => x.hidden = true); });
