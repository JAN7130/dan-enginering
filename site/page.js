// Page content and controls. Works without WebGL.
import './common.js';
import { industries, projects, insights, fits } from './content.js';
import { services, stages } from './services.js';
const $ = s => document.querySelector(s), root = document.documentElement;
const press = (box, on) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === on));

// Core services and lifecycle
$('#five').innerHTML = services.map(s => `<li><a href="${s.slug}.html" style="--g:${s.ground};--on:${s.ink}"><img src="${s.slug}.webp" alt="${s.alt}" width="1600" height="1000" loading="lazy"><div><h3>${s.name}</h3><p>${s.role}</p></div></a></li>`).join('');
$('#life').innerHTML = `<div class="stages">${stages.map(x => `<span>${x}</span>`).join('')}</div>` + services.map(s => `<a href="${s.slug}.html"><span><b>${s.name}</b>${s.gives}.</span><i><u style="left:${s.span[0] * 20}%;width:${(s.span[1] - s.span[0]) * 20}%"></u></i></a>`).join('');

$('#indlist').innerHTML = industries.map(i => `<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('');
$('#arts').innerHTML = insights.map(a => `<article><h3>${a[0]}</h3><p>${a[1]}</p><span class="note">${a[2]}</span></article>`).join('');

// Projects
$('#pind').innerHTML = '<option value="">All industries</option>' + [...new Set(projects.map(p => p.industry))].map(i => `<option>${i}</option>`).join('');
$('#plist').innerHTML = projects.map(p => `<article><img src="${p.img}" alt="${p.alt}" width="1600" height="1000" loading="lazy"><div><h3>${p.title}</h3><p>${p.text}</p><dl><dt>Problem</dt><dd>${p.problem}</dd><dt>Answer</dt><dd>${p.answer}</dd>${p.spec.map(s => `<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('')}</dl><p class="note">Example only, ${p.industry.toLowerCase()}</p></div></article>`).join('');
const filter = () => { const q = $('#psearch').value.trim().toLowerCase(), i = $('#pind').value; let n = 0;
  [...$('#plist').children].forEach((el, k) => { const p = projects[k], ok = (!i || p.industry === i) && JSON.stringify([p.title, p.text, p.industry, p.problem, p.answer, p.spec]).toLowerCase().includes(q); el.hidden = !ok; el.style.display = ok ? '' : 'none'; n += ok; }); $('#pnone').hidden = n > 0; };
$('#psearch').oninput = $('#pind').onchange = filter;

// Tolerance diagram: 1 unit of µm = 3.4 px
const Y = u => 190 - u * 3.4, fitSvg = $('#fit');
fitSvg.innerHTML = `<g stroke="var(--rule)">${[-20, 0, 20, 40].map(u => `<line x1="70" x2="540" y1="${Y(u)}" y2="${Y(u)}"/>`).join('')}</g><g fill="var(--soft)" text-anchor="end">${[-20, 20, 40].map(u => `<text x="60" y="${Y(u) + 5}">${u > 0 ? '+' : '−'}${Math.abs(u)}</text>`).join('')}<text x="60" y="${Y(0) + 5}">25 mm</text></g>
<line x1="70" x2="540" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="2"/>
<rect x="110" width="180" y="${Y(21)}" height="${21 * 3.4}" fill="var(--edge)"/><text x="200" y="${Y(10.5) + 5}" text-anchor="middle" fill="var(--bg)">Hole, 0 to +21</text>
<rect id="sh" x="320" width="180" fill="#007BFF"/><text id="sht" x="410" text-anchor="middle" fill="#0A1220"></text>
<text x="200" y="350" text-anchor="middle" fill="var(--soft)">Hole size allowed</text><text x="410" y="350" text-anchor="middle" fill="var(--soft)">Shaft size allowed</text><text x="540" y="24" text-anchor="end" fill="var(--soft)">Difference from 25 mm, in µm</text>`;
$('#fitbtns').innerHTML = Object.entries(fits).map(([k, f]) => `<button data-k="${k}">${f.name}</button>`).join('');
const sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
const showFit = b => { const f = fits[b.dataset.k], [lo, hi] = f.shaft, r = $('#sh'); press($('#fitbtns'), b); r.setAttribute('y', Y(hi)); r.setAttribute('height', (hi - lo) * 3.4); const t = $('#sht'); t.setAttribute('y', Y((lo + hi) / 2) + 5); t.textContent = `Shaft, ${sg(lo)} to ${sg(hi)}`; $('#fittext').textContent = `${f.code}. ${f.text}`; };
$('#fitbtns').onclick = e => e.target.dataset.k && showFit(e.target); showFit($('#fitbtns button'));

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
