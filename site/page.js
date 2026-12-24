// Page content and controls. Works without WebGL.
import './common.js';
import { industries, projects, insights, falls } from './content.js';
import { services, stages } from './services.js';
const $ = s => document.querySelector(s), root = document.documentElement;
const press = (box, on) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === on));

// Core services and lifecycle
$('#five').innerHTML = services.map(s => `<li><a href="${s.slug}.html" style="--g:${s.ground};--on:${s.ink}"><img src="${s.slug}.webp" alt="${s.alt}" width="1600" height="1000" loading="lazy"><div><h3>${s.name}</h3><p>${s.role}</p></div></a></li>`).join('');
$('#life').innerHTML = `<div class="stages">${stages.map(x => `<span>${x}</span>`).join('')}</div>` + services.map(s => `<a href="${s.slug}.html"><span><b>${s.name}</b>${s.gives}.</span><i><u style="left:${s.span[0] * 20}%;width:${(s.span[1] - s.span[0]) * 20}%"></u></i></a>`).join('');

$('#indlist').innerHTML = industries.map(i => `<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('');
$('#arts').innerHTML = insights.map(a => `<article><h3>${a[0]}</h3><p>${a[1]}</p><span class="note">${a[2]}</span></article>`).join('');

// Projects
$('#pind').innerHTML = '<option value="">All project types</option>' + [...new Set(projects.map(p => p.industry))].map(i => `<option>${i}</option>`).join('');
$('#plist').innerHTML = projects.map(p => `<article><img src="${p.img}" alt="${p.alt}" width="1600" height="1000" loading="lazy"><div><h3>${p.title}</h3><p>${p.text}</p><dl><dt>Problem</dt><dd>${p.problem}</dd><dt>Answer</dt><dd>${p.answer}</dd>${p.spec.map(s => `<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('')}</dl><p class="note">Example only, ${p.industry.toLowerCase()}</p></div></article>`).join('');
const filter = () => { const q = $('#psearch').value.trim().toLowerCase(), i = $('#pind').value; let n = 0;
  [...$('#plist').children].forEach((el, k) => { const p = projects[k], ok = (!i || p.industry === i) && JSON.stringify([p.title, p.text, p.industry, p.problem, p.answer, p.spec]).toLowerCase().includes(q); el.hidden = !ok; el.style.display = ok ? '' : 'none'; n += ok; }); $('#pnone').hidden = n > 0; };
$('#psearch').oninput = $('#pind').onchange = filter;

// Drain fall diagram. The slope is drawn eight times steeper than real so it can be seen.
$('#fit').innerHTML = `<rect x="0" y="70" width="560" height="270" fill="#75614F"/><rect x="0" y="62" width="560" height="12" fill="#9B8A78"/><path d="M40 74H520V300H40Z" fill="var(--bg)"/>
<line x1="70" x2="490" y1="130" y2="130" stroke="var(--ink)" stroke-dasharray="6 6"/><text x="70" y="118" fill="var(--ink)">Level line</text>
<g id="pipe" style="transform-origin:70px 146px;transition:transform .6s cubic-bezier(.3,.8,.3,1)"><rect x="70" y="132" width="420" height="28" fill="#D5DBE2"/><rect x="70" y="146" width="420" height="10" fill="#0A78FF"/>${[150, 260, 370].map((x, i) => `<circle class="solid" cx="${x}" cy="150" r="6" fill="#75614F" style="animation-delay:${-i * 1.3}s"/>`).join('')}<path d="M210 128v36M350 128v36" stroke="#64748B" stroke-width="5"/></g>
<line id="dl" x1="505" x2="505" y1="130" stroke="var(--link)" stroke-width="3"/><text id="dt" x="498" text-anchor="end" fill="var(--ink)" font-weight="600"></text><text x="280" y="368" text-anchor="middle" fill="var(--soft)">10 m of drain. Slope drawn 8 times steeper than real.</text>`;
$('#fitbtns').innerHTML = Object.entries(falls).map(([k, f]) => `<button data-k="${k}">${f.name}</button>`).join('');
const showFall = b => { const f = falls[b.dataset.k], drop = 420 / f.n * 8; press($('#fitbtns'), b); $('#pipe').style.transform = `rotate(${Math.atan(8 / f.n) * 180 / Math.PI}deg)`; $('#fit').classList.toggle('stuck', b.dataset.k === 'flat'); $('#dl').setAttribute('y2', 130 + drop); $('#dt').setAttribute('y', 130 + drop + 50); $('#dt').textContent = `Fall: ${10000 / f.n} mm`; $('#fittext').textContent = f.text; };
$('#fitbtns').onclick = e => e.target.dataset.k && showFall(e.target); showFall($('#fitbtns [data-k=right]'));

// Quote form
const form = $('#form'), names = ['Your details', 'Your project', 'Check your request']; let step = 1;
$('#q-service').innerHTML = '<option value="">Choose a service</option>' + services.map(s => `<option>${s.name}</option>`).join('') + '<option>Something else</option>';
const d = new Date(); $('#q-date').min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fields = [...form.querySelectorAll('input,select,textarea')];
try { const s = JSON.parse(sessionStorage.getItem('de-quote') || '{}'); fields.forEach(f => { if (s[f.id]) f.value = s[f.id]; }); } catch {}
form.addEventListener('input', () => { try { sessionStorage.setItem('de-quote', JSON.stringify(Object.fromEntries(fields.map(f => [f.id, f.value])))); } catch {} });
const go = (n, focus = true) => { step = n; form.querySelectorAll('fieldset').forEach(f => f.hidden = +f.dataset.step !== n); $('#prog').value = n; $('#stepname').textContent = `Step ${n} of 3: ${names[n - 1]}`; $('#back').hidden = n === 1; $('#next').textContent = n === 3 ? 'Copy request' : 'Continue'; $('#err').textContent = ''; if (focus) $('#stepname').focus();
  if (n === 3) { $('#summary').replaceChildren(...fields.filter(f => f.value).flatMap(f => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = f.name; b.textContent = f.type === 'date' ? new Date(f.value + 'T00:00').toLocaleDateString('en-GB', { dateStyle: 'long' }) : f.value; b.style.overflowWrap = 'anywhere'; return [a, b]; })); } };
const why = f => f.id === 'q-email' ? 'Enter an email address like name@company.co.uk.' : f.id === 'q-desc' ? 'Describe the work in at least 20 characters.' : f.id === 'q-service' ? 'Choose a service, or “Something else”.' : f.id === 'q-date' ? 'Choose a date from today onwards.' : 'Enter your name.';
$('#back').onclick = () => go(step - 1);
form.onsubmit = async e => { e.preventDefault();
  if (step === 3) { const t = [...$('#summary').children].map((x, i) => x.textContent + (i % 2 ? '\n' : ': ')).join(''); try { await navigator.clipboard.writeText(t); $('#next').textContent = 'Copied'; } catch { $('#err').textContent = 'Your browser blocked copying. Select the text above instead.'; } return; }
  const set = fields.filter(f => +f.closest('fieldset').dataset.step === step); set.forEach(f => f.setAttribute('aria-invalid', !f.checkValidity())); const bad = set.find(f => !f.checkValidity());
  if (bad) { $('#err').textContent = why(bad); bad.focus(); } else go(step + 1); };
go(1, false);
