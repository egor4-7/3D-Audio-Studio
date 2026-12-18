  /* ===== studio-vinyl-block: релизы винила + доступ для studio-addon.js ===== */
  const ART = {
    grain(g,s){for(let i=0;i<2600;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*0.07})`;g.fillRect(Math.random()*s,Math.random()*s,1.5,1.5);}},
    cloud(g,x,y,w,c){g.fillStyle=c;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+i*w*0.18,y+Math.sin(i*1.7)*w*0.05,w*0.22,w*0.09,0,0,7);g.fill();}},
    figure(g,x,y,k,c){g.fillStyle=c;g.beginPath();g.arc(x,y-k*2.1,k*0.35,0,7);g.fill();g.fillRect(x-k*0.3,y-k*1.75,k*0.6,k*1.2);g.fillRect(x-k*0.3,y-k*0.55,k*0.22,k*0.55);g.fillRect(x+k*0.08,y-k*0.55,k*0.22,k*0.55);},
    spaced(t){return t.split('').join(' ');},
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
        g.fillStyle='#f3ea5a';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText(ART.spaced('SALT LIGHT'),s/2,s*.16);
        g.font='18px sans-serif';g.fillStyle='#f3ece2';g.fillText(ART.spaced(this.artist),s/2,s*.94);ART.grain(g,s);} },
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
        g.fillStyle='#fff0d0';g.font='18px sans-serif';g.fillText(ART.spaced(this.artist),s*.5,s*.95);ART.grain(g,s);} },
    { title:'PALM HOURS', artist:'COAST CLUB', label:'#e58a52', melody:[196,246.94,293.66,392,349.23,293.66,261.63,220],
      paint(g,s){
        let gr=g.createLinearGradient(0,0,0,s);gr.addColorStop(0,'#e6d985');gr.addColorStop(.55,'#9cc08a');gr.addColorStop(1,'#3d7a6a');g.fillStyle=gr;g.fillRect(0,0,s,s);
        g.fillStyle='#fff3b0';g.beginPath();g.arc(s*.62,s*.38,52,0,7);g.fill();
        ART.cloud(g,s*.1,s*.2,s*.6,'rgba(255,200,120,.6)');
        g.fillStyle='rgba(30,80,70,.55)';g.fillRect(0,s*.58,s,s*.42);
        g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let y=s*.62;y<s;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(s,y);g.stroke();}
        ART.palm(g,-10,s*.15,.35,s*.55,'#1f4d3a');ART.palm(g,s+10,s*.1,Math.PI-.35,s*.55,'#1f4d3a');
        [.28,.4,.52,.64].forEach(x=>ART.figure(g,s*x,s*.86,12,'#1b2f2a'));
        g.fillStyle='#fff3d8';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText(ART.spaced('PALM HOURS'),s/2,s*.5);
        g.font='18px sans-serif';g.fillText(ART.spaced(this.artist),s/2,s*.95);ART.grain(g,s);} }
  ];
  function discTex(c){return makeTex((g,s)=>{const h=s/2;g.fillStyle='#141312';g.fillRect(0,0,s,s);
    for(let r=84;r<h-8;r+=3){g.strokeStyle=(r%6===0)?'rgba(255,236,204,.11)':'rgba(255,255,255,.03)';g.beginPath();g.arc(h,h,r,0,7);g.stroke();}
    g.fillStyle=c;g.beginPath();g.arc(h,h,86,0,7);g.fill();
    g.fillStyle='#1c1612';g.font='bold 20px sans-serif';g.textAlign='center';g.fillText('33 1/3 RPM',h,h-18);
    g.fillStyle='#12100e';g.beginPath();g.arc(h,h,14,0,7);g.fill();});}
  const relTex = COVERS.map(c => ({ sleeve: makeTex(c.paint.bind(c)), disc: discTex(c.label) }));
  let release = 0;

  (function buildRelBar(){
    const st = document.createElement('style');
    st.textContent = '#rel-bar{position:fixed;left:0;right:0;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 96px);z-index:23;display:none;gap:14px;overflow-x:auto;padding:6px 18px;scrollbar-width:none;scroll-snap-type:x mandatory}#rel-bar::-webkit-scrollbar{display:none}.rel-card{position:relative;flex:0 0 118px;height:92px;scroll-snap-align:center;cursor:pointer;opacity:.62;transition:opacity .2s,transform .2s}.rel-card.active{opacity:1;transform:translateY(-3px)}.rel-card .disc{position:absolute;left:34px;top:5px;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,var(--lab) 0 22%,#111 23% 100%)}.rel-card img{position:absolute;left:0;top:6px;width:78px;height:78px;border-radius:2px;box-shadow:0 4px 10px rgba(0,0,0,.55);z-index:1}.rel-card.active img{outline:2px solid var(--accent)}';
    document.head.appendChild(st);
    const relBar = document.createElement('div'); relBar.id = 'rel-bar'; document.body.appendChild(relBar);
    COVERS.forEach((c, i) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; c.paint(cv.getContext('2d'), 512);
      const card = document.createElement('div'); card.className = 'rel-card' + (i === 0 ? ' active' : ''); card.style.setProperty('--lab', c.label);
      card.innerHTML = '<div class="disc"></div><img alt="' + c.title + '" src="' + cv.toDataURL('image/jpeg', .85) + '">';
      card.addEventListener('click', () => {
        release = i; relBar.querySelectorAll('.rel-card').forEach((x, k) => x.classList.toggle('active', k === i));
        if (audio.mode === 'PLAY' && state.instrument === 'vinyl') { audio.stop(); audio.play('vinyl'); }
        showToast(c.title + ' — ' + c.artist);
      });
      relBar.appendChild(card);
    });
    setInterval(() => { relBar.style.display = state.instrument === 'vinyl' ? 'flex' : 'none'; }, 300);
  })();

  window.__studio = { state, audio, showToast, switchInstrument, project };
