/* =====================================================================
   StreetDeck · js/catalogo.js
   Vista Cliente/Skater: enrutado entre secciones, Home (destacados +
   galería), Shop (filtros por categoría, marca, talla/medida y precio)
   y modal de Vista rápida.

   Productos: se cargan del backend real con
     GET /api/productos  ->  { mensaje, categoriaFiltro, marcaFiltro,
                               tallaFiltro, productos: [...] }
   Cada producto = { id, nombre, precio, categoria, marca, talla, stock, urlImagen }
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, toast, observe, deckSVG } = window.SD;
  const D = window.STREETDATA;

  /* Catálogo real (se llena desde GET /api/productos) */
  let productos = [];

  /* ===================== Enrutado de paginas ======================= */
  const PAGES = ['home', 'noticias', 'shop', 'customizador', 'spots', 'carrito'];

  function showPage(name, opts = {}) {
    if (!PAGES.includes(name)) name = 'home';
    $$('[data-page]').forEach((p) => { p.hidden = p.dataset.page !== name; });

    $$('[data-page-link]').forEach((l) => l.classList.toggle('is-active', l.dataset.pageLink === name));

    const active = $(`[data-page="${name}"]`);
    if (active) {
      $$('.reveal', active).forEach((n) => {
        if (!n.classList.contains('is-in')) observe(n);
      });
    }
    if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: opts.instant ? 'auto' : 'smooth' });
    if (opts.pushHash !== false) history.replaceState(null, '', '#' + name);
  }

  function initRouting() {
    $$('[data-page-link]').forEach((l) => {
      l.addEventListener('click', (e) => {
        e.preventDefault();
        showPage(l.dataset.pageLink);
      });
    });
    $$('[data-goto]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        showPage(b.dataset.goto);
      });
    });
    window.addEventListener('hashchange', () => {
      showPage((location.hash || '#home').slice(1));
    });
    showPage((location.hash || '#home').slice(1), { instant: true });
  }
  window.SD.showPage = showPage;

  /* ===================== Usuario en la nav ========================= */
  function doLogout() {
    window.SD.session.clear();
    toast('Sesión cerrada', 'Hasta la próxima sesión 🛹', 'info');
    setTimeout(() => (window.location.href = 'index.html'), 500);
  }

  function initUserChip() {
    const chip = $('#navUser');
    const logout = $('#logoutBtn');
    const user = window.SD.session.get();

    if (chip && user) chip.textContent = `${user.nombres} · ${user.rol}`;
    if (chip) {
      chip.style.cursor = 'pointer';
      chip.title = 'Cerrar sesión';
      chip.addEventListener('click', doLogout);
    }
    if (logout) logout.addEventListener('click', doLogout);
  }

  /* ===================== Tarjeta de producto ======================= */
  function deckFallback() {
    return deckSVG({
      tabla: { color: '#12161b', graphic: 'neon' },
      lija: { color: '#0c0e10' },
      ejes: { color: '#c8ced6' },
      ruedas: { color: '#e7e9ee' }
    });
  }

  function productCard(p) {
    const out = Number(p.stock) <= 0;
    const low = Number(p.stock) > 0 && Number(p.stock) <= 5;
    return `
      <article class="pcard reveal" data-id="${p.id}">
        <div class="pcard__media">
          <div style="position:absolute;top:9%;bottom:9%;left:50%;transform:translateX(-50%);aspect-ratio:260/560">${deckFallback()}</div>
          ${p.urlImagen ? `<img src="${p.urlImagen}" alt="${p.nombre}" loading="lazy" onerror="this.remove()">` : ''}
          <div class="pcard__flags">
            <span class="badge badge-accent">${p.categoria || '—'}</span>
            ${out ? '<span class="badge badge-danger">Agotado</span>' : low ? '<span class="badge badge-warn">Últimas</span>' : ''}
          </div>
          <div class="pcard__quick">
            <button class="btn btn-primary btn-sm btn-block" data-quick="${p.id}" type="button">Vista rápida</button>
          </div>
        </div>
        <div class="pcard__body">
          <span class="pcard__brand">${p.marca || ''}</span>
          <h3 class="pcard__name">${p.nombre}</h3>
          <div class="pcard__foot">
            <div>
              <div class="price mono">${D.formatCOP(p.precio)}<small> COP</small></div>
              <div class="stock-line ${out ? 'is-out' : low ? 'is-low' : ''}">Stock: <b>${p.stock}</b>${p.talla ? ` · ${p.talla}` : ''}</div>
            </div>
            <button class="btn btn-outline btn-sm" data-add="${p.id}" ${out ? 'disabled' : ''} type="button">Agregar</button>
          </div>
        </div>
      </article>`;
  }

  /* ===================== Home ====================================== */
  function initHome() {
    const heroDeck = $('#heroDeck');
    if (heroDeck) {
      heroDeck.innerHTML = `<div style="width:210px;aspect-ratio:260/560;margin:auto">${deckFallback()}</div>`;
    }
    const heroImg = $('#heroArtImg');
    if (heroImg) {
      heroImg.src = D.streetImg('skateboarder skating urban street at night neon lights dramatic', 'portrait_4_3');
      heroImg.alt = 'Sesión de skate urbana';
    }

    const grid = $('#featuredGrid');
    if (grid) {
      const featured = productos.filter((p) => Number(p.stock) > 0).slice(0, 4);
      grid.innerHTML = featured.length
        ? featured.map(productCard).join('')
        : '<div class="empty-state" style="grid-column:1/-1"><p style="margin:0">Aún no hay productos destacados.</p></div>';
      $$('.reveal', grid).forEach((n, i) => { n.dataset.delay = (i % 4) + 1; observe(n); });
    }

    const gal = $('#homeGallery');
    if (gal) {
      gal.innerHTML = D.galeria.map((g) => `
        <figure class="gallery-item">
          <img src="${g.urlImagen}" alt="${g.pie}" loading="lazy" onerror="this.style.display='none'">
          <figcaption class="gallery-item__cap"><b>${g.autor}</b> · ${g.pie}</figcaption>
        </figure>`).join('');
    }
  }

  /* ===================== Shop ====================================== */
  const shopState = {
    categorias: new Set(),
    marcas: new Set(),
    talla: '',
    minPrecio: 0,
    maxPrecio: Infinity,
    sort: 'relevancia'
  };

  function uniqueBy(list, key) {
    return Array.from(new Set(list.map((x) => x[key]).filter((v) => v != null && v !== ''))).sort();
  }

  function initShopFilters() {
    const cats = uniqueBy(productos, 'categoria');
    const marcas = uniqueBy(productos, 'marca');
    const tallas = uniqueBy(productos, 'talla');

    const catBox = $('#filterCategoria');
    catBox.innerHTML = cats.length
      ? cats.map((c) => `<label class="filter-opt"><input type="checkbox" value="${c}" data-filter="categoria"> ${c}</label>`).join('')
      : '<span class="form-note">Sin categorías.</span>';

    const marcaBox = $('#filterMarca');
    marcaBox.innerHTML = marcas.length
      ? marcas.map((m) => `<label class="filter-opt"><input type="checkbox" value="${m}" data-filter="marca"> ${m}</label>`).join('')
      : '<span class="form-note">Sin marcas.</span>';

    const tallaSel = $('#filterTalla');
    tallaSel.innerHTML = '<option value="">Todas</option>' +
      tallas.map((t) => `<option value="${t}">${t}</option>`).join('');

    /* Rango de precio dinámico según los datos reales */
    const precios = productos.map((p) => Number(p.precio) || 0);
    const minP = precios.length ? Math.floor(Math.min.apply(null, precios) / 5000) * 5000 : 0;
    const maxP = precios.length ? Math.ceil(Math.max.apply(null, precios) / 5000) * 5000 : 400000;
    const range = $('#priceRange');
    range.min = minP;
    range.max = maxP;
    range.step = 5000;
    range.value = maxP;
    shopState.minPrecio = minP;
    shopState.maxPrecio = maxP;
    $('#priceMin').textContent = D.formatCOP(minP);
    $('#priceValue').textContent = D.formatCOP(maxP);

    $$('[data-filter="categoria"]').forEach((i) => i.addEventListener('change', () => {
      i.checked ? shopState.categorias.add(i.value) : shopState.categorias.delete(i.value);
      renderShop();
    }));
    $$('[data-filter="marca"]').forEach((i) => i.addEventListener('change', () => {
      i.checked ? shopState.marcas.add(i.value) : shopState.marcas.delete(i.value);
      renderShop();
    }));
    tallaSel.addEventListener('change', () => { shopState.talla = tallaSel.value; renderShop(); });

    range.addEventListener('input', () => {
      shopState.maxPrecio = Number(range.value);
      $('#priceValue').textContent = D.formatCOP(shopState.maxPrecio);
      renderShop();
    });

    $('#sortSelect').addEventListener('change', (e) => { shopState.sort = e.target.value; renderShop(); });

    $('#clearFilters').addEventListener('click', () => {
      shopState.categorias.clear();
      shopState.marcas.clear();
      shopState.talla = '';
      shopState.maxPrecio = maxP;
      $$('[data-filter]').forEach((i) => (i.checked = false));
      tallaSel.value = '';
      range.value = maxP;
      $('#priceValue').textContent = D.formatCOP(maxP);
      renderShop();
    });
  }

  function filteredProducts() {
    const list = productos.filter((p) => {
      if (shopState.categorias.size && !shopState.categorias.has(p.categoria)) return false;
      if (shopState.marcas.size && !shopState.marcas.has(p.marca)) return false;
      if (shopState.talla && p.talla !== shopState.talla) return false;
      if (Number(p.precio) > shopState.maxPrecio) return false;
      return true;
    });

    const s = shopState.sort;
    if (s === 'precio-asc') list.sort((a, b) => a.precio - b.precio);
    else if (s === 'precio-desc') list.sort((a, b) => b.precio - a.precio);
    else if (s === 'stock') list.sort((a, b) => b.stock - a.stock);
    return list;
  }

  function renderShop() {
    const grid = $('#shopGrid');
    if (!grid) return;
    const list = filteredProducts();

    $('#shopCount').innerHTML = `<b>${list.length}</b> referencia(s) encontrada(s)`;

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
          <h3 style="margin:0 0 6px">Sin resultados</h3>
          <p style="margin:0">Ajusta los filtros o amplía el rango de precio.</p>
        </div>`;
      return;
    }

    grid.innerHTML = list.map(productCard).join('');
    $$('.reveal', grid).forEach((n, i) => { n.dataset.delay = (i % 3) + 1; observe(n); });
  }

  /* ===================== Interacciones (event delegation) ========== */
  function addProductToCart(p, cantidad) {
    window.SD.cart.add({
      key: 'prod-' + p.id,
      tipo: 'producto',
      productId: p.id,
      nombre: p.nombre,
      precio: Number(p.precio),
      categoria: p.categoria,
      talla: p.talla,
      stock: Number(p.stock),
      color: '#12161b', grip: '#0c0e10',
      cantidad: cantidad || 1
    });
  }

  function initShopActions() {
    document.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add]');
      const quick = e.target.closest('[data-quick]');

      if (add) {
        const p = productos.find((x) => String(x.id) === add.dataset.add);
        if (!p) return;
        addProductToCart(p, 1);
      }

      if (quick) {
        const p = productos.find((x) => String(x.id) === quick.dataset.quick);
        if (p) openQuickView(p);
      }
    });
  }

  /* ===================== Vista rapida ============================== */
  function openQuickView(p) {
    const modal = $('#quickView');
    const out = Number(p.stock) <= 0;
    $('#qvContent').innerHTML = `
      <div class="modal__grid">
        <div class="modal__media">
          ${p.urlImagen ? `<img src="${p.urlImagen}" alt="${p.nombre}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onerror="this.remove()">` : ''}
          <div style="position:relative;height:300px;aspect-ratio:260/560;z-index:1">
            ${deckFallback()}
          </div>
        </div>
        <div class="modal__body">
          <span class="pcard__brand">${p.marca || ''}</span>
          <h3>${p.nombre}</h3>
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">
            <span class="badge badge-accent">${p.categoria || '—'}</span>
            ${p.talla ? `<span class="badge">Medida ${p.talla}</span>` : ''}
            ${out ? '<span class="badge badge-danger">Agotado</span>' : `<span class="badge ${Number(p.stock) <= 5 ? 'badge-warn' : 'badge-info'}">Stock ${p.stock}</span>`}
          </div>
          <p class="text-muted">Referencia original StreetDeck. Enviamos a toda Colombia y puedes pedir tu armado en taller.</p>
          <div class="price mono" style="font-size:26px;margin:10px 0 18px">${D.formatCOP(p.precio)}<small> COP</small></div>

          <div class="field">
            <label class="label">Cantidad</label>
            <div class="qty" id="qvQty">
              <button type="button" data-qv-minus>−</button>
              <span id="qvQtyVal">1</span>
              <button type="button" data-qv-plus>+</button>
            </div>
          </div>

          <button class="btn btn-primary btn-block" id="qvAdd" ${out ? 'disabled' : ''} type="button">
            ${out ? 'Sin stock' : 'Agregar al carrito'}
          </button>
          <p class="form-note" style="margin-top:12px">¿Dudas con la medida? Abre el <b>Chatbot Skate</b> y te asesoramos.</p>
        </div>
      </div>`;

    let qty = 1;
    const maxStock = Math.max(1, Number(p.stock));
    const setQty = (n) => {
      qty = Math.min(Math.max(1, n), maxStock);
      $('#qvQtyVal').textContent = qty;
    };
    $('[data-qv-minus]').addEventListener('click', () => setQty(qty - 1));
    $('[data-qv-plus]').addEventListener('click', () => setQty(qty + 1));
    $('#qvAdd').addEventListener('click', () => {
      addProductToCart(p, qty);
      closeQuickView();
    });

    modal.classList.add('is-open');
  }

  function closeQuickView() { $('#quickView').classList.remove('is-open'); }

  function initQuickViewClose() {
    $('#qvClose') && $('#qvClose').addEventListener('click', closeQuickView);
    const modal = $('#quickView');
    modal && modal.addEventListener('click', (e) => { if (e.target === modal) closeQuickView(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeQuickView(); });
  }

  /* ===================== Carga del catálogo ======================== */
  function bootProducts() {
    const grid = $('#shopGrid');
    if (grid) grid.innerHTML = '<div class="empty-state"><p style="margin:0">Cargando catálogo…</p></div>';

    window.SD.loadProductos()
      .then((list) => {
        productos = list;
        initHome();
        initShopFilters();
        renderShop();
      })
      .catch(() => {
        if (grid) {
          grid.innerHTML = '<div class="empty-state"><h3 style="margin:0 0 6px">No se pudo cargar el catálogo</h3><p style="margin:0">Verifica que el backend (Spring Boot) esté en ejecución.</p></div>';
        }
        const c = $('#shopCount');
        if (c) c.textContent = 'Sin conexión con el servidor';
        toast('Catálogo no disponible', 'No se pudo conectar con /api/productos', 'error');
      });
  }

  /* ===================== Boot ====================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initRouting();
    initUserChip();
    initShopActions();
    initQuickViewClose();
    bootProducts();
  });
})();
