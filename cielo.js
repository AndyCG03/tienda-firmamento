// El cielo de la portada: nubes volumétricas en WebGL2 con la prenda flotando DENTRO de ellas.
// Paso 1 (baja resolución): se marcha el volumen y se separa lo que queda delante y detrás de la prenda.
// Paso 2 (resolución completa): fondo + prenda nítida + nubes de enfrente + rayos de luz.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const NUBES = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T; uniform vec2 M; uniform sampler2D N; uniform vec2 S;
layout(location=0) out vec4 frente; layout(location=1) out vec4 fondo;
float ruido(vec3 x){
  vec3 p=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  vec2 uv=(p.xy+vec2(37.,239.)*p.z)+f.xy;
  vec2 r=textureLod(N,(uv+.5)/256.,0.).yx;
  return mix(r.x,r.y,f.z);
}
// cúmulos: una altura de cima con lomos grandes, erosionada por ruido fino
float forma(vec3 p, int oct){
  vec3 q=p-vec3(T*.045,0.,T*-.06);
  float g=ruido(q*vec3(.62,.35,.62)+7.), lejos=smoothstep(3.,18.,-p.z);
  float cima=-1.42+1.75*g*g+lejos*.55;
  float d=(cima-p.y)*1.5;
  if(d<-1.25) return d;
  vec3 w=q*2.1; float f=.52*abs(ruido(w)*2.-1.); w=w*2.03+3.1; f+=.27*abs(ruido(w)*2.-1.);
  if(oct>2){ w=w*2.05-T*.03; f+=.145*abs(ruido(w)*2.-1.); w=w*2.1; f+=.075*ruido(w); }
  return d+.42-f*1.55;
}
float mapa(vec3 p){ return clamp(forma(p,4)*1.9,0.,1.); }
float mapaB(vec3 p){ return clamp(forma(p,2)*1.5,0.,1.); }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 ro=vec3(M.x*.25,.62+M.y*.1,2.6), rd=normalize(vec3(uv.x,uv.y+.02,-1.75));
  vec2 sol=(S*2.-1.)*vec2(R.x/R.y,1.);
  vec3 L=normalize(vec3(sol,-1.75));
  float s=max(dot(rd,L),0.), h=clamp(rd.y*1.7+.12,0.,1.);
  vec3 cielo=mix(vec3(.80,.895,.975),vec3(.33,.585,.88),pow(h,.62));
  cielo=mix(cielo,vec3(1.,.945,.85),.5*exp(-abs(rd.y+.04)*8.));
  cielo+=vec3(1.,.9,.7)*(.13*pow(s,14.)+.28*pow(s,120.)+.8*pow(s,1400.));
  vec4 a=vec4(0.), f=vec4(0.); bool cruzo=false;
  float t=.35+.12*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  for(int i=0;i<84;i++){
    vec3 p=ro+rd*t;
    if(!cruzo && t>4.1){ f=a; a=vec4(0.); cruzo=true; }
    if(f.a*float(cruzo)+a.a>.99 && cruzo || t>26.) break;
    if(p.y>1.25 && rd.y>0.) break;
    float d=p.y<1.25?mapa(p):0.;
    if(d>.01){
      vec3 l=normalize(vec3(L.x*.9,.8,.15)); float som1=mapaB(p+l*.16)+mapaB(p+l*.38)*.9+mapaB(p+l*.8)*.7;
      float lum=exp(-som1*1.05); float alto=smoothstep(-1.5,.1,p.y);
      vec3 som=mix(vec3(.50,.625,.83),vec3(.70,.80,.93),alto);
      vec3 c=mix(som,vec3(1.,.985,.955),clamp(lum*1.12+alto*.10,0.,1.));
      c=mix(c,vec3(1.,.96,.88),.35*pow(s,4.));
      c=mix(c,cielo,1.-exp(-.0011*t*t));
      float al=d*.6*smoothstep(.4,1.5,t);
      a+=vec4(c*al,al)*(1.-a.a);
    }
    t+=max(.062,.031*t)*(d>.01?1.:1.35);
  }
  if(!cruzo){ f=a; a=vec4(0.); }
  frente=f; fondo=vec4(a.rgb+cielo*(1.-a.a),1.);
}`;

const FINAL = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T; uniform sampler2D A,B,P,Q; uniform vec4 C; uniform vec2 M; uniform vec2 S; uniform float X; uniform float K;
out vec4 o;
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
vec4 prenda(sampler2D t,vec2 g){
  if(any(lessThan(g,vec2(0.)))||any(greaterThan(g,vec2(1.)))) return vec4(0.);
  return texture(t,g);
}
void main(){
  vec2 px=gl_FragCoord.xy, uv=px/R;
  vec4 fr=texture(A,uv); vec3 col=texture(B,uv).rgb;
  // prenda: flota, se inclina con el puntero y el viento mueve la tela
  vec2 g=(px-C.xy-vec2(0.,sin(T*.8)*C.z*.018))/C.z;
  float an=sin(T*.55)*.022-M.x*.035; g=mat2(cos(an),-sin(an),sin(an),cos(an))*g;
  g.x*=1.+abs(M.x)*.06; g/=1.+g.x*M.x*.10+g.y*M.y*.05;
  float bajo=smoothstep(.15,-.5,g.y);
  g.x+=sin(g.y*7.+T*1.5)*.0055*bajo; g.y+=sin(g.x*9.+T*1.2)*.004*bajo;
  float halo=exp(-dot(g,g)*4.2); col+=vec3(1.,.97,.88)*halo*.20;
  vec2 q=vec2(g.x+.5,.5-g.y);
  float n=vn(q*5.+T*.1)*.6+vn(q*13.)*.4, m=X*1.5-.25+(q.y-.5)*.0;
  vec4 p1=prenda(P,q)*smoothstep(m-.18,m+.18,n+.001);
  vec4 p2=prenda(Q,q)*(1.-smoothstep(m-.18,m+.18,n+.001));
  vec4 pr=X<=0.?prenda(P,q):p1+p2;
  float luz=.95+.13*smoothstep(.55,-.45,dot(g,normalize(vec2(1.,-1.))));
  pr.rgb*=luz; pr.rgb=mix(pr.rgb,pr.a*vec3(.93,.965,1.),.16*smoothstep(.05,-.5,g.y));
  col=pr.rgb+col*(1.-pr.a);
  float bruma=X*(1.-X)*4.; col=mix(col,vec3(1.),bruma*.35*halo);
  col=fr.rgb+col*(1.-fr.a);
  // rayos
  vec2 d=(uv-S)*vec2(R.x/R.y,1.); float ang=atan(d.y,d.x), r=length(d);
  float ray=vn(vec2(ang*7.+T*.03,T*.07))*vn(vec2(ang*17.-T*.05,3.));
  col+=(1.06-col)*vec3(1.,.93,.78)*clamp(ray*1.7-.12,0.,1.)*smoothstep(1.5,.05,r)*.62;
  // motas de luz
  for(int i=0;i<3;i++){ float e=9.+float(i)*6.; vec2 z=uv*vec2(R.x/R.y,1.)*e+vec2(T*.05*float(i+1),-T*.11); vec2 c=floor(z);
    float k=h1(c+float(i)*7.); if(k>.80){ vec2 w=fract(z)-.5-(vec2(h1(c+3.),h1(c+9.))-.5)*.6; col+=vec3(1.,.96,.84)*smoothstep(.055,.0,length(w))*.6*(.5+.5*sin(T*1.6+k*60.)); } }
  col=mix(col,vec3(1.),smoothstep(K,0.,uv.y));
  col+=(h1(px)-.5)/255.;
  o=vec4(col,1.);
}`;

