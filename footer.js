(function(){
  var b=document.body,t=document.getElementById('flToggle'),l=document.getElementById('flLabel'),d=document.getElementById('flDark'),tc=document.getElementById('flTorch');
  if(!t)return;
  var x=innerWidth/2,y=innerHeight/2,tx=x,ty=y,raf=0;
  function paint(){x+=(tx-x)*.25;y+=(ty-y)*.25;d.style.setProperty('--fx',x+'px');d.style.setProperty('--fy',y+'px');tc.style.setProperty('--fx',x+'px');tc.style.setProperty('--fy',y+'px');
    raf=(Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)?requestAnimationFrame(paint):0;}
  function move(e){tx=e.clientX;ty=e.clientY;if(!raf)raf=requestAnimationFrame(paint);}
  addEventListener('pointermove',move,{passive:true});
  addEventListener('pointerdown',move,{passive:true});
  function set(off){b.classList.toggle('lights-off',off);t.setAttribute('aria-pressed',off);
    t.setAttribute('aria-label',off?'Turn lights on':'Turn lights off');l.textContent=off?'Lights off':'Lights on';
    try{localStorage.setItem('lights',off?'off':'on')}catch(e){}}
  t.addEventListener('click',function(){set(!b.classList.contains('lights-off'))});
  set(false);paint();
})();


/* ---- 3D flashlight (three.js), adapted from the 21st.dev 3d-flashlight-portfolio concept ---- */
(function(){
  var cv=document.getElementById('fl3d');
  if(!cv||matchMedia('(pointer:coarse)').matches)return;
  import('https://unpkg.com/three@0.160.0/build/three.module.js').then(function(THREE){
    var r;try{r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
    document.body.classList.add('fl-has3d');
    r.setPixelRatio(Math.min(devicePixelRatio,2));
    var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100);cam.position.z=10;
    sc.add(new THREE.AmbientLight(0xffffff,1.6));
    var k=new THREE.DirectionalLight(0xffffff,3);k.position.set(4,6,8);sc.add(k);
    var rl=new THREE.DirectionalLight(0x93c5fd,1.8);rl.position.set(-6,-3,4);sc.add(rl);
    var P=new THREE.Group();sc.add(P);
    function M(c,m,ro){return new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:ro})}
    var body=M(0x3a4050,.6,.3),grip=M(0x111318,.6,.5),ti=M(0xe2e8f0,.9,.2),cu=M(0xcbd5e1,.9,.25);
    var em=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:4});
    function add(g,m,p,ro){var s=new THREE.Mesh(g,m);s.position.set(p[0],p[1],p[2]);if(ro)s.rotation.set(ro[0],ro[1],ro[2]);P.add(s);return s}
    var H=Math.PI/2;
    add(new THREE.CylinderGeometry(.185,.165,.16,32),body,[0,0,-.82],[H,0,0]);
    add(new THREE.CylinderGeometry(.18,.18,.86,32),body,[0,0,-.32],[H,0,0]);
    for(var i=0;i<11;i++)add(new THREE.TorusGeometry(.184,.012,8,28),grip,[0,0,-.66+i*.064]);
    add(new THREE.CylinderGeometry(.195,.185,.2,32),ti,[0,0,.2],[H,0,0]);
    add(new THREE.CylinderGeometry(.295,.198,.36,36),body,[0,0,.48],[H,0,0]);
    add(new THREE.TorusGeometry(.296,.014,10,36),cu,[0,0,.65]);
    add(new THREE.CylinderGeometry(.31,.298,.12,36,1,true),ti,[0,0,.72],[H,0,0]);
    add(new THREE.SphereGeometry(.095,20,20),em,[0,0,.66]);
    function beam(rad,len,op){
      var u={uC:{value:new THREE.Color(0xffffff)},uO:{value:op}};
      var m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
        vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
        fragmentShader:'uniform vec3 uC;uniform float uO;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){float l=pow(1.-vUv.y,1.35);float f=pow(abs(dot(normalize(vN),normalize(vV))),1.75);gl_FragColor=vec4(uC,l*f*uO);}'});
      var s=new THREE.Mesh(new THREE.CylinderGeometry(rad,.28,len,40,1,true),m);
      s.rotation.x=H;s.position.z=.77+len/2;P.add(s);return s}
    beam(2.4,6,.5);beam(1.1,5.5,.4);
    function size(){r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
    size();addEventListener('resize',size);
    var mx=innerWidth/2,my=innerHeight/2,pos=new THREE.Vector3(1.6,-1.2,3),aim=new THREE.Vector3();
    addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
    var hH=Math.tan(THREE.MathUtils.degToRad(40)/2)*10;
    function loop(){
      requestAnimationFrame(loop);
      if(!document.body.classList.contains('lights-off'))return;
      var hW=hH*innerWidth/innerHeight,nx=mx/innerWidth*2-1,ny=-(my/innerHeight)*2+1;
      var ta=new THREE.Vector3(nx*hW,ny*hH,0);
      var tb=new THREE.Vector3(THREE.MathUtils.clamp(ta.x+(nx>.3?-1.5:1.5),-hW+.9,hW-.9),THREE.MathUtils.clamp(ta.y+(ny<-.35?1.2:-1.2),-hH+.7,hH-.7),3.2);
      aim.lerp(ta,.2);pos.lerp(tb,.18);
      P.position.copy(pos);P.lookAt(aim);
      r.render(sc,cam);
    }
    loop();
  }).catch(function(){});
})();


