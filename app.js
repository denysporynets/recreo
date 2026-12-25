{
const L = Logica, $ = i => document.getElementById(i), DIA = 864e5;
const svg = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const I = {
  corona: svg('<path d="M3 8.5l4.6 3.6L12 5l4.4 7.1L21 8.500l-1.800 10.500H4.800z" fill="currentColor"/>'), x: svg('<path d="M4 4l16 16M20 4L4 20" stroke-width="4"/>'),
  sol: '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="#e58a00" stroke-width="2.400" stroke-linecap="round"><path d="M12 1.800v2.400M12 19.800v2.400M1.800 12h2.400M19.800 12h2.400M4.800 4.800l1.700 1.700M17.500 17.500l1.700 1.700M4.800 19.200l1.700-1.700M17.500 6.500l1.700-1.700"/></g><circle cx="12" cy="12" r="5.800" fill="#ffc02e" stroke="#e58a00" stroke-width="1.500"/></svg>',
  luna: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 14.800A9 9 0 1 1 9.200 3.500a7.400 7.400 0 0 0 11.300 11.300z" fill="#5a6be0" stroke="#3543ad" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  noche: svg('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z" fill="currentColor"/>'), dia: svg('<circle cx="12" cy="12" r="4.500" fill="currentColor"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5"/>'),
  pausa: svg('<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3.400"/>'), ayuda: svg('<circle cx="12" cy="12" r="9.500"/><path d="M9.300 9.300a2.800 2.800 0 1 1 4 2.600c-.9.400-1.300 1-1.300 1.900M12 17.200v.1"/>'),
  deshacer: svg('<path d="M8 5L4 9l4 4M4.500 9H14a5.500 5.500 0 0 1 0 11h-3"/>'), reinicio: svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4"/>'), pista: svg('<path d="M9 18h6M10 21.500h4M8.500 14.800A6.500 6.500 0 1 1 15.500 14.800c-.6.500-.8 1-.8 1.700H9.300c0-.7-.2-1.200-.8-1.700z"/>'), hecho: svg('<path d="M4 13l5 5L20 6"/>', 'style="stroke-width:3.400"')
};
const ZONA = ['#f9a8c8', '#9cc5f7', '#f9e07a', '#a5da95', '#f8b56f', '#c4aaf5', '#86dfdb', '#cbc8d4', '#ec7f73'];
const CAMPO = ['#f7d86c', '#9ad38b', '#f4b173', '#a5d8e6', '#d8b7ef', '#f3a7a0', '#c5dc72', '#e6cfa4', '#8fd0b5', '#f2c4dc'];
const NIV = ['Fácil', 'Media', 'Difícil'];
const crono = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
const fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ------------------------------------------------------------------ guardado
let S = { res: {}, curso: {}, niv: {}, visto: {}, auto: true }, nube = null, J = null;
const lee = () => { try { return JSON.parse(localStorage.getItem('recreo')) || {}; } catch { return {}; } };
const guarda = () => { try { localStorage.setItem('recreo', JSON.stringify(S)); } catch { } };
const funde = o => { let n = 0; for (const k in o || {}) { const a = S.res[k], b = o[k]; if (Array.isArray(b) && (!a || b[1] < a[1] || (b[1] === a[1] && b[0] < a[0]))) { S.res[k] = b; n++; } } return n; };
let cola = Promise.resolve();
const sincroniza = () => nube && (cola = cola.then(async () => {
  const s = await nube.get(); if (s.metadata?.fromCache) return;
  const antes = s.exists ? s.data().j : ''; let r = {}; try { r = JSON.parse(antes || '{}'); } catch { }
  if (funde(r)) { guarda(); if (!$('hub').hidden) hub(); }
  const j = JSON.stringify(S.res); if (Object.keys(S.res).length && j !== antes) await nube.set({ j });
}).catch(() => { }));

// ------------------------------------------------------------------ retos del día: lunes y martes fáciles, fin de semana difícil
const NDIA = [2, 0, 0, 1, 1, 1, 2];
const reto = f => { const [a, m, d] = f.split('-').map(Number), fin = Date.UTC(a, m - 1, d), nv = NDIA[new Date(fin).getUTCDay()]; let i = 0; for (let t = Date.UTC(2026, 11, 25); t < fin; t += DIA) if (NDIA[new Date(t).getUTCDay()] === nv) i++; return { nv, i: i % 100 }; };
const racha = () => { const ids = Object.keys(JUEGOS), ok = f => ids.some(i => S.res[`d:${i}:${f}`]), d = new Date(); let n = 0; if (!ok(fecha(d))) d.setDate(d.getDate() - 1); while (ok(fecha(d))) { n++; d.setDate(d.getDate() - 1); } return n; };

// ------------------------------------------------------------------ juegos
const casilla = e => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]'); return el && $('tablero').contains(el) ? +el.dataset.k : -1; };
const JUEGOS = {
  reinas: { nombre: 'Reinas', c: 'light-dark(#ff9db1,#5e2438)', ct: 'light-dark(#221c33,#ffe3ea)', regla: 'Una reina en cada fila, columna y color. No pueden tocarse.',
    ayuda: ['Coloca <b>una reina en cada fila, en cada columna y en cada zona de color</b>.', 'Dos reinas no pueden tocarse, ni siquiera en diagonal.', 'Toca una vez para tachar, dos para poner la reina y tres para borrar. Arrastra para tachar varias casillas.', 'Truco: empieza por las zonas pequeñas y por las que caben en una sola línea.'],
    abre: (s, n, i) => { const p = L.reinas.lee(s), c = L.baraja(Array.from({ length: p.n }, (_, k) => k), L.azar(i * 31 + n)); p.reg = p.reg.map(z => c[z]); return p; }, nuevo: p => Array(p.n * p.n).fill(0), dim: p => [p.n, p.n],
    autos: j => { const a = new Set(); if (S.auto) j.e.forEach((v, q) => v === 2 && j.e.forEach((w, k) => !w && k !== q && L.reinas.ataca(j.p, q, k) && a.add(k))); return a; },
    pinta: j => { const { p, e } = j, n = p.n, au = JUEGOS.reinas.autos(j), qs = e.flatMap((v, k) => v === 2 ? [k] : []);
      return e.map((v, k) => { const mal = v === 2 && qs.some(q => q !== k && L.reinas.ataca(p, q, k)), x = v === 1 || (!v && au.has(k)), r = k / n | 0, c = k % n;
        return `<button data-k="${k}" style="background-color:${ZONA[p.reg[k]]}" class="${c < n - 1 && p.reg[k] !== p.reg[k + 1] ? 'd ' : ''}${r < n - 1 && p.reg[k] !== p.reg[k + n] ? 'a ' : ''}${x ? 'x ' : ''}${x && !v ? 'auto ' : ''}${mal ? 'mal' : ''}" aria-label="Fila ${r + 1}, columna ${c + 1}, zona ${L.COLORES[p.reg[k]]}${v === 2 ? ', reina' : x ? ', tachada' : ''}">${v === 2 ? I.corona : x ? I.x : ''}</button>`; }).join(''); },
    toca: (j, k) => { const v = j.e[k], a = JUEGOS.reinas.autos(j).has(k); j.e[k] = v === 2 ? 0 : v === 1 || a ? 2 : 1; },
    gana: j => { const q = j.e.flatMap((v, k) => v === 2 ? [k] : []); return q.length === j.p.n && q.every((a, i) => q.every((b, m) => m <= i || !L.reinas.ataca(j.p, a, b))); },
    pista: j => { const sol = new Set(j.p.sol), k = j.e.findIndex((v, i) => (v === 2 && !sol.has(i)) || (v === 1 && sol.has(i)));
      if (k >= 0) return { foco: [k], txt: j.e[k] === 2 ? 'Esta reina no puede ir aquí. Quítala y repasa lo que dedujiste a partir de ella.' : 'Has tachado una casilla que hace falta. Quita la marca antes de seguir.', haz: () => j.e[k] = 0 };
      const s = L.reinas.paso(j.p, new Set(j.e.flatMap((v, i) => v === 2 ? [i] : [])), new Set(j.e.flatMap((v, i) => v === 1 ? [i] : []))); return s && { foco: s.foco, meta: s.celdas, txt: s.txt, haz: () => s.celdas.forEach(c => j.e[c] = s.tipo === 'reina' ? 2 : 1) }; } },

  tango: { nombre: 'Sol y luna', c: 'light-dark(#2d2a6e,#25225c)', ct: '#fff', regla: 'Tres soles y tres lunas por línea. Nunca tres iguales seguidos.',
    ayuda: ['Rellena el tablero: <b>cada fila y cada columna lleva tres soles y tres lunas</b>.', 'No puede haber tres iguales seguidos, ni en horizontal ni en vertical.', 'El signo <b>=</b> une dos casillas iguales. El signo <b>×</b>, dos distintas.', 'Toca una vez para el sol, dos para la luna y tres para borrar.', 'Truco: busca parejas juntas y huecos entre dos iguales. Después, cuenta.'],
    abre: s => { const p = L.tango.lee(s); p.sol = L.tango.resuelve(p).g; return p; }, nuevo: p => [...p.g], dim: () => [6, 6],
    malas: j => { const m = new Set(), { p, e } = j; for (const l of L.tango.lineas) { const v = l.c.map(c => e[c]); for (let i = 0; i < 6; i++) { if (i > 1 && v[i] && v[i] === v[i - 1] && v[i] === v[i - 2]) [i, i - 1, i - 2].forEach(q => m.add(l.c[q])); if (i < 5) { const s = l.t === 'fila' ? p.h[l.c[i]] : p.v[l.c[i]]; if (s && v[i] && v[i + 1] && (s === 1) !== (v[i] === v[i + 1])) { m.add(l.c[i]); m.add(l.c[i + 1]); } } } for (const x of [1, 2]) if (v.filter(y => y === x).length > 3) l.c.forEach((c, i) => v[i] === x && m.add(c)); } return m; },
    pinta: j => { const m = JUEGOS.tango.malas(j), { p, e } = j; return e.map((v, k) => `<button data-k="${k}" class="${p.g[k] ? 'fija ' : ''}${m.has(k) ? 'mal' : ''}" aria-label="Fila ${(k / 6 | 0) + 1}, columna ${k % 6 + 1}${['', ', sol', ', luna'][v]}">${v ? v === 1 ? I.sol : I.luna : ''}</button>`).join(''); },
    toca: (j, k) => { if (!j.p.g[k]) j.e[k] = (j.e[k] + 1) % 3; },
    gana: j => !j.e.includes(0) && !JUEGOS.tango.malas(j).size,
    pista: j => { const k = j.e.findIndex((v, i) => v && v !== j.p.sol[i]); if (k >= 0) return { foco: [k], txt: `Aquí no puede ir ${j.e[k] === 1 ? 'un sol' : 'una luna'}. Bórralo y repasa esa fila y esa columna.`, haz: () => j.e[k] = 0 };
      const s = L.tango.paso(j.p, j.e); return s && { foco: s.foco, meta: s.celdas, txt: s.txt, haz: () => s.celdas.forEach(c => j.e[c] = s.val) }; } },

  fusion: { nombre: 'Fusión', c: 'light-dark(#ffa64d,#6a3a12)', ct: 'light-dark(#221c33,#ffe8d1)', regla: 'Une números iguales hasta dejar uno solo.',
    ayuda: ['Arrastra un número sobre un vecino <b>con el mismo número</b>: se suman y ocupan la casilla de destino.', 'La casilla de la que sales queda vacía y <b>ya no se puede cruzar</b>. En diagonal no vale.', 'Las fichas <b>+3</b> o <b>×2</b> se unen a cualquier número, pero solo una vez.', 'Ganas cuando queda un único número. También puedes tocar una ficha y luego su vecina.', 'Truco: antes de unir, mira con quién se juntará el resultado. El orden y el sentido importan.'],
    abre: s => L.fusion.lee(s), nuevo: p => [...p.t], dim: p => [p.w, p.t.length / p.w],
    pinta: j => j.e.map((v, k) => v ? `<button data-k="${k}" class="${v >= 2000 ? 'por' : v >= 1000 ? 'suma' : 'n' + Math.min(6, 1 + Math.floor(Math.log2(v)))} ${j.sel === k ? 'sel' : ''} ${j.nace === k ? 'nace' : ''}" aria-label="${L.fusion.txt(v)}, fila ${(k / j.p.w | 0) + 1}, columna ${k % j.p.w + 1}">${L.fusion.txt(v)}</button>` : `<div class="hueco" data-k="${k}"></div>`).join(''),
    une: (j, a, b) => { const s = a >= 0 && b >= 0 && a !== b && L.fusion.vec(j.p.w, j.e.length, a).includes(b) && L.fusion.une(j.e[a], j.e[b]); if (!s) return false; j.e[a] = 0; j.e[b] = s; j.nace = b; return true; },
    gana: j => { const q = j.e.filter(Boolean); return q.length === 1 && q[0] < 1000; },
    pista: j => { const F = L.fusion, w = j.p.w, s = F.resuelve(j.e, w);
      if (s?.length) { const [a, b, v] = s[0], ta = j.e[a], tb = j.e[b], t = [...j.e]; t[a] = 0; t[b] = v; const par = F.vec(w, t.length, b).find(k => t[k] === v), com = F.vec(w, t.length, b).some(k => t[k] >= 1000), fin = t.filter(Boolean).length === 1;
        return { foco: [a, b], meta: [b], txt: `Arrastra el ${F.txt(ta)} hacia ${b === a + 1 ? 'la derecha' : b === a - 1 ? 'la izquierda' : b > a ? 'abajo' : 'arriba'}, sobre el ${F.txt(tb)}: hace ${v}. ${fin ? 'Es la última unión.' : par !== undefined ? `Al caer ahí, queda junto a otro ${v}.` : com ? 'Al caer ahí, sigue teniendo al lado un comodín.' : 'Todavía no tiene pareja, pero así las demás fichas siguen conectadas.'}`, haz: () => JUEGOS.fusion.une(j, a, b) }; }
      for (let i = j.hist.length - 1; i >= 0; i--) if (F.resuelve(j.hist[i], w)?.length) { const n = j.hist.length - i; return { foco: [], txt: `Desde aquí ya no se puede terminar. ${n === 1 ? 'La última unión' : `La unión de hace ${n} jugadas`} fue la que lo bloqueó. Vuelve a ese punto y prueba otra.`, haz: () => { j.e = j.hist[i]; j.hist.length = i; }, sinHist: true }; } return null; } },

  parcelas: { nombre: 'Parcelas', c: 'light-dark(#8fd48a,#214a2b)', ct: 'light-dark(#221c33,#ddf6da)', regla: 'Divide el terreno en rectángulos con una sola pista cada uno.',
    ayuda: ['Cubre todo el terreno con <b>rectángulos que contengan una sola pista</b> cada uno.', 'El número dice cuántas casillas ocupa. Si no hay número, lo deduces tú.', 'La forma de la pista también cuenta: <b>cuadrada, alta o ancha</b>. Si es redonda, vale cualquiera.', 'Arrastra de esquina a esquina para trazar. Toca una parcela para quitarla.', 'Truco: mira las esquinas y las casillas a las que solo llega una pista.'],
    abre: s => { const p = L.parcelas.lee(s); p.sol = L.parcelas.resuelve(p).m; return p; }, nuevo: () => [], dim: p => [p.w, p.h],
    dueña: (p, r) => { const cs = L.parcelas.celdas(p, r), q = p.pis.flatMap((x, i) => cs.includes(x.c) ? [i] : []); return q.length === 1 && L.parcelas.cabe(p.pis[q[0]], r) ? q[0] : -1; },
    pos: (p, r) => `left:${r[1] / p.w * 100}%;top:${r[0] / p.h * 100}%;width:${(r[3] - r[1] + 1) / p.w * 100}%;height:${(r[2] - r[0] + 1) / p.h * 100}%`,
    pinta: j => { const { p, e } = j; return e.map(r => { const i = JUEGOS.parcelas.dueña(p, r); return `<div class="par ${i < 0 ? 'mala' : ''}" style="${JUEGOS.parcelas.pos(p, r)};background:${CAMPO[Math.max(0, i) % 10]}"></div>`; }).join('') + Array.from({ length: p.w * p.h }, (_, k) => { const q = p.pis.find(x => x.c === k); return `<div class="cel" data-k="${k}">${q ? `<span class="pis f${q.f}">${q.n || ''}</span>` : ''}</div>`; }).join(''); },
    traza: (j, a, b) => { const w = j.p.w, r = [Math.min(a / w | 0, b / w | 0), Math.min(a % w, b % w), Math.max(a / w | 0, b / w | 0), Math.max(a % w, b % w)]; return r; },
    pon: (j, r) => { const cs = new Set(L.parcelas.celdas(j.p, r)); j.e = j.e.filter(q => !L.parcelas.celdas(j.p, q).some(c => cs.has(c))); if (r[0] !== r[2] || r[1] !== r[3]) j.e.push(r); },
    gana: j => { const { p, e } = j; return e.length === p.pis.length && e.every(r => JUEGOS.parcelas.dueña(p, r) >= 0) && e.reduce((s, r) => s + L.parcelas.area(r), 0) === p.w * p.h; },
    pista: j => { const { p, e } = j, m = new Map(); for (const r of e) { const i = JUEGOS.parcelas.dueña(p, r); if (i < 0 || p.sol.get(i).join() !== r.join()) return { foco: L.parcelas.celdas(p, r), txt: i < 0 ? 'Esta parcela no cumple su pista. Quítala y vuelve a mirar el número y la forma.' : 'Esta parcela cumple su pista, pero deja a otra sin sitio. Quítala.', haz: () => j.e = j.e.filter(q => q !== r) }; m.set(i, r); }
      const s = L.parcelas.paso(p, m); return s && { foco: s.nivel === 2 ? s.foco : [p.pis[s.i].c], txt: s.txt, haz: () => JUEGOS.parcelas.pon(j, s.r) }; } },

  gemelos: { nombre: 'Gemelos', c: 'light-dark(#ffd84a,#57470c)', ct: 'light-dark(#221c33,#fff3c4)', limite: L.gemelos.LIMITE, hex: true, regla: 'Toca un objeto que esté repetido.',
    ayuda: ['Casi todos los objetos son distintos, pero <b>algunos están repetidos</b>.', 'Toca uno de los dos y la pareja desaparece. Encuentra todas para pasar de fase: <b>cada una trae más objetos</b>.', 'Son <b>cinco fases y dos minutos y medio</b> en total. Cada fallo resta 3 segundos y cada pista, 10.', 'Truco: no busques un objeto concreto. Barre por colores y compara solo los que comparten color.'],
    abre: (s, n, i) => L.gemelos.genera(n, i), v: 3, nuevo: () => ({ v: 3, f: 0, x: [] }), dim: (p, e) => dimHex(p.fases[e.f]),
    faltan: j => { const a = j.p.fases[j.e.f].objs; return a.flatMap((v, k) => a.indexOf(v) !== k && !j.e.x.includes(k) ? [[a.indexOf(v), k]] : []); },
    pinta: j => { const F = j.p.fases[j.e.f]; return F.objs.map((v, k) => `<button data-k="${k}" class="${j.e.x.includes(k) ? 'fuera' : ''} ${j.malo === k ? 'malo' : ''}" style="${hueco(F, k)}"><span>${v}</span></button>`).join(''); },
    estado: j => { const n = JUEGOS.gemelos.faltan(j).length; return [`${j.e.f + 1}/${L.gemelos.FASES}`, n === 1 ? '1 pareja' : `${n} parejas`]; },
    toca: (j, k) => { if (j.e.x.includes(k)) return; const p = JUEGOS.gemelos.faltan(j).find(q => q.includes(k)); if (!p) { j.t += 3; j.fallos++; j.malo = k; return 'mal'; } j.e.x.push(...p); if (!JUEGOS.gemelos.faltan(j).length) { if (j.e.f < L.gemelos.FASES - 1) j.e = { v: 3, f: j.e.f + 1, x: [] }; else j.e.fin = true; } },
    gana: j => !!j.e.fin,
    pista: j => { const p = JUEGOS.gemelos.faltan(j)[0]; j.t += 10; return { foco: p, txt: 'Aquí tienes una pareja. Toca cualquiera de las dos.' }; } },

  ausente: { nombre: 'Ausente', c: 'light-dark(#73d0f2,#11415a)', ct: 'light-dark(#221c33,#dcf4ff)', limite: L.ausente.LIMITE, hex: true, regla: 'Están todos menos uno. ¿Cuál falta?',
    ayuda: ['El tablero tiene <b>todos los números del 1 al N, menos uno</b>. Elige abajo el que falta.', 'Son <b>cinco fases y dos minutos y medio</b> en total. Cada fase trae más números y más opciones.', 'Si fallas pierdes 8 segundos y te enseño dónde estaba. Una pista cuesta 10 y descarta opciones.', 'Truco: no repases el tablero entero. Coge las opciones de una en una y búscalas. Si no quieres saltarte ninguna zona, barre por columnas.'],
    abre: (s, n, i) => L.ausente.genera(n, i), v: 2, nuevo: () => ({ v: 2, f: 0, x: [] }), dim: (p, e) => dimHex(p.fases[e.f]),
    pinta: j => { const F = j.p.fases[j.e.f]; return F.nums.map((n, k) => `<div data-k="${k}" class="i${F.tinta[k]}" style="${hueco(F, k)}"><span>${n}</span></div>`).join(''); },
    estado: j => [`${j.e.f + 1}/${L.ausente.FASES}`, `1 al ${j.p.fases[j.e.f].N}`],
    opciones: j => j.p.fases[j.e.f].opc.map(n => `<button data-n="${n}" ${j.e.x.includes(n) ? 'disabled' : ''}>${n}</button>`).join(''),
    toca: (j, n) => { const F = j.p.fases[j.e.f]; if (j.e.x.includes(n)) return; if (n !== F.falta) { j.t += 8; j.fallos++; j.e.x.push(n); j.ayuda = { foco: [F.nums.indexOf(n)], txt: `El ${n} sí está: lo tienes marcado.` }; return 'mal'; }
      if (j.e.f < L.ausente.FASES - 1) j.e = { v: 2, f: j.e.f + 1, x: [] }; else j.e.fin = true; },
    gana: j => !!j.e.fin,
    pista: j => { const F = j.p.fases[j.e.f], q = F.opc.filter(n => n !== F.falta && !j.e.x.includes(n)).slice(0, F.opc.length > 4 ? 2 : 1); if (!q.length) return null; j.t += 10; j.e.x.push(...q); return { foco: q.map(n => F.nums.indexOf(n)), txt: q.length > 1 ? `El ${q[0]} y el ${q[1]} sí están: los tienes marcados.` : `El ${q[0]} sí está: lo tienes marcado.` }; } }
};
const dimHex = F => [1 + (F.w - 1) * .89, F.h + .39];
const hueco = (F, k) => { const [W, H] = dimHex(F), g = F.pos[k], c = g % F.w, f = g / F.w | 0; return `left:${c * .89 / W * 100}%;top:${(f + (c % 2) * .5) / H * 100}%;width:${100 / W}%;height:${.89 / H * 100}%`; };