export function crearCielo(canvas, percha, urls, { quieto = false, forzar = false, alListo } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !forzar });
  if (!gl) return null;

  const programa = (fs) => {
    const p = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  let nubes, final;
  try { nubes = programa(NUBES); final = programa(FINAL); } catch (e) { console.warn(e); return null; }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const textura = (filtro, wrap) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const ruido = textura(gl.LINEAR, gl.REPEAT);
  { // semilla fija: el cielo se ve igual en cada visita
    const n = 256, y = new Uint8Array(n * n), d = new Uint8Array(n * n * 4); let s = 7;
    for (let i = 0; i < y.length; i++) { s = (s * 16807) % 2147483647; y[i] = s & 255; }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; d[k + 1] = y[j * n + i]; d[k] = y[((j + 239) & 255) * n + ((i + 37) & 255)]; d[k + 3] = 255; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  }
  const capaA = textura(gl.LINEAR, gl.CLAMP_TO_EDGE), capaB = textura(gl.LINEAR, gl.CLAMP_TO_EDGE), fbo = gl.createFramebuffer();

  const cargas = [];
  const prendas = urls.map((url, i) => {
    const t = textura(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.generateMipmap(gl.TEXTURE_2D);
    const im = new Image();
    const lista = new Promise((ok) => {
      im.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); sucio = true; ok();
      };
      im.onerror = ok;
    });
    if (i) cargas.push(() => (im.src = url)); else im.src = url; // las demás prendas esperan a que la portada esté lista
    return { t, lista };
  });

  let W = 0, H = 0, w = 0, h = 0, escala = 0.5, caja = [0, 0, 1], sol = [0.2, 0.86], suelo = 0.12;
  let actual = 0, siguiente = 0, mezcla = 0, sucio = true, activo = true, cuadro = 0, previo = 0, reloj = 14, lentos = 0, vistos = 0, cada = 2, turno = 0, estreno = true, muyLentos = 0;
  const mouse = [0, 0], meta = [0, 0]; let cargada = false, pintados = 0;

  function medir() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, r.width < 700 ? 2 : 1.5);
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); canvas.width = W; canvas.height = H;
    const c = percha.getBoundingClientRect(), lado = Math.min(c.width, c.height);
    caja = [(c.left - r.left + c.width / 2) * dpr, H - (c.top - r.top + c.height / 2) * dpr, lado * dpr];
    sol = r.width < 700 ? [0.13, 0.955] : [0.36, 0.9];
    suelo = Math.min(0.16, 110 / r.height);
    w = Math.max(160, Math.round(r.width * escala * Math.min(dpr, 1.5))); h = Math.round(w * H / W);
    for (const t of [capaA, capaB]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, capaA, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, capaB, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    sucio = true; turno = 0;
  }
  const usar = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

  function pintar() {
    if (!W) return;
    if (turno++ % cada === 0) { // las nubes se mueven despacio: se recalculan cada dos cuadros
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.useProgram(nubes.p); usar(0, ruido);
    gl.uniform1i(nubes.u.N, 0); gl.uniform2f(nubes.u.R, w, h); gl.uniform1f(nubes.u.T, reloj); gl.uniform2fv(nubes.u.M, mouse); gl.uniform2fv(nubes.u.S, sol);
    gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(final.p);
    usar(0, capaA); usar(1, capaB); usar(2, prendas[actual].t); usar(3, prendas[siguiente].t);
    ['A', 'B', 'P', 'Q'].forEach((n, i) => gl.uniform1i(final.u[n], i));
    gl.uniform2f(final.u.R, W, H); gl.uniform1f(final.u.T, reloj); gl.uniform4f(final.u.C, ...caja, 0); gl.uniform2fv(final.u.M, mouse);
    gl.uniform2fv(final.u.S, sol); gl.uniform1f(final.u.X, mezcla); gl.uniform1f(final.u.K, suelo);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
    if (estreno && cargada) { estreno = false; alListo?.(); (window.requestIdleCallback || setTimeout)(() => cargas.forEach((f) => f())); }
  }

  function ciclo(ahora) {
    cuadro = 0; if (!activo || document.hidden) return;
    const dt = Math.min(0.05, (ahora - previo) / 1000 || 0.016);
    // equipo sin aceleración gráfica: se deja el cielo quieto en vez de gastar batería
    if (previo && !quieto && !forzar && ahora - previo > 140) { if (++muyLentos > 5) quieto = true; } else if (muyLentos) muyLentos -= 0.5;
    if (previo && vistos++ > 20) { // si el equipo va lento, baja la resolución de las nubes
      lentos = ahora - previo > 30 ? lentos + 1 : Math.max(0, lentos - 0.5);
      if (lentos > 24) { if (escala > 0.22) escala *= 0.75; else if (cada < 6) cada += 2; else quieto = true; lentos = 0; vistos = 0; medir(); }
    }
    previo = ahora;
    if (!quieto) { reloj += dt; for (const i of [0, 1]) mouse[i] += (meta[i] - mouse[i]) * Math.min(1, dt * 3); }
    if (siguiente !== actual) { mezcla += quieto ? 1 : dt / 1.3; if (mezcla >= 1) { actual = siguiente; mezcla = 0; } sucio = true; }
    if (!quieto || sucio) {
      sucio = false; const mide = !forzar && pintados < 4 && cargada, t0 = performance.now(); pintar();
      // mide el costo real de los primeros cuadros (el primero no cuenta: compila); si es alto, el cielo queda quieto
      if (mide && ++pintados > 1) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); if (performance.now() - t0 > 150) quieto = true; }
    }
    if (!quieto || siguiente !== actual || sucio) pedir();
  }
  const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(ciclo); };

  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { meta[0] = (e.clientX / innerWidth) * 2 - 1; meta[1] = 1 - (e.clientY / innerHeight) * 2; } }, { passive: true });
  document.addEventListener('visibilitychange', () => { previo = 0; vistos = 0; pedir(); });
  new ResizeObserver(() => { medir(); pedir(); }).observe(canvas);
  new IntersectionObserver(([e]) => { activo = e.isIntersecting; previo = 0; vistos = 0; if (activo) { medir(); pedir(); } }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); activo = false; document.documentElement.classList.remove('con-gl'); });
  prendas.forEach((p, i) => p.lista.then(() => { if (!i) cargada = true; sucio = true; pedir(); }));

  return {
    lista: prendas[0].lista,
    mostrar(i) { if (i === siguiente) return; if (siguiente !== actual) { actual = siguiente; mezcla = 0; } siguiente = i; pedir(); },
    fijar(t) { reloj = t; turno = 0; pintar(); },
  };
}