/* ---- Contact form -> Gmail compose, prefilled ---- */
(function(){
  var f=document.getElementById('ftForm');if(!f)return;
  var TO='khentandreitenchavezwork@gmail.com',err=document.getElementById('ftErr');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var co=(f.company?f.company.value.trim():''),em=f.email.value.trim(),fb=(f.facebook?f.facebook.value.trim():''),msg=f.message.value.trim();if(fb)msg='Facebook: '+fb+'\n\n'+msg;if(!co){err.textContent='Please enter your company name.';f.company.focus();return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){err.textContent='Please enter a valid email.';f.email.focus();return}
    if(!msg){err.textContent='Please write a message.';f.message.focus();return}
    err.textContent='';
    var su='Internship Inquiry from '+co,body='Company: '+co+'\nFrom: '+em+'\n\n'+msg;
    var url='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(TO)+'&su='+encodeURIComponent(su)+'&body='+encodeURIComponent(body);
    var btn=f.querySelector('.ft-send'),lab=btn.lastChild;btn.disabled=true;var prev=lab.textContent;lab.textContent='Sending...';
    function fallback(){var w=window.open(url,'_blank');if(w){try{w.opener=null}catch(x){}}else location.href='mailto:'+TO+'?subject='+encodeURIComponent(su)+'&body='+encodeURIComponent(body)}
    fetch('https://ntfy.sh/ojt-khent-9x4k26',{method:'POST',headers:{Title:'New OJT Inquiry (Khent)',Priority:'high'},body:'Company: '+co+'\nEmail: '+em+'\n\n'+msg}).catch(function(){});fetch('https://wszebusbgqmowertoxbv.supabase.co/rest/v1/ojt_inquiries',{method:'POST',headers:{'Content-Type':'application/json',apikey:'sb_publishable_Nm19C97K3dlalDZZwSePQQ_O5hpMvN1',Authorization:'Bearer sb_publishable_Nm19C97K3dlalDZZwSePQQ_O5hpMvN1',Prefer:'return=minimal'},body:JSON.stringify({recipient:'khent',company:co,email:em,message:msg})}).catch(function(){});try{var iq=JSON.parse(localStorage.getItem('ojt_inquiries')||'[]');iq.unshift({id:Date.now(),to:'khent',company:co,email:em,message:msg,at:new Date().toISOString(),read:false});localStorage.setItem('ojt_inquiries',JSON.stringify(iq))}catch(x){}if(window.Notification&&Notification.permission==='granted'){new Notification('New Internship Inquiry',{body:co+' ('+em+')'})}fetch('https://formsubmit.co/ajax/'+TO,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({company:co,name:co,email:em,message:msg,_subject:su,_replyto:em,_captcha:'false',_template:'table'})})
    .then(function(r){return r.json()}).then(function(d){
      if(d.success==='true'||d.success===true){f.reset();err.style.color='#86efac';err.textContent='I’ve already sent my inquiry to your inbox. Thank you so much for the internship opportunity! I truly appreciate your consideration, and I would be grateful for the chance to learn, gain valuable experience, and contribute to your team.'}
      else{console.warn('FormSubmit:',d.message);throw 0}
    }).catch(function(){err.style.color='#fca5a5';err.textContent='Could not send directly. Opening Gmail instead...';fallback()})
    .finally(function(){btn.disabled=false;lab.textContent=prev});
  });
})();