// ------------------------------------------------------------------ niveles: 30 por juego, diez por dificultad; se sube con tres victorias
const nivel = id => { const s = S.niv[id] ||= { d: 0, t: [[1, 0], [1, 0], [1, 0]] }; return { n: s.d * 10 + s.t[s.d][0], p: s.t[s.d][1], d: s.d }; };
const sube = id => { const s = (nivel(id), S.niv[id]), t = s.t[s.d]; if (++t[1] < 3) return false; t[1] = 0; if (t[0] < 10) t[0]++; else if (s.d < 2) s.d++; else { t[1] = 3; return false; } return true; };
const puntos = p => `<i class="puntos">${[0, 1, 2].map(k => `<u class="${k < p ? 'si' : ''}"></u>`).join('')}</i>`;
const elige = (id, n) => { if (JUEGOS[id].limite) return 1 + Math.floor(Math.random() * 1e6); const d = (n - 1) / 10 | 0, w = (n - 1) % 10, g = ORDEN[id][d].slice(w * 10, w * 10 + 10), ult = S.curso['u:' + id], o = g.filter(i => !S.res[`p:${id}:${d}:${i}`] && i !== ult), q = o.length ? o : g.filter(i => i !== ult); return S.curso['u:' + id] = q[Math.random() * q.length | 0]; };

