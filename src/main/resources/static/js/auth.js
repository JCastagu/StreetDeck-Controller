/* =====================================================================
   StreetDeck · js/auth.js
   Acceso: pestañas Iniciar Sesión / Registrarse, selector de rol y envío
   real de formularios contra Spring Boot.

   Endpoints conectados:
     POST /api/auth/login     Body: { email, contrasena }   -> AuthResponse
     POST /api/auth/register  Body: { nombres, apellidos, email, contrasena, rol }

   AuthResponse = { success, message, userId, email, nombres, apellidos, rol }
   La sesión se guarda en localStorage (si "Mantener sesión iniciada") o
   en sessionStorage. La redirección depende del rol devuelto por el backend
   (admin -> admin.html, cliente/user -> catalogo.html).
   ===================================================================== */
(function () {
  'use strict';

  const { $, $$, toast, session } = window.SD;

  /* -------- Pestañas -------- */
  function initTabs() {
    $$('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.authTab;
        $$('[data-auth-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
        $('#panelLogin').classList.toggle('is-active', tab === 'login');
        $('#panelRegister').classList.toggle('is-active', tab === 'register');
      });
    });
  }

  /* -------- Selector de rol (cliente / admin) -------- */
  function initRolePicker() {
    const picker = $('#rolePicker');
    if (!picker) return;
    $$('.role-opt', picker).forEach((opt) => {
      opt.addEventListener('click', () => {
        $$('.role-opt', picker).forEach((o) => o.classList.toggle('is-active', o === opt));
        $('#regRol').value = opt.dataset.role;
      });
    });
  }

  /* -------- Mensajes de formulario -------- */
  function showMsg(id, text, type) {
    const node = $(id);
    node.textContent = text;
    node.className = `form-msg is-visible is-${type === 'ok' ? 'ok' : 'error'}`;
  }
  function hideMsg(id) { const n = $(id); if (n) n.className = 'form-msg'; }

  /* Normaliza el rol del backend a un destino de redirección */
  function homeFor(rol) {
    return String(rol || '').toLowerCase() === 'admin' ? 'admin.html' : 'catalogo.html';
  }

  /* Guarda la sesión (recordar = localStorage) y redirige según el rol */
  function saveSession(user, remember) {
    session.set({
      userId: user.userId,
      nombres: user.nombres,
      apellidos: user.apellidos,
      email: user.email,
      rol: user.rol
    }, remember);
    toast('Sesión iniciada', `Hola ${user.nombres || ''} 👋`, 'ok');
    setTimeout(() => { window.location.href = homeFor(user.rol); }, 700);
  }

  /* Lee el cuerpo de la respuesta aunque no sea JSON válido */
  async function parseBody(res) {
    try { return await res.json(); } catch (e) { return null; }
  }
  function messageForStatus(status, data) {
    if (data && data.message) return data.message;
    if (status === 400) return 'Datos inválidos. Revisa el formulario.';
    if (status === 401) return 'Credenciales inválidas.';
    if (status === 403) return 'No tienes permisos para esta acción.';
    if (status === 409) return 'El recurso ya existe.';
    if (status >= 500) return 'Error en el servidor. Intenta de nuevo.';
    return 'No se pudo completar la operación.';
  }

  /* -------- Login -------- */
  function initLogin() {
    const form = $('#formLogin');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideMsg('#loginMsg');

      const email = $('#loginEmail').value.trim();
      const contrasena = $('#loginPass').value;
      const remember = $('#rememberMe') ? $('#rememberMe').checked : true;

      if (!email || !contrasena) {
        showMsg('#loginMsg', 'Completa correo y contraseña.', 'error');
        return;
      }

      const btn = $('#loginBtn');
      btn.disabled = true;
      btn.textContent = 'Validando…';

      /* POST /api/auth/login  ->  200 (éxito) / 401 (credenciales) / 400 / 500 */
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email, contrasena })
        });
        const data = await parseBody(res);

        if (res.ok && data && data.success) {
          saveSession(data, remember);
        } else {
          const msg = messageForStatus(res.status, data);
          showMsg('#loginMsg', msg, 'error');
          toast('No se pudo ingresar', msg, 'error');
        }
      } catch (err) {
        showMsg('#loginMsg', 'No se pudo conectar con el servidor. Verifica que Spring Boot esté en ejecución.', 'error');
        toast('Servidor no disponible', 'Revisa que el backend esté corriendo.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Entrar a StreetDeck';
      }
    });
  }

  /* -------- Registro -------- */
  function initRegister() {
    const form = $('#formRegister');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideMsg('#registerMsg');

      const payload = {
        nombres: $('#regNombres').value.trim(),
        apellidos: $('#regApellidos').value.trim(),
        email: $('#regEmail').value.trim(),
        contrasena: $('#regPass').value,
        rol: $('#regRol').value
      };

      if (!payload.nombres || !payload.apellidos || !payload.email || !payload.contrasena) {
        showMsg('#registerMsg', 'Completa todos los campos.', 'error');
        return;
      }
      if (payload.contrasena.length < 6) {
        showMsg('#registerMsg', 'La contraseña debe tener al menos 6 caracteres.', 'error');
        return;
      }
      if ($('#regTerms') && !$('#regTerms').checked) {
        showMsg('#registerMsg', 'Debes aceptar los términos.', 'error');
        return;
      }

      const btn = $('#registerBtn');
      btn.disabled = true;
      btn.textContent = 'Creando cuenta…';

      /* POST /api/auth/register  ->  201 (éxito) / 400 (email duplicado o datos inválidos) / 500 */
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await parseBody(res);

        if ((res.ok || res.status === 201) && data && data.success) {
          saveSession(data, true);
        } else {
          const msg = messageForStatus(res.status, data);
          showMsg('#registerMsg', msg, 'error');
          toast('No se pudo crear la cuenta', msg, 'error');
        }
      } catch (err) {
        showMsg('#registerMsg', 'No se pudo conectar con el servidor. Verifica que Spring Boot esté en ejecución.', 'error');
        toast('Servidor no disponible', 'Revisa que el backend esté corriendo.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Crear mi cuenta';
      }
    });
  }

  /* Si ya hay sesión, ir directo al panel correspondiente */
  function initAlreadyLogged() {
    const user = session.get();
    if (user) window.location.replace(homeFor(user.rol));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAlreadyLogged();
    initTabs();
    initRolePicker();
    initLogin();
    initRegister();
  });
})();
