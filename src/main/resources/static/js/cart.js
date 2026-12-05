/* =====================================================================
   StreetDeck · js/cart.js
   Carrito y Taller: render del drawer lateral, pagina de carrito,
   eleccion de armado (taller / piezas sueltas), envio nacional y
   confirmacion de pedido.

   Stock: las cantidades se validan contra el stock real y, al confirmar
   el pedido, se DESCUENTA el inventario en el backend con
     PUT /api/productos/{id}  ->  { mensaje, idActualizado }
   (No existe aún un controlador de pedidos; la confirmación es visual,
    pero el stock sí queda persistido en MariaDB.)
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, el, toast, miniDeck } = window.SD;
  const D = window.STREETDATA;

  const TALLER_FEE = 25000;
  const ENVIO_FEE = 18000;
  const ENVIO_GRATIS_DESDE = 400000;

  let armado = 'armado';

  /* ---------- Stock real ---------- */
  /* Devuelve el stock disponible de un item del carrito usando el
     catálogo real en memoria (window.SD.products). */
  function stockOf(item) {
    if (typeof item.stock === 'number') return item.stock;
    const prod = (window.SD.products || []).find((p) => String(p.id) === String(item.productId));
    if (prod) return Number(prod.stock);
    return Infinity;
  }

  /* Descuenta del inventario (PUT /api/productos/{id}) las unidades
     compradas: productos sueltos y componentes de cada setup. */
  function decrementStock(items) {
    const catalog = window.SD.products || [];
    const restar = {}; // id -> unidades totales a descontar

    items.forEach((it) => {
      if (it.tipo === 'producto' && it.productId != null) {
        restar[it.productId] = (restar[it.productId] || 0) + it.cantidad;
      } else if (it.tipo === 'setup' && Array.isArray(it.piezas)) {
        it.piezas.forEach((pz) => {
          if (pz.id != null) restar[pz.id] = (restar[pz.id] || 0) + it.cantidad;
        });
      }
    });

    const ids = Object.keys(restar);
    if (!ids.length) return Promise.resolve();

    const tasks = ids.map((id) => {
      const prod = catalog.find((p) => String(p.id) === String(id));
      if (!prod) return Promise.resolve();
      const body = {
        nombre: prod.nombre,
        precio: prod.precio,
        categoria: prod.categoria,
        marca: prod.marca,
        talla: prod.talla,
        stock: Math.max(0, Number(prod.stock) - restar[id]),
        urlImagen: prod.urlImagen
      };
      return fetch('/api/productos/' + prod.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).catch(() => null);
    });

    return Promise.all(tasks)
      .then(() => window.SD.loadProductos(true))
      .catch(() => null);
  }

  /* ---------- Calculos ---------- */
  function haySetup() { return window.SD.cart.items.some((i) => i.tipo === 'setup'); }
  function subtotal() { return window.SD.cart.subtotal(); }
  function costoTaller() { return (armado === 'armado' && window.SD.cart.items.length) ? TALLER_FEE : 0; }
  function costoEnvio() {
    const sub = subtotal();
    if (!sub) return 0;
    return sub >= ENVIO_GRATIS_DESDE ? 0 : ENVIO_FEE;
  }
  function total() { return subtotal() + costoTaller() + costoEnvio(); }

  /* ---------- Fila de item (drawer compacto) ---------- */
  function itemRow(item, compacto) {
    const detalle = item.detalle ? item.detalle.join(' · ') : '';
    return `
      <div class="cart-item">
        <div class="cart-item__thumb">${miniDeck(item)}</div>
        <div>
          <div class="cart-item__name">${item.nombre}</div>
          <div class="cart-item__sub">
            ${item.tipo === 'setup' ? '<span class="badge badge-accent" style="font-size:10px">Setup</span>' : ''}
            ${item.talla ? ' ' + item.talla : ''}
          </div>
          ${!compacto && detalle ? `<div class="cart-item__sub" style="margin-top:4px">${detalle}</div>` : ''}
          <div class="row" style="margin-top:8px;gap:10px">
            <span class="qty">
              <button type="button" data-cart-dec="${item.key}" aria-label="Quitar uno">−</button>
              <span>${item.cantidad}</span>
              <button type="button" data-cart-inc="${item.key}" aria-label="Agregar uno">+</button>
            </span>
            <button class="link-x" data-cart-remove="${item.key}" type="button">Quitar</button>
          </div>
        </div>
        <div class="cart-item__price mono">${D.formatCOP(item.precio * item.cantidad)}</div>
      </div>`;
  }

  function emptyBlock(texto) {
    return `<div class="empty-state" style="padding:40px 20px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 4h2l2 12h12l1.6-8H6"/></svg>
      <p style="margin:0">${texto}</p></div>`;
  }

  /* ---------- Render: drawer ---------- */
  function renderDrawer() {
    const body = $('#cartDrawerBody');
    if (!body) return;
    const items = window.SD.cart.items;

    $('#drawerCount').textContent = `${window.SD.cart.count()} artículo(s)`;
    $('#drawerSubtotal').textContent = D.formatCOP(subtotal());

    if (!items.length) {
      body.innerHTML = emptyBlock('Tu carrito está vacío. Explora el shop o arma tu setup.');
      return;
    }
    body.innerHTML = items.map((i) => itemRow(i, true)).join('');
  }

  /* ---------- Render: pagina de carrito ---------- */
  function renderPage() {
    const box = $('#cartPageItems');
    if (!box) return;
    const items = window.SD.cart.items;

    if (!items.length) {
      box.innerHTML = emptyBlock('Aún no has agregado productos ni setups.');
    } else {
      box.innerHTML = items.map((i) => itemRow(i, false)).join('');
    }

    $('#pageSubtotal').textContent = D.formatCOP(subtotal());
    $('#pageTaller').textContent = costoTaller() ? D.formatCOP(costoTaller()) : '—';
    $('#pageEnvio').textContent = costoEnvio() ? D.formatCOP(costoEnvio()) : (subtotal() ? 'Gratis' : '—');
    $('#pageTotal').textContent = D.formatCOP(total());

    // Si hay setups, resaltamos la opcion de armado
    const armadoBox = $('#armadoOptions');
    if (armadoBox) {
      const hint = haySetup() ? 'Recomendado: armamos tu setup en taller.' : '';
      armadoBox.dataset.hint = hint;
    }

    $('#checkoutBtn').disabled = !items.length;
  }

  function renderAll() { renderDrawer(); renderPage(); }

  /* ---------- Acciones del carrito ---------- */
  function initActions() {
    document.addEventListener('click', (e) => {
      const inc = e.target.closest('[data-cart-inc]');
      const dec = e.target.closest('[data-cart-dec]');
      const rem = e.target.closest('[data-cart-remove]');
      if (inc) {
        const it = window.SD.cart.items.find((i) => i.key === inc.dataset.cartInc);
        if (it) {
          const max = stockOf(it);
          if (it.cantidad + 1 > max) {
            toast('Stock insuficiente', `Solo hay ${max} unidad(es) disponibles.`, 'error');
          } else {
            window.SD.cart.setQty(it.key, it.cantidad + 1);
          }
        }
      } else if (dec) {
        const it = window.SD.cart.items.find((i) => i.key === dec.dataset.cartDec);
        if (it) { it.cantidad > 1 ? window.SD.cart.setQty(it.key, it.cantidad - 1) : window.SD.cart.remove(it.key); }
      } else if (rem) {
        window.SD.cart.remove(rem.dataset.cartRemove);
      }
    });

    $('#clearCartBtn') && $('#clearCartBtn').addEventListener('click', () => {
      window.SD.cart.clear();
      toast('Carrito vaciado', '', 'info');
    });

    $('#drawerCheckout') && $('#drawerCheckout').addEventListener('click', () => {
      if (!window.SD.cart.items.length) {
        toast('Carrito vacío', 'Agrega productos para continuar.', 'error');
        return;
      }
      window.SD.drawer && window.SD.drawer.close();
      window.SD.showPage && window.SD.showPage('carrito');
    });
  }

  /* ---------- Armado ---------- */
  function initArmado() {
    $$('input[name="armado"]').forEach((r) => r.addEventListener('change', () => {
      armado = r.value;
      renderPage();
    }));
  }

  /* ---------- Checkout ---------- */
  function initCheckout() {
    const form = $('#shippingForm');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#shippingMsg');

      if (!window.SD.cart.items.length) {
        msg.textContent = 'Tu carrito está vacío.';
        msg.className = 'form-msg is-visible is-error';
        return;
      }

      const envio = {
        nombre: $('#envNombre').value.trim(),
        ciudad: $('#envCiudad').value.trim(),
        telefono: $('#envTel').value.trim(),
        direccion: $('#envDir').value.trim()
      };
      if (!envio.nombre || !envio.ciudad || !envio.telefono || !envio.direccion) {
        msg.textContent = 'Completa todos los datos de envío.';
        msg.className = 'form-msg is-visible is-error';
        return;
      }

      const items = window.SD.cart.items.slice();
      const user = window.SD.session.get();

      const pedido = {
        usuarioId: user ? user.userId : null,
        items: items.map((i) => ({ nombre: i.nombre, tipo: i.tipo, cantidad: i.cantidad, precio: i.precio, detalle: i.detalle || [] })),
        armado,
        envio,
        subtotal: subtotal(),
        taller: costoTaller(),
        envioCosto: costoEnvio(),
        total: total()
      };

      const btn = $('#checkoutBtn');
      btn.disabled = true;

      /* Persistimos la compra descontando el stock real (PUT /api/productos/{id}) */
      await decrementStock(items);

      const numero = 'SD-' + Math.floor(1000 + Math.random() * 9000);
      const estadoInicial = armado === 'armado' ? 'En armado' : 'Recibido';

      const confirm = $('#orderConfirm');
      $('#orderConfirmText').innerHTML =
        `Pedido <b class="text-accent mono">${numero}</b> registrado para <b>${envio.nombre}</b> (${envio.ciudad}).<br>
         Estado inicial: <span class="badge badge-accent">${estadoInicial}</span>
         · Armado: <b>${armado === 'armado' ? 'En taller' : 'Piezas sueltas'}</b>
         · Total: <b class="mono">${D.formatCOP(pedido.total)}</b>.<br>
         Te contactamos al ${envio.telefono} para coordinar el pago y el envío.`;
      confirm.classList.remove('hidden');
      confirm.scrollIntoView({ behavior: 'smooth', block: 'center' });

      toast('Pedido confirmado', `${numero} · ${D.formatCOP(pedido.total)}`, 'ok');
      window.SD.cart.clear();
      form.reset();
      btn.disabled = false;
    });
  }

  /* ---------- Boot ---------- */
  document.addEventListener('cart:change', renderAll);
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('#cartDrawer')) return;
    initActions();
    initArmado();
    initCheckout();
    renderAll();
  });
})();
