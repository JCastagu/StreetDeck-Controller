/* =====================================================================
   StreetDeck · js/customizer.js
   Customizador visual de setup paso a paso (Tabla, Lija, Ejes, Ruedas,
   Rodamientos) con vista previa por capas, validación de stock y total.

   Cada capa se alimenta de PRODUCTOS REALES del backend:
     GET /api/productos  ->  { productos: [...] }
   Mapeo por categoría:
     Tabla        -> categoria "Decks"
     Ejes         -> categoria "Trucks"
     Ruedas       -> categoria "Ruedas"
     Lija         -> categoria "Accesorios" cuyo nombre contenga "lija"/"grip"
     Rodamientos  -> categoria "Accesorios" cuyo nombre contenga "rodamiento"/"bearing"
   Solo se pueden elegir piezas con stock > 0.
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, toast, deckSVG } = window.SD;
  const D = window.STREETDATA;

  const ORDEN = D.setupOrder;                       // ['tabla','lija','ejes','ruedas','rodamientos']
  const LABEL = { tabla: 'Tabla', lija: 'Lija', ejes: 'Ejes', ruedas: 'Ruedas', rodamientos: 'Rodamientos' };
  const PALETTE = {
    tabla: ['#12161b', '#161b22', '#0f1216', '#1a2130', '#101317', '#182430'],
    lija: ['#0c0e10', '#111417', '#17181c', '#0a0b0d'],
    ejes: ['#c8ced6', '#9aa4af', '#e7e9ee', '#7f8894'],
    ruedas: ['#e7e9ee', '#f2f3f5', '#d7dade', '#c2c6cc'],
    rodamientos: ['#c8ced6', '#e7e9ee', '#9aa4af']
  };

  /* Piezas reales por capa (se llenan desde GET /api/productos) */
  let piezas = { tabla: [], lija: [], ejes: [], ruedas: [], rodamientos: [] };

  /* Selección por capa */
  const seleccion = { tabla: null, lija: null, ejes: null, ruedas: null, rodamientos: null };
  let pasoActual = 'tabla';

  /* ---------- Mapeo producto -> pieza de una capa ---------- */
  function graphicFor(p) {
    const s = `${p.marca || ''} ${p.nombre || ''}`.toLowerCase();
    if (/santa|cruz/.test(s)) return 'cruz';
    if (/baker/.test(s)) return 'baker';
    if (/monk/.test(s)) return 'monk';
    return 'neon';
  }

  function toPieza(p, capa, idx) {
    const pal = PALETTE[capa] || ['#12161b'];
    return {
      id: p.id,
      nombre: p.nombre,
      sub: [p.marca, p.talla].filter(Boolean).join(' · ') || 'StreetDeck',
      precio: Number(p.precio) || 0,
      stock: Number(p.stock) || 0,
      color: pal[idx % pal.length],
      graphic: graphicFor(p)
    };
  }

  function buildPiezas(productos) {
    const byCat = (cat) => productos.filter((p) => String(p.categoria || '').toLowerCase() === cat);
    const acc = byCat('accesorios');

    piezas = {
      tabla: byCat('decks').map((p, i) => toPieza(p, 'tabla', i)),
      ejes: byCat('trucks').map((p, i) => toPieza(p, 'ejes', i)),
      ruedas: byCat('ruedas').map((p, i) => toPieza(p, 'ruedas', i)),
      lija: acc.filter((p) => /lija|grip|papel/i.test(p.nombre)).map((p, i) => toPieza(p, 'lija', i)),
      rodamientos: acc.filter((p) => /rodamiento|bearing/i.test(p.nombre)).map((p, i) => toPieza(p, 'rodamientos', i))
    };
  }

  /* ---------- Helpers de medidas / compatibilidad ---------- */
  function anchoTabla(pieza) {
    if (!pieza) return null;
    const m = pieza.nombre.match(/(\d\.\d{1,2})"/);
    return m ? parseFloat(m[1]) : null;
  }
  function anchoEje(pieza) {
    if (!pieza) return null;
    const m = pieza.nombre.match(/(\d{3})\s?mm/);
    if (!m) return null;
    const mm = Number(m[1]);
    return mm === 139 ? 8.0 : mm === 147 ? 8.25 : mm === 149 ? 8.5 : null;
  }
  function compatible() {
    const t = anchoTabla(seleccion.tabla);
    const e = anchoEje(seleccion.ejes);
    if (t == null || e == null) return null;
    return Math.abs(t - e) <= 0.26;
  }

  /* ---------- Totales ---------- */
  function totalSetup() {
    return ORDEN.reduce((sum, c) => sum + (seleccion[c] ? seleccion[c].precio : 0), 0);
  }
  function piezasArmadas() {
    return ORDEN.filter((c) => seleccion[c]).length;
  }
  function todoConStock() {
    return ORDEN.every((c) => seleccion[c] && seleccion[c].stock > 0);
  }

  /* ---------- Render de pestañas de pasos ---------- */
  function renderStepsNav() {
    const nav = $('#stepsNav');
    nav.innerHTML = ORDEN.map((c, i) => {
      const done = !!seleccion[c];
      return `<button class="step-tab ${c === pasoActual ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-step="${c}" type="button">
        <span class="step-tab__num">0${i + 1}${done ? ' ✓' : ''}</span>
        <span class="step-tab__name">${LABEL[c]}</span>
      </button>`;
    }).join('');
    $$('[data-step]', nav).forEach((b) => b.addEventListener('click', () => setPaso(b.dataset.step)));
  }

  /* ---------- Render del panel de opciones ---------- */
  function renderPanels() {
    const wrap = $('#stepPanels');
    wrap.innerHTML = ORDEN.map((c) => {
      const lista = piezas[c] || [];
      const options = lista.length
        ? lista.map((o) => {
            const out = o.stock <= 0;
            const sel = seleccion[c] && seleccion[c].id === o.id;
            return `<button class="option ${sel ? 'is-selected' : ''} ${out ? 'is-out' : ''}" data-pick="${c}" data-id="${o.id}" type="button" ${out ? 'disabled' : ''}>
              <span class="option__thumb" style="background:${o.color}"></span>
              <span>
                <span class="option__name">${o.nombre}</span>
                <span class="option__sub">${o.sub} · ${out ? '<b style="color:var(--danger)">Agotado</b>' : 'Stock ' + o.stock}</span>
              </span>
              <span class="option__price mono">${D.formatCOP(o.precio)}</span>
            </button>`;
          }).join('')
        : '<p class="form-note">No hay piezas disponibles para esta categoría en el inventario.</p>';

      return `
      <div class="step-panel ${c === pasoActual ? 'is-active' : ''}" data-panel="${c}">
        <div class="row-between" style="margin-bottom:14px">
          <div>
            <h3 style="font-size:18px;margin:0">Elige tu ${LABEL[c].toLowerCase()}</h3>
            <span class="form-note">${lista.length} opción(es) disponibles</span>
          </div>
        </div>
        <div class="option-list">${options}</div>
      </div>`;
    }).join('');

    $$('[data-pick]').forEach((b) => b.addEventListener('click', () => elegir(b.dataset.pick, b.dataset.id)));
  }

  function setPaso(c) {
    pasoActual = c;
    $$('.step-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === c));
    renderStepsNav();
    renderPreview();
  }

  function elegir(capa, id) {
    const pieza = (piezas[capa] || []).find((o) => String(o.id) === String(id));
    if (!pieza || pieza.stock <= 0) return;
    seleccion[capa] = pieza;
    renderPanels();
    renderStepsNav();
    renderPreview();
    updateSummary();
    /* Avanza automáticamente al siguiente paso pendiente */
    const idx = ORDEN.indexOf(capa);
    const next = ORDEN.slice(idx + 1).find((c) => !seleccion[c]) || ORDEN.find((c) => !seleccion[c]);
    if (next) setPaso(next);
  }

  /* ---------- Vista previa ---------- */
  function renderPreview() {
    $('#board3d').innerHTML = deckSVG({
      tabla: seleccion.tabla || { color: '#12161b', graphic: 'neon' },
      lija: seleccion.lija || { color: '#0c0e10' },
      ejes: seleccion.ejes || { color: '#c8ced6' },
      ruedas: seleccion.ruedas || { color: '#e7e9ee' }
    });

    $('#hudLayers').textContent = `${piezasArmadas()}/5`;
    $('#hudStep').textContent = LABEL[pasoActual];
    const t = anchoTabla(seleccion.tabla);
    $('#hudWidth').textContent = t ? `${t}"` : '—';

    const ok = compatible();
    const hud = $('#hudCompat');
    if (ok === null) { hud.textContent = '—'; hud.style.color = ''; }
    else if (ok) { hud.textContent = 'Sí ✓'; hud.style.color = 'var(--accent-2)'; }
    else { hud.textContent = 'Revisar'; hud.style.color = 'var(--warn)'; }
  }

  /* ---------- Resumen y boton ---------- */
  function updateSummary() {
    const total = totalSetup();
    $('#sumPieces').textContent = piezasArmadas();
    $('#sumTotal').textContent = D.formatCOP(total);
    $('#builderTotal').textContent = D.formatCOP(total);
    $('#sumStock').textContent = piezasArmadas() ? (todoConStock() ? 'Sí' : 'No') : '—';

    const btn = $('#addSetupBtn');
    const listo = piezasArmadas() === ORDEN.length && todoConStock();
    btn.disabled = !listo;
    btn.style.animation = (!listo && piezasArmadas() === ORDEN.length) ? 'pulseGlow 2s infinite' : '';
  }

  /* ---------- Rotacion con el mouse ---------- */
  function initTilt() {
    const wrap = $('#boardWrap');
    const board = $('#board3d');
    if (!wrap || !board) return;
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      board.style.transform = `rotateY(${x * 26}deg) rotateX(${-y * 16}deg)`;
    });
    wrap.addEventListener('mouseleave', () => { board.style.transform = ''; });
  }

  /* ---------- Agregar al carrito ---------- */
  function initAdd() {
    $('#addSetupBtn').addEventListener('click', () => {
      if (piezasArmadas() !== ORDEN.length) {
        toast('Setup incompleto', 'Selecciona las 5 capas para continuar.', 'error');
        return;
      }
      if (!todoConStock()) {
        toast('Stock insuficiente', 'Una capa seleccionada está agotada.', 'error');
        return;
      }
      const detalle = ORDEN.map((c) => `${LABEL[c]}: ${seleccion[c].nombre}`);
      const stockMin = Math.min.apply(null, ORDEN.map((c) => seleccion[c].stock));
      window.SD.cart.add({
        key: 'setup-' + Date.now(),
        tipo: 'setup',
        nombre: 'Setup personalizado StreetDeck',
        precio: totalSetup(),
        color: seleccion.tabla.color,
        grip: seleccion.lija.color,
        stock: stockMin,
        piezas: ORDEN.map((c) => ({ id: seleccion[c].id, nombre: seleccion[c].nombre })),
        detalle,
        cantidad: 1
      });
      toast('Setup agregado', 'Puedes revisarlo y elegir el armado en el carrito.', 'ok');
      window.SD.showPage && window.SD.showPage('carrito');
    });
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('#stepsNav')) return;
    renderStepsNav();
    renderPanels();
    renderPreview();
    updateSummary();
    initTilt();
    initAdd();

    window.SD.loadProductos()
      .then((productos) => {
        buildPiezas(productos);
        renderPanels();
        renderPreview();
        updateSummary();
      })
      .catch(() => {
        toast('Customizador sin datos', 'No se pudo cargar el inventario real.', 'error');
      });
  });
})();
