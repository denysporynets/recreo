{
const PISTAS = 1; // por partida: una sola, para guardarla hasta que haga falta de verdad
const VERSION = 16; // el mismo número que en sw.js
const L = Logica, $ = i => document.getElementById(i), DIA = 864e5;
const svg = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const I = {
  corona: svg('<path d="M3 8.5l4.6 3.6L12 5l4.4 7.1L21 8.500l-1.800 10.500H4.800z" fill="currentColor"/>'), x: svg('<path d="M4 4l16 16M20 4L4 20" stroke-width="4"/>'),
  sol: '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="#e58a00" stroke-width="2.400" stroke-linecap="round"><path d="M12 1.800v2.400M12 19.800v2.400M1.800 12h2.400M19.800 12h2.400M4.800 4.800l1.700 1.700M17.500 17.500l1.700 1.700M4.800 19.200l1.700-1.700M17.500 6.500l1.700-1.700"/></g><circle cx="12" cy="12" r="5.800" fill="#ffc02e" stroke="#e58a00" stroke-width="1.500"/></svg>',
  luna: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 14.800A9 9 0 1 1 9.200 3.500a7.400 7.400 0 0 0 11.300 11.300z" fill="#5a6be0" stroke="#3543ad" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  noche: svg('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z" fill="currentColor"/>'), dia: svg('<circle cx="12" cy="12" r="4.500" fill="currentColor"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5"/>'),
  pausa: svg('<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3.400"/>'), ayuda: svg('<circle cx="12" cy="12" r="9.500"/><path d="M9.300 9.300a2.800 2.800 0 1 1 4 2.600c-.9.400-1.300 1-1.300 1.900M12 17.200v.1"/>'),
  deshacer: svg('<path d="M8 5L4 9l4 4M4.500 9H14a5.500 5.500 0 0 1 0 11h-3"/>'), reinicio: svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4"/>'), pista: svg('<path d="M9 18h6M10 21.500h4M8.500 14.800A6.500 6.500 0 1 1 15.500 14.800c-.6.500-.8 1-.8 1.700H9.300c0-.7-.2-1.200-.8-1.700z"/>'), hecho: svg('<path d="M4 13l5 5L20 6"/>', 'style="stroke-width:3.400"'),
  vida: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.800S2.800 15.400 2.800 9A5.200 5.200 0 0 1 12 5.900 5.200 5.200 0 0 1 21.200 9c0 6.400-9.200 11.800-9.200 11.800z" fill="currentColor"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 4.9L10.58 1.9H13.42L13.7 4.9L15.81 5.78L18.14 3.85L20.15 5.86L18.22 8.19L19.1 10.3L22.1 10.58V13.42L19.1 13.7L18.22 15.81L20.15 18.14L18.14 20.15L15.81 18.22L13.7 19.1L13.42 22.1H10.58L10.3 19.1L8.19 18.22L5.86 20.15L3.85 18.14L5.78 15.81L4.9 13.7L1.9 13.42V10.58L4.9 10.3L5.78 8.19L3.85 5.86L5.86 3.85L8.19 5.78zM12 8.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 0 0 0-7.2z" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  barras: svg('<path d="M5 20v-6M12 20V9M19 20V4" stroke-width="3.400"/>'),
  crono: svg('<circle cx="12" cy="13.500" r="7.800"/><path d="M12 9.500v4l2.600 1.800M9.500 2.500h5"/>'), bandera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V3.500" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M8 4.200c4-1.700 6.500 1.500 11 .2v8.800c-4.500 1.300-7-1.900-11-.2z" fill="var(--tela,currentColor)"/></svg>', mina: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500v19M2.500 12h19M5.300 5.300l13.400 13.400M18.700 5.300L5.300 18.700" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="12" r="6.400" fill="currentColor"/><circle cx="9.800" cy="9.800" r="1.700" fill="#fff" opacity=".75"/></svg>',
  otro: svg('<path d="M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c1.700 0 2.900-1.100 3.900-2.700M13.600 9.700C14.600 8.100 15.800 7 17.500 7H21M18.500 4.200L21.300 7l-2.800 2.800M18.500 14.200l2.800 2.800-2.800 2.800"/>')
};
const ZONA = ['#f9a8c8', '#9cc5f7', '#ecd580', '#a5da95', '#f8b56f', '#c4aaf5', '#86dfdb', '#cbc8d4', '#ec7f73'];
const CAMPO = ['#ebd07c', '#9ad38b', '#f4b173', '#a5d8e6', '#d8b7ef', '#f3a7a0', '#c5dc72', '#e6cfa4', '#8fd0b5', '#f2c4dc'];
const NIV = ['Fácil', 'Media', 'Difícil'];
const crono = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
const seg = t => t.toFixed(2).replace('.', ',') + ' s';
const fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ------------------------------------------------------------------ guardado
let S = { res: {}, curso: {}, niv: {}, visto: {}, aj: {}, auto: true }, J = null;
const lee = () => { try { return JSON.parse(localStorage.getItem('recreo')) || {}; } catch { return {}; } };
const guarda = () => { try { localStorage.setItem('recreo', JSON.stringify(S)); } catch { } };
// se queda con la mejor marca: menos ayudas y, a igualdad, menos tiempo
const marca = (k, b) => { const a = S.res[k]; if (!a || b[1] < a[1] || (b[1] === a[1] && b[0] < a[0])) S.res[k] = b; };

// ------------------------------------------------------------------ ajustes: lo que no se toca sigue el valor de serie
// [mínimo, máximo, de serie]. Los tres de color se guardan aparte para el día (d) y la noche (n). Los límites mantienen legibles las fichas
const AJ = { toque: [120, 500, 180], tam: [.42, .64, .53], dbrillo: [.9, .985, .952], dcalidez: [0, .045, .0076], dfondo: [.3, .56, .525], nbrillo: [.825, .95, .88], ncalidez: [0, .05, .014], nfondo: [.2, .5, .355] };
const claveAj = k => k === 'tam' || k === 'toque' ? k : (oscuro() ? 'n' : 'd') + k;
const limpiaAj = a => { const o = {}; for (const k in AJ) if (typeof a?.[k] === 'number' && a[k] >= AJ[k][0] && a[k] <= AJ[k][1]) o[k] = a[k]; if (a?.mano === 'der') o.mano = 'der'; if (a?.info === true) o.info = true; if (a?.pistas === 2 || a?.pistas === 3) o.pistas = a.pistas; if (!o.toque && { m: 1, l: 1 }[a?.largo]) o.toque = a.largo === 'm' ? 280 : 420; if (a?.zoom === true) o.zoom = true; if (a?.rapido === false) o.rapido = false; if (a?.casilla === 'p' || a?.casilla === 'g') o.casilla = a.casilla; return o; };
const valorAj = k => { const c = claveAj(k); return S.aj[c] ?? AJ[c][2]; }, tope = () => PISTAS > 1 ? PISTAS : S.aj.pistas || PISTAS;
const viste = () => { const r = document.documentElement, s = r.style; for (const k of ['tam', 'brillo', 'calidez', 'fondo']) s.setProperty('--aj-' + k, valorAj(k)); s.setProperty('--aj-canto', oscuro() ? .186 : .136); s.setProperty('--aj-tinte', oscuro() ? .0149 : .0417); r.dataset.mano = S.aj.mano || 'izq'; r.dataset.info = S.aj.info ? 'si' : 'no'; s.setProperty('--casilla', { p: '35px', g: '49px' }[S.aj.casilla] || '42px'); };

// ------------------------------------------------------------------ retos del día: lunes y martes fáciles, fin de semana difícil
const NDIA = [2, 0, 0, 1, 1, 1, 2];
const reto = f => { const [a, m, d] = f.split('-').map(Number), fin = Date.UTC(a, m - 1, d), nv = NDIA[new Date(fin).getUTCDay()]; let i = 0; for (let t = Date.UTC(2026, 11, 25); t < fin; t += DIA) if (NDIA[new Date(t).getUTCDay()] === nv) i++; return { nv, i: i % 100 }; };
const racha = () => { const ids = Object.keys(JUEGOS), ok = f => ids.some(i => S.res[`d:${i}:${f}`]), d = new Date(); let n = 0; if (!ok(fecha(d))) d.setDate(d.getDate() - 1); while (ok(fecha(d))) { n++; d.setDate(d.getDate() - 1); } return n; };

// ------------------------------------------------------------------ juegos
// las zonas de Queens, cada una como una sola forma: se recorre su contorno y se redondean las esquinas, así los trazos siempre se unen
const zonas = ({ n, reg }, r = .17) => { const de = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? -1 : reg[y * n + x], formas = [];
  for (const z of new Set(reg)) { const sale = new Map(), pon = (a, b, c, d) => { const k = a + ',' + b; sale.set(k, [...(sale.get(k) || []), [c, d]]); }; let camino = '';
    reg.forEach((v, k) => { if (v !== z) return; const x = k % n, y = k / n | 0; if (de(x, y - 1) !== z) pon(x, y, x + 1, y); if (de(x + 1, y) !== z) pon(x + 1, y, x + 1, y + 1); if (de(x, y + 1) !== z) pon(x + 1, y + 1, x, y + 1); if (de(x - 1, y) !== z) pon(x, y + 1, x, y); });
    while (sale.size) { let [k] = sale.keys(), p = k.split(',').map(Number), v = null; const pts = []; // donde la zona se toca en diagonal, se gira a la derecha para no cruzarla
      while (sale.has(p + '')) { const o = sale.get(p + ''), i = v && o.length > 1 ? o.findIndex(([x, y]) => x - p[0] === -v[1] && y - p[1] === v[0]) : 0, [q] = o.splice(Math.max(0, i), 1); if (!o.length) sale.delete(p + ''); v = [q[0] - p[0], q[1] - p[1]]; pts.push({ p, v }); p = q; }
      const esq = pts.filter((e, i) => { const a = pts.at(i - 1).v; return a[0] !== e.v[0] || a[1] !== e.v[1]; }); camino += esq.map(({ p: [x, y], v: b }, i) => { const a = esq.at(i - 1).v; return `${i ? 'L' : 'M'}${x - a[0] * r} ${y - a[1] * r}Q${x} ${y} ${x + b[0] * r} ${y + b[1] * r}`; }).join('') + 'z'; }
    formas.push(`<path d="${camino}" fill="${ZONA[z]}"/>`); }
  return `<svg class="zonas" viewBox="0 0 ${n} ${n}" aria-hidden="true">${formas.join('')}</svg>`; };
const casilla = e => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]'); return el && $('tablero').contains(el) ? +el.dataset.k : -1; };
const JUEGOS = {
  reinas: { nombre: 'Queens', c: 'light-dark(#ff9db1,#5e2438)', ct: 'light-dark(#221c33,#ffe3ea)', vivo: 'light-dark(#ff9db1,#ff9db1)', regla: 'Una reina en cada fila, columna y color. No pueden tocarse.',
    ayuda: ['Coloca <b>una reina en cada fila, en cada columna y en cada zona de color</b>.', 'Dos reinas no pueden tocarse, ni siquiera en diagonal.', 'Toca una vez para tachar, dos para poner la reina y tres para borrar. Arrastra para tachar varias casillas.', 'Truco: empieza por las zonas pequeñas y por las que caben en una sola línea.'],
    abre: (s, n, i) => { const p = L.reinas.lee(s), c = L.baraja(Array.from({ length: p.n }, (_, k) => k), L.azar(i * 31 + n)); p.reg = p.reg.map(z => c[z]); return p; }, nuevo: p => Array(p.n * p.n).fill(0), dim: p => [p.n, p.n],
    autos: j => { const a = new Set(); if (S.auto) j.e.forEach((v, q) => v === 2 && j.e.forEach((w, k) => !w && k !== q && L.reinas.ataca(j.p, q, k) && a.add(k))); return a; },
    pinta: j => { const { p, e } = j, n = p.n, au = JUEGOS.reinas.autos(j), qs = e.flatMap((v, k) => v === 2 ? [k] : []);
      return (p.dibujo ||= zonas(p)) + e.map((v, k) => { const mal = v === 2 && qs.some(q => q !== k && L.reinas.ataca(p, q, k)), x = v === 1 || (!v && au.has(k)), r = k / n | 0, c = k % n;
        return `<button data-k="${k}" class="${x ? 'x ' : ''}${x && !v ? 'auto ' : ''}${mal ? 'mal' : ''}" aria-label="Fila ${r + 1}, columna ${c + 1}, zona ${L.COLORES[p.reg[k]]}${v === 2 ? ', reina' : x ? ', tachada' : ''}">${v === 2 ? I.corona : x ? I.x : ''}</button>`; }).join(''); },
    avance: j => { const q = j.e.flatMap((v, k) => v === 2 ? [k] : []); return q.filter(a => !q.some(b => a !== b && L.reinas.ataca(j.p, a, b))).length / j.p.n; },
    toca: (j, k) => { j.toque = k; const v = j.e[k], a = JUEGOS.reinas.autos(j).has(k); j.e[k] = v === 2 ? 0 : v === 1 || a ? 2 : 1; },
    gana: j => { const q = j.e.flatMap((v, k) => v === 2 ? [k] : []); return q.length === j.p.n && q.every((a, i) => q.every((b, m) => m <= i || !L.reinas.ataca(j.p, a, b))); },
    pista: j => { const sol = new Set(j.p.sol), k = j.e.findIndex((v, i) => (v === 2 && !sol.has(i)) || (v === 1 && sol.has(i)));
      if (k >= 0) return { foco: [k], txt: j.e[k] === 2 ? 'Esta reina no puede ir aquí. Quítala y repasa lo que dedujiste a partir de ella.' : 'Has tachado una casilla que hace falta. Quita la marca antes de seguir.', haz: () => j.e[k] = 0 };
      const s = L.reinas.paso(j.p, new Set(j.e.flatMap((v, i) => v === 2 ? [i] : [])), new Set(j.e.flatMap((v, i) => v === 1 ? [i] : []))); return s && { foco: s.foco, meta: s.celdas, txt: s.txt, haz: () => s.celdas.forEach(c => j.e[c] = s.tipo === 'reina' ? 2 : 1) }; } },

  tango: { nombre: 'Tango', c: 'light-dark(#2d2a6e,#25225c)', ct: '#fff', vivo: 'light-dark(#2d2a6e,#aab4ff)', regla: 'Tres soles y tres lunas por línea. Nunca tres iguales seguidos.',
    ayuda: ['Rellena el tablero: <b>cada fila y cada columna lleva tres soles y tres lunas</b>.', 'No puede haber tres iguales seguidos, ni en horizontal ni en vertical.', 'El signo <b>=</b> une dos casillas iguales. El signo <b>×</b>, dos distintas.', 'Toca una vez para el sol, dos para la luna y tres para borrar.', 'Truco: busca parejas juntas y huecos entre dos iguales. Después, cuenta.'],
    abre: s => { const p = L.tango.lee(s); p.sol = L.tango.resuelve(p).g; return p; }, nuevo: p => [...p.g], dim: () => [6, 6],
    malas: j => { const m = new Set(), { p, e } = j; for (const l of L.tango.lineas) { const v = l.c.map(c => e[c]); for (let i = 0; i < 6; i++) { if (i > 1 && v[i] && v[i] === v[i - 1] && v[i] === v[i - 2]) [i, i - 1, i - 2].forEach(q => m.add(l.c[q])); if (i < 5) { const s = l.t === 'fila' ? p.h[l.c[i]] : p.v[l.c[i]]; if (s && v[i] && v[i + 1] && (s === 1) !== (v[i] === v[i + 1])) { m.add(l.c[i]); m.add(l.c[i + 1]); } } } for (const x of [1, 2]) if (v.filter(y => y === x).length > 3) l.c.forEach((c, i) => v[i] === x && m.add(c)); } return m; },
    pinta: j => { const m = JUEGOS.tango.malas(j), { p, e } = j; return e.map((v, k) => `<button data-k="${k}" class="${p.g[k] ? 'fija ' : ''}${m.has(k) ? 'mal' : ''}" aria-label="Fila ${(k / 6 | 0) + 1}, columna ${k % 6 + 1}${['', ', sol', ', luna'][v]}">${v ? v === 1 ? I.sol : I.luna : ''}</button>`).join(''); },
    avance: j => { const l = j.p.g.filter(v => !v).length; return 1 - j.e.filter(v => !v).length / l; },
    llenas: j => { const m = JUEGOS.tango.malas(j); return L.tango.lineas.filter(l => l.c.every(c => j.e[c] && !m.has(c))); },
    toca: (j, k) => { if (!j.p.g[k]) j.e[k] = (j.e[k] + 1) % 3; },
    gana: j => !j.e.includes(0) && !JUEGOS.tango.malas(j).size,
    pista: j => { const k = j.e.findIndex((v, i) => v && v !== j.p.sol[i]); if (k >= 0) return { foco: [k], txt: `Aquí no puede ir ${j.e[k] === 1 ? 'un sol' : 'una luna'}. Bórralo y repasa esa fila y esa columna.`, haz: () => j.e[k] = 0 };
      const s = L.tango.paso(j.p, j.e); return s && { foco: s.foco, meta: s.celdas, txt: s.txt, haz: () => s.celdas.forEach(c => j.e[c] = s.val) }; } },

  fusion: { nombre: 'Sum Up', c: 'light-dark(#ffa64d,#6a3a12)', ct: 'light-dark(#221c33,#ffe8d1)', vivo: 'light-dark(#ffa64d,#ffa64d)', regla: 'Une números iguales hasta dejar uno solo.',
    ayuda: ['Arrastra un número sobre un vecino <b>con el mismo número</b>: se suman y ocupan la casilla de destino.', 'La casilla de la que sales queda vacía y <b>ya no se puede cruzar</b>. En diagonal no vale.', 'Las fichas <b>+3</b> o <b>×2</b> se unen a cualquier número, pero solo una vez. La <b>÷2</b> parte por la mitad, y solo sirve con números pares.', 'Ganas cuando queda un único número. También puedes tocar una ficha y luego su vecina.', 'Truco: antes de unir, mira con quién se juntará el resultado. El orden y el sentido importan.'],
    abre: s => L.fusion.lee(s), nuevo: p => [...p.t], dim: p => [p.w, p.t.length / p.w],
    pinta: j => j.e.map((v, k) => v ? `<button data-k="${k}" class="${v >= 3000 ? 'entre' : v >= 2000 ? 'por' : v >= 1000 ? 'suma' : 'n' + Math.min(6, 1 + Math.floor(Math.log2(v)))} ${j.sel === k ? 'sel' : ''} ${j.nace === k ? 'nace' : ''}" aria-label="${L.fusion.txt(v)}, fila ${(k / j.p.w | 0) + 1}, columna ${k % j.p.w + 1}">${L.fusion.txt(v)}</button>` : `<div class="hueco" data-k="${k}"></div>`).join(''),
    avance: j => { const n = j.p.t.filter(Boolean).length; return (n - j.e.filter(Boolean).length) / (n - 1); },
    une: (j, a, b) => { const s = a >= 0 && b >= 0 && a !== b && L.fusion.vec(j.p.w, j.e.length, a).includes(b) && L.fusion.une(j.e[a], j.e[b]); if (!s) return false; j.e[a] = 0; j.e[b] = s; j.nace = b; return true; },
    gana: j => { const q = j.e.filter(Boolean); return q.length === 1 && q[0] < 1000; },
    pista: j => { const F = L.fusion, w = j.p.w, s = F.resuelve(j.e, w);
      if (s?.length) { const [a, b, v] = s[0], ta = j.e[a], tb = j.e[b], t = [...j.e]; t[a] = 0; t[b] = v; const par = F.vec(w, t.length, b).find(k => t[k] === v), com = F.vec(w, t.length, b).some(k => t[k] >= 1000), fin = t.filter(Boolean).length === 1;
        return { foco: [a, b], meta: [b], txt: `Arrastra el ${F.txt(ta)} hacia ${b === a + 1 ? 'la derecha' : b === a - 1 ? 'la izquierda' : b > a ? 'abajo' : 'arriba'}, sobre el ${F.txt(tb)}: hace ${v}. ${fin ? 'Es la última unión.' : par !== undefined ? `Al caer ahí, queda junto a otro ${v}.` : com ? 'Al caer ahí, sigue teniendo al lado un comodín.' : 'Todavía no tiene pareja, pero así las demás fichas siguen conectadas.'}`, haz: () => JUEGOS.fusion.une(j, a, b) }; }
      for (let i = j.hist.length - 1; i >= 0; i--) if (F.resuelve(j.hist[i], w)?.length) { const n = j.hist.length - i; return { foco: [], txt: `Desde aquí ya no se puede terminar. ${n === 1 ? 'La última unión' : `La unión de hace ${n} jugadas`} fue la que lo bloqueó. Vuelve a ese punto y prueba otra.`, haz: () => { j.e = j.hist[i]; j.hist.length = i; }, sinHist: true }; } return null; } },

  parcelas: { nombre: 'Patches', c: 'light-dark(#8fd48a,#214a2b)', ct: 'light-dark(#221c33,#ddf6da)', vivo: 'light-dark(#8fd48a,#8fd48a)', regla: 'Divide el terreno en rectángulos con una sola pista cada uno.',
    ayuda: ['Cubre todo el terreno con <b>rectángulos que contengan una sola pista</b> cada uno.', 'El número dice cuántas casillas ocupa. Si no hay número, lo deduces tú.', 'La forma de la pista también cuenta: <b>cuadrada, alta o ancha</b>. Si es redonda, vale cualquiera.', 'Arrastra de esquina a esquina para trazar. Toca una parcela para quitarla.', 'Truco: mira las esquinas y las casillas a las que solo llega una pista.'],
    abre: s => { const p = L.parcelas.lee(s); p.sol = L.parcelas.resuelve(p).m; return p; }, nuevo: () => [], dim: p => [p.w, p.h],
    dueña: (p, r) => { const cs = L.parcelas.celdas(p, r), q = p.pis.flatMap((x, i) => cs.includes(x.c) ? [i] : []); return q.length === 1 && L.parcelas.cabe(p.pis[q[0]], r) ? q[0] : -1; },
    pos: (p, r) => `left:${r[1] / p.w * 100}%;top:${r[0] / p.h * 100}%;width:${(r[3] - r[1] + 1) / p.w * 100}%;height:${(r[2] - r[0] + 1) / p.h * 100}%`,
    pinta: j => { const { p, e } = j; return e.map(r => { const i = JUEGOS.parcelas.dueña(p, r); return `<div class="par ${i < 0 ? 'mala' : ''}" style="${JUEGOS.parcelas.pos(p, r)};background:${CAMPO[Math.max(0, i) % 10]}"></div>`; }).join('') + Array.from({ length: p.w * p.h }, (_, k) => { const q = p.pis.find(x => x.c === k); return `<div class="cel" data-k="${k}">${q ? `<span class="pis f${q.f}">${q.n || ''}</span>` : ''}</div>`; }).join(''); },
    avance: j => j.e.reduce((s, r) => s + (JUEGOS.parcelas.dueña(j.p, r) >= 0 ? L.parcelas.area(r) : 0), 0) / (j.p.w * j.p.h),
    traza: (j, a, b) => { const w = j.p.w, r = [Math.min(a / w | 0, b / w | 0), Math.min(a % w, b % w), Math.max(a / w | 0, b / w | 0), Math.max(a % w, b % w)]; return r; },
    pon: (j, r) => { const cs = new Set(L.parcelas.celdas(j.p, r)); j.e = j.e.filter(q => !L.parcelas.celdas(j.p, q).some(c => cs.has(c))); if (r[0] !== r[2] || r[1] !== r[3]) j.e.push(r); },
    gana: j => { const { p, e } = j; return e.length === p.pis.length && e.every(r => JUEGOS.parcelas.dueña(p, r) >= 0) && e.reduce((s, r) => s + L.parcelas.area(r), 0) === p.w * p.h; },
    pista: j => { const { p, e } = j, m = new Map(); for (const r of e) { const i = JUEGOS.parcelas.dueña(p, r); if (i < 0 || p.sol.get(i).join() !== r.join()) return { foco: L.parcelas.celdas(p, r), txt: i < 0 ? 'Esta parcela no cumple su pista. Quítala y vuelve a mirar el número y la forma.' : 'Esta parcela cumple su pista, pero deja a otra sin sitio. Quítala.', haz: () => j.e = j.e.filter(q => q !== r) }; m.set(i, r); }
      const s = L.parcelas.paso(p, m); return s && { foco: s.nivel === 2 ? s.foco : [p.pis[s.i].c], txt: s.txt, haz: () => JUEGOS.parcelas.pon(j, s.r) }; } },

  gemelos: { nombre: 'Pairs', c: 'light-dark(#c5b4f6,#40306b)', ct: 'light-dark(#221c33,#ece5ff)', vivo: 'light-dark(#c5b4f6,#c5b4f6)', limite: L.gemelos.LIMITE, fases: L.gemelos.FASES, hex: true, regla: 'Toca un objeto que esté repetido.',
    ayuda: ['Casi todos los objetos son distintos, pero <b>algunos están repetidos</b>.', 'Toca uno de los dos y la pareja desaparece. Encuentra todas para pasar de fase: <b>se empieza con tres</b> y cada fase trae un tablero mayor.', 'Son <b>cinco fases y dos minutos y medio</b> en total. De serie hay <b>una pista por partida</b> y resta 10 segundos.', 'Tienes <b>tres vidas</b>. Con cada fallo pierdes una y cambia el tablero. Si las pierdes todas, vuelves a la fase anterior con tres nuevas.', 'Truco: no busques un objeto concreto. Barre por colores y compara solo los que comparten color.'],
    abre: (s, n, i) => partida('gemelos', n, i), v: 5, nuevo: () => ({ v: 5, f: 0, x: [] }), dim: (p, e) => dimHex(p.fase(e)),
    faltan: j => { const a = j.p.fase(j.e).objs; return a.flatMap((v, k) => a.indexOf(v) !== k && !j.e.x.includes(k) ? [[a.indexOf(v), k]] : []); },
    pinta: j => { const F = j.p.fase(j.e); return F.objs.map((v, k) => `<button data-k="${k}" class="${j.e.x.includes(k) ? 'fuera' : ''} ${j.malo === k ? 'malo' : ''}" style="${sitio(F, k)}"><span>${v}</span></button>`).join(''); },
    estado: j => { const n = JUEGOS.gemelos.faltan(j).length; return [`Fase ${j.e.f + 1}/${L.gemelos.FASES}`, n === 1 ? '1 pareja' : `${n} parejas`]; },
    toca: (j, k) => { if (j.e.x.includes(k)) return; const p = JUEGOS.gemelos.faltan(j).find(q => q.includes(k)); if (!p) { j.malo = k; return 'mal'; } j.e.x.push(...p); if (!JUEGOS.gemelos.faltan(j).length) { if (j.e.f < L.gemelos.FASES - 1) j.e = { ...j.e, f: j.e.f + 1, x: [] }; else j.e.fin = true; } },
    gana: j => !!j.e.fin,
    sinPista: j => !!j.ayuda,
    pista: j => { const p = JUEGOS.gemelos.faltan(j)[0]; quita(j, 10); return { foco: p, txt: 'Aquí tienes una pareja. Toca cualquiera de las dos.' }; } },

  ausente: { nombre: 'One Missing', c: 'light-dark(#73d0f2,#11415a)', ct: 'light-dark(#221c33,#dcf4ff)', vivo: 'light-dark(#73d0f2,#73d0f2)', limite: L.ausente.LIMITE, fases: L.ausente.FASES, hex: true, regla: 'Están todos menos uno. ¿Cuál falta?',
    ayuda: ['El tablero tiene <b>todos los números del 1 al N, menos uno</b>. Elige abajo el que falta.', 'Son <b>cinco fases y dos minutos y medio</b> en total. Cada fase trae más números y más opciones.', 'Tienes <b>tres vidas</b>. Con cada fallo pierdes una y 8 segundos, te enseño dónde estaba ese número y cambia el tablero. Si las pierdes todas, vuelves a la fase anterior con tres nuevas.', 'De serie hay <b>una pista por partida</b>: descarta opciones y resta 10 segundos.', 'Truco: no repases el tablero entero. Coge las opciones de una en una y búscalas. Si no quieres saltarte ninguna zona, barre por columnas.'],
    abre: (s, n, i) => partida('ausente', n, i), v: 4, nuevo: () => ({ v: 4, f: 0, x: [] }), dim: (p, e) => dimHex(p.fase(e)),
    pinta: j => { const F = j.p.fase(j.e); return F.nums.map((n, k) => `<div data-k="${k}" class="i${F.tinta[k]} ${j.malo === k ? 'malo' : ''}" style="${sitio(F, k)}"><span>${n}</span></div>`).join(''); },
    estado: j => [`Fase ${j.e.f + 1}/${L.ausente.FASES}`, `1 al ${j.p.fase(j.e).N}`],
    opciones: j => j.p.fase(j.e).opc.map(n => `<button data-n="${n}" class="${j.cae && j.mala === n ? 'mala' : ''}" ${j.e.x.includes(n) ? 'disabled' : ''}>${n}</button>`).join(''),
    toca: (j, n) => { const F = j.p.fase(j.e); if (j.e.x.includes(n)) return; if (n !== F.falta) { quita(j, 8); j.malo = F.nums.indexOf(n); j.mala = n; return 'mal'; }
      if (j.e.f < L.ausente.FASES - 1) j.e = { ...j.e, f: j.e.f + 1, x: [] }; else j.e.fin = true; },
    gana: j => !!j.e.fin,
    sinPista: j => { const F = j.p.fase(j.e); return F.opc.every(n => n === F.falta || j.e.x.includes(n)); },
    pista: j => { const F = j.p.fase(j.e), q = F.opc.filter(n => n !== F.falta && !j.e.x.includes(n)).slice(0, F.opc.length > 4 ? 2 : 1); if (!q.length) return null; quita(j, 10); j.e.x.push(...q); return { foco: q.map(n => F.nums.indexOf(n)), txt: q.length > 1 ? `El ${q[0]} y el ${q[1]} sí están: los tienes marcados.` : `El ${q[0]} sí está: lo tienes marcado.` }; } },

  minas: { nombre: 'Mines', c: 'light-dark(#6fd6c0,#1c5a4e)', ct: 'light-dark(#221c33,#d6f7ef)', vivo: 'light-dark(#6fd6c0,#6fd6c0)', azar: true, regla: 'Abre todo lo que no sea mina. Siempre se puede deducir.',
    ayuda: ['Cada número dice <b>cuántas minas lo tocan</b>, también en diagonal. Abre todas las casillas que no tengan mina.', '<b>Nunca hay que adivinar</b>: todos los tableros se resuelven pensando. Si no ves salida, hay una.', 'Toca para abrir y mantén pulsado para poner una bandera. El botón <b>Bandera</b> lo invierte, y también tocar una zona ya descubierta: las casillas tapadas se ribetean de rojo cuando un toque marca.', 'Toca un número que ya tenga sus banderas y se abre el resto. Si solo le caben minas, las marca todas.', 'Si pisas una mina, se acaba. Puedes repetir ese mismo tablero o pedir otro.', 'Fácil cabe en la pantalla. Media tiene 16 × 16 casillas y Difícil empieza en 16 × 30 con <b>99 minas</b> y crece con cada nivel, hasta 24 × 30 con 150. Arrastra para moverte. En Ajustes eliges el tamaño de las casillas o el zoom con dos dedos.', 'El <b>modo Récord</b>, en la pausa, es siempre el experto clásico: 16 × 30 y 99 minas. Guarda tus tres mejores tiempos, sin pistas y contando desde el primer toque.', 'Truco: compara dos números vecinos. Lo que le falta a uno suele decir algo del otro.'],
    abre: (s, n, i) => { if (!s) return L.minas.genera(n, i); const [w, h, i0, m] = s.split(';'), p = { w: +w, h: +h, i: +i0, m: [...m].map(x => x === '1') }, V = L.minas.vec(p.w, p.h); p.t = p.m.filter(Boolean).length; p.n = p.m.map((x, k) => x ? 0 : V[k].filter(c => p.m[c]).length); return p; }, escribe: p => [p.w, p.h, p.i, p.m.map(Number).join('')].join(';'),
    nuevo: p => { const e = Array(p.w * p.h).fill(0); L.minas.abre(p, e, p.i); return e; }, dim: p => tumbado.matches ? [p.h, p.w] : [p.w, p.h],
    pinta: j => j.e.map((v, k) => { const { p } = j, m = p.m[k], ve = j.fin && m && v !== 3 ? j.perdida ? v === 2 ? 2 : 4 : 2 : v, n = p.n[k], mal = j.perdida && v === 2 && !m;
      return `<button data-k="${k}" class="${ve === 1 ? `abi i${[, 0, 2, 1, 3, 4, 5, 6, 7][n] ?? 8}` : ve === 3 ? 'boom' : 'tapa'}${j.malo === k ? ' malo' : ''}${mal ? ' mal' : ''}" aria-label="Fila ${(k / p.w | 0) + 1}, columna ${k % p.w + 1}, ${ve === 1 ? n || 'vacía' : ve === 2 ? 'bandera' : ve > 2 ? 'mina' : 'tapada'}">${ve === 1 ? n ? `<span>${n}</span>` : '' : ve === 2 ? I.bandera : ve > 2 ? I.mina : ''}</button>`; }).join(''),
    estado: j => [j.rec ? records()[0] ? `Récord ${seg(records()[0].t)}` : 'Récord' : j.hoy ? 'Reto de hoy' : `Nivel ${j.n}`, `<i class="quedan">${I.bandera}</i>${Math.max(0, j.p.t - j.e.filter(v => v > 1).length)}`],
    avance: j => { const a = e => e.filter(v => v === 1).length, i = j.p.ini ||= a(JUEGOS.minas.nuevo(j.p)); return Math.max(0, a(j.e) - i) / (j.e.length - j.p.t - i); },
    // «otro»: toque largo, o al revés si está puesto el modo bandera
    toca: (j, k, otro = false) => { const { p, e } = j, V = L.minas.vec(p.w, p.h)[k], abre = c => { if (p.m[c]) { e[c] = 3; j.golpes.push(c); } else L.minas.abre(p, e, c); }; j.golpes = []; j.toque = k;
      if (e[k] === 1) { const u = V.filter(c => !e[c]), b = V.filter(c => e[c] > 1).length; if (u.length && b === p.n[k]) u.forEach(abre); else if (u.length && b + u.length === p.n[k]) u.forEach(c => e[c] = 2);
        else if (!otro && S.aj.rapido !== false) j.bandera = !j.bandera; return; } // nada que resolver ahí: cambia entre abrir y marcar
      if (e[k] === 3) return; if (!!j.bandera !== otro) e[k] = e[k] ? 0 : 2; else if (!e[k]) abre(k); },
    gana: j => !j.perdida && j.e.every((v, k) => v === 1 || j.p.m[k]),
    pista: j => { const { p, e } = j, x = e.findIndex((v, k) => v === 2 && !p.m[k]); if (x >= 0) return { foco: [x], txt: 'Esta bandera sobra: aquí no hay mina. Quítala y repasa los números de alrededor.', haz: () => e[x] = 0 };
      const s = L.minas.paso(p, e); return s && { foco: s.foco, meta: [...s.seguras, ...s.minas], txt: s.txt, haz: () => { s.minas.forEach(c => e[c] = 2); s.seguras.forEach(c => L.minas.abre(p, e, c)); } }; } }
};
// cada fallo saca otro tablero de la misma fase: sale de otra semilla, siempre la misma para que la partida se pueda retomar
const partida = (id, n, i) => { const v = {}, de = r => v[r] ||= L[id].genera(n, i + r * 1000003); return { fases: de(0).fases, fase: e => de(e.r || 0).fases[e.f] }; };
// rejillas de hexágonos: aquí solo columna y fila de cada ficha; el tamaño y los huecos los calcula el estilo para llenar la pantalla
const tumbado = matchMedia('(orientation:landscape) and (max-height:560px)');
const dimHex = F => [F.w, F.h], sitio = (F, k) => `--c:${k % F.w};--f:${(k / F.w | 0) + k % F.w % 2 / 2}`;

