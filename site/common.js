// Header, menus and theme, shared by every page.
const $ = s => document.querySelector(s), root = document.documentElement;
const menu = $('#menu'), nav = $('#nav'), drop = $('#svc'), list = $('#svclist');
const setDrop = o => { drop.setAttribute('aria-expanded', o); list.classList.toggle('open', o); };
const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; if (!o) setDrop(false); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
drop.onclick = () => setDrop(drop.getAttribute('aria-expanded') !== 'true');
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
document.addEventListener('click', e => e.target.closest('.drop') || setDrop(false));
$('.drop').addEventListener('focusout', e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setDrop(false); });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (list.classList.contains('open')) { setDrop(false); drop.focus(); } else if (nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
const onScroll = () => $('header').classList.toggle('on', scrollY > 30); addEventListener('scroll', onScroll, { passive: true }); onScroll();
const themeName = () => $('#theme').textContent = root.dataset.theme === 'light' ? 'Dark theme' : 'Light theme';
$('#theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; try { localStorage.setItem('de-theme', root.dataset.theme); } catch {} };
new MutationObserver(themeName).observe(root, { attributeFilter: ['data-theme'] }); themeName();
// "Enquire" links carry the chosen service to the quote form
document.addEventListener('click', e => { const a = e.target.closest('[data-service]'); if (!a) return; const v = a.dataset.service, f = $('#q-service'); if (f) f.value = v;
  try { const s = JSON.parse(sessionStorage.getItem('de-quote') || '{}'); s['q-service'] = v; sessionStorage.setItem('de-quote', JSON.stringify(s)); } catch {} });
