// Símbolos originales, dibujados en una caja de 100 x 100. f: relleno, w: grosor de trazo.
const P = Math.PI, n = (v) => +v.toFixed(2);
const rot = (x, y, a, cx = 0, cy = 0) => [n(cx + x * Math.cos(a) - y * Math.sin(a)), n(cy + x * Math.sin(a) + y * Math.cos(a))];
// hoja u oliva: desde (x,y) hacia el ángulo a
const hoja = (x, y, a, l, g) => { const p = (u, v) => rot(u, v, a, x, y).join(' '); return `M${n(x)} ${n(y)}C${p(l * .3, -g)} ${p(l * .75, -g * .8)} ${p(l, 0)}C${p(l * .75, g * .8)} ${p(l * .3, g)} ${n(x)} ${n(y)}Z`; };
const rayo = (cx, cy, r1, r2, a) => `M${rot(r1, 0, a, cx, cy).join(' ')}L${rot(r2, 0, a, cx, cy).join(' ')}`;
const rayos = (cx, cy, r1, r2, k, a0 = 0, a1 = 2 * P, corto = 0) => Array.from({ length: k }, (_, i) => rayo(cx, cy, r1, i % 2 ? r2 - corto : r2, a0 + ((a1 - a0) * i) / (a1 - a0 >= 2 * P - .01 ? k : k - 1))).join('');
const circulo = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const cruz = (x, y, an, al, g) => `M${x - g / 2} ${y}h${g}v${n(al * .27)}h${n((an - g) / 2)}v${g}h${n(-(an - g) / 2)}V${y + al}h${-g}V${n(y + al * .27 + g)}h${n(-(an - g) / 2)}v${-g}h${n((an - g) / 2)}Z`;

const espinas = () => { let a = '', b = '', t = ''; const N = 160;
  for (let k = 0; k < 3; k++) { let s = ''; for (let i = 0; i <= N; i++) { const u = (i / N) * 2 * P, r = 36 + 4.4 * Math.sin(u * 7 + (k * 2 * P) / 3); s += (i ? 'L' : 'M') + rot(r, 0, u, 50, 50).join(' '); } a += s + 'Z'; }
  for (let i = 0; i < 18; i++) { const u = (i / 18) * 2 * P + .1, f = i % 3 ? 1 : -1, r = f > 0 ? 39 : 33, q = rot(r, 0, u, 50, 50), d = u + (f > 0 ? .55 : P - .55); t += `M${q.join(' ')}L${rot(9.5, 0, d, ...q).join(' ')}`; }
  return [{ d: a, w: 2.5 }, { d: t, w: 2.3 }]; };
const ala = (e) => { // plumas largas, medias y cortas de un ala
  let d = ''; const X = (x) => (e > 0 ? x : 100 - x);
  const capa = (k, x0, y0, dx, dy, l0, l1, g, a0, a1) => { for (let i = 0; i < k; i++) { const t = i / (k - 1), a = a0 + (a1 - a0) * t; d += hoja(X(x0 + dx * t), y0 + dy * t, e > 0 ? a : P - a, l0 + (l1 - l0) * t, g); } };
  capa(9, 53, 84, 5, -40, 15, 45, 4.4, .55, -.62); capa(7, 54, 72, 6, -31, 10, 25, 4, .3, -.8); capa(5, 55, 60, 6, -20, 7, 13, 3.4, 0, -1);
  return d; };