// ------------------------------------------------------------------ niveles: 30 por juego, diez por dificultad; se sube con tres victorias
const nivel = id => { const s = S.niv[id] ||= { d: 0, t: [[1, 0], [1, 0], [1, 0]] }; return { n: s.d * 10 + s.t[s.d][0], p: s.t[s.d][1], d: s.d }; };
const sube = id => { const s = (nivel(id), S.niv[id]), t = s.t[s.d]; if (++t[1] < 3) return false; t[1] = 0; if (t[0] < 10) t[0]++; else if (s.d < 2) s.d++; else { t[1] = 3; return false; } return true; };
const cambiaDif = (id, d) => { const v = nivel(id).d; if (v !== d) { S.curso[`g:${id}:${v}`] = S.curso['c:' + id]; S.curso['c:' + id] = S.curso[`g:${id}:${d}`]; delete S.curso[`g:${id}:${d}`]; S.niv[id].d = d; } guarda(); };
const puntos = p => `<i class="puntos">${[0, 1, 2].map(k => `<u class="${k < p ? 'si' : ''}"></u>`).join('')}</i>`;
const VIDAS = 3, quedan = e => e.vidas ?? VIDAS;
const vidas = j => `<i class="vidas" role="img" aria-label="${quedan(j.e)} de ${VIDAS} vidas">${[0, 1, 2].map(k => `<u class="${k < quedan(j.e) ? 'si' : j.cae && k === quedan(j.e) ? 'cae' : ''}">${I.vida}</u>`).join('')}</i>`;
const elige = (id, n) => { if (JUEGOS[id].limite || JUEGOS[id].azar) return 1 + Math.floor(Math.random() * 1e6); const d = (n - 1) / 10 | 0, w = (n - 1) % 10, g = ORDEN[id][d].slice(w * 10, w * 10 + 10), ult = S.curso['u:' + id], o = g.filter(i => !S.res[`p:${id}:${d}:${i}`] && i !== ult), q = o.length ? o : g.filter(i => i !== ult); return S.curso['u:' + id] = q[Math.random() * q.length | 0]; };

