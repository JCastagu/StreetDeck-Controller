/* =====================================================================
   StreetDeck · js/spots.js
   Noticias/Comunidad (feed con filtros y etiquetas) + Spots urbanos por
   ciudad, galeria de la comunidad y formulario para proponer un spot
   (queda pendiente de aprobacion del administrador).

   // CONECTAR BACKEND:
   //   GET  /api/noticias  -> feed
   //   GET  /api/spots     -> directorio (solo aprobados en la vista publica)
   //   POST /api/spots     -> propuesta de la comunidad (estado pendiente)
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, el, toast } = window.SD;
  const D = window.STREETDATA;

  /* Propuestas locales (se suman al directorio como "En revisión") */
  const propuestas = [];

  /* ===================== Noticias ================================== */
  let newsFilter = 'Todos';

  function renderNewsFilters() {
    const tipos = ['Todos', ...new Set(D.noticias.map((n) => n.tipo))];
    $('#newsFilters').innerHTML = tipos.map((t) =>
      `<button class="chip ${t === newsFilter ? 'is-active' : ''}" data-news-tag="${t}" type="button">${t}</button>`
    ).join('');
    $$('[data-news-tag]').forEach((b) => b.addEventListener('click', () => {
      newsFilter = b.dataset.newsTag;
      renderNewsFilters();
      renderNews();
    }));
  }

  function renderNews() {
    const list = D.noticias.filter((n) => newsFilter === 'Todos' || n.tipo === newsFilter);
    const grid = $('#newsGrid');
    grid.innerHTML = list.map((n, i) => `
      <article class="card card-hover post-card reveal" data-delay="${(i % 3) + 1}">
        <div class="post-card__media">
          <img src="${n.urlImagen}" alt="${n.titulo}" loading="lazy" onerror="this.style.display='none'">
          <span class="badge badge-accent post-card__tag">${n.tipo}</span>
        </div>
        <div class="post-card__meta"><span>${n.fecha}</span><span>· ${n.autor}</span></div>
        <h3>${n.titulo}</h3>
        <p>${n.resumen}</p>
        <div class="tags">${n.tags.map((t) => `<span class="chip" style="pointer-events:none;padding:4px 11px;font-size:12px">#${t}</span>`).join('')}</div>
      </article>`).join('');
    $$('.reveal', grid).forEach((n) => window.SD.observe(n));
  }

  /* ===================== Spots ===================================== */
  let spotFilter = 'Todas';

  function allSpots() { return D.spots.concat(propuestas); }

  function renderSpotFilters() {
    const ciudades = ['Todas', ...new Set(D.spots.map((s) => s.ciudad))];
    $('#spotFilters').innerHTML = ciudades.map((c) =>
      `<button class="chip ${c === spotFilter ? 'is-active' : ''}" data-spot-city="${c}" type="button">${c}</button>`
    ).join('');
    $$('[data-spot-city]').forEach((b) => b.addEventListener('click', () => {
      spotFilter = b.dataset.spotCity;
      renderSpotFilters();
      renderSpots();
    }));
  }

  function renderSpots() {
    const list = allSpots().filter((s) => spotFilter === 'Todas' || s.ciudad === spotFilter);
    const grid = $('#spotsGrid');
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><h3 style="margin:0 0 6px">Aún no hay spots en esta ciudad</h3><p style="margin:0">Sé el primero en proponer uno.</p></div>';
      return;
    }
    grid.innerHTML = list.map((s, i) => `
      <article class="card card-hover spot-card reveal" data-delay="${(i % 3) + 1}">
        <div class="spot-card__img">
          <img src="${s.urlImagen}" alt="${s.nombre}" loading="lazy" onerror="this.style.display='none'">
          <span class="badge badge-accent spot-card__city">${s.ciudad}</span>
          ${s.aprobado ? '' : '<span class="badge badge-warn spot-card__city" style="left:auto;right:10px">En revisión</span>'}
        </div>
        <h4>${s.nombre}</h4>
        <p class="spot-card__desc">${s.descripcion}</p>
        <div class="tags">
          <span class="badge">${s.tipo}</span>
          ${(s.tags || []).map((t) => `<span class="chip" style="pointer-events:none;padding:4px 11px;font-size:12px">${t}</span>`).join('')}
        </div>
      </article>`).join('');
    $$('.reveal', grid).forEach((n) => window.SD.observe(n));
  }

  /* ===================== Galeria comunitaria ======================= */
  function renderGallery() {
    const gal = $('#communityGallery');
    if (!gal) return;
    gal.innerHTML = D.galeria.map((g) => `
      <figure class="gallery-item">
        <img src="${g.urlImagen}" alt="${g.pie}" loading="lazy" onerror="this.style.display='none'">
        <figcaption class="gallery-item__cap"><b>${g.autor}</b> · ${g.pie}</figcaption>
      </figure>`).join('');
  }

  /* ===================== Proponer spot ============================= */
  function initForm() {
    const form = $('#formSpot');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('#spotMsg');
      const data = {
        nombre: $('#spotNombre').value.trim(),
        ciudad: $('#spotCiudad').value.trim(),
        tipo: $('#spotTipo').value,
        descripcion: $('#spotDesc').value.trim()
      };
      if (!data.nombre || !data.ciudad || !data.descripcion) {
        msg.textContent = 'Completa nombre, ciudad y descripción.';
        msg.className = 'form-msg is-visible is-error';
        return;
      }

      /* ======= CONECTAR BACKEND =======
         POST /api/spots   Body: { nombre, ciudad, tipo, descripcion, aprobado:false }
      */
      // fetch('/api/spots', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) })

      propuestas.push(Object.assign({
        id: 'new-' + Date.now(),
        aprobado: false,
        tags: ['propuesto'],
        urlImagen: D.streetImg(`${data.nombre} skate spot in ${data.ciudad} colombia`, 'landscape_4_3')
      }, data));

      msg.textContent = '¡Gracias! Tu spot quedó pendiente de aprobación por el administrador.';
      msg.className = 'form-msg is-visible is-ok';
      toast('Spot enviado', 'Pendiente de aprobación del administrador.', 'ok');
      form.reset();

      spotFilter = 'Todas';
      renderSpotFilters();
      renderSpots();
    });
  }

  /* ===================== Boot ====================================== */
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('#newsGrid')) return;
    renderNewsFilters();
    renderNews();
    renderSpotFilters();
    renderSpots();
    renderGallery();
    initForm();
  });
})();
