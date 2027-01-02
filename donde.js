/* ALMMA · al dar a «← Volver» (o a la flecha del navegador) la pantalla queda como estaba (02-01-2027, petición de Arturo):
   la pestaña, lo buscado, el sitio de la lista y la orden que hubiera abierta al lado. Los datos se vuelven a leer: salen al día.
   - Se apunta al salir de la pantalla (sessionStorage: solo esa pestaña del navegador) y se usa SOLO al volver atrás. Entrar por el menú empieza como siempre.
   - Si la persona toca algo mientras se está poniendo, se para: manda ella.
   - No guarda nada de lo escrito a medias en formularios; solo los buscadores y filtros de CAMPOS.
   - Los filtros de las pantallas con filtros.js los pone filtros.js.
   Pantalla nueva: enlazarlo junto a volver.js. Si tiene buscador y no usa filtros.js, añadir sus casillas a CAMPOS (nunca una casilla que guarde en la base al cambiarla).
   Si lo que se ve depende de variables (día, mes…), añadirla a ESTADO. */
(function () {
  if (window.top !== window) return;
  const pag = (location.pathname.split("/").pop() || "").replace(/\.html$/, ""), K = "almma_donde_" + pag + location.search, $ = id => document.getElementById(id);
  const CAMPOS = {
    admin: "uf_buscar uf_tienda uf_tipo uf_estado vi_q ft_anyo ft_sub ft_d ft_h", clientes_ordenes: "q ti todo", correos: "buscar filtro", direccion: "f_mes f_modo f_prof",
    equipos_produccion: "f_desde f_hasta", instrucciones: "q fab mias", montador: "f_prev_desde f_prev_hasta f_cliente f_real_desde f_real_hasta", montajes_tienda: "buscar",
    recepcion: "buscar_num_pedido at_tienda at_desde at_hasta fm_desde fm_hasta fm_pedido fm_fabricante", sistema: "buscador fa_tienda fa_codigo fa_desc", stock: "q",
    tarifas: "buscar_art buscar_tienda ver_antiguas e_desde e_hasta e_tienda env_buscar env_filtro", tienda: "o_buscar o_vend f_buscar f_d f_h m_buscar m_vend dv_buscar dv_estado", valoraciones: "f_dias f_per"
  };
  // lo que no es una pestaña ni una casilla. Las variables son las de cada pantalla (let / const de su <script>)
  const ESTADO = {
    agenda: { leer: () => ({ vista, dia, semana, semIni, masLista }), poner: x => { ({ vista, dia, semana, semIni, masLista } = x); pinta(); } },
    contabilidad: { leer: () => ({ a: ANYO, V }), poner: async x => { if (x.a !== ANYO) await cambiarAnyo(x.a); Object.assign(V, x.V); render(); } },
    planificar: { leer: () => ({ vista, mes, diaCal, lunes, sel }), poner: async x => { if (x.vista !== vista) await cambiarVista(x.vista); ({ mes, diaCal, lunes, sel } = x); await cargarAgenda(); pintar(); } }
  };
  const ids = (CAMPOS[pag] || "").split(" ").filter(Boolean), est = ESTADO[pag], val = e => e.type === "checkbox" ? e.checked : e.value;
  const tocados = new Set(), rodados = new Set();
  ["input", "change"].forEach(t => document.addEventListener(t, e => { if (ids.includes(e.target.id)) tocados.add(e.target.id); }, true));
  // recuadros que se deslizan por dentro (las tablas grandes)
  const senas = e => { if (!e.closest || e.closest("#lado,#mn,dialog,#doc_izq")) return ""; if (e.id) return "#" + CSS.escape(e.id); const p = e.parentElement && e.parentElement.closest("[id]"), c = e.classList[0]; return p && c ? "#" + CSS.escape(p.id) + " ." + CSS.escape(c) : ""; };
  document.addEventListener("scroll", e => { if (e.target !== document && e.target.nodeType === 1) { const s = senas(e.target); if (s) rodados.add(s); } }, true);
  // pestañas de la pantalla (no las de la ficha de la orden ni las de las ventanas)
  const grupos = () => [...document.querySelectorAll(".tabs,.pestanas,.cat-tabs")].filter(g => !g.closest("#panel_detalle,#mn,#lado,dialog,.modal,#modal"));
  const botones = g => [...g.querySelectorAll("button")], activo = g => botones(g).findIndex(b => b.matches(".activa,.activo,.on,[aria-pressed=true],[aria-selected=true]"));
  const orden = () => { const l = $("lado"), b = l && !l.hidden && l.querySelector(".vb b"), m = b && b.textContent.match(/^Orden (\d{4})\/(\d+)/); if (!m) {
      const p = $("panel_detalle"); try { return pag === "pedidos" && !location.search && p && p.style.display === "flex" && pedidoActivo ? [pedidoActivo.anyo, pedidoActivo.orden, pest(document)] : null; } catch (e) { return null; } }
    let t = ""; try { t = pest([...l.querySelectorAll("iframe")].find(f => f.style.display !== "none").contentDocument); } catch (e) {}
    return [+m[1], +m[2], t]; };
  const pest = d => { const b = d.querySelector("#panel_detalle .tab-btn.activa"); return b && b.dataset.tab || ""; };

  let poniendo = false;
  function apuntar() {
    if (poniendo) return;   // se ha ido antes de acabar de ponerse: vale lo de antes
    const x = { y: Math.round(scrollY), c: {}, r: {}, t: grupos().map(activo), o: orden(), to: [...tocados] };
    ids.forEach(i => { if ($(i)) x.c[i] = val($(i)); });
    rodados.forEach(s => { const e = document.querySelector(s); if (e && (e.scrollTop || e.scrollLeft)) x.r[s] = [e.scrollTop, e.scrollLeft]; });
    try { if (est) x.e = est.leer(); } catch (e) {}
    try { sessionStorage.setItem(K, JSON.stringify(x)); } catch (e) {}
  }
  addEventListener("pagehide", apuntar);

  let parado = false; const para = ms => new Promise(r => setTimeout(r, ms));
  // hasta que la pantalla deje de pedir datos (almmaPidiendo, de sesion.js)
  async function calma(tope) { const fin = Date.now() + tope; let n = 0; while (Date.now() < fin && n < 3 && !parado) { await para(80); n = window.almmaPidiendo ? 0 : n + 1; } }
  async function volver(x) {
    poniendo = true; const alto = e => { if (e.isTrusted) parado = true; }, EV = ["pointerdown", "wheel", "touchstart", "keydown"]; EV.forEach(t => addEventListener(t, alto, { capture: true, passive: true }));
    try {
      await calma(12000); if (parado) return;
      if (est && x.e) { await est.poner(x.e); await calma(8000); }
      else { let hay = false; grupos().forEach((g, i) => { const n = x.t[i], b = n >= 0 && botones(g)[n]; if (b && activo(g) !== n && b.offsetParent) { b.click(); hay = true; } }); if (hay) await calma(8000); }
      if (parado) return;
      let hay = false;
      for (const i of ids) { const e = $(i); if (!e || !(i in x.c) || val(e) === x.c[i] && !x.to.includes(i)) continue;
        if (e.type === "checkbox") e.checked = x.c[i]; else e.value = x.c[i];
        e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); hay = true; }
      if (x.c.buscar_num_pedido && typeof buscarPedido === "function") { buscarPedido(); hay = true; }
      if (hay) { await para(450); await calma(8000); }   // algunos buscadores esperan un momento antes de buscar
      if (parado) return;
      if (x.o && window.irAOrden) { irAOrden(...x.o); await para(150); }
      // el sitio: se insiste mientras la lista va llegando
      const fin = Date.now() + 8000; let quieto = 0;
      while (!parado && Date.now() < fin) {
        let falta = Math.abs(scrollY - x.y) > 2; if (falta) scrollTo({ top: x.y, behavior: "instant" });
        for (const s in x.r) { const e = document.querySelector(s); if (!e) { falta = true; continue; } if (Math.abs(e.scrollTop - x.r[s][0]) > 2 || Math.abs(e.scrollLeft - x.r[s][1]) > 2) { falta = true; e.scrollTo({ top: x.r[s][0], left: x.r[s][1], behavior: "instant" }); } }
        quieto = window.almmaPidiendo ? 0 : quieto + 1; if (quieto > (falta ? 12 : 4)) break;
        await para(100);
      }
    } catch (e) { console.warn("volver donde estaba:", e.message); } finally { poniendo = false; EV.forEach(t => removeEventListener(t, alto, { capture: true })); }
  }
  const nav = performance.getEntriesByType("navigation")[0]; let x = null;
  try { x = JSON.parse(sessionStorage.getItem(K) || "null"); } catch (e) {}
  if (nav && nav.type === "back_forward" && x) { if (document.readyState === "complete") volver(x); else addEventListener("load", () => volver(x)); }
})();