// ------------------------------------------------------------------ dibujo
const signos = (t, p) => { t.style.overflow = 'visible'; t.querySelectorAll('button').forEach((b, k) => { for (const [a, c] of [['h', p.h], ['v', p.v]]) if (c[k]) b.insertAdjacentHTML('beforeend', `<em class="${a}">${c[k] === 1 ? '=' : '×'}</em>`); }); };
const pinta = () => { const j = J, g = JUEGOS[j.id], t = $('tablero'), act = t.contains(document.activeElement) ? document.activeElement.dataset.k : null, [w, h] = g.dim(j.p, j.e);
  t.className = 't-' + j.id + (g.hex ? ' hex' : '') + (j.parado ? ' tapado' : '') + (j.cae ? ' fallo' : '') + (j.bandera && !j.fin ? ' marcando' : ''); $('juego').classList.toggle('rapido', !!g.limite); $('inicio').hidden = !j.parado; if (j.parado) { const s = j.t > 0; $('previa').innerHTML = s ? `<b>Fase ${j.e.f + 1} de ${g.fases}</b>Te quedan ${crono(Math.max(0, Math.ceil(g.limite - j.t)))}` : `<b>${g.regla}</b>${g.fases} fases en ${crono(g.limite)}, con tres vidas`; $('empieza').textContent = s ? 'Seguir' : 'Empezar'; }
  $('opciones').hidden = !g.opciones; if (g.opciones) { $('opciones').className = j.parado ? 'tapado' : ''; $('opciones').innerHTML = g.opciones(j); }
  $('fase').innerHTML = (g.estado ? g.estado(j) : [j.hoy ? 'Reto de hoy' : `Nivel ${j.n}`]).map(x => `<b>${x}</b>`).join('') + (g.limite ? vidas(j) : g.estado || j.hoy ? '' : puntos(j.fin && j.subio ? 3 : nivel(j.id).p)); reloj();
  const apl = !g.limite && !!j.ayuda?.haz; const usada = j.pistas >= tope(); $('pista').innerHTML = apl ? I.hecho + '<span>Aplicar</span>' : usada && !g.limite ? '<span>Pista usada</span>' : I.pista + '<span>Pista</span>'; $('pista').setAttribute('aria-label', apl ? 'Aplicar la pista' : usada ? 'Pista usada' : 'Pista'); $('pista').classList.toggle('lista', apl);
  t.style.setProperty('--w', w); t.style.setProperty('--h', h); t.innerHTML = g.pinta(j);
  if (j.id === 'tango') signos(t, j.p); else t.style.overflow = '';
  anima(j, t);
  const q = k => t.querySelector(`[data-k="${k}"]`); if (j.ayuda) { j.ayuda.foco?.forEach(k => q(k)?.classList.add('foco')); j.ayuda.meta?.forEach(k => j.id !== 'fusion' && q(k)?.classList.add('meta')); }
  if (act !== null) q(act)?.focus?.({ preventScroll: true });
  $('deshacer').innerHTML = j.id === 'minas' ? I.bandera + '<span>Bandera</span>' : I.deshacer + '<span>Deshacer</span>'; j.id === 'minas' ? $('deshacer').setAttribute('aria-pressed', !!j.bandera) : $('deshacer').removeAttribute('aria-pressed');
  $('deshacer').disabled = j.id === 'minas' ? j.fin : !j.hist.length || j.fin; $('deshacer').hidden = !!g.limite; $('pista').disabled = j.fin || j.parado || (j.pistas >= tope() && !j.ayuda?.haz) || !!g.sinPista?.(j); $('reini').disabled = j.fin || j.parado || (!g.limite && !j.hist.length);
  const atasco = j.id === 'fusion' && !j.fin && !L.fusion.jugadas(j.e, j.p.w).length;
  $('voz').className = j.ayuda || atasco ? 'habla' : ''; $('txt').textContent = j.ayuda ? j.ayuda.txt : atasco ? 'No quedan uniones posibles. Deshaz y prueba otro orden, o pide una pista.' : j.fin || j.hist.length ? '' : g.regla; j.nace = j.malo = -1; };
