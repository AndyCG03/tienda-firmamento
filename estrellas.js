// Salmo 147:4. Un cielo que escribe nombres con estrellas, los guarda como imagen y los lleva a una playera.
const DEMO = ['Abraham', 'Sara', 'David', 'Ester', 'Samuel', 'Rut'];
const VERSO = 'Él cuenta el número de las estrellas; á todas ellas llama por sus nombres.';

export function crearEstrellas({ seccion, lienzo: c, cielo, quieto }) {
  const x = c.getContext('2d'); let brillo = 1, W = 0, H = 0, k = 1, S = [], lineas = [], fondo = null, corre = false, visible = false, t0 = 0, previo = 0, nombre = '', propio = false, turno = -1, relevo = 0, M = [], proximo = 0, destello = -1e9;
  const azar = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  /* Cada estrella es un sello ya dibujado: núcleo, halo y destellos */
  const sello = (nucleo, halo, cruz) => { const l = document.createElement('canvas'); l.width = l.height = 96; const y = l.getContext('2d'), g = y.createRadialGradient(48, 48, 0, 48, 48, 46); g.addColorStop(0, nucleo); g.addColorStop(.09, nucleo); g.addColorStop(.17, halo.replace('A', '.42')); g.addColorStop(.45, halo.replace('A', '.09')); g.addColorStop(1, halo.replace('A', '0')); y.fillStyle = g; y.fillRect(0, 0, 96, 96);
    if (cruz) for (const [w, h] of [[92, 1.5], [1.5, 92]]) { const q = y.createLinearGradient(48 - w / 2, 48 - h / 2, 48 + w / 2, 48 + h / 2); q.addColorStop(0, halo.replace('A', '0')); q.addColorStop(.5, nucleo); q.addColorStop(1, halo.replace('A', '0')); y.fillStyle = q; y.fillRect(48 - w / 2, 48 - h / 2, w, h); } return l; };
  const blanca = sello('#fff', 'rgba(170,200,255,A)'), oro = sello('#fff6dc', 'rgba(255,209,110,A)'), granBlanca = sello('#fff', 'rgba(170,200,255,A)', 1), granOro = sello('#fff6dc', 'rgba(255,209,110,A)', 1);

  /* Vía Láctea: se pinta una vez a media resolución */
  function lactea(w, h) {
    const l = document.createElement('canvas'), e = .5; l.width = w * e; l.height = h * e; const y = l.getContext('2d'); y.scale(e, e);
    const g = y.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#070f33'); g.addColorStop(.55, '#0a1644'); g.addColorStop(1, '#070f33'); y.fillStyle = g; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'lighter';
    const D = Math.hypot(w, h), a = -Math.atan2(h * .62, w), px = (t, d) => [w / 2 + Math.cos(a) * t * D * .62 - Math.sin(a) * d, h * .47 + Math.sin(a) * t * D * .62 + Math.cos(a) * d], ancho = Math.min(w, h) * .26, campana = () => (azar() + azar() + azar() - 1.5) / 1.5;
    for (let i = 0; i < 95; i++) { const [X, Y] = px(azar() * 2 - 1, campana() * ancho), r = ancho * (.35 + azar() * .85), q = y.createRadialGradient(X, Y, 0, X, Y, r), t = ['62,92,190', '96,84,178', '44,110,196', '150,120,150'][i % 4]; q.addColorStop(0, `rgba(${t},.075)`); q.addColorStop(1, `rgba(${t},0)`); y.fillStyle = q; y.fillRect(X - r, Y - r, r * 2, r * 2); }
    for (let i = 0; i < Math.min(2600, (w * h) / 330); i++) { const [X, Y] = px(azar() * 2 - 1, campana() * ancho * 1.5); y.fillStyle = `rgba(${azar() > .8 ? '255,226,170' : '205,220,255'},${.12 + azar() * .42})`; const r = .5 + azar() * .8; y.fillRect(X, Y, r, r); }
    return l;
  }
  function medir() {
    const r = c.getBoundingClientRect(); if (!r.width || (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1)) return; k = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * k; c.height = H * k; fondo = lactea(W, H);
    S = Array.from({ length: Math.round(Math.min(520, 150 + (W * H) / 3300)) }, () => { const X = azar() * W, Y = azar() * H, z = azar(); return { x: X, y: Y, hx: X, hy: Y, r: .5 + z * z * z * z * 2.1, f: azar() * 6.28, oro: azar() > .84, d: azar(), a: 1 }; });
    lineas = []; if (nombre) formar(nombre);
  }

  /* Reparte puntos por el contorno de las letras */
  function trazar(t, an, al) {
    const o = document.createElement('canvas'), y = o.getContext('2d', { willReadFrequently: true }); o.width = an; o.height = al;
    y.font = '100px Marcellus'; const cabe = (R) => Math.min((al * .82) / (1 + (R.length - 1) * 1.02), (an * .95) / Math.max(...R.map((r) => y.measureText(r).width / 100)));
    let R = [t]; for (let i = t.indexOf(' '); i > 0; i = t.indexOf(' ', i + 1)) { const dos = [t.slice(0, i), t.slice(i + 1)]; if (cabe(dos) > cabe(R) * 1.12) R = dos; } // nombres largos en dos renglones
    const cuerpo = cabe(R); y.font = `${cuerpo}px Marcellus`; y.textAlign = 'center'; y.textBaseline = 'middle'; y.lineWidth = 1.6; R.forEach((r, i) => y.strokeText(r, an / 2, al / 2 + (i - (R.length - 1) / 2) * cuerpo * 1.02));
    const w = o.width, d = y.getImageData(0, 0, w, o.height).data, P = [], paso = Math.max(4.2, cuerpo / 21), G = new Map(), cel = (i, j) => ((j / paso) | 0) * 4096 + ((i / paso) | 0);
    for (let j = 0; j < o.height; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 110) { let lejos = true; for (let v = -1; v < 2 && lejos; v++) for (let u = -1; u < 2 && lejos; u++) for (const q of G.get(cel(i, j) + v * 4096 + u) ?? []) if ((q[0] - i) ** 2 + (q[1] - j) ** 2 <= paso * paso) { lejos = false; break; } if (lejos) { const n = cel(i, j); G.set(n, [...(G.get(n) ?? []), [i, j]]); P.push([i, j]); } }
    const L = []; P.forEach((p, i) => { let n = 0; for (let j = i + 1; j < P.length && n < 2; j++) if ((P[j][0] - p[0]) ** 2 + (P[j][1] - p[1]) ** 2 < (paso * 1.45) ** 2) { L.push([i, j]); n++; } });
    return { P, L, paso, cuerpo };
  }
  function formar(t) {
    nombre = t; for (const s of S) s.tx = null; S = S.filter((s) => !s.extra || s.a > .05); lineas = []; if (!t || !W) return despertar();
    const r = cielo.getBoundingClientRect(), b = c.getBoundingClientRect(), an = Math.round(Math.min(r.width, 1080)), al = Math.round(Math.min(r.height * .92, 300)); if (al < 30) return; const { P, L, cuerpo } = trazar(t, an, al), ox = r.left - b.left + (r.width - an) / 2, oy = r.top - b.top + (r.height - al) / 2;
    const libres = S.filter((s) => s.r < 1.9).sort((p, q) => p.d - q.d); while (libres.length < P.length) { const X = azar() * W, Y = azar() * H, s = { x: X, y: Y, hx: X, hy: Y, r: .8, f: azar() * 6.28, oro: true, d: azar(), a: 0, extra: true }; S.push(s); libres.push(s); }
    const U = P.map((q, i) => { const s = libres[i]; s.tx = q[0] + ox; s.ty = q[1] + oy; s.espera = (q[0] / an) * .9; s.guia = i % 9 === 0; return s; }); lineas = L.map(([i, j]) => [U[i], U[j]]); brillo = Math.min(1, Math.max(.55, cuerpo / 95)); t0 = performance.now(); despertar();
  }
  // si cambia el espacio, el nombre se recoloca sin repetir la entrada
  new ResizeObserver(() => { if (!nombre || !W) return; const t = t0; formar(nombre); t0 = t; }).observe(cielo);
  const fugaz = () => { const a = .32 + Math.random() * .3, i = Math.random() < .5 ? 1 : -1; M.push({ x: W * (i > 0 ? Math.random() * .6 : .4 + Math.random() * .6), y: H * Math.random() * .34, vx: Math.cos(a) * i * 620, vy: Math.sin(a) * 620, t: 0 }); };

  function pintar(a) {
    corre = false; const dt = Math.min(.05, (a - previo) / 1000 || .016); previo = a; const seg = (a - t0) / 1000, luz = quieto ? 0 : Math.max(0, 1 - (a - destello) / 1100);
    if (!propio && !quieto && a > relevo) { relevo = a + 6200; turno = (turno + 1) % DEMO.length; formar(DEMO[turno]); }
    x.setTransform(k, 0, 0, k, 0, 0); x.globalAlpha = 1; x.drawImage(fondo, 0, 0, W, H);
    if (lineas.length) { x.globalAlpha = quieto ? .5 : Math.max(0, Math.min(.5, (seg - 1.6) * .4)); x.strokeStyle = '#ffdf9b'; x.lineWidth = .8; x.beginPath(); for (const [p, q] of lineas) { x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); } x.stroke(); }
    x.globalCompositeOperation = 'lighter';
    for (const s of S) {
      const va = s.tx != null && (quieto || seg > (s.espera ?? 0)), dx = va ? s.tx : s.hx, dy = va ? s.ty : s.hy, v = quieto ? 1 : 1 - Math.exp(-dt * 3.4);
      s.x += (dx - s.x) * v; s.y += (dy - s.y) * v; s.a += ((s.extra && !va ? 0 : 1) - s.a) * v; if (s.a < .02) continue;
      const b = quieto ? .85 : .55 + .45 * Math.sin(a / 900 + s.f), r = va ? (s.guia ? 1.9 : 1.25) : s.r, m = r * (va ? (9 + luz * 9) * brillo : 9);
      x.globalAlpha = s.a * (va ? .78 + .22 * b : b * .92); x.drawImage(va ? (s.guia ? granOro : oro) : s.r > 1.5 ? (s.oro ? granOro : granBlanca) : s.oro ? oro : blanca, s.x - m / 2, s.y - m / 2, m, m);
    }
    if (!quieto) {
      if (a > proximo) { if (proximo) fugaz(); proximo = a + 3800 + Math.random() * 4200; }
      M = M.filter((m) => (m.t += dt) < .95); x.lineCap = 'round'; x.lineWidth = 1.7;
      for (const m of M) { m.x += m.vx * dt; m.y += m.vy * dt; const f = Math.sin((m.t / .95) * Math.PI), g = x.createLinearGradient(m.x, m.y, m.x - m.vx * .2, m.y - m.vy * .2); g.addColorStop(0, `rgba(255,246,220,${f})`); g.addColorStop(1, 'rgba(160,190,255,0)'); x.globalAlpha = 1; x.strokeStyle = g; x.beginPath(); x.moveTo(m.x, m.y); x.lineTo(m.x - m.vx * .2, m.y - m.vy * .2); x.stroke(); }
    }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; if (!quieto) despertar();
  }
  const despertar = () => { if (!corre && visible && W && !document.hidden) { corre = true; requestAnimationFrame(pintar); } };
  new ResizeObserver(() => { medir(); despertar(); }).observe(c);
  new IntersectionObserver(([v]) => { visible = v.isIntersecting; previo = performance.now(); if (visible && quieto && !nombre) document.fonts.load('40px Marcellus').then(() => formar(DEMO[0])); despertar(); }, { threshold: .05 }).observe(c);
  document.addEventListener('visibilitychange', despertar);
  // Tocar el cielo aparta las estrellas, y regresan a su lugar
  seccion.addEventListener('pointerdown', (ev) => { if (quieto || ev.target.closest('a,button,input,label')) return; const b = c.getBoundingClientRect(), X = ev.clientX - b.left, Y = ev.clientY - b.top; for (const s of S) { const dx = s.x - X, dy = s.y - Y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 190); s.x += (dx / d) * f * 90; s.y += (dy / d) * f * 90; } });

  const puntos = (y, { P, L, paso }, color, e) => { y.strokeStyle = y.fillStyle = color; y.lineWidth = e * .9; y.lineCap = 'round'; y.beginPath(); for (const [i, j] of L) { y.moveTo(...P[i]); y.lineTo(...P[j]); } y.stroke(); P.forEach(([X, Y], i) => { const r = paso * (i % 9 ? .25 : .34); y.beginPath(); if (i % 9) y.arc(X, Y, r, 0, 7); else for (let q = 0; q < 8; q++) { const a = (q * Math.PI) / 4, m = q % 2 ? r * .55 : r * 2.5; y[q ? 'lineTo' : 'moveTo'](X + Math.sin(a) * m, Y - Math.cos(a) * m); } y.fill(); }); };
  return {
    escribir(t) { propio = !!t; if (t) formar(t); else relevo = 0, quieto ? formar(DEMO[0]) : despertar(); },
    encender(t) { propio = true; if (t !== nombre) formar(t); else t0 = Math.min(t0, performance.now() - 900); destello = performance.now() + 900; if (!quieto) for (let i = 0; i < 3; i++) setTimeout(fugaz, i * 240); },
    /* Solo el nombre, transparente y a buen tamaño para imprimir */
    recorte(t) {
      const T = trazar(t, 2400, 760), M2 = 40, X = T.P.map((p) => p[0]), Y = T.P.map((p) => p[1]), a = Math.min(...X) - M2, b = Math.min(...Y) - M2, l = document.createElement('canvas'); l.width = Math.max(...X) - a + M2; l.height = Math.max(...Y) - b + M2;
      const y = l.getContext('2d'); y.translate(-a, -b); puntos(y, T, '#f3cf7a', 8); return l;
    },
    /* Imagen vertical para historias */
    postal(t, marca) {
      const w = 1080, h = 1920, l = document.createElement('canvas'); l.width = w; l.height = h; const y = l.getContext('2d'); y.drawImage(lactea(w, h), 0, 0, w, h); y.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 420; i++) { const z = azar(), r = 1 + z ** 5 * 4.4, m = r * 9; y.globalAlpha = .45 + azar() * .55; y.drawImage(r > 3 ? granBlanca : azar() > .8 ? oro : blanca, azar() * w - m / 2, azar() * h - m / 2, m, m); }
      const T = trazar(t, 980, 420); y.translate(50, 560); y.globalAlpha = .55; y.strokeStyle = '#ffdf9b'; y.lineWidth = 1.7; y.beginPath(); for (const [i, j] of T.L) { y.moveTo(...T.P[i]); y.lineTo(...T.P[j]); } y.stroke(); y.globalAlpha = 1; T.P.forEach(([X, Y], i) => { const m = i % 9 ? 25 : 46; y.drawImage(i % 9 ? oro : granOro, X - m / 2, Y - m / 2, m, m); });
      y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.textAlign = 'center'; y.fillStyle = '#fff'; y.font = '52px Marcellus'; let r = '', Y = 1250; for (const p of VERSO.split(' ')) { if (y.measureText(r + ' ' + p).width > 800) { y.fillText(r, w / 2, Y); Y += 70; r = p; } else r = (r + ' ' + p).trim(); } y.fillText(r, w / 2, Y);
      y.fillStyle = '#f3cf7a'; y.font = '600 34px Hanken'; y.fillText('Salmo 147:4', w / 2, Y + 74); y.fillStyle = '#c3cff2'; y.font = '38px Marcellus'; y.fillText(marca, w / 2, 1790); return l;
    },
  };
}