// ------------------------------------------------------------------ dibujo
const pinta = () => { const j = J, g = JUEGOS[j.id], t = $('tablero'), act = t.contains(document.activeElement) ? document.activeElement.dataset.k : null, [w, h] = g.dim(j.p, j.e);
  t.className = 't-' + j.id + (g.hex ? ' hex' : '') + (j.parado ? ' tapado' : ''); $('juego').classList.toggle('rapido', !!g.limite); $('inicio').hidden = !j.parado;
  $('opciones').hidden = !g.opciones; if (g.opciones) { $('opciones').className = j.parado ? 'tapado' : ''; $('opciones').innerHTML = g.opciones(j); }
  $('fase').innerHTML = (g.estado ? g.estado(j) : [j.hoy ? 'Reto de hoy' : `Nivel ${j.n}`]).map(x => `<b>${x}</b>`).join('');
  t.style.setProperty('--w', w); t.style.setProperty('--h', h); t.innerHTML = g.pinta(j);
  if (j.id === 'tango') t.style.overflow = 'visible', t.querySelectorAll('button').forEach((b, k) => { for (const [a, c] of [['h', j.p.h], ['v', j.p.v]]) if (c[k]) b.insertAdjacentHTML('beforeend', `<em class="${a}">${c[k] === 1 ? '=' : '×'}</em>`); }); else t.style.overflow = '';
  anima(j, t);
  const q = k => t.querySelector(`[data-k="${k}"]`); if (j.ayuda) { j.ayuda.foco?.forEach(k => q(k)?.classList.add('foco')); j.ayuda.meta?.forEach(k => j.id !== 'fusion' && q(k)?.classList.add('meta')); }
  if (act !== null) q(act)?.focus?.({ preventScroll: true });
  $('deshacer').disabled = !j.hist.length || j.fin; $('deshacer').hidden = !!g.limite; $('pista').disabled = j.fin || j.parado;
  const atasco = j.id === 'fusion' && !j.fin && !L.fusion.jugadas(j.e, j.p.w).length;
  $('voz').className = j.ayuda || atasco ? 'habla' : ''; $('txt').textContent = j.ayuda ? j.ayuda.txt : atasco ? 'No quedan uniones posibles. Deshaz y prueba otro orden, o pide una pista.' : j.fin || j.hist.length ? '' : g.regla; $('aplica').hidden = !j.ayuda || !j.ayuda.haz; j.nace = j.malo = -1; };
