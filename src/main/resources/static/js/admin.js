/* =====================================================================
   StreetDeck · js/admin.js
   Panel Administrador:
     · Productos e Inventario (CRUD REAL contra el backend)
     · Usuarios (listar, cambiar rol, eliminar — REAL)
     · Noticias / Drops / Videos  (visual · "Próximamente" · sin backend)
     · Moderación de Spots y Galería (visual · "Próximamente" · sin backend)
     · Pedidos y Taller (visual · "Próximamente" · sin backend)

   Endpoints conectados:
     GET    /api/productos          -> { productos: [...] }
     POST   /api/productos          -> 201 { mensaje, datosProducto }
     PUT    /api/productos/{id}     -> 200 { mensaje, idActualizado }
     DELETE /api/productos/{id}     -> 200 { mensaje, idEliminado }
     GET    /api/usuarios           -> [ { id, nombres, apellidos, email, rol } ]
     PATCH  /api/usuarios/{id}      Body: { rol }  -> 200 Usuario
     DELETE /api/usuarios/{id}      -> 204
   Noticias, Spots y Pedidos no tienen controlador: se mantienen locales
   (localStorage) y marcados como "Próximamente". No se crean controladores.
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, el, toast, store, session, miniDeck } = window.SD;
  const D = window.STREETDATA;

  /* ---------- Estado ---------- */
  /* Productos y Usuarios viven en el backend real (se cargan por fetch).
     Noticias, Spots y Pedidos aún no tienen controlador: quedan en
     localStorage como contenido de muestra (marcados "Próximamente"). */
  const K = {
    noticias: 'sd_admin_noticias',
    spots: 'sd_admin_spots',
    galeria: 'sd_admin_galeria',
    pedidos: 'sd_admin_pedidos'
  };

  const db = {
    productos: [],   // GET /api/productos
    usuarios: [],    // GET /api/usuarios
    noticias: store.get(K.noticias, null) || D.noticias.slice(),
    spots: store.get(K.spots, null) || D.spots.slice(),
    galeria: store.get(K.galeria, null) || D.galeria.map((g, i) => Object.assign({ id: 'g' + i, estado: 'aprobado' }, g)),
    pedidos: store.get(K.pedidos, null) || D.pedidos.slice()
  };

  const save = (key) => store.set(K[key], db[key]);

  /* ---------- Carga desde el backend real ---------- */
  function loadProducts() {
    return fetch('/api/productos', { headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((data) => {
        db.productos = Array.isArray(data) ? data : (data.productos || []);
        renderProducts();
        renderDashboard();
      });
  }

  function loadUsers() {
    return fetch('/api/usuarios', { headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((list) => { db.usuarios = Array.isArray(list) ? list : []; renderUsuarios(); });
  }

  function logout() {
    session.clear();
    window.location.href = 'index.html';
  }

  /* ===================== Navegacion de paneles ===================== */
  function initNav() {
    const go = (name) => {
      $$('[data-admin-panel]').forEach((l) => l.classList.toggle('is-active', l.dataset.adminPanel === name));
      $$('[data-panel]').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === name));
      history.replaceState(null, '', '#' + name);
    };
    $$('[data-admin-panel]').forEach((l) => l.addEventListener('click', (e) => {
      e.preventDefault();
      go(l.dataset.adminPanel);
    }));
    window.addEventListener('hashchange', () => go((location.hash || '#dashboard').slice(1)));
    go((location.hash || '#dashboard').slice(1));

    const user = session.get();
    if (user && $('#adminUser')) $('#adminUser').textContent = `${user.nombres} · ${user.rol}`;
    const out = $('#logoutBtn');
    if (out) out.addEventListener('click', logout);
  }

  /* ===================== Modales ===================== */
  function openModal(id) { $(id).classList.add('is-open'); }
  function closeModal(id) { $(id).classList.remove('is-open'); }
  function initModals() {
    $$('[data-modal-close]').forEach((b) => b.addEventListener('click', () => {
      b.closest('.modal').classList.remove('is-open');
    }));
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('is-open'); }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.modal').forEach((m) => m.classList.remove('is-open')); });
  }

  /* ===================== Dashboard ===================== */
  function renderDashboard() {
    const agotados = db.productos.filter((p) => p.stock <= 0).length;
    const ventas = db.pedidos.reduce((n, p) => n + p.total, 0);
    $('#statProductos').textContent = db.productos.length;
    $('#statAgotados').textContent = agotados;
    $('#statPedidos').textContent = db.pedidos.length;
    $('#statVentas').textContent = D.formatCOP(ventas);

    $('#dashPedidos').innerHTML = db.pedidos.slice(0, 4).map((p) => `
      <tr>
        <td class="mono">${p.id}</td>
        <td>${p.cliente}</td>
        <td>${estadoBadge(p.estado)}</td>
        <td class="mono">${D.formatCOP(p.total)}</td>
      </tr>`).join('');

    const bajo = db.productos.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock).slice(0, 5);
    $('#dashStock').innerHTML = bajo.map((p) => `
      <tr>
        <td>${p.nombre}</td>
        <td>${p.stock <= 0 ? '<span class="badge badge-danger">0</span>' : `<span class="badge badge-warn">${p.stock}</span>`}</td>
      </tr>`).join('') || '<tr><td colspan="2" class="text-muted">Todo con stock suficiente.</td></tr>';
  }

  function estadoBadge(estado) {
    const map = { 'Recibido': 'badge-info', 'En armado': 'badge-warn', 'Enviado': 'badge-accent' };
    return `<span class="badge ${map[estado] || ''}">${estado}</span>`;
  }

  /* ===================== Productos ===================== */
  let prodFilters = { q: '', cat: '' };

  function fillSelects() {
    $('#prodCatFilter').innerHTML = '<option value="">Todas las categorías</option>' +
      D.catalogos.categorias.map((c) => `<option>${c}</option>`).join('');
    $('#pCategoria').innerHTML = D.catalogos.categorias.map((c) => `<option>${c}</option>`).join('');
    $('#pMarca').innerHTML = D.catalogos.marcas.map((m) => `<option>${m}</option>`).join('');
    $('#tallaList').innerHTML = D.catalogos.tallas.map((t) => `<option value="${t}">`).join('');
  }

  function renderProducts() {
    const list = db.productos.filter((p) => {
      const q = prodFilters.q.toLowerCase();
      if (q && !(p.nombre.toLowerCase().includes(q) || (p.marca || '').toLowerCase().includes(q))) return false;
      if (prodFilters.cat && p.categoria !== prodFilters.cat) return false;
      return true;
    });

    $('#prodCount').textContent = `${list.length} de ${db.productos.length} productos`;

    $('#prodTable').innerHTML = list.map((p) => `
      <tr>
        <td>
          <div class="prod-cell">
            <span class="prod-thumb">${p.urlImagen
              ? `<img src="${p.urlImagen}" alt="" onerror="this.remove()">`
              : miniDeck(p)}</span>
            <span>${p.nombre}</span>
          </div>
        </td>
        <td><span class="badge badge-accent">${p.categoria || '—'}</span></td>
        <td>${p.marca || '—'}</td>
        <td>${p.talla || '—'}</td>
        <td class="mono">${D.formatCOP(p.precio)}</td>
        <td>${p.stock <= 0 ? '<span class="badge badge-danger">Agotado</span>'
              : p.stock <= 5 ? `<span class="badge badge-warn">${p.stock}</span>`
              : `<span class="badge">${p.stock}</span>`}</td>
        <td>
          <div class="table-actions">
            <button class="mini-btn" data-edit-prod="${p.id}" type="button" title="Editar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>
            </button>
            <button class="mini-btn is-danger" data-del-prod="${p.id}" type="button" title="Eliminar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('') || '<tr><td colspan="7" class="text-muted">Sin resultados.</td></tr>';
  }

  function openProductModal(producto) {
    $('#productMsg').className = 'form-msg';
    const editing = !!producto;
    $('#productModalEyebrow').textContent = editing ? 'Editar producto' : 'Nuevo producto';
    $('#productModalTitle').textContent = editing ? 'Editar producto' : 'Agregar producto';
    $('#productSubmit').textContent = editing ? 'Actualizar producto' : 'Guardar producto';

    $('#pId').value = editing ? producto.id : '';
    $('#pNombre').value = editing ? producto.nombre : '';
    $('#pCategoria').value = editing ? producto.categoria : D.catalogos.categorias[0];
    $('#pMarca').value = editing ? producto.marca : D.catalogos.marcas[0];
    $('#pTalla').value = editing ? (producto.talla || '') : '';
    $('#pPrecio').value = editing ? producto.precio : '';
    $('#pStock').value = editing ? producto.stock : '';
    $('#pImagen').value = editing ? (producto.urlImagen || '') : '';

    openModal('#productModal');
  }

  function initProducts() {
    fillSelects();

    $('#prodSearch').addEventListener('input', (e) => { prodFilters.q = e.target.value; renderProducts(); });
    $('#prodCatFilter').addEventListener('change', (e) => { prodFilters.cat = e.target.value; renderProducts(); });
    $('#newProductBtn').addEventListener('click', () => openProductModal(null));

    $('#productForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#productMsg');
      const data = {
        nombre: $('#pNombre').value.trim(),
        categoria: $('#pCategoria').value,
        marca: $('#pMarca').value,
        talla: $('#pTalla').value.trim(),
        precio: Number($('#pPrecio').value),
        stock: Number($('#pStock').value),
        urlImagen: $('#pImagen').value.trim()
      };
      if (!data.nombre || !(data.precio >= 0) || !(data.stock >= 0)) {
        msg.textContent = 'Revisa nombre, precio y stock.';
        msg.className = 'form-msg is-visible is-error';
        return;
      }

      const id = $('#pId').value;
      const url = id ? `/api/productos/${id}` : '/api/productos';
      const method = id ? 'PUT' : 'POST';
      const btn = $('#productSubmit');
      btn.disabled = true;

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok && res.status !== 201) {
          msg.textContent = `No se pudo guardar (HTTP ${res.status}).`;
          msg.className = 'form-msg is-visible is-error';
          return;
        }
        toast(id ? 'Producto actualizado' : 'Producto creado', data.nombre, 'ok');
        closeModal('#productModal');
        await loadProducts();
      } catch (err) {
        msg.textContent = 'No se pudo conectar con el servidor.';
        msg.className = 'form-msg is-visible is-error';
      } finally {
        btn.disabled = false;
      }
    });

    $('#prodTable').addEventListener('click', (e) => {
      const edit = e.target.closest('[data-edit-prod]');
      const del = e.target.closest('[data-del-prod]');

      if (edit) {
        const p = db.productos.find((x) => String(x.id) === edit.dataset.editProd);
        p && openProductModal(p);
      }
      if (del) {
        const p = db.productos.find((x) => String(x.id) === del.dataset.delProd);
        if (p && confirm(`¿Eliminar "${p.nombre}"?`)) {
          fetch('/api/productos/' + del.dataset.delProd, { method: 'DELETE' })
            .then((res) => {
              if (!res.ok && res.status !== 204) throw new Error('HTTP ' + res.status);
              toast('Producto eliminado', p.nombre, 'info');
              return loadProducts();
            })
            .catch(() => toast('No se pudo eliminar', 'Error de conexión con el servidor', 'error'));
        }
      }
    });
  }

  /* ===================== Contenido (noticias) ===================== */
  let postFilter = 'Todos';

  function renderPostFilters() {
    const tipos = ['Todos', 'Drop', 'Evento', 'VideoPart', 'Noticia'];
    $('#postTypeFilters').innerHTML = tipos.map((t) =>
      `<button class="chip ${t === postFilter ? 'is-active' : ''}" data-post-type="${t}" type="button">${t}</button>`).join('');
    $$('[data-post-type]').forEach((b) => b.addEventListener('click', () => {
      postFilter = b.dataset.postType; renderPostFilters(); renderPosts();
    }));
  }

  function renderPosts() {
    const list = db.noticias.filter((n) => postFilter === 'Todos' || n.tipo === postFilter);
    $('#postTable').innerHTML = list.map((n) => `
      <tr>
        <td>${n.titulo}</td>
        <td><span class="badge badge-accent">${n.tipo}</span></td>
        <td class="mono">${n.fecha}</td>
        <td>${n.autor}</td>
        <td>
          <div class="table-actions">
            <button class="mini-btn" data-edit-post="${n.id}" type="button" title="Editar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>
            </button>
            <button class="mini-btn is-danger" data-del-post="${n.id}" type="button" title="Eliminar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('') || '<tr><td colspan="5" class="text-muted">Sin publicaciones.</td></tr>';
  }

  function openPostModal(post) {
    $('#postMsg').className = 'form-msg';
    const editing = !!post;
    $('#postModalEyebrow').textContent = editing ? 'Editar publicación' : 'Nueva publicación';
    $('#postModalTitle').textContent = editing ? 'Editar publicación' : 'Crear noticia / drop / video';
    $('#postSubmit').textContent = editing ? 'Actualizar' : 'Guardar publicación';

    $('#tId').value = editing ? post.id : '';
    $('#tTipo').value = editing ? post.tipo : 'Drop';
    $('#tAutor').value = editing ? post.autor : 'StreetDeck';
    $('#tTitulo').value = editing ? post.titulo : '';
    $('#tResumen').value = editing ? post.resumen : '';
    openModal('#postModal');
  }

  function initContent() {
    renderPostFilters();
    $('#newPostBtn').addEventListener('click', () => openPostModal(null));

    $('#postForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('#postMsg');
      const data = {
        tipo: $('#tTipo').value,
        autor: $('#tAutor').value.trim() || 'StreetDeck',
        titulo: $('#tTitulo').value.trim(),
        resumen: $('#tResumen').value.trim()
      };
      if (!data.titulo || !data.resumen) {
        msg.textContent = 'Completa título y resumen.';
        msg.className = 'form-msg is-visible is-error';
        return;
      }
      const id = $('#tId').value;
      if (id) {
        /* CONECTAR BACKEND: PUT /api/noticias/{id} */
        const idx = db.noticias.findIndex((n) => String(n.id) === String(id));
        db.noticias[idx] = Object.assign({}, db.noticias[idx], data);
        toast('Publicación actualizada', data.titulo, 'ok');
      } else {
        /* CONECTAR BACKEND: POST /api/noticias */
        const newId = db.noticias.reduce((m, n) => Math.max(m, Number(n.id) || 0), 0) + 1;
        db.noticias.unshift(Object.assign({
          id: newId, fecha: new Date().toISOString().slice(0, 10), tags: [],
          urlImagen: D.streetImg(data.titulo + ' skateboarding editorial dark', 'landscape_16_9')
        }, data));
        toast('Publicación creada', data.titulo, 'ok');
      }
      save('noticias');
      closeModal('#postModal');
      renderPosts();
    });

    $('#postTable').addEventListener('click', (e) => {
      const edit = e.target.closest('[data-edit-post]');
      const del = e.target.closest('[data-del-post]');
      if (edit) {
        const n = db.noticias.find((x) => String(x.id) === edit.dataset.editPost);
        n && openPostModal(n);
      }
      if (del) {
        const n = db.noticias.find((x) => String(x.id) === del.dataset.delPost);
        if (n && confirm(`¿Eliminar "${n.titulo}"?`)) {
          /* CONECTAR BACKEND: DELETE /api/noticias/{id} */
          db.noticias = db.noticias.filter((x) => String(x.id) !== del.dataset.delPost);
          save('noticias');
          renderPosts();
          toast('Publicación eliminada', n.titulo, 'info');
        }
      }
    });
  }

  /* ===================== Moderacion ===================== */
  let modTab = 'spots';

  function updateModBadge() {
    const pendientes = db.spots.filter((s) => !s.aprobado).length +
      db.galeria.filter((g) => g.estado === 'pendiente').length;
    const b = $('#modBadge');
    b.textContent = pendientes;
    b.style.display = pendientes ? '' : 'none';
  }

  function renderModeration() {
    const grid = $('#modGrid');

    if (modTab === 'spots') {
      const lista = db.spots.slice().sort((a, b) => Number(a.aprobado) - Number(b.aprobado));
      grid.innerHTML = lista.map((s) => `
        <article class="card spot-card">
          <div class="spot-card__img">
            <img src="${s.urlImagen}" alt="${s.nombre}" loading="lazy" onerror="this.style.display='none'">
            <span class="badge badge-accent spot-card__city">${s.ciudad}</span>
            ${s.aprobado
              ? '<span class="badge badge-accent spot-card__city" style="left:auto;right:10px">Aprobado</span>'
              : '<span class="badge badge-warn spot-card__city" style="left:auto;right:10px">Pendiente</span>'}
          </div>
          <h4>${s.nombre}</h4>
          <p class="spot-card__desc">${s.descripcion}</p>
          <div class="row" style="gap:8px">
            ${s.aprobado
              ? `<button class="btn btn-ghost btn-sm" data-spot-reject="${s.id}" type="button">Retirar</button>`
              : `<button class="btn btn-primary btn-sm" data-spot-approve="${s.id}" type="button">Aprobar</button>
                 <button class="btn btn-danger btn-sm" data-spot-reject="${s.id}" type="button">Rechazar</button>`}
          </div>
        </article>`).join('');
    } else {
      grid.innerHTML = db.galeria.map((g) => `
        <article class="card spot-card">
          <div class="spot-card__img">
            <img src="${g.urlImagen}" alt="${g.pie}" loading="lazy" onerror="this.style.display='none'">
            ${g.estado === 'aprobado'
              ? '<span class="badge badge-accent spot-card__city" style="left:auto;right:10px">Publicada</span>'
              : '<span class="badge badge-warn spot-card__city" style="left:auto;right:10px">Pendiente</span>'}
          </div>
          <h4>${g.autor}</h4>
          <p class="spot-card__desc">${g.pie}</p>
          <div class="row" style="gap:8px">
            <button class="btn btn-primary btn-sm" data-gal-approve="${g.id}" type="button">Aprobar</button>
            <button class="btn btn-danger btn-sm" data-gal-reject="${g.id}" type="button">Rechazar</button>
          </div>
        </article>`).join('');
    }
  }

  function initModeration() {
    $$('#modSeg [data-mod]').forEach((b) => b.addEventListener('click', () => {
      modTab = b.dataset.mod;
      $$('#modSeg [data-mod]').forEach((x) => x.classList.toggle('is-active', x === b));
      renderModeration();
    }));

    $('#modGrid').addEventListener('click', (e) => {
      const ap = e.target.closest('[data-spot-approve]');
      const rj = e.target.closest('[data-spot-reject]');
      const ga = e.target.closest('[data-gal-approve]');
      const gr = e.target.closest('[data-gal-reject]');

      if (ap) {
        /* CONECTAR BACKEND: PATCH /api/spots/{id}/aprobar */
        const s = db.spots.find((x) => String(x.id) === ap.dataset.spotApprove);
        s.aprobado = true; save('spots'); renderModeration(); updateModBadge();
        toast('Spot aprobado', s.nombre, 'ok');
      }
      if (rj) {
        const s = db.spots.find((x) => String(x.id) === rj.dataset.spotReject);
        db.spots = db.spots.filter((x) => String(x.id) !== rj.dataset.spotReject);
        save('spots'); renderModeration(); updateModBadge();
        toast('Spot rechazado', s ? s.nombre : '', 'info');
      }
      if (ga) {
        const g = db.galeria.find((x) => String(x.id) === ga.dataset.galApprove);
        g.estado = 'aprobado'; save('galeria'); renderModeration(); updateModBadge();
        toast('Foto aprobada', g.pie, 'ok');
      }
      if (gr) {
        const g = db.galeria.find((x) => String(x.id) === gr.dataset.galReject);
        db.galeria = db.galeria.filter((x) => String(x.id) !== gr.dataset.galReject);
        save('galeria'); renderModeration(); updateModBadge();
        toast('Foto rechazada', g ? g.pie : '', 'info');
      }
    });
  }

  /* ===================== Pedidos ===================== */
  let pedidoFilter = 'Todos';

  function renderPedidos() {
    const list = db.pedidos.filter((p) => pedidoFilter === 'Todos' || p.estado === pedidoFilter);
    $('#pedidoCount').textContent = `${list.length} pedido(s)`;
    $('#pedidoTable').innerHTML = list.map((p) => `
      <tr>
        <td class="mono">${p.id}</td>
        <td>${p.cliente}</td>
        <td>${p.ciudad}</td>
        <td>${p.items}</td>
        <td>${p.taller ? '<span class="badge badge-accent">Taller</span>' : '<span class="badge">Sueltas</span>'}</td>
        <td class="mono">${D.formatCOP(p.total)}</td>
        <td>
          <select class="status-select" data-estado-pedido="${p.id}">
            ${D.estadosPedido.map((e) => `<option ${e === p.estado ? 'selected' : ''}>${e}</option>`).join('')}
          </select>
        </td>
      </tr>`).join('') || '<tr><td colspan="7" class="text-muted">Sin pedidos.</td></tr>';
  }

  function initPedidos() {
    $$('#pedidoSeg [data-estado]').forEach((b) => b.addEventListener('click', () => {
      pedidoFilter = b.dataset.estado;
      $$('#pedidoSeg [data-estado]').forEach((x) => x.classList.toggle('is-active', x === b));
      renderPedidos();
    }));

    $('#pedidoTable').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-estado-pedido]');
      if (!sel) return;
      /* CONECTAR BACKEND: PATCH /api/pedidos/{id}  Body: { estado } */
      const p = db.pedidos.find((x) => String(x.id) === sel.dataset.estadoPedido);
      if (p) {
        p.estado = sel.value;
        save('pedidos');
        renderDashboard();
        toast('Estado actualizado', `${p.id} → ${p.estado}`, 'ok');
      }
    });
  }

  /* ===================== Usuarios ===================== */
  let userQuery = '';

  function renderUsuarios() {
    const q = userQuery.toLowerCase();
    const list = db.usuarios.filter((u) =>
      !q || `${u.nombres} ${u.apellidos}`.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    $('#userCount').textContent = `${list.length} usuario(s)`;
    $('#userTable').innerHTML = list.map((u) => `
      <tr>
        <td>${u.nombres} ${u.apellidos}</td>
        <td>${u.email}</td>
        <td><span class="badge ${u.rol === 'admin' ? 'badge-accent' : ''}">${u.rol}</span></td>
        <td>
          <div class="table-actions">
            <button class="mini-btn" data-user-role="${u.id}" type="button" title="Cambiar rol">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
            </button>
            <button class="mini-btn is-danger" data-user-del="${u.id}" type="button" title="Eliminar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('') || '<tr><td colspan="4" class="text-muted">Sin usuarios.</td></tr>';
  }

  function initUsuarios() {
    $('#userSearch').addEventListener('input', (e) => { userQuery = e.target.value; renderUsuarios(); });
    $('#userTable').addEventListener('click', (e) => {
      const role = e.target.closest('[data-user-role]');
      const del = e.target.closest('[data-user-del]');
      if (role) {
        const u = db.usuarios.find((x) => String(x.id) === role.dataset.userRole);
        if (!u) return;
        const nuevoRol = String(u.rol).toLowerCase() === 'admin' ? 'cliente' : 'admin';
        /* PATCH /api/usuarios/{id}  Body: { rol } */
        fetch('/api/usuarios/' + u.id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ rol: nuevoRol })
        })
          .then((res) => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            toast('Rol actualizado', `${u.nombres} → ${nuevoRol}`, 'ok');
            return loadUsers();
          })
          .catch(() => toast('No se pudo cambiar el rol', 'Error de conexión con el servidor', 'error'));
      }
      if (del) {
        const u = db.usuarios.find((x) => String(x.id) === del.dataset.userDel);
        if (u && confirm(`¿Eliminar a ${u.nombres}?`)) {
          /* DELETE /api/usuarios/{id}  -> 204 */
          fetch('/api/usuarios/' + u.id, { method: 'DELETE' })
            .then((res) => {
              if (!res.ok && res.status !== 204) throw new Error('HTTP ' + res.status);
              toast('Usuario eliminado', u.email, 'info');
              return loadUsers();
            })
            .catch(() => toast('No se pudo eliminar', 'Error de conexión con el servidor', 'error'));
        }
      }
    });
  }

  /* ===================== Boot ===================== */
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('#adminNav')) return;
    initNav();
    initModals();
    initProducts();
    initContent();
    initModeration();
    initPedidos();
    initUsuarios();

    /* Contenido de muestra aún sin backend (noticias, spots, pedidos) */
    renderPosts();
    renderModeration();
    renderPedidos();
    updateModBadge();
    renderDashboard();

    /* Datos reales del backend */
    loadProducts().catch(() => toast('Productos no disponibles', 'No se pudo conectar con /api/productos', 'error'));
    loadUsers().catch(() => toast('Usuarios no disponibles', 'No se pudo conectar con /api/usuarios', 'error'));
  });
})();
