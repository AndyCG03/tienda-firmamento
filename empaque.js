// Empaque celestial al agregar al carrito: la pieza baja a una caja de luz, se cierra, se amarra y vuela al carrito.
import { ALAS } from './simbolos.js';
let veces = 0;
const ESTRELLA = 'M0-12 1.3-3.1 5.3-5.3 3.1-1.3 9 0 3.1 1.3 5.3 5.3 1.3 3.1 0 12-1.3 3.1-5.3 5.3-3.1 1.3-9 0-3.1-1.3-5.3-5.3-1.3-3.1z';
const estrella = (c = '') => `<svg class="${c}" viewBox="-12 -12 24 24" aria-hidden="true"><path d="${ESTRELLA}"/></svg>`;

export function empacar({ img, origen, destino, verso, cita }) {
  const capa = document.createElement('div'), ritmo = veces++ ? 1.5 : 1; capa.className = 'empaque'; // desde la segunda vez va más rápido
  capa.innerHTML = `<div class="em-cielo"></div><div class="em-centro"><div class="em-rayos"></div>
    <svg class="em-ala iz" viewBox="0 0 50 100"><path d="${ALAS[0]}"/></svg><svg class="em-ala de" viewBox="50 0 50 100"><path d="${ALAS[1]}"/></svg>
    <div class="em-caja"><i class="em-fondo"></i><i class="em-luz"></i><div class="em-pieza"><img alt=""></div><i class="em-frente"></i><i class="em-liston h"></i><i class="em-liston v"></i><i class="em-tapa"><b></b></i>${estrella('em-sello')}</div></div>
    <p class="em-verso"></p>`;
  const $ = (s) => capa.querySelector(s); $('img').src = img; $('.em-verso').innerHTML = '<span></span><cite></cite>'; $('.em-verso span').textContent = verso; $('.em-verso cite').textContent = cita;
  document.body.append(capa);
  const vivas = []; let fin; const listo = new Promise((ok) => (fin = ok));
  const an = (el, k, delay, duration, easing = 'cubic-bezier(.3,.7,.2,1)', fill = 'both') => { const a = el.animate(k, { delay, duration, easing, fill }); a.playbackRate = ritmo; vivas.push(a); return a; };
  const c = $('.em-caja').getBoundingClientRect(), p = $('.em-pieza'), q = p.getBoundingClientRect(), o = origen?.width ? origen : { left: innerWidth / 2 - 60, top: innerHeight * .6, width: 120, height: 150 };
  const dx = o.left + o.width / 2 - (q.left + q.width / 2), dy = o.top + o.height / 2 - (q.top + q.height / 2), e = Math.min(3.4, o.width / q.width), sube = -c.height * 1.32;

  an($('.em-cielo'), [{ opacity: 0 }, { opacity: 1 }], 0, 380, 'ease');
  an($('.em-caja'), [{ transform: 'translateY(46vh)' }, { transform: 'none' }], 120, 680, 'cubic-bezier(.2,.9,.25,1.12)');
  an($('.em-tapa'), [{ transform: `translateY(${-c.height * 2.6}px) rotate(-9deg)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translateY(${-c.height * 1.5}px) rotate(-5deg)`, offset: .45 }, { transform: 'none' }], 1080, 480, 'cubic-bezier(.5,0,.4,1)');
  an(p, [{ transform: `translate(${dx}px,${dy}px) scale(${e})` }, { transform: `translate(0,${sube}px) scale(1.5) rotate(-3deg)` }], 0, 700, 'cubic-bezier(.3,.6,.2,1)');
  an(p, [{ transform: `translate(0,${sube}px) scale(1.5) rotate(-3deg)` }, { transform: 'translate(0,0) scale(.92)' }], 720, 460, 'cubic-bezier(.5,0,.7,.6)', 'forwards');
  an($('.em-rayos'), [{ opacity: 0, transform: 'scale(.4) rotate(0)' }, { opacity: 1, transform: 'scale(1) rotate(24deg)', offset: .45 }, { opacity: .55, transform: 'scale(1.05) rotate(60deg)' }], 420, 2000, 'ease-out');
  an($('.em-luz'), [{ opacity: .4, transform: 'scaleY(.5)' }, { opacity: 1, transform: 'scaleY(1.25)', offset: .55 }, { opacity: 0, transform: 'scaleY(.2)' }], 560, 1000, 'ease-in-out');
  an($('.em-caja'), [{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: .35 }, { transform: 'scale(.98,1.03)', offset: .7 }, { transform: 'none' }], 1540, 260, 'ease-out', 'none');
  an($('.em-liston.v'), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 1600, 260); an($('.em-liston.h'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 1680, 260);
  an($('.em-sello'), [{ transform: 'translate(-50%,-50%) scale(0) rotate(-160deg)' }, { transform: 'translate(-50%,-50%) scale(1.35) rotate(12deg)', offset: .7 }, { transform: 'translate(-50%,-50%) scale(1)' }], 1840, 380);
  an($('.em-verso'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 420, 500);
  for (const [s, f] of [['.iz', 1], ['.de', -1]]) an($('.em-ala' + s), [{ transform: `scaleX(0) rotate(${30 * f}deg)`, opacity: 0 }, { transform: `scaleX(1) rotate(${-8 * f}deg)`, opacity: 1, offset: .4 }, { transform: `rotate(${14 * f}deg)`, opacity: 1, offset: .58 }, { transform: `rotate(${-10 * f}deg)`, opacity: 1, offset: .76 }, { transform: `rotate(${12 * f}deg)`, opacity: 1, offset: .9 }, { transform: `rotate(${-6 * f}deg)`, opacity: 1 }], 2020, 1080, 'ease-in-out');
  for (let i = 0; i < 16; i++) { const s = document.createElement('i'), a = (i / 16) * Math.PI * 2 + .2, r = 110 + (i % 4) * 34; s.className = 'em-chispa'; s.innerHTML = estrella(); s.style.setProperty('--t', `${15 + (i % 3) * 9}px`); $('.em-centro').append(s); an(s, [{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r}px)) scale(1) rotate(90deg)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.18}px),calc(-50% + ${Math.sin(a) * r * 1.18 + 26}px)) scale(0) rotate(160deg)`, opacity: 0 }], 1880 + (i % 5) * 22, 900, 'cubic-bezier(.1,.7,.3,1)'); }
  const m = $('.em-centro').getBoundingClientRect(), X = destino.left + destino.width / 2 - (m.left + m.width / 2), Y = destino.top + destino.height / 2 - (m.top + m.height / 2);
  an($('.em-cielo'), [{ opacity: 1 }, { opacity: 0 }], 2560, 460, 'ease', 'forwards'); an($('.em-verso'), [{ opacity: 1 }, { opacity: 0 }], 2480, 260, 'ease', 'forwards'); an($('.em-rayos'), [{ opacity: .55 }, { opacity: 0 }], 2440, 260, 'ease', 'forwards');
  an($('.em-centro'), [0, .2, .4, .6, .8, 1].map((t) => ({ transform: `translate(${X * t ** 1.5 - Math.sin(t * Math.PI) * innerWidth * .07}px,${Y * t + Math.sin(t * Math.PI) * 26}px) scale(${1 - .93 * t ** 1.2}) rotate(${Math.sin(t * Math.PI) * -9}deg)` })), 2460, 640, 'cubic-bezier(.45,0,.6,1)', 'forwards').finished.then(acabar, acabar);
  let ya = false; function acabar() { if (ya) return; ya = true; capa.remove(); fin(); }
  capa.addEventListener('click', () => { vivas.forEach((a) => { try { a.cancel(); } catch {} }); acabar(); });
  setTimeout(acabar, 4200); return listo;
}