// marca lo que ha cambiado desde el último dibujo para animar solo eso
const firma = el => el.tagName + el.getAttribute('style') + el.innerHTML + /fuera/.test(el.className);
const anima = (j, t) => { const els = [...t.querySelectorAll('[data-k],.par')], ya = new Set(els.map(firma));
  if (j.entra && !j.parado) { j.entra = false; t.classList.add('entra'); els.forEach((e, i) => e.style.setProperty('--d', Math.round(i / els.length * 260) + 'ms')); }
  else if (j.fin && !j.visto) { j.visto = true; t.classList.add('gana'); els.forEach((e, i) => e.style.setProperty('--d', Math.round(i / els.length * 320) + 'ms')); }
  else if (j.antes) els.forEach(e => { if (!j.antes.has(firma(e))) e.classList.add('nuevo'); });
  j.antes = ya; };
const copia = e => JSON.parse(JSON.stringify(e));
const mueve = f => { if (!J || J.fin) return; const a = copia(J.e); f(); if (JSON.stringify(a) !== JSON.stringify(J.e)) { J.hist.push(a); J.ayuda = null; } tras(); };
const salva = () => { const j = J; if (j.quieto) return; S.curso[j.clave] = { e: j.e, i: j.i, n: j.n, t: Math.round(j.t), p: j.pistas, m: j.fallos, h: j.hist.slice(-60) }; guarda(); };
const tras = () => { const j = J; if (!j.fin && JUEGOS[j.id].gana(j)) { j.fin = true; j.ayuda = null; delete S.curso[j.clave]; funde({ [j.marca]: [Math.round(j.t), j.pistas + j.fallos] }); if (!j.hoy) { j.suma = !!JUEGOS[j.id].limite || j.pistas <= 3; j.subio = j.suma && sube(j.id); } guarda(); sincroniza(); pinta(); setTimeout(() => J === j && fin(), 900); return; }
  salva(); pinta(); };

