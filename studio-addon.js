(() => {
'use strict';
const S = window.__studio;
if (!S) { console.error('studio-addon: window.__studio не найден (шаг 1 патча не выполнен)'); return; }
const { state, audio, showToast, switchInstrument, project } = S;
const $ = id => document.getElementById(id);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };

let chord = null, rec = null, chunks = [], dest = null, mt = null, bpm = 90, beat = 0, power = true;
const takes = [];
const CHORDS = { Am:[110,164.81,220,261.63,329.63], C:[130.81,164.81,196,261.63,329.63], G:[98,123.47,146.83,196,246.94,392], Em:[82.41,123.47,164.81,196,246.94,329.63], Dm:[146.83,220,293.66,349.23] };
const OPEN = [82.41,110,146.83,196,246.94,329.63];

document.head.appendChild(el('style', '', `
.edge-top-left{max-width:calc(100vw - 20px)}
.edge-top-right{left:10px;right:10px;top:calc(max(10px,env(safe-area-inset-top)) + 40px);gap:6px}
.edge-top-right .pill{flex:1;height:34px}
.edge-inst-strip{top:calc(max(10px,env(safe-area-inset-top)) + 82px)}
.toast{top:calc(max(10px,env(safe-area-inset-top)) + 126px)}
#hs2{position:fixed;inset:0;z-index:12;pointer-events:none}
#dock{position:fixed;left:10px;right:10px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 38px);z-index:23;display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
#dock button,#chord-bar button{border:1px solid var(--hud-border);background:var(--hud-bg);color:var(--hud-text);border-radius:12px;font-weight:700;cursor:pointer}
#dock button{height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;line-height:1.1;padding:0 2px}
#dock button span{font-size:10.5px;white-space:nowrap}
#dock button.on,#chord-bar button.on{background:var(--accent);color:var(--accent-text);border-color:var(--accent)}
#dock button.rec{background:var(--rec);color:#fff;border-color:var(--rec)}
#chord-bar{position:fixed;left:10px;right:10px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 96px);z-index:23;display:none;gap:6px}
#chord-bar button{flex:1;height:38px;font-size:12px}
#rel-bar{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 96px)!important}
.sheet{gap:16px;padding:16px;max-height:86dvh}
.sheet-head{position:sticky;top:-16px;background:var(--panel-bg);padding:6px 0 10px;z-index:2}
.sheet-close{width:36px;height:36px;font-size:14px}
.sheet .btn,.sheet .theme-chip,.sheet .link-btn{width:100%;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 8px;font-size:12.5px;font-weight:700;box-sizing:border-box}
.sheet .grid-2,.sheet .link-row,.sheet .theme-grid{gap:8px}
.sheet .row-slider{gap:6px}
.sheet input[type=range]{height:28px}
.sheet .sec-title{margin-top:4px}
.sec-box{display:flex;flex-direction:column;gap:12px}
.take{display:flex;flex-direction:column;gap:6px;font-size:12px}
.take audio{width:100%;height:36px}
.cache-info{font-size:12px;color:var(--muted);white-space:pre-line;line-height:1.5}
`));

/* ---- переключение инструментов (в исходнике у кнопок не было обработчиков) ---- */
document.querySelectorAll('#switcher-bar .pill').forEach(b => b.addEventListener('click', () => {
  switchInstrument(b.dataset.inst);
  b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}));

/* ---- аккорды ---- */
function strum() {
  const f = chord ? CHORDS[chord] : OPEN, inst = state.instrument;
  f.forEach((fr, i) => setTimeout(() => {
    if (inst === 'piano') { audio.playPianoNote(fr * 2); state.pianoKeyPress[i % 13] = 1; }
    else { audio.pluckGuitarString(fr); state.stringVib[i % 6] = 1; }
  }, i * 35));
}
const chordBar = el('div'); chordBar.id = 'chord-bar';
['Выкл','Am','C','G','Em','Dm'].forEach(n => {
  const b = el('button', '', n === 'Выкл' ? 'Аккорд: выкл' : n); if (n !== 'Выкл') b.style.flex = '.6';
  b.addEventListener('click', () => {
    chord = n === 'Выкл' ? null : n;
    [...chordBar.children].forEach(x => x.classList.toggle('on', x === b));
    if (chord) strum(); else showToast('Аккорд: выкл');
  });
  chordBar.appendChild(b);
});
chordBar.firstChild.style.flex = '1.6'; chordBar.firstChild.classList.add('on');
document.body.appendChild(chordBar);

/* ---- метроном ---- */
function tick() {
  audio.ensureContext(); const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
  o.frequency.value = (beat++ % 4) ? 800 : 1200;
  g.gain.setValueAtTime(.25, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .06);
  o.connect(g); g.connect(audio.masterGain); o.start(); o.stop(c.currentTime + .07);
}
function setMetro(on) { clearInterval(mt); mt = on ? setInterval(tick, 60000 / bpm) : null; beat = 0; if (on) tick(); ui(); }

/* ---- запись дублей ---- */
function toggleRec() {
  audio.ensureContext();
  if (rec) { rec.stop(); return; }
  if (typeof MediaRecorder === 'undefined') { showToast('Запись не поддерживается этим браузером'); return; }
  if (!dest) { dest = audio.ctx.createMediaStreamDestination(); audio.masterGain.connect(dest); }
  chunks = []; rec = new MediaRecorder(dest.stream);
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    const type = rec.mimeType || 'audio/mp4', blob = new Blob(chunks, { type });
    takes.push({ name: 'Дубль ' + (takes.length + 1), url: URL.createObjectURL(blob), ext: /mp4|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm' });
    rec = null; audio.isRecording = false; renderTakes(); ui(); showToast('Дубль сохранён: Настройки → Метроном и запись');
  };
  rec.start(); audio.isRecording = true; ui(); showToast('Запись идёт');
}

/* ---- хотспоты для гитары, Marshall, рояля ---- */
function toggleCable() { audio.cableConnected = !audio.cableConnected; showToast('Кабель 6.3 мм: ' + (audio.cableConnected ? 'подключён' : 'отключён')); }
function togglePower() {
  power = !power; audio.ensureContext();
  audio.masterGain.gain.setTargetAtTime(power ? audio.volume : 0, audio.ctx.currentTime, .02);
  audio.htmlAudio.volume = power ? audio.volume : 0; showToast('Питание: ' + (power ? 'ВКЛ' : 'ВЫКЛ'));
}
const _sv = audio.setVolume.bind(audio);
audio.setVolume = v => { _sv(power ? v : 0); audio.volume = v; };
const HS = {
  guitar: [['Струны', [0,.25,-.55], strum], ['Гриф и аккорды', [0,.2,.7], () => showToast(chord ? 'Аккорд: ' + chord : 'Выберите аккорд внизу')], ['Головка', [0,.2,1.75], () => showToast('Строй: E A D G B E')], ['Разъём 6.3 мм', [.7,.1,-1.0], toggleCable]],
  marshall: [['Вход 6.3 мм', [-.95,.8,-.06], toggleCable], ['Ручки', [0,.85,-.06], () => showToast('Громкость, тембр, басы: в Настройках')], ['Питание', [.92,.8,-.06], togglePower], ['Решётка', [0,.02,.7], () => { audio.setOverdrive(!audio.overdrive); showToast(audio.overdrive ? 'Overdrive ВКЛ' : 'Clean'); }]],
  piano: [['Крышка', [-.2,.7,-.3], () => { state.targetPianoLid = state.targetPianoLid > .5 ? 0 : 1; }], ['Клавиши и аккорды', [0,.4,1.02], strum], ['Педаль', [0,.1,1.0], () => { audio.sustain = !audio.sustain; showToast('Сустейн: ' + (audio.sustain ? 'ВКЛ' : 'ВЫКЛ')); }]]
};
const hs = el('div'); hs.id = 'hs2'; document.body.appendChild(hs);
const hsEls = [];
Object.entries(HS).forEach(([inst, list]) => list.forEach(([label, pos, fn]) => {
  const d = el('div', 'hotspot', '<div class="hotspot-label">' + label + '</div><div class="hotspot-btn">+</div>');
  d.addEventListener('click', e => { e.stopPropagation(); fn(); });
  hs.appendChild(d); hsEls.push([inst, d, pos]);
}));
(function placeHs() {
  const w = innerWidth, h = innerHeight;
  hsEls.forEach(([inst, d, pos]) => {
    const p = inst === state.instrument ? project(pos) : null;
    if (!p || !p.vis) { d.style.display = 'none'; return; }
    d.style.display = 'flex'; d.style.left = Math.max(60, Math.min(w - 60, p.x)) + 'px'; d.style.top = Math.max(150, Math.min(h - 200, p.y - 8)) + 'px';
  });
  requestAnimationFrame(placeHs);
})();

/* ---- нижняя панель (кнопки одного размера) ---- */
const dock = el('div'); dock.id = 'dock';
const mk = fn => { const b = el('button'); b.addEventListener('click', fn); dock.appendChild(b); return b; };
const bPlay = mk(() => { audio.mode === 'PLAY' ? audio.stop() : audio.play(state.instrument); ui(); });
const bMp3 = mk(() => $('btn-load-mp3').click());
const bSide = mk(() => {
  const was = audio.mode === 'PLAY'; if (was) audio.stop();
  audio.side = audio.side === 'A' ? 'B' : 'A'; audio.playOffset = 0; if (was) audio.play(state.instrument);
  ui(); showToast('Сторона ' + audio.side + ': ' + audio.tracks[audio.side].title);
});
const bRec = mk(toggleRec), bMet = mk(() => setMetro(!mt));
document.body.appendChild(dock);

function ui() {
  const p = audio.mode === 'PLAY';
  bPlay.innerHTML = (p ? '■' : '▶') + '<span>' + (p ? 'Стоп' : 'Пуск') + '</span>'; bPlay.classList.toggle('on', p);
  bMp3.innerHTML = '♫<span>MP3</span>';
  bSide.innerHTML = '⇄<span>Сторона ' + audio.side + '</span>';
  bRec.innerHTML = '●<span>' + (rec ? 'Стоп' : 'ЗАП') + '</span>'; bRec.classList.toggle('rec', !!rec);
  bMet.innerHTML = '♩<span>' + (mt ? bpm + ' BPM' : 'Метроном') + '</span>'; bMet.classList.toggle('on', !!mt);
  chordBar.style.display = (state.instrument === 'guitar' || state.instrument === 'piano') ? 'flex' : 'none';
  $('status-dot').classList.toggle('rec', !!rec);
  if ($('s-met')) { $('s-met').textContent = 'Метроном: ' + (mt ? 'ВКЛ' : 'ВЫКЛ'); $('s-rec').textContent = 'Запись: ' + (rec ? 'ИДЁТ' : 'ВЫКЛ'); }
}
setInterval(ui, 300);

/* ---- новые разделы настроек ---- */
const sheet = document.querySelector('#settings-sheet .sheet');
const anchor = [...sheet.querySelectorAll('.sec-title')].find(x => x.textContent.includes('жестами'));
const sec = el('div', 'sec-box', `
<div class="sec-title">Метроном и запись</div>
<div class="row-slider"><label><span>Темп метронома</span><span id="lbl-bpm">90 BPM</span></label><input type="range" id="rng-bpm" min="40" max="200" value="90"></div>
<div class="grid-2"><button type="button" class="btn" id="s-met">Метроном: ВЫКЛ</button><button type="button" class="btn" id="s-rec">Запись: ВЫКЛ</button></div>
<div id="takes"></div>
<div class="sec-title">Офлайн и кэш</div>
<div class="cache-info" id="cache-info">…</div>
<div class="grid-2"><button type="button" class="btn" id="s-chk">Проверить кэш</button><button type="button" class="btn" id="s-clr">Очистить кэш</button></div>`);
sheet.insertBefore(sec, anchor);
$('s-met').addEventListener('click', () => setMetro(!mt));
$('s-rec').addEventListener('click', toggleRec);
$('rng-bpm').addEventListener('input', e => { bpm = +e.target.value; $('lbl-bpm').textContent = bpm + ' BPM'; if (mt) setMetro(true); });
function renderTakes() {
  const box = $('takes'); box.innerHTML = '';
  if (!takes.length) { box.innerHTML = '<div class="cache-info">Дублей пока нет</div>'; return; }
  takes.forEach(t => {
    const r = el('div', 'take', '<span>' + t.name + '</span><audio controls src="' + t.url + '"></audio>');
    const a = el('a', 'link-btn', 'Скачать .' + t.ext); a.href = t.url; a.download = t.name + '.' + t.ext; r.appendChild(a); box.appendChild(r);
  });
}
renderTakes();

/* ---- IndexedDB: MP3 сторон A/B переживают перезагрузку ---- */
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('studio-db', 1); r.onupgradeneeded = () => r.result.createObjectStore('mp3'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbPut = async (k, v) => { const d = await idb(); return new Promise((a, b) => { const t = d.transaction('mp3', 'readwrite'); t.objectStore('mp3').put(v, k); t.oncomplete = a; t.onerror = () => b(t.error); }); };
const idbGet = async k => { const d = await idb(); return new Promise(r => { const q = d.transaction('mp3').objectStore('mp3').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); };
const idbKeys = async () => { const d = await idb(); return new Promise(r => { const q = d.transaction('mp3').objectStore('mp3').getAllKeys(); q.onsuccess = () => r(q.result); q.onerror = () => r([]); }); };
$('mp3-input').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (f) idbPut(audio.side, { blob: f, name: f.name }).then(() => showToast('MP3 сохранён в память устройства')).catch(() => showToast('Не удалось сохранить MP3'));
});
(async () => {
  try {
    for (const side of ['A', 'B']) {
      const v = await idbGet(side);
      if (v) { const keep = audio.side; audio.side = side; await audio.loadAudioFile(new File([v.blob], v.name)); audio.side = keep; }
    }
  } catch (e) { console.warn('restore mp3', e); }
  ui();
})();

/* ---- Service Worker: статус, строгий офлайн, очистка ---- */
const bo = $('btn-offline');
if (localStorage.getItem('studio_strict_offline') === '1') { bo.classList.add('strict-on'); bo.textContent = 'Кэш ВКЛ'; }
if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({ type: 'SET_STRICT_OFFLINE', enabled: localStorage.getItem('studio_strict_offline') === '1' }));
async function cacheInfo() {
  let n = '—', m = 0;
  try { n = (await (await caches.open('studio-v1')).keys()).length; } catch (_) {}
  try { m = (await idbKeys()).length; } catch (_) {}
  const sw = navigator.serviceWorker && navigator.serviceWorker.controller ? 'активен' : 'не активен (откройте по https и обновите страницу)';
  $('cache-info').textContent = 'Service Worker: ' + sw + '\nФайлов в кэше: ' + n + '\nMP3 в памяти: ' + m + ' из 2';
}
$('s-chk').addEventListener('click', cacheInfo);
$('s-clr').addEventListener('click', async () => {
  try { await caches.delete('studio-v1'); const d = await idb(); d.transaction('mp3', 'readwrite').objectStore('mp3').clear(); } catch (_) {}
  showToast('Кэш очищен'); cacheInfo();
});
$('btn-settings').addEventListener('click', cacheInfo);
cacheInfo(); ui();
})();