const rama = (x0, y0, x1, y1, cx, cy, k, l, g) => { let h = ''; for (let i = 1; i <= k; i++) { const t = i / (k + .4), q = 1 - t, x = q * q * x0 + 2 * q * t * cx + t * t * x1, y = q * q * y0 + 2 * q * t * cy + t * t * y1, a = Math.atan2(2 * q * (cy - y0) + 2 * t * (y1 - cy), 2 * q * (cx - x0) + 2 * t * (x1 - cx)); h += hoja(x, y, a - .75, l * (1.1 - t * .35), g) + hoja(x, y, a + .75, l * (1.1 - t * .35), g); } h += hoja(x1, y1, Math.atan2(y1 - cy, x1 - cx), l * .8, g * .9); return [{ d: `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, w: 2 }, { d: h, f: 1 }]; };
const espiga = () => { let h = ''; for (let i = 0; i < 6; i++) { const y = 56 - i * 7.6; h += hoja(50, y, -P / 2 - .55, 15, 4.2) + hoja(50, y, -P / 2 + .55, 15, 4.2); } return [{ d: 'M50 95V16', w: 2.2 }, { d: h + hoja(50, 17, -P / 2, 13, 3.6) + hoja(50, 84, -P / 2 - .95, 22, 3) + hoja(50, 78, -P / 2 + .95, 22, 3), f: 1 }]; };
export const ALAS = [ala(-1), ala(1)];
const laurel = () => { const L = rama(50, 90, 24, 14, 2, 62, 7, 15, 3.5), R = rama(50, 90, 76, 14, 98, 62, 7, 15, 3.5); return [...L, ...R]; };

export const SIMBOLOS = {
  estrella: ['Estrella de la mañana', [{ d: 'M50 2 54.5 38 68 32 62 45.5 90 50 62 54.5 68 68 54.5 62 50 98 45.5 62 32 68 38 54.5 10 50 38 45.5 32 32 45.5 38Z', f: 1 }]],
  cruz: ['Cruz', [{ d: cruz(50, 5, 58, 90, 11), f: 1 }]],
  cruzluz: ['Cruz radiante', [{ d: cruz(50, 20, 38, 54, 7), f: 1 }, { d: rayos(50, 41, 31, 45, 24, 0, 2 * P, 6), w: 2 }]],
  paloma: ['Paloma', [{ d: 'M8 50C18 47 25 47 32 50C28 36 20 24 9 15C28 18 44 28 52 43C54 31 61 20 74 10C74 24 71 36 66 45C71 40 77 38 82 40C86 41 88 44 88 47L95 50L87 52.5C85 62 75 71 60 72C54 77 45 82 33 84C39 79 42 75 43 71C30 69 17 62 8 50Z', f: 1 }]],
  pez: ['Pez', [{ d: 'M94 30C72 68 40 78 8 50C40 22 72 32 94 70', w: 6 }]],
  corona: ['Corona', [{ d: 'M12 72 7 30 29 50 50 18 71 50 93 30 88 72Z', f: 1 }, { d: 'M12 82H88', w: 6 }, { d: circulo(7, 25, 4) + circulo(50, 12, 4.5) + circulo(93, 25, 4), f: 1 }]],
  espinas: ['Corona de espinas', espinas()],
  alas: ['Alas', [{ d: ala(1) + ala(-1), f: 1 }]],
  amanecer: ['Amanecer', [{ d: 'M28 70a22 22 0 0 1 44 0Z', f: 1 }, { d: rayos(50, 70, 28, 48, 13, P, 2 * P, 9), w: 2.6 }, { d: 'M4 77H96M20 85H80M36 93H64', w: 2.6 }]],
  montes: ['Montes', [{ d: 'M3 84 34 36 46 54 60 30 97 84Z', w: 4 }, { d: 'M25 50 34 36 43 50 37 47 33 53 30 47ZM51 46 60 30 71 46 64 43 60 50 56 43Z', f: 1 }, { d: circulo(32, 18, 7), f: 1 }]],
  olivo: ['Rama de olivo', rama(12, 88, 84, 18, 42, 40, 7, 19, 4.4)],
  espiga: ['Espiga', espiga()],
  laurel: ['Laurel', laurel()],
  llama: ['Llama', [{ d: 'M52 4C56 24 80 36 80 62C80 82 67 95 50 95C33 95 20 82 20 63C20 48 29 41 34 28C41 34 43 39 43 45C52 36 55 22 52 4ZM50 87C59 87 65 81 65 72C65 61 54 56 52 45C44 53 35 60 35 72C35 81 41 87 50 87Z', f: 1, par: 1 }]],
  corazon: ['Corazón', [{ d: 'M50 90C18 66 6 50 6 33C6 19 16 10 28 10C38 10 46 16 50 25C54 16 62 10 72 10C84 10 94 19 94 33C94 50 82 66 50 90ZM46 32V44H35V51H46V72H54V51H65V44H54V32Z', f: 1, par: 1 }]],
  ancla: ['Ancla', [{ d: circulo(50, 14, 8) + 'M50 22V90M30 38H70M12 58C14 78 30 90 50 90C70 90 86 78 88 58M12 58 5 69M12 58 22 67M88 58 95 69M88 58 78 67', w: 6 }]],
  nube: ['Nube', [{ d: 'M27 74C13 74 5 65 5 54C5 43 14 35 25 35C29 22 40 15 52 15C67 15 78 25 80 39C89 40 95 47 95 56C95 67 87 74 76 74Z', w: 5 }]],
  biblia: ['Biblia', [{ d: 'M50 24C38 14 22 13 6 17V80C22 76 38 77 50 87C62 77 78 76 94 80V17C78 13 62 14 50 24ZM50 24V87', w: 4.5 }, { d: 'M72 32V60M62 41H82', w: 4.5 }]],
  gloria: ['Rayos de gloria', [{ d: rayos(50, 50, 20, 49, 36, 0, 2 * P, 11), w: 2 }]],
  halo: ['Círculo', [{ d: circulo(50, 50, 46), w: 2.4 }, { d: circulo(50, 50, 41), w: .9 }]],
  arco: ['Ventana', [{ d: 'M14 97V46C14 22 32 8 50 3C68 8 86 22 86 46V97Z', w: 2.4 }, { d: 'M20 91V47C20 27 35 15 50 10C65 15 80 27 80 47V91Z', w: .9 }]],
  linea: ['Adorno', [{ d: 'M2 50H40M60 50H98', w: 1.6 }, { d: 'M50 36 52 48 64 50 52 52 50 64 48 52 36 50 48 48Z' + circulo(30, 50, 1.8) + circulo(70, 50, 1.8), f: 1 }]],
  marco: ['Marco', [{ d: 'M4 4H96V96H4Z', w: 2.4 }]],
  disco: ['Disco', [{ d: circulo(50, 50, 48), f: 1 }]],
  bloque: ['Bloque', [{ d: 'M2 2H98V98H2Z', f: 1 }]],
};
export function dibujarSimbolo(ctx, id, color) {
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.fillStyle = ctx.strokeStyle = color;
  for (const p of SIMBOLOS[id]?.[1] ?? []) { const d = (p.c ??= new Path2D(p.d)); if (p.f) ctx.fill(d, p.par ? 'evenodd' : 'nonzero'); else { ctx.lineWidth = p.w; ctx.stroke(d); } }
}