// marca lo que ha cambiado desde el último dibujo para animar solo eso
const firma = el => (el.closest('.t-reinas,.t-minas') ? el.dataset.k + el.classList.contains('abi') : '') + el.tagName + el.getAttribute('style') + el.innerHTML + /fuera/.test(el.className);
// zoom de Mines con dos dedos, si está activado: durante el gesto solo se escala; al soltar se fija el tamaño de casilla y se deja bajo los dedos lo mismo que había
const limites = () => { const m = $('marco'), t = $('tablero').style; return [Math.min((m.clientWidth - 12) / t.getPropertyValue('--w'), m.clientHeight / t.getPropertyValue('--h'), 42), 72]; };
const enfoca = () => { const t = $('tablero'), si = J?.id === 'minas' && S.aj.zoom, m = $('marco'); m[(si ? 'add' : 'remove') + 'EventListener']('touchstart', pellizca, { passive: false }); if (!si || !S.zoom) return t.style.removeProperty('--zoom'); const [a, b] = limites(); t.style.setProperty('--zoom', Math.max(a, Math.min(b, S.zoom)) + 'px'); };
const pellizca = e => { if (e.touches.length !== 2 || !J || J.fin) return; e.preventDefault(); if (ges) { clearTimeout(ges.largo); ges = null; } const m = $('marco'), t = $('tablero'), [a, b] = limites(), k0 = t.offsetWidth / t.style.getPropertyValue('--w'), R = t.getBoundingClientRect();
  const lee2 = e => { const [p, q] = e.touches; return { d: Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY), x: (p.clientX + q.clientX) / 2, y: (p.clientY + q.clientY) / 2 }; }, o = lee2(e), fx = (o.x - R.left) / R.width, fy = (o.y - R.top) / R.height; let u = o, z = 1; t.style.transition = 'none'; t.style.transformOrigin = `${fx * 100}% ${fy * 100}%`;
  const va = e => { if (e.touches.length < 2) return; e.preventDefault(); u = lee2(e); z = Math.max(a, Math.min(b, k0 * u.d / o.d)) / k0; t.style.transform = `translate(${u.x - o.x}px,${u.y - o.y}px) scale(${z})`; };
  const fin = e => { if (e.touches.length > 1) return; m.removeEventListener('touchmove', va); m.removeEventListener('touchend', fin); m.removeEventListener('touchcancel', fin); t.style.transform = t.style.transformOrigin = ''; S.zoom = Math.round(k0 * z * 10) / 10; t.style.setProperty('--zoom', S.zoom + 'px'); const r = t.getBoundingClientRect(); m.scrollBy({ left: r.left + fx * r.width - u.x, top: r.top + fy * r.height - u.y, behavior: 'instant' }); requestAnimationFrame(() => t.style.transition = ''); guarda(); };
  m.addEventListener('touchmove', va, { passive: false }); m.addEventListener('touchend', fin); m.addEventListener('touchcancel', fin); };
document.addEventListener('gesturestart', e => e.preventDefault());
// lleva la vista a una casilla en los tableros que no caben
const centra = (k, suave) => { const m = $('marco'), q = $('tablero').querySelector(`[data-k="${k}"]`); if (!q || J?.id !== 'minas') return; const a = m.getBoundingClientRect(), b = q.getBoundingClientRect(); m.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, top: b.top + b.height / 2 - a.top - a.height / 2, behavior: suave && !quieto.matches ? 'smooth' : 'instant' }); };
const g_ondas = { reinas: '.nuevo.auto', minas: '.nuevo' };
const anima = (j, t) => { const els = [...t.querySelectorAll('[data-k],.par')], ya = new Set(els.map(firma));
  if (j.entra && !j.parado) { j.entra = false; t.classList.add('entra'); els.forEach((e, i) => e.style.setProperty('--d', Math.round(i / els.length * 260) + 'ms')); }
  else if (j.fin && !j.visto) { j.visto = true; t.classList.add('gana'); els.forEach((e, i) => e.style.setProperty('--d', Math.round(i / els.length * 320) + 'ms')); }
  else if (j.antes) els.forEach(e => { if (!j.antes.has(firma(e))) e.classList.add('nuevo'); });
  if (g_ondas[j.id] && j.toque >= 0) { const n = j.p.n?.length ? j.p.w : j.p.n, [f, c] = [j.toque / n | 0, j.toque % n]; t.querySelectorAll(g_ondas[j.id]).forEach(e => { const k = +e.dataset.k; e.style.setProperty('--d', Math.max(Math.abs((k / n | 0) - f), Math.abs(k % n - c)) * 32 + 'ms'); }); j.toque = -1; }
  if (j.id === 'tango') { const l = JUEGOS.tango.llenas(j), cl = l.map(x => x.c.join()); if (j.llenas && !j.fin) l.forEach((x, i) => { if (!j.llenas.includes(cl[i])) x.c.forEach((k, m) => { const e = t.querySelector(`[data-k="${k}"]`); e.classList.add('linea'); e.style.setProperty('--d', m * 40 + 'ms'); }); }); j.llenas = cl; }
  j.antes = ya; };
const copia = e => JSON.parse(JSON.stringify(e));
const mueve = f => { if (!J || J.fin) return; const a = copia(J.e); f(); if (JSON.stringify(a) !== JSON.stringify(J.e)) { J.hist.push(a); J.ayuda = null; } tras(); };
const salva = () => { const j = J; if (j.quieto) return; S.curso[j.clave] = { e: j.e, i: j.i, n: j.n, t: Math.round(j.t), p: j.pistas, m: j.fallos, h: j.hist.slice(-60), z: j.z }; guarda(); };
// modo Récord de Mines: los tres mejores tiempos, con centésimas y solo si no se ha pedido pista
const records = () => Array.isArray(S.rec) ? S.rec : S.rec = [], limpiaRec = a => (Array.isArray(a) ? a : []).filter(x => typeof x?.t === 'number' && x.t > 0 && x.t < 1e5 && /^\d{4}-\d\d-\d\d$/.test(x.f)).map(({ t, f }) => ({ t, f })), podio = a => a.sort((x, y) => x.t - y.t).filter((x, i, v) => !i || x.t !== v[i - 1].t || x.f !== v[i - 1].f).slice(0, 3);
const mejores = () => records().length ? `<div class="niveles">${records().map((x, i) => `<div><span>${x.f.split('-').reverse().join('/')}</span><b>${seg(x.t)}</b></div>`).join('')}</div>` : '';
const tras = () => { const j = J; if (!j.fin && j.rec && JUEGOS[j.id].gana(j)) { const a = performance.now(); if (!$('hoja').open) j.t += Math.min(.3, (a - ult) / 1000); ult = a; j.fin = true; j.ayuda = null; delete S.curso[j.clave]; j.antesRec = records()[0]?.t; if (!j.pistas) { const m = { t: Math.round(j.t * 100) / 100, f: fecha() }; S.rec = podio([...records(), m]); j.puesto = S.rec.findIndex(x => x.t === m.t && x.f === m.f); } else j.puesto = -1; guarda(); pinta(); fiesta(); setTimeout(() => J === j && finRec(), 900); return; }
  if (!j.fin && JUEGOS[j.id].gana(j)) { j.fin = true; j.ayuda = null; delete S.curso[j.clave]; j.previa = S.res[j.marca]; marca(j.marca, [Math.round(j.t), j.pistas + j.fallos]); if (!j.hoy) j.subio = sube(j.id); guarda(); pinta(); fiesta(); setTimeout(() => J === j && fin(), 900); return; }
  salva(); pinta(); };

// ------------------------------------------------------------------ entrada táctil
let ges = null; const tab = $('tablero');
tab.addEventListener('pointerdown', e => { if (!J || J.fin || J.parado || ges || e.button) return; const k = casilla(e); if (k < 0) return; if (JUEGOS[J.id].opciones) return; if (JUEGOS[J.id].limite) return rapida(k); ges = { id: e.pointerId, k, u: k, x: e.clientX, y: e.clientY, mov: false, ini: copia(J.e) }; try { tab.setPointerCapture(e.pointerId); } catch { }
  if (J.id === 'parcelas') traza(k, k); if (J.id === 'minas') { const g = ges, j = J; g.largo = setTimeout(() => { if (ges !== g || J !== j || g.mov) return; g.hecho = true; pisa(g.k, true); }, valorAj('toque')); } }); // de serie, 0,18 s: está acostumbrado a marcar con un toque muy corto
// Mines: abre o marca, y si pisa una mina se acaba. No hay deshacer, así que del historial basta saber que se ha jugado
const pisa = (k, otro) => { const j = J; j.golpes = []; if (!j.hist.length) ult = performance.now(); // el tiempo empieza con el primer toque
  const abiertas = j.e.filter(v => v === 1).length; mueve(() => JUEGOS.minas.toca(j, k, otro)); j.hist = j.hist.slice(-1); if (!j.golpes.length) return;
  const x = Math.round(abiertas / (j.e.length - j.p.t) * 100); j.fin = j.perdida = j.visto = true; j.ayuda = null; delete S.curso[j.clave]; guarda(); j.malo = j.golpes[0]; pinta(); setTimeout(() => J === j && hoja(`<h2>¡Mina!</h2><p>Llevabas abierto el ${x} % del tablero${j.hoy || j.rec ? '' : ` del nivel ${j.n}`}, en ${crono(j.t)}.</p>${j.hoy ? '' : '<button class="pri" data-a="otro">Otro tablero</button>'}${j.rec ? '' : `<button ${j.hoy ? 'class="pri" ' : ''}data-a="mismo">Repetir este tablero</button>`}<button data-a="hub">Volver al inicio</button>`, 'fija'), j.rec ? 800 : 1300); };
// fallo: se pierde una vida y cambia el tablero; sin vidas se retrocede una fase y se recuperan las tres
const falla = () => { const j = J, e = j.e, v = quedan(e) - 1, atras = v === 0, f = atras ? Math.max(0, e.f - 1) : e.f, m = $('marco').getBoundingClientRect(), bajo = j.malo >= 0 && tab.querySelector(`[data-k="${j.malo}"]`).getBoundingClientRect().top > m.top + m.height * .45;
  j.fallos++; e.vidas = v; j.quieto = j.cae = true; reloj(); pinta();
  const a = $('aviso'); a.textContent = !atras ? tumbado.matches ? `Fallo. Te ${v === 1 ? 'queda una vida' : `quedan ${v} vidas`}` : 'Fallo. Cambia el tablero' : f < e.f ? `Sin vidas. Vuelves a la fase ${f + 1}` : 'Sin vidas. Repites la fase 1'; a.className = bajo ? 'arriba' : ''; a.hidden = false;
  setTimeout(() => { if (J !== j) return; a.hidden = true; j.quieto = j.cae = false; if (j.fin) return; j.e = { v: e.v, f, x: [], r: (e.r || 0) + 1, vidas: atras ? VIDAS : v }; j.antes = null; j.entra = true; reloj(); tras(); }, 1200); };
const rapida = k => { const j = J, f = j.e.f; if (j.quieto) return; j.ayuda = null; if (JUEGOS[j.id].toca(j, k) === 'mal') return falla();
  if (j.e.f === f) { reloj(); return tras(); }
  j.quieto = true; j.antes = null; const b = JUEGOS[j.id].opciones ? $('opciones').querySelector(`[data-n="${k}"]`) : tab.querySelector(`[data-k="${k}"]`); (j.id === 'gemelos' ? [...tab.querySelectorAll('[data-k]:not(.fuera)')].filter(x => x.innerText === b.innerText) : [b]).forEach(x => x?.classList.add('bien')); tab.classList.add('sale'); // fase superada: el tablero se recoge y entra el siguiente
  setTimeout(() => { j.quieto = false; j.entra = true; if (J === j && !j.fin) { reloj(); tras(); } }, 400); };
$('opciones').addEventListener('click', e => { const n = +e.target.dataset?.n; if (n && J && !J.fin && !J.parado) rapida(n); });
const traza = (a, b) => { tab.querySelector('.traza')?.remove(); const r = JUEGOS.parcelas.traza(J, a, b); tab.insertAdjacentHTML('beforeend', `<div class="traza" style="${JUEGOS.parcelas.pos(J.p, r)}">${a !== b ? `<b>${L.parcelas.area(r)}</b>` : ''}</div>`); };
tab.addEventListener('pointermove', e => { if (!ges || !J || e.pointerId !== ges.id) return; const dx = e.clientX - ges.x, dy = e.clientY - ges.y;
  if (J.id === 'minas') { if (Math.hypot(dx, dy) > 14) ges.mov = true; return; }
  if (J.id === 'fusion') { if (Math.hypot(dx, dy) > 8) ges.mov = true; const f = tab.querySelector(`button[data-k="${ges.k}"]`); if (f && ges.mov) { const m = f.offsetWidth * 1.1, h = Math.abs(dx) > Math.abs(dy), l = v => Math.max(-m, Math.min(m, v)); f.classList.add('va'); f.style.transform = `translate(${h ? l(dx) : 0}px,${h ? 0 : l(dy)}px)`; ges.dir = h ? Math.sign(dx) : Math.sign(dy) * J.p.w; ges.lejos = Math.max(Math.abs(dx), Math.abs(dy)) > f.offsetWidth * .45; } return; }
  const k = casilla(e); if (k < 0 || k === ges.u) return; ges.u = k; 
  if (J.id === 'parcelas') { ges.mov = true; traza(ges.k, k); }
  if (J.id === 'reinas') { if (!ges.mov) { ges.mov = true; ges.val = J.e[ges.k] === 1 ? 0 : 1; if (J.e[ges.k] !== 2) J.e[ges.k] = ges.val; } if (J.e[k] !== 2) J.e[k] = ges.val; pinta(); } });
