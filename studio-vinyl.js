/* studio-vinyl.js: инструмент «Винил» с тремя оригинальными релизами */
(() => {
'use strict';
const S = window.__studio;
if (!S || !S.extra) { console.error('studio-vinyl: нет window.__studio.extra (правки 2 и 3 в index.html не сделаны)'); return; }
const { state, audio, Mat4, boxMesh, cylMesh, drawMesh, createCanvasTexture, projectToScreen, INSTRUMENT_CONFIG, switchInstrument, showToast } = S;
const $ = id => document.getElementById(id);

/* ---- обложки (нарисованы кодом, названия выдуманные) ---- */
const ART = {
  grain(g,s){for(let i=0;i<2600;i++){g.fillStyle='rgba(255,255,255,'+Math.random()*0.07+')';g.fillRect(Math.random()*s,Math.random()*s,1.5,1.5);}},
  cloud(g,x,y,w,c){g.fillStyle=c;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+i*w*0.18,y+Math.sin(i*1.7)*w*0.05,w*0.22,w*0.09,0,0,7);g.fill();}},
  figure(g,x,y,k,c){g.fillStyle=c;g.beginPath();g.arc(x,y-k*2.1,k*0.35,0,7);g.fill();g.fillRect(x-k*0.3,y-k*1.75,k*0.6,k*1.2);g.fillRect(x-k*0.3,y-k*0.55,k*0.22,k*0.55);g.fillRect(x+k*0.08,y-k*0.55,k*0.22,k*0.55);},
  sp(t){return t.split('').join(' ');},
  palm(g,x,y,dir,len,c){g.strokeStyle=c;g.lineWidth=7;g.lineCap='round';for(let i=0;i<7;i++){const a=dir+(i-3)*0.32;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*len*0.6,y+Math.sin(a)*len*0.6-len*0.25,x+Math.cos(a)*len,y+Math.sin(a)*len);g.stroke();}}
};
const COVERS = [
  { title:'SALT LIGHT', artist:'NORTHERN TIDE', label:'#e8d94a', melody:[220,261.63,329.63,293.66,261.63,246.94,196,220],
    paint(g,s){
      let gr=g.createLinearGradient(0,0,0,s*.5);gr.addColorStop(0,'#2f93ad');gr.addColorStop(1,'#bfe3df');g.fillStyle=gr;g.fillRect(0,0,s,s*.5);
      ART.cloud(g,s*.28,s*.15,s*.6,'rgba(255,225,235,.85)');
      gr=g.createLinearGradient(0,s*.5,0,s);gr.addColorStop(0,'#3aa27c');gr.addColorStop(1,'#5a4a2a');g.fillStyle=gr;g.fillRect(0,s*.5,s,s*.5);
      g.fillStyle='#3d2a22';g.fillRect(s*.62,s*.49,s*.3,s*.014);
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;
      for(let y=s*.54;y<s*.92;y+=14){g.beginPath();for(let x=0;x<=s;x+=16)g.lineTo(x,y+Math.sin(x*.05+y)*3);g.stroke();}
      ART.figure(g,s*.5,s*.66,16,'#2a1a1a');
      g.fillStyle='#f3ea5a';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText(ART.sp('SALT LIGHT'),s/2,s*.16);
      g.font='18px sans-serif';g.fillStyle='#f3ece2';g.fillText(ART.sp(this.artist),s/2,s*.94);ART.grain(g,s);} },
  { title:'AMBER FIELDS', artist:'DUST RADIO', label:'#2f8c9a', melody:[174.61,220,261.63,349.23,329.63,261.63,246.94,196],
    paint(g,s){
      let gr=g.createLinearGradient(0,0,0,s*.6);gr.addColorStop(0,'#2c7f93');gr.addColorStop(1,'#f2d9a0');g.fillStyle=gr;g.fillRect(0,0,s,s);
      ART.cloud(g,s*.2,s*.22,s*.7,'rgba(255,240,215,.7)');
      g.fillStyle='#b9781f';g.beginPath();g.moveTo(0,s*.7);g.quadraticCurveTo(s*.55,s*.52,s,s*.64);g.lineTo(s,s);g.lineTo(0,s);g.fill();
      gr=g.createLinearGradient(0,s*.7,0,s);gr.addColorStop(0,'#e0a23c');gr.addColorStop(1,'#8f4318');g.fillStyle=gr;g.fillRect(0,s*.72,s,s*.28);
      g.strokeStyle='#3a2a1a';g.lineWidth=3;g.beginPath();g.moveTo(s*.66,s*.62);g.lineTo(s*.7,s*.4);g.moveTo(s*.74,s*.62);g.lineTo(s*.7,s*.4);g.stroke();
      for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;g.beginPath();g.moveTo(s*.7,s*.4);g.lineTo(s*.7+Math.cos(a)*34,s*.4+Math.sin(a)*34);g.stroke();}
      ART.figure(g,s*.3,s*.74,14,'#223a44');
      g.strokeStyle='rgba(255,235,190,.8)';g.lineWidth=2;g.font='bold 120px sans-serif';g.textAlign='center';g.strokeText('AMBER',s/2,s*.32);
      g.fillStyle='#fff0d0';g.font='18px sans-serif';g.fillText(ART.sp(this.artist),s*.5,s*.95);ART.grain(g,s);} },
  { title:'PALM HOURS', artist:'COAST CLUB', label:'#e58a52', melody:[196,246.94,293.66,392,349.23,293.66,261.63,220],
    paint(g,s){
      let gr=g.createLinearGradient(0,0,0,s);gr.addColorStop(0,'#e6d985');gr.addColorStop(.55,'#9cc08a');gr.addColorStop(1,'#3d7a6a');g.fillStyle=gr;g.fillRect(0,0,s,s);
      g.fillStyle='#fff3b0';g.beginPath();g.arc(s*.62,s*.38,52,0,7);g.fill();
      ART.cloud(g,s*.1,s*.2,s*.6,'rgba(255,200,120,.6)');
      g.fillStyle='rgba(30,80,70,.55)';g.fillRect(0,s*.58,s,s*.42);
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let y=s*.62;y<s;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(s,y);g.stroke();}
      ART.palm(g,-10,s*.15,.35,s*.55,'#1f4d3a');ART.palm(g,s+10,s*.1,Math.PI-.35,s*.55,'#1f4d3a');
      [.28,.4,.52,.64].forEach(x=>ART.figure(g,s*x,s*.86,12,'#1b2f2a'));
      g.fillStyle='#fff3d8';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText(ART.sp('PALM HOURS'),s/2,s*.5);
      g.font='18px sans-serif';g.fillText(ART.sp(this.artist),s/2,s*.95);ART.grain(g,s);} }
];
const discTex = col => createCanvasTexture(512, 512, (g, s) => {
  const h = s / 2; g.fillStyle = '#141312'; g.fillRect(0, 0, s, s);
  for (let r = 84; r < h - 8; r += 3) { g.strokeStyle = (r % 6 === 0) ? 'rgba(255,236,204,.11)' : 'rgba(255,255,255,.03)'; g.beginPath(); g.arc(h, h, r, 0, 7); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.arc(h, h, 86, 0, 7); g.fill();
  g.fillStyle = '#1c1612'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('33 1/3 RPM', h, h - 18);
  g.fillStyle = '#12100e'; g.beginPath(); g.arc(h, h, 14, 0, 7); g.fill();
}).tex;
const TEX = COVERS.map(c => ({ sleeve: createCanvasTexture(512, 512, (g, w) => c.paint(g, w)).tex, disc: discTex(c.label) }));
let release = 0, spin = 0, arm = 0, last = performance.now();

/* ---- 3D-сцена ---- */
S.extra.vinyl = I => {
  const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
  const playing = audio.mode === 'PLAY';
  arm += ((playing ? 1 : 0) - arm) * Math.min(1, dt * 5);
  if (playing) spin += dt * 3.48;
  const T = TEX[release];
  drawMesh(boxMesh, Mat4.scale(I, 3.8, .36, 3.0), [.24,.14,.09,1], null, .25);
  drawMesh(cylMesh, Mat4.scale(Mat4.rotateY(Mat4.translate(I, -.28, .23, .08), spin), 2.34, .08, 2.34), [.82,.80,.76,1], null, .75);
  drawMesh(cylMesh, Mat4.scale(Mat4.rotateY(Mat4.translate(I, -.28, .295, .08), spin), 2.24, .036, 2.24), [1,1,1,1], T.disc, .9);
  drawMesh(cylMesh, Mat4.scale(Mat4.translate(I, -.28, .34, .08), .07, .18, .07), [.9,.88,.84,1], null, .95);
  /* конверт стоит у задней стенки, диск наполовину выглядывает справа */
  drawMesh(cylMesh, Mat4.scale(Mat4.rotateX(Mat4.translate(I, -.72, .85, -1.46), Math.PI / 2), 1.25, .03, 1.25), [.07,.07,.08,1], null, .8);
  drawMesh(cylMesh, Mat4.scale(Mat4.rotateX(Mat4.translate(I, -.72, .85, -1.43), Math.PI / 2), .42, .032, .42), [.85,.62,.32,1], null, .3);
  drawMesh(boxMesh, Mat4.scale(Mat4.translate(I, -1.15, .85, -1.45), 1.3, 1.3, .05), [1,1,1,1], T.sleeve, .35);
  /* тонарм */
  const base = Mat4.translate(I, 1.38, .24, -.96);
  drawMesh(cylMesh, Mat4.scale(base, .36, .16, .36), [.78,.74,.68,1], null, .85);
  const piv = Mat4.rotateY(Mat4.translate(base, 0, .12, 0), -.48 - arm * .56);
  drawMesh(boxMesh, Mat4.scale(Mat4.translate(piv, -.78, .06 - arm * .04, .52), .06, .04, 1.78), [.88,.85,.80,1], null, .95);
  drawMesh(boxMesh, Mat4.scale(Mat4.translate(piv, -1.30, .02 - arm * .05, 1.26), .16, .08, .26), [.15,.14,.13,1], null, .5);
};
INSTRUMENT_CONFIG.vinyl = {
  title: 'ВИНИЛ • 33 RPM',
  overview: { yaw: -.34, pitch: .78, dist: 6.2, target: [0, .1, 0] },
  hotspots: [
    { id: 'v_sleeve', label: 'Конверт', pos3d: [-1.15, 1.55, -1.45], cam: { yaw: -.2, pitch: .45, dist: 3.2, target: [-1.15, .85, -1.4] } },
    { id: 'v_arm', label: 'Тонарм', pos3d: [1.1, .5, -.55], cam: { yaw: -.12, pitch: 1.0, dist: 3.4, target: [.6, .25, -.3] } }
  ]
};

/* ---- звук: мелодия релиза или загруженный MP3, шум иглы ---- */
const _ss = audio.startSynth.bind(audio);
audio.startSynth = function (inst) {
  if (inst !== 'vinyl') return _ss(inst);
  this.stopSynth();
  this.synthTimer = setInterval(() => {
    if (this.mode !== 'PLAY' || !this.ctx) return;
    const f = COVERS[release].melody[this.synthStep++ % 8], t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), s = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); s.type = 'sine'; s.frequency.setValueAtTime(f / 2, t);
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.18, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + .42);
    o.connect(g); s.connect(g); g.connect(this.bassFilter); o.start(t); s.start(t); o.stop(t + .45); s.stop(t + .45);
  }, 420);
};
function toggle() {
  if (audio.mode === 'PLAY') { audio.stop(true); showToast('Игла поднята'); return; }
  const t = audio.tracks[audio.side];
  audio.play(t.buffer || t.url ? 'tape' : 'vinyl'); audio.startTapeHiss();
  showToast('Играет: ' + COVERS[release].title);
}

