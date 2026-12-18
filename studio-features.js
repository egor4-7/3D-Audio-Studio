/* studio-features.js: темы фона, звук аккордов, сохранение MP3 в памяти устройства */
(() => {
'use strict';
const S = window.__studio;
if (!S) { console.error('studio-features: нет window.__studio (правка 2 в index.html не сделана)'); return; }
const { state, audio, showToast, syncUI } = S;
const $ = id => document.getElementById(id);

/* ---- темы фона ---- */
const THEMES = [['lamp','Лампа у деки'],['vinyl-wall','Стена с винилом'],['corner','Уголок коллекционера'],['hall','Вечерний ретро-зал'],['onair','Студия ON AIR']];
const box = document.createElement('div'); box.className = 'drawer-row';
box.innerHTML = '<div class="drawer-label"><span>ТЕМА ФОНА</span></div><div class="theme-grid"></div>' +
  '<div class="drawer-label"><span>ЗАТЕМНЕНИЕ ФОНА</span><span id="lbl-dim">55%</span></div><input type="range" id="rng-dim" min="10" max="90" value="55">';
const grid = box.querySelector('.theme-grid');
function setTheme(t) {
  document.body.dataset.theme = t;
  try { localStorage.setItem('studio_theme', t); } catch (_) {}
  grid.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.theme === t));
}
THEMES.forEach(([id, name]) => {
  const b = document.createElement('button'); b.className = 'btn compact theme-chip'; b.dataset.theme = id; b.textContent = name;
  b.addEventListener('click', () => setTheme(id)); grid.appendChild(b);
});
$('drawer').appendChild(box);
box.querySelector('#rng-dim').addEventListener('input', e => {
  document.documentElement.style.setProperty('--dim', e.target.value / 100); $('lbl-dim').textContent = e.target.value + '%';
});
let saved = 'lamp'; try { saved = localStorage.getItem('studio_theme') || 'lamp'; } catch (_) {}
setTheme(saved);

/* ---- звук аккордов (в исходнике аккорд только подсвечивался) ---- */
const CH = { Am:[110,164.81,220,261.63,329.63], C:[130.81,164.81,196,261.63,329.63], G:[98,123.47,146.83,196,246.94,392],
  Em:[82.41,123.47,164.81,196,246.94,329.63], Dm:[146.83,220,293.66,349.23] };
document.querySelectorAll('.chord-pill').forEach(b => b.addEventListener('click', () => {
  const f = CH[b.dataset.chord]; if (!f) return; const inst = state.instrument;
  f.forEach((fr, i) => setTimeout(() => {
    if (inst === 'piano') { audio.playPianoNote(fr * 2); state.pianoKeyPress[i % 14] = 1; }
    else { audio.pluckGuitarString(fr); state.stringVib[i % 6] = 1; }
  }, i * 35));
}));

/* ---- MP3 переживают перезагрузку (IndexedDB) ---- */
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('studio-db', 1); r.onupgradeneeded = () => r.result.createObjectStore('mp3'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbPut = async (k, v) => { const d = await idb(); return new Promise((a, b) => { const t = d.transaction('mp3', 'readwrite'); t.objectStore('mp3').put(v, k); t.oncomplete = a; t.onerror = () => b(t.error); }); };
const idbGet = async k => { const d = await idb(); return new Promise(r => { const q = d.transaction('mp3').objectStore('mp3').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); };
$('mp3-input').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (f) idbPut(audio.side, { blob: f, name: f.name }).then(() => showToast('MP3 сохранён в памяти устройства')).catch(() => {});
});
(async () => {
  try {
    for (const side of ['A', 'B']) {
      const v = await idbGet(side);
      if (v) { const keep = audio.side; audio.side = side; await audio.loadAudioFile(new File([v.blob], v.name)); audio.side = keep; }
    }
  } catch (e) { console.warn('restore mp3', e); }
  syncUI();
})();
})();