const suelta = e => { if (!ges || e.pointerId !== ges.id) return; const g = ges, j = J; ges = null; if (!j) return;
  if (j.id === 'minas') { clearTimeout(g.largo); if (e.type === 'pointerup' && !g.hecho && !g.mov && !j.fin) pisa(g.k, false); return; }
  if (e.type === 'pointercancel') { j.e = g.ini; pinta(); return; }
  if (j.id === 'reinas') { if (g.mov) { const n = j.e; j.e = g.ini; mueve(() => j.e = n); } else mueve(() => JUEGOS.reinas.toca(j, g.k)); }
  if (j.id === 'tango') mueve(() => casilla(e) === g.k && JUEGOS.tango.toca(j, g.k));
  if (j.id === 'parcelas') mueve(() => { if (g.u !== g.k) JUEGOS.parcelas.pon(j, JUEGOS.parcelas.traza(j, g.k, g.u)); else JUEGOS.parcelas.pon(j, JUEGOS.parcelas.traza(j, g.k, g.k)); });
  if (j.id === 'fusion') { if (g.mov) { j.sel = -1; mueve(() => g.lejos && JUEGOS.fusion.une(j, g.k, g.k + g.dir)); } else tocaFicha(g.k); } };
const tocaFicha = k => { const j = J, s = j.sel; j.sel = -1; if (s >= 0 && s !== k) { let ok; mueve(() => ok = JUEGOS.fusion.une(j, s, k)); if (!ok && j.e[k]) { j.sel = k; pinta(); } } else { if (s !== k && j.e[k]) j.sel = k; pinta(); } };
tab.addEventListener('pointerup', suelta); tab.addEventListener('pointercancel', suelta);
tab.addEventListener('click', e => { if (e.detail || !J || J.fin || J.parado) return; const k = +e.target.closest('[data-k]')?.dataset.k; if (k >= 0 && !JUEGOS[J.id].opciones) JUEGOS[J.id].limite ? rapida(k) : J.id === 'fusion' ? tocaFicha(k) : J.id === 'minas' ? pisa(k, false) : JUEGOS[J.id].toca && mueve(() => JUEGOS[J.id].toca(J, k)); });
tab.addEventListener('keydown', e => { const d = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: 0, ArrowRight: 0 }; if (!(e.key in d) || !J) return; e.preventDefault(); const [w] = JUEGOS[J.id].dim(J.p, J.e), k = +document.activeElement.dataset.k + (d[e.key] ? d[e.key] * w : e.key === 'ArrowLeft' ? -1 : 1); tab.querySelector(`button[data-k="${k}"]`)?.focus(); });

// ------------------------------------------------------------------ partida
const abre = (id, modo, repite) => { const g = JUEGOS[id], hoy = modo === 'hoy', rec = modo === 'record' && id === 'minas', f = fecha(), clave = hoy ? `d:${id}:${f}` : rec ? 'x:' + id : `c:${id}`; let n, d, i;
  if (id === 'minas' && !hoy) S.record = rec;
  if (hoy) { const q = reto(f); d = q.nv; n = [5, 15, 25][d]; i = g.limite || g.azar ? +f.replaceAll('-', '') : q.i; }
  else if (rec) { n = 21; d = 2; } else ({ n, d } = nivel(id));
  let c = S.curso[clave]; if (c && ((!hoy && c.n !== n) || modo === 'otro' || (rec && repite))) c = undefined;
  // una partida a medias sobrevive a las actualizaciones: en los de tiempo se conservan fase, vidas y reloj, con tablero nuevo; en los de lógica se guarda el propio tablero (z)
  if (c && g.v && c.e.v !== g.v) c = { ...c, e: { ...c.e, v: g.v, x: [] } };
  if (!hoy) i = c ? c.i : elige(id, n);
  const z = c?.z || (c && id === 'fusion' ? `${d < 2 ? 3 : 4};${c.h?.[0] || c.e}` : PUZLES[id]?.[d][i]);
  ges = null; const p = g.abre(z, n, i), marca = hoy ? clave : g.limite || g.azar ? `n:${id}:${n}` : `p:${id}:${d}:${i}`;
  J = { id, n, d, i, z: g.escribe?.(p) || z, clave, marca, hoy, rec, p, e: c ? c.e : g.nuevo(p), hist: c?.h || [], t: c?.t || 0, pistas: c?.p || 0, fallos: c?.m || 0, sel: -1, nace: -1, malo: -1, fin: false, ayuda: null, parado: !!g.limite, entra: true };
  const s = document.documentElement.style; s.setProperty('--c', g.c); s.setProperty('--ct', g.ct); s.setProperty('--v', g.vivo); s.setProperty('--vt', id === 'tango' ? 'light-dark(#fff,#221c33)' : '#221c33'); $('juego').classList.remove('ganado'); $('fiesta').innerHTML = ''; $('aviso').hidden = true;
  $('hub').hidden = true; $('juego').hidden = false; reloj(); pinta(); enfoca(); centra(p.i); barra(); if (!hoy) salva();
  if (hoy && S.res[clave] && !c && !repite) { J.fin = J.visto = true; J.parado = false; J.t = S.res[clave][0]; reloj(); pinta(); hoja(`<h2>Reto de hoy hecho</h2><p>${g.nombre}, en ${crono(J.t)}.</p><button class="pri" data-a="nivel">Jugar en mi nivel</button><button data-a="repite">Repetir el reto</button><button data-a="hub">Volver al inicio</button>`, 'fija'); }
  else if (!S.visto[id]) { S.visto[id] = 1; guarda(); ayuda(); } };
const quita = (j, s) => { j.t += s; j.menos = { s, hasta: performance.now() + 1100 }; };
const reloj = () => { const m = JUEGOS[J.id].limite, me = J.menos && J.menos.hasta > performance.now() && !J.fin; $('reloj').classList.toggle('menos', !!me); $('reloj').textContent = me ? `−${J.menos.s} s` : J.rec ? `${J.t | 0} s` : crono(m && !J.fin ? Math.max(0, Math.ceil(m - J.t)) : J.t); $('pildora').classList.toggle('prisa', !!m && !J.fin && m - J.t < 20); $('resta').style.transform = `scaleX(${m ? J.fin ? 0 : Math.max(0, 1 - J.t / m) : JUEGOS[J.id].avance(J)})`; };
let ult = performance.now(); setInterval(() => { const a = performance.now(), d = (a - ult) / 1000; ult = a; if (J && !J.fin && !J.parado && !$('juego').hidden && !document.hidden && !$('hoja').open && d < 3 && (J.id !== 'minas' || J.hist.length)) { J.t += d; reloj(); const m = JUEGOS[J.id].limite; if (m && J.t >= m) agotado(); } }, 250);
const agotado = () => { const j = J, f = j.e.f + 1; j.fin = true; j.ayuda = null; delete S.curso[j.clave]; guarda(); pinta(); hoja(`<h2>Se acabó el tiempo</h2><p>Has llegado a la fase ${f} de 5, con ${j.fallos} ${j.fallos === 1 ? 'fallo' : 'fallos'}.${j.hoy ? '' : ` Sigues en el nivel ${j.n}.`}</p><button class="pri" data-a="${j.hoy ? 'repite' : 'otro'}">Intentarlo de nuevo</button><button data-a="hub">Volver al inicio</button>`, 'fija'); };
$('empieza').onclick = () => { if (!J) return; J.parado = false; ult = performance.now(); pinta(); };
// reiniciar: en los juegos de lógica vacía el tablero y pone el tiempo a cero, y «Deshacer» lo recupera todo; las pistas usadas siguen contando. En los de tiempo empieza otra vez desde la fase 1
const reinicia = seguro => { const j = J; if (!j || $('reini').disabled) return; if (j.id === 'minas' && seguro !== true && JUEGOS.minas.avance(j) > .03) return hoja(`<h2>¿Empezar otro tablero?</h2><p>Llevas el ${Math.round(JUEGOS.minas.avance(j) * 100)} % de este y se perderá.</p><div class="dos"><button data-a="reinicia">Empezar otro</button><button class="pri">Seguir con este</button></div>`); if (!quieto.matches) $('reini').firstElementChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 450, easing: 'cubic-bezier(.3,.9,.3,1)' });
  if (JUEGOS[j.id].limite || JUEGOS[j.id].azar) { ACC.repite(); return $('empieza').onclick(); }
  const t = j.t; j.t = 0; j.sel = -1; mueve(() => j.e = JUEGOS[j.id].nuevo(j.p)); j.vuelta = { n: j.hist.length, t }; salva(); };
$('reini').onclick = () => reinicia();
$('deshacer').onclick = () => { if (J?.id === 'minas') { J.bandera = !J.bandera; return pinta(); } if (J?.hist.length && !J.fin) { if (J.vuelta?.n === J.hist.length) { J.t += J.vuelta.t; J.vuelta = null; } J.e = J.hist.pop(); J.ayuda = null; J.sel = -1; tras(); } };
$('pista').onclick = () => { if (!J || J.quieto) return; if (J.ayuda?.haz) return aplica(); if (J.pistas >= tope()) return; const s = JUEGOS[J.id].pista(J); if (!s) { $('voz').className = 'habla'; $('txt').textContent = JUEGOS[J.id].limite ? '' : 'No encuentro una deducción clara desde aquí. Deshaz el último paso y vuelve a pedirla.'; return; } J.pistas++; J.sel = -1; J.ayuda = s; JUEGOS[J.id].limite ? (reloj(), tras()) : pinta(); if (J?.ayuda) centra(s.meta?.[0] ?? s.foco[0], true); };
const aplica = () => { const s = J.ayuda; if (!s) return; if (s.sinHist) { s.haz(); J.ayuda = null; tras(); } else mueve(s.haz); };

// ------------------------------------------------------------------ hojas
// «fin» y «fija» solo se cierran eligiendo: detrás ya no hay partida que seguir
const final = t => /fin|fija/.test(t); let elegido = false;
const hoja = (h, tipo = '') => { $('hojac').innerHTML = (final(tipo) ? '' : '<i class="asa"></i>') + h.replace('<h2>', '<h2 tabindex="-1" autofocus>'); $('hoja').className = tipo; $('hoja').style.translate = ''; if (!$('hoja').open) $('hoja').showModal(); };
const ACC = {
  hub: () => ir(''), nivel: () => { if (J.rec) S.record = false; ir(J.id); }, otro: () => J.rec ? abre(J.id, 'record', true) : abre(J.id, 'otro'), record: () => ir(J.id + '-record'), hoy: () => ir(J.id + '-hoy'), ayuda: () => ayuda(),
  reinicia: () => reinicia(true), mismo: () => { S.curso[J.clave] = { e: JUEGOS[J.id].nuevo(J.p), i: J.i, n: J.n, t: 0, p: J.pistas, m: 0, h: [], z: J.z }; abre(J.id, J.hoy ? 'hoy' : undefined); },
  repite: () => { delete S.curso[J.clave]; J.rec ? abre(J.id, 'record', true) : J.hoy ? abre(J.id, 'hoy', true) : abre(J.id, 'otro'); },
  luz: () => cambiaLuz(), ajustes: () => ajustes(), progreso: () => progreso(), copia: () => copiaSeg(), pega: () => pega(), recupera: () => recupera(), busca: () => busca()
};
$('hoja').onclick = e => { const b = e.target.closest('button'); if (e.target === $('hoja') && !final($('hoja').className)) return $('hoja').close(); if (!b) return; const { a, d, ir: x } = b.dataset; if (b.dataset.esc) { ayuda(+b.dataset.esc); return $('hojac').querySelector('.pri').focus({ preventScroll: true }); } if (b.dataset.op) return fija(b.dataset.op, b.dataset.v); if (a === 'luz') { cambiaLuz(); return b.setAttribute('aria-checked', oscuro()); } elegido = true; $('hoja').close(); if (d) { cambiaDif(J.id, +d); J.hoy ? ir(J.id) : abre(J.id); } else if (x) ir(x); else ACC[a]?.(); };
{ const h = $('hoja'); let y0 = null, id;
  h.addEventListener('pointerdown', e => { if (final(h.className) || !e.target.closest('.asa,h2')) return; y0 = e.clientY; id = e.pointerId; h.setPointerCapture(id); h.style.transition = 'none'; });
  h.addEventListener('pointermove', e => { if (y0 !== null && e.pointerId === id) h.style.translate = `0 ${Math.max(0, e.clientY - y0)}px`; });
  const suelta = e => { if (y0 === null || e.pointerId !== id) return; const d = e.clientY - y0; y0 = null; h.style.transition = ''; h.style.translate = ''; if (d > 80 && e.type === 'pointerup') h.close(); };
  h.addEventListener('pointerup', suelta); h.addEventListener('pointercancel', suelta); }