/* ---- карусель релизов, вкладка, управление ---- */
const row = document.createElement('div'); row.className = 'dock-row'; row.id = 'dock-rel-row'; row.style.display = 'none';
const dock = $('bottom-dock'); dock.insertBefore(row, dock.firstChild);
function pick(i) {
  release = i; row.querySelectorAll('.rel-card').forEach((x, k) => x.classList.toggle('active', k === i));
  const was = audio.mode === 'PLAY'; if (was) audio.stop(false);
  showToast(COVERS[i].title + ' — ' + COVERS[i].artist); if (was) toggle();
}
COVERS.forEach((c, i) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; c.paint(cv.getContext('2d'), 512);
  const card = document.createElement('div'); card.className = 'rel-card' + (i === 0 ? ' active' : ''); card.style.setProperty('--lab', c.label);
  card.innerHTML = '<div class="disc"></div><img alt="' + c.title + '" src="' + cv.toDataURL('image/jpeg', .85) + '">';
  card.addEventListener('click', () => pick(i)); row.appendChild(card);
});
const tab = document.createElement('button'); tab.className = 'inst-tab'; tab.dataset.inst = 'vinyl'; tab.textContent = 'Винил';
const bar = $('switcher-bar'); bar.insertBefore(tab, bar.firstChild);
tab.addEventListener('click', () => switchInstrument('vinyl'));