/* ---- Yes/No confirmation before opening contact links ---- */
(function(){
  var back=document.getElementById('cdBack'),txt=document.getElementById('cdText'),yes=document.getElementById('cdYes'),no=document.getElementById('cdNo'),pending=null,last=null;
  if(!back)return;
  function close(){back.classList.remove('show');setTimeout(function(){back.hidden=true},200);pending=null;if(last)last.focus()}
  var IC={tel:'<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/></svg>',
    mail:'<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>',
    web:'<svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>'};
  var $=function(i){return document.getElementById(i)};
  document.querySelectorAll('.ft a[href]').forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();pending=a;last=a;
      var h=a.getAttribute('href'),t,ti,tx,tg;
      if(h.indexOf('tel:')===0){t='tel';ti='Place a call?';tx='You are about to place a phone call to the number below. Would you like to proceed?';tg=a.textContent.replace(/^[^:]*:\s*/,'').trim();$('cdEyebrow').textContent='Phone'}
      else if(h.indexOf('mailto:')===0){t='mail';ti='Compose an email?';tx='You are about to open your email application to write to the address below. Would you like to proceed?';tg=h.slice(7);$('cdEyebrow').textContent='Email'}
      else{t='web';var n=a.querySelector('b').textContent;ti='Visit '+n+'?';tx='You are about to leave this page and open the profile below in a new tab. Would you like to proceed?';tg=a.querySelector('small').textContent;$('cdEyebrow').textContent='External link'}
      $('cdIco').innerHTML=IC[t];$('cdTitle').textContent=ti;txt.textContent=tx;$('cdTarget').textContent=tg;
      back.hidden=false;requestAnimationFrame(function(){back.classList.add('show');yes.focus()});
    });
  });
  yes.addEventListener('click',function(){var a=pending;close();if(!a)return;var h=a.href;if(a.target==='_blank')window.open(h,'_blank','noopener');else location.href=h});
  no.addEventListener('click',close);
  back.addEventListener('click',function(e){if(e.target===back)close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden)close()});
})();


document.getElementById('cdX')&&document.getElementById('cdX').addEventListener('click',function(){document.getElementById('cdNo').click()});

