/* Portada de tránsitos de Wexipedia (REGLAS §9, 2026-11-19).
   Renderiza window.TRANSITOS, generado por herramientas/compilar.py a partir de
   cielo/ingresos.json. No calcula el cielo: solo presenta los ingresos ya
   calculados y las fichas. El cielo es calculado y sin autor. */
(function () {
  "use strict";
  const D = window.TRANSITOS;
  if (!D) return;
  const SIG = D.signos;
  // Símbolo como texto (U+FE0E) sobre fondo negro (.sg en index.html): sin él, Windows lo pinta como emoji lila.
  const GLIFO = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"].map(g => `<span class="sg">${g}︎</span>`);
  const ELEM = ["fuego", "tierra", "aire", "agua"];
  const MOD = ["cardinal", "fijo", "mutable"];
  const REGENTE = ["Marte", "Venus", "Mercurio", "Luna", "Sol", "Mercurio", "Venus", "Marte · Plutón", "Júpiter", "Saturno", "Saturno · Urano", "Júpiter · Neptuno"];
  const flag = i => `<span class="t-flag"><i class="el-${ELEM[i % 4]}"></i><i class="mod-${MOD[i % 3]}"></i></span>`;
  const casa = i => `Casa ${i + 1} · ${REGENTE[i]}`;
  const PL = {
    jupiter: { n: "Júpiter", g: "♃", per: "11,9 años; alrededor de 1 por signo" },   // en el mapa desde el 2026-12-01
    saturno: { n: "Saturno", g: "♄", per: "29,5 años; unos 2,5 por signo" },
    urano: { n: "Urano", g: "♅", per: "84 años; unos 7 por signo" },
    neptuno: { n: "Neptuno", g: "♆", per: "165 años; unos 14 por signo" },
    pluton: { n: "Plutón", g: "♇", per: "248 años; entre 12 y 30 por signo" }
  };
  const HOY = new Date();
  const HOYA = HOY.getFullYear() + (HOY.getMonth() + 0.5) / 12;
  const DESDE = D.desde || 1700;
  const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const t = e => e[0] + (e[1] - 1) / 12 + (e[2] - 1) / 365.25;
  const fmt = e => `${e[2]}-${e[1]}-${e[0]}`;
  const anyos = v => `${Math.floor(v.ini)}–${v.fin ? Math.floor(v.fin) : "…"}`;

  // Ingresos de un planeta: los lentos están en D.ingresos; Júpiter, en D.extra.eventos (mismo formato).
  const ING = pk => (D.ingresos[PL[pk].n] || (D.extra && D.extra.eventos && D.extra.eventos[PL[pk].n]) || []);
  /* Un tramo de signo va de un ingreso al siguiente. Si el planeta vuelve al
     mismo signo en menos de 3 años (retrogradación), es la misma ventana: de la
     primera entrada a la salida definitiva. Misma regla que el prototipo. */
  function ventanas(pk) {
    const ev = ING(pk).map(e => ({ t: t(e), f: fmt(e), a: SIG.indexOf(e[4]) }));
    const tr = [];
    ev.forEach((e, i) => {
      const n = ev[i + 1];
      tr.push({ s: e.a, ini: e.t, fi: e.f, fin: n ? n.t : null, ff: n ? n.f : null });
    });
    const V = [];
    tr.forEach(x => {
      let v = null;
      for (let i = V.length - 1; i >= 0; i--) if (V[i].s === x.s) { v = V[i]; break; }
      if (v && v.fin !== null && x.ini - v.fin < 3) {
        v.idas.push(`sale ${v.ff} · vuelve ${x.fi}`);
        v.fin = x.fin; v.ff = x.ff;
      } else {
        V.push({ s: x.s, ini: x.ini, fi: x.fi, fin: x.fin, ff: x.ff, idas: [] });
      }
    });
    return V
      .filter(v => (v.fin === null ? 9999 : v.fin) >= DESDE && v.ini <= HOYA)
      .sort((a, b) => a.ini - b.ini);
  }
  const CACHE = {};
  const V = pk => CACHE[pk] || (CACHE[pk] = ventanas(pk));
  const actual = pk => V(pk).find(v => v.ini <= HOYA && (v.fin === null || v.fin > HOYA));

  function nav(pk) {
    return `<nav class="t-nav"><a href="#/transitos" class="${pk ? "" : "on"}">Mapa de color</a>` +
      `<a href="#/transitos/ano/${HOY.getFullYear()}" class="${pk === "ano" ? "on" : ""}">Un año</a>` +
      `<a href="#/eje" class="t-eje">Eje cronológico →</a></nav>`;
  }

  /* Mapa de color (2026-12-01): una columna por planeta (Saturno a Plutón) y el
     tiempo en vertical, como el eje: desde el 2026-12-01, la actualidad arriba. Cada bloque es un signo,
     con su color y lo que dura el tránsito. Duración = de la primera entrada en
     el signo a la salida definitiva (las vueltas atrás por retrogradación de
     menos de 3 años cuentan dentro de la misma ventana, como en ventanas()). */
  const MAPA_A = 1600, MAPA_B = 2100, PX = 14;
  const dec1 = x => x.toFixed(1).replace(".", ",");
  /* Signos que se pueden desmarcar, como los carriles del eje (2026-12-01). Se
     recuerdan en este navegador; si el almacenamiento falla, todos encendidos. */
  let OCULTOS;
  try { OCULTOS = new Set(JSON.parse(localStorage.getItem("crono.signosOcultos") || "[]")); } catch (e) { OCULTOS = new Set(); }
  /* Paleta de colores a elegir (2026-12-01); los valores viven en index.html (:root[data-paleta]). */
  const PALETAS = {
    gamas: { n: "Gamas por elemento", nota: "Una gama por elemento: fuego Aries morado, Leo rojo, Sagitario rojo pastel; tierra Tauro verde azulado, Virgo verde, Capricornio verde pastel; aire Géminis naranja, Libra amarillo, Acuario amarillo pastel; agua Cáncer azul morado, Escorpio azul, Piscis azul pastel." },
    elementos: { n: "Elementos (la anterior)", nota: "Color por elemento (rojo fuego, verde tierra, amarillo aire, azul agua); el tono, por modalidad: cardinal claro, fijo oscuro, mutable medio." },
    doce: { n: "Doce colores", nota: "Un color distinto para cada signo, sin agrupar por elemento." }
  };
  let PALETA = "gamas";
  try { const p = localStorage.getItem("crono.paleta"); if (p && PALETAS[p]) PALETA = p; } catch (e) { /* sin almacenamiento */ }
  const aplicarPaleta = () => { document.documentElement.dataset.paleta = PALETA; };
  aplicarPaleta();
  const guardarOcultos =() => { try { localStorage.setItem("crono.signosOcultos", JSON.stringify([...OCULTOS])); } catch (e) { /* sin almacenamiento */ } };
  function ventanasTodas(pk) {
    const ing = ING(pk);
    if (!ing.length) return [];
    const P = [{ s: SIG.indexOf(ing[0][3]), ini: null, fi: null }];
    ing.forEach(e => {
      const tt = t(e), u = P[P.length - 1];
      u.fin = tt; u.ff = fmt(e);
      P.push({ s: SIG.indexOf(e[4]), ini: tt, fi: fmt(e) });
    });
    P[P.length - 1].fin = null;
    const W = [];
    P.forEach(p => {
      let w = null;
      for (let i = W.length - 1; i >= Math.max(0, W.length - 3); i--) if (W[i].s === p.s) { w = W[i]; break; }
      if (w && w.fin !== null && p.ini !== null && p.ini - w.fin < 3) {
        w.idas.push(`sale ${w.ff} · vuelve ${p.fi}`);
        w.pz.push(p); w.fin = p.fin; w.ff = p.ff;
      } else {
        W.push({ s: p.s, ini: p.ini, fi: p.fi, fin: p.fin, ff: p.ff, pz: [p], idas: [] });
      }
    });
    return W;
  }

  function mapa() {
    const Y = x => (MAPA_B - x) * PX, H = Y(MAPA_A);
    const h = cabecera(null, "Mapa de color: Júpiter, Saturno, Urano, Neptuno y Plutón por los signos",
      `Una columna por planeta y el tiempo en vertical, como en el eje: ${MAPA_B} arriba y ${MAPA_A} abajo. ` +
      `Cada bloque es un signo con lo que dura el tránsito. La línea roja marca hoy. Pulsa un bloque para ver los hechos de Wexipedia de esa ventana. ` +
      `<a href="#" id="m-hoy">Ir a hoy</a>`) +
      `<form class="a-barra" id="m-ano"><label>Ver un año día a día (cruces y eclipses): <input type="number" min="${ANO_A}" max="${ANO_B}" value="${HOY.getFullYear()}"></label>` +
      `<button type="submit" class="chip">Abrir</button><span class="t-nota">También pulsando en la regla de años.</span></form>`;
    let ley = `<div class="m-ley" role="group" aria-label="Signos">` + SIG.map((x, i) =>
      `<button type="button" class="chip" data-s="${i}" style="--c:var(--s${i})" aria-pressed="${!OCULTOS.has(i)}"><i></i>${GLIFO[i]} ${esc(x)}</button>`).join("") +
      `<button type="button" class="chip m-todos" data-todos="1">Todos</button></div>` +
      `<div class="m-pal" role="group" aria-label="Colores"><span>Colores:</span>` +
      Object.keys(PALETAS).map(k => `<button type="button" class="chip" data-pal="${k}" aria-pressed="${k === PALETA}">${PALETAS[k].n}</button>`).join("") + `</div>` +
      `<p class="t-nota">Pulsa un signo para desmarcarlo o volver a marcarlo. <span id="m-nota">${PALETAS[PALETA].nota}</span></p>`;
    let cab = `<div class="m-cab" id="m-cab"><div></div>`;
    let cols = "";
    for (const k in PL) {
      const W = ventanasTodas(k);
      const hoy = W.find(w => (w.ini === null || w.ini <= HOYA) && (w.fin === null || w.fin > HOYA));
      cab += `<div class="m-pl"><b>${PL[k].g} ${PL[k].n}</b><span>${PL[k].per}</span>` +
        (hoy ? `<span>Ahora: ${GLIFO[hoy.s]} ${esc(SIG[hoy.s])}${hoy.ini !== null ? ` desde ${Math.floor(hoy.ini)}` : ""}</span>` : "") + `</div>`;
      let c = `<div class="m-col">`;
      W.forEach(w => {
        const ini = w.ini === null ? -Infinity : w.ini, fin = w.fin === null ? Infinity : w.fin;
        if (fin <= MAPA_A || ini >= MAPA_B) return;
        const dur = w.ini !== null && w.fin !== null ? `${dec1(w.fin - w.ini)} años` : (w.ini === null ? "empieza antes de los datos" : "sigue después de los datos");
        const tit = `${PL[k].n} en ${SIG[w.s]} · ${dur}` + (w.fi ? ` · entra ${w.fi}` : "") + (w.ff ? ` · sale ${w.ff}` : "") +
          (w.idas.length ? ` · retrogradación: ${w.idas.join("; ")}` : "");
        const largo = w.pz.reduce((m, p) => ((p.fin ?? Infinity) - (p.ini ?? -Infinity)) > ((m.fin ?? Infinity) - (m.ini ?? -Infinity)) ? p : m, w.pz[0]);
        w.pz.forEach(p => {
          const y0 = Y(Math.min(p.fin === null ? MAPA_B : p.fin, MAPA_B)), y1 = Y(Math.max(p.ini === null ? MAPA_A : p.ini, MAPA_A));
          if (y1 - y0 < 0.5) return;
          const alto = y1 - y0;
          let txt = "";
          if (p === largo && alto >= 15) {
            txt = `<span class="m-t"><b>${GLIFO[w.s]} ${esc(SIG[w.s])}</b> · ${w.ini !== null && w.fin !== null ? `${dec1(w.fin - w.ini)} años` : "…"}</span>`;
            if (alto >= 32 && w.ini !== null) txt += `<span class="m-t2">${Math.floor(w.ini)}–${w.fin !== null ? Math.floor(w.fin) : "…"}</span>`;
          } else if (p === largo && alto >= 9) txt = `<span class="m-t">${GLIFO[w.s]}${w.ini !== null && w.fin !== null ? ` ${dec1(w.fin - w.ini)}` : ""}</span>`;
          c += `<a class="m-b${w === hoy ? " m-ahora" : ""}${OCULTOS.has(w.s) ? " m-off" : ""}" data-s="${w.s}" href="#/transitos/${k}/${slug(SIG[w.s])}" style="top:${y0.toFixed(1)}px;height:${alto.toFixed(1)}px;background:var(--s${w.s})"` +
            ` title="${esc(tit)}" aria-label="${esc(tit)}">${txt}</a>`;
        });
      });
      cols += c + `</div>`;
    }
    cab += `</div>`;
    let eje = `<div class="m-eje">`;
    for (let a = MAPA_A; a <= MAPA_B; a += 10) {
      const s = a % 100 === 0, m = a % 50 === 0;
      eje += `<span class="m-tk${s ? " m-s" : m ? " m-m" : ""}" style="top:${Y(a)}px">${a}</span>`;
    }
    eje += `</div>`;
    let guias = "";
    for (let a = MAPA_A; a <= MAPA_B; a += 50) guias += `<i class="m-g${a % 100 === 0 ? " m-gs" : ""}" style="top:${Y(a)}px"></i>`;
    const plot = `<div class="m-plot" style="height:${H}px">${guias}${eje}${cols}<i class="m-hoy" id="m-hoyl" style="top:${Y(HOYA)}px" title="Hoy"></i></div>`;
    const nota = `<p class="t-nota">Ingresos calculados con el motor de la capa Cielo (VSOP87D; Plutón con la tabla de JPL Horizons hasta 1890, que empieza en 1606), en UT y al día. ` +
      `La duración va de la primera entrada en el signo a la salida definitiva: las vueltas atrás por retrogradación de menos de 3 años quedan dentro y se ven como franjas finas del otro color. ` +
      `El cielo es calculado y sin autor; no se usa ninguna carta natal.</p>`;
    return h + ley + `<div class="m-wrap">${cab}${plot}</div>` + nota + `</main>`;
  }

  /* Vista de un año (2026-12-01): cruces exactos y eclipses calculados en el
     navegador, al lado de los hechos de Wexipedia con día conocido. Sin autor.
     Marte solo entra aquí, como cruce suelto: no tiene columna en el mapa. */
  const ANO_A = 1600, ANO_B = 2099;   // Plutón no se calcula después de 2099
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const CUERPOS_ANO = ["Marte", "Júpiter", "Saturno", "Urano", "Neptuno", "Plutón"];
  const SIMB = { Marte: "♂", "Júpiter": "♃", Saturno: "♄", Urano: "♅", Neptuno: "♆", "Plutón": "♇" };
  const ASP = [[0, "☌", "conjunción"], [90, "□", "cuadratura"], [-90, "□", "cuadratura"], [180, "☍", "oposición"]];
  const FILTROS = { marte: "♂︎ Marte", lentos: "Planetas lentos", eclipses: "Eclipses" };
  let APAGADOS;
  try { APAGADOS = new Set(JSON.parse(localStorage.getItem("crono.anoOcultos") || "[]")); } catch (e) { APAGADOS = new Set(); }

  const dif = (a, b) => ((((a - b + 180) % 360) + 360) % 360) - 180;
  /* Instante en que f pasa por cero entre a y b (f cambia de signo). */
  function raiz(f, a, b) {
    let fa = f(a);
    for (let i = 0; i < 22; i++) {
      const c = (a + b) / 2, fc = f(c);
      if ((fc >= 0) === (fa >= 0)) { a = c; fa = fc; } else b = c;
    }
    return (a + b) / 2;
  }

  /* Eclipse en una luna nueva o llena: la separación mínima frente a los radios
     aparentes (sombra de la Tierra ampliada un 2 %, regla de Danjon). */
  function eclipse(M, jd, llena) {
    const R = Math.PI / 180;
    const [, lat, dist] = M.lunaUt(jd);
    const par = Math.asin(6378.14 / dist) / R;                       // paralaje de la Luna
    const sl = Math.asin(0.272481 * Math.sin(par * R)) / R;          // radio aparente de la Luna
    const ps = 8.794 / 3600, ss = 959.63 / 3600;                     // Sol a 1 UA
    const d = Math.abs(lat) * 0.9955;                                // inclinación relativa de la órbita
    if (!llena) {
      if (d >= par - ps + sl + ss) return null;
      return { n: "Eclipse solar", det: d < par - ps ? "central (total, anular o mixto)" : "parcial" };
    }
    const u = 1.02 * (0.99834 * par - ss + ps), pen = 1.02 * (0.99834 * par + ss + ps);
    if (d < u - sl) return { n: "Eclipse lunar", det: "total" };
    if (d < u + sl) return { n: "Eclipse lunar", det: "parcial" };
    return d < pen + sl ? { n: "Eclipse lunar", det: "penumbral" } : null;
  }

  const CIELO_ANO = {};
  function cieloDelAno(y) {
    if (CIELO_ANO[y]) return CIELO_ANO[y];
    const M = window.MOTOR;
    const jd0 = M.jdDesdeFecha(y, 1, 1), jd1 = M.jdDesdeFecha(y + 1, 1, 1), n = Math.round(jd1 - jd0);
    const lon = (c, jd) => { const f = M.fechaDesdeJd(jd); return M.longitudCuerpo(c, jd, f[0], f[1]); };
    const dias = {};
    CUERPOS_ANO.forEach(c => { dias[c] = Array.from({ length: n + 1 }, (_, i) => lon(c, jd0 + i)); });
    const ev = [];
    CUERPOS_ANO.forEach((a, i) => CUERPOS_ANO.slice(i + 1).forEach(b => {
      ASP.forEach(([ang, g, nom]) => {
        for (let k = 0; k < n; k++) {
          if (dias[a][k] == null || dias[b][k] == null || dias[a][k + 1] == null || dias[b][k + 1] == null) continue;
          const v0 = dif(dias[a][k] - dias[b][k], ang), v1 = dif(dias[a][k + 1] - dias[b][k + 1], ang);
          if ((v0 >= 0) === (v1 >= 0) || Math.abs(v1 - v0) > 90) continue;
          const jd = raiz(x => dif(lon(a, x) - lon(b, x), ang), jd0 + k, jd0 + k + 1);
          ev.push({ jd, tipo: a === "Marte" ? "marte" : "lentos", g: `${SIMB[a]}︎ ${g} ${SIMB[b]}︎`,
            txt: `${a} ${nom} ${b}`, det: `${a} ${M.signo(lon(a, jd))} · ${b} ${M.signo(lon(b, jd))}` });
        }
      });
    }));
    const elong = jd => dif(M.lunaUt(jd)[0], lon("Sol", jd));
    let v0 = [elong(jd0), dif(elong(jd0), 180)];
    for (let k = 0; k < n; k++) {
      const e = elong(jd0 + k + 1), v1 = [e, dif(e, 180)];
      [0, 1].forEach(i => {
        if (v0[i] < 0 && v1[i] >= 0 && v1[i] - v0[i] < 90) {
          const jd = raiz(x => i ? dif(elong(x), 180) : elong(x), jd0 + k, jd0 + k + 1);
          const ec = eclipse(M, jd, i === 1);
          if (ec) ev.push({ jd, tipo: "eclipses", g: i ? "☾" : "☉", txt: `${ec.n} ${ec.det}`,
            det: i ? `Luna ${M.signo(M.lunaUt(jd)[0])}` : `Sol ${M.signo(lon("Sol", jd))}` });
        }
      });
      v0 = v1;
    }
    ev.forEach(x => {
      const f = M.fechaDesdeJd(x.jd), h = Math.round((f[2] % 1) * 24 * 60);
      x.m = f[1]; x.d = Math.floor(f[2]);
      x.hora = `${String(Math.floor(h / 60) % 24).padStart(2, "0")}:${String(h % 60).padStart(2, "0")}`;
    });
    return (CIELO_ANO[y] = ev);
  }

  /* Hechos con día exacto: los mismos que usa «Cielo ese día» (datos.js). */
  function hechosDelAno(y) {
    const C = window.CRONO && window.CRONO.cielo;
    const titulo = {};
    D.fichas.forEach(f => { titulo[f[0]] = f; });
    return Object.entries((C && C.dias) || {}).map(([id, v]) => {
      const p = String(v.fecha).split("-").map(Number);
      return p[0] === y && titulo[id] ? { id, m: p[1], d: p[2], t: titulo[id][1] } : null;
    }).filter(Boolean);
  }

  function irAno(y, extra) { location.hash = `#/transitos/ano/${Math.max(ANO_A, Math.min(ANO_B, y))}${extra || ""}`; }

  function ano(y, q) {
    const de = q.get("de"), marca = (q.get("dia") || "").split("-").map(Number);
    let h = cabecera("ano", `El cielo de ${y}, día a día`, "");
    h += `<div class="a-barra"><button type="button" class="chip" data-ano="${y - 1}"${y <= ANO_A ? " disabled" : ""} aria-label="Año anterior">‹ ${y - 1}</button>` +
      `<form id="a-form"><label>Año <input id="a-num" type="number" min="${ANO_A}" max="${ANO_B}" value="${y}"></label></form>` +
      `<button type="button" class="chip" data-ano="${y + 1}"${y >= ANO_B ? " disabled" : ""} aria-label="Año siguiente">${y + 1} ›</button>` +
      (de ? `<a class="a-volver" href="#${esc(de)}">← Volver a la ficha</a>` : "") +
      `<span class="a-filtros" role="group" aria-label="Qué se enseña">` + Object.keys(FILTROS).map(k =>
        `<button type="button" class="chip" data-f="${k}" aria-pressed="${!APAGADOS.has(k)}">${FILTROS[k]}</button>`).join("") + `</span></div>`;
    if (!window.MOTOR || !window.MOTOR.lunaUt) return h + `<p class="t-vacio">El motor del cielo no está cargado.</p></main>`;
    const cielo = cieloDelAno(y).filter(x => !APAGADOS.has(x.tipo)), hechos = hechosDelAno(y);
    h += `<div class="a-tabla"><div class="a-fila a-th"><span>Día</span><span>Cielo calculado · hora UT</span><span>Wexipedia · hechos con día</span></div>`;
    let vacios = [];
    const volcar = () => {
      if (!vacios.length) return;
      const n = vacios.length > 1 ? `${vacios[vacios.length - 1]} a ${vacios[0]}` : vacios[0];
      h += `<div class="a-hueco">${n[0].toUpperCase() + n.slice(1)}: nada que enseñar</div>`;
      vacios = [];
    };
    for (let m = 12; m >= 1; m--) {   // diciembre arriba, como el eje
      const c = cielo.filter(x => x.m === m), w = hechos.filter(x => x.m === m);
      if (!c.length && !w.length) { vacios.push(MESES[m - 1]); continue; }
      volcar();
      h += `<h3 class="a-mes">${MESES[m - 1]}</h3>`;
      [...new Set([...c, ...w].map(x => x.d))].sort((a, b) => b - a).forEach(d => {
        const marcado = marca[0] === y && marca[1] === m && marca[2] === d;
        h += `<div class="a-fila${marcado ? " a-marca" : ""}"><span class="a-d">${d}</span><div>` +
          c.filter(x => x.d === d).sort((a, b) => b.jd - a.jd).map(x =>
            `<div class="a-ev a-${x.tipo}"><span class="a-g">${x.g}</span><span><b>${esc(x.txt)}</b> <small>${x.hora} · ${esc(x.det)}</small></span></div>`).join("") +
          `</div><div>` + w.filter(x => x.d === d).map(x =>
            `<a class="a-h" style="--c:${window.colorDeFicha ? window.colorDeFicha(x.id) : "var(--linea)"}" href="#${esc(x.id)}">${esc(x.t)}</a>`).join("") + `</div></div>`;
      });
    }
    volcar();
    h += `</div><p class="t-nota">Cruces: solo el instante exacto de conjunción, cuadratura y oposición entre Marte, Júpiter, Saturno, Urano, Neptuno y Plutón. ` +
      `Eclipses: calculados con la latitud y la distancia de la Luna; la visibilidad desde un lugar no se calcula. ` +
      `Hechos: solo los que tienen día conocido en la ficha. Que caigan cerca no indica relación. El cielo es calculado y sin autor; no se usa ninguna carta natal.</p>`;
    return h + `</main>`;
  }

  function cabecera(pk, titulo, sub) {
    return `<header class="t-cab"><div class="t-marca"><h1>Wexipedia · Tránsitos</h1><span>${titulo || "El cielo calculado, sin autor"}</span></div>${nav(pk)}</header>` +
      `<main class="t-main">${sub ? `<p class="t-sub">${sub}</p>` : ""}`;
  }

  function leyenda() {
    return `<div class="t-leyenda">` + SIG.map((x, i) =>
      `<span>${flag(i)}<b>${GLIFO[i]} ${esc(x)}</b> · ${casa(i)}</span>`).join("") + `</div>` +
      `<p class="t-nota">Bandera: arriba el elemento (fuego, tierra, aire, agua); abajo la modalidad (cardinal, fijo, mutable).</p>`;
  }

  function portada() {
    const h = cabecera(null, "Los planetas lentos por los 12 signos",
      `Cada casilla dice cuántas veces ha recorrido el planeta ese signo desde ${DESDE} y los años de la última vuelta. ` +
      `El recuadro marca el signo de hoy. Pulsa un signo para ver todas sus vueltas con los hechos de Wexipedia.`);
    let s = `<div class="t-scroll"><table class="t-tabla t-portada"><thead><tr><th></th>` +
      SIG.map((x, i) => `<th style="border-top-color:var(--el-${ELEM[i % 4]})" title="${casa(i)}">${flag(i)}<span class="t-gl" style="color:var(--el-${ELEM[i % 4]})">${GLIFO[i]}</span>${esc(x)}</th>`).join("") +
      `</tr></thead><tbody>`;
    for (const k in PL) {
      const vv = V(k), hoy = actual(k);
      s += `<tr><th class="t-planeta"><a href="#/transitos/${k}">${PL[k].g} ${PL[k].n}</a><br><span>${PL[k].per}</span></th>`;
      SIG.forEach((x, i) => {
        const w = vv.filter(v => v.s === i);
        s += w.length
          ? `<td class="${hoy && hoy.s === i ? "t-ahora" : ""}"><a href="#/transitos/${k}/${slug(x)}"><b>${w.length}</b><br><span>${anyos(w[w.length - 1])}</span></a></td>`
          : `<td class="t-vac">—</td>`;
      });
      s += `</tr>`;
    }
    s += `</tbody></table></div>`;
    s += leyenda();
    s += `<p class="t-nota">Rango: de ${DESDE} a hoy, más las ventanas que siguen abiertas. Solo Saturno, Urano, Neptuno y Plutón; Júpiter no entra. ` +
      `Plutón se calcula con la tabla diaria de JPL Horizons (baricentro del sistema, ID 9) de 1599 a 1890 y con el motor desde 1885; ` +
      `en el solape 1885–1890 la diferencia máxima es 0,0212°. El cielo es calculado y no tiene autor: no hay carta natal.</p>`;
    s += `<p class="t-nota"><a href="#/eje">Ver la cronología completa en el eje →</a></p>`;
    return h + s + `</main>`;
  }

  /* Carriles: una fila por signo y el año en horizontal. Cada vuelta se ve como
     una escalera, que es lo que de verdad dibuja el planeta al recorrer el
     zodíaco. Sustituye a la banda de barras y a la tabla de 12 columnas. */
  function carriles(pk, vv, hoy) {
    const ini = DESDE;
    const fin = Math.max(HOYA, ...vv.map(v => v.fin || HOYA));
    const ancho = Math.max(1, fin - ini);
    const pct = x => Math.max(0, Math.min(100, (x - ini) / ancho * 100));
    let eje = "";
    for (let a = Math.ceil(ini / 50) * 50; a < fin; a += 50) {
      eje += `<span style="left:${pct(a).toFixed(2)}%">${a}</span>`;
    }
    eje += `<span style="left:100%;transform:translateX(-100%)">${Math.floor(fin)}</span>`;
    let cab = `<div class="t-lanes-cab"><div class="t-cab-hueco"></div>`;
    let px = `<div class="t-plot"><div class="t-axis">${eje}</div>`;
    SIG.forEach((x, i) => {
      const ws = vv.filter(v => v.s === i);
      const barras = ws.map(v => {
        const a = pct(Math.max(v.ini, ini));
        const b = pct(v.fin || HOYA);
        const tit = `${SIG[i]} · ${anyos(v)} — entra ${v.fi}` + (v.ff ? `, sale ${v.ff}` : ", en curso");
        return `<a class="t-seg${v === hoy ? " t-seg-ahora" : ""}" href="#/transitos/${pk}/${slug(x)}"` +
          ` style="left:${a.toFixed(3)}%;width:${Math.max(0.7, b - a).toFixed(3)}%;` +
          `background:linear-gradient(to bottom,var(--el-${ELEM[i % 4]}) 0 50%,var(--mod-${MOD[i % 3]}) 50% 100%)"` +
          ` title="${esc(tit)}" aria-label="${esc(tit)}"></a>`;
      }).join("");
      cab += `<div class="t-lane-cab" title="${casa(i)}">${flag(i)}<b>${GLIFO[i]} ${esc(x)}</b><span>${i + 1}</span></div>`;
      px += `<div class="t-track">${barras || `<i class="t-seg-vac"></i>`}</div>`;
    });
    px += `<i class="t-hoy" style="left:${pct(HOYA).toFixed(2)}%" title="Hoy"></i></div>`;
    cab += `</div>`;
    const mini = `<div class="t-mini">` + SIG.map((x, i) => {
      const ws = vv.filter(v => v.s === i);
      return `<div class="t-mini-row"><span class="t-mini-sign">${flag(i)}<b>${GLIFO[i]} ${esc(x)}</b></span>` +
        `<span class="t-mini-chips">` + (ws.length
          ? ws.map(v => `<a class="t-chip${v === hoy ? " t-chip-ahora" : ""}" href="#/transitos/${pk}/${slug(x)}"` +
            ` style="border-color:var(--el-${ELEM[i % 4]})" title="${esc(SIG[i] + " · " + v.fi + (v.ff ? " a " + v.ff : ", en curso"))}">${anyos(v)}</a>`).join("")
          : `<span class="t-nota">sin vueltas desde ${DESDE}</span>`) + `</span></div>`;
    }).join("") + `</div>`;
    return `<div class="t-scroll t-lanes-wrap"><div class="t-lanes">${cab}${px}</div></div>` + mini;
  }

  function planeta(pk) {
    const vv = V(pk), hoy = actual(pk);
    let h = cabecera(pk, `${PL[pk].g} ${PL[pk].n} por los 12 signos`,
      `Vuelta completa: ${PL[pk].per}. Cada fila es un signo y cada barra una vuelta: al bajar por la escalera se ve todo el ciclo. La línea de puntos marca hoy.`);
    if (hoy) {
      h += `<p class="t-ahora-chip">Ahora: <b>${PL[pk].g} ${PL[pk].n} en ${GLIFO[hoy.s]} ${esc(SIG[hoy.s])}</b> · ${anyos(hoy)} · ` +
        `<a href="#/transitos/${pk}/${slug(SIG[hoy.s])}">ver sus hechos →</a></p>`;
    }
    h += carriles(pk, vv, hoy);
    const filas = [];
    let f = null, ult = -1;
    vv.forEach(v => {
      if (!f || v.s < ult) { f = new Array(12).fill(null); filas.push(f); }
      f[v.s] = v; ult = v.s;
    });
    h += `<details class="t-detalle"><summary>Ver las ${filas.length} vueltas con sus años</summary>` +
      `<div class="t-scroll"><table class="t-tabla"><thead><tr><th>Vuelta</th>` +
      SIG.map((x, i) => `<th style="border-top-color:var(--el-${ELEM[i % 4]})" title="${casa(i)}"><a href="#/transitos/${pk}/${slug(x)}">${flag(i)}<span class="t-gl" style="color:var(--el-${ELEM[i % 4]})">${GLIFO[i]}</span>${esc(x)}</a></th>`).join("") +
      `</tr></thead><tbody>`;
    filas.forEach((r, n) => {
      h += `<tr><th>${n + 1}</th>` + r.map((v, i) => v
        ? `<td class="${v === hoy ? "t-ahora" : ""}"><a href="#/transitos/${pk}/${slug(SIG[i])}">${anyos(v)}</a></td>`
        : `<td class="t-vac">—</td>`).join("") + `</tr>`;
    });
    h += `</tbody></table></div></details>`;
    h += leyenda();
    return h + `</main>`;
  }

  function signo(pk, sg, q) {
    const i = SIG.findIndex(x => slug(x) === sg);
    if (i < 0) return planeta(pk);
    const per = q.get("personas") === "1";
    const vv = V(pk).filter(v => v.s === i);
    let h = cabecera(pk, `${PL[pk].g} ${PL[pk].n} en ${GLIFO[i]} ${SIG[i]}`,
      `${flag(i)} ${vv.length} vueltas desde ${DESDE}, una al lado de otra y alineadas por el año dentro de la ventana. Cada hecho abre su ficha en el eje. ${casa(i)}.`);
    h += `<div class="t-filtros"><label><input type="checkbox" id="t-per" ${per ? "checked" : ""}> Incluir personas nacidas en la ventana</label>` +
      `<span>${SIG.map((x, j) => `<a href="#/transitos/${pk}/${slug(x)}${per ? "?personas=1" : ""}" style="color:var(--el-${ELEM[j % 4]});${j === i ? "font-weight:700" : ""}">${GLIFO[j]}</a>`).join(" ")}</span></div>`;
    if (!vv.length) {
      h += `<p class="t-vacio">Ninguna vuelta de ${PL[pk].n} por ${SIG[i]} desde ${DESDE}.</p>`;
    } else {
      h += `<div class="t-cols">`;
      vv.forEach(v => {
        const fin = v.fin || HOYA;
        const dentro = D.fichas
          .filter(f => (f[2] !== "persona" || per) && f[4] >= Math.floor(v.ini) && f[4] <= Math.floor(fin))
          .sort((a, b) => a[4] - b[4] || a[1].localeCompare(b[1]));
        h += `<section class="t-col" style="border-top:3px solid var(--el-${ELEM[i % 4]})"><div class="t-col-cab"><h3>${anyos(v)}</h3>` +
          `<a class="t-eje-mini" href="#/eje?desde=${Math.floor(v.ini)}&hasta=${Math.floor(fin)}">ver en el eje →</a></div>` +
          `<div class="t-fechas">entra ${v.fi}${v.ff ? ` · sale ${v.ff}` : " · en curso"}</div>`;
        if (v.idas.length) h += `<div class="t-idas">Retrogradación: ${v.idas.map(esc).join(" · ")}</div>`;
        if (!dentro.length) h += `<p class="t-nota">Ningún hecho de Wexipedia en esta ventana.</p>`;
        let ya = null;
        dentro.forEach(f => {
          const a = f[4];
          if (a !== ya) { h += `<div class="t-ano">${a} · año ${a - Math.floor(v.ini) + 1}</div>`; ya = a; }
          const cls = f[2] === "persona" ? "t-persona" : `t-${f[3]}`;
          h += `<a class="t-f ${cls}${f[7] ? "" : " t-borr"}" href="#${esc(f[0])}" title="${f[7] ? "aprobada" : "borrador"}">${esc(f[1])}` +
            `${f[6] ? ` <small>aprox.</small>` : ""}${f[7] ? "" : ` <small>borrador</small>`}</a>`;
        });
        h += `</section>`;
      });
      h += `</div>`;
    }
    h += `<p class="t-nota">Solo se cuenta la fecha de inicio de cada hecho. Ingresos calculados con el motor de la capa Cielo (VSOP87D; Plutón con JPL Horizons hasta 1890), en UT y al día. ` +
      `El cielo es calculado y sin autor; no se usa ninguna carta natal.</p>`;
    return h + `</main>`;
  }

  function render(hash) {
    const raw = (hash || location.hash || "#/transitos").replace(/^#/, "");
    const [p, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    const r = p.split("/").filter(Boolean);
    const cont = document.getElementById("transitos");
    if (!cont) return;
    if (r[0] === "transitos" && r[1] === "ano") {
      const y = Math.max(ANO_A, Math.min(ANO_B, parseInt(r[2], 10) || HOY.getFullYear()));
      cont.innerHTML = ano(y, q);
      cont.scrollTo(0, 0);
      const m = cont.querySelector(".a-marca");
      if (m) cont.scrollTo({ top: m.getBoundingClientRect().top - cont.getBoundingClientRect().top - 220 });
      const extra = qs ? `?${qs}` : "";
      cont.querySelectorAll("[data-ano]").forEach(b => b.onclick = () => irAno(+b.dataset.ano, q.get("de") ? `?de=${encodeURIComponent(q.get("de"))}` : ""));
      const form = document.getElementById("a-form");
      if (form) form.onsubmit = e => { e.preventDefault(); irAno(parseInt(document.getElementById("a-num").value, 10) || y, ""); };
      cont.querySelectorAll(".a-filtros .chip").forEach(b => b.onclick = () => {
        const k = b.dataset.f;
        APAGADOS.has(k) ? APAGADOS.delete(k) : APAGADOS.add(k);
        try { localStorage.setItem("crono.anoOcultos", JSON.stringify([...APAGADOS])); } catch (e) { /* sin almacenamiento */ }
        render(`#/transitos/ano/${y}${extra}`);
      });
      return;
    }
    if (r[0] !== "transitos" || !r[1] || !PL[r[1]] || !r[2]) {
      cont.innerHTML = mapa();
      const eje = cont.querySelector(".m-eje");
      if (eje) eje.onclick = e => irAno(Math.floor(MAPA_B - (e.clientY - eje.getBoundingClientRect().top) / PX));
      const fa = document.getElementById("m-ano");
      if (fa) fa.onsubmit = e => { e.preventDefault(); irAno(parseInt(fa.querySelector("input").value, 10) || HOY.getFullYear()); };
      const cabT = cont.querySelector(".t-cab"), mc = document.getElementById("m-cab");
      if (cabT && mc) {
        const fija = () => { mc.style.top = `${cabT.offsetHeight}px`; };
        fija();
        new ResizeObserver(fija).observe(cabT);
      }
      const ir = document.getElementById("m-hoy");
      if (ir) ir.onclick = e => {
        e.preventDefault();
        const l = document.getElementById("m-hoyl");
        if (l) cont.scrollTo({ top: l.getBoundingClientRect().top - cont.getBoundingClientRect().top + cont.scrollTop - 260 });
      };
      cont.querySelectorAll(".m-ley .chip").forEach(b => b.onclick = () => {
        if (b.dataset.todos) OCULTOS.clear();
        else { const i = +b.dataset.s; OCULTOS.has(i) ? OCULTOS.delete(i) : OCULTOS.add(i); }
        guardarOcultos();
        cont.querySelectorAll(".m-ley .chip[data-s]").forEach(x => x.setAttribute("aria-pressed", String(!OCULTOS.has(+x.dataset.s))));
        cont.querySelectorAll(".m-b").forEach(x => x.classList.toggle("m-off", OCULTOS.has(+x.dataset.s)));
      });
      cont.querySelectorAll(".m-pal .chip").forEach(b => b.onclick = () => {
        PALETA = b.dataset.pal;
        try { localStorage.setItem("crono.paleta", PALETA); } catch (e) { /* sin almacenamiento */ }
        aplicarPaleta();
        cont.querySelectorAll(".m-pal .chip").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.pal === PALETA)));
        const n = document.getElementById("m-nota"); if (n) n.textContent = PALETAS[PALETA].nota;
      });
      cont.scrollTo(0, 0);
      return;
    }
    cont.innerHTML = signo(r[1], r[2], q);
    const per = document.getElementById("t-per");
    if (per) per.onchange = e => {
      location.hash = `#/transitos/${r[1]}/${r[2]}${e.target.checked ? "?personas=1" : ""}`;
    };
    cont.scrollTo(0, 0);
  }

  window.TRANSITOS_APP = { render, ventanas: V, actual };
})();