dock.addEventListener('click', e => {
  if (state.instrument !== 'vinyl') return;
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'btn-play') { e.stopPropagation(); toggle(); }
  else if (b.id === 'btn-secondary') { e.stopPropagation(); pick((release + 1) % COVERS.length); }
  else if (b.id === 'btn-tertiary') { e.stopPropagation(); $('mp3-input').click(); }
}, true);

let down = null; const cv = $('scene');
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointerup', e => {
  if (state.instrument !== 'vinyl' || !down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8; down = null; if (moved) return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = 6.2 / state.dist;
  const pl = projectToScreen([-.28, .3, .08]), sl = projectToScreen([-1.15, .85, -1.45]);
  if (Math.hypot(x - pl.x, y - pl.y) < 80 * k) toggle();
  else if (Math.hypot(x - sl.x, y - sl.y) < 70 * k) pick((release + 1) % COVERS.length);
});

(function ui() {
  const v = state.instrument === 'vinyl';
  row.style.display = v ? 'flex' : 'none';
  if (v) {
    $('status-sub').textContent = COVERS[release].title + ' • ' + COVERS[release].artist + ' • ' + (audio.mode === 'PLAY' ? 'ИГЛА ОПУЩЕНА' : 'ИГЛА ПОДНЯТА');
    $('btn-sec-label').textContent = 'Следующий релиз';
    $('btn-ter-label').textContent = 'Загрузить MP3';
    $('btn-quaternary').style.display = 'none';
  }
  requestAnimationFrame(ui);
})();
})();
