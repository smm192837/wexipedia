/* Tercer eje de Wexipedia: controversias de paradigma de ciencia (decisión del 06-12-2026).
   Renderiza window.CRONO.controversias (fichas/controversias.json, validado por compilar.py).
   No calcula nada: presenta bandos, lo que estaba en juego y lo que sigue abierto, con cada
   afirmación en su nivel, y enlaza a las fichas del eje (#/<id>). */
(function () {
  "use strict";
  const D = window.CRONO;
  if (!D || !D.controversias || !D.controversias.length) return;
  const C = D.controversias;
  const F = Object.fromEntries((D.fichas || []).map(f => [f.id, f]));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NIVEL = {
    "hecho comprobado": "n-hecho",
    "tesis de un autor": "n-autor",
    "tesis de SMiguel1": "n-smiguel",
    "hipótesis de Nexus / tema abierto": "n-nexus"
  };
  const pildora = n => `<span class="cv-n ${NIVEL[n] || ""}">${esc(n)}</span>`;
  const enlaces = ids => (ids || []).length
    ? `<div class="cv-fichas">${ids.filter(id => F[id]).map(id => `<a href="#/${esc(id)}" class="cv-f ${F[id].estado === "aprobado" ? "" : "cv-borrador"}" title="${F[id].estado === "aprobado" ? "Abrir la ficha en el eje" : "Ficha en borrador"}">${esc(F[id].titulo)}</a>`).join("")}</div>`
    : "";

  const css = document.createElement("style");
  css.textContent = `
#controversias { position: fixed; inset: 0; z-index: 30; overflow-y: auto; background: var(--bg); color: var(--tinta); font-family: var(--f-ui); font-size: 14px; line-height: 1.45; }
#controversias[hidden] { display: none !important; }
.cv-barra { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; padding: 10px 18px; background: var(--hoja); border-bottom: 1px solid var(--linea); }
.cv-barra a { color: var(--acento); text-decoration: none; padding: 5px 10px; border: 1px solid var(--linea); border-radius: 6px; background: var(--bg); }
.cv-barra a.cv-sel { background: var(--c-ciencia-saber); border-color: var(--c-ciencia-saber); color: #fff; }
.cv-barra .cv-tit { font-weight: 600; margin-right: 8px; }
.cv-cuerpo { max-width: 1180px; margin: 0 auto; padding: 22px 18px 60px; }
.cv-cuerpo h1 { font-family: var(--f-lectura); font-size: 28px; margin: 0 0 4px; }
.cv-anos { color: var(--tenue); font-family: var(--f-num); font-size: 13px; margin-bottom: 12px; }
.cv-que { font-family: var(--f-lectura); font-size: 16px; max-width: 80ch; margin: 6px 0 18px; }
.cv-bandos { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.cv-bando { background: var(--hoja); border: 1px solid var(--linea); border-top: 4px solid var(--c-ciencia-saber); border-radius: 8px; padding: 14px 16px; }
.cv-bando.cv-b1 { border-top-color: var(--c-politica-economia); }
.cv-bando h2 { font-size: 16px; margin: 0 0 6px; }
.cv-bando p { font-family: var(--f-lectura); font-size: 15px; margin: 6px 0 10px; }
.cv-sec { margin-top: 22px; }
.cv-sec h3 { font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: var(--tenue); margin: 0 0 8px; }
.cv-item { background: var(--hoja); border: 1px solid var(--linea); border-radius: 8px; padding: 10px 14px; margin-bottom: 8px; }
.cv-item p { font-family: var(--f-lectura); font-size: 15px; margin: 0 0 6px; }
.cv-n { display: inline-block; font-size: 11px; padding: 1px 7px; border-radius: 10px; border: 1px solid currentColor; margin-bottom: 4px; }
.n-hecho { color: #2f7a3f; } .n-autor { color: #2b68ad; } .n-smiguel { color: #9c7212; } .n-nexus { color: #8a4670; }
.cv-fichas { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
.cv-f { font-size: 12.5px; color: var(--acento); text-decoration: none; border: 1px solid var(--linea); border-radius: 12px; padding: 2px 9px; background: var(--bg); }
.cv-f:hover { border-color: var(--acento); }
.cv-borrador { font-style: italic; color: var(--tenue); }
.cv-lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 14px; }
.cv-tarj { display: block; background: var(--hoja); border: 1px solid var(--linea); border-left: 5px solid var(--c-ciencia-saber); border-radius: 8px; padding: 14px 16px; color: inherit; text-decoration: none; }
.cv-tarj:hover { border-color: var(--acento); }
.cv-tarj h2 { font-size: 17px; margin: 0 0 2px; }
.cv-tarj p { font-family: var(--f-lectura); font-size: 14px; color: var(--tenue); margin: 6px 0 0; }
.cv-vs { color: var(--tenue); font-size: 12.5px; margin-top: 6px; }
@media (max-width: 800px) { .cv-bandos { grid-template-columns: 1fr; } }`;
  document.head.appendChild(css);

  function barra(sel) {
    return `<div class="cv-barra"><a href="#/eje">← Eje cronológico</a><span class="cv-tit">Controversias de ciencia</span>`
      + `<a href="#/controversias" class="${sel ? "" : "cv-sel"}">Todas</a>`
      + C.map(c => `<a href="#/controversias/${esc(c.id)}" class="${sel === c.id ? "cv-sel" : ""}">${esc(c.nombre)}</a>`).join("") + `</div>`;
  }
  function lista() {
    return `<div class="cv-cuerpo"><h1>Controversias de ciencia</h1>
      <div class="cv-que">Tercer eje de Wexipedia. Cada controversia enfrenta a los bandos, dice qué estaba en juego y deja lo que sigue abierto. Cada afirmación lleva su nivel: ${pildora("hecho comprobado")} ${pildora("tesis de un autor")} ${pildora("tesis de SMiguel1")} ${pildora("hipótesis de Nexus / tema abierto")}</div>
      <div class="cv-lista">${C.map(c => `<a class="cv-tarj" href="#/controversias/${esc(c.id)}"><h2>${esc(c.nombre)}</h2>
        <div class="cv-anos">${c.desde}–${c.hasta}</div>
        <div class="cv-vs">${c.bandos.map(b => esc(b.nombre)).join("  ·  ")}</div>
        <p>${esc(c.que_es)}</p></a>`).join("")}</div></div>`;
  }
  function detalle(c) {
    return `<div class="cv-cuerpo"><h1>${esc(c.nombre)}</h1>
      <div class="cv-anos">${c.desde}–${c.hasta}</div>
      <div class="cv-que">${pildora(c.que_es_nivel)}<br>${esc(c.que_es)}</div>
      <div class="cv-bandos">${c.bandos.map((b, i) => `<div class="cv-bando cv-b${i}"><h2>${esc(b.nombre)}</h2>${pildora(b.nivel)}<p>${esc(b.tesis)}</p>${enlaces(b.fichas)}</div>`).join("")}</div>
      ${(c.en_juego || []).length ? `<div class="cv-sec"><h3>Qué estaba en juego (dinero y poder)</h3>${c.en_juego.map(e => `<div class="cv-item">${pildora(e.nivel)}<p>${esc(e.texto)}</p>${enlaces(e.fichas)}</div>`).join("")}</div>` : ""}
      <div class="cv-sec"><h3>Lo que sigue abierto</h3><div class="cv-item">${pildora(c.abierto_nivel)}<p>${esc(c.abierto)}</p></div></div></div>`;
  }
  window.CONTROVERSIAS_APP = {
    render(hash, el) {
      const id = (hash || "").replace(/^#\/controversias\/?/, "").split("?")[0];
      const c = C.find(x => x.id === id);
      el.innerHTML = barra(c ? c.id : "") + (c ? detalle(c) : lista());
      el.scrollTop = 0;
    }
  };
})();