// ------------------------------------------------------------------ entrada táctil
let ges = null; const tab = $('tablero');
tab.addEventListener('pointerdown', e => { if (!J || J.fin || J.parado || ges || e.button) return; const k = casilla(e); if (k < 0) return; if (JUEGOS[J.id].opciones) return; if (JUEGOS[J.id].limite) return rapida(k); ges = { id: e.pointerId, k, u: k, x: e.clientX, y: e.clientY, mov: false, ini: copia(J.e) }; try { tab.setPointerCapture(e.pointerId); } catch { }
  if (J.id === 'parcelas') traza(k, k); });
const rapida = k => { const j = J, f = j.e.f; if (j.quieto) return; j.ayuda = null; if (JUEGOS[j.id].toca(j, k) === 'mal') setTimeout(() => tab.querySelector('.malo')?.classList.remove('malo'), 400);
  if (j.e.f === f) { reloj(); return tras(); }
  j.quieto = true; j.antes = null; const b = JUEGOS[j.id].opciones ? $('opciones').querySelector(`[data-n="${k}"]`) : tab.querySelector(`[data-k="${k}"]`); b?.classList.add('bien'); tab.classList.add('sale'); // fase superada: el tablero se recoge y entra el siguiente
  setTimeout(() => { j.quieto = false; j.entra = true; if (J === j && !j.fin) { reloj(); tras(); } }, 300); };
$('opciones').addEventListener('click', e => { const n = +e.target.dataset?.n; if (n && J && !J.fin && !J.parado) rapida(n); });
const traza = (a, b) => { tab.querySelector('.traza')?.remove(); const r = JUEGOS.parcelas.traza(J, a, b); tab.insertAdjacentHTML('beforeend', `<div class="traza" style="${JUEGOS.parcelas.pos(J.p, r)}">${a !== b ? `<b>${L.parcelas.area(r)}</b>` : ''}</div>`); };
tab.addEventListener('pointermove', e => { if (!ges || e.pointerId !== ges.id) return; const dx = e.clientX - ges.x, dy = e.clientY - ges.y;
  if (J.id === 'fusion') { if (Math.hypot(dx, dy) > 8) ges.mov = true; const f = tab.querySelector(`button[data-k="${ges.k}"]`); if (f && ges.mov) { const m = f.offsetWidth * 1.1, h = Math.abs(dx) > Math.abs(dy), l = v => Math.max(-m, Math.min(m, v)); f.classList.add('va'); f.style.transform = `translate(${h ? l(dx) : 0}px,${h ? 0 : l(dy)}px)`; ges.dir = h ? Math.sign(dx) : Math.sign(dy) * J.p.w; ges.lejos = Math.max(Math.abs(dx), Math.abs(dy)) > f.offsetWidth * .45; } return; }
  const k = casilla(e); if (k < 0 || k === ges.u) return; ges.u = k; 
  if (J.id === 'parcelas') { ges.mov = true; traza(ges.k, k); }
  if (J.id === 'reinas') { if (!ges.mov) { ges.mov = true; ges.val = J.e[ges.k] === 1 ? 0 : 1; if (J.e[ges.k] !== 2) J.e[ges.k] = ges.val; } if (J.e[k] !== 2) J.e[k] = ges.val; pinta(); } });
const suelta = e => { if (!ges || e.pointerId !== ges.id) return; const g = ges, j = J; ges = null;
  if (e.type === 'pointercancel') { j.e = g.ini; pinta(); return; }
  if (j.id === 'reinas') { if (g.mov) { const n = j.e; j.e = g.ini; mueve(() => j.e = n); } else mueve(() => JUEGOS.reinas.toca(j, g.k)); }
  if (j.id === 'tango') mueve(() => casilla(e) === g.k && JUEGOS.tango.toca(j, g.k));
  if (j.id === 'parcelas') mueve(() => { if (g.u !== g.k) JUEGOS.parcelas.pon(j, JUEGOS.parcelas.traza(j, g.k, g.u)); else JUEGOS.parcelas.pon(j, JUEGOS.parcelas.traza(j, g.k, g.k)); });
  if (j.id === 'fusion') { if (g.mov) { j.sel = -1; mueve(() => g.lejos && JUEGOS.fusion.une(j, g.k, g.k + g.dir)); } else tocaFicha(g.k); } };
