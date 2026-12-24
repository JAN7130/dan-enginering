// Run after every change: node tools/build.mjs
// 1. Stamps scripts and styles with a version, so returning visitors never get a mix of old and new files.
// 2. Writes one landing page per service from site/services.js.
import { writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { services, stages } from '../site/services.js';
const site = new URL('../site/', import.meta.url), assets = readdirSync(site).filter(f => /\.(js|css)$/.test(f)).sort();
const hash = createHash('sha256'); assets.forEach(f => hash.update(readFileSync(new URL(f, site)))); const v = hash.digest('hex').slice(0, 8);
const stamp = h => h.replace(/(href|src)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"/g, `$1="$2?v=${v}"`).replace(/<script type="importmap">(.*?)<\/script>/s, (_, j) => { const m = JSON.parse(j).imports; for (const k in m) if (k.startsWith('./')) delete m[k]; assets.filter(f => f.endsWith('.js')).forEach(f => m['./' + f] = `./${f}?v=${v}`); return `<script type="importmap">${JSON.stringify({ imports: m })}</script>`; });
const index = stamp(readFileSync(new URL('index.html', site), 'utf8')); writeFileSync(new URL('index.html', site), index);
const cut = (a, b) => { const i = index.indexOf(a); return index.slice(i, index.indexOf(b, i) + b.length); };
const local = h => h.replace(/href="#(?!top|mono)/g, 'href="index.html#').replace(/href="#top"/g, 'href="index.html"');
const symbol = cut('<svg width="0"', '</symbol></svg>'), header = local(cut('<header id="top">', '</header>')), footer = local(cut('<footer', '</footer>')).replace(/<button id="replay".*?<\/button>/, ''), map = cut('<script type="importmap">', '</script>');
const li = a => a.map(x => `<li>${x}</li>`).join('');
services.forEach((s, i) => {
  const next = services[(i + 1) % services.length], dark = s.ink !== '#0A1220';
  writeFileSync(new URL(`${s.slug}.html`, site), stamp(`<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>${s.name} | Dan Enginering</title>
<meta name="description" content="${s.overview}">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@400;500;600&display=swap">
<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="services.css">
<script>try { const t = localStorage.getItem('de-theme'); if (t) document.documentElement.dataset.theme = t; } catch {}</script>
${map}
</head>
<body class="service">
<a class="skip" href="#scope">Skip to content</a>
${symbol}
${header}
<main>
<section class="shero" style="--g:${s.ground};--on:${s.ink};--pin:${s.slug === 'planning' ? '#fff' : '#007BFF'};color-scheme:${dark ? 'dark' : 'light'}">
  <div class="txt"><h1>${s.title}</h1><p>${s.overview}</p><p class="row"><a class="btn" href="index.html#quote" data-service="${s.name}">Enquire about ${s.name}</a></p></div>
  <div class="demo"><div id="view" data-scene="${s.slug}" tabindex="0" role="application" aria-label="${s.sceneTitle}. Interactive 3D model. Arrow keys rotate, plus and minus zoom."><img src="${s.slug}.webp" alt="${s.alt}"></div>
    <div class="ctl"><p><b>${s.sceneTitle}.</b> ${s.sceneText}</p><div id="tools"></div><p id="readout" aria-live="polite"></p></div></div>
</section>
<section id="scope" class="band"><div class="split top"><div><h2>What ${s.name} covers</h2><p class="note">Proposed scope, awaiting company approval.</p></div><ul class="big">${li(s.scope)}</ul></div></section>
<section class="band deep"><div class="head"><h2>How the work runs</h2></div><ol class="method">${s.method.map(m => `<li><h3>${m[0]}</h3><p>${m[1]}</p></li>`).join('')}</ol></section>
<section class="band"><div class="split top"><div><h2>What you receive</h2><ul class="plain">${li(s.deliverables)}</ul></div><div><h2>Why it helps</h2><ul class="plain">${li(s.benefits)}</ul></div></div></section>
<section class="band blue"><div class="head"><h2>Where it fits in the project</h2><p>${s.role}</p></div>
  <div class="life one"><div class="stages">${stages.map(x => `<span>${x}</span>`).join('')}</div>${services.map(x => `<a href="${x.slug}.html" class="${x === s ? 'me' : ''}"${x === s ? ' aria-current="page"' : ''}><b>${x.name}</b><i><u style="left:${x.span[0] * 20}%;width:${(x.span[1] - x.span[0]) * 20}%"></u></i></a>`).join('')}</div>
  <dl class="hand"><div><dt>Starts from</dt><dd>${s.takes}</dd></div><div><dt>Passes on</dt><dd>${s.gives}</dd></div></dl></section>
<section class="band"><div class="split"><img class="ph" src="${s.slug}.webp" alt="" loading="lazy" style="background:${s.ground}"><div><h2>Related projects</h2><p>No projects are listed yet. Completed ${s.name} work will appear here with its location, scope and outcome once the company supplies and approves it.</p><p><a href="index.html#projects">See how a project page could look</a></p></div></div></section>
<section class="band quote"><div class="split"><div><h2>Talk to us about ${s.name}</h2><p>Tell us where the project stands. The request form opens with this service already chosen.</p></div><div><p class="row"><a class="btn" href="index.html#quote" data-service="${s.name}">Enquire about ${s.name}</a><a class="btn line" href="${next.slug}.html">Next: ${next.name}</a></p></div></div></section>
</main>
${footer}
<script type="module" src="common.js"></script>
<script type="module" src="service-view.js"></script>
</body>
</html>
`)); });
console.log('Built', services.length, 'service pages, version', v);
