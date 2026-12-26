// Reglas, resolutores y explicaciones. Lo usan la web y el generador (Node).
(function (G) {
  'use strict';
  const L = {};
  L.azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  L.baraja = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rango = n => Array.from({ length: n }, (_, i) => i);

  // ---------------------------------------------------------------- REINAS
  // p = {n, reg:[zona de cada casilla]}
  L.COLORES = ['rosa', 'azul', 'amarilla', 'verde', 'naranja', 'morada', 'turquesa', 'gris', 'roja'];
  const R = L.reinas = {};
  R.lee = s => { const [reg, sol] = s.split('|'); const n = Math.sqrt(reg.length); return { n, reg: [...reg].map(Number), sol: [...sol].map((c, r) => r * n + +c) }; };
  R.ataca = (p, a, b) => { const n = p.n, ra = a / n | 0, rb = b / n | 0, ca = a % n, cb = b % n;
    return ra === rb || ca === cb || p.reg[a] === p.reg[b] || (Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1); };
  R.unidades = p => { const u = [], n = p.n;
    for (let i = 0; i < n; i++) u.push({ t: 'zona', i, c: rango(n * n).filter(k => p.reg[k] === i) });
    for (let i = 0; i < n; i++) u.push({ t: 'fila', i, c: rango(n).map(k => i * n + k) });
    for (let i = 0; i < n; i++) u.push({ t: 'columna', i, c: rango(n).map(k => k * n + i) });
    return u; };
  const nomU = u => u.t === 'zona' ? 'la zona ' + L.COLORES[u.i] : 'la ' + u.t + ' ' + (u.i + 1);
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const combina = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => combina(a.slice(i + 1), k - 1).map(y => [x, ...y]));
  R.paso = (p, reinas, cruces) => {
    const n = p.n, U = p.U || (p.U = R.unidades(p)), cand = [];
    for (let i = 0; i < n * n; i++) cand[i] = !reinas.has(i) && !cruces.has(i);
    for (const q of reinas) for (let i = 0; i < n * n; i++) if (cand[i] && R.ataca(p, q, i)) cand[i] = false;
    const lib = U.filter(u => !u.c.some(c => reinas.has(c))).map(u => ({ ...u, l: u.c.filter(c => cand[c]) }));
    for (const u of lib) if (!u.l.length) return { tipo: 'error', foco: u.c, txt: `No queda sitio para una reina en ${nomU(u)}.` };
    for (const u of lib) if (u.l.length === 1) return { tipo: 'reina', nivel: 1, celdas: u.l, foco: u.c, txt: `En ${nomU(u)} solo queda una casilla posible, así que la reina va ahí.` };
    const fuera = (celdas, foco, nivel, txt) => celdas.length ? { tipo: 'cruz', nivel, celdas, foco, txt } : null;
    let s;
    for (const u of lib) {
      const f = new Set(u.l.map(c => c / n | 0)), k = new Set(u.l.map(c => c % n)), z = new Set(u.l.map(c => p.reg[c]));
      if (u.t === 'zona') {
        if (f.size === 1) { const r = [...f][0]; if (s = fuera(rango(n).map(c => r * n + c).filter(c => cand[c] && p.reg[c] !== u.i), u.l, 2, `La reina de ${nomU(u)} tiene que estar en la fila ${r + 1}. Ninguna otra zona puede usar esa fila.`)) return s; }
        if (k.size === 1) { const r = [...k][0]; if (s = fuera(rango(n).map(c => c * n + r).filter(c => cand[c] && p.reg[c] !== u.i), u.l, 2, `La reina de ${nomU(u)} tiene que estar en la columna ${r + 1}. Ninguna otra zona puede usar esa columna.`)) return s; }
      } else if (z.size === 1) { const r = [...z][0]; if (s = fuera(U[r].c.filter(c => cand[c] && !u.c.includes(c)), u.l, 2, `En ${nomU(u)} solo puede ir la reina de la zona ${L.COLORES[r]}. El resto de esa zona queda descartado.`)) return s; }
    }
    for (const u of [...lib].sort((a, b) => a.l.length - b.l.length)) if (u.l.length <= 5) {
      const e = rango(n * n).filter(c => cand[c] && !u.c.includes(c) && u.l.every(d => R.ataca(p, c, d)));
      if (s = fuera(e, u.l, 3, `Una reina en ${e.length > 1 ? 'cualquiera de esas casillas' : 'esa casilla'} dejaría ${nomU(u)} sin ningún sitio libre.`)) return s;
    }
    const zonas = lib.filter(u => u.t === 'zona');
    for (const k of [2, 3]) for (const [tipo, eje] of [['fila', c => c / n | 0], ['columna', c => c % n]]) {
      for (const g of combina(zonas, k)) {
        const e = new Set(g.flatMap(u => u.l.map(eje)));
        if (e.size === k && (s = fuera(rango(n * n).filter(c => cand[c] && e.has(eje(c)) && !g.some(u => u.i === p.reg[c])), g.flatMap(u => u.l), 4,
          `Las zonas ${lista(g.map(u => L.COLORES[u.i]))} solo caben en las ${tipo}s ${lista([...e].sort((a, b) => a - b).map(x => x + 1))}. Se las reparten entre ellas, así que nadie más puede usarlas.`))) return s;
      }
      for (const g of combina(lib.filter(u => u.t === tipo), k)) {
        const z = new Set(g.flatMap(u => u.l.map(c => p.reg[c])));
        if (z.size === k && (s = fuera(rango(n * n).filter(c => cand[c] && z.has(p.reg[c]) && !g.some(u => u.i === eje(c))), g.flatMap(u => u.l), 4,
          `En las ${tipo}s ${lista(g.map(u => u.i + 1))} solo caben las zonas ${lista([...z].map(x => L.COLORES[x]))}. Sus reinas irán ahí, y el resto de esas zonas queda descartado.`))) return s;
      }
    }
    return null;
  };
  R.resuelve = p => { const q = new Set(), x = new Set(), usos = [0, 0, 0, 0, 0];
    for (let i = 0; i < 400; i++) { if (q.size === p.n) return { q, usos }; const s = R.paso(p, q, x); if (!s || s.tipo === 'error') return null; usos[s.nivel]++; s.celdas.forEach(c => (s.tipo === 'reina' ? q : x).add(c)); } return null; };
  R.soluciones = (p, max) => { const n = p.n, out = [], col = [];
    (function f(r, cu, ru) { if (out.length >= max) return; if (r === n) { out.push([...col]); return; }
      for (let c = 0; c < n; c++) { const z = p.reg[r * n + c]; if (cu >> c & 1 || ru >> z & 1 || (r && Math.abs(col[r - 1] - c) <= 1)) continue; col[r] = c; f(r + 1, cu | 1 << c, ru | 1 << z); } })(0, 0, 0); return out; };
  R.genera = (n, r) => {
    const sol = []; if (!(function f(i) { if (i === n) return true; for (const c of L.baraja(rango(n), r)) if (!sol.includes(c) && (!i || Math.abs(sol[i - 1] - c) > 1)) { sol[i] = c; if (f(i + 1)) return true; sol.length = i; } return false; })(0)) return null;
    const vec = k => [k >= n ? k - n : -1, k < n * n - n ? k + n : -1, k % n ? k - 1 : -1, k % n < n - 1 ? k + 1 : -1].filter(x => x >= 0);
    const orden = L.baraja(rango(n), r), reg = Array(n * n).fill(-1), peso = orden.map(() => 0.25 + r() * r() * 3); sol.forEach((c, i) => reg[i * n + c] = orden[i]);
    while (reg.includes(-1)) { const op = []; let t = 0; reg.forEach((z, k) => { if (z < 0) return; for (const v of vec(k)) if (reg[v] < 0) { op.push([v, z]); t += peso[z]; } }); let x = r() * t, e = op[0]; for (const o of op) { x -= peso[o[1]]; if (x <= 0) { e = o; break; } } reg[e[0]] = e[1]; }
    const p = { n, reg }, conexa = (z, sin) => { const cs = rango(n * n).filter(k => reg[k] === z && k !== sin); if (!cs.length) return false; const v = new Set([cs[0]]), pila = [cs[0]]; while (pila.length) for (const w of vec(pila.pop())) if (w !== sin && reg[w] === z && !v.has(w)) { v.add(w); pila.push(w); } return v.size === cs.length; };
    for (let it = 0; it < 150; it++) {
      const ss = R.soluciones(p, 2); if (ss.length === 1) return { n, reg, sol };
      const otra = ss.find(s => s.some((c, i) => c !== sol[i])); let hecho = false;
      for (const i of L.baraja(rango(n), r)) { const k = i * n + otra[i]; if (otra[i] === sol[i]) continue; const op = L.baraja([...new Set(vec(k).map(v => reg[v]).filter(z => z !== reg[k]))], r); if (!op.length || !conexa(reg[k], k)) continue; reg[k] = op[0]; hecho = true; break; }
      if (!hecho) return null;
    } return null; };

  // ---------------------------------------------------------------- SOL Y LUNA (6×6)
  // p = {g:[0 vacío,1 sol,2 luna], h:[signo a la derecha], v:[signo debajo]}; signos 1 '=', 2 '×'
  const T = L.tango = {};
  T.lee = s => { const [g, h, v] = s.split('|').map(x => [...x].map(Number)); return { g, h, v }; };
  T.lineas = rango(12).map(i => i < 6 ? { t: 'fila', i, c: rango(6).map(k => i * 6 + k) } : { t: 'columna', i: i - 6, c: rango(6).map(k => k * 6 + i - 6) });
  const NOM = ['', 'sol', 'luna'], PLU = ['', 'soles', 'lunas'];
  const signo = (p, l, k) => l.t === 'fila' ? p.h[l.c[k]] : p.v[l.c[k]];
  T.posibles = (p, l, g) => { const out = [];
    for (let m = 0; m < 64; m++) { const a = rango(6).map(k => m >> k & 1 ? 1 : 2); let ok = a.filter(x => x === 1).length === 3;
      for (let k = 0; ok && k < 6; k++) { if (g[l.c[k]] && g[l.c[k]] !== a[k]) ok = false; if (k > 1 && a[k] === a[k - 1] && a[k] === a[k - 2]) ok = false; if (k < 5) { const s = signo(p, l, k); if (s && (s === 1) !== (a[k] === a[k + 1])) ok = false; } }
      if (ok) out.push(a); } return out; };
  T.paso = (p, g) => {
    const da = (c, val, foco, nivel, txt) => ({ tipo: 'pon', celdas: [c], val, foco, nivel, txt });
    for (const l of T.lineas) for (let k = 0; k < 5; k++) { const s = signo(p, l, k), a = l.c[k], b = l.c[k + 1]; if (!s || !g[a] === !g[b]) continue; const con = g[a] ? a : b, sin = g[a] ? b : a, val = s === 1 ? g[con] : 3 - g[con];
      return da(sin, val, [con, sin], 1, s === 1 ? `El signo = obliga a que las dos casillas sean iguales: aquí va ${NOM[val]}.` : `El signo × obliga a que las dos casillas sean distintas: aquí va ${NOM[val]}.`); }
    for (const l of T.lineas) for (let k = 0; k < 6; k++) { const c = l.c[k]; if (g[c]) continue; for (const [a, b, hueco] of [[k - 1, k - 2], [k + 1, k + 2], [k - 1, k + 1, 1]]) { const x = l.c[a], y = l.c[b]; if (a < 0 || b < 0 || a > 5 || b > 5 || !g[x] || g[x] !== g[y]) continue;
      return da(c, 3 - g[x], [x, y, c], 1, hueco ? `Hay ${PLU[g[x]]} a los dos lados. ${g[x] === 1 ? 'Otro más haría tres seguidos' : 'Otra más haría tres seguidas'}, así que aquí va ${NOM[3 - g[x]]}.` : `Ya hay dos ${PLU[g[x]]} ${g[x] === 1 ? 'seguidos' : 'seguidas'}. Para no juntar tres, aquí va ${NOM[3 - g[x]]}.`); } }
    for (const l of T.lineas) for (const v of [1, 2]) if (l.c.filter(c => g[c] === v).length === 3) { const e = l.c.filter(c => !g[c]); if (e.length) return { ...da(e[0], 3 - v, l.c, 1, `La ${l.t} ${l.i + 1} ya tiene sus tres ${PLU[v]}. Lo que falta son ${PLU[3 - v]}.`), celdas: e }; }
    let mejor = null;
    for (const l of T.lineas) { const e = l.c.filter(c => !g[c]); if (!e.length) continue; const pos = T.posibles(p, l, g); if (!pos.length) return { tipo: 'error', foco: l.c, txt: `La ${l.t} ${l.i + 1} ya no se puede completar.` };
      for (let k = 0; k < 6; k++) if (!g[l.c[k]] && pos.every(a => a[k] === pos[0][k])) { const val = pos[0][k]; if (!mejor || e.length < mejor.e) mejor = { e: e.length, s: da(l.c[k], val, l.c, 2, `Mira toda la ${l.t} ${l.i + 1}: si aquí pusieras ${NOM[3 - val]}, no habría manera de acabarla con tres y tres sin juntar tres iguales. Va ${NOM[val]}.`) }; } }
    return mejor && mejor.s; };
  T.resuelve = p => { const g = [...p.g]; let n2 = 0, n = 0; for (;;) { if (!g.includes(0)) return { g, n2, n }; const s = T.paso(p, g); if (!s || s.tipo === 'error') return null; n++; if (s.nivel === 2) n2++; s.celdas.forEach(c => g[c] = s.val); } };
  T.genera = (nivel, r) => {
    const g = Array(36).fill(0), vac = { h: Array(36).fill(0), v: Array(36).fill(0) };
    (function f(k) { if (k === 36) return true; for (const v of L.baraja([1, 2], r)) { g[k] = v; const ls = [T.lineas[k / 6 | 0], T.lineas[6 + k % 6]]; if (ls.every(l => { const a = l.c.map(c => g[c]); return a.filter(x => x === v).length <= 3 && !a.some((x, i) => x && i > 1 && x === a[i - 1] && x === a[i - 2]); }) && f(k + 1)) return true; g[k] = 0; } return false; })(0);
    const h = [...vac.h], v = [...vac.v], pares = []; for (let k = 0; k < 36; k++) { if (k % 6 < 5) pares.push([h, k, g[k] === g[k + 1] ? 1 : 2]); if (k < 30) pares.push([v, k, g[k] === g[k + 6] ? 1 : 2]); }
    L.baraja(pares, r).slice(0, [8, 10, 12][nivel]).forEach(([a, k, s]) => a[k] = s);
    const p = { g: [...g], h, v }, vale = () => { const s = T.resuelve(p); return s && (nivel > 0 || !s.n2); }, meta = [12, 7, 0][nivel];
    for (const k of L.baraja(rango(36), r)) { if (p.g.filter(Boolean).length <= meta) break; const a = p.g[k]; p.g[k] = 0; if (!vale()) p.g[k] = a; }
    if (nivel === 2) for (const [a, k] of L.baraja(pares.filter(([a, k]) => a[k]), r).slice(0, 6)) { const s = a[k]; a[k] = 0; if (!vale()) a[k] = s; }
    return p; };

  // ---------------------------------------------------------------- PARCELAS
  // p = {w,h,pis:[{c,n (0 oculto),f (0 libre,1 cuadrado,2 alto,3 ancho)}]}
  const P = L.parcelas = {};
  P.lee = s => { const [d, ...q] = s.split(';'); const [w, h] = d.split('x').map(Number); return { w, h, pis: q.map(x => { const [c, n, f] = x.split(',').map(Number); return { c, n, f }; }) }; };
  P.forma = (r) => { const a = r[2] - r[0] + 1, b = r[3] - r[1] + 1; return a === b ? 1 : a > b ? 2 : 3; };
  P.area = r => (r[2] - r[0] + 1) * (r[3] - r[1] + 1);
  P.celdas = (p, r) => { const o = []; for (let y = r[0]; y <= r[2]; y++) for (let x = r[1]; x <= r[3]; x++) o.push(y * p.w + x); return o; };
  P.cabe = (q, r) => (!q.n || P.area(r) === q.n) && (!q.f || P.forma(r) === q.f);
  P.nombre = q => (q.n ? 'el ' + q.n : 'la pista') + (q.f ? (q.n ? ['', ' cuadrado', ' alto', ' ancho'] : ['', ' cuadrada', ' alta', ' ancha'])[q.f] : '');
  P.cands = p => p.pis.map((q, i) => { const y = q.c / p.w | 0, x = q.c % p.w, o = []; for (let a = 0; a <= y; a++) for (let b = 0; b <= x; b++) for (let c = y; c < p.h; c++) for (let d = x; d < p.w; d++) { const r = [a, b, c, d]; if (!P.cabe(q, r)) continue; const cs = P.celdas(p, r); if (p.pis.some((z, j) => j !== i && cs.includes(z.c))) continue; o.push({ r, cs }); } return o; });
  // puestas: Map pista → rect. Devuelve la siguiente parcela segura y su explicación.
  P.paso = (p, puestas) => {
    const base = p.C || (p.C = P.cands(p)), ocu = new Set(); for (const r of puestas.values()) P.celdas(p, r).forEach(c => ocu.add(c));
    const C = base.map((o, i) => puestas.has(i) ? [] : o.filter(x => !x.cs.some(c => ocu.has(c)))), act = rango(p.pis.length).filter(i => !puestas.has(i));
    const pon = (i, nivel, foco, txt) => ({ tipo: 'parcela', i, r: C[i][0].r, nivel, foco, txt });
    let tocado = false;
    for (let vuelta = 0; vuelta < 60; vuelta++) {
      for (const i of act) if (!C[i].length) return { tipo: 'error', foco: [p.pis[i].c], txt: `No hay sitio para ${P.nombre(p.pis[i])}.` };
      for (const i of act) if (C[i].length === 1) return tocado ? pon(i, 3, C[i][0].cs, `Descuenta las casillas que ocuparán seguro las pistas vecinas y las que solo alcanza esta: para ${P.nombre(p.pis[i])} queda una única posición.`)
        : pon(i, 1, C[i][0].cs, `Mira el hueco que hay alrededor: ${P.nombre(p.pis[i])} solo cabe de una manera.`);
      let cambio = false;
      for (let c = 0; c < p.w * p.h; c++) if (!ocu.has(c)) { const q = act.filter(i => C[i].some(x => x.cs.includes(c))); if (!q.length) return { tipo: 'error', foco: [c], txt: 'A esta casilla ya no llega ninguna pista.' };
        if (q.length === 1) { const i = q[0], f = C[i].filter(x => x.cs.includes(c)); if (f.length < C[i].length) { C[i] = f; if (f.length === 1 && !tocado) return pon(i, 2, [c, p.pis[i].c], `La casilla marcada solo la puede cubrir ${P.nombre(p.pis[i])}, y solo hay una forma de llegar a ella.`); cambio = tocado = true; } } }
      if (cambio) continue;
      for (const i of act) { const nuc = C[i][0].cs.filter(c => C[i].every(x => x.cs.includes(c))); for (const j of act) if (j !== i) { const f = C[j].filter(x => !x.cs.some(c => nuc.includes(c))); if (f.length < C[j].length) { C[j] = f; cambio = tocado = true; } } }
      if (!cambio) return null;
    } return null; };
  P.resuelve = p => { const m = new Map(), usos = [0, 0, 0, 0]; for (;;) { if (m.size === p.pis.length) return { m, usos }; const s = P.paso(p, m); if (!s || s.tipo === 'error') return null; usos[s.nivel]++; m.set(s.i, s.r); } };
  P.soluciones = (p, max) => { const C = P.cands(p); let n = 0; (function f(ocu, us) { if (n >= max) return; let c = 0; while (c < p.w * p.h && ocu.has(c)) c++; if (c === p.w * p.h) { if (us.size === p.pis.length) n++; return; } for (let i = 0; i < C.length; i++) if (!us.has(i)) for (const x of C[i]) if (x.cs.includes(c) && !x.cs.some(k => ocu.has(k))) f(new Set([...ocu, ...x.cs]), new Set([...us, i])); })(new Set(), new Set()); return n; };
  P.genera = (nivel, r) => { const w = [5, 6, 7][nivel], h = w, max = [6, 8, 10][nivel], ocu = Array(w * h).fill(false), rs = [];
    for (let c = 0; c < w * h; c++) { if (ocu[c]) continue; const y = c / w | 0, x = c % w, op = []; for (let a = y; a < h; a++) for (let b = x; b < w; b++) { const q = [y, x, a, b], s = P.area(q); if (s < 2 || s > max || P.celdas({ w }, q).some(k => ocu[k])) continue; op.push([q, (a > y && b > x) ? 2.2 : s > 4 ? .5 : 1]); } if (!op.length) return null; let t = r() * op.reduce((s, o) => s + o[1], 0), e = op[0][0]; for (const o of op) { t -= o[1]; if (t <= 0) { e = o[0]; break; } } P.celdas({ w }, e).forEach(k => ocu[k] = true); rs.push(e); }
    const pis = rs.map(q => { const cs = P.celdas({ w }, q), m = r(), a = [.45, .4, .3][nivel], b = [.85, .75, .68][nivel]; return { c: cs[Math.floor(r() * cs.length)], n: m < b ? P.area(q) : 0, f: m < a || m >= b ? P.forma(q) : 0 }; });
    return { w, h, pis }; };

  // ---------------------------------------------------------------- FUSIÓN
  // fichas: 0 hueco · n número · 1000+k suma k · 2000+k multiplica por k · 3000+k divide entre k, solo si es exacto
  const F = L.fusion = {};
  F.lee = s => { const [w, t] = s.split(';'); return { w: +w, t: t.split(',').map(Number) }; };
  F.txt = t => t >= 3000 ? '÷' + (t - 3000) : t >= 2000 ? '×' + (t - 2000) : t >= 1000 ? '+' + (t - 1000) : String(t);
  F.une = (a, b) => { if (!a || !b) return 0; if (a >= 1000 && b >= 1000) return 0; if (a >= 1000) [a, b] = [b, a]; return b >= 3000 ? a % (b - 3000) ? 0 : a / (b - 3000) : b >= 2000 ? a * (b - 2000) : b >= 1000 ? a + b - 1000 : a === b ? a + b : 0; };
  F.vec = (w, n, k) => [k >= w ? k - w : -1, k + w < n ? k + w : -1, k % w ? k - 1 : -1, k % w < w - 1 ? k + 1 : -1].filter(x => x >= 0);
  F.jugadas = (t, w) => { const o = []; t.forEach((a, k) => { if (a) for (const v of F.vec(w, t.length, k)) { const s = F.une(a, t[v]); if (s) o.push([k, v, s]); } }); return o; };
  const junta = (t, w) => { const i = t.findIndex(Boolean), v = new Set([i]), pila = [i]; while (pila.length) for (const k of F.vec(w, t.length, pila.pop())) if (t[k] && !v.has(k)) { v.add(k); pila.push(k); } return v.size === t.filter(Boolean).length; };
  // devuelve las jugadas hasta ganar, null si es imposible, undefined si no se ha podido saber
  F.resuelve = (t0, w, tope = 150000) => { const malo = new Set(); let n = 0;
    const f = t => { const q = t.filter(Boolean); if (q.length === 1) return q[0] < 1000 ? [] : null; const k = t.join(); if (malo.has(k)) return null; if (++n > tope) return undefined;
      if (junta(t, w)) for (const [a, b, s] of F.jugadas(t, w)) { const u = [...t]; u[a] = 0; u[b] = s; const r = f(u); if (r) return [[a, b, s], ...r]; if (r === undefined) return r; } malo.add(k); return null; }; return f(t0); };
  // comodines posibles en cada tablero: uno a tres tipos, repetidos, para que el mismo valga en varios sitios
  F.COMODINES = [[[1001], [1002], [1003], [1002, 1001], [2002], [1001, 2002]], [[1002, 1003], [1001, 2002], [2002], [1002, 2002], [2003, 1001], [1002, 3002], [2002, 1003]], [[1002, 2002], [1001, 2003], [2002, 3002], [1003, 2002, 3002], [1002, 3002], [1001, 1004, 2002], [2002, 2003]]];
  // se construye hacia atrás: se parte del número final y se va deshaciendo en mitades o en número y comodín
  F.genera = (nivel, r, fichas) => { const [w, h] = [[3, 3], [3, 4], [4, 4]][nivel], N = w * h, t = Array(N).fill(0), [mn, mx] = [[8, 34], [14, 50], [18, 72]][nivel], ops = F.COMODINES[nivel], com = ops[Math.floor(r() * ops.length)]; t[Math.floor(r() * N)] = mn + Math.floor(r() * (mx - mn));
    let puestos = 0; const mc = [2, 3, 4][nivel];
    while (t.filter(Boolean).length < fichas) { const op = []; t.forEach((a, k) => { if (!a || a >= 1000) return; const g = a > 9 ? 6 : a > 5 ? 2 : .8; for (const v of F.vec(w, N, k)) if (!t[v]) { if (a % 2 === 0) op.push([k, v, a / 2, a / 2, g * 1.2]); if (puestos < mc) for (const c of com) { const q = c % 1000, b = c >= 3000 ? a < 13 ? a * q : 0 : c < 2000 ? a - q : a % q ? 0 : a / q; if (b > 0) { const m = c >= 2000 ? .45 : .3; op.push([k, v, b, c, g * m]); op.push([k, v, c, b, g * m]); } } } });
      if (!op.length) return null; let x = r() * op.reduce((s, o) => s + o[4], 0), e = op[0]; for (const o of op) { x -= o[4]; if (x <= 0) { e = o; break; } } t[e[0]] = e[2]; t[e[1]] = e[3]; if (e[2] >= 1000 || e[3] >= 1000) puestos++; }
    return { w, t }; };
  F.suerte = (p, r, n) => { let g = 0; for (let i = 0; i < n; i++) { let t = [...p.t]; for (;;) { const j = F.jugadas(t, p.w); if (!j.length) break; const [a, b, s] = j[Math.floor(r() * j.length)]; t[a] = 0; t[b] = s; } const q = t.filter(Boolean); if (q.length === 1 && q[0] < 1000) g++; } return g / n; };

  // ---------------------------------------------------------------- GEMELOS (contrarreloj)
  const M = L.gemelos = {};
  // los objetos de Impulse que mandó el usuario, y ninguno más: pocos y siempre los mismos, para reconocerlos de un vistazo. Van agrupados por parecido
  M.GRUPOS = `🏀 🎾|🏈 🏉|🏓 🏸|🛹 🛷|🥊|💿 🥏|🤿|🔋 💊|🎤 🎷|🎹|🛞 ⚙️|🔍 🔭 🔬|💰 🥇|👠 👟|🍾|🥤 🧃|💳 🎟️ 🃏|✂️|🔑 🔧|🖨️ 💾|💻 📱|🧲|🧯|💄 🖍️|☕ 🫖|🕶️|🐚|📷 🎬|🎁 🛍️|📦 🧺 🪤|🍭 🍬|🍿|🍪|🎲|🎄|🎃|💼 🧳|🗺️ 🗞️|💌|📚 📖|🧢 👒 🎓|💎 💍|🧤 🧣 🧦|🧶|🎨`.split('|').map(s => s.split(' '));
  // La dificultad sube con el nivel y con la fase por cuatro caminos: fichas, parejas, objetos parecidos y distancia entre las dos iguales
  // fichas: columnas y filas que llenan la pantalla, de 28 a 60. El nivel 1 va de 28 a 40 y el 30, de 48 a 60
  M.REJAS = [[4, 7], [5, 7], [5, 8], [6, 8], [6, 9], [6, 10]]; M.FASES = 5; M.LIMITE = 150;
  M.reja = (n, f) => { const q = (n - 1) / 29, a = 3 * q, b = 1.6 + 3.4 * q; return M.REJAS[Math.round(a + (b - a) * f / 4)]; };
  M.PAREJAS = [[3, 4, 4, 4, 4], [3, 4, 4, 4, 5], [3, 4, 4, 5, 5]]; M.parejas = (n, f) => M.PAREJAS[(n - 1) / 10 | 0][f];
  // grupos que salen enteros, con todos sus parecidos: ninguno en fácil, hasta diez al final
  M.parecidos = (n, f) => Math.round(Math.max(0, n - 10) / 20 * (4 + 1.5 * f));
  const lejos = (w, a, b) => { const y = k => (k / w | 0) + k % w % 2 / 2; return Math.hypot((a % w - b % w) * .81, (y(a) - y(b)) * .94); };
  // n: nivel de 1 a 30 · semilla: cambia el tablero sin cambiar la dificultad
  M.genera = (n, semilla) => { const r = L.azar(7919 * n + semilla * 104729), gs = L.baraja(M.GRUPOS.map(g => L.baraja([...g], r)), r); // un reparto por partida: las fases repiten objetos y añaden pocos nuevos
    return { fases: rango(M.FASES).map(f => { const [w, h] = M.reja(n, f), q = M.parejas(n, f), N = w * h - q, van = gs.filter(g => g.length > 1).slice(0, M.parecidos(n, f)), resto = gs.filter(g => !van.includes(g));
      const u = [...van.flat(), ...resto.map(g => g[0]), ...resto.flatMap(g => g.slice(1))].slice(0, N), pares = L.baraja([...u], r).slice(0, q);
      // de doce repartos, se queda con uno de parejas cercanas al principio y separadas al final
      const op = rango(12).map(() => { const objs = L.baraja([...u, ...pares], r); return [pares.reduce((s, o) => s + lejos(w, objs.indexOf(o), objs.lastIndexOf(o)), 0) / q, objs]; }).sort((a, b) => a[0] - b[0]);
      return { w, h, objs: op[Math.round(11 * (.1 + .5 * (n - 1) / 29 + .1 * f))][1] }; }) }; };

  // ---------------------------------------------------------------- AUSENTE (contrarreloj): del 1 al N falta uno
  const A = L.ausente = {};
  A.OPC = [[3, 3, 4, 4, 5], [4, 4, 5, 5, 6], [5, 5, 6, 6, 7]]; A.TINTAS = [1, 3, 6]; A.FASES = 5; A.LIMITE = 150;
  // columnas y filas que llenan la pantalla del móvil: de 24 números a 80. El nivel 1 va de 24 a 35 y el 30, de 48 a 80
  A.REJAS = [[4, 6], [5, 7], [6, 8], [6, 9], [7, 9], [7, 10], [8, 10]];
  A.reja = (n, f) => { const q = (n - 1) / 29, a = 2 * q, b = 1 + 5 * q; return A.REJAS[Math.round(a + (b - a) * f / 4)]; };
  // respuestas falsas: cuanto más nivel, más se parecen entre sí (misma decena, misma unidad o cifras del revés). El parecido se toma de una opción al azar, no siempre de la buena, para que la buena no se delate
  A.sim = (x, y) => { const c = v => String(v).padStart(2, '0'), a = c(x), b = c(y); return x !== y && (a[0] === b[0] || a[1] === b[1] || a === b[1] + b[0]); };
  A.otras = (falta, nums, m, parte, r) => { const k = Math.round(m * parte), eje = k && r() * (m + 1) >= 1 ? nums.find(x => A.sim(x, falta)) || falta : falta, o = new Set(eje === falta ? [] : [eje]);
    for (const x of nums) if (o.size < k && A.sim(x, eje)) o.add(x); for (const x of nums) if (o.size < m) o.add(x); return [...o]; };
  A.genera = (n, semilla) => { const r = L.azar(15485863 + 6151 * n + semilla * 32452843), d = Math.min(2, (n - 1) / 10 | 0), tono = Math.floor(r() * 6);
    return { fases: rango(A.FASES).map(f => { const [w, h] = A.reja(n, f), N = w * h + 1, falta = 1 + Math.floor(r() * N), nums = L.baraja(rango(N).map(x => x + 1).filter(x => x !== falta), r);
      return { w, h, N, falta, nums, tinta: nums.map(() => (tono + Math.floor(r() * A.TINTAS[d])) % 6), opc: L.baraja([falta, ...A.otras(falta, L.baraja([...nums], r), A.OPC[d][f] - 1, .8 * (n - 1) / 29 + .05 * f, r)], r) }; }) }; };

  // ---------------------------------------------------------------- MINAS: tableros que siempre se resuelven sin adivinar
  // estado de cada casilla: 0 tapada · 1 abierta · 2 bandera · 3 mina que ha estallado
  const B = L.minas = {};
  B.vec = (() => { const m = {}; return (w, h) => m[w + 'x' + h] ||= rango(w * h).map(k => { const x = k % w, y = k / w | 0, v = []; for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if ((a !== x || b !== y) && a >= 0 && b >= 0 && a < w && b < h) v.push(b * w + a); return v; }); })();
  // abrir un hueco abre todo lo que lo rodea
  B.abre = (p, e, k) => { const V = B.vec(p.w, p.h), pila = [k]; while (pila.length) { const c = pila.pop(); if (e[c] === 1 || e[c] === 3 || p.m[c]) continue; e[c] = 1; if (!p.n[c]) pila.push(...V[c].filter(x => e[x] !== 1)); } };
  // siguiente deducción, de la más sencilla a la más difícil. Solo mira lo que ve el jugador; da por buenas las banderas
  B.paso = (p, e) => { const V = B.vec(p.w, p.h), mina = c => e[c] === 2 || e[c] === 3, S = []; rango(e.length).forEach(k => { if (e[k] !== 1 || !p.n[k]) return; const u = V[k].filter(c => !e[c]); if (u.length) S.push({ k, u, q: p.n[k] - V[k].filter(mina).length }); });
    const NOM = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
    for (const { k, u, q } of S) { if (!q) return { t: 1, foco: [k], seguras: u, minas: [], txt: `Este ${p.n[k]} ya tiene ${p.n[k] === 1 ? 'su mina' : 'todas sus minas'}. ${u.length > 1 ? 'Las demás casillas que toca son seguras' : 'La otra casilla que toca es segura'}.` };
      if (q === u.length) return { t: 1, foco: [k], seguras: [], minas: u, txt: `A este ${p.n[k]} le ${q === 1 ? 'falta una mina y solo le queda una casilla tapada: es ella' : `faltan ${NOM[q]} minas y solo le quedan ${NOM[q]} casillas tapadas: lo son todas`}.` }; }
    for (const a of S) for (const b of S) { if (a === b || Math.abs(a.k % p.w - b.k % p.w) > 2 || Math.abs((a.k / p.w | 0) - (b.k / p.w | 0)) > 2 || !a.u.some(c => b.u.includes(c))) continue; const ab = b.u.filter(c => !a.u.includes(c)), ba = a.u.filter(c => !b.u.includes(c)), d = b.q - a.q; // en b caben d minas más que en a
      if (!ba.length && !d && ab.length) return { t: 2, foco: [a.k, b.k], seguras: ab, minas: [], txt: `Compara este ${p.n[a.k]} con este ${p.n[b.k]}: lo que le falta al primero está dentro de lo que toca el segundo. ${ab.length > 1 ? 'El resto es seguro' : 'La casilla que sobra es segura'}.` };
      if (ab.length && d === ab.length) return { t: 2, foco: [a.k, b.k], seguras: ba, minas: ab, txt: `Compara este ${p.n[a.k]} con este ${p.n[b.k]}: al segundo le ${d === 1 ? 'hace falta una mina más' : `hacen falta ${NOM[d]} minas más`}, y solo ${d === 1 ? 'puede estar en la casilla que no comparten' : 'pueden estar en las casillas que no comparten'}.` }; }
    // combinaciones: se prueban todas las maneras de colocar minas en cada grupo de casillas relacionadas
    const tap = rango(e.length).filter(c => !e[c]), quedan = p.t - e.filter((x, c) => mina(c)).length; if (!tap.length) return null;
    if (!quedan) return { t: 1, foco: [], seguras: tap, minas: [], txt: 'Ya están todas las minas localizadas: lo que queda es seguro.' }; if (quedan === tap.length) return { t: 1, foco: [], seguras: [], minas: tap, txt: 'Quedan tantas minas como casillas tapadas: lo son todas.' };
    const gr = [], por = new Map(); S.forEach(s => s.u.forEach(c => { if (!por.has(c)) por.set(c, []); por.get(c).push(s); })); const ya = new Set();
    for (const s0 of S) { if (ya.has(s0)) continue; const ss = [], cs = new Set(), pila = [s0]; ya.add(s0); while (pila.length) { const s = pila.pop(); ss.push(s); for (const c of s.u) if (!cs.has(c)) { cs.add(c); for (const o of por.get(c)) if (!ya.has(o)) { ya.add(o); pila.push(o); } } } gr.push({ ss, cs: [...cs] }); }
    let minimo = 0, caro = false; for (const g of gr) { if (g.cs.length > 26) { caro = true; continue; } const val = new Map(), sum = new Map(g.ss.map(s => [s, [s.q, s.u.length]])), hay = new Map(); let menos = 99, n = 0;
      (function f(i, m) { if (++n > 40000) return; if (i === g.cs.length) { menos = Math.min(menos, m); g.cs.forEach(c => hay.set(c, (hay.get(c) || 0) | (val.get(c) ? 2 : 1))); return; } const c = g.cs[i]; for (const x of [0, 1]) { if (x && m >= quedan) continue; const o = por.get(c); if (o.every(s => { const [q, l] = sum.get(s); return q - x >= 0 && q - x <= l - 1; })) { o.forEach(s => { const v = sum.get(s); v[0] -= x; v[1]--; }); val.set(c, x); f(i + 1, m + x); o.forEach(s => { const v = sum.get(s); v[0] += x; v[1]++; }); } } })(0, 0);
      if (n > 40000) { caro = true; continue; } minimo += menos; const seg = g.cs.filter(c => hay.get(c) === 1), min = g.cs.filter(c => hay.get(c) === 2);
      if (seg.length || min.length) { const cs = seg.length ? seg : min, V1 = g.ss.filter(s => s.u.includes(cs[0])).map(s => s.k); return { t: 3, foco: V1, seguras: seg.length ? [cs[0]] : [], minas: seg.length ? [] : [cs[0]], txt: seg.length ? 'Prueba a poner una mina en la casilla marcada: los números de alrededor dejarían de cuadrar. Es segura.' : 'Prueba a dejar libre la casilla marcada: los números de alrededor no se podrían cumplir. Es una mina.' }; } }
    if (!caro && minimo === quedan) { const fr = new Set(por.keys()), r = tap.filter(c => !fr.has(c)); if (r.length) return { t: 3, foco: [], seguras: r, minas: [], txt: `Las ${quedan} minas que quedan hacen falta junto a los números. Las casillas apartadas son seguras.` }; }
    return null; };
  // resuelve como un jugador perfecto, por tandas. Los puntos suman lo que cuesta cada deducción; si se atasca, devuelve cómo estaba
  B.resuelve = p => { const N = p.w * p.h, e = Array(N).fill(0), V = B.vec(p.w, p.h), u = [0, 0, 0, 0]; B.abre(p, e, p.i);
    for (;;) { let c = true; while (c) { c = false; for (let k = 0; k < N; k++) { if (e[k] !== 1 || !p.n[k]) continue; let q = p.n[k]; const t = []; for (const x of V[k]) if (!e[x]) t.push(x); else if (e[x] === 2) q--; if (!t.length) continue; if (!q) { t.forEach(x => B.abre(p, e, x)); u[1]++; c = true; } else if (q === t.length) { t.forEach(x => e[x] = 2); u[1]++; c = true; } } }
      if (!e.includes(0)) return { u, puntos: u[1] * .12 + u[2] + u[3] * 3, e }; const s = B.paso(p, e); if (!s) return { e, atasco: true }; u[s.t]++; s.minas.forEach(x => e[x] = 2); s.seguras.forEach(x => B.abre(p, e, x)); } };
  // [columnas, filas], minas y puntos de cada nivel. Fácil cabe en la pantalla; Media y Difícil se desplazan. En Difícil crece el tablero, no la complicación: del experto clásico (16 × 30, 99 minas) a 24 × 30 con 150
  B.tamano = n => n <= 10 ? [9, 13] : n <= 20 ? [16, 16] : [16 + Math.round(8 * (n - 21) / 9), 30]; B.minas = n => n <= 10 ? 13 + Math.round(7 * (n - 1) / 9) : n <= 20 ? 32 + Math.round(8 * (n - 11) / 9) : Math.round(99 + 51 * (B.tamano(n)[0] - 16) / 8);
  B.META = n => n <= 10 ? 3 + 6 * (n - 1) / 9 : n <= 20 ? 9 + 7 * (n - 11) / 9 : 27 * B.tamano(n)[0] / 16;
  const cuenta = p => { const V = B.vec(p.w, p.h); p.n = p.m.map((x, k) => { if (x) return 0; let n = 0; for (const c of V[k]) if (p.m[c]) n++; return n; }); return p; };
  // un tablero al azar con muchas minas casi siempre obliga a adivinar. Cuando el resolutor se atasca, se mueven unas minas de esa frontera a otra parte (o al revés) y se vuelve a empezar, hasta que todo se deduce
  B.genera1 = (w, h, t, r) => { const N = w * h, V = B.vec(w, h), i = (2 + Math.floor(r() * (h - 4))) * w + 2 + Math.floor(r() * (w - 4)), libre = new Set([i, ...V[i]]), m = Array(N).fill(false); L.baraja(rango(N).filter(k => !libre.has(k)), r).slice(0, t).forEach(k => m[k] = true); const p = cuenta({ w, h, t, i, m });
    for (let v = 0; v < 400; v++) { const s = B.resuelve(p); if (!s.atasco) return Object.assign(p, { puntos: s.puntos, u: s.u, v }); const e = s.e, borde = [], dentro = []; for (let k = 0; k < N; k++) if (!e[k]) (V[k].some(c => e[c] === 1) ? borde : dentro).push(k);
      const num = L.baraja(rango(N).filter(k => e[k] === 1 && p.n[k] && V[k].some(c => !e[c])), r)[0], u = num === undefined ? dentro.slice(0, 3) : V[num].filter(c => !e[c]), con = u.filter(c => m[c]), sin = u.filter(c => !m[c]), lejos = L.baraja((dentro.length > 3 ? dentro : borde).filter(c => !u.includes(c) && !libre.has(c)), r);
      const vac = lejos.filter(c => !m[c]), lle = lejos.filter(c => m[c]); if (con.length && vac.length >= con.length && (r() < .5 || lle.length < sin.length)) con.forEach((c, q) => { m[c] = false; m[vac[q]] = true; }); else if (sin.length && lle.length >= sin.length && !sin.some(c => libre.has(c))) sin.forEach((c, q) => { m[c] = true; m[lle[q]] = false; }); else { const o = L.baraja(rango(N).filter(c => !libre.has(c) && m[c]), r)[0], d = L.baraja(rango(N).filter(c => !libre.has(c) && !m[c]), r)[0]; m[o] = false; m[d] = true; }
      cuenta(p); } return null; };
  // de varias decenas de tableros, el que más se acerca a los puntos del nivel, sin claros enormes que dejen poco por jugar
  B.genera = (n, semilla) => { const r = L.azar(104729 * n + semilla * 7907), [w, h] = B.tamano(n), t = B.minas(n), meta = B.META(n); let mejor = null, dif = 99;
    for (let v = 0; v < 36 && dif > .8; v++) { const p = B.genera1(w, h, t, r); if (!p) continue; const e = Array(w * h).fill(0); B.abre(p, e, p.i); const d = Math.abs(p.puntos - meta) + Math.max(0, e.filter(x => x).length / w / h - .42) * 60; if (d < dif) { dif = d; mejor = p; } }
    return mejor || B.genera(n, semilla + 1e6); };

  G.Logica = L; if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