const tocaFicha = k => { const j = J, s = j.sel; j.sel = -1; if (s >= 0 && s !== k) { let ok; mueve(() => ok = JUEGOS.fusion.une(j, s, k)); if (!ok && j.e[k]) { j.sel = k; pinta(); } } else { if (s !== k && j.e[k]) j.sel = k; pinta(); } };
tab.addEventListener('pointerup', suelta); tab.addEventListener('pointercancel', suelta);
tab.addEventListener('click', e => { if (e.detail || !J || J.fin || J.parado) return; const k = +e.target.closest('[data-k]')?.dataset.k; if (k >= 0 && !JUEGOS[J.id].opciones) JUEGOS[J.id].limite ? rapida(k) : J.id === 'fusion' ? tocaFicha(k) : JUEGOS[J.id].toca && mueve(() => JUEGOS[J.id].toca(J, k)); });
tab.addEventListener('keydown', e => { const d = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: 0, ArrowRight: 0 }; if (!(e.key in d) || !J) return; e.preventDefault(); const [w] = JUEGOS[J.id].dim(J.p, J.e), k = +document.activeElement.dataset.k + (d[e.key] ? d[e.key] * w : e.key === 'ArrowLeft' ? -1 : 1); tab.querySelector(`button[data-k="${k}"]`)?.focus(); });

// ------------------------------------------------------------------ partida
const abre = (id, modo, repite) => { const g = JUEGOS[id], hoy = modo === 'hoy', f = fecha(), clave = hoy ? `d:${id}:${f}` : `c:${id}`; let n, d, i;
  if (hoy) { const q = reto(f); d = q.nv; n = [5, 15, 25][d]; i = g.limite ? +f.replaceAll('-', '') : q.i; }
  else ({ n, d } = nivel(id));
  let c = S.curso[clave]; if (c && ((g.v && c.e.v !== g.v) || (!hoy && c.n !== n) || modo === 'otro')) c = undefined;
  if (!hoy) i = c ? c.i : elige(id, n);
  const p = g.abre(PUZLES[id]?.[d][i], n, i), marca = hoy ? clave : g.limite ? `n:${id}:${n}` : `p:${id}:${d}:${i}`;
  J = { id, n, d, i, clave, marca, hoy, p, e: c ? c.e : g.nuevo(p), hist: c?.h || [], t: c?.t || 0, pistas: c?.p || 0, fallos: c?.m || 0, sel: -1, nace: -1, malo: -1, fin: false, ayuda: null, parado: !!g.limite, entra: true };
  const s = document.documentElement.style; s.setProperty('--c', g.c); s.setProperty('--ct', g.ct);
  $('hub').hidden = true; $('juego').hidden = false; barra(); reloj(); pinta(); if (!hoy) salva();
  if (hoy && S.res[clave] && !c && !repite) { J.fin = J.visto = true; J.parado = false; J.t = S.res[clave][0]; reloj(); pinta(); hoja(`<h2>Reto de hoy hecho</h2><p>${g.nombre}, en ${crono(J.t)}.</p><button class="pri" data-a="nivel">Jugar en mi nivel</button><button data-a="repite">Repetir el reto</button><button data-a="hub">Volver al inicio</button>`); }
  else if (!S.visto[id]) { S.visto[id] = 1; guarda(); ayuda(); } };
const reloj = () => { const m = JUEGOS[J.id].limite; $('reloj').textContent = crono(m && !J.fin ? Math.max(0, Math.ceil(m - J.t)) : J.t); $('pildora').classList.toggle('prisa', !!m && !J.fin && m - J.t < 20); $('resta').style.width = m && !J.fin ? Math.max(0, 1 - J.t / m) * 100 + '%' : 0; };
let ult = performance.now(); setInterval(() => { const a = performance.now(), d = (a - ult) / 1000; ult = a; if (J && !J.fin && !J.parado && !$('juego').hidden && !document.hidden && !$('hoja').open && d < 3) { J.t += d; reloj(); const m = JUEGOS[J.id].limite; if (m && J.t >= m) agotado(); } }, 250);
const agotado = () => { const j = J, f = j.e.f + 1; j.fin = true; j.ayuda = null; delete S.curso[j.clave]; guarda(); pinta(); hoja(`<h2>Se acabó el tiempo</h2><p>Has llegado a la fase ${f} de 5, con ${j.fallos} ${j.fallos === 1 ? 'fallo' : 'fallos'}.${j.hoy ? '' : ` Sigues en el nivel ${j.n}.`}</p><button class="pri" data-a="${j.hoy ? 'repite' : 'otro'}">Intentarlo de nuevo</button><button data-a="hub">Volver al inicio</button>`); };
$('empieza').onclick = () => { J.parado = false; ult = performance.now(); pinta(); };
$('deshacer').onclick = () => { if (J.hist.length) { J.e = J.hist.pop(); J.ayuda = null; J.sel = -1; tras(); } };
$('pista').onclick = () => { if (J.ayuda) return J.ayuda.haz && aplica(); const s = JUEGOS[J.id].pista(J); if (!s) { $('voz').className = 'habla'; $('txt').textContent = JUEGOS[J.id].limite ? '' : 'No encuentro una deducción clara desde aquí. Deshaz el último paso y vuelve a pedirla.'; return; } J.pistas++; J.sel = -1; J.ayuda = s; JUEGOS[J.id].limite ? (reloj(), tras()) : pinta(); };
const aplica = () => { const s = J.ayuda; if (!s) return; if (s.sinHist) { s.haz(); J.ayuda = null; tras(); } else mueve(s.haz); };
$('aplica').onclick = aplica;

