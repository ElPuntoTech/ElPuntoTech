/* =========================================================
   ELPUNTOTECH - INTERFAZ GLOBAL (TEMA, SIDEBAR, NOTIFICACIONES Y PÁGINAS INFO)
   ========================================================= */

(function () {
  function actualizarIconosTema(esOscuro) {
    document.querySelectorAll('.boton-tema').forEach(function (btn) {
      const icono = btn.querySelector('i.material-icons');
      if (icono) {
        icono.textContent = esOscuro ? 'light_mode' : 'dark_mode';
      }
      btn.title = esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      btn.setAttribute('aria-label', btn.title);
    });
  }

  function iniciarTema() {
    actualizarIconosTema(document.documentElement.classList.contains('dark'));
    document.querySelectorAll('.boton-tema').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const esOscuro = document.documentElement.classList.toggle('dark');
        try {
          localStorage.setItem('theme', esOscuro ? 'dark' : 'light');
        } catch (e) {}
        actualizarIconosTema(esOscuro);
      });
    });
  }

  function mostrarNotificacion(mensaje, iconoNombre) {
    const anterior = document.querySelector('.toast-flotante-pos');
    if (anterior) anterior.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-flotante-pos';
    toast.innerHTML =
      '<i class="material-icons" style="color:var(--accent);font-size:1.2rem;">' +
      (iconoNombre || 'check_circle') +
      '</i><span>' +
      mensaje +
      '</span>';
    document.body.appendChild(toast);

    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 3200);
  }

  function iniciarMenuColapsable() {
    const sidebar = document.querySelector('.barra-lateral');
    if (!sidebar) return;

    sidebar
      .querySelectorAll('.item-nav-lateral, .boton-acordeon-lateral, .enlace-sub-lateral, .boton-salir-sidebar')
      .forEach(function (el) {
        const texto = el.querySelector('span');
        if (texto && !el.getAttribute('title')) {
          el.setAttribute('title', texto.textContent.trim());
        }
      });

    let btnToggle = document.getElementById('btn-toggle-sidebar');
    if (!btnToggle) {
      const wrapper = document.createElement('div');
      wrapper.className = 'contenedor-toggle-sidebar';
      btnToggle = document.createElement('button');
      btnToggle.type = 'button';
      btnToggle.className = 'boton-colapsar-menu';
      btnToggle.id = 'btn-toggle-sidebar';
      btnToggle.innerHTML = '<i class="material-icons" aria-hidden="true">menu_open</i>';
      wrapper.appendChild(btnToggle);

      const cabecera = sidebar.querySelector('.cabecera-sidebar');
      if (cabecera && cabecera.nextSibling) {
        sidebar.insertBefore(wrapper, cabecera.nextSibling);
      } else {
        sidebar.insertBefore(wrapper, sidebar.firstChild);
      }
    }

    function sincronizarEstadoSidebar(colapsado) {
      document.documentElement.classList.toggle('sidebar-colapsado', colapsado);
      const icono = btnToggle.querySelector('i.material-icons');
      if (icono) icono.textContent = colapsado ? 'menu' : 'menu_open';
      const titulo = colapsado ? 'Expandir menú lateral' : 'Colapsar menú lateral';
      btnToggle.title = titulo;
      btnToggle.setAttribute('aria-label', titulo);
      btnToggle.setAttribute('aria-expanded', String(!colapsado));
    }

    sincronizarEstadoSidebar(document.documentElement.classList.contains('sidebar-colapsado'));

    btnToggle.addEventListener('click', function () {
      const nuevoEstado = !document.documentElement.classList.contains('sidebar-colapsado');
      sincronizarEstadoSidebar(nuevoEstado);
      try {
        localStorage.setItem('elpuntotech_sidebar_colapsado', nuevoEstado ? '1' : '0');
      } catch (e) {}
    });
  }

  function iniciarPaginasInformativas() {
    // Acordeón "Información" en Sidebar
    const acordeonInfo = document.getElementById('bloque-info-lateral');
    const btnAcordeonInfo = document.getElementById('btn-acordeon-info');
    if (acordeonInfo && btnAcordeonInfo) {
      btnAcordeonInfo.addEventListener('click', function () {
        const abierto = acordeonInfo.classList.toggle('abierto');
        btnAcordeonInfo.setAttribute('aria-expanded', String(abierto));
      });
    }

    // Acordeón de Objetivos (Objetivos.html)
    document.querySelectorAll('.cabecera-objetivo-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = btn.closest('.item-objetivo-acordeon');
        if (!item) return;
        const estabaAbierto = item.classList.contains('abierto');
        document.querySelectorAll('.item-objetivo-acordeon').forEach(function (el) {
          el.classList.remove('abierto');
        });
        if (!estabaAbierto) {
          item.classList.add('abierto');
        }
      });
    });

    // Visor PDF (Avances.html)
    document.querySelectorAll('.btn-visor, .boton-visor').forEach(function (boton) {
      boton.addEventListener('click', function () {
        const visor = document.getElementById(boton.getAttribute('aria-controls'));
        if (!visor) return;
        const iframe = visor.querySelector('.visor-pdf-frame');
        const estabaAbierto = boton.getAttribute('aria-expanded') === 'true';

        if (!estabaAbierto && iframe && !iframe.getAttribute('src')) {
          iframe.setAttribute('src', iframe.dataset.src);
        }

        visor.hidden = estabaAbierto;
        boton.setAttribute('aria-expanded', String(!estabaAbierto));
        const icono = boton.querySelector('i.material-icons');
        const texto = boton.querySelector('.texto-boton');
        if (icono) icono.textContent = estabaAbierto ? 'visibility' : 'visibility_off';
        if (texto) texto.textContent = estabaAbierto ? 'Mostrar documento' : 'Ocultar documento';
        mostrarNotificacion(
          (estabaAbierto ? 'Ocultando ' : 'Mostrando ') + (boton.dataset.documento || 'documento'),
          'description'
        );
      });
    });

    // Formulario de Contacto (Contacto.html)
    const formContacto = document.getElementById('formulario-contacto');
    if (formContacto) {
      formContacto.addEventListener('submit', function (e) {
        e.preventDefault();
        const nombre = document.getElementById('nombre');
        const correo = document.getElementById('correo');
        const mensaje = document.getElementById('mensaje');
        const cajaExito = document.getElementById('mensaje-exito');

        let valido = true;
        ['error-nombre', 'error-correo', 'error-mensaje'].forEach(function (id) {
          const el = document.getElementById(id);
          if (el) el.textContent = '';
        });

        if (!nombre || nombre.value.trim().length < 3) {
          const err = document.getElementById('error-nombre');
          if (err) err.textContent = 'Ingresa tu nombre completo (mínimo 3 caracteres).';
          valido = false;
        }
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!correo || !regexCorreo.test(correo.value.trim())) {
          const err = document.getElementById('error-correo');
          if (err) err.textContent = 'Ingresa un correo electrónico válido.';
          valido = false;
        }
        if (!mensaje || mensaje.value.trim().length < 10) {
          const err = document.getElementById('error-mensaje');
          if (err) err.textContent = 'El mensaje debe tener al menos 10 caracteres.';
          valido = false;
        }

        if (!valido) return;

        if (cajaExito) {
          cajaExito.textContent =
            '¡Gracias, ' +
            nombre.value.trim() +
            '! Tu mensaje fue recibido por el equipo de ElPuntoTech.';
          cajaExito.style.display = 'block';
        }
        mostrarNotificacion('Mensaje enviado correctamente al equipo', 'send');
        formContacto.reset();
      });

      const btnLimpiarContacto = document.getElementById('boton-limpiar');
      if (btnLimpiarContacto) {
        btnLimpiarContacto.addEventListener('click', function () {
          formContacto.reset();
          ['error-nombre', 'error-correo', 'error-mensaje'].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.textContent = '';
          });
          const cajaExito = document.getElementById('mensaje-exito');
          if (cajaExito) cajaExito.style.display = 'none';
        });
      }
    }

    // Sincronizar chip de usuario en páginas secundarias
    const chipUserTopbar = document.getElementById('topbar-usuario-nombre');
    const chipRolTopbar = document.getElementById('topbar-usuario-rol');
    try {
      const sesionGuardada = JSON.parse(sessionStorage.getItem('elpuntotech_sesion') || 'null');
      if (sesionGuardada && chipUserTopbar && chipRolTopbar) {
        chipUserTopbar.textContent = sesionGuardada.nombre;
        chipRolTopbar.textContent = sesionGuardada.rol;
      }
    } catch (e) {}
  }

  window.mostrarNotificacionPOS = mostrarNotificacion;
  window.ElPuntoUI = {
    iniciarTema: iniciarTema,
    iniciarMenuColapsable: iniciarMenuColapsable,
    iniciarPaginasInformativas: iniciarPaginasInformativas,
    mostrarNotificacion: mostrarNotificacion
  };
})();