$('hoja').addEventListener('cancel', e => { if (final($('hoja').className)) e.preventDefault(); });
$('hoja').addEventListener('close', () => { ult = performance.now(); if (!elegido && J?.fin && final($('hoja').className)) ir(''); elegido = false; });
$('hoja').oninput = e => { const k = e.target.dataset.aj; if (!k) return; S.aj[claveAj(k)] = +e.target.value; viste(); const o = e.target.parentElement.querySelector('output'); if (o) o.textContent = (e.target.value / 1000).toFixed(2).replace('.', ',') + ' s'; };
$('hoja').onchange = e => { if (e.target.dataset.aj) { guarda(); if (!$('hub').hidden || J) barra(); } if (e.target.id === 'auto') { S.auto = e.target.checked; guarda(); pinta(); } };
// ------------------------------------------------------------------ cómo se juega: escenas que se juegan solas, dibujadas con el mismo código que la partida
// paso: k, casilla que toca el dedo, o [de, a] si arrastra; op, respuesta que toca; haz, lo que cambia; foco, casillas que señala; ms, cuánto se queda
const lista = (n, o = {}) => Array.from({ length: n }, (_, k) => o[k] || 0), pone = (k, v, ms) => ({ k, haz: j => j.e[k] = v, ms });
const REINAS4 = { n: 4, reg: [0, 0, 0, 1, 2, 0, 1, 1, 2, 2, 3, 1, 2, 3, 3, 3] }, TERRENO = { w: 4, h: 3, pis: [{ c: 5, n: 4, f: 1 }, { c: 7, n: 3, f: 2 }, { c: 2, n: 2, f: 0 }, { c: 9, n: 3, f: 3 }] };
const tango = (g, h, v) => ({ p: { g: lista(36, g), h: lista(36, h), v: lista(36, v) }, e: lista(36, g) }), traza_ = (a, b, r, ms) => ({ k: [a, b], haz: j => JUEGOS.parcelas.pon(j, r), ms }), une = (a, b, ms) => ({ k: [a, b], haz: j => JUEGOS.fusion.une(j, a, b), ms });
const caja = (w, h, objs) => ({ w, h, objs: [...objs] }), hexes = (F, vidas = 3) => ({ p: { F, fase() { return this.F; } }, e: { f: 0, x: [], vidas } });
const GEM = ['🎾', '🔑', '📷', '🎁', '💎', '🧢', '🍪', '🎾', '🎷'], AUS = { w: 3, h: 3, nums: [4, 9, 2, 7, 1, 10, 3, 8, 5], tinta: [0, 1, 2, 3, 4, 5, 0, 1, 2], opc: [3, 6, 9], falta: 6 }, donde = n => AUS.nums.indexOf(n);
const falla_ = m => j => { j.malo = m; j.cae = true; j.e.vidas = 2; }, otroF = F => j => { j.p.F = F; j.cae = false; j.mala = 0; j.entra = true; };
const MINI = (() => { const w = 6, h = 4, m = Array.from({ length: 24 }, (_, k) => [3, 11, 19].includes(k)), V = L.minas.vec(w, h); return { w, h, i: 7, t: 3, m, n: m.map((x, k) => x ? 0 : V[k].filter(c => m[c]).length) }; })(), mini = (o = {}) => { const e = Array(24).fill(0); L.minas.abre(MINI, e, 7); Object.assign(e, o); return { p: MINI, e }; }, pulsa_ = (k, otro, ms) => ({ k, haz: j => JUEGOS.minas.toca(j, k, otro), ms });
const ESCENAS = {
  minas: [{ txt: 'Cada número dice cuántas minas lo tocan. Mantén pulsado para poner una bandera.', j: () => mini(), pasos: [{ foco: [8], ms: 900 }, pulsa_(3, true, 900)] },
    { txt: 'Con sus banderas puestas, toca el número y se abre todo lo demás.', j: () => mini({ 3: 2 }), pasos: [pulsa_(8, false, 1200)] },
    { txt: 'Siempre se puede deducir, sin adivinar. Pero si pisas una mina, se acaba.', j: () => mini({ 3: 2 }), pasos: [{ k: 19, haz: j => { j.e[19] = 3; j.malo = 19; j.fin = j.perdida = j.visto = true; }, ms: 1700 }] }],
  reinas: [{ txt: 'Una reina en cada fila, en cada columna y en cada color.', j: () => ({ p: REINAS4, e: lista(16) }), pasos: [1, 7, 8, 14].map(k => pone(k, 2)) },
    { txt: 'Dos reinas no pueden tocarse, ni siquiera en diagonal.', j: () => ({ p: REINAS4, e: lista(16, { 1: 2 }) }), pasos: [pone(6, 2, 1500), pone(6, 0, 400), pone(7, 2)] },
    { txt: 'Toca una vez para tachar y otra para poner la reina. Arrastra para tachar varias.', j: () => ({ p: REINAS4, e: lista(16) }), pasos: [{ k: [12, 13], haz: j => j.e[12] = j.e[13] = 1 }, pone(1, 1), pone(1, 2)] }],
  tango: [{ txt: 'Cada fila y cada columna lleva tres soles y tres lunas.', j: () => tango({ 12: 1, 14: 2, 17: 2 }), pasos: [pone(13, 1), pone(15, 1), pone(16, 2)] },
    { txt: 'Nunca tres iguales seguidos, ni de lado ni hacia abajo.', j: () => tango({ 8: 2, 14: 2 }), pasos: [pone(20, 2, 1500), pone(20, 1)] },
    { txt: 'El signo = une dos iguales. El signo ×, dos distintas.', j: () => tango({ 14: 1, 20: 2 }, { 14: 1, 20: 2 }), pasos: [pone(15, 1), pone(21, 1)] },
    { txt: 'Toca una vez para el sol, dos para la luna y tres para borrar.', j: () => tango({}), pasos: [pone(14, 1), pone(14, 2), pone(14, 0)] }],
  fusion: [{ txt: 'Arrastra un número sobre otro igual y se suman. Ganas cuando queda uno solo.', j: () => ({ p: { w: 3 }, e: [2, 2, 4] }), pasos: [une(0, 1), une(1, 2)] },
    { txt: 'Las fichas + y × se unen a cualquier número, una sola vez.', j: () => ({ p: { w: 3 }, e: [3, 1002, 5] }), pasos: [une(0, 1), une(1, 2)] },
    { txt: 'Los huecos no se pueden cruzar: mira hacia dónde arrastras.', j: () => ({ p: { w: 3 }, e: [4, 2, 2] }), pasos: [une(1, 2, 700), { k: [0, 1], choca: true, ms: 900 }, { haz: j => j.e = [4, 2, 2], ms: 700 }, une(2, 1), une(0, 1)] }],
  parcelas: [{ txt: 'Divide el terreno en rectángulos, con una sola pista en cada uno.', j: () => ({ p: TERRENO, e: [] }), pasos: [traza_(0, 5, [0, 0, 1, 1]), traza_(3, 11, [0, 3, 2, 3]), traza_(2, 6, [0, 2, 1, 2]), traza_(8, 10, [2, 0, 2, 2])] },
    { txt: 'El número dice cuántas casillas ocupa. Si no lo hay, lo deduces tú.', j: () => ({ p: TERRENO, e: [] }), pasos: [traza_(1, 5, [0, 1, 1, 1], 1500), traza_(0, 5, [0, 0, 1, 1])] },
    { txt: 'La forma de la pista también cuenta: cuadrada, alta o ancha. La redonda vale para todas.', j: () => ({ p: TERRENO, e: [] }), pasos: [{ foco: [7], ms: 700 }, traza_(3, 11, [0, 3, 2, 3]), { foco: [9], ms: 700 }, traza_(8, 10, [2, 0, 2, 2]), { foco: [2], ms: 700 }, traza_(2, 6, [0, 2, 1, 2])] }],
  gemelos: [{ txt: 'Hay objetos repetidos. Toca uno y la pareja desaparece.', j: () => hexes(caja(3, 3, GEM)), pasos: [{ k: 7, haz: j => j.e.x.push(0, 7) }] },
    { txt: 'Si fallas, pierdes una vida y cambia el tablero.', j: () => hexes(caja(3, 3, GEM)), pasos: [{ k: 4, haz: falla_(4), ms: 1300 }, { haz: otroF(caja(3, 3, ['💻', '🎃', '🎲', '🎁', '🔑', '🎃', '🕶️', '🍿', '⚙️'])), ms: 900 }] },
    { txt: 'Son cinco fases en dos minutos y medio, y cada una trae más objetos.', j: () => hexes(caja(3, 2, GEM)), pasos: [{ haz: otroF(caja(4, 3, [...GEM, '📦', '💻', '🎃'])), ms: 900 }, { haz: otroF(caja(6, 4, [...GEM, '📦', '💻', '🎃', '🎲', '🧲', '✂️', '🍿', '🧶', '🛹', '🔋', '🎨', '💌', '🐚', '🎤', '📚'])), ms: 900 }] }],
  ausente: [{ txt: 'Están todos los números del 1 al 10 menos uno. Toca abajo el que falta.', j: () => hexes(AUS), pasos: [...[1, 2, 3, 4, 5, 7].map(n => ({ foco: [donde(n)], ms: 420 })), { op: 6, haz: j => j.ok = 6 }] },
    { txt: 'Si fallas, te enseño dónde estaba ese número, pierdes una vida y cambia el tablero.', j: () => hexes(AUS), pasos: [{ op: 3, haz: j => { falla_(donde(3))(j); j.mala = 3; }, ms: 1500 }] },
    { txt: 'Truco: busca las respuestas en el tablero, una por una. La que no encuentres es la buena.', j: () => hexes(AUS), pasos: [{ op: 3, solo: true, foco: [donde(3)], ms: 800 }, { op: 9, solo: true, foco: [donde(9)], ms: 800 }, { op: 6, haz: j => j.ok = 6 }] }]
};
let sesion = 0; const espera = ms => new Promise(r => setTimeout(r, ms));
const proyecta = async (id, esc) => { const yo = ++sesion, h = $('hojac'), t = h.querySelector('.lienzo'), d = h.querySelector('.dedo'), x = h.querySelector('.extra'), g = JUEGOS[id], vive = () => yo === sesion && t.isConnected && $('hoja').open; let j;
  const dibuja = (foco = []) => { const [w, a] = id === 'reinas' ? [4, 4] : id === 'tango' ? [6, 6] : id === 'parcelas' ? [4, 3] : id === 'minas' ? [j.p.w, j.p.h] : id === 'fusion' ? [3, 1] : [j.p.F.w, j.p.F.h];
    t.className = `lienzo t-${id}${g.hex ? ' hex' : ''}${j.cae ? ' fallo' : ''}`; t.style.setProperty('--w', w); t.style.setProperty('--h', a); t.innerHTML = g.pinta(j); if (id === 'tango') signos(t, j.p); anima(j, t); foco.forEach(k => t.querySelector(`[data-k="${k}"]`)?.classList.add('foco'));
    if (g.hex) x.innerHTML = vidas(j) + (g.opciones ? `<div class="opc">${j.p.F.opc.map(n => `<b data-n="${n}" class="${j.ok === n ? 'bien' : j.mala === n ? 'mala' : ''}">${n}</b>`).join('')}</div>` : ''); j.nace = j.malo = -1; };
  const lleva = (el, ms) => { const a = h.querySelector('.escena').getBoundingClientRect(), b = el.getBoundingClientRect(); d.style.transitionDuration = ms + 'ms'; d.style.translate = `${b.left - a.left + b.width / 2 - 17}px ${b.top - a.top + b.height / 2 - 10}px`; };
  const pieza = k => t.querySelector(`[data-k="${k}"]`);
  for (;;) { j = { id, sel: -1, nace: -1, malo: -1, toque: -1, hist: [], fin: false, ...esc.j() }; dibuja(); d.classList.remove('se-ve'); lleva(h.querySelector('.escena'), 0);
    // con «Reducir movimiento», solo el resultado
    if (quieto.matches) { for (const q of esc.pasos) if (!q.choca) q.haz?.(j); return dibuja(); }
    await espera(800); for (const q of esc.pasos) { if (!vive()) return; const [a, b] = Array.isArray(q.k) ? q.k : [q.k], el = q.op ? x.querySelector(`[data-n="${q.op}"]`) : a === undefined ? null : pieza(a);
      if (el) { lleva(el, 420); d.classList.add('se-ve'); await espera(460); if (!vive()) return; if (!q.solo) d.classList.add('pulsa'); await espera(130); if (!vive()) return;
        if (b !== undefined) { const f = id === 'fusion' && pieza(a), r = q.choca ? .32 : 1; lleva(pieza(b), 420); if (f) { const c = pieza(b).getBoundingClientRect(), e = f.getBoundingClientRect(); f.style.transition = 'transform .42s'; f.classList.add('va'); f.style.transform = `translate(${(c.left - e.left) * r}px,${(c.top - e.top) * r}px)`; } await espera(440); if (!vive()) return; if (q.choca) { f.style.transform = ''; f.classList.remove('va'); f.classList.add('no'); } } }
      else d.classList.remove('se-ve');
      q.haz?.(j); if (!q.choca) dibuja(q.foco); d.classList.remove('pulsa', 'se-ve'); await espera(q.ms || 800); } // el dedo se retira para no tapar lo que ha hecho
    if (!vive()) return; d.classList.remove('se-ve'); await espera(1500); if (!vive()) return; } };