// ------------------------------------------------------------------ hojas
const hoja = (h, tipo = '') => { $('hojac').innerHTML = h; $('hoja').className = tipo; if (!$('hoja').open) $('hoja').showModal(); };
const ACC = {
  hub: () => ir(''), nivel: () => ir(J.id), otro: () => abre(J.id, 'otro'), hoy: () => ir(J.id + '-hoy'), ayuda: () => ayuda(),
  repite: () => { delete S.curso[J.clave]; J.hoy ? abre(J.id, 'hoy', true) : abre(J.id, 'otro'); },
  limpia: () => mueve(() => { J.e = JUEGOS[J.id].nuevo(J.p); J.sel = -1; }), luz: () => { cambiaLuz(); pausa(); }
};
$('hoja').onclick = e => { const b = e.target.closest('button'); if (e.target === $('hoja') && $('hoja').className !== 'fin') return $('hoja').close(); if (!b) return; const { a, d, ir: x } = b.dataset; $('hoja').close(); if (d) { nivel(J.id); S.niv[J.id].d = +d; guarda(); J.hoy ? ir(J.id) : abre(J.id); } else if (x) ir(x); else ACC[a]?.(); };
$('hoja').addEventListener('close', () => { ult = performance.now(); });
$('hoja').onchange = e => { if (e.target.id === 'auto') { S.auto = e.target.checked; guarda(); pinta(); } };
const ayuda = () => hoja(`<h2>${JUEGOS[J.id].nombre}</h2><ul>${JUEGOS[J.id].ayuda.map(x => `<li>${x}</li>`).join('')}</ul>${J.id === 'reinas' ? `<label><input type="checkbox" id="auto" ${S.auto ? 'checked' : ''}>Tachar solo lo que ataca cada reina</label>` : ''}<button class="pri">Entendido</button>`);
const senda = q => `<div class="senda" role="img" aria-label="Nivel ${q.n} de 30">${Array.from({ length: 30 }, (_, k) => `<u class="${k + 1 < q.n ? 'si' : k + 1 === q.n ? 'aqui' : ''}"></u>`).join('')}</div>`;
const pausa = () => { const j = J, g = JUEGOS[j.id], q = nivel(j.id); hoja(`<h2>${g.nombre}</h2>${j.hoy ? `<p>Reto de hoy, ${NIV[j.d].toLowerCase()}.</p>` : `<div class="nv"><b>Nivel ${q.n}</b>${puntos(q.p)}</div>${senda(q)}<p>Gana tres partidas para subir${g.limite ? '' : ', con tres pistas como mucho en cada una'}.</p>`}
<button class="pri">Seguir jugando</button>
${j.hoy ? '<button data-a="nivel">Jugar en mi nivel</button>' : `<div class="tres" role="group" aria-label="Dificultad">${NIV.map((n, k) => `<button data-d="${k}" aria-pressed="${k === q.d}">${n}<small>Nivel ${k * 10 + S.niv[j.id].t[k][0]}</small></button>`).join('')}</div>`}
<div class="dos">${g.limite ? `<button data-a="repite">Reiniciar</button>` : `<button data-a="limpia">Vaciar tablero</button>`}${j.hoy ? '<button data-a="ayuda">Cómo se juega</button>' : '<button data-a="otro">Otro tablero</button>'}</div>
<div class="dos">${j.hoy ? '' : '<button data-a="ayuda">Cómo se juega</button>'}<button data-a="luz">${oscuro() ? 'Modo día' : 'Modo noche'}</button></div><button data-a="hub">Salir</button>`, 'pausa'); };
$('pausa').onclick = pausa;
const fin = () => { const g = JUEGOS[J.id], sig = Object.keys(JUEGOS).find(i => !S.res[`d:${i}:${fecha()}`]), q = J.hoy ? null : nivel(J.id), m = S.res[J.marca], lim = !!g.limite, n = lim ? J.fallos : J.pistas;
  const tres = J.hoy ? [racha(), racha() === 1 ? 'día de racha' : 'días de racha'] : [crono(m[0]), lim ? 'mejor en este nivel' : 'mejor en este tablero'];
  hoja(`<h2>${J.subio ? `¡Subes al nivel ${q.n}!` : n + J.pistas ? '¡Conseguido!' : lim ? '¡Sin un solo fallo!' : '¡Resuelto sin pistas!'}</h2><div class="cifras"><div><b>${crono(J.t)}</b>tiempo</div><div><b>${n}</b>${lim ? (n === 1 ? 'fallo' : 'fallos') : n === 1 ? 'pista' : 'pistas'}</div><div><b>${tres[0]}</b>${tres[1]}</div></div>
${J.hoy ? (sig ? `<button class="pri" data-ir="${sig}-hoy">Siguiente reto: ${JUEGOS[sig].nombre}</button>` : '<p>Has completado todos los retos de hoy.</p>') + '<button data-a="nivel">Jugar en mi nivel</button>' : `<div class="nv"><b>Nivel ${q.n}</b>${puntos(q.p)}</div>${senda(q)}${J.suma ? '' : '<p>Con más de tres pistas, la partida no suma. ¡A por la siguiente!</p>'}<button class="pri" data-a="otro">Siguiente partida</button>`}<button data-a="hub">Volver al inicio</button>`, 'fin'); };

