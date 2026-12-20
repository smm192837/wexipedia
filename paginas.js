/* La carpeta Anexos (seis secciones) del Eje principal y las páginas «Autores» y «España, relato»
   (20-12-2026, smiguel1). Autores: solo datos de autores/autores.json. España: los relatos por época
   de fichas/epocas-espana.json, seguidos. */
(function () {
  "use strict";
  const D = window.CRONO;
  if (!D) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const F = Object.fromEntries((D.fichas || []).map(f => [f.id, f]));
  const ano = n => n < 1 ? `${1 - n} a.C.` : n;

  const css = document.createElement("style");
  css.textContent = `
.puertas { position: relative; max-width: 900px; margin: 0 auto; padding: 24px 18px 70px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.puerta { display: block; background: var(--hoja); border: 1px solid var(--linea); border-top: 4px solid var(--acento); border-radius: 8px; padding: 16px; color: var(--tinta); text-decoration: none; }
.puerta:hover { border-color: var(--acento); }
.puerta[href="#/relatos"] { border-top-color: #9a9a9a; }
.puerta b { display: block; font-family: var(--f-lectura); font-size: 19px; margin-bottom: 6px; }
.puerta span { font-size: 13px; color: var(--tenue); }
.rel-n { border-left: 3px solid var(--nc); padding-left: 12px; }
.rel-n b { display: inline-block; font: 600 11px/1 var(--f-ui, sans-serif); letter-spacing: .04em; text-transform: uppercase; color: #fff; background: var(--nc); border-radius: 9px; padding: 3px 8px; margin-bottom: 4px; }
.rel-poder { --nc: #2f7a3f; } .rel-tesis { --nc: #2b68ad; } .rel-hipotesis { --nc: #8a4670; }
.pg { max-width: 820px; margin: 0 auto; padding: 22px 18px 60px; }
.pg h1 { font-family: var(--f-lectura); font-size: 28px; margin: 14px 0 6px; }
.pg h2 { font-family: var(--f-lectura); font-size: 21px; margin: 30px 0 2px; }
.pg p { font-family: var(--f-lectura); font-size: 17px; line-height: 1.6; }
.pg a { color: var(--acento); }
.pg .anos { font-family: var(--f-num); font-size: 13px; color: var(--tenue); }
.pg .indice { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0; }
.pg .indice button { font: 600 16px var(--f-ui); color: var(--tinta); background: var(--hoja); border: 1px solid var(--linea); border-radius: 999px; padding: 10px 20px; cursor: pointer; transition: border-color .15s, color .15s; }
.pg .indice button:hover { border-color: var(--acento); color: var(--acento); }
.pg .fuentes-pg { font-size: 12.5px; color: var(--tenue); }
@media (max-width: 800px) { .puertas { grid-template-columns: 1fr 1fr; } }`;
  document.head.appendChild(css);

  const PUERTAS = [
    ["#/autores", "Autores", "Quiénes son y de qué tratan."],
    ["#/transitos", "Mapa de tránsitos", "Los planetas lentos por los signos."],
    [`#/transitos/ano/${new Date().getFullYear()}`, "Calendario astrológico", "Cada año día a día: cruces, lunas y eclipses."],
    ["#/controversias", "Controversias", "Cada debate, sus bandos y lo que sigue abierto."],
    ["#/relato-espana", "España", "Su historia contada de corrido, época a época."],
    ["#/relatos", "Relatos", "La historia general de corrido, de la Antigüedad a hoy."]
  ];
  document.head.insertAdjacentHTML("beforeend", `<style>.pie-proyecto { max-width: 820px; margin: 0 auto; padding: 0 18px 60px; font-size: 13px; line-height: 1.6; color: var(--tenue); } .pie-proyecto a { color: var(--acento); } .pg .ejemplos { list-style: none; padding: 0; } .pg .ejemplos li { border-left: 3px solid var(--linea); padding: 2px 0 2px 12px; margin: 0 0 10px; font-size: 14px; line-height: 1.5; } .anexos-fila { position: relative; text-align: center; margin: 0; padding: 28px 18px 36px; } .anexos { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--linea); border-radius: 6px; background: var(--bg); padding: 12px 34px; font: 600 15px var(--f-ui); letter-spacing: .08em; color: var(--tinta); text-decoration: none; } .anexos:hover { border-color: var(--acento); }</style>`);
  const escena = document.getElementById("escena");
  if (escena) escena.insertAdjacentHTML("beforeend", `<p class="anexos-fila"><a class="anexos" href="#/anexos"><span aria-hidden="true">📁</span> ANEXOS</a></p>
    <footer class="pie-proyecto">
      <p><strong>Sobre el proyecto.</strong> Wexipedia es una cronología que ordena lo que sostienen unos autores elegidos y lo pone al lado de la versión oficial, tomada de fuentes abiertas. Es un trabajo en curso, redactado con ayuda de inteligencia artificial, y puede contener errores.</p>
      <p><strong>Aviso.</strong> Recoger una tesis no es darla por cierta: lo que dice cada autor es suyo y muchas afirmaciones están discutidas o rechazadas. Nada de lo que hay aquí es consejo médico, financiero ni legal.</p>
      <p><strong>Derechos de autor.</strong> Las obras, vídeos y textos citados pertenecen a sus autores y editores. Aquí se resumen con palabras propias y se citan fragmentos breves con su referencia; no sustituyen a la obra original. Los textos tomados o adaptados de Wikipedia se comparten bajo la licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Si tienes derechos sobre algún contenido y quieres que se corrija o se retire, se atenderá.</p>
    </footer>`);

  // Cuántas fichas recogen algo de cada autor: se cuenta al pintar, sobre los datos compilados.
  const cuantas = id => (D.fichas || []).filter(f => (f.segun || []).some(s => s.autor === id)).length;
  const a = id => { const x = (D.autores || []).find(y => y.id === id), n = cuantas(id);
    return `<strong>${esc(x ? x.nombre : id)}</strong>${n ? ` <span class="anos">(${n} fichas)</span>` : ""}`; };
  const RELATO_AUTORES = () => [
    ["El poder y el dinero en la historia", [
      `Wexipedia empezó con un grupo pequeño de autores de confianza y la lista sigue abierta. La confianza sirve para elegir a quién se estudia; no da por buena cada afirmación. Por eso cada ficha arranca con la versión oficial y lo de cada autor queda en su anexo.`,
      `${a("jorge-guerra")} es autor de la trilogía «La Nobleza Negra» y de un canal de historia con vídeos y directos. Recorre Venecia, el Vaticano, los jesuitas y la banca.`,
      `${a("ruben-ndm")}, divulgador de Avilés, lleva el canal y la web «Nuevo Desorden Mundial», donde trata la Compañía de Jesús, las familias papales y la banca.`,
      `${a("guillermo-masarellano")}, escritor y divulgador, dirige el canal «Pura Virtud: Cine y Literatura». De sus programas salen aquí el nuevo orden europeo, el IV Reich y la guerra de Irán.`,
      `${a("giuseppe-nocera")}, napolitano residente en Colombia, escribe sobre las fuentes del poder: aristocracias, nobleza y realeza.`,
      `${a("jose-ignacio-del-castillo")}, economista especializado en el ciclo económico, aporta la historia de la banca central.`,
      `${a("javier-torrox")}, ensayista, es autor de «Tiranicidio».`]],
    ["La ciencia en disputa", [
      `${a("artur-sala")}, físico por la Universidad Autónoma de Barcelona, estudia lo que llama «ciencia manipulada»: Béchamp frente a Pasteur, el abandono del éter y la obra de Wilhelm Reich. Ha escrito «Magna Ciencia».`,
      `${a("ignacio-roman")}, biólogo, defiende la teoría del terreno frente a la teoría microbiana de la enfermedad.`,
      `${a("nacho-lopez-cabanas")}, psicólogo de Bilbao, propone la «Trioría del Todo», que reúne física, tradiciones y psique.`,
      `${a("sergio-trallero")} escribe desde la filosofía perenne sobre lo real y los planetas, y habla de una astrología «sacra».`]],
    ["Coloquios sobre élites, universidad y ocultismo", [
      `Del programa «Saliendo de la Caverna» llegan ${a("pit-saliendo-de-la-caverna")}, que lo presenta, y sus invitados ${a("adrian-super-sapiens")} y ${a("julio-saliendo-de-la-caverna")}.`,
      `También de allí: ${a("alberto-avila-salazar")}, que escribe sobre lo oculto y el cine; ${a("jordi-barea")}, del canal Hermanos Barea; ${a("iru-landucci")}, divulgador argentino; y ${a("ibn-asad")}, autor de «La danza final de Kali».`]],
    ["Quien levanta el archivo", [
      `${a("smiguel1")} dirige Wexipedia. Sus propias ideas entran marcadas como tesis suyas, con la versión oficial al lado.`]]
  ];

  // Cómo se conoce cada tramo, además del nombre de la época.
  const TAMBIEN = { "edad-media": "Reconquista", "reyes-catolicos": "Reconquista y Renacimiento", "austrias-mayores": "Renacimiento",
    "borbones": "Ilustración", "restauracion": "Primera Guerra Mundial y entreguerras", "republica": "Entreguerras",
    "guerra-civil": "Entreguerras", "franquismo": "Segunda Guerra Mundial y posguerra" };
  const tambien = e => { const k = Object.keys(TAMBIEN).find(k => e.id.includes(k)); return k ? TAMBIEN[k] : ""; };
  const enlazar = t => esc(t).replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (m, id, txt) => F[id] ? `<a href="#/${id}">${txt}</a>` : txt);
  // Nivel de un párrafo de Relatos: «[poder] », «[tesis] » o «[hipotesis] » al principio; sin marca es hecho.
  const NIV = { poder: "Dinero y poder", tesis: "Según algunos autores", hipotesis: "Hipótesis de Nexus / tema abierto" };
  const parr = t => { const m = /^\[(poder|tesis|hipotesis)\]\s*/.exec(t);
    return m ? `<p class="rel-n rel-${m[1]}"><b>${NIV[m[1]]}</b><br>${enlazar(t.slice(m[0].length))}</p>` : `<p>${enlazar(t)}</p>`; };
  const volver = `<a href="#/eje">← Eje principal</a>`;

  function autores() {
    return `<div class="pg">${volver}<h1>Los autores</h1>${RELATO_AUTORES().map(([t, ps]) =>
      `<h2>${t}</h2>${ps.map(p => `<p>${p}</p>`).join("")}`).join("")}</div>`;
  }
  function espana() {
    const E = (D.epocas_espana || []).filter(e => e.relato);
    return `<div class="pg">${volver}<h1>España, un relato</h1>
      <div class="indice">${E.map(e => `<button type="button" data-ep="${esc(e.id)}">${esc(tambien(e) || e.corto || e.nombre)} · ${ano(e.desde)}</button>`).join("")}</div>
      ${E.map(e => `<section id="ep-${esc(e.id)}"><h2>${esc(e.nombre)}</h2><div class="anos">${ano(e.desde)} – ${ano(e.hasta)}${tambien(e) ? ` · ${tambien(e)}` : ""}</div>
        ${e.relato.parrafos.map(parr).join("")}
        <details class="fuentes-pg"><summary>Fuentes</summary><ul>${(e.relato.fuentes || []).map(x =>
          `<li>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titulo)}</a>` : esc(x.titulo)}</li>`).join("")}</ul></details></section>`).join("")}</div>`;
  }
  // Más ejemplos (20-12-2026): fichas ya verificadas de la época, con año, enlace y primera frase.
  const ejemplos = e => {
    const L = (e.ejemplos || []).map(id => (D.fichas || []).find(f => f.id === id)).filter(Boolean);
    return L.length ? `<h3>Más ejemplos</h3><ul class="ejemplos">${L.map(f => `<li><span class="anos">${ano(f.fecha.desde)}</span> <a href="#${esc(f.id)}">${esc(f.titulo)}</a><br>${esc(String(f.resumen || "").split(/(?<=\.)(?<!\b[adA-Z]\.)\s+(?=[A-ZÁÉÍÓÚ«])/)[0])}</li>`).join("")}</ul>` : "";
  };
  function relatos() {
    const E = D.relatos || [];
    return `<div class="pg">${volver}<h1>Relatos</h1>
      <div class="indice">${E.map(e => `<button type="button" data-ep="${esc(e.id)}">${esc(e.nombre)} · ${ano(e.desde)}</button>`).join("")}</div>
      ${E.map(e => `<section id="ep-${esc(e.id)}"><h2>${esc(e.nombre)}</h2><div class="anos">${ano(e.desde)} – ${ano(e.hasta)}</div>
        ${e.relato.parrafos.map(parr).join("")}${ejemplos(e)}
        <details class="fuentes-pg"><summary>Fuentes</summary><ul>${(e.relato.fuentes || [e.fuente]).map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titulo)}</a></li>`).join("")}</ul></details></section>`).join("")}
      <p><a href="#/relato-espana">España, un relato →</a></p></div>`;
  }
  // Carpeta «Anexos» (20-12-2026): un botón al final del eje, sobre el aviso, reúne todas las secciones.
  const anexos = () => `<div class="pg">${volver}<h1>Anexos</h1></div>
    <nav class="puertas" aria-label="Anexos">${PUERTAS.map(([h, t, d]) => `<a class="puerta" href="${h}"><b>${t}</b><span>${d}</span></a>`).join("")}</nav>`;
  window.PAGINAS = {
    render(hash, el) {
      el.innerHTML = hash.startsWith("#/anexos") ? anexos() : hash.startsWith("#/autores") ? autores() : hash.startsWith("#/relatos") ? relatos() : espana();
      el.scrollTop = 0;
      el.querySelectorAll("[data-ep]").forEach(b => b.onclick = () => el.querySelector(`#ep-${b.dataset.ep}`).scrollIntoView({ behavior: "smooth" }));
    }
  };
})();