const ayuda = (n = 0) => { const id = J.id, g = JUEGOS[id], E = ESCENAS[id], ult = n === E.length - 1, abierto = $('hojac').querySelector('.mas')?.open;
  hoja(`<h2>${g.nombre}</h2><div class="escena${g.hex ? ' con' : ''}" inert><div class="cuadro"><div class="lienzo"></div></div>${g.hex ? '<div class="extra"></div>' : ''}<i class="dedo"></i></div><p class="pie" aria-live="polite">${E[n].txt}</p><div class="pasos" role="img" aria-label="${n + 1} de ${E.length}">${E.map((_, k) => `<u class="${k === n ? 'si' : ''}"></u>`).join('')}</div>
<div class="dos">${n ? `<button data-esc="${n - 1}">Atrás</button>` : '<button>Saltar</button>'}${ult ? '<button class="pri">¡A jugar!</button>' : `<button class="pri" data-esc="${n + 1}">Siguiente</button>`}</div>
<details class="mas" ${abierto ? 'open' : ''}><summary>Más detalles</summary><ul>${g.ayuda.map(x => `<li>${x}</li>`).join('')}</ul>${id === 'reinas' ? `<label><input type="checkbox" id="auto" ${S.auto ? 'checked' : ''}>Tachar automáticamente lo que ataca cada reina</label>` : ''}</details>`, 'guia' + (g.limite ? ' tapa' : '')); proyecta(id, E[n]); };
// también se pasa de escena deslizando el dedo
{ let x0 = null; $('hoja').addEventListener('pointerdown', e => x0 = $('hoja').classList.contains('guia') && !e.target.closest('button,.mas,h2') ? e.clientX : null); $('hoja').addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) $('hojac').querySelector(dx < 0 ? '.pri[data-esc]' : 'button:not(.pri)[data-esc]')?.click(); }); }
// el tramo de diez niveles en el que estás, con el actual marcado
const camino = q => { const b = (q.n - 1) / 10 | 0; return `<div class="nv"><b>Nivel ${q.n}</b>${puntos(q.p)}</div><div class="camino" role="img" aria-label="Nivel ${q.n} de 30">${Array.from({ length: 10 }, (_, k) => { const n = b * 10 + k + 1; return `<u class="${n < q.n ? 'si' : n === q.n ? 'aqui' : ''}">${n}</u>`; }).join('')}</div>`; };
const faltan = q => q.n === 30 && q.p === 3 ? 'Has completado los treinta niveles.' : `${3 - q.p === 1 ? 'Te falta una victoria' : `Te faltan ${['', '', 'dos', 'tres'][3 - q.p]} victorias`} para ${q.n === 30 ? 'completarlo' : `el nivel ${q.n + 1}`}.`;
const fila = (a, icono, txt, x = '') => `<button data-a="${a}" ${x}>${icono}<span>${txt}</span></button>`;
const pausa = () => { const j = J, g = JUEGOS[j.id], q = nivel(j.id), v = quedan(j.e); hoja(`<h2>${g.nombre}</h2>${g.limite ? `<p>Fase ${j.e.f + 1} de ${g.fases}. Te quedan ${crono(Math.max(0, Math.ceil(g.limite - j.t)))} y ${v === 1 ? 'una vida' : `${v} vidas`}.</p>` : ''}${j.rec ? `<p>Modo Récord: 16 × 30 y 99 minas. ${records().length ? 'Tus mejores tiempos:' : 'El tiempo empieza con el primer toque.'}</p>${mejores()}` : j.hoy ? `<p>Reto de hoy, dificultad ${NIV[j.d].toLowerCase()}.</p>` : `<div class="tramos" role="group" aria-label="Dificultad">${NIV.map((n, k) => `<button data-d="${k}" aria-pressed="${k === q.d}">${n}</button>`).join('')}</div>${camino(q)}<p>${faltan(q)}</p>`}
<div class="filas">${j.hoy ? fila('nivel', I.otro, 'Jugar en mi nivel') : fila('otro', I.otro, 'Otro tablero')}${j.id !== 'minas' ? '' : j.rec ? fila('nivel', I.barras, 'Volver a los niveles') : fila('record', I.crono, 'Modo Récord: 99 minas')}${fila('ayuda', I.ayuda, 'Cómo se juega')}${fila('luz', I.noche, 'Modo noche', `role="switch" aria-checked="${oscuro()}"`)}${fila('ajustes', I.ajustes, 'Ajustes')}</div>
<div class="dos"><button data-a="hub">Salir</button><button class="pri">Seguir jugando</button></div>`, 'pausa' + (g.limite ? ' tapa' : '')); };
$('pausa').onclick = () => J && pausa();
const finRec = () => { const j = J, a = j.antesRec, p = j.puesto; hoja(`<h2>${j.pistas ? '¡Conseguido!' : p === 0 ? a ? '¡Nuevo récord!' : '¡Primera marca!' : p > 0 ? `Tu ${['', 'segunda', 'tercera'][p]} mejor marca` : '¡Conseguido!'}</h2><div class="cifras"><div><b>${seg(j.t)}</b>tiempo</div>${a && !j.pistas ? `<div><b>${seg(Math.abs(j.t - a))}</b>${j.t < a ? 'menos que antes' : 'por encima del récord'}</div>` : ''}</div>${j.pistas ? '<p>Con pista, el tiempo no cuenta para el récord.</p>' : ''}${mejores()}<div class="dos"><button data-a="hub">Inicio</button><button class="pri" data-a="otro">Otro tablero</button></div>`, 'fin'); coloca(); $('juego').classList.add('ganado'); };
const fin = () => { const g = JUEGOS[J.id], sig = Object.keys(JUEGOS).find(i => !S.res[`d:${i}:${fecha()}`]), q = J.hoy ? null : nivel(J.id), m = J.previa, lim = !!g.limite, n = lim ? J.fallos : J.pistas;
  const tres = J.hoy ? [racha(), racha() === 1 ? 'día de racha' : 'días de racha'] : lim && J.pistas ? [J.pistas, J.pistas === 1 ? 'pista' : 'pistas'] : m && [crono(m[0]), lim ? 'antes, en este nivel' : 'la vez anterior'];
  hoja(`<h2>${J.subio ? `¡Subes al nivel ${q.n}!` : n + J.pistas ? '¡Conseguido!' : lim ? '¡Sin un solo fallo!' : '¡Resuelto sin pistas!'}</h2><div class="cifras"><div><b>${crono(J.t)}</b>tiempo</div><div><b>${n}</b>${lim ? (n === 1 ? 'fallo' : 'fallos') : n === 1 ? 'pista' : 'pistas'}</div>${tres ? `<div><b>${tres[0]}</b>${tres[1]}</div>` : ''}</div>
${J.hoy ? (sig ? '' : '<p>Has completado todos los retos de hoy.</p>') : `${camino(q)}<p>${faltan(q)}</p>`}
<div class="dos"><button data-a="hub">Inicio</button>${J.hoy ? sig ? `<button class="pri" data-ir="${sig}-hoy">Reto de ${JUEGOS[sig].nombre}</button>` : '<button class="pri" data-a="nivel">Jugar en mi nivel</button>' : '<button class="pri" data-a="otro">Siguiente partida</button>'}</div>`, 'fin');
  coloca(); $('juego').classList.add('ganado'); };
// el tablero resuelto se queda a la vista, centrado en el hueco que deja la hoja: encima de ella o, tumbado, a su izquierda
const coloca = () => { const m = $('marco').getBoundingClientRect(), t = $('tablero'), h = $('hoja'), e = getComputedStyle($('juego')), s = $('juego').style, l = tumbado.matches, B = document.body, ini = l ? parseFloat(e.paddingLeft) : parseFloat(e.paddingTop) - 54,
  hueco = (l ? B.offsetWidth - h.offsetWidth : B.offsetHeight - h.offsetHeight) - 14 - ini, z = Math.max(.35, Math.min(1, hueco / (l ? t.offsetWidth : t.offsetHeight))), d = Math.round(ini + hueco / 2 - (l ? m.left + m.width / 2 : m.top + m.height / 2)) + 'px';
  // los tableros de Mines que se desplazan se alejan hasta verse enteros
  if (J?.id === 'minas') { const a = t.offsetWidth, b = t.offsetHeight, e = Math.min(1, (l ? hueco : B.offsetWidth - 28) / a, (l ? B.offsetHeight - 24 : hueco) / b), cx = m.left + (a + 12 <= m.width ? m.width / 2 : 6 + a / 2), cy = m.top + (b <= m.height ? m.height : b) / 2; s.setProperty('--mengua', e); s.setProperty('--corre', Math.round((l ? ini + hueco / 2 : B.offsetWidth / 2) - cx) + 'px'); s.setProperty('--sube', Math.round((l ? B.offsetHeight / 2 : ini + hueco / 2) - cy) + 'px'); return; }
  s.setProperty('--mengua', z); s.setProperty('--corre', l ? d : '0px'); s.setProperty('--sube', l ? '0px' : d); };
