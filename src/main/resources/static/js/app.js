/* =====================================================================
   StreetDeck · js/app.js
   Nucleo reutilizable: intro, marquee, nav, animaciones de scroll,
   notificaciones (toast), render de la patineta en SVG, carrito (store +
   drawer lateral) y Chatbot Skate.

   Este archivo NO hace fetch por si mismo. Los puntos donde conectaras
   Spring Boot estan marcados con:  // CONECTAR BACKEND
   ===================================================================== */
(function () {
  'use strict';

  const D = window.STREETDATA;

  /* ======================= Utilidades base ========================= */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function el(tag, attrs = {}, html) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') node.className = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, v);
    });
    if (html != null) node.innerHTML = html;
    return node;
  }

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  };

  /* ======================= Sesión de usuario ======================= */
  /* La sesión vive en localStorage (si "Mantener sesión iniciada") o en
     sessionStorage (sesión temporal). Se lee de cualquiera de los dos. */
  const SESSION_KEY = 'streetdeck_user';
  const session = {
    get() {
      try {
        const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    set(user, remember) {
      session.clear();
      const raw = JSON.stringify(user);
      try {
        if (remember) localStorage.setItem(SESSION_KEY, raw);
        else sessionStorage.setItem(SESSION_KEY, raw);
      } catch (e) { /* ignore */ }
    },
    clear() {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    },
    isAdmin() { const u = session.get(); return !!u && String(u.rol).toLowerCase() === 'admin'; }
  };

  /* ============== Productos reales (GET /api/productos) ============ */
  /* Fuente de verdad del catálogo. Se cachea la promesa para no repetir
     la petición entre vistas (catálogo, customizador, carrito, admin). */
  let productsCache = [];
  let productsPromise = null;
  function loadProductos(force) {
    if (!force && productsPromise) return productsPromise;
    productsPromise = fetch('/api/productos', { headers: { Accept: 'application/json' } })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        productsCache = Array.isArray(data) ? data : (data.productos || []);
        document.dispatchEvent(new CustomEvent('products:loaded', { detail: { productos: productsCache } }));
        return productsCache;
      })
      .catch((err) => { productsPromise = null; throw err; });
    return productsPromise;
  }

  /* ======================= Intro animada =========================== */
  function initIntro() {
    const intro = $('#intro');
    if (!intro) return;
    const skip = $('#introSkip');
    const KEY = 'streetdeck_intro_seen';
    let done = false;

    const close = () => {
      if (done) return;
      done = true;
      intro.classList.add('is-hidden');
      document.body.style.overflow = '';
      store.set(KEY, true);
    };

    // Solo mostramos la intro una vez por sesion
    if (store.get(KEY, false)) {
      intro.classList.add('is-hidden');
      return;
    }
    document.body.style.overflow = 'hidden';
    skip && skip.addEventListener('click', close);
    setTimeout(close, 2600);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ======================= Marquee ================================= */
  function initMarquee() {
    $$('[data-marquee]').forEach((track) => {
      const items = D.marquee.map((t) => `<span>${t}</span>`).join('');
      // Se duplica la lista para lograr el loop continuo sin cortes
      track.innerHTML = items + items;
    });
  }

  /* =================== Reveal on scroll ============================ */
  function initReveal() {
    const nodes = $$('.reveal');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    nodes.forEach((n) => io.observe(n));
  }
  // Permite observar nodos creados dinamicamente (shop, noticias, etc.)
  const revealObserver = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' })
    : null;

  function observe(node) {
    if (!node) return;
    if (revealObserver && node.classList.contains('reveal')) revealObserver.observe(node);
    else node.classList.add('is-in');
  }

  /* ======================= Toast =================================== */
  const toastIcons = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6L9 17l-5-5"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 8v5m0 3h.01"/><circle cx="12" cy="12" r="9"/></svg>'
  };

  function toast(title, message, type = 'ok') {
    let stack = $('#toastStack');
    if (!stack) {
      stack = el('div', { class: 'toast-stack', id: 'toastStack' });
      document.body.appendChild(stack);
    }
    const node = el('div', { class: `toast toast--${type}` },
      `<span class="toast__icon">${toastIcons[type] || toastIcons.info}</span>
       <div><b>${title}</b>${message ? `<span>${message}</span>` : ''}</div>`);
    stack.appendChild(node);
    setTimeout(() => {
      node.classList.add('is-out');
      setTimeout(() => node.remove(), 350);
    }, 3400);
  }

  /* ============== Patineta en SVG (producto y customizador) ======== */
  /* Dibuja una vista superior de la tabla armada. Las capas del setup
     (tabla, lija, ejes, ruedas) se reflejan en colores y graficos. */
  function deckSVG(state = {}, opts = {}) {
    const t = state.tabla || {};
    const l = state.lija || {};
    const e = state.ejes || {};
    const r = state.ruedas || {};
    const deckColor = t.color || '#1b2027';
    const gripColor = l.color || '#0c0e10';
    const gripOpacity = (l.id === 'lija-clr') ? 0.32 : 0.9;
    const truck = e.color || '#c8ced6';
    const wheel = r.color || '#e7e9ee';
    const graphic = t.graphic || 'neon';
    const id = opts.uid || ('d' + Math.random().toString(36).slice(2, 8));

    const graphicMarkup = {
      neon: `<path d="M96 250 L130 200 L164 250 L130 300 Z" fill="none" stroke="#22c55e" stroke-width="3"/>
             <path d="M104 330 L130 296 L156 330" fill="none" stroke="#4ade80" stroke-width="3"/>
             <text x="130" y="382" text-anchor="middle" font-family="Space Grotesk,Inter,sans-serif" font-size="19" font-weight="700" fill="#4ade80" letter-spacing="4">MONK</text>`,
      cruz: `<circle cx="130" cy="205" r="34" fill="none" stroke="#f59e0b" stroke-width="4"/>
             <path d="M96 205h68M130 171v68" stroke="#f59e0b" stroke-width="3"/>
             <text x="130" y="330" text-anchor="middle" font-family="Space Grotesk,Inter,sans-serif" font-size="15" font-weight="700" fill="#fcd34d" letter-spacing="2">SANTA CRUZ</text>`,
      baker: `<rect x="88" y="180" width="84" height="52" rx="10" fill="#ef4444"/>
              <text x="130" y="215" text-anchor="middle" font-family="Space Grotesk,Inter,sans-serif" font-size="22" font-weight="700" fill="#fff">B</text>
              <text x="130" y="330" text-anchor="middle" font-family="Space Grotesk,Inter,sans-serif" font-size="15" font-weight="700" fill="#fca5a5" letter-spacing="3">BAKER</text>`,
      monk: `<path d="M100 210h12l18 34 18-34h12v50h-12v-26l-18 30-18-30v26h-12z" fill="#4ade80"/>`
    }[graphic] || '';

    return `
      <svg viewBox="0 0 260 560" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" class="svg-deck" role="img" aria-label="Patineta StreetDeck armada" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${deckColor}"/>
            <stop offset="1" stop-color="#0a0c0f"/>
          </linearGradient>
          <radialGradient id="s-${id}" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stop-color="rgba(34,197,94,0.28)"/>
            <stop offset="1" stop-color="rgba(34,197,94,0)"/>
          </radialGradient>
        </defs>

        <!-- halo / sombra -->
        <ellipse cx="130" cy="500" rx="88" ry="20" fill="url(#s-${id})"/>

        <!-- ruedas (se asoman a los lados) -->
        <g>
          <circle cx="46" cy="170" r="21" fill="${wheel}" stroke="#5b6169" stroke-width="3"/>
          <circle cx="214" cy="170" r="21" fill="${wheel}" stroke="#5b6169" stroke-width="3"/>
          <circle cx="46" cy="392" r="21" fill="${wheel}" stroke="#5b6169" stroke-width="3"/>
          <circle cx="214" cy="392" r="21" fill="${wheel}" stroke="#5b6169" stroke-width="3"/>
        </g>

        <!-- ejes -->
        <rect x="44" y="166" width="172" height="9" rx="4.5" fill="${truck}"/>
        <rect x="44" y="388" width="172" height="9" rx="4.5" fill="${truck}"/>
        <rect x="106" y="152" width="48" height="36" rx="8" fill="${truck}" opacity="0.85"/>
        <rect x="106" y="374" width="48" height="36" rx="8" fill="${truck}" opacity="0.85"/>

        <!-- tabla (vista superior) -->
        <rect x="64" y="52" width="132" height="456" rx="66" fill="url(#g-${id})" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>

        <!-- grafico de la tabla (visible a traves de la lija) -->
        <g opacity="0.95">${graphicMarkup}</g>

        <!-- capa de lija -->
        <rect x="70" y="58" width="120" height="444" rx="60" fill="${gripColor}" opacity="${gripOpacity}"/>
        <rect x="70" y="58" width="120" height="444" rx="60" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1.5"/>
      </svg>`;
  }

  /* Mini deck para carrito / tablas del admin */
  function miniDeck(item = {}) {
    const color = item.color || '#1b2027';
    const grip = item.grip || '#0c0e10';
    return `
      <svg viewBox="0 0 60 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <rect x="12" y="8" width="36" height="114" rx="18" fill="${color}" stroke="rgba(255,255,255,0.15)"/>
        <rect x="16" y="12" width="28" height="106" rx="15" fill="${grip}" opacity="0.85"/>
        <rect x="13" y="38" width="34" height="4" rx="2" fill="#c8ced6"/>
        <rect x="13" y="88" width="34" height="4" rx="2" fill="#c8ced6"/>
        <circle cx="9" cy="40" r="4.5" fill="#e7e9ee"/><circle cx="51" cy="40" r="4.5" fill="#e7e9ee"/>
        <circle cx="9" cy="90" r="4.5" fill="#e7e9ee"/><circle cx="51" cy="90" r="4.5" fill="#e7e9ee"/>
      </svg>`;
  }

  /* ======================= Carrito (store) ========================= */
  const CART_KEY = 'streetdeck_cart';
  let cart = store.get(CART_KEY, []);

  function persist() {
    store.set(CART_KEY, cart);
    document.dispatchEvent(new CustomEvent('cart:change', { detail: { cart } }));
  }

  function cartCount() { return cart.reduce((n, i) => n + i.cantidad, 0); }
  function cartSubtotal() { return cart.reduce((n, i) => n + i.precio * i.cantidad, 0); }

  /* tipo: 'producto' | 'setup' */
  function addToCart(item) {
    const key = item.key;
    const found = cart.find((i) => i.key === key);
    if (found) found.cantidad += item.cantidad || 1;
    else cart.push(Object.assign({ cantidad: 1 }, item));
    persist();
    toast('Agregado al carrito', item.nombre, 'ok');
  }

  function removeFromCart(key) {
    cart = cart.filter((i) => i.key !== key);
    persist();
  }

  function setQty(key, qty) {
    const it = cart.find((i) => i.key === key);
    if (!it) return;
    it.cantidad = Math.max(1, qty);
    persist();
  }

  function clearCart() { cart = []; persist(); }

  /* ======================= Drawer del carrito ====================== */
  function initDrawer() {
    const drawer = $('#cartDrawer');
    const scrim = $('#cartScrim');
    if (!drawer) return;

    const open = () => { drawer.classList.add('is-open'); scrim && scrim.classList.add('is-open'); };
    const close = () => { drawer.classList.remove('is-open'); scrim && scrim.classList.remove('is-open'); };

    $$('[data-cart-open]').forEach((b) => b.addEventListener('click', open));
    $$('[data-cart-close]').forEach((b) => b.addEventListener('click', close));
    scrim && scrim.addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    // Nota: el contenido del drawer lo pinta cart.js (renderCartDrawer).
    //    // CONECTAR BACKEND: GET /api/carrito?usuarioId=  (cuando exista)
    window.SD.drawer = { open, close };
  }

  /* ======================= Chatbot Skate =========================== */
  function chatbotAnswer(text) {
    const q = text.toLowerCase();
    const num = (text.match(/\d([.,]\d)?/) || [])[0];
    const estatura = num ? parseFloat(String(num).replace(',', '.')) : null;

    // Medidas segun estatura/estilo
    if (/medida|talla|pulgada|estatura|alto|mido|ancho/.test(q)) {
      if (estatura && estatura > 2) {
        // Interpretamos como estatura en cm
        let rec = '8.0" a 8.25"';
        if (estatura < 165) rec = '7.75" a 8.0"';
        else if (estatura > 180) rec = '8.25" a 8.5"';
        return `Con ${estatura} cm te recomiendo una tabla de <b>${rec}</b>. ` +
          `Los pies quedan mejor centrados y ganas control en trucos. ` +
          `Combinemos ese ancho con ejes de ${rec.includes('8.5') ? '149 mm' : rec.includes('8.25') ? '147 mm' : '139 mm'}.`;
      }
      return `Para elegir tu medida: la tabla va del <b>7.75" al 8.5"</b> de ancho. ` +
        `Rangos rápidos → menos de 1.65 m: 7.75"-8.0"; entre 1.65 m y 1.80 m: 8.0"-8.25"; más de 1.80 m: 8.25"-8.5". ` +
        `Dime tu estatura en cm y tu estilo (street, park o cruiser) y te armo la recomendación exacta.`;
    }

    // Compatibilidad de piezas
    if (/compat|combin|ejes|trucks|rueda|rodamiento|armar/.test(q)) {
      return `Regla de oro de compatibilidad: el ancho del <b>eje</b> debe igualar el ancho de la <b>tabla</b>. ` +
        `Tabla 8.0" → ejes 139 mm; 8.25" → 147 mm; 8.5" → 149 mm. ` +
        `Para <b>ruedas</b>: 52-54 mm si haces street, 56-60 mm para park/cruiser. ` +
        `Los <b>rodamientos</b> son universales (ABEC 7 diarios, cerámicos para máximo rendimiento). ` +
        `Con eso quedan 100% compatibles.`;
    }

    // Recomendacion de setup
    if (/recomienda|recomend|setup|principiante|empiezo|arma/.test(q)) {
      return `Setup ideal para empezar: tabla 8.0" + lija negra + ejes 139 mm + ruedas 53 mm + rodamientos ABEC 7. ` +
        `Te lo dejamos <b>armado en taller</b> por $25.000 o te lo enviamos en piezas sueltas. ` +
        `Abre el <b>Customizador</b> y ármalo capa por capa con vista previa.`;
    }

    // Envios / pedidos
    if (/envi|pedido|estado|guia|recib|despach|taller/.test(q)) {
      return `Hacemos <b>envíos a toda Colombia</b> (2 a 5 días hábiles). ` +
        `Estados del pedido: <b>Recibido → En armado → Enviado</b>. ` +
        `Si pediste el armado en taller, el estado cambia a "En armado" mientras el equipo lo monta. ` +
        `Puedes consultarlo desde tu carrito o el panel administrador.`;
    }

    // Marcas / productos
    if (/marca|monk|santa|cruz|baker|independent|thunder|spitfire/.test(q)) {
      return `Trabajamos con <b>Monk, Santa Cruz, Baker, Independent, Thunder y Spitfire</b>. ` +
        `Decks y ropa Monk, gráficos clásicos de Santa Cruz, decks Baker, ejes Independent/Thunder y ruedas Spitfire. ` +
        `¿Quieres que te filtre el shop por alguna?`;
    }

    // Saludo / fallback
    if (/hola|buenas|hey|saludo/.test(q)) {
      return `¡Qué más, skater! 🛹 Soy el asistente de StreetDeck. Pregúntame por <b>medidas</b>, ` +
        `compatibilidad de piezas, recomendaciones de setup o el estado de un envío.`;
    }

    return `Puedo ayudarte con: <b>medidas según tu estatura</b>, <b>compatibilidad de piezas</b>, ` +
      `<b>recomendaciones de setup</b> y <b>estado de envíos</b>. ` +
      `Prueba con "¿qué tabla me sirve si mido 172?" o "¿son compatibles ejes 147 y tabla 8.25?".`;
  }

  function initChatbot() {
    const fab = $('#chatFab');
    const panel = $('#chatPanel');
    if (!fab || !panel) return;

    const body = $('#chatBody');
    const input = $('#chatInput');
    const send = $('#chatSend');

    const toggle = (force) => {
      const willOpen = force != null ? force : !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', willOpen);
      if (willOpen) setTimeout(() => input && input.focus(), 120);
    };
    fab.addEventListener('click', () => toggle());
    $('#chatClose') && $('#chatClose').addEventListener('click', () => toggle(false));

    const push = (text, who) => {
      body.appendChild(el('div', { class: `bubble ${who}` }, text));
      body.scrollTop = body.scrollHeight;
    };
    const typing = () => {
      const n = el('div', { class: 'bubble bot' }, '<span class="typing"><i></i><i></i><i></i></span>');
      body.appendChild(n); body.scrollTop = body.scrollHeight;
      return n;
    };
    const ask = (text) => {
      if (!text.trim()) return;
      push(text, 'me');
      const t = typing();
      setTimeout(() => { t.remove(); push(chatbotAnswer(text), 'bot'); }, 620);
    };

    send.addEventListener('click', () => { ask(input.value); input.value = ''; });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { ask(input.value); input.value = ''; } });
    $$('.chat-quick [data-q]').forEach((b) => b.addEventListener('click', () => ask(b.dataset.q)));
  }

  /* ======================= Nav (movil) ============================= */
  function initNav() {
    const burger = $('#burger');
    const links = $('#navLinks');
    if (burger && links) {
      burger.addEventListener('click', () => links.classList.toggle('is-open'));
      $$('.nav__link', links).forEach((l) => l.addEventListener('click', () => links.classList.remove('is-open')));
    }
  }

  /* ======================= Contador del carrito ==================== */
  function updateCartBadge() {
    const n = cartCount();
    $$('.cart-btn__count').forEach((b) => {
      b.textContent = n;
      b.classList.remove('is-bump');
      void b.offsetWidth; // reinicia la animacion
      b.classList.add('is-bump');
    });
  }

  document.addEventListener('cart:change', updateCartBadge);

  /* ======================= Boot ==================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initIntro();
    initMarquee();
    initReveal();
    initDrawer();
    initChatbot();
    initNav();
    updateCartBadge();
    document.dispatchEvent(new CustomEvent('sd:ready'));
  });

  /* ======================= API publica ============================= */
  window.SD = {
    $, $$, el, store, toast, observe,
    session, loadProductos,
    get products() { return productsCache; },
    deckSVG, miniDeck,
    cart: {
      get items() { return cart; },
      add: addToCart, remove: removeFromCart, setQty, clear: clearCart,
      count: cartCount, subtotal: cartSubtotal
    },
    chatbotAnswer
  };
})();