/* ---- Dialog page 2: QR code ---- */
(function(){
  var back=document.getElementById('cdBack');if(!back)return;
  var p1=document.getElementById('cdP1'),p2=document.getElementById('cdP2'),pv=document.getElementById('cdPrev'),nx=document.getElementById('cdNext'),d1=document.getElementById('cdD1'),d2=document.getElementById('cdD2'),qr=document.getElementById('cdQr'),tg2=document.getElementById('cdTarget2');
  var lib=null,page=1;
  function load(){return lib||(lib=new Promise(function(ok,no){if(window.qrcode)return ok();var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
  function show(n){page=n;p1.hidden=n!==1;p2.hidden=n!==2;pv.disabled=n===1;nx.disabled=n===2;d1.classList.toggle('on',n===1);d2.classList.toggle('on',n===2);if(n===2)draw()}
  function draw(){
    var a=document.activeElement,href=window.__cdHref||'';
    qr.innerHTML='<small>Loading...</small>';
    load().then(function(){var q=qrcode(0,'M');q.addData(href);q.make();qr.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})})
    .catch(function(){qr.innerHTML='<small>QR code needs an internet connection.</small>'});
  }
  nx.addEventListener('click',function(){show(2)});pv.addEventListener('click',function(){show(1)});
  addEventListener('keydown',function(e){if(back.hidden)return;if(e.key==='ArrowRight')show(2);if(e.key==='ArrowLeft')show(1)});
  new MutationObserver(function(){if(!back.hidden)show(1)}).observe(back,{attributes:true,attributeFilter:['hidden']});
  document.querySelectorAll('.ft a[href]').forEach(function(a){a.addEventListener('click',function(){window.__cdHref=a.href})},true);
})();

/* ---- Icon + platform name in dialog target ---- */
(function(){
  var t1=document.getElementById('cdTarget'),t2=document.getElementById('cdTarget2');if(!t1)return;
  function fill(el,ico,name,val){el.innerHTML='';var i=document.createElement('span');i.className='cd-tico';i.innerHTML=ico;var w=document.createElement('span');w.className='cd-ttxt';var b=document.createElement('b');b.textContent=name;var s=document.createElement('small');s.textContent=val;w.appendChild(b);w.appendChild(s);el.appendChild(i);el.appendChild(w)}
  document.querySelectorAll('.ft a[href]').forEach(function(a){
    a.addEventListener('click',function(){
      var h=a.getAttribute('href'),ico=a.querySelector('.ft-ico').innerHTML,name,val;
      if(h.indexOf('tel:')===0){var lab=a.textContent.trim();name=/Landline/i.test(lab)?'Landline':'Mobile';val=lab.replace(/^[^:]*:\s*/,'')}
      else if(h.indexOf('mailto:')===0){name='Gmail';val=h.slice(7)}
      else{name=a.querySelector('b').textContent;val=a.querySelector('small').textContent}
      fill(t1,ico,name,val);fill(t2,ico,name,val);
    });
  });
})();


/* ---- Neon hover colors ---- */
(function(){
  var n=0;
  document.querySelectorAll('.ft-eyebrow,.ft-title,.ft li>a,.ft li:not(:has(a)),.ft-form-title,.ft-form label,.ft-copy,.ft-note').forEach(function(el){el.classList.add('ft-neon-'+(n++%6))});
})();


/* ---- Navbar menu open/close ---- */
(function(){
  var b=document.getElementById('navMenuBtn'),p=document.getElementById('navMenuPanel');if(!b||!p)return;
  function open(o){b.setAttribute('aria-expanded',o);if(o){p.hidden=false;requestAnimationFrame(function(){p.classList.add('show')})}else{p.classList.remove('show');setTimeout(function(){if(b.getAttribute('aria-expanded')==='false')p.hidden=true},180)}}
  b.addEventListener('click',function(e){e.stopPropagation();open(b.getAttribute('aria-expanded')!=='true')});
  document.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target))open(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
})();

/* ---- Show navbar links inside bottom-right settings menu when scrolled past 1st page ---- */
(function(){
  var mn=document.getElementById('mnNav'),btn=document.getElementById('navMenuBtn'),pnl=document.getElementById('navMenuPanel');
  if(!mn)return;
  function sync(){mn.hidden=scrollY<innerHeight*0.55}
  sync();addEventListener('scroll',sync,{passive:true});
  document.querySelectorAll('.mn-link').forEach(function(a){
    a.addEventListener('click',function(){if(btn&&pnl&&!pnl.hidden)btn.click()});
  });
})();

/* ---- Skeleton loading overlay ---- */
(function(){
  var sk=document.createElement('div');sk.className='sk-wrap';sk.setAttribute('aria-hidden','true');
  sk.innerHTML='<div class="sk-top"><div class="sk-bar"></div><div class="sk-bar"></div><div class="sk-bar"></div></div><div class="sk-hero"><div class="sk-col"><div class="sk-line w40"></div><div class="sk-line w60"></div><div class="sk-line w80"></div><div class="sk-line"></div></div><div class="sk-box"></div></div><div class="sk-grid"><div class="sk-box"></div><div class="sk-box"></div><div class="sk-box"></div><div class="sk-box"></div></div>';
  document.body.appendChild(sk);
  function hide(){sk.classList.add('done');setTimeout(function(){sk.remove()},260)}
  if(document.readyState==='complete')setTimeout(hide,320);
  else{addEventListener('load',function(){setTimeout(hide,280)},{once:true});setTimeout(hide,900)}
})();

/* ---- Performance: auto-pause Graphics & Practice videos when scrolled out of view ---- */
(function(){
  if(!('IntersectionObserver' in window))return;
  var gfx=document.getElementById('gfx'),playBtn=document.getElementById('cfPlay');
  if(gfx&&playBtn){
    new IntersectionObserver(function(es){
      if(!es[0].isIntersecting&&playBtn.getAttribute('aria-label')&&/Pause/i.test(playBtn.getAttribute('aria-label')))playBtn.click();
    },{threshold:0.05}).observe(gfx);
  }
  var pr=document.getElementById('practice');
  if(pr){
    new IntersectionObserver(function(es){
      var vis=es[0].isIntersecting;
      pr.querySelectorAll('video').forEach(function(v){
        if(!vis)v.pause();
        else if(v.closest('.pr-card.active'))v.play().catch(function(){});
      });
    },{threshold:0.05}).observe(pr);
  }
})();

/* ---- Khent Texture Progress Skills (5 per page, smooth cross-slide) ---- */
(function(){
  var g=document.getElementById('khentSkillsGrid');if(!g)return;
  var items=[
    ['Adaptability and Flexibility',96,'#4ade80'],
    ['Willingness to Learn',96,'#38bdf8'],
    ['Time Management',90,'#facc15'],
    ['Communication Skills',92,'#f472b6'],
    ['Teamwork and Collaboration',96,'#a78bfa'],
    ['Problem-Solving',88,'#fb923c'],
    ['Critical Thinking',86,'#34d399'],
    ['Attention to Detail',90,'#60a5fa'],
    ['Initiative and Self-Motivation',96,'#4ade80'],
    ['Fast Learner',94,'#facc15'],
    ['Open to New Challenges',96,'#c084fc'],
    ['Basic Computer Literacy',92,'#38bdf8'],
    ['Basic Troubleshooting',84,'#fb923c'],
    ['AI Tools Proficiency',90,'#f472b6'],
    ['AI-Assisted Research & Docs',88,'#a78bfa'],
    ['Basic Prompt Engineering',82,'#34d399']
  ];
  var per=6,pages=[];
  for(var i=0;i<items.length;i+=per)pages.push(items.slice(i,i+per));
  g.innerHTML=pages.map(function(pg){
    return '<div class="skl-page">'+pg.map(function(s){
      return '<article class="tx-card" style="--sc:'+s[2]+';--tw:'+s[1]+'%"><div class="tx-top"><h3>'+s[0]+'</h3><span>'+s[1]+'%</span></div><div class="tx-track"><div class="tx-fill" data-w="'+s[1]+'"></div></div></article>';
    }).join('')+'</div>';
  }).join('');
  var pgEls=Array.from(g.querySelectorAll('.skl-page')),cur=0;
  var nav=document.createElement('div');nav.className='tx-nav';
  nav.innerHTML='<button type="button" id="skPrev">&lt; Prev</button><span class="tx-info" id="skInfo"></span><button type="button" id="skNext">Next &gt;</button>';
  g.parentNode.appendChild(nav);
  var info=nav.querySelector('#skInfo');
  function show(n){
    cur=(n+pgEls.length)%pgEls.length;
    pgEls.forEach(function(el,idx){
      var on=idx===cur;
      el.classList.toggle('active',on);
      el.querySelectorAll('.tx-fill').forEach(function(f){f.style.width=on?f.dataset.w+'%':'0%'});
    });
    info.textContent=(cur+1)+' / '+pgEls.length;
  }
  nav.querySelector('#skPrev').addEventListener('click',function(){show(cur-1)});
  nav.querySelector('#skNext').addEventListener('click',function(){show(cur+1)});
  show(0);
})();
/* ---- About Me mobile Next carousel (loops endlessly) ---- */
(function(){
  var sec=document.getElementById('about');if(!sec)return;
  var cards=Array.from(sec.querySelectorAll('.ab-card'));if(cards.length<2)return;
  var i=0;
  var nav=document.createElement('div');nav.className='ab-nav';
  nav.innerHTML='<button type="button" id="abPrev" aria-label="Previous card">&lt; Prev</button><span class="ab-dot-info" id="abInfo"></span><button type="button" id="abNext" aria-label="Next card">Next &gt;</button>';
  cards[0].parentNode.parentNode.appendChild(nav);
  var info=nav.querySelector('#abInfo');
  function show(n){
    i=(n+cards.length)%cards.length;
    cards.forEach(function(c,idx){c.classList.toggle('ab-active',idx===i)});
    info.textContent=(i+1)+' / '+cards.length;
  }
  nav.querySelector('#abPrev').addEventListener('click',function(){show(i-1)});
  nav.querySelector('#abNext').addEventListener('click',function(){show(i+1)});
  show(0);
})();

/* ---- Seekable progress bar for active Practice video ---- */
(function(){
  var stage=document.getElementById('prStage'),foot=document.querySelector('.pr-footer');
  if(!stage||!foot)return;
  var wrap=document.createElement('div');wrap.className='pr-seek-wrap';
  wrap.innerHTML='<span class="pr-time" id="prCur">0:00</span><input type="range" class="pr-seek" id="prSeek" min="0" max="100" step="0.1" value="0" aria-label="Seek video" /><span class="pr-time" id="prDur">0:00</span>';
  var ctrl=foot.querySelector('.pr-controls');
  if(ctrl)foot.insertBefore(wrap,ctrl);else foot.appendChild(wrap);
  var seek=wrap.querySelector('#prSeek'),curEl=wrap.querySelector('#prCur'),durEl=wrap.querySelector('#prDur'),dragging=false;
  function fmt(s){if(!isFinite(s)||s<0)return '0:00';var m=Math.floor(s/60),sc=Math.floor(s%60);return m+':'+(sc<10?'0':'')+sc}
  function activeVid(){var c=stage.querySelector('.pr-card.is-active video');return c||stage.querySelector('video')}
  seek.addEventListener('pointerdown',function(){dragging=true});
  addEventListener('pointerup',function(){dragging=false});
  seek.addEventListener('input',function(){
    var v=activeVid();if(!v||!v.duration)return;
    v.currentTime=(parseFloat(seek.value)/100)*v.duration;
    curEl.textContent=fmt(v.currentTime);
  });
  function sync(){
    var v=activeVid();
    if(v&&v.duration&&!dragging){
      seek.value=((v.currentTime/v.duration)*100).toFixed(1);
      curEl.textContent=fmt(v.currentTime);
      durEl.textContent=fmt(v.duration);
    }
    requestAnimationFrame(sync);
  }
  requestAnimationFrame(sync);
})();

/* ---- Mobile-only collapsible Social Media list ---- */
(function(){
  var soc=document.querySelector('.ft-social');if(!soc)return;
  var btn=document.createElement('button');
  btn.type='button';btn.className='ft-social-toggle';
  btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<span>YOU WANT TO CHECK MY SOCIAL MEDIA?</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  soc.parentNode.insertBefore(btn,soc);
  soc.classList.add('mob-hidden');
  btn.addEventListener('click',function(){
    var open=soc.classList.toggle('mob-hidden')===false;
    btn.setAttribute('aria-expanded',String(open));
  });
})();

/* ---- Play/Pause button inside each Practice video ---- */
(function(){
  var stage=document.getElementById('prStage');if(!stage)return;
  var ICO_PLAY='<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  var ICO_PAUSE='<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  stage.querySelectorAll('.pr-card').forEach(function(card){
    var v=card.querySelector('video');if(!v)return;
    var b=document.createElement('button');b.type='button';b.className='pr-pp';b.setAttribute('aria-label','Pause video');
    function sync(){var p=v.paused;b.innerHTML=p?ICO_PLAY:ICO_PAUSE;b.setAttribute('aria-label',p?'Play video':'Pause video')}
    b.addEventListener('click',function(e){e.stopPropagation();if(v.paused)v.play().catch(function(){});else v.pause();sync()});
    v.addEventListener('play',sync);v.addEventListener('pause',sync);
    card.appendChild(b);sync();
  });
})();