tumbado.addEventListener('change', () => { if (!J) return; J.antes = null; pinta(); enfoca(); centra(J.p.i); if ($('hoja').open && $('hoja').className === 'fin') coloca(); });
addEventListener('resize', () => { if (J && $('hoja').open && $('hoja').className === 'fin') coloca(); });
// una sola celebración, con las piezas del propio juego
const FIESTA = { reinas: k => `<i style="color:${ZONA[k % 8]}">${I.corona}</i>`, tango: k => k % 2 ? I.sol : I.luna, fusion: k => `<i class="ficha" style="background:${['#ffc480', '#ff8c42', '#cf3f3f', '#6b2bf0'][k % 4]}"></i>`, parcelas: k => `<i class="ficha" style="background:${CAMPO[k % 10]};aspect-ratio:${[1, 2, .5][k % 3]}"></i>`, gemelos: (k, j) => { const o = j.p.fases[k % j.p.fases.length].objs; return `<b>${o[k * 7 % o.length]}</b>`; }, ausente: k => `<b class="i${k % 6}">${k % 9 + 1}</b>`, minas: () => `<i style="--tela:#ff6b6b;color:#6fd6c0">${I.bandera}</i>` };
const fiesta = () => { if (quieto.matches || document.hidden) return; const j = J, t = $('tablero').getBoundingClientRect(), f = $('fiesta'); f.innerHTML = Array.from({ length: 26 }, (_, k) => `<span>${FIESTA[j.id](k, j)}</span>`).join('');
  [...f.children].forEach((e, k) => { const a = k / 26 * 6.283 + Math.random() * .3, r = t.width * (.35 + Math.random() * .4), x = Math.cos(a) * r, y = Math.sin(a) * r * .9 - 70, g = (Math.random() - .5) * 420, o = `translate(${t.left + t.width / 2 - 13}px,${t.top + t.height / 2 - 13}px)`;
    e.animate([{ transform: `${o} scale(.2)`, opacity: 0 }, { transform: `${o} translate(${x * .8}px,${y * .9}px) rotate(${g * .5}deg) scale(1)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.4,0,.8,.6)' }, { transform: `${o} translate(${x * 1.25}px,${y + 420}px) rotate(${g}deg) scale(.8)`, opacity: 0 }], { duration: 1500 + Math.random() * 500, delay: 180 + Math.random() * 90, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' }).finished.then(() => e.remove(), () => { }); }); };

// ------------------------------------------------------------------ hoja de ajustes, con una muestra que cambia al mover los mandos
const ajustes = () => { const des = (k, t) => { const [a, b] = AJ[claveAj(k)]; return `<label class="desliza"><span>${t}</span><input type="range" data-aj="${k}" min="${a}" max="${b}" step="${(b - a) / 100}" value="${valorAj(k)}"></label>`; };
  const mil = v => (v / 1000).toFixed(2).replace('.', ',') + ' s', op = (id, t, v, os) => `<div class="op"><span id="op-${id}">${t}</span><div class="tramos" role="group" aria-labelledby="op-${id}">${os.map(([x, n]) => `<button data-op="${id}" data-v="${x}" aria-pressed="${x === v}">${n}</button>`).join('')}</div></div>`, y = $('hoja').open && $('hoja').classList.contains('ajustes') ? $('hoja').scrollTop : 0;
  const m = (x, k, c = '') => `<div data-k="m${k}" class="${c}"><span>${x}</span></div>`;
  hoja(`<h2>Ajustes</h2><div class="muestra" aria-hidden="true"><div class="hex t-gemelos">${m('🎾', 0)}${m('🕶️', 1)}${m('🔑', 2)}</div><div class="hex t-ausente">${m(48, 3, 'i0')}${m(7, 4, 'i1')}</div></div>
<div class="mandos">${des('tam', 'Tamaño')}${des('brillo', 'Brillo')}${des('calidez', 'Calidez')}${des('fondo', 'Fondo')}</div><p>Para Pairs y One Missing. El color se guarda aparte para el día y para la noche.</p>
<div class="ops">${op('modo', 'Modo', S.modo || '', [['', 'Auto'], ['dia', 'Día'], ['noche', 'Noche']])}${op('mano', 'Botones', S.aj.mano || 'izq', [['izq', 'Izquierda'], ['der', 'Derecha']])}${op('pistas', 'Pistas', String(S.aj.pistas || 1), [['1', '1'], ['2', '2'], ['3', '3']])}${op('info', 'Horizontal', S.aj.info ? 'si' : 'no', [['no', 'Sin datos'], ['si', 'Con datos']])}<h3>Mines</h3>${op('zoom', 'Zoom', S.aj.zoom ? 'si' : 'no', [['no', 'Fijo'], ['si', 'Con dos dedos']])}${S.aj.zoom ? '' : op('casilla', 'Casillas', S.aj.casilla || 'm', [['p', 'Pequeñas'], ['m', 'Medias'], ['g', 'Grandes']])}${op('rapido', 'Cambio rápido', S.aj.rapido === false ? 'no' : 'si', [['si', 'Sí'], ['no', 'No']])}${des('toque', `Toque largo <output>${mil(valorAj('toque'))}</output>`)}</div>
<div class="dos"><button data-op="serie">De serie</button><button class="pri">Listo</button></div>`, 'ajustes' + (J && JUEGOS[J.id].limite ? ' tapa' : '')); $('hoja').scrollTop = y; };
const fija = (o, v) => { if (o === 'serie') S.aj = {}; else if (o === 'modo') S.modo = v || undefined; else if (o === 'pistas') S.aj.pistas = +v; else if (o === 'info') S.aj.info = v === 'si'; else if (o === 'rapido') S.aj.rapido = v === 'si'; else if (o === 'zoom') { S.aj.zoom = v === 'si'; if (v === 'no') delete S.zoom; } else if (o === 'casilla') S.aj.casilla = v; else S.aj.mano = v; S.aj = limpiaAj(S.aj); guarda(); modo(); if (J) { pinta(); enfoca(); } ajustes(); $('hoja').querySelector(`[data-op="${o}"][data-v="${v}"]`)?.focus({ preventScroll: true }); };

// ------------------------------------------------------------------ copia de seguridad: niveles y marcas en un texto que se puede guardar en Notas
const progreso = (aviso = '') => hoja(`<h2>Tu progreso</h2><div class="niveles">${Object.entries(JUEGOS).map(([id, g]) => { const q = nivel(id); return `<div><span>${g.nombre}</span><b>Nivel ${q.n}</b>${puntos(q.p)}</div>`; }).join('')}</div><p>${aviso || 'Al actualizar se conserva. No borres el icono para actualizar: se pierde con él.'}</p><div class="dos"><button data-a="pega">Recuperar</button><button class="pri" data-a="copia">Guardar copia</button></div><div class="version"><span>Versión ${VERSION}</span>${registro ? '<button data-a="busca">Buscar actualización</button>' : ''}</div>`);
// la app se actualiza sola al abrirla con conexión; esto lo hace a la vista. Si hay versión nueva, la portada se recarga sola al terminar de bajarla
let registro = null; const busca = async () => { progreso('Buscando…'); let t; try { await registro.update(); t = registro.installing || registro.waiting ? 'Hay versión nueva. Se está descargando y la app se reiniciará sola.' : 'Ya tienes la última versión.'; } catch { t = 'No he podido buscarla. Comprueba la conexión.'; } if (!J && $('hoja').open) progreso(t);
  // en el iPhone el aviso de cambio de versión no siempre llega: se mira también cada medio segundo si ya ha terminado de instalarse
  if (registro.installing || registro.waiting) { const i = setInterval(() => { if (registro.installing || registro.waiting) return; clearInterval(i); nueva = true; estrena(); }, 500); setTimeout(() => clearInterval(i), 9e4); } };
const copiaSeg = async () => { const t = 'RECREO1:' + btoa(JSON.stringify({ niv: S.niv, res: S.res, aj: S.aj, rec: records() })); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ text: t }); progreso('Copia guardada. Para recuperarla, pega aquí ese texto.'); } else { await navigator.clipboard.writeText(t); progreso('Copia en el portapapeles. Pégala en Notas o en un mensaje para ti.'); } } catch (e) { if (e.name !== 'AbortError') pega(t, 'No he podido copiarlo solo. Mantén pulsado el texto y elige Copiar.'); } };
const pega = (t = '', txt = 'Pega el texto de tu copia. Se queda siempre lo mejor de cada juego: no perderás lo que ya tienes.') => { hoja(`<h2>${t ? 'Tu copia' : 'Recuperar copia'}</h2><p>${txt}</p><textarea id="pegado" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Texto de la copia">${t}</textarea><div class="dos"><button data-a="progreso">Volver</button>${t ? '' : '<button class="pri" data-a="recupera">Recuperar</button>'}</div>`); };
// se mezcla con lo que hay y se comprueba dato a dato: un texto cortado o ajeno no toca nada
const recupera = () => { let c; try { c = JSON.parse(atob($('pegado').value.replace(/\s/g, '').split('RECREO1:')[1])); } catch { } const ent = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  const niv = Object.entries(c?.niv || {}).filter(([id, s]) => JUEGOS[id] && ent(s?.d, 0, 2) && Array.isArray(s.t) && s.t.length === 3 && s.t.every(t => ent(t?.[0], 1, 10) && ent(t[1], 0, 3))); if (!niv.length) return progreso('Ese texto no es una copia de Recreo, o le falta un trozo. No he cambiado nada.');
  for (const [id, s] of niv) { const a = (nivel(id), S.niv[id]); a.t = a.t.map((t, k) => t[0] * 4 + t[1] >= s.t[k][0] * 4 + s.t[k][1] ? t : [...s.t[k]]); a.d = Math.max(a.d, s.d); }
  for (const [k, b] of Object.entries(c.res || {})) if (/^[dpn]:[a-z]+:[\d:-]+$/.test(k) && JUEGOS[k.split(':')[1]] && Array.isArray(b) && ent(b[0], 0, 1e6) && ent(b[1], 0, 1e4)) marca(k, [b[0], b[1]]);
  S.aj = { ...limpiaAj(c.aj), ...S.aj }; S.rec = podio([...records(), ...limpiaRec(c.rec)]); guarda(); viste(); hub(); progreso('Copia recuperada.'); };

// ------------------------------------------------------------------ inicio
// un emblema por juego, hecho con sus propias piezas
const dentro = (s, x, y, l) => s.replace('<svg ', `<svg x="${x}" y="${y}" width="${l}" height="${l}" `), TIN = '#221c33';
const num = (x, y, t, l, c = TIN) => `<text x="${x}" y="${y + l * .355}" text-anchor="middle" font-size="${l}" font-weight="700" fill="${c}">${t}</text>`;
const losa = (x, y, t, f, c, g) => `<g transform="translate(${x} ${y}) rotate(${g})"><rect x="-23" y="-20" width="46" height="46" rx="11" fill="#0003"/><rect x="-23" y="-23" width="46" height="46" rx="11" fill="${f}"/>${num(0, 0, t, 24, c)}</g>`;
const hexa = (x, y, r, x2 = '') => { const p = [0, 1, 2, 3, 4, 5].map(k => [x + r * Math.cos(k * Math.PI / 3), y + r * Math.sin(k * Math.PI / 3)].map(v => v.toFixed(1)).join(' ')); return `<path d="M${p.join('L')}z" stroke-linejoin="round" ${x2 || 'fill="light-dark(#f6f1ed,#e2dad2)" stroke="light-dark(#f6f1ed,#e2dad2)" stroke-width="7"'}/>`; };
const emblema = {
  reinas: () => { const c = [[8, 8, '#f9a8c8'], [50, 8, '#9cc5f7'], [8, 50, '#a5da95'], [50, 50, '#ecd580']]; return `<rect x="4" y="4" width="92" height="92" rx="14" fill="${TIN}"/>` + c.map(([x, y, f], k) => `<path d="${['M8 18a10 10 0 0 1 10-10H48.500V48.500H8z', 'M51.500 8H82a10 10 0 0 1 10 10V48.500H51.500z', 'M8 51.500H48.500V92H18A10 10 0 0 1 8 82z', 'M51.500 51.500H92V82A10 10 0 0 1 82 92H51.500z'][k]}" fill="${f}"/>`).join('') + dentro(I.corona.replaceAll('currentColor', TIN), 55, 12, 34) + [[28, 28], [71, 71], [28, 71]].map(([x, y]) => `<path d="M${x - 5} ${y - 5}l10 10m0-10l-10 10" stroke="${TIN}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`).join(''); },
  tango: () => dentro(I.sol, 0, 0, 64) + dentro(I.luna.replace('#5a6be0', 'light-dark(#5a6be0,#aab4ff)').replace('#3543ad', 'light-dark(#3543ad,#e3e6ff)'), 40, 40, 58),
  fusion: () => losa(31, 32, '3', '#ffc480', TIN, -8) + losa(68, 66, '+2', 'light-dark(#2d2a6e,#4d49b0)', '#ffe07a', 7),
  parcelas: () => `<g stroke="${TIN}" stroke-width="4"><rect x="5" y="5" width="56" height="56" rx="10" fill="#ebd07c"/><rect x="65" y="5" width="30" height="90" rx="10" fill="#9ad38b"/><rect x="5" y="65" width="56" height="30" rx="10" fill="#a5d8e6"/></g>` + [[33, 33, 4], [80, 50, 3], [33, 80, 2]].map(([x, y, n]) => num(x, y, n, 20)).join(''),
  gemelos: () => hexa(33, 34, 27) + hexa(67, 66, 27) + [[33, 34], [67, 66]].map(([x, y]) => `<text x="${x}" y="${y + 9.500}" font-size="27" text-anchor="middle">🎾</text>`).join(''),
  minas: () => [[6, 6, 0], [52, 6, 1], [6, 52, 2], [52, 52, 0]].map(([x, y, t]) => t ? `<rect x="${x}" y="${y}" width="42" height="42" rx="10" fill="light-dark(#f1f4f8,#1b2029)"/>` + num(x + 21, y + 21, t, 26, t === 1 ? 'light-dark(#1f6fe0,#7db4ff)' : 'light-dark(#0b8f5a,#5fd99f)') : `<rect x="${x}" y="${y + 3}" width="42" height="42" rx="10" fill="light-dark(#66758c,#39424f)"/><rect x="${x}" y="${y}" width="42" height="42" rx="10" fill="light-dark(#8b9ab0,#66758b)"/>`).join('') + dentro(I.bandera.replaceAll('currentColor', '#fff').replace('var(--tela,#fff)', '#ff6b6b'), 14, 13, 27),
  ausente: () => hexa(27, 27, 21) + num(27, 27, 4, 24, '#0a68db') + hexa(66, 49, 21, 'fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 6"') + num(66, 49, '?', 24, 'currentColor') + hexa(27, 72, 21) + num(27, 72, 6, 24, '#c0264f')
};
// el color se gana: en «Niveles» cada pieza se llena según las victorias; en «Hoy», al completar su reto. antesColor recuerda lo último que se vio, para que el color suba a la vista
// solo cuentan las victorias de verdad: saltar a Difícil no da color
const antesColor = {}, victorias = id => (nivel(id), S.niv[id].t.reduce((s, [n, p]) => s + (n - 1) * 3 + p, 0)), parte = id => { const v = victorias(id); return v >= 90 ? 1 : v && .1 + .9 * v / 90; };
const hub = () => { const f = fecha(), hoy = S.vista === 'hoy', ids = Object.keys(JUEGOS), nv = reto(f).nv, hechos = ids.filter(i => S.res[`d:${i}:${f}`]).length, r = racha(), gan = ids.reduce((s, i) => s + victorias(i), 0); $('juego').hidden = true; $('hub').hidden = false; barra();
  $('racha').textContent = hoy ? (hechos === ids.length ? 'Día completo. Mañana, siete más.' : `${hechos ? `Te ${ids.length - hechos === 1 ? 'queda un reto' : `quedan ${ids.length - hechos} retos`}` : 'Siete retos'}, hoy en ${NIV[nv].toLowerCase()}.`) + (r > 1 ? ` Racha de ${r} días.` : '') : gan ? `${gan} ${gan === 1 ? 'victoria' : 'victorias'}. Cada una sube el color.` : 'Cada victoria sube el color.';
  $('bandas').innerHTML = ids.map(id => { const g = JUEGOS[id], v = S.res[`d:${id}:${f}`], q = nivel(id), rec = !hoy && id === 'minas' && S.record, c = S.curso[hoy ? `d:${id}:${f}` : rec ? 'x:' + id : 'c:' + id], media = c && (hoy ? !v : rec || c.n === q.n) && (g.limite ? c.t > 3 : c.h?.length);
    return `<div class="banda ${id}${antesColor[id] === 1 ? ' todo' : ''}" style="--p:${antesColor[id] ?? 0}"><i class="lleno"></i><svg viewBox="0 0 100 100" aria-hidden="true">${emblema[id]()}</svg><b>${g.nombre}</b><span>${hoy ? v ? `${I.hecho}${crono(v[0])}` : '' : rec ? records()[0] ? `Récord ${seg(records()[0].t)}` : 'Récord, 99 minas' : `Nivel ${q.n}${puntos(q.p)}`}${media ? '<em>a medias</em>' : ''}</span><button data-ir="${id}${hoy ? '-hoy' : rec ? '-record' : ''}" aria-label="${g.nombre}, ${hoy ? `reto de hoy${v ? ', hecho' : media ? ', a medias' : ''}` : `${rec ? 'modo récord' : `nivel ${q.n}`}${media ? ', a medias' : ''}`}"></button></div>`; }).join('');
  $('vista').innerHTML = [['hoy', `Hoy${hechos ? ` ${hechos}/${ids.length}` : ''}`], ['niveles', 'Niveles']].map(([k, n]) => `<button data-vista="${k}" aria-pressed="${hoy === (k === 'hoy')}">${n}</button>`).join('');
  $('bandas').offsetHeight; ids.forEach((id, k) => { const e = document.querySelector('.banda.' + id), p = hoy ? +!!S.res[`d:${id}:${f}`] : parte(id); e.style.setProperty('--d', k * 55 + 'ms'); e.style.setProperty('--p', antesColor[id] = p); e.classList.toggle('todo', p === 1); }); };
$('vista').onclick = e => { const v = e.target.closest('button')?.dataset.vista; if (!v || v === (S.vista || 'niveles')) return; S.vista = v; guarda(); hub(); $('vista').querySelector(`[data-vista=${v}]`).focus({ preventScroll: true }); };
$('bandas').onclick = e => { const b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir); };
let nueva = false, yendo = false; const estrena = () => { if (nueva && !yendo && !$('hub').hidden) { yendo = true; location.reload(); } };
const ir = h => { if (location.hash.slice(1) === h) return ruta(); location.hash = h; };
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
let animado = false; addEventListener('popstate', e => animado = !!e.hasUAVisualTransition);
const cambia = f => { const ya = animado; animado = false; if (!ya && document.startViewTransition && !quieto.matches && !document.hidden) { const t = document.startViewTransition(f); t.ready.catch(() => { }); return t.finished; } f(); return Promise.resolve(); };
const banda = id => id && document.querySelector('.banda.' + id);
const ruta = () => { const [id, m] = location.hash.slice(1).split('-'), nuevo = JUEGOS[id] ? id : '', viejo = J?.id; if ($('hoja').open) { elegido = true; $('hoja').close(); }
  const va = () => { document.querySelectorAll('.banda').forEach(b => b.style.viewTransitionName = ''); if (nuevo) abre(nuevo, m); else { J = null; hub(); const b = banda(viejo); if (b) b.style.viewTransitionName = 'escena'; } };
  const b = !$('hub').hidden && banda(nuevo); if (b) b.style.viewTransitionName = 'escena'; else if (!nuevo && !viejo) return va();
  cambia(va).then(() => { const x = banda(viejo); if (x) x.style.viewTransitionName = ''; estrena(); }, () => { }); };
addEventListener('hashchange', ruta);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (J && !J.fin && !J.parado) { salva(); if (JUEGOS[J.id].limite) { J.parado = true; pinta(); } } } else { if (!$('hub').hidden) hub(); } });
$('ajustes').innerHTML = I.ajustes; $('ajustes').onclick = () => ajustes(); $('progreso').innerHTML = I.barras; $('progreso').onclick = () => progreso(); $('pausa').innerHTML = I.pausa; $('reini').innerHTML = I.reinicio;

// noche: sigue al sistema, salvo que se elija lo contrario
const sistema = matchMedia('(prefers-color-scheme:dark)'), oscuro = () => S.modo ? S.modo === 'noche' : sistema.matches;
const barra = () => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = getComputedStyle($('hub').hidden ? $('juego') : document.querySelector('#hub header')).backgroundColor; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data, x = `rgb(${r},${g},${b})`; document.querySelector('meta[name=theme-color]').content = x; document.documentElement.style.background = document.body.style.background = x; };
const modo = () => { const r = document.documentElement; S.modo ? r.dataset.modo = S.modo : delete r.dataset.modo; viste(); barra(); };
const cambiaLuz = () => { const o = !oscuro(); S.modo = o === sistema.matches ? undefined : o ? 'noche' : 'dia'; guarda(); modo(); };
sistema.addEventListener('change', modo);
// arranque: se tiran los retos sin terminar de otros días y se pide al sistema que no borre el progreso
S = { ...S, ...lee() }; S.aj = limpiaAj(S.aj); for (const k in S.curso) if (k.startsWith('d:') && !k.endsWith(fecha())) delete S.curso[k];
// versiones 11 y 14: los tableros de Sum Up son otros, así que sus marcas por tablero ya no valen. Los niveles no se tocan
if (!(S.ver >= 14)) { for (const k in S.res) if (k.startsWith('p:fusion:')) delete S.res[k]; S.ver = 14; }
ruta(); modo(); navigator.storage?.persist?.().catch(() => { });
// sin conexión. Al volver a la app se mira si hay versión nueva; se estrena en la portada, nunca a mitad de partida
if (location.protocol === 'https:' && 'serviceWorker' in navigator) { const sw = navigator.serviceWorker, habia = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (!habia) return; nueva = true; estrena(); });
  sw.register('sw.js').then(r => (registro = r, document.addEventListener('visibilitychange', () => document.hidden || r.update().catch(() => { }))), () => { }); }
}
