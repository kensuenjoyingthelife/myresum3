/* Cute synthesized sound effects (Web Audio, no files). */
(function(){
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  var ctx=null,master=null,muted=false;
  try{muted=localStorage.getItem('sfx')==='off'}catch(e){}
  function init(){if(ctx)return;ctx=new AC();master=ctx.createGain();master.gain.value=.5;var comp=ctx.createDynamicsCompressor();var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;lp.Q.value=.4;master.connect(lp);lp.connect(comp);comp.connect(ctx.destination)}
  function wake(){init();if(ctx.state==='suspended')ctx.resume()}
  function tone(f,t0,d,o){
    o=o||{};var os=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+t0;
    os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
    if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
    var v=o.vol||.25;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    os.connect(g);g.connect(master);os.start(t);os.stop(t+d+.02);
  }
  /* Instruments: piano (bright, quick decay) and lyre/harp (soft pluck, long shimmer). Everything plays Do-Re-Mi (C major). */
  var SC=[261.63,293.66,329.63,349.23,392,440,493.88,523.25]; /* do re mi fa sol la ti do */
  function partials(f,t0,d,v,parts,type){parts.forEach(function(p){tone(f*p[0],t0,d*p[2],{type:type||'sine',vol:v*p[1]})})}
  function piano(f,t0,v){partials(f,t0||0,1.0,v||.3,[[1,1,1],[2,.35,.6],[3,.14,.4],[4,.06,.25]],'sine');tone(f,t0||0,.05,{type:'triangle',vol:(v||.3)*.25})}
  function lyre(f,t0,v){partials(f,t0||0,1.3,v||.28,[[1,1,1],[2,.5,.7],[3,.25,.5],[5,.08,.3]],'triangle')}
  var ki=0,ci=0;
  function run(inst,idx,gap,v){idx.forEach(function(i,n){inst(SC[i],n*gap,v)})}
  var S={
    step:function(){lyre(SC[ci%8],0,.3);ci++},
    key:function(){piano(SC[ki%8],0,.16);ki++},
    space:function(){lyre(SC[0],0,.3)},
    back:function(){ki=Math.max(0,ki-1);piano(SC[ki%8],0,.15)},
    pop:function(){lyre(SC[(Math.floor(Math.random()*5))+2],0,.3)},
    tick:function(){var f=[440,494,587,659][Math.floor(Math.random()*4)];tone(f,0,.11,{type:'sine',to:f*1.7,vol:.2});tone(f*2,.04,.1,{type:'sine',to:f*2.6,vol:.05})},
    open:function(){run(lyre,[0,2,4,7],.07,.28)},
    close:function(){run(lyre,[7,4,2,0],.07,.24)},
    yes:function(){run(piano,[0,1,2,4,7],.07,.3);lyre(SC[7],.35,.25)},
    no:function(){run(piano,[2,1,0],.12,.28)},
    swish:function(){run(lyre,[0,1,2,3,4],.04,.2)},
    on:function(){run(piano,[0,2,4],.07,.3)},
    off:function(){run(piano,[4,2,0],.07,.28)},
    win:function(){run(piano,[0,1,2,3,4,5,6,7],.08,.3);lyre(SC[7],.7,.3)},
    err:function(){run(piano,[2,1,0],.14,.24)}
  };
  function play(n){if(muted)return;wake();S[n]&&S[n]()}
  window.sfx=play;

  addEventListener('pointerdown',wake,{once:true,capture:true});
  /* Typing in input fields: piano Do-Re-Mi; Backspace/Delete steps back down the scale. */
  addEventListener('keydown',function(e){
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target;if(!(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')))return;
    if(e.key===' ')return play('space');
    if(e.key==='Backspace'||e.key==='Delete')return play('back');
    if(e.key==='Enter')return play('pop');
    if(e.key.length===1)play('key');
  },true);
  /* ID card: rubber stretch while pulled (pitch + wobble rise with tension), twang on release, soft boings on bounce. */
  var st=null;
  window.sfxStretch=function(t,speed){
    if(muted)return;wake();
    if(!st){
      var len=ctx.sampleRate,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
      var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
      var bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.6;
      var g=ctx.createGain();g.gain.value=0;
      var lf=ctx.createOscillator(),lg=ctx.createGain();lf.type='sine';lf.frequency.value=11;lg.gain.value=0;lf.connect(lg);lg.connect(g.gain);
      src.connect(bp);bp.connect(g);g.connect(master);src.start();lf.start();
      st={bp:bp,g:g,lf:lf,lg:lg,tm:0};
    }
    var n=ctx.currentTime;
    st.bp.frequency.setTargetAtTime(280+t*420,n,.05);
    var vol=t<.04?0:(.05+.22*Math.min(1,speed/8))*(.6+t*.6);
    st.g.gain.setTargetAtTime(vol,n,.05);
    st.lg.gain.setTargetAtTime(vol*.35*t,n,.05);
    clearTimeout(st.tm);st.tm=setTimeout(function(){st.g.gain.setTargetAtTime(0,ctx.currentTime,.08);st.lg.gain.setTargetAtTime(0,ctx.currentTime,.08)},90);
  };
  window.sfxStretchEnd=function(t){
    if(st){clearTimeout(st.tm);st.g.gain.setTargetAtTime(0,ctx.currentTime,.04);st.lg.gain.setTargetAtTime(0,ctx.currentTime,.04)}
    if(muted||t<.3)return;wake();
    tone(330,0,.22,{type:'sine',to:180,vol:.1+.06*t});
  };  window.sfxBounce=function(v){
    if(muted)return;wake();
    var k=Math.min(1,v/12),f=[262,330,392][Math.floor(Math.random()*3)];
    tone(f*1.3,0,.24,{type:'sine',to:f*.7,vol:.06+.2*k});
  };
  /* Sound only when pictures (graphics) or videos (practice) are switched. */
  ['cfCounter','prCounter'].forEach(function(id){
    var el=document.getElementById(id);if(!el)return;
    new MutationObserver(function(){play('step')}).observe(el,{childList:true,characterData:true,subtree:true});
  });
  /* mute button */
  var b=document.getElementById('sfxToggle');if(!b)return;
  function ui(){b.setAttribute('aria-pressed',muted);b.setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');
    b.innerHTML=muted?'<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4zM23 9l-6 6M17 9l6 6"/></svg><span>Sound: Off</span>':'<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg><span>Sound: On</span>'}
  ui();
  b.addEventListener('click',function(){muted=!muted;try{localStorage.setItem('sfx',muted?'off':'on')}catch(e){}ui();if(!muted)play('on')});
})();

















