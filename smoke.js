(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.id = 'smokeBg';
  c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);

  const gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl) return;

  const vs = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs = `precision mediump float;
    uniform vec2 r;
    uniform float t;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);
    }
    float fbm(vec2 p){
      float v=0.,a=.5;
      mat2 m=mat2(.8,.6,-.6,.8);
      for(int i=0;i<5;i++){v+=a*n(p);p=m*p*2.02;a*=.5;}
      return v;
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/r.xy;
      vec2 p=(gl_FragCoord.xy-.5*r.xy)/min(r.x,r.y);
      float s=t*0.42;
      vec2 q=vec2(fbm(p*2.1+vec2(s*.65,-s*.35)),fbm(p*2.1+vec2(-s*.45,s*.55)+4.2));
      float f=fbm(p*2.4+2.2*q+vec2(s*.35,-s*.22));
      float wisp=smoothstep(0.18,0.88,f);
      vec3 dark=vec3(0.09,0.095,0.11);
      vec3 mid=vec3(0.28,0.286,0.31);
      vec3 light=vec3(0.47,0.48,0.52);
      vec3 col=mix(dark,mid,smoothstep(0.0,0.6,wisp));
      col=mix(col,light,smoothstep(0.55,1.0,wisp)*0.75);
      col*=0.82+0.25*uv.x;
      gl_FragColor=vec4(col,1.);
    }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uR = gl.getUniformLocation(prog, 'r');
  const uT = gl.getUniformLocation(prog, 't');

  function resize() {
    const scale = 0.5; // half-res = ultra-fast 60fps, soft natural smoke
    c.width = Math.max(1, Math.floor(window.innerWidth * scale));
    c.height = Math.max(1, Math.floor(window.innerHeight * scale));
    gl.viewport(0, 0, c.width, c.height);
  }
  resize();
  window.addEventListener('resize', resize);

  const t0 = performance.now();
  function frame(now) {
    gl.uniform2f(uR, c.width, c.height);
    gl.uniform1f(uT, (now - t0) * 0.001);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