// ------------------------------------------------------------------ inicio
const pieza = (x, y, t, f, a = 0) => `<g transform="translate(${x} ${y})"><rect y="3" width="27" height="27" rx="6" fill="#0003"/><rect width="27" height="27" rx="6" fill="${f}"/><text x="13.500" y="19" text-anchor="middle" font-size="14" font-weight="700" fill="${a ? '#fff' : '#221c33'}" font-family="ui-rounded,Fredoka,sans-serif">${t}</text></g>`;
const dentro = (s, x, y, l) => s.replace('<svg ', `<svg x="${x}" y="${y}" width="${l}" height="${l}" `);
const arte = {
  reinas: () => { const m = ['00112', '03112', '33442', '33442', '33342'], q = [1, 3, 0, 2, 4].map((c, r) => [r, c]); return m.map((f, r) => [...f].map((z, c) => `<rect x="${c * 20}" y="${r * 20}" width="20.300" height="20.300" fill="${ZONA[[8, 1, 2, 3, 5][z]]}"/>`).join('')).join('') + q.map(([r, c]) => dentro(I.corona.replaceAll('currentColor', '#221c33'), c * 20 + 3, r * 20 + 3, 14)).join('') + '<rect width="100" height="100" fill="none" stroke="#221c33" stroke-width="2.500"/>'; },
  tango: () => ['1221', '2112', '1 21', '21 2'].map((f, r) => [...f].map((v, c) => `<rect x="${c * 25 + 1}" y="${r * 25 + 1}" width="23" height="23" rx="5" fill="light-dark(#fff,#d3cee6)"/>` + (v === ' ' ? '' : dentro(v === '1' ? I.sol : I.luna, c * 25 + 4.5, r * 25 + 4.5, 16))).join('')).join(''),
  fusion: () => pieza(4, 4, '2', '#ffe3c0') + pieza(35, 4, '2', '#ffe3c0') + pieza(66, 4, '+4', '#2d2a6e', 1) + pieza(4, 36, '8', '#ff7f3f') + pieza(35, 36, '4', '#ffc480') + pieza(66, 36, '4', '#ffc480') + pieza(4, 68, '×2', '#6b2bf0', 1) + pieza(35, 68, '16', '#cf3f3f', 1) + pieza(66, 68, '8', '#ff7f3f'),
  parcelas: () => [[0, 0, 60, 40, 0, 6, 30, 22], [60, 0, 40, 40, 3, 4, 78, 20], [0, 40, 20, 60, 5, 3, 10, 72], [20, 40, 40, 40, 6, 4, 40, 58], [60, 40, 40, 60, 2, 6, 82, 66], [20, 80, 40, 20, 4, 2, 40, 90]].map(([x, y, w, h, c, n, a, b]) => `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="4" fill="${CAMPO[c]}" stroke="#221c33" stroke-width="2.200"/><rect x="${a - 7}" y="${b - 7}" width="14" height="14" rx="2.500" fill="#221c33"/><text x="${a}" y="${b + 3.800}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="ui-rounded,Fredoka,sans-serif">${n}</text>`).join(''),
  gemelos: () => ['🎒', '🏀', '🔑', '🎸', '🍕', '🏀', '⏰', '💎', '🎁'].map((e, k) => { const c = k % 3, f = k / 3 | 0, x = c * 33 + 17, y = f * 36 + (c % 2) * 18 + 6, o = e === '🏀'; return `<path d="M${x - 19} ${y}l9.500-16.500h19l9.500 16.500l-9.500 16.500h-19z" fill="${o ? '#221c33' : 'light-dark(#fff,#d3cee6)'}" stroke="${o ? '#221c33' : 'light-dark(#fff,#d3cee6)'}" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 7}" font-size="20" text-anchor="middle">${e}</text>`; }).join(''),
  ausente: () => [7, 2, 5, 9, 4, 0, 1, 8, 3].map((n, k) => { const c = k % 3, f = k / 3 | 0, x = c * 33 + 17, y = f * 36 + (c % 2) * 18 + 6, d = `M${x - 19} ${y}l9.500-16.500h19l9.500 16.500l-9.500 16.500h-19z`; return n ? `<path d="${d}" fill="light-dark(#fff,#d3cee6)" stroke="light-dark(#fff,#d3cee6)" stroke-width="2" stroke-linejoin="round"/><text x="${x}" y="${y + 8}" font-size="23" font-weight="700" text-anchor="middle" fill="${['#1f6fe0', '#d6275a', '#0b8f5a'][k % 3]}" font-family="ui-rounded,Fredoka,sans-serif">${n}</text>` : `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.500" stroke-dasharray="5 5" stroke-linejoin="round"/><text x="${x}" y="${y + 8}" font-size="23" font-weight="700" text-anchor="middle" fill="currentColor" font-family="ui-rounded,Fredoka,sans-serif">?</text>`; }).join('')
};
const hub = () => { const f = fecha(), nv = reto(f).nv, hechos = Object.keys(JUEGOS).filter(i => S.res[`d:${i}:${f}`]).length, r = racha(); $('juego').hidden = true; $('hub').hidden = false;
  const dia = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' }); barra(); $('racha').innerHTML = `${dia}<br>${r > 1 ? `${r} días de racha` : hechos ? `${hechos} de ${Object.keys(JUEGOS).length} hechos` : `${Object.keys(JUEGOS).length} retos nuevos`}`;
  $('bandas').innerHTML = Object.entries(JUEGOS).map(([id, g]) => { const v = S.res[`d:${id}:${f}`], q = nivel(id); return `<div class="banda ${id}"><button data-ir="${id}" aria-label="${g.nombre}, nivel ${q.n}"></button><svg viewBox="-2 -2 104 104" aria-hidden="true">${arte[id]()}</svg><b>${g.nombre}</b><span>Nivel ${q.n}${puntos(q.p)}</span><button class="reto" data-ir="${id}-hoy">${v ? I.hecho + crono(v[0]) : 'Reto de hoy'}</button></div>`; }).join(''); };
$('bandas').onclick = e => { const b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir); };
const ir = h => { if (location.hash.slice(1) === h) return ruta(); location.hash = h; };
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
const cambia = f => { if (document.startViewTransition && !quieto.matches && !document.hidden) return document.startViewTransition(f).finished; f(); return Promise.resolve(); };
const banda = id => id && document.querySelector('.banda.' + id);
const ruta = () => { const [id, m] = location.hash.slice(1).split('-'), nuevo = JUEGOS[id] ? id : '', viejo = J?.id; if ($('hoja').open) $('hoja').close();
  const va = () => { document.querySelectorAll('.banda').forEach(b => b.style.viewTransitionName = ''); if (nuevo) abre(nuevo, m); else { J = null; hub(); const b = banda(viejo); if (b) b.style.viewTransitionName = 'escena'; } };
  const b = !$('hub').hidden && banda(nuevo); if (b) b.style.viewTransitionName = 'escena'; else if (!nuevo && !viejo) return va();
  cambia(va).then(() => { const x = banda(viejo); if (x) x.style.viewTransitionName = ''; }, () => { }); };
addEventListener('hashchange', ruta);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (J && !J.fin && !J.parado) { salva(); if (JUEGOS[J.id].limite) { J.parado = true; pinta(); } } } else { if (!$('hub').hidden) hub(); sincroniza(); } });
$('pausa').innerHTML = I.pausa; $('deshacer').innerHTML = I.deshacer; $('pista').innerHTML = I.pista;

// noche: sigue al sistema hasta que se toca el botón
const oscuro = () => getComputedStyle(document.documentElement).getPropertyValue('color-scheme').trim() === 'dark' || (!S.modo && !document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches);
const barra = () => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = getComputedStyle($('hub').hidden ? $('juego') : document.querySelector('#hub header')).backgroundColor; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data, x = `rgb(${r},${g},${b})`; document.querySelector('meta[name=theme-color]').content = x; document.documentElement.style.background = document.body.style.background = x; };
const modo = () => { const r = document.documentElement; S.modo ? r.dataset.modo = S.modo : delete r.dataset.modo; const o = oscuro(); $('luz').innerHTML = o ? I.dia : I.noche; $('luz').setAttribute('aria-label', o ? 'Cambiar a modo día' : 'Cambiar a modo noche'); barra(); };
const cambiaLuz = $('luz').onclick = () => { S.modo = oscuro() ? 'dia' : 'noche'; guarda(); modo(); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', modo);
const arranca = d => { S = { ...S, ...lee(), ...(d?.S || {}) }; ruta(); modo(); };
window.claude?.hot?.snapshot(() => ({ S }));
window.claude?.hot?.ready ? window.claude.hot.ready(arranca) : arranca(window.claude?.hot?.data ?? {});
(async () => { try { const [db, us] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]), id = db && us && await us.id(); if (id) { nube = db.doc(`data/users/${id}/progreso`); sincroniza(); } } catch { } })();
// instalada fuera de claude.ai: funciona sin conexión
if (self === top && location.protocol === 'https:' && 'serviceWorker' in navigator && !window.claude) { document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest">'); navigator.serviceWorker.register('sw.js').catch(() => { }); }
}
