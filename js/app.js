/* =========================================================
   ELPUNTOTECH - LÓGICA DE INTERFAZ PC, LOGIN DEMO Y MÓDULOS POS
   ========================================================= */

(function () {
  // 1. Control de Tema Oscuro / Claro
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

  // Toast ligero propio
  function mostrarNotificacion(mensaje, iconoNombre) {
    const anterior = document.querySelector('.toast-flotante-pos');
    if (anterior) anterior.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-flotante-pos';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.setAttribute('aria-atomic', 'true');
    const icono = document.createElement('i');
    icono.className = 'material-icons';
    icono.setAttribute('aria-hidden', 'true');
    icono.textContent = iconoNombre || 'check_circle';
    const texto = document.createElement('span');
    texto.textContent = mensaje;
    toast.appendChild(icono);
    toast.appendChild(texto);
    document.body.appendChild(toast);

    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 3200);
  }
  function confirmarAccionPOS(opciones) {
    return new Promise(function (resolve) {
      const anterior = document.getElementById('modal-confirmacion-pos');
      if (anterior) anterior.remove();

      const titulo = (opciones && opciones.titulo) || 'Confirmar eliminación';
      const mensaje = (opciones && opciones.mensaje) || '¿Estás seguro de que deseas eliminar este registro?';
      const detalle = (opciones && opciones.detalle) || 'Esta acción no se puede deshacer.';
      const textoConfirmar = (opciones && opciones.textoConfirmar) || 'Sí, eliminar';

      const overlay = document.createElement('div');
      overlay.id = 'modal-confirmacion-pos';
      overlay.className = 'overlay-modal-pos';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'titulo-modal-confirmar');

      overlay.innerHTML =
        '<div class="tarjeta-modal-pos" style="max-width:430px;">' +
          '<div class="cabecera-modal-pos">' +
            '<div style="display:flex;align-items:center;gap:0.65rem;">' +
              '<div class="icono-item-pos" style="width:36px;height:36px;color:#ef4444;">' +
                '<i class="material-icons" aria-hidden="true">warning</i>' +
              '</div>' +
              '<div>' +
                '<h3 id="titulo-modal-confirmar" style="margin:0;font-size:1.05rem;color:var(--text-primary);">' + titulo + '</h3>' +
                '<span style="font-size:0.78rem;color:var(--text-secondary);">Confirmación requerida</span>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="boton-cerrar-modal" data-confirm-cancel title="Cerrar" aria-label="Cerrar">' +
              '<i class="material-icons" style="font-size:1.15rem;" aria-hidden="true">close</i>' +
            '</button>' +
          '</div>' +
          '<div class="cuerpo-modal-pos">' +
            '<p style="margin:0;font-size:0.95rem;color:var(--text-primary);line-height:1.5;">' + mensaje + '</p>' +
            '<p style="margin:0;font-size:0.83rem;color:var(--text-secondary);">' + detalle + '</p>' +
            '<div class="pie-modal-pos" style="margin:0.5rem -1.4rem -1.35rem;justify-content:flex-end;gap:0.5rem;">' +
              '<button type="button" class="btn-pos-secundario btn-pos-sm" data-confirm-cancel>Cancelar</button>' +
              '<button type="button" class="btn-pos-primario btn-pos-sm" data-confirm-ok style="background:#ef4444;border-color:#ef4444;color:#ffffff;">' +
                '<i class="material-icons" style="font-size:1rem;" aria-hidden="true">delete</i>' +
                '<span>' + textoConfirmar + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      function cerrar(resultado) {
        document.removeEventListener('keydown', onKeyDown);
        if (overlay.parentNode) overlay.remove();
        resolve(resultado);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') cerrar(false);
      }

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) cerrar(false);
      });

      overlay.querySelectorAll('[data-confirm-cancel]').forEach(function (btn) {
        btn.addEventListener('click', function () { cerrar(false); });
      });

      const btnOk = overlay.querySelector('[data-confirm-ok]');
      if (btnOk) {
        btnOk.addEventListener('click', function () { cerrar(true); });
      }

      document.addEventListener('keydown', onKeyDown);
      document.body.appendChild(overlay);
      if (btnOk) btnOk.focus();
    });
  }
  window.mostrarNotificacionPOS = mostrarNotificacion;

  document.addEventListener('DOMContentLoaded', function () {
    iniciarTema();

    // --- PWA: service worker (solo http/https) + prompt de instalación ---
    if ('serviceWorker' in navigator && window.location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
    let instalacionAppDiferida = null;
    const btnInstalarApp = document.getElementById('btn-instalar-app');
    const esStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    window.addEventListener('beforeinstallprompt', function (evento) {
      evento.preventDefault();
      instalacionAppDiferida = evento;
      if (btnInstalarApp && !esStandalone) btnInstalarApp.classList.remove('oculto');
    });
    window.addEventListener('appinstalled', function () {
      instalacionAppDiferida = null;
      if (btnInstalarApp) btnInstalarApp.classList.add('oculto');
      mostrarNotificacion('ElPuntoTech instalada en este dispositivo', 'install_mobile');
    });
    if (btnInstalarApp) {
      btnInstalarApp.addEventListener('click', async function () {
        if (!instalacionAppDiferida) {
          mostrarNotificacion('En Chrome: menú ⋮ → «Instalar aplicación» para instalar ElPuntoTech.', 'info');
          return;
        }
        instalacionAppDiferida.prompt();
        try { await instalacionAppDiferida.userChoice; } catch (e) {}
        instalacionAppDiferida = null;
        btnInstalarApp.classList.add('oculto');
      });
    }

    function iniciarAyudasAccesibilidad() {
      const raices = document.documentElement;
      const mains = Array.from(document.querySelectorAll('main'));
      mains.forEach(function (main, indice) {
        if (!main.id) main.id = indice === 0 ? 'contenido-principal' : 'contenido-principal-' + indice;
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      });

      const enlaceSaltar = document.createElement('a');
      enlaceSaltar.className = 'enlace-saltar-contenido';
      enlaceSaltar.href = '#contenido-principal';
      enlaceSaltar.textContent = 'Saltar al contenido principal';
      enlaceSaltar.addEventListener('click', function (evento) {
        evento.preventDefault();
        const principalVisible =
          document.querySelector('.layout-app-pc:not(.oculto) main') ||
          document.querySelector('#pantalla-login') ||
          document.querySelector('main');
        if (!principalVisible) return;
        if (principalVisible.id) {
          enlaceSaltar.href = '#' + principalVisible.id;
        }
        principalVisible.focus();
        principalVisible.scrollIntoView({ block: 'start' });
      });
      document.body.insertBefore(enlaceSaltar, document.body.firstChild);

      const contenedor = document.createElement('div');
      contenedor.className = 'herramientas-accesibilidad';
      contenedor.innerHTML =
        '<button type="button" class="boton-accesibilidad-flotante" aria-label="Abrir herramientas de accesibilidad y ayuda" aria-expanded="false" aria-controls="panel-accesibilidad">' +
        '<i class="material-icons" aria-hidden="true">accessibility_new</i>' +
        '<span class="tooltip-accesibilidad-flotante" aria-hidden="true">Accesibilidad y ayuda</span>' +
        '</button>' +
        '<section class="panel-accesibilidad" id="panel-accesibilidad" aria-labelledby="titulo-panel-accesibilidad" hidden>' +
        '<div class="encabezado-panel-accesibilidad">' +
        '<h2 id="titulo-panel-accesibilidad">Accesibilidad y ayuda</h2>' +
        '<button type="button" class="boton-cerrar-accesibilidad" aria-label="Cerrar herramientas de accesibilidad">' +
        '<i class="material-icons" aria-hidden="true">close</i></button>' +
        '</div>' +
        '<p class="texto-ayuda-accesibilidad">Ajusta la presentación a tu preferencia. Estos cambios se conservan en este navegador.</p>' +
        '<div class="controles-tamano-texto" role="group" aria-label="Tamaño del texto">' +
        '<span>Tamaño del texto</span>' +
        '<div><button type="button" data-a11y-tamano="-1" aria-label="Disminuir tamaño del texto">A−</button>' +
        '<output id="valor-tamano-accesibilidad" aria-live="polite">Normal</output>' +
        '<button type="button" data-a11y-tamano="1" aria-label="Aumentar tamaño del texto">A+</button></div>' +
        '</div>' +
        '<div class="opciones-accesibilidad">' +
        '<button type="button" data-a11y-opcion="contraste" aria-pressed="false">Alto contraste</button>' +
        '<button type="button" data-a11y-opcion="enlaces" aria-pressed="false">Subrayar enlaces</button>' +
        '<button type="button" data-a11y-opcion="movimiento" aria-pressed="false">Reducir movimiento</button>' +
        '</div>' +
        '<button type="button" class="boton-restablecer-accesibilidad">Restablecer ajustes</button>' +
        '<div class="ayuda-teclado-accesibilidad">' +
        '<h3>Ayuda de teclado</h3>' +
        '<ul><li><kbd>Tab</kbd> y <kbd>Mayús</kbd> + <kbd>Tab</kbd>: recorrer controles.</li>' +
        '<li><kbd>Enter</kbd> o <kbd>Espacio</kbd>: activar el control enfocado.</li>' +
        '<li><kbd>Esc</kbd>: cerrar este panel o ventanas abiertas.</li>' +
        '<li>Usa <kbd>Ctrl</kbd> + <kbd>+</kbd>/<kbd>−</kbd> para ampliar o reducir la página.</li></ul>' +
        '<a href="Accesibilidad.html">Ver información de accesibilidad del proyecto</a>' +
        '</div></section>';
      document.body.appendChild(contenedor);

      const anuncioAccesible = document.createElement('div');
      anuncioAccesible.className = 'texto-solo-lector';
      anuncioAccesible.setAttribute('role', 'status');
      anuncioAccesible.setAttribute('aria-live', 'polite');
      anuncioAccesible.setAttribute('aria-atomic', 'true');
      document.body.appendChild(anuncioAccesible);
      window.anunciarAccesibilidadPOS = function (mensaje) {
        anuncioAccesible.textContent = '';
        window.setTimeout(function () {
          anuncioAccesible.textContent = mensaje;
        }, 50);
      };

      const botonPanel = contenedor.querySelector('.boton-accesibilidad-flotante');
      const panel = contenedor.querySelector('.panel-accesibilidad');
      const botonCerrar = contenedor.querySelector('.boton-cerrar-accesibilidad');
      const salidaTamano = contenedor.querySelector('#valor-tamano-accesibilidad');
      const tamanos = ['normal', 'grande', 'muy-grande'];
      const etiquetasTamanos = ['Normal', 'Grande', 'Muy grande'];
      const opciones = {
        contraste: 'a11y-alto-contraste',
        enlaces: 'a11y-enlaces-subrayados',
        movimiento: 'a11y-reducir-movimiento'
      };
      let indiceTamano = 0;
      try {
        const ajustesGuardados = JSON.parse(
          localStorage.getItem('elpuntotech_accesibilidad') || '{}'
        );
        indiceTamano = Math.max(0, Math.min(2, Number(ajustesGuardados.tamano) || 0));
        Object.keys(opciones).forEach(function (clave) {
          raices.classList.toggle(opciones[clave], ajustesGuardados[clave] === true);
        });
      } catch (e) {}

      function guardarAjustes() {
        try {
          const ajustes = { tamano: indiceTamano };
          Object.keys(opciones).forEach(function (clave) {
            ajustes[clave] = raices.classList.contains(opciones[clave]);
          });
          localStorage.setItem('elpuntotech_accesibilidad', JSON.stringify(ajustes));
        } catch (e) {}
      }

      function sincronizarControles() {
        tamanos.forEach(function (clase) {
          raices.classList.remove('a11y-texto-' + clase);
        });
        if (indiceTamano > 0) {
          raices.classList.add('a11y-texto-' + tamanos[indiceTamano]);
        }
        salidaTamano.textContent = etiquetasTamanos[indiceTamano];
        contenedor.querySelectorAll('[data-a11y-opcion]').forEach(function (boton) {
          const clave = boton.dataset.a11yOpcion;
          boton.setAttribute(
            'aria-pressed',
            String(raices.classList.contains(opciones[clave]))
          );
        });
        contenedor.querySelector('[data-a11y-tamano="-1"]').disabled = indiceTamano === 0;
        contenedor.querySelector('[data-a11y-tamano="1"]').disabled = indiceTamano === 2;
      }

      function cerrarPanel(devolverFoco) {
        panel.hidden = true;
        botonPanel.setAttribute('aria-expanded', 'false');
        botonPanel.setAttribute('aria-label', 'Abrir herramientas de accesibilidad y ayuda');
        if (devolverFoco) botonPanel.focus();
      }

      botonPanel.addEventListener('click', function () {
        const abrir = panel.hidden;
        panel.hidden = !abrir;
        botonPanel.setAttribute('aria-expanded', String(abrir));
        botonPanel.setAttribute(
          'aria-label',
          abrir ? 'Cerrar herramientas de accesibilidad y ayuda' : 'Abrir herramientas de accesibilidad y ayuda'
        );
        if (abrir) botonCerrar.focus();
      });
      botonCerrar.addEventListener('click', function () {
        cerrarPanel(true);
      });
      contenedor.querySelectorAll('[data-a11y-tamano]').forEach(function (boton) {
        boton.addEventListener('click', function () {
          indiceTamano = Math.max(
            0,
            Math.min(2, indiceTamano + Number(boton.dataset.a11yTamano))
          );
          sincronizarControles();
          guardarAjustes();
        });
      });
      contenedor.querySelectorAll('[data-a11y-opcion]').forEach(function (boton) {
        boton.addEventListener('click', function () {
          const clase = opciones[boton.dataset.a11yOpcion];
          raices.classList.toggle(clase);
          sincronizarControles();
          guardarAjustes();
        });
      });
      contenedor.querySelector('.boton-restablecer-accesibilidad').addEventListener(
        'click',
        function () {
          indiceTamano = 0;
          Object.keys(opciones).forEach(function (clave) {
            raices.classList.remove(opciones[clave]);
          });
          sincronizarControles();
          guardarAjustes();
        }
      );
      document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape' && !panel.hidden) {
          cerrarPanel(true);
        }
      });
      sincronizarControles();
    }

    iniciarAyudasAccesibilidad();

    // 1.1 Menú lateral colapsable ubicado entre el logo e Inicio (en index.html y páginas secundarias)
    function iniciarMenuColapsable() {
      const sidebar = document.querySelector('.barra-lateral');
      if (!sidebar) return;

      // Tooltips automáticos en los ítems cuando el menú está colapsado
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
    iniciarMenuColapsable();

    // 2. Desplegable "Información" en el Sidebar Lateral (NO en el header)
    const acordeonInfo = document.getElementById('bloque-info-lateral');
    const btnAcordeonInfo = document.getElementById('btn-acordeon-info');
    if (acordeonInfo && btnAcordeonInfo) {
      const submenuInfo = acordeonInfo.querySelector('.submenu-lateral');
      if (submenuInfo) {
        if (!submenuInfo.id) submenuInfo.id = 'submenu-info-lateral';
        btnAcordeonInfo.setAttribute('aria-controls', submenuInfo.id);
      }
      btnAcordeonInfo.addEventListener('click', function () {
        const abierto = acordeonInfo.classList.toggle('abierto');
        btnAcordeonInfo.setAttribute('aria-expanded', String(abierto));
      });
    }

    // 3. Acordeón de Objetivos (Objetivos.html)
    document.querySelectorAll('.cabecera-objetivo-btn').forEach(function (btn, indice) {
      const item = btn.closest('.item-objetivo-acordeon');
      const panelObjetivo = item && item.querySelector('.cuerpo-objetivo-panel');
      if (panelObjetivo) {
        if (!panelObjetivo.id) panelObjetivo.id = 'panel-objetivo-' + (indice + 1);
        btn.setAttribute('aria-controls', panelObjetivo.id);
        btn.setAttribute('aria-expanded', String(item.classList.contains('abierto')));
      }
      const icono = btn.querySelector('.material-icons');
      if (icono) icono.setAttribute('aria-hidden', 'true');

      btn.addEventListener('click', function () {
        const elemento = btn.closest('.item-objetivo-acordeon');
        if (!elemento) return;
        const estabaAbierto = elemento.classList.contains('abierto');
        document.querySelectorAll('.item-objetivo-acordeon').forEach(function (el) {
          el.classList.remove('abierto');
          const boton = el.querySelector('.cabecera-objetivo-btn');
          if (boton) boton.setAttribute('aria-expanded', 'false');
        });
        if (!estabaAbierto) {
          elemento.classList.add('abierto');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // 4. Visor PDF en Avances.html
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

    // 5. Formulario de Contacto (Contacto.html)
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

    // 6. Actualizar badge de usuario en Topbar en páginas secundarias
    const chipUserTopbar = document.getElementById('topbar-usuario-nombre');
    const chipRolTopbar = document.getElementById('topbar-usuario-rol');
    try {
      const sesionGuardada = JSON.parse(sessionStorage.getItem('elpuntotech_sesion') || 'null');
      if (sesionGuardada && chipUserTopbar && chipRolTopbar) {
        chipUserTopbar.textContent = sesionGuardada.nombre;
        chipRolTopbar.textContent = sesionGuardada.rol;
      }
    } catch (e) {}

    // =========================================================
    // 7. LÓGICA COMPLETA DEL SISTEMA POS EN INDEX.HTML
    // =========================================================
    const pantallaLogin = document.getElementById('pantalla-login');
    const appPC = document.getElementById('app-pc');
    if (!pantallaLogin || !appPC) return;

    const STORAGE_KEY_ROLES = 'elpuntotech_roles_v1';
    const STORAGE_KEY_COLABORADORES = 'elpuntotech_colaboradores_v1';
    const STORAGE_KEY_TURNOS = 'elpuntotech_turnos_v1';

    const ROLES_DEFAULT = [
      {
        id: 'rol-caja',
        nombre: 'Empleado de Caja',
        descripcion: 'Operación de mostrador, ventas y consulta de catálogo.',
        sistema: true,
        permisos: {
          facturacion: true,
          inventario: false,
          directorio: true,
          reportes: false,
          personal: false
        }
      },
      {
        id: 'rol-admin',
        nombre: 'Administrador',
        descripcion: 'Gestión completa de inventario, proveedores y personal.',
        sistema: true,
        permisos: {
          facturacion: true,
          inventario: true,
          directorio: true,
          reportes: false,
          personal: true
        }
      },
      {
        id: 'rol-gerente',
        nombre: 'Gerente',
        descripcion: 'Control total del sistema, DIAN, reportes y auditoría.',
        sistema: true,
        permisos: {
          facturacion: true,
          inventario: true,
          directorio: true,
          reportes: true,
          personal: true
        }
      }
    ];

    const COLABORADORES_DEFAULT = [
      {
        id: 'col-1',
        usuario: 'caja.mostrador01',
        clave: '1234',
        nombre: 'Mostrador 01',
        documento: 'CC 1.116.201.410',
        cargo: 'Cajero de Mostrador',
        fechaIngreso: '2025-03-03',
        fotoDataUrl: '',
        descripcion: 'Cajero de mostrador, turno habitual de día.',
        rolId: 'rol-caja',
        estado: 'activo'
      },
      {
        id: 'col-2',
        usuario: 'admin.elpuntotech',
        clave: '1234',
        nombre: 'Admin Sistema',
        documento: 'CC 1.116.318.902',
        cargo: 'Administrador POS',
        fechaIngreso: '2025-01-15',
        fotoDataUrl: '',
        descripcion: 'Administra inventario, proveedores y personal.',
        rolId: 'rol-admin',
        estado: 'activo'
      },
      {
        id: 'col-3',
        usuario: 'gerencia.general',
        clave: '1234',
        nombre: 'Gerencia General',
        documento: 'CC 94.328.115',
        cargo: 'Gerente General',
        fechaIngreso: '2024-11-04',
        fotoDataUrl: '',
        descripcion: 'Control total del sistema, reportes y analíticas.',
        rolId: 'rol-gerente',
        estado: 'activo'
      }
    ];

    function leerStorageArray(clave, fallback) {
      try {
        const raw = localStorage.getItem(clave);
        const parsed = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) && parsed.length ? parsed : fallback.slice();
      } catch (e) {
        return fallback.slice();
      }
    }

    let rolesSistema = leerStorageArray(STORAGE_KEY_ROLES, ROLES_DEFAULT);
    let colaboradoresSistema = leerStorageArray(STORAGE_KEY_COLABORADORES, COLABORADORES_DEFAULT);
    let estadoTurnos = (function () {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_TURNOS);
        return raw ? JSON.parse(raw) : { turnoActivo: null, historial: [] };
      } catch (e) {
        return { turnoActivo: null, historial: [] };
      }
    })();

    function guardarRolesYColaboradores() {
      try {
        localStorage.setItem(STORAGE_KEY_ROLES, JSON.stringify(rolesSistema));
        localStorage.setItem(STORAGE_KEY_COLABORADORES, JSON.stringify(colaboradoresSistema));
      } catch (e) {}
    }

    function guardarEstadoTurnos() {
      try {
        localStorage.setItem(STORAGE_KEY_TURNOS, JSON.stringify(estadoTurnos));
      } catch (e) {}
    }

    function obtenerRolPorId(rolId) {
      return (
        rolesSistema.find(function (r) {
          return r.id === rolId;
        }) || rolesSistema[0]
      );
    }

    function resumirPermisosTexto(permisos) {
      const partes = [];
      if (permisos.facturacion) partes.push('Facturación');
      if (permisos.inventario) partes.push('Inventario');
      if (permisos.directorio) partes.push('Directorio');
      if (permisos.reportes) partes.push('DIAN/Reportes');
      if (permisos.personal) partes.push('Roles/Turnos');
      return partes.length ? partes.join(' · ') : 'Solo consulta';
    }

    function construirMapaCuentasActivas() {
      const mapa = {};
      colaboradoresSistema.forEach(function (col) {
        if (col.estado !== 'activo') return;
        const rolObj = obtenerRolPorId(col.rolId);
        mapa[col.usuario.toLowerCase()] = {
          id: col.id,
          usuario: col.usuario,
          clave: col.clave,
          nombre: col.nombre,
          documento: col.documento,
          cargo: col.cargo,
          rolId: rolObj.id,
          rol: rolObj.nombre,
          permisosObj: rolObj.permisos,
          permisos: resumirPermisosTexto(rolObj.permisos)
        };
      });
      return mapa;
    }

    function renderizarTablaLoginDemo() {
      const tbodyLogin = document.querySelector('.tarjeta-tabla-demo tbody');
      const badgeRolesLogin = document.querySelector('.cabecera-tabla-demo .badge-mono');
      if (!tbodyLogin) return;

      const activos = colaboradoresSistema.filter(function (c) {
        return c.estado === 'activo';
      });
      if (badgeRolesLogin) {
        badgeRolesLogin.textContent = activos.length + ' CUENTAS ACTIVAS';
      }

      tbodyLogin.innerHTML = activos
        .map(function (col) {
          const rolObj = obtenerRolPorId(col.rolId);
          return (
            '<tr>' +
            '<td><strong style="color:var(--text-primary);">' +
            escaparHTML(rolObj.nombre) +
            '</strong><span style="display:block;font-size:0.76rem;color:var(--text-secondary);">' +
            escaparHTML(col.nombre) +
            '</span></td>' +
            '<td class="celda-codigo">' +
            escaparHTML(col.usuario) +
            '</td>' +
            '<td class="celda-codigo">' +
            escaparHTML(col.clave) +
            '</td>' +
            '<td>' +
            escaparHTML(resumirPermisosTexto(rolObj.permisos)) +
            '</td>' +
            '<td><div class="acciones-celda-demo">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-demo-rellenar="' +
            escaparHTML(col.usuario) +
            '">Rellenar</button>' +
            '<button type="button" class="btn-pos-primario btn-pos-sm" data-demo-entrar="' +
            escaparHTML(col.usuario) +
            '">Entrar</button>' +
            '</div></td>' +
            '</tr>'
          );
        })
        .join('');

      tbodyLogin.querySelectorAll('[data-demo-rellenar]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const cuentas = construirMapaCuentasActivas();
          const cuenta = cuentas[btn.dataset.demoRellenar.toLowerCase()];
          if (!cuenta) return;
          document.getElementById('login-usuario').value = cuenta.usuario;
          document.getElementById('login-clave').value = cuenta.clave;
          const alerta = document.getElementById('alerta-login-error');
          if (alerta) alerta.classList.remove('visible');
          mostrarNotificacion('Credenciales cargadas: ' + cuenta.rol, 'person');
        });
      });

      tbodyLogin.querySelectorAll('[data-demo-entrar]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const cuentas = construirMapaCuentasActivas();
          const cuenta = cuentas[btn.dataset.demoEntrar.toLowerCase()];
          if (!cuenta) return;
          entrarAlSistema(cuenta);
          mostrarNotificacion('Bienvenido (' + cuenta.rol + ')', 'verified_user');
        });
      });
    }

    const PRODUCTOS_INICIALES = [
      {
        id: 'SKU-EL-101',
        nombre: 'Kit Desarrollo ESP32 Wi-Fi + BT',
        categoria: 'Microcontroladores',
        precio: 42000,
        stock: 28,
        icono: 'memory',
        descripcion: 'Placa dual-core con módulo inalámbrico integrado y cable USB de programación.'
      },
      {
        id: 'SKU-EL-204',
        nombre: 'Multímetro Digital True-RMS',
        categoria: 'Instrumentación',
        precio: 135000,
        stock: 14,
        icono: 'speed',
        descripcion: 'Medición precisa AC/DC, corriente, resistencia, continuidad y capacitancia.'
      },
      {
        id: 'SKU-EL-309',
        nombre: 'Estación de Soldadura 60W',
        categoria: 'Herramientas',
        precio: 189000,
        stock: 9,
        icono: 'precision_manufacturing',
        descripcion: 'Control regulable de temperatura, soporte metálico y puntas intercambiables.'
      },
      {
        id: 'SKU-EL-412',
        nombre: 'Fuente DC Regulable 30V 5A',
        categoria: 'Laboratorio',
        precio: 320000,
        stock: 6,
        icono: 'electrical_services',
        descripcion: 'Fuente de laboratorio de alta estabilidad con pantalla digital y protección.'
      },
      {
        id: 'SKU-EL-518',
        nombre: 'Kit Protoboard 830 Puntos + Jumpers',
        categoria: 'Prototipado',
        precio: 26500,
        stock: 45,
        icono: 'developer_board',
        descripcion: 'Protoboard sin soldadura con fuente 5V/3.3V y 65 cables macho-macho.'
      },
      {
        id: 'SKU-EL-625',
        nombre: 'Osciloscopio Digital Portátil 100MHz',
        categoria: 'Instrumentación',
        precio: 485000,
        stock: 4,
        icono: 'show_chart',
        descripcion: 'Pantalla TFT a color, sonda 10x incluida y captura de formas de onda en tiempo real.'
      },
      {
        id: 'SKU-EL-701',
        nombre: 'Resistencia axial 1/4 W',
        categoria: 'Componentes',
        tipoComponente: 'resistencia',
        precio: 200,
        stock: 120,
        icono: 'settings_input_component',
        descripcion: 'Resistencias axiales con precio común y existencias controladas por valor y tolerancia.',
        variantes: [
          { id: 'SKU-EL-701-V1', valor: '1 kΩ', tolerancia: '±5%', stock: 50 },
          { id: 'SKU-EL-701-V2', valor: '10 kΩ', tolerancia: '±5%', stock: 50 },
          { id: 'SKU-EL-701-V3', valor: '10 kΩ', tolerancia: '±1%', stock: 20 }
        ]
      }
    ];

    let productos = PRODUCTOS_INICIALES.slice();
    let carritoFactura = [];
    let descuentoTipo = 'porcentaje'; // 'porcentaje' | 'fijo'
    let descuentoValor = 0;
    let descuentoMotivo = '';
    let consecutivoFactura = 101;
    let ventasHoyTotal = 0;
    let facturasHoyCount = 0;

    // --- Registro persistente de facturas (Analíticas) ---
    // Se siembran facturas demo recientes la primera vez para que las
    // gráficas y el ranking tengan datos; luego el registro es el real
    // de lo vendido/anulado en este navegador (localStorage).
    const STORAGE_KEY_FACTURAS = 'elpuntotech_facturas_v1';
    let facturasRegistradas = (function () {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_FACTURAS);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
      const porId = {};
      PRODUCTOS_INICIALES.forEach(function (p) { porId[p.id] = p; });
      function itemDemo(productoId, cantidad, detalleVariante) {
        const p = porId[productoId];
        return {
          id: productoId,
          productoId: productoId,
          varianteId: null,
          nombre: p.nombre,
          detalleVariante: detalleVariante || '',
          precio: p.precio,
          cantidad: cantidad
        };
      }
      function haceDias(dias, hora, minuto) {
        const f = new Date();
        f.setDate(f.getDate() - dias);
        f.setHours(hora, minuto || 0, 0, 0);
        return f.toISOString();
      }
      const clientesDemo = [
        { nombre: 'Ingeniería ValleTech S.A.S.', documento: '901.442.810-3' },
        { nombre: 'Carlos Andrés Mejía (Mayorista)', documento: '1.116.245.890' },
        { nombre: 'Consumidor Final', documento: '222222222222' }
      ];
      function facturaDemo(consecutivo, dias, hora, clienteIdx, items, metodo, descuentoMonto) {
        const subtotal = items.reduce(function (acc, i) { return acc + i.precio * i.cantidad; }, 0);
        const desc = descuentoMonto || 0;
        return {
          id: 'FAC-2026-' + String(consecutivo).padStart(4, '0'),
          consecutivo: consecutivo,
          fechaISO: haceDias(dias, hora, 15),
          cliente: clientesDemo[clienteIdx],
          items: items,
          subtotal: subtotal,
          descuentoMonto: desc,
          total: Math.max(0, subtotal - desc),
          metodoPago: metodo,
          cajero: 'Mostrador 01',
          estado: 'emitida'
        };
      }
      const semillas = [
        facturaDemo(94, 6, 9, 0, [itemDemo('SKU-EL-101', 2), itemDemo('SKU-EL-518', 3)], 'transferencia', 0),
        facturaDemo(95, 5, 11, 2, [itemDemo('SKU-EL-204', 1)], 'tarjeta', 0),
        facturaDemo(96, 4, 10, 1, [itemDemo('SKU-EL-701', 20, '10 kΩ · ±5%'), itemDemo('SKU-EL-518', 2)], 'efectivo', 0),
        facturaDemo(97, 3, 16, 2, [itemDemo('SKU-EL-309', 1), itemDemo('SKU-EL-101', 1)], 'efectivo', 15000),
        facturaDemo(98, 2, 12, 0, [itemDemo('SKU-EL-625', 1)], 'transferencia', 0),
        facturaDemo(99, 1, 10, 1, [itemDemo('SKU-EL-101', 3), itemDemo('SKU-EL-204', 1)], 'tarjeta', 0),
        facturaDemo(100, 0, 9, 2, [itemDemo('SKU-EL-518', 4), itemDemo('SKU-EL-701', 10, '1 kΩ · ±5%')], 'efectivo', 0)
      ];
      try {
        localStorage.setItem(STORAGE_KEY_FACTURAS, JSON.stringify(semillas));
      } catch (e) {}
      return semillas;
    })();

    // El siguiente consecutivo continúa desde el registro (demo arranca en 101)
    facturasRegistradas.forEach(function (f) {
      if (Number(f.consecutivo) >= consecutivoFactura) {
        consecutivoFactura = Number(f.consecutivo) + 1;
      }
    });

    function guardarFacturasRegistradas() {
      try {
        localStorage.setItem(STORAGE_KEY_FACTURAS, JSON.stringify(facturasRegistradas));
        return true;
      } catch (e) {
        mostrarNotificacion('No se pudo guardar el registro de facturas en este navegador.', 'warning');
        return false;
      }
    }

    function calcularDescuentoFactura(subtotal, tipo, valor) {
      const val = Math.max(0, Number(valor) || 0);
      if (tipo === 'fijo') {
        const monto = Math.min(subtotal, val);
        const pctAprox = subtotal > 0 ? Math.round((monto / subtotal) * 100) : 0;
        return {
          monto: monto,
          etiqueta: subtotal > 0 ? pctAprox + '% aprox.' : 'Monto fijo',
          total: Math.max(0, subtotal - monto)
        };
      }
      const pct = Math.min(100, val);
      const monto = subtotal * (pct / 100);
      return {
        monto: monto,
        etiqueta: pct + '%',
        total: Math.max(0, subtotal - monto)
      };
    }

    let directorio = [
      {
        id: 1,
        tipo: 'cliente',
        nombre: 'Ingeniería ValleTech S.A.S.',
        documento: 'NIT 901.442.810-3',
        direccion: 'Cra. 26 # 28-14, Tuluá',
        contacto: 'compras@valletech.co · 312 458 9012'
      },
      {
        id: 2,
        tipo: 'cliente',
        nombre: 'Carlos Andrés Mejía (Mayorista)',
        documento: 'CC 1.116.245.890',
        direccion: 'Calle 25 # 21-40, Tuluá',
        contacto: 'cmejia.elec@gmail.com · 315 889 1024'
      },
      {
        id: 3,
        tipo: 'proveedor',
        nombre: 'ElectroComponentes Colombia',
        documento: 'NIT 800.193.440-1',
        direccion: 'Zona Industrial Acopi, Yumbo',
        contacto: 'pedidos@electrocomp.com.co · (602) 485 1120'
      },
      {
        id: 4,
        tipo: 'proveedor',
        nombre: 'Importadora Instrumentos Pro',
        documento: 'NIT 900.774.129-8',
        direccion: 'Av. El Dorado # 68C-61, Bogotá',
        contacto: 'ventas@instrumentospro.co · 310 772 3341'
      }
    ];
    let filtroDirectorio = 'todos';
    let entidadEditandoId = null;

    const formatoCOP = function (valor) {
      return '$ ' + Math.round(valor).toLocaleString('es-CO');
    };

    function escaparHTML(valor) {
      return String(valor).replace(/[&<>"']/g, function (caracter) {
        return {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        }[caracter];
      });
    }

    function obtenerEtiquetaVariante(variante, tipoComponente) {
      const detalles = [variante.valor];
      if (tipoComponente === 'resistencia' && variante.tolerancia) {
        detalles.push(variante.tolerancia);
      }
      if (
        (tipoComponente === 'capacitor' || tipoComponente === 'diodo') &&
        variante.voltaje
      ) {
        detalles.push(variante.voltaje);
      }
      return detalles.filter(Boolean).join(' · ');
    }

    function obtenerEtiquetaSelectorVariante(tipoComponente) {
      if (tipoComponente === 'resistencia') return 'Valor / tolerancia';
      if (tipoComponente === 'capacitor') return 'Capacitancia / voltaje';
      if (tipoComponente === 'diodo') return 'Referencia / tensión';
      if (tipoComponente === 'microcontrolador') return 'Modelo / encapsulado';
      return 'Referencia / modelo';
    }

    // --- Punto 4: creación desde cero e íconos, exclusivo del rol Gerente ---
    function esGerenteActual() {
      if (!sesionActual) return false;
      if (sesionActual.rolId === 'rol-gerente') return true;
      return /gerente/i.test(String(sesionActual.rol || ''));
    }

    // Biblioteca COMPLETA de íconos relevantes (electrónica y afines).
    // No se muestran de una: se ven dentro del modal "Crear desde cero".
    const LIBRERIA_ICONOS = [
      { valor: 'memory', etiqueta: 'Chip' },
      { valor: 'developer_board', etiqueta: 'Placa' },
      { valor: 'developer_mode', etiqueta: 'Desarrollo' },
      { valor: 'settings_input_component', etiqueta: 'Componente' },
      { valor: 'extension', etiqueta: 'Módulo' },
      { valor: 'sensors', etiqueta: 'Sensor' },
      { valor: 'thermostat', etiqueta: 'Térmico' },
      { valor: 'hearing', etiqueta: 'Audio sensor' },
      { valor: 'gps_fixed', etiqueta: 'GPS' },
      { valor: 'speed', etiqueta: 'Medición' },
      { valor: 'straighten', etiqueta: 'Regla' },
      { valor: 'show_chart', etiqueta: 'Señal' },
      { valor: 'electrical_services', etiqueta: 'Energía' },
      { valor: 'bolt', etiqueta: 'Voltaje' },
      { valor: 'power', etiqueta: 'Potencia' },
      { valor: 'power_settings_new', etiqueta: 'Encendido' },
      { valor: 'battery_charging_full', etiqueta: 'Capacitor' },
      { valor: 'battery_full', etiqueta: 'Batería' },
      { valor: 'charging_station', etiqueta: 'Carga' },
      { valor: 'flash_on', etiqueta: 'Diodo' },
      { valor: 'flashlight_on', etiqueta: 'Linterna' },
      { valor: 'lightbulb', etiqueta: 'Bombilla' },
      { valor: 'emoji_objects', etiqueta: 'Iluminación' },
      { valor: 'light_mode', etiqueta: 'Luz' },
      { valor: 'cable', etiqueta: 'Cable' },
      { valor: 'router', etiqueta: 'Red' },
      { valor: 'wifi', etiqueta: 'WiFi' },
      { valor: 'network_wifi', etiqueta: 'Red WiFi' },
      { valor: 'bluetooth', etiqueta: 'Bluetooth' },
      { valor: 'settings_input_antenna', etiqueta: 'Antena' },
      { valor: 'cast', etiqueta: 'Transmisión' },
      { valor: 'precision_manufacturing', etiqueta: 'Herramienta' },
      { valor: 'build', etiqueta: 'Construcción' },
      { valor: 'handyman', etiqueta: 'Técnico' },
      { valor: 'engineering', etiqueta: 'Ingeniería' },
      { valor: 'science', etiqueta: 'Laboratorio' },
      { valor: 'computer', etiqueta: 'Computador' },
      { valor: 'laptop', etiqueta: 'Portátil' },
      { valor: 'desktop_windows', etiqueta: 'Escritorio' },
      { valor: 'smartphone', etiqueta: 'Celular' },
      { valor: 'phone_android', etiqueta: 'Smartphone' },
      { valor: 'tablet', etiqueta: 'Tablet' },
      { valor: 'tablet_mac', etiqueta: 'Tablet Pro' },
      { valor: 'watch', etiqueta: 'Reloj' },
      { valor: 'devices', etiqueta: 'Dispositivos' },
      { valor: 'tv', etiqueta: 'Televisor' },
      { valor: 'camera_alt', etiqueta: 'Cámara' },
      { valor: 'photo_camera', etiqueta: 'Foto' },
      { valor: 'videocam', etiqueta: 'Video' },
      { valor: 'mic', etiqueta: 'Micrófono' },
      { valor: 'headphones', etiqueta: 'Audífonos' },
      { valor: 'headset', etiqueta: 'Diadema' },
      { valor: 'speaker', etiqueta: 'Altavoz' },
      { valor: 'volume_up', etiqueta: 'Sonido' },
      { valor: 'radio', etiqueta: 'Radio' },
      { valor: 'gamepad', etiqueta: 'Control' },
      { valor: 'sports_esports', etiqueta: 'Gaming' },
      { valor: 'mouse', etiqueta: 'Ratón' },
      { valor: 'keyboard', etiqueta: 'Teclado' },
      { valor: 'print', etiqueta: 'Impresora' },
      { valor: 'storage', etiqueta: 'Disco duro' },
      { valor: 'sd_storage', etiqueta: 'Tarjeta SD' },
      { valor: 'sim_card', etiqueta: 'SIM' },
      { valor: 'toys', etiqueta: 'Juguetes RC' }
    ];

    function renderizarSelectorIconos(filtroIconos) {
      const grid = document.getElementById('selector-iconos-grid');
      const selectOculto = document.getElementById('prod-icono');
      if (!grid || !selectOculto) return;
      // El select oculto refleja TODA la biblioteca (para cargar/guardar cualquier ícono)
      const valorPrevioSelect = selectOculto.value;
      selectOculto.innerHTML = LIBRERIA_ICONOS.map(function (item) {
        return '<option value="' + item.valor + '">' + item.etiqueta + ' (' + item.valor + ')</option>';
      }).join('');
      selectOculto.value = LIBRERIA_ICONOS.some(function (i) { return i.valor === valorPrevioSelect; })
        ? valorPrevioSelect
        : 'memory';

      const qIconos = String(filtroIconos || '').trim().toLowerCase();
      const visiblesIconos = LIBRERIA_ICONOS.filter(function (item) {
        return !qIconos || (item.valor + ' ' + item.etiqueta).toLowerCase().includes(qIconos);
      });
      const contadorIconos = document.getElementById('contador-iconos-modal');
      if (contadorIconos) {
        contadorIconos.textContent = visiblesIconos.length + (visiblesIconos.length === 1 ? ' icono' : ' iconos');
      }
      const vacioIconos = document.getElementById('iconos-vacio-modal');
      if (vacioIconos) vacioIconos.hidden = visiblesIconos.length > 0;

      const esGerente = esGerenteActual();
      grid.innerHTML = visiblesIconos.map(function (item) {
        return (
          '<button type="button" class="btn-icono-picker' +
          (selectOculto.value === item.valor ? ' seleccionado' : '') +
          '" data-icono-pick="' + item.valor + '" role="option" aria-selected="' +
          (selectOculto.value === item.valor ? 'true' : 'false') + '"' +
          (esGerente ? '' : ' disabled') +
          ' title="' + item.etiqueta + ' (' + item.valor + ')">' +
          '<i class="material-icons" aria-hidden="true">' + item.valor + '</i>' +
          '<span class="etiqueta-icono">' + item.etiqueta + '</span>' +
          '</button>'
        );
      }).join('');
      grid.querySelectorAll('[data-icono-pick]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!esGerenteActual()) {
            mostrarNotificacion('Solo el rol Gerente puede seleccionar íconos para productos nuevos.', 'lock');
            return;
          }
          selectOculto.value = btn.dataset.iconoPick;
          sincronizarSelectorIconos();
        });
      });
      const ayuda = document.getElementById('ayuda-icono-gerente');
      if (ayuda) {
        ayuda.querySelector('span').innerHTML = esGerente
          ? 'Elige el ícono que representa este producto/componente en catálogo y facturación.'
          : 'Solo el rol <strong>Gerente</strong> puede elegir el ícono. Tu rol conserva el ícono actual del producto.';
      }
    }

    function sincronizarSelectorIconos() {
      const grid = document.getElementById('selector-iconos-grid');
      const selectOculto = document.getElementById('prod-icono');
      if (!selectOculto) return;
      if (grid) {
        grid.querySelectorAll('[data-icono-pick]').forEach(function (btn) {
          const activo = btn.dataset.iconoPick === selectOculto.value;
          btn.classList.toggle('seleccionado', activo);
          btn.setAttribute('aria-selected', String(activo));
        });
      }
      // Vista previa compacta en el formulario (la cuadrícula ya no se muestra de una)
      const previewIcono = document.querySelector('#icono-actual-preview i');
      const nombreIconoEl = document.getElementById('icono-actual-nombre');
      const valorIconoEl = document.getElementById('icono-actual-valor');
      const itemActual = LIBRERIA_ICONOS.find(function (i) { return i.valor === selectOculto.value; });
      if (previewIcono) previewIcono.textContent = selectOculto.value || 'memory';
      if (nombreIconoEl) nombreIconoEl.textContent = itemActual ? itemActual.etiqueta : (selectOculto.value || '—');
      if (valorIconoEl) valorIconoEl.textContent = selectOculto.value || '—';
    }

    function aplicarRestriccionesGerente() {
      const esGerente = esGerenteActual();
      renderizarSelectorIconos();
      if (typeof actualizarFormularioComponentes === 'function') {
        actualizarFormularioComponentes();
      }
      const optCrearCategoria = document.querySelector('#prod-categoria option[value="__crear_categoria__"]');
      if (optCrearCategoria) {
        optCrearCategoria.disabled = !esGerente;
        optCrearCategoria.title = esGerente
          ? 'Crear una categoría nueva (se suma a las existentes)'
          : 'Solo el rol Gerente puede crear categorías nuevas';
      }
      // Botones "Crear desde cero" (formulario e Inventario): solo Gerente
      ['btn-abrir-crear-desde-cero', 'btn-crear-desde-cero-inventario'].forEach(function (idBtn) {
        const btn = document.getElementById(idBtn);
        if (!btn) return;
        btn.disabled = !esGerente;
        btn.title = esGerente
          ? 'Abrir biblioteca de íconos y categorías para crear desde cero'
          : 'Solo el rol Gerente puede crear desde cero (íconos y categorías nuevas)';
      });
    }

    function sumarStockVariantes(variantes) {
      return variantes.reduce(function (total, variante) {
        return total + variante.stock;
      }, 0);
    }

    // --- Navegación entre vistas del workspace PC ---
    const TITULOS_VISTAS = {
      bienvenida: 'Inicio / Bienvenida del Sistema',
      facturacion: 'Ventas / Facturación en Mostrador',
      catalogo: 'Inventario / Catálogo y Vista Previa',
      directorio: 'Directorio / Clientes y Proveedores',
      analiticas: 'Analíticas / Métricas y Gestión de Facturas',
      opciones: 'Sistema / Opciones y Configuración'
    };

    function activarVistaWorkspace(nombreVista) {
      // Analíticas exige el permiso de reportes del rol activo (Gerente por defecto)
      if (nombreVista === 'analiticas' && sesionActual) {
        const rolVista = obtenerRolPorId(sesionActual.rolId);
        if (!rolVista || !rolVista.permisos || !rolVista.permisos.reportes) {
          nombreVista = 'bienvenida';
          mostrarNotificacion('Tu rol no tiene acceso a Analíticas. Este módulo es de Gerencia/reportes.', 'lock');
        }
      }
      if (nombreVista === 'analiticas' && typeof renderizarAnaliticas === 'function') {
        renderizarAnaliticas();
      }
      document.documentElement.classList.toggle('vista-facturacion-activa', nombreVista === 'facturacion');
      if (typeof sincronizarTicketMovil === 'function') sincronizarTicketMovil();
      document.querySelectorAll('.vista-workspace').forEach(function (sec) {
        sec.style.display = sec.dataset.vista === nombreVista ? 'block' : 'none';
      });
      document.querySelectorAll('.item-nav-lateral[data-nav-vista]').forEach(function (btn) {
        btn.classList.toggle('activo', btn.dataset.navVista === nombreVista);
      });
      const rutaEl = document.getElementById('ruta-actual-topbar');
      if (rutaEl) {
        rutaEl.textContent = TITULOS_VISTAS[nombreVista] || 'Panel Principal';
        rutaEl.setAttribute('role', 'status');
        rutaEl.setAttribute('aria-live', 'polite');
      }
      document.querySelectorAll('.item-nav-lateral[data-nav-vista]').forEach(function (btn) {
        if (btn.dataset.navVista === nombreVista) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }

    document
      .querySelectorAll('.item-nav-lateral.activo, .enlace-sub-lateral.activo')
      .forEach(function (enlace) {
        enlace.setAttribute('aria-current', 'page');
      });

    document.querySelectorAll('[data-nav-vista]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (el.tagName === 'A') {
          e.preventDefault();
        }
        const destino = el.dataset.navVista;
        activarVistaWorkspace(destino);
        if (window.location.hash !== '#' + destino) {
          window.location.hash = destino;
        }
      });
    });

    window.addEventListener('hashchange', function () {
      const vistaHash = (window.location.hash || '').replace('#', '');
      if (TITULOS_VISTAS[vistaHash] && !appPC.classList.contains('oculto')) {
        activarVistaWorkspace(vistaHash);
      }
    });

    // IDENTIDAD DE EMPRESA (.tech EDITABLE), PERFIL Y CROPPER CIRCULAR

    const STORAGE_KEY_IDENTIDAD = 'elpuntotech_identidad_v1';
    const STORAGE_KEY_PERFILES = 'elpuntotech_perfiles_v1';
    const LOGO_DEFAULT_URL = 'img/logo-elpuntotech.svg';

    const IDENTIDAD_DEFAULT = {
      nombreMarca: 'ElPuntoTech',
      slogan: 'Control preciso y tecnología inteligente para tu punto de venta.',
      logoDataUrl: '',
      razonSocial: 'ElPuntoTech Electrónica S.A.S.',
      nit: '901.845.320-1',
      direccion: 'Calle 26 # 24-18, Tuluá, Valle del Cauca',
      impresora: 'Térmica POS-80mm USB (Mostrador 01)'
    };

    function leerLocalJSON(clave, fallback) {
      try {
        const raw = localStorage.getItem(clave);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function guardarLocalJSON(clave, valor) {
      try {
        localStorage.setItem(clave, JSON.stringify(valor));
        return true;
      } catch (e) {
        mostrarNotificacion(
          'Almacenamiento lleno en navegador. Exporta tu respaldo JSON o usa una imagen más ligera.',
          'warning'
        );
        return false;
      }
    }

    let identidadEmpresa = Object.assign(
      {},
      IDENTIDAD_DEFAULT,
      leerLocalJSON(STORAGE_KEY_IDENTIDAD, {})
    );
    let perfilesUsuarios = leerLocalJSON(STORAGE_KEY_PERFILES, {});
    let sesionActual = null;

    function obtenerIniciales(nombre) {
      const partes = String(nombre || 'US').trim().split(/\s+/);
      if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }

    function obtenerPerfilEfectivo(cuenta) {
      if (!cuenta) return null;
      const custom = perfilesUsuarios[cuenta.usuario] || {};
      return Object.assign({}, cuenta, {
        nombre: custom.nombre || cuenta.nombre,
        avatarDataUrl: custom.avatarDataUrl || '',
        avatarOriginalDataUrl: custom.avatarOriginalDataUrl || ''
      });
    }

    function aplicarIdentidadEmpresaEnUI() {
      const nombre = identidadEmpresa.nombreMarca || IDENTIDAD_DEFAULT.nombreMarca;
      const slogan = identidadEmpresa.slogan || IDENTIDAD_DEFAULT.slogan;
      const logoSrc = identidadEmpresa.logoDataUrl || LOGO_DEFAULT_URL;

      document.title = nombre + ' | Sistema POS y Gestión Comercial';

      document
        .querySelectorAll('.titulo-login-sistema, .titulo-marca-sidebar, .titulo-bienvenida-sistema')
        .forEach(function (el) {
          el.textContent = nombre;
        });

      const marcaLoginTop = document.querySelector('.marca-login-top span');
      if (marcaLoginTop) marcaLoginTop.textContent = nombre;

      const rutaTopbar = document.querySelector('.ruta-topbar');
      if (rutaTopbar && rutaTopbar.firstChild) {
        const nodoTexto = Array.from(rutaTopbar.childNodes).find(function (n) {
          return n.nodeType === 3 && n.textContent.trim().length > 0;
        });
        if (nodoTexto) nodoTexto.textContent = ' ' + nombre + ' / ';
      }

      document
        .querySelectorAll('.cabecera-logo-login img, .logo-sidebar, .panel-visual-bienvenida img, .marca-login-top img')
        .forEach(function (img) {
          img.src = logoSrc;
          img.alt = 'Logo ' + nombre;
          if (identidadEmpresa.logoDataUrl) {
            img.style.borderRadius = '50%';
            img.style.objectFit = 'cover';
          } else {
            img.style.borderRadius = '';
            img.style.objectFit = 'contain';
          }
        });

      const sloganHero = document.querySelector('.slogan-bienvenida-sistema');
      if (sloganHero) sloganHero.textContent = '"' + slogan + '"';

      const pieWorkspace = document.querySelector('.pie-workspace div');
      if (pieWorkspace) {
        pieWorkspace.innerHTML =
          '<strong>' + escaparHTML(nombre) + '</strong> · Plataforma POS · "' + escaparHTML(slogan) + '"';
      }

      const prevLogo = document.getElementById('preview-logo-empresa');
      if (prevLogo) prevLogo.src = logoSrc;

      const inpMarca = document.getElementById('cfg-nombre-marca');
      const inpSlogan = document.getElementById('cfg-slogan-marca');
      const inpRazon = document.getElementById('cfg-razon');
      const inpNit = document.getElementById('cfg-nit');
      const inpDir = document.getElementById('cfg-dir');
      const selImp = document.getElementById('cfg-impresora');
      if (inpMarca) inpMarca.value = identidadEmpresa.nombreMarca;
      if (inpSlogan) inpSlogan.value = identidadEmpresa.slogan;
      if (inpRazon) inpRazon.value = identidadEmpresa.razonSocial;
      if (inpNit) inpNit.value = identidadEmpresa.nit;
      if (inpDir) inpDir.value = identidadEmpresa.direccion;
      if (selImp && identidadEmpresa.impresora) selImp.value = identidadEmpresa.impresora;
    }

    // GESTIÓN DE IMPRESORAS CONECTADAS Y SELECCIÓN POR TIPO
    const STORAGE_KEY_IMPRESORAS = 'elpuntotech_impresoras_v1';

    const IMPRESORAS_STATE_DEFAULT = {
      disponibles: [
        { id: 'imp-pos-80', nombre: 'Térmica POS-80mm USB (Mostrador 01)', conexion: 'Manual / SO' },
        { id: 'imp-sistema-pdf', nombre: 'Impresora del Sistema / Guardar como PDF', conexion: 'Navegador' }
      ],
      asignacion: {
        tirilla: 'imp-pos-80',
        documento: 'imp-sistema-pdf'
      },
      puenteUrl: 'http://localhost:9100/printers'
    };

    let estadoImpresoras = (function () {
      const guardado = leerLocalJSON(STORAGE_KEY_IMPRESORAS, null);
      if (!guardado || !Array.isArray(guardado.disponibles) || !guardado.disponibles.length) {
        return JSON.parse(JSON.stringify(IMPRESORAS_STATE_DEFAULT));
      }
      return {
        disponibles: guardado.disponibles,
        asignacion: Object.assign({}, IMPRESORAS_STATE_DEFAULT.asignacion, guardado.asignacion || {}),
        puenteUrl: guardado.puenteUrl || IMPRESORAS_STATE_DEFAULT.puenteUrl
      };
    })();

    function guardarEstadoImpresoras() {
      guardarLocalJSON(STORAGE_KEY_IMPRESORAS, estadoImpresoras);
    }

    function obtenerImpresoraPorId(id) {
      return estadoImpresoras.disponibles.find(function (imp) {
        return imp.id === id;
      }) || null;
    }

    function actualizarBannerImpresoras(mensaje, tipo) {
      const banner = document.getElementById('banner-estado-impresoras');
      const texto = document.getElementById('texto-estado-impresoras');
      if (!banner || !texto) return;
      texto.textContent = mensaje;
      banner.classList.remove('estado-ok', 'estado-alerta');
      if (tipo === 'ok') banner.classList.add('estado-ok');
      if (tipo === 'alerta') banner.classList.add('estado-alerta');
    }

    function renderizarGestorImpresoras() {
      const selTirilla = document.getElementById('cfg-impresora-tirilla');
      const selDocumento = document.getElementById('cfg-impresora-documento');
      const listaEl = document.getElementById('lista-impresoras-registradas');
      const selFact = document.getElementById('select-tipo-impresion-factura');
      const metricaImp = document.getElementById('metrica-estado-impresora');

      const opcionesHTML =
        '<option value="">-- Sin asignar (usar diálogo del navegador) --</option>' +
        estadoImpresoras.disponibles
          .map(function (imp) {
            return (
              '<option value="' +
              escaparHTML(imp.id) +
              '">' +
              escaparHTML(imp.nombre) +
              ' (' +
              escaparHTML(imp.conexion) +
              ')</option>'
            );
          })
          .join('');

      if (selTirilla) {
        selTirilla.innerHTML = opcionesHTML;
        selTirilla.value = estadoImpresoras.asignacion.tirilla || '';
      }
      if (selDocumento) {
        selDocumento.innerHTML = opcionesHTML;
        selDocumento.value = estadoImpresoras.asignacion.documento || '';
      }

      const impTirilla = obtenerImpresoraPorId(estadoImpresoras.asignacion.tirilla);
      const impDocumento = obtenerImpresoraPorId(estadoImpresoras.asignacion.documento);

      if (selFact) {
        const valorPrev = selFact.value || 'tirilla';
        selFact.innerHTML =
          '<option value="tirilla">Tirilla POS · ' +
          escaparHTML(impTirilla ? impTirilla.nombre : 'Diálogo del sistema') +
          '</option>' +
          '<option value="documento">Factura Carta/A4 · ' +
          escaparHTML(impDocumento ? impDocumento.nombre : 'Diálogo del sistema') +
          '</option>';
        selFact.value = valorPrev;
      }

      if (metricaImp) {
        metricaImp.textContent = impTirilla ? impTirilla.nombre.slice(0, 22) : 'Diálogo Sistema';
      }

      if (listaEl) {
        listaEl.innerHTML = estadoImpresoras.disponibles
          .map(function (imp) {
            const esTirilla = estadoImpresoras.asignacion.tirilla === imp.id;
            const esDoc = estadoImpresoras.asignacion.documento === imp.id;
            return (
              '<div class="item-impresora-row">' +
              '<div style="min-width:0;flex:1;">' +
              '<strong style="display:block;font-size:0.86rem;color:var(--text-primary);">' +
              escaparHTML(imp.nombre) +
              '</strong>' +
              '<span style="font-size:0.75rem;color:var(--text-secondary);">Conexión: ' +
              escaparHTML(imp.conexion) +
              (esTirilla ? ' · <strong style="color:var(--accent);">Asignada a Tirilla</strong>' : '') +
              (esDoc ? ' · <strong style="color:var(--accent);">Asignada a Factura</strong>' : '') +
              '</span>' +
              '</div>' +
              '<div style="display:flex;gap:0.35rem;flex-wrap:wrap;">' +
              '<button type="button" class="' +
              (esTirilla ? 'btn-pos-primario' : 'btn-pos-secundario') +
              ' btn-pos-sm" data-asignar-imp="tirilla" data-imp-id="' +
              escaparHTML(imp.id) +
              '" title="Asignar como impresora de tirilla">Tirilla</button>' +
              '<button type="button" class="' +
              (esDoc ? 'btn-pos-primario' : 'btn-pos-secundario') +
              ' btn-pos-sm" data-asignar-imp="documento" data-imp-id="' +
              escaparHTML(imp.id) +
              '" title="Asignar como impresora de factura estándar">Factura</button>' +
              '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-quitar-imp="' +
              escaparHTML(imp.id) +
              '" title="Quitar impresora"><i class="material-icons" style="font-size:0.95rem;">delete</i></button>' +
              '</div>' +
              '</div>'
            );
          })
          .join('');

        listaEl.querySelectorAll('[data-asignar-imp]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const tipo = btn.dataset.asignarImp;
            const id = btn.dataset.impId;
            estadoImpresoras.asignacion[tipo] = estadoImpresoras.asignacion[tipo] === id ? '' : id;
            guardarEstadoImpresoras();
            renderizarGestorImpresoras();
            mostrarNotificacion(
              'Asignación de ' + (tipo === 'tirilla' ? 'Tirilla POS' : 'Factura Estándar') + ' actualizada',
              'print'
            );
          });
        });

        listaEl.querySelectorAll('[data-quitar-imp]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const id = btn.dataset.quitarImp;
            if (estadoImpresoras.disponibles.length <= 1) {
              mostrarNotificacion('Debe haber al menos una impresora o salida disponible', 'warning');
              return;
            }
            estadoImpresoras.disponibles = estadoImpresoras.disponibles.filter(function (i) {
              return i.id !== id;
            });
            if (estadoImpresoras.asignacion.tirilla === id) estadoImpresoras.asignacion.tirilla = '';
            if (estadoImpresoras.asignacion.documento === id) estadoImpresoras.asignacion.documento = '';
            guardarEstadoImpresoras();
            renderizarGestorImpresoras();
            mostrarNotificacion('Impresora removida del listado', 'delete');
          });
        });
      }
    }

    const selCfgTirilla = document.getElementById('cfg-impresora-tirilla');
    const selCfgDoc = document.getElementById('cfg-impresora-documento');
    if (selCfgTirilla) {
      selCfgTirilla.addEventListener('change', function () {
        estadoImpresoras.asignacion.tirilla = selCfgTirilla.value;
        guardarEstadoImpresoras();
        renderizarGestorImpresoras();
      });
    }
    if (selCfgDoc) {
      selCfgDoc.addEventListener('change', function () {
        estadoImpresoras.asignacion.documento = selCfgDoc.value;
        guardarEstadoImpresoras();
        renderizarGestorImpresoras();
      });
    }

    const btnAgregarImpManual = document.getElementById('btn-agregar-impresora-manual');
    if (btnAgregarImpManual) {
      btnAgregarImpManual.addEventListener('click', function () {
        const inpNombre = document.getElementById('input-nueva-impresora-nombre');
        const selCon = document.getElementById('select-nueva-impresora-conexion');
        const nombre = inpNombre ? inpNombre.value.trim() : '';
        if (nombre.length < 3) {
          mostrarNotificacion('Ingresa el nombre de la impresora (mínimo 3 caracteres)', 'warning');
          return;
        }
        estadoImpresoras.disponibles.push({
          id: 'imp-' + Date.now(),
          nombre: nombre,
          conexion: selCon ? selCon.value : 'Manual / SO'
        });
        if (inpNombre) inpNombre.value = '';
        guardarEstadoImpresoras();
        renderizarGestorImpresoras();
        mostrarNotificacion('Impresora "' + nombre + '" agregada', 'add_circle');
      });
    }

    // 1) Detección vía puente local (si existe un servicio local en localhost:9100)
    const btnDetectarImpresoras = document.getElementById('btn-detectar-impresoras');
    if (btnDetectarImpresoras) {
      btnDetectarImpresoras.addEventListener('click', async function () {
        actualizarBannerImpresoras('Consultando puente local de impresión en ' + estadoImpresoras.puenteUrl + '...', '');
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(function () { ctrl.abort(); }, 2200);
          const resp = await fetch(estadoImpresoras.puenteUrl, { signal: ctrl.signal });
          clearTimeout(timer);
          if (!resp.ok) throw new Error('Respuesta no válida');
          const data = await resp.json();
          const detectadas = Array.isArray(data) ? data : data.printers || [];
          if (!detectadas.length) {
            actualizarBannerImpresoras(
              'Puente local conectado, pero no reportó impresoras instaladas. Puedes agregarlas manualmente.',
              'alerta'
            );
            return;
          }
          detectadas.forEach(function (item, idx) {
            const nombreImp = typeof item === 'string' ? item : item.name || item.nombre;
            if (!nombreImp) return;
            const yaExiste = estadoImpresoras.disponibles.some(function (e) {
              return e.nombre.toLowerCase() === nombreImp.toLowerCase();
            });
            if (!yaExiste) {
              estadoImpresoras.disponibles.push({
                id: 'imp-puente-' + Date.now() + '-' + idx,
                nombre: nombreImp,
                conexion: 'Puente Local SO'
              });
            }
          });
          guardarEstadoImpresoras();
          renderizarGestorImpresoras();
          actualizarBannerImpresoras(
            'Puente local activo: se sincronizaron ' + detectadas.length + ' impresora(s) del sistema operativo.',
            'ok'
          );
          mostrarNotificacion('Impresoras sincronizadas desde puente local', 'print');
        } catch (err) {
          actualizarBannerImpresoras(
            'No se detectó un puente local en ejecución (entorno web estático). Usa el registro manual, vinculación USB o el diálogo de impresión del navegador sin bloquear el POS.',
            'alerta'
          );
          mostrarNotificacion('Sin puente local activo · Modo manual disponible', 'info');
        }
      });
    }

    // 2) Detección directa de impresora USB vía WebUSB (si el navegador lo soporta)
    const btnDetectarUsb = document.getElementById('btn-detectar-usb-impresora');
    if (btnDetectarUsb) {
      btnDetectarUsb.addEventListener('click', async function () {
        if (!navigator.usb || typeof navigator.usb.requestDevice !== 'function') {
          actualizarBannerImpresoras(
            'Este navegador o contexto no soporta WebUSB. Registra tu impresora manualmente abajo o usa el diálogo del sistema.',
            'alerta'
          );
          mostrarNotificacion('WebUSB no disponible en este navegador', 'warning');
          return;
        }
        try {
          // Clase 0x07 corresponde a dispositivos de impresión USB estándar
          const device = await navigator.usb.requestDevice({
            filters: [{ classCode: 7 }]
          });
          const nombreUsb =
            [device.manufacturerName, device.productName].filter(Boolean).join(' ') ||
            'Impresora USB (' + device.vendorId + ':' + device.productId + ')';
          const nuevaId = 'imp-usb-' + Date.now();
          estadoImpresoras.disponibles.push({
            id: nuevaId,
            nombre: nombreUsb,
            conexion: 'USB Directo'
          });
          if (!estadoImpresoras.asignacion.tirilla) {
            estadoImpresoras.asignacion.tirilla = nuevaId;
          }
          guardarEstadoImpresoras();
          renderizarGestorImpresoras();
          actualizarBannerImpresoras('Impresora USB vinculada: ' + nombreUsb, 'ok');
          mostrarNotificacion('Impresora USB detectada: ' + nombreUsb, 'usb');
        } catch (err) {
          if (err && err.name !== 'NotFoundError') {
            actualizarBannerImpresoras(
              'No fue posible acceder al puerto USB. El POS sigue operativo con impresión manual o diálogo del navegador.',
              'alerta'
            );
          }
        }
      });
    }

    renderizarGestorImpresoras();

    function aplicarPerfilUsuarioEnUI(cuenta) {
      const perfil = obtenerPerfilEfectivo(cuenta);
      if (!perfil) return;
      sesionActual = perfil;

      const saludoRol = document.getElementById('bienvenida-saludo-rol');
      const userTop = document.getElementById('topbar-usuario-nombre');
      const rolTop = document.getElementById('topbar-usuario-rol');
      const avatarChip = document.getElementById('topbar-usuario-avatar');

      if (saludoRol) {
        saludoRol.textContent = 'Sesión activa: ' + perfil.nombre + ' · Rol: ' + perfil.rol;
      }
      if (userTop) userTop.textContent = perfil.nombre;
      if (rolTop) rolTop.textContent = perfil.rol;

      if (avatarChip) {
        avatarChip.innerHTML = perfil.avatarDataUrl
          ? '<img src="' + perfil.avatarDataUrl + '" alt="Foto de ' + escaparHTML(perfil.nombre) + '">'
          : '<span>' + escaparHTML(obtenerIniciales(perfil.nombre)) + '</span>';
      }

      const inpNombre = document.getElementById('perfil-nombre-usuario');
      const inpCuenta = document.getElementById('perfil-cuenta-id');
      const inpRol = document.getElementById('perfil-rol-actual');
      const badgeRol = document.getElementById('perfil-rol-badge-texto');
      const previewGrande = document.getElementById('perfil-avatar-preview');
      const btnQuitarFoto = document.getElementById('btn-quitar-foto-perfil');
      const btnReencuadrar = document.getElementById('btn-reencuadrar-perfil');

      if (inpNombre) inpNombre.value = perfil.nombre;
      if (inpCuenta) inpCuenta.value = perfil.usuario;
      if (inpRol) inpRol.value = perfil.rol;
      if (badgeRol) badgeRol.textContent = perfil.rol;

      if (previewGrande) {
        previewGrande.innerHTML = perfil.avatarDataUrl
          ? '<img src="' + perfil.avatarDataUrl + '" alt="Avatar de ' + escaparHTML(perfil.nombre) + '">'
          : '<span>' + escaparHTML(obtenerIniciales(perfil.nombre)) + '</span>';
      }
      if (btnQuitarFoto) {
        btnQuitarFoto.style.display = perfil.avatarDataUrl ? 'inline-flex' : 'none';
      }
      if (btnReencuadrar) {
        btnReencuadrar.style.display = perfil.avatarOriginalDataUrl ? 'inline-flex' : 'none';
      }

      // Enforcement real de permisos según el rol asignado
      const rolObj = obtenerRolPorId(perfil.rolId);
      const perms = (rolObj && rolObj.permisos) ||
        perfil.permisosObj || {
          facturacion: true,
          inventario: true,
          directorio: true,
          reportes: true,
          personal: true
        };

      const navFact = document.querySelector('.item-nav-lateral[data-nav-vista="facturacion"]');
      const navDir = document.querySelector('.item-nav-lateral[data-nav-vista="directorio"]');
      const navAnaliticas = document.querySelector('.item-nav-lateral[data-nav-vista="analiticas"]');
      if (navFact) navFact.style.display = perms.facturacion ? '' : 'none';
      if (navDir) navDir.style.display = perms.directorio ? '' : 'none';
      if (navAnaliticas) navAnaliticas.style.display = perms.reportes ? '' : 'none';

      // Punto 4: variantes desde cero e íconos, solo Gerente
      aplicarRestriccionesGerente();

      // Si está en Analíticas sin permiso de reportes, se devuelve al inicio
      const vistaActualEl = document.querySelector('.vista-workspace[data-vista="analiticas"]');
      if (vistaActualEl && vistaActualEl.style.display !== 'none' && !perms.reportes) {
        activarVistaWorkspace('bienvenida');
      }

      const formProdBox = document.getElementById('form-producto-pc');
      const btnNuevoProd = document.getElementById('btn-nuevo-producto');
      const btnEditarPrev = document.getElementById('btn-editar-preview-cat');
      permisoInventarioSesion = !!perms.inventario;
      permisoDirectorioSesion = !!perms.directorio;
      permisoFacturacionSesion = !!perms.facturacion;
      sincronizarTodosPanelesOcultables();
      const btnTogglePanelCatPerfil = document.getElementById('btn-toggle-panel-form-catalogo');
      if (btnTogglePanelCatPerfil) btnTogglePanelCatPerfil.style.display = perms.inventario ? '' : 'none';
      const btnDesdeCeroToolbarPerfil = document.getElementById('btn-crear-desde-cero-inventario');
      if (btnDesdeCeroToolbarPerfil) btnDesdeCeroToolbarPerfil.style.display = perms.inventario ? '' : 'none';
      if (btnNuevoProd) btnNuevoProd.style.display = perms.inventario ? '' : 'none';
      if (btnEditarPrev) btnEditarPrev.style.display = perms.inventario ? '' : 'none';

      const cardRoles = document.querySelector('[data-opcion-panel="roles"]');
      const cardAnalisis = document.querySelector('[data-opcion-panel="analisis"]');
      const formDian = document.getElementById('form-config-dian');
      if (cardRoles) cardRoles.style.display = perms.personal ? '' : 'none';
      if (cardAnalisis) cardAnalisis.style.display = perms.reportes ? '' : 'none';
      if (formDian) {
        formDian.querySelectorAll('input, select, button').forEach(function (ctrl) {
          ctrl.disabled = !perms.reportes;
        });
      }

      // Si el usuario estaba viendo Roles o Análisis y su rol perdió ese permiso, lo devuelve a DIAN
      const subpanelRoles = document.getElementById('subpanel-roles');
      const subpanelAnalisis = document.getElementById('subpanel-analisis');
      const cardDian = document.querySelector('[data-opcion-panel="dian"]');
      if (
        (subpanelRoles && subpanelRoles.style.display !== 'none' && !perms.personal) ||
        (subpanelAnalisis && subpanelAnalisis.style.display !== 'none' && !perms.reportes)
      ) {
        if (cardDian) cardDian.click();
      }
    }

    // --- Editor de imagen circular + zoom (Canvas HTML5) ---
    const modalCropper = document.getElementById('modal-cropper-overlay');
    const canvasCropper = document.getElementById('canvas-cropper-editor');
    const canvasPreview = document.getElementById('canvas-cropper-preview');
    const sliderZoom = document.getElementById('cropper-zoom-slider');
    const labelZoomVal = document.getElementById('cropper-zoom-valor');

    let cropperState = {
      img: null,
      originalDataUrl: '',
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      dragging: false,
      startX: 0,
      startY: 0,
      onApply: null
    };

    function dibujarCropper() {
      if (!canvasCropper || !cropperState.img) return;
      const ctx = canvasCropper.getContext('2d');
      const size = canvasCropper.width;
      const img = cropperState.img;

      const baseScale = Math.max(size / img.width, size / img.height);
      const scale = baseScale * cropperState.zoom;
      const drawW = img.width * scale;
      const drawH = img.height * scale;

      const maxPanX = Math.max(0, (drawW - size) / 2);
      const maxPanY = Math.max(0, (drawH - size) / 2);
      cropperState.offsetX = Math.max(-maxPanX, Math.min(maxPanX, cropperState.offsetX));
      cropperState.offsetY = Math.max(-maxPanY, Math.min(maxPanY, cropperState.offsetY));

      const x = (size - drawW) / 2 + cropperState.offsetX;
      const y = (size - drawH) / 2 + cropperState.offsetY;

      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, x, y, drawW, drawH);

      if (canvasPreview) {
        const pCtx = canvasPreview.getContext('2d');
        const pSize = canvasPreview.width;
        pCtx.clearRect(0, 0, pSize, pSize);
        pCtx.drawImage(canvasCropper, 0, 0, pSize, pSize);
      }
    }

    function abrirCropperDesdeDataUrl(dataUrl, titulo, onApply) {
      if (!modalCropper || !canvasCropper) return;
      const img = new Image();
      img.onload = function () {
        cropperState = {
          img: img,
          originalDataUrl: dataUrl,
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
          dragging: false,
          startX: 0,
          startY: 0,
          onApply: onApply
        };
        const tEl = document.getElementById('titulo-modal-cropper');
        if (tEl) tEl.textContent = titulo || 'Encuadrar Imagen';
        if (sliderZoom) sliderZoom.value = '1';
        if (labelZoomVal) labelZoomVal.textContent = '1.0x';
        modalCropper.classList.remove('oculto');
        dibujarCropper();
      };
      img.src = dataUrl;
    }

    function leerArchivoImagen(file, callback) {
      if (!file || !file.type.startsWith('image/')) {
        mostrarNotificacion('Selecciona un archivo de imagen válido (PNG, JPG, WebP o SVG)', 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = function (ev) {
        callback(ev.target.result);
      };
      reader.readAsDataURL(file);
    }

    if (canvasCropper) {
      canvasCropper.addEventListener('pointerdown', function (e) {
        cropperState.dragging = true;
        cropperState.startX = e.clientX - cropperState.offsetX;
        cropperState.startY = e.clientY - cropperState.offsetY;
        canvasCropper.setPointerCapture(e.pointerId);
      });
      canvasCropper.addEventListener('pointermove', function (e) {
        if (!cropperState.dragging) return;
        cropperState.offsetX = e.clientX - cropperState.startX;
        cropperState.offsetY = e.clientY - cropperState.startY;
        dibujarCropper();
      });
      canvasCropper.addEventListener('pointerup', function () {
        cropperState.dragging = false;
      });
      canvasCropper.addEventListener(
        'wheel',
        function (e) {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.12 : -0.12;
          cropperState.zoom = Math.max(1, Math.min(3, cropperState.zoom + delta));
          if (sliderZoom) sliderZoom.value = String(cropperState.zoom);
          if (labelZoomVal) labelZoomVal.textContent = cropperState.zoom.toFixed(1) + 'x';
          dibujarCropper();
        },
        { passive: false }
      );
    }

    if (sliderZoom) {
      sliderZoom.addEventListener('input', function () {
        cropperState.zoom = Number(sliderZoom.value) || 1;
        if (labelZoomVal) labelZoomVal.textContent = cropperState.zoom.toFixed(1) + 'x';
        dibujarCropper();
      });
    }

    const btnCentrarCropper = document.getElementById('btn-centrar-cropper');
    if (btnCentrarCropper) {
      btnCentrarCropper.addEventListener('click', function () {
        cropperState.offsetX = 0;
        cropperState.offsetY = 0;
        cropperState.zoom = 1;
        if (sliderZoom) sliderZoom.value = '1';
        if (labelZoomVal) labelZoomVal.textContent = '1.0x';
        dibujarCropper();
      });
    }

    function cerrarCropper() {
      if (modalCropper) modalCropper.classList.add('oculto');
    }

    const btnCerrarCropper = document.getElementById('btn-cerrar-cropper');
    const btnCancelarCropper = document.getElementById('btn-cancelar-cropper');
    if (btnCerrarCropper) btnCerrarCropper.addEventListener('click', cerrarCropper);
    if (btnCancelarCropper) btnCancelarCropper.addEventListener('click', cerrarCropper);

    const btnGuardarCropper = document.getElementById('btn-guardar-cropper');
    if (btnGuardarCropper) {
      btnGuardarCropper.addEventListener('click', function () {
        if (!canvasCropper || typeof cropperState.onApply !== 'function') return;
        // Exportación circular comprimida a 200x200 para optimizar cuota en GitHub Pages
        const outCanvas = document.createElement('canvas');
        outCanvas.width = 200;
        outCanvas.height = 200;
        const oCtx = outCanvas.getContext('2d');
        oCtx.beginPath();
        oCtx.arc(100, 100, 100, 0, Math.PI * 2);
        oCtx.closePath();
        oCtx.clip();
        oCtx.drawImage(canvasCropper, 0, 0, 200, 200);

        const croppedDataUrl = outCanvas.toDataURL('image/webp', 0.84);
        cropperState.onApply(croppedDataUrl, cropperState.originalDataUrl);
        cerrarCropper();
      });
    }

    // Eventos Identidad de Empresa
    const inputLogoEmpresa = document.getElementById('input-logo-empresa');
    if (inputLogoEmpresa) {
      inputLogoEmpresa.addEventListener('change', function () {
        const file = inputLogoEmpresa.files && inputLogoEmpresa.files[0];
        inputLogoEmpresa.value = '';
        leerArchivoImagen(file, function (dataUrl) {
          abrirCropperDesdeDataUrl(dataUrl, 'Recortar Logo de Empresa', function (cropped) {
            identidadEmpresa.logoDataUrl = cropped;
            if (guardarLocalJSON(STORAGE_KEY_IDENTIDAD, identidadEmpresa)) {
              aplicarIdentidadEmpresaEnUI();
              mostrarNotificacion('Logo de empresa actualizado y guardado', 'image');
            }
          });
        });
      });
    }

    const btnResetLogo = document.getElementById('btn-reset-logo-empresa');
    if (btnResetLogo) {
      btnResetLogo.addEventListener('click', function () {
        identidadEmpresa.logoDataUrl = '';
        guardarLocalJSON(STORAGE_KEY_IDENTIDAD, identidadEmpresa);
        aplicarIdentidadEmpresaEnUI();
        mostrarNotificacion('Isotipo .tech restaurado', 'restart_alt');
      });
    }

    const btnRestaurarMarca = document.getElementById('btn-restaurar-marca-default');
    if (btnRestaurarMarca) {
      btnRestaurarMarca.addEventListener('click', function () {
        identidadEmpresa = Object.assign({}, IDENTIDAD_DEFAULT);
        guardarLocalJSON(STORAGE_KEY_IDENTIDAD, identidadEmpresa);
        aplicarIdentidadEmpresaEnUI();
        mostrarNotificacion('Identidad base ElPuntoTech restaurada', 'restore');
      });
    }

    // PERSONALIZACIÓN DE COLORES EMPRESARIALES Y FONDOS
    const apiTema = window.ElPuntoTheme || null;
    let temaPersonalizadoBorrador = apiTema
      ? apiTema.getCustomTheme()
      : {
          dark: { accent: '#38bdf8', bgGeneral: '#0b1120', bgChrome: '#182234', bgCard: '#1e293b', bgInput: '#0f172a' },
          light: { accent: '#1769aa', bgGeneral: '#eef0f2', bgChrome: '#f5f6f7', bgCard: '#f8f9fa', bgInput: '#ffffff' }
        };
    let modoEditorTema = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

    const CAMPOS_COLOR_TEMA = [
      { key: 'accent', pickerId: 'cfg-color-accent', hexId: 'cfg-hex-accent' },
      { key: 'bgGeneral', pickerId: 'cfg-color-bg-general', hexId: 'cfg-hex-bg-general' },
      { key: 'bgChrome', pickerId: 'cfg-color-bg-chrome', hexId: 'cfg-hex-bg-chrome' },
      { key: 'bgCard', pickerId: 'cfg-color-bg-card', hexId: 'cfg-hex-bg-card' },
      { key: 'bgInput', pickerId: 'cfg-color-bg-input', hexId: 'cfg-hex-bg-input' }
    ];

    function sincronizarTabsModoTema() {
      const tabDark = document.getElementById('tab-tema-editor-dark');
      const tabLight = document.getElementById('tab-tema-editor-light');
      if (tabDark) {
        const esDark = modoEditorTema === 'dark';
        tabDark.classList.toggle('activo', esDark);
        tabDark.setAttribute('aria-selected', esDark ? 'true' : 'false');
      }
      if (tabLight) {
        const esLight = modoEditorTema === 'light';
        tabLight.classList.toggle('activo', esLight);
        tabLight.setAttribute('aria-selected', esLight ? 'true' : 'false');
      }
    }

    function actualizarEstadoPresetsTema() {
      const cont = document.getElementById('contenedor-presets-tema');
      if (!cont || !apiTema) return;
      const palActual = temaPersonalizadoBorrador[modoEditorTema];
      cont.querySelectorAll('.chip-preset-tema').forEach(function (btn) {
        const pid = btn.getAttribute('data-preset-id');
        const preset = apiTema.THEME_PRESETS.find(function (p) { return p.id === pid; });
        if (!preset) return;
        const pMode = preset[modoEditorTema];
        const coincide =
          pMode.accent === palActual.accent &&
          pMode.bgGeneral === palActual.bgGeneral &&
          pMode.bgChrome === palActual.bgChrome &&
          pMode.bgCard === palActual.bgCard &&
          pMode.bgInput === palActual.bgInput;
        btn.classList.toggle('activo', coincide);
      });
    }

    function sincronizarInputsTemaEmpresa() {
      sincronizarTabsModoTema();
      const pal = temaPersonalizadoBorrador[modoEditorTema];
      if (!pal) return;
      CAMPOS_COLOR_TEMA.forEach(function (c) {
        const val = pal[c.key] || '#38bdf8';
        const picker = document.getElementById(c.pickerId);
        const hexInp = document.getElementById(c.hexId);
        if (picker) picker.value = val;
        if (hexInp) hexInp.value = val.toUpperCase();
      });
      actualizarEstadoPresetsTema();
    }

    function renderizarPresetsTemaEmpresa() {
      const cont = document.getElementById('contenedor-presets-tema');
      if (!cont || !apiTema) return;
      cont.innerHTML = apiTema.THEME_PRESETS.map(function (p) {
        const pShow = p[modoEditorTema] || p.dark;
        return (
          '<button type="button" class="chip-preset-tema" data-preset-id="' + escaparHTML(p.id) + '">' +
            '<span class="swatch-dual-preset" aria-hidden="true">' +
              '<span style="background-color:' + escaparHTML(pShow.bgGeneral) + ';"></span>' +
              '<span style="background-color:' + escaparHTML(pShow.accent) + ';"></span>' +
            '</span>' +
            '<span>' + escaparHTML(p.nombre) + '</span>' +
          '</button>'
        );
      }).join('');

      cont.querySelectorAll('.chip-preset-tema').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-preset-id');
          const preset = apiTema.THEME_PRESETS.find(function (p) { return p.id === pid; });
          if (!preset) return;
          temaPersonalizadoBorrador = {
            dark: Object.assign({}, preset.dark),
            light: Object.assign({}, preset.light)
          };
          apiTema.applyCustomTheme(temaPersonalizadoBorrador);
          sincronizarInputsTemaEmpresa();
          mostrarNotificacion('Vista previa aplicada: ' + preset.nombre, 'palette');
        });
      });
      actualizarEstadoPresetsTema();
    }

    function cambiarModoEditorTema(nuevoModo, alternarTemaGlobal) {
      modoEditorTema = nuevoModo === 'light' ? 'light' : 'dark';
      if (alternarTemaGlobal) {
        const quiereOscuro = modoEditorTema === 'dark';
        document.documentElement.classList.toggle('dark', quiereOscuro);
        try {
          localStorage.setItem('theme', quiereOscuro ? 'dark' : 'light');
        } catch (e) {}
        actualizarIconosTema(quiereOscuro);
      }
      renderizarPresetsTemaEmpresa();
      sincronizarInputsTemaEmpresa();
    }

    const tabTemaDark = document.getElementById('tab-tema-editor-dark');
    const tabTemaLight = document.getElementById('tab-tema-editor-light');
    if (tabTemaDark) {
      tabTemaDark.addEventListener('click', function () { cambiarModoEditorTema('dark', true); });
    }
    if (tabTemaLight) {
      tabTemaLight.addEventListener('click', function () { cambiarModoEditorTema('light', true); });
    }

    document.querySelectorAll('.boton-tema').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const esOscuroAhora = document.documentElement.classList.contains('dark');
        cambiarModoEditorTema(esOscuroAhora ? 'dark' : 'light', false);
      });
    });

    CAMPOS_COLOR_TEMA.forEach(function (c) {
      const picker = document.getElementById(c.pickerId);
      const hexInp = document.getElementById(c.hexId);
      if (picker) {
        picker.addEventListener('input', function () {
          const norm = apiTema ? apiTema.normalizeHex(picker.value, '#38bdf8') : picker.value;
          temaPersonalizadoBorrador[modoEditorTema][c.key] = norm;
          if (hexInp) hexInp.value = norm.toUpperCase();
          if (apiTema) apiTema.applyCustomTheme(temaPersonalizadoBorrador);
          actualizarEstadoPresetsTema();
        });
      }
      if (hexInp) {
        hexInp.addEventListener('input', function () {
          const raw = hexInp.value.trim();
          const conHash = raw.startsWith('#') ? raw : '#' + raw;
          if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(conHash) && apiTema) {
            const norm = apiTema.normalizeHex(conHash, '#38bdf8');
            temaPersonalizadoBorrador[modoEditorTema][c.key] = norm;
            if (picker) picker.value = norm;
            apiTema.applyCustomTheme(temaPersonalizadoBorrador);
            actualizarEstadoPresetsTema();
          }
        });
        hexInp.addEventListener('blur', function () {
          const actual = temaPersonalizadoBorrador[modoEditorTema][c.key] || '#38bdf8';
          hexInp.value = actual.toUpperCase();
        });
      }
    });

    const btnGuardarTemaEmpresarial = document.getElementById('btn-guardar-tema-empresarial');
    if (btnGuardarTemaEmpresarial) {
      btnGuardarTemaEmpresarial.addEventListener('click', function () {
        if (apiTema && apiTema.saveCustomTheme(temaPersonalizadoBorrador)) {
          temaPersonalizadoBorrador = apiTema.getCustomTheme();
          sincronizarInputsTemaEmpresa();
          mostrarNotificacion('Colores empresariales aplicados y guardados', 'palette');
        }
      });
    }

    const btnRestaurarTemaDefault = document.getElementById('btn-restaurar-tema-default');
    if (btnRestaurarTemaDefault) {
      btnRestaurarTemaDefault.addEventListener('click', function () {
        if (apiTema) {
          temaPersonalizadoBorrador = apiTema.resetCustomTheme();
          sincronizarInputsTemaEmpresa();
          mostrarNotificacion('Colores base ElPuntoTech restaurados', 'restart_alt');
        }
      });
    }

    renderizarPresetsTemaEmpresa();
    sincronizarInputsTemaEmpresa();

    // Eventos Perfil de Usuario
    const chipTopbar = document.getElementById('chip-usuario-topbar');
    if (chipTopbar) {
      chipTopbar.addEventListener('click', function () {
        activarVistaWorkspace('opciones');
        const cardPerfil = document.querySelector('[data-opcion-panel="perfil"]');
        if (cardPerfil) cardPerfil.click();
      });
    }

    const inputFotoPerfil = document.getElementById('input-foto-perfil');
    if (inputFotoPerfil) {
      inputFotoPerfil.addEventListener('change', function () {
        const file = inputFotoPerfil.files && inputFotoPerfil.files[0];
        inputFotoPerfil.value = '';
        if (!sesionActual) return;
        leerArchivoImagen(file, function (dataUrl) {
          abrirCropperDesdeDataUrl(dataUrl, 'Encuadrar Foto de Perfil', function (cropped, original) {
            const actual = perfilesUsuarios[sesionActual.usuario] || {};
            perfilesUsuarios[sesionActual.usuario] = Object.assign({}, actual, {
              nombre: sesionActual.nombre,
              avatarDataUrl: cropped,
              avatarOriginalDataUrl: original.length < 450000 ? original : cropped
            });
            if (guardarLocalJSON(STORAGE_KEY_PERFILES, perfilesUsuarios)) {
              aplicarPerfilUsuarioEnUI(sesionActual);
              mostrarNotificacion('Foto de perfil actualizada', 'account_circle');
            }
          });
        });
      });
    }

    const btnReencuadrarPerfil = document.getElementById('btn-reencuadrar-perfil');
    if (btnReencuadrarPerfil) {
      btnReencuadrarPerfil.addEventListener('click', function () {
        if (!sesionActual) return;
        const perfil = obtenerPerfilEfectivo(sesionActual);
        const src = perfil.avatarOriginalDataUrl || perfil.avatarDataUrl;
        if (!src) return;
        abrirCropperDesdeDataUrl(src, 'Reencuadrar Foto de Perfil', function (cropped, original) {
          perfilesUsuarios[sesionActual.usuario] = Object.assign(
            {},
            perfilesUsuarios[sesionActual.usuario] || {},
            {
              nombre: perfil.nombre,
              avatarDataUrl: cropped,
              avatarOriginalDataUrl: original
            }
          );
          guardarLocalJSON(STORAGE_KEY_PERFILES, perfilesUsuarios);
          aplicarPerfilUsuarioEnUI(sesionActual);
          mostrarNotificacion('Encuadre actualizado', 'crop');
        });
      });
    }

    const btnQuitarFotoPerfil = document.getElementById('btn-quitar-foto-perfil');
    if (btnQuitarFotoPerfil) {
      btnQuitarFotoPerfil.addEventListener('click', function () {
        if (!sesionActual) return;
        const actual = perfilesUsuarios[sesionActual.usuario] || {};
        perfilesUsuarios[sesionActual.usuario] = Object.assign({}, actual, {
          avatarDataUrl: '',
          avatarOriginalDataUrl: ''
        });
        guardarLocalJSON(STORAGE_KEY_PERFILES, perfilesUsuarios);
        aplicarPerfilUsuarioEnUI(sesionActual);
        mostrarNotificacion('Foto removida (usando respaldo de iniciales)', 'person');
      });
    }

    const formEditarPerfil = document.getElementById('form-editar-perfil-usuario');
    if (formEditarPerfil) {
      formEditarPerfil.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!sesionActual) return;
        const nuevoNombre = document.getElementById('perfil-nombre-usuario').value.trim();
        if (nuevoNombre.length < 2) {
          mostrarNotificacion('Ingresa un nombre válido (mínimo 2 caracteres)', 'warning');
          return;
        }
        const actual = perfilesUsuarios[sesionActual.usuario] || {};
        perfilesUsuarios[sesionActual.usuario] = Object.assign({}, actual, {
          nombre: nuevoNombre
        });
        guardarLocalJSON(STORAGE_KEY_PERFILES, perfilesUsuarios);
        aplicarPerfilUsuarioEnUI(sesionActual);
        mostrarNotificacion('Perfil de usuario actualizado', 'verified_user');
      });
    }

// Exportar / Importar JSON para portabilidad en GitHub Pages
    const btnExportarRespaldo = document.getElementById('btn-exportar-respaldo');
    if (btnExportarRespaldo) {
      btnExportarRespaldo.addEventListener('click', function () {
        const payload = {
          version: 2,
          fecha: new Date().toISOString(),
          identidadEmpresa: identidadEmpresa,
          perfilesUsuarios: perfilesUsuarios,
          rolesSistema: rolesSistema,
          colaboradoresSistema: colaboradoresSistema,
          estadoTurnos: estadoTurnos,
          estadoImpresoras: estadoImpresoras,
          temaPersonalizado: temaPersonalizadoBorrador
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'respaldo-elpuntotech-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        URL.revokeObjectURL(url);
        mostrarNotificacion('Respaldo JSON descargado', 'download');
      });
    }

    const inputImportarRespaldo = document.getElementById('input-importar-respaldo');
    if (inputImportarRespaldo) {
      inputImportarRespaldo.addEventListener('change', function () {
        const file = inputImportarRespaldo.files && inputImportarRespaldo.files[0];
        inputImportarRespaldo.value = '';
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (ev) {
          try {
            const data = JSON.parse(String(ev.target.result || '{}'));
            if (data.identidadEmpresa) {
              identidadEmpresa = Object.assign({}, IDENTIDAD_DEFAULT, data.identidadEmpresa);
              guardarLocalJSON(STORAGE_KEY_IDENTIDAD, identidadEmpresa);
            }
            if (data.perfilesUsuarios && typeof data.perfilesUsuarios === 'object') {
              perfilesUsuarios = data.perfilesUsuarios;
              guardarLocalJSON(STORAGE_KEY_PERFILES, perfilesUsuarios);
            }
            if (Array.isArray(data.rolesSistema) && data.rolesSistema.length) {
              rolesSistema = data.rolesSistema;
            }
            if (Array.isArray(data.colaboradoresSistema) && data.colaboradoresSistema.length) {
              colaboradoresSistema = data.colaboradoresSistema;
            }
            guardarRolesYColaboradores();

            if (data.estadoTurnos && typeof data.estadoTurnos === 'object') {
              estadoTurnos = {
                turnoActivo: data.estadoTurnos.turnoActivo || null,
                historial: Array.isArray(data.estadoTurnos.historial) ? data.estadoTurnos.historial : []
              };
              guardarEstadoTurnos();
            }
            if (data.estadoImpresoras && Array.isArray(data.estadoImpresoras.disponibles)) {
              estadoImpresoras = data.estadoImpresoras;
              guardarEstadoImpresoras();
              renderizarGestorImpresoras();
            }
            if (data.temaPersonalizado && typeof data.temaPersonalizado === 'object' && apiTema) {
              apiTema.saveCustomTheme(data.temaPersonalizado);
              temaPersonalizadoBorrador = apiTema.getCustomTheme();
              sincronizarInputsTemaEmpresa();
            }

            aplicarIdentidadEmpresaEnUI();
            if (sesionActual) aplicarPerfilUsuarioEnUI(sesionActual);
            renderizarRolesEditables();
            renderizarColaboradores();
            renderizarControlTurnos();
            renderizarTablaLoginDemo();
            mostrarNotificacion('Respaldo restaurado correctamente', 'upload');
          } catch (err) {
            mostrarNotificacion('El archivo JSON no es válido', 'warning');
          }
        };
        reader.readAsText(file);
      });
    }

    aplicarIdentidadEmpresaEnUI();

    // --- Aplicar sesión activa ---
    function entrarAlSistema(cuenta) {
      try {
        sessionStorage.setItem('elpuntotech_sesion', JSON.stringify(cuenta));
      } catch (e) {}

      pantallaLogin.classList.add('oculto');
      appPC.classList.remove('oculto');

      const saludoRol = document.getElementById('bienvenida-saludo-rol');
      const userTop = document.getElementById('topbar-usuario-nombre');
      const rolTop = document.getElementById('topbar-usuario-rol');

      if (saludoRol) {
        saludoRol.textContent =
          'Sesión activa: ' + cuenta.nombre + ' · Rol: ' + cuenta.rol;
      }
      if (userTop) userTop.textContent = cuenta.nombre;
      if (rolTop) rolTop.textContent = cuenta.rol;

      const hashInicial = (window.location.hash || '').replace('#', '');
      if (TITULOS_VISTAS[hashInicial]) {
        activarVistaWorkspace(hashInicial);
      } else {
        window.history.replaceState(window.history.state, '', '#bienvenida');
        activarVistaWorkspace('bienvenida');
      }

      renderizarProductosFacturacion('');
      renderizarTicketFactura();
      renderizarCatalogo('');
      renderizarDirectorio();
      aplicarIdentidadEmpresaEnUI();
      aplicarPerfilUsuarioEnUI(cuenta);
    }

    function cerrarSesionDemo() {
      try {
        sessionStorage.removeItem('elpuntotech_sesion');
      } catch (e) {}
      appPC.classList.add('oculto');
      pantallaLogin.classList.remove('oculto');
      window.location.hash = '';
      mostrarNotificacion('Sesión cerrada correctamente', 'logout');
    }

    const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
    if (btnCerrarSesion) {
      btnCerrarSesion.addEventListener('click', cerrarSesionDemo);
    }

    // --- Eventos de Login y Tabla Demo ---
    const formLogin = document.getElementById('form-login-demo');
    const inputUsuario = document.getElementById('login-usuario');
    const inputClave = document.getElementById('login-clave');
    const alertaLogin = document.getElementById('alerta-login-error');

    if (formLogin) {
      formLogin.addEventListener('submit', function (e) {
        e.preventDefault();
        const u = (inputUsuario.value || '').trim().toLowerCase();
        const c = (inputClave.value || '').trim();
        const cuentasActivas = construirMapaCuentasActivas();
        const cuenta = cuentasActivas[u];

        if (!cuenta || cuenta.clave !== c) {
          if (alertaLogin) {
            alertaLogin.textContent =
              'Usuario o contraseña incorrectos. Usa una cuenta de la tabla demo (clave: 1234).';
            alertaLogin.classList.add('visible');
          }
          return;
        }
        if (alertaLogin) alertaLogin.classList.remove('visible');
        entrarAlSistema(cuenta);
        mostrarNotificacion('Bienvenido a ElPuntoTech (' + cuenta.rol + ')', 'verified_user');
      });
    }

    const btnOlvidoClave = document.getElementById('btn-olvido-clave');
    const btnAyudaLogin = document.getElementById('btn-ayuda-login');
    const cajaInfoLogin = document.getElementById('caja-info-ayuda-login');

    if (btnOlvidoClave && cajaInfoLogin) {
      btnOlvidoClave.addEventListener('click', function () {
        cajaInfoLogin.innerHTML =
          '<strong>Recuperación de contraseña (Demo):</strong> En esta versión de demostración todas las cuentas utilizan la clave temporal <code style="font-family:JetBrains Mono,monospace;">1234</code>. Puedes hacer clic en <em>Entrar ahora</em> en la tabla derecha.';
      });
    }

    if (btnAyudaLogin && cajaInfoLogin) {
      btnAyudaLogin.addEventListener('click', function () {
        cajaInfoLogin.innerHTML =
          '<strong>Ayuda de acceso:</strong> Selecciona cualquiera de los 3 perfiles de la tabla (<em>Empleado de Caja</em>, <em>Administrador</em> o <em>Gerente</em>) para ingresar a la pantalla de bienvenida y probar los módulos del sistema POS.';
      });
    }

    // --- MÓDULO FACTURACIÓN ---
    function renderizarProductosFacturacion(filtro) {
      const contenedor = document.getElementById('lista-productos-pos');
      if (!contenedor) return;
      const q = (filtro || '').trim().toLowerCase();
      const selFiltroCatPos = document.getElementById('filtro-categoria-pos');
      const categoriaFiltroPos = selFiltroCatPos ? selFiltroCatPos.value : '';
      const filtrados = productos.filter(function (p) {
        if (categoriaFiltroPos && p.categoria !== categoriaFiltroPos) return false;
        const camposProducto = [p.nombre, p.id, p.categoria, p.tipoComponente || '']
          .join(' ')
          .toLowerCase();
        return (
          camposProducto.includes(q) ||
          (p.variantes || []).some(function (variante) {
            return (
              obtenerEtiquetaVariante(variante, p.tipoComponente).toLowerCase().includes(q) ||
              variante.id.toLowerCase().includes(q)
            );
          })
        );
      });

      if (filtrados.length === 0) {
        contenedor.innerHTML =
          '<div class="estado-vacio-productos" role="status">' +
          '<p style="margin:0;">No se encontraron productos que coincidan con la búsqueda.</p>' +
          (esGerenteActual()
            ? '<button type="button" class="btn-pos-primario btn-pos-sm" data-crear-desde-cero-pos>' +
              '<i class="material-icons" style="font-size:1rem;" aria-hidden="true">add_circle</i>' +
              '<span>¿No existe? Créalo desde cero (Gerente)</span></button>'
            : '<p style="margin:0.45rem 0 0;font-size:0.8rem;">Si no existe en catálogo, un Gerente puede crearlo desde cero en Inventario.</p>') +
          '</div>';
        const btnCrearPos = contenedor.querySelector('[data-crear-desde-cero-pos]');
        if (btnCrearPos) {
          btnCrearPos.addEventListener('click', function () {
            activarVistaWorkspace('catalogo');
            setPanelCatalogoOculto(false);
            limpiarFormProducto();
            abrirModalDesdeCero();
          });
        }
        return;
      }

      contenedor.innerHTML = filtrados
        .map(function (p) {
          const variantes = p.variantes || [];
          const productoCoincide =
            [p.nombre, p.id, p.categoria, p.tipoComponente || '']
              .join(' ')
              .toLowerCase()
              .includes(q);
          const variantesVisibles = variantes.filter(function (variante) {
            return (
              productoCoincide ||
              obtenerEtiquetaVariante(variante, p.tipoComponente).toLowerCase().includes(q) ||
              variante.id.toLowerCase().includes(q)
            );
          });
          const variantesConStock = variantesVisibles.filter(function (variante) {
            return variante.stock > 0;
          });
          const varianteInicial = variantesConStock[0] || variantesVisibles[0];
          const selectorVariante = variantes.length
            ? '<label class="selector-variante-pos">' +
              escaparHTML(obtenerEtiquetaSelectorVariante(p.tipoComponente)) +
              '<select data-variante-pos="' +
              escaparHTML(p.id) +
              '"' +
              (variantesConStock.length === 0 ? ' disabled' : '') +
              '>' +
              variantesVisibles
                .map(function (variante) {
                  return (
                    '<option value="' +
                    escaparHTML(variante.id) +
                    '"' +
                    (variante.id === (varianteInicial && varianteInicial.id) ? ' selected' : '') +
                    (variante.stock <= 0 ? ' disabled' : '') +
                    '>' +
                    escaparHTML(obtenerEtiquetaVariante(variante, p.tipoComponente)) +
                    ' · Stock: ' +
                    variante.stock +
                    '</option>'
                  );
                })
                .join('') +
              '</select></label>'
            : '';
          const stockMostrado = variantes.length
            ? sumarStockVariantes(variantes)
            : p.stock;
          const sinStock = variantes.length
            ? variantesConStock.length === 0
            : p.stock <= 0;
          return (
            '<div class="fila-producto-pos' +
            (variantes.length ? ' fila-producto-con-variantes' : '') +
            '">' +
            '<div class="icono-item-pos"><i class="material-icons">' +
            escaparHTML(p.icono) +
            '</i></div>' +
            '<div class="datos-producto-pos">' +
            '<strong style="display:block;font-size:0.93rem;">' +
            escaparHTML(p.nombre) +
            '</strong>' +
            '<span style="font-size:0.78rem;color:var(--text-secondary);">' +
            escaparHTML(p.id) +
            ' · Stock: ' +
            stockMostrado +
            ' und.</span>' +
            selectorVariante +
            '</div>' +
            '<span class="precio-pill-pos">' +
            formatoCOP(p.precio) +
            '</span>' +
            '<button type="button" class="btn-pos-primario btn-pos-sm" data-add-factura="' +
            escaparHTML(p.id) +
            '"' +
            (sinStock ? ' disabled' : '') +
            '>' +
            '<i class="material-icons" style="font-size:1rem;">add</i>Agregar' +
            '</button>' +
            '</div>'
          );
        })
        .join('');

      contenedor.querySelectorAll('[data-add-factura]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const fila = btn.closest('.fila-producto-pos');
          const selector = fila && fila.querySelector('[data-variante-pos]');
          agregarAFactura(btn.dataset.addFactura, selector ? selector.value : null);
        });
      });
    }

    function agregarAFactura(sku, varianteId) {
      const prod = productos.find(function (p) {
        return p.id === sku;
      });
      if (!prod) return;
      const variante = (prod.variantes || []).find(function (item) {
        return item.id === varianteId;
      });
      if (prod.variantes && prod.variantes.length && !variante) {
        mostrarNotificacion('Selecciona una variante disponible', 'warning');
        return;
      }
      const idLinea = variante ? variante.id : prod.id;
      const stockDisponible = variante ? variante.stock : prod.stock;
      const existente = carritoFactura.find(function (item) {
        return item.id === idLinea;
      });
      if (existente) {
        if (existente.cantidad < stockDisponible) {
          existente.cantidad += 1;
        } else {
          mostrarNotificacion('Stock máximo alcanzado para ' + prod.nombre, 'warning');
          return;
        }
      } else {
        if (stockDisponible <= 0) {
          mostrarNotificacion('Producto sin existencias en inventario', 'warning');
          return;
        }
        carritoFactura.push({
          id: idLinea,
          productoId: prod.id,
          varianteId: variante ? variante.id : null,
          nombre: prod.nombre,
          categoria: prod.categoria,
          detalleVariante: variante
            ? obtenerEtiquetaVariante(variante, prod.tipoComponente)
            : '',
          precio: prod.precio,
          cantidad: 1
        });
      }
      if (typeof setPanelOcultable === 'function' && panelesOcultables.ticket) {
        setPanelOcultable(panelesOcultables.ticket, false);
      }
      renderizarTicketFactura();
      if (window.anunciarAccesibilidadPOS) {
        window.anunciarAccesibilidadPOS(
          'Agregado a la factura: ' +
            prod.nombre +
            (variante ? ', ' + obtenerEtiquetaVariante(variante, prod.tipoComponente) : '') +
            '. Cantidad: ' +
            (existente ? existente.cantidad : 1)
        );
      }
    }

    // Cambio en vivo según el efectivo recibido (recibido − total)
    function obtenerTotalTicketActual() {
      const subtotalActual = carritoFactura.reduce(function (acc, i) {
        return acc + i.precio * i.cantidad;
      }, 0);
      return calcularDescuentoFactura(subtotalActual, descuentoTipo, descuentoValor).total;
    }

    function actualizarCambioEfectivo() {
      const selPagoCambio = document.getElementById('select-metodo-pago');
      const inpRecibidoCambio = document.getElementById('input-monto-recibido');
      const grupoRecibido = document.getElementById('grupo-monto-recibido');
      const lineaCambio = document.getElementById('linea-cambio-efectivo');
      const textoCambio = document.getElementById('texto-cambio-efectivo');
      const valorCambio = document.getElementById('valor-cambio-efectivo');
      if (!inpRecibidoCambio || !lineaCambio) return;
      const esEfectivo = !selPagoCambio || selPagoCambio.value === 'efectivo';
      if (grupoRecibido) grupoRecibido.classList.toggle('oculto', !esEfectivo);
      if (!esEfectivo) {
        lineaCambio.classList.add('oculto');
        return;
      }
      const totalActual = obtenerTotalTicketActual();
      const recibidoActual = Number(inpRecibidoCambio.value) || 0;
      if (!recibidoActual || totalActual <= 0) {
        lineaCambio.classList.add('oculto');
        return;
      }
      lineaCambio.classList.remove('oculto');
      const alcanza = recibidoActual >= totalActual;
      lineaCambio.classList.toggle('cambio-ok', alcanza);
      lineaCambio.classList.toggle('cambio-faltante', !alcanza);
      if (textoCambio) textoCambio.textContent = alcanza ? 'Cambio a devolver:' : 'Falta para completar:';
      if (valorCambio) {
        valorCambio.textContent = formatoCOP(alcanza ? recibidoActual - totalActual : totalActual - recibidoActual);
      }
    }

    // Móvil: barra fija inferior con total + hoja inferior del ticket
    function sincronizarTicketMovil() {
      const panelTicket = document.getElementById('panel-ticket-factura');
      const barraMovil = document.getElementById('barra-resumen-factura-movil');
      const backdropMovil = document.getElementById('backdrop-ticket-movil');
      const btnVerFactura = document.getElementById('btn-ver-factura-movil');
      const textoTotalMovil = document.getElementById('resumen-movil-total');
      const textoItemsMovil = document.getElementById('resumen-movil-items');
      if (!panelTicket || !barraMovil) return;
      const cfgTicket = typeof panelesOcultables !== 'undefined' ? panelesOcultables.ticket : null;
      const vistaActiva = document.documentElement.classList.contains('vista-facturacion-activa');
      const puedeVer = vistaActiva && cfgTicket && cfgTicket.permiso() && !cfgTicket.oculto;
      barraMovil.classList.toggle('oculto', !puedeVer);
      const abierto = panelTicket.classList.contains('abierto');
      if (backdropMovil) backdropMovil.classList.toggle('oculto', !abierto || !puedeVer);
      if (btnVerFactura) {
        btnVerFactura.setAttribute('aria-expanded', String(abierto));
        const spanBtnVer = btnVerFactura.querySelector('span');
        if (spanBtnVer) spanBtnVer.textContent = abierto ? 'Cerrar factura' : 'Ver factura';
      }
      const totalMovil = obtenerTotalTicketActual();
      const cantidadItems = carritoFactura.reduce(function (acc, i) { return acc + i.cantidad; }, 0);
      if (textoTotalMovil) textoTotalMovil.textContent = formatoCOP(totalMovil);
      if (textoItemsMovil) {
        textoItemsMovil.textContent = cantidadItems === 0
          ? 'Sin productos'
          : cantidadItems + (cantidadItems === 1 ? ' ítem en la factura' : ' ítems en la factura');
      }
    }

    const btnVerFacturaMovil = document.getElementById('btn-ver-factura-movil');
    if (btnVerFacturaMovil) {
      btnVerFacturaMovil.addEventListener('click', function () {
        const panelTicketBtn = document.getElementById('panel-ticket-factura');
        if (!panelTicketBtn) return;
        panelTicketBtn.classList.toggle('abierto');
        sincronizarTicketMovil();
      });
    }
    const btnCerrarTicketMovil = document.getElementById('btn-cerrar-ticket-movil');
    if (btnCerrarTicketMovil) {
      btnCerrarTicketMovil.addEventListener('click', function () {
        const panelTicketBtn = document.getElementById('panel-ticket-factura');
        if (panelTicketBtn) panelTicketBtn.classList.remove('abierto');
        sincronizarTicketMovil();
      });
    }
    const backdropTicketMovil = document.getElementById('backdrop-ticket-movil');
    if (backdropTicketMovil) {
      backdropTicketMovil.addEventListener('click', function () {
        const panelTicketBtn = document.getElementById('panel-ticket-factura');
        if (panelTicketBtn) panelTicketBtn.classList.remove('abierto');
        sincronizarTicketMovil();
      });
    }

    function renderizarTicketFactura() {
      const listaEl = document.getElementById('items-ticket-factura');
      const subEl = document.getElementById('factura-subtotal');
      const descEl = document.getElementById('factura-descuento');
      const totalEl = document.getElementById('factura-total');
      const numEl = document.getElementById('numero-factura-actual');
      if (!listaEl) return;

      if (numEl) numEl.textContent = 'FAC-2026-' + String(consecutivoFactura).padStart(4, '0');

      if (carritoFactura.length === 0) {
        listaEl.innerHTML =
          '<div style="text-align:center;padding:2.25rem 1rem;color:var(--text-secondary);font-size:0.86rem;">Agrega productos electrónicos desde el listado izquierdo para iniciar la factura.</div>';
      } else {
        listaEl.innerHTML = carritoFactura
          .map(function (item) {
            const prodLineaCant = productos.find(function (p) {
              return p.id === (item.productoId || item.id);
            });
            const varLineaCant = prodLineaCant && (prodLineaCant.variantes || []).find(function (v) {
              return v.id === item.varianteId;
            });
            const stockMaxCant = varLineaCant ? varLineaCant.stock : (prodLineaCant ? prodLineaCant.stock : item.cantidad);
            return (
              '<div class="item-ticket-linea">' +
              '<div style="flex:1;min-width:0;">' +
              '<strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
              escaparHTML(item.nombre) +
              '</strong>' +
              (item.detalleVariante
                ? '<span class="detalle-variante-ticket">' +
                  escaparHTML(item.detalleVariante) +
                  '</span>'
                : '') +
              '<span style="font-size:0.76rem;color:var(--text-secondary);">' +
              formatoCOP(item.precio) +
              ' c/u</span>' +
              '</div>' +
              '<div class="controles-cant-ticket">' +
              '<label class="texto-solo-lector" for="cant-' + escaparHTML(item.id) + '">Cantidad de ' +
              escaparHTML(item.nombre + (item.detalleVariante ? ' ' + item.detalleVariante : '')) +
              '</label>' +
              '<input type="number" class="input-cantidad-ticket celda-codigo" id="cant-' + escaparHTML(item.id) + '" value="' +
              item.cantidad +
              '" min="1" max="' + stockMaxCant + '" step="1" inputmode="numeric" data-cantidad-sku="' +
              escaparHTML(item.id) +
              '" title="Cantidad (máx. ' + stockMaxCant + ' en stock)" aria-label="Cantidad de ' +
              escaparHTML(item.nombre + (item.detalleVariante ? ' ' + item.detalleVariante : '')) +
              '">' +
              '<button type="button" class="btn-mini-cant" style="color:#ef4444;" aria-label="Quitar ' +
              escaparHTML(item.nombre + (item.detalleVariante ? ' ' + item.detalleVariante : '')) +
              ' de la factura" data-quitar-sku="' +
              item.id +
              '" title="Quitar">×</button>' +
              '</div>' +
              '</div>'
            );
          })
          .join('');
      }

      // Cantidad editable con número (sin botones +/−): valida entero >= 1 y tope de stock
      listaEl.querySelectorAll('[data-cantidad-sku]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          const sku = inp.dataset.cantidadSku;
          const idx = carritoFactura.findIndex(function (i) {
            return i.id === sku;
          });
          if (idx === -1) return;
          const linea = carritoFactura[idx];
          const productoLinea = productos.find(function (p) {
            return p.id === (linea.productoId || linea.id);
          });
          const varianteLinea = productoLinea && (productoLinea.variantes || []).find(function (v) {
            return v.id === linea.varianteId;
          });
          const stockLinea = varianteLinea ? varianteLinea.stock : (productoLinea ? productoLinea.stock : linea.cantidad);
          let nuevaCantidad = parseInt(inp.value, 10);
          if (isNaN(nuevaCantidad) || nuevaCantidad < 1) {
            mostrarNotificacion('La cantidad mínima es 1. Para retirar el producto usa la ×.', 'warning');
            renderizarTicketFactura();
            return;
          }
          if (nuevaCantidad > stockLinea) {
            nuevaCantidad = stockLinea;
            mostrarNotificacion(
              'Stock máximo alcanzado para ' + linea.nombre + ' (' + stockLinea + ' und.).',
              'warning'
            );
          }
          linea.cantidad = nuevaCantidad;
          if (window.anunciarAccesibilidadPOS) {
            window.anunciarAccesibilidadPOS('Cantidad de ' + linea.nombre + ': ' + linea.cantidad);
          }
          renderizarTicketFactura();
        });
      });

      listaEl.querySelectorAll('[data-quitar-sku]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sku = btn.dataset.quitarSku;
          const itemQuitado = carritoFactura.find(function (item) {
            return item.id === sku;
          });
          carritoFactura = carritoFactura.filter(function (i) {
            return i.id !== sku;
          });
          if (itemQuitado && window.anunciarAccesibilidadPOS) {
            window.anunciarAccesibilidadPOS('Producto quitado de la factura: ' + itemQuitado.nombre);
          }
          renderizarTicketFactura();
        });
      });

      const subtotal = carritoFactura.reduce(function (acc, item) {
        return acc + item.precio * item.cantidad;
      }, 0);
      const resDesc = calcularDescuentoFactura(subtotal, descuentoTipo, descuentoValor);

      if (subEl) subEl.textContent = formatoCOP(subtotal);
      if (descEl) descEl.textContent = '- ' + formatoCOP(resDesc.monto) + ' (' + resDesc.etiqueta + ')';
      if (totalEl) totalEl.textContent = formatoCOP(resDesc.total);

      const filaMotivo = document.getElementById('fila-motivo-descuento');
      const textoMotivo = document.getElementById('factura-descuento-motivo');
      const btnDesc = document.getElementById('btn-aplicar-descuento');

      if (filaMotivo && textoMotivo) {
        if (descuentoValor > 0 && descuentoMotivo) {
          filaMotivo.classList.remove('oculto');
          textoMotivo.textContent = descuentoMotivo;
        } else {
          filaMotivo.classList.add('oculto');
          textoMotivo.textContent = '—';
        }
      }

      if (btnDesc) {
        btnDesc.classList.toggle('btn-descuento-activo', descuentoValor > 0);
        const spanBtn = btnDesc.querySelector('span');
        if (spanBtn) {
          spanBtn.textContent = descuentoValor > 0 ? 'Descuento (' + resDesc.etiqueta + ')' : 'Descuento';
        }
      }

      actualizarCambioEfectivo();
      sincronizarTicketMovil();
    }

    const inpMontoRecibidoEfectivo = document.getElementById('input-monto-recibido');
    if (inpMontoRecibidoEfectivo) {
      inpMontoRecibidoEfectivo.addEventListener('input', actualizarCambioEfectivo);
    }
    const selMetodoPagoEfectivo = document.getElementById('select-metodo-pago');
    if (selMetodoPagoEfectivo) {
      selMetodoPagoEfectivo.addEventListener('change', actualizarCambioEfectivo);
    }
    document.querySelectorAll('[data-monto-chip]').forEach(function (chipMonto) {
      chipMonto.addEventListener('click', function () {
        const inpMonto = document.getElementById('input-monto-recibido');
        if (!inpMonto) return;
        inpMonto.value = chipMonto.dataset.montoChip === 'exacto'
          ? String(Math.round(obtenerTotalTicketActual()))
          : chipMonto.dataset.montoChip;
        actualizarCambioEfectivo();
        inpMonto.focus();
      });
    });
    actualizarCambioEfectivo();

    const inputBuscarPos = document.getElementById('buscador-productos-pos');
    if (inputBuscarPos) {
      inputBuscarPos.addEventListener('input', function () {
        renderizarProductosFacturacion(inputBuscarPos.value);
      });
    }
    const selFiltroCategoriaPos = document.getElementById('filtro-categoria-pos');
    if (selFiltroCategoriaPos) {
      selFiltroCategoriaPos.addEventListener('change', function () {
        renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
      });
    }

    // --- OVERLAY DE DESCUENTO CON MONTO Y MOTIVO ---
    const btnDescuento = document.getElementById('btn-aplicar-descuento');
    const modalDescuento = document.getElementById('modal-descuento-overlay');
    const formDescuento = document.getElementById('form-descuento-pos');
    const inputValorDesc = document.getElementById('input-valor-descuento');
    const selectMotivoDesc = document.getElementById('select-motivo-descuento');
    const inputDetalleDesc = document.getElementById('input-motivo-detalle');
    const alertaDescError = document.getElementById('alerta-descuento-error');
    const btnQuitarDesc = document.getElementById('btn-quitar-descuento');
    const btnCerrarModalDesc = document.getElementById('btn-cerrar-modal-descuento');
    const btnCancelarDesc = document.getElementById('btn-cancelar-descuento');

    let tipoDescuentoDraft = 'porcentaje';

    function obtenerSubtotalActual() {
      return carritoFactura.reduce(function (acc, item) {
        return acc + item.precio * item.cantidad;
      }, 0);
    }

    function actualizarTabsTipoDescuento(tipo) {
      tipoDescuentoDraft = tipo;
      const tabPct = document.getElementById('tab-desc-porcentaje');
      const tabFijo = document.getElementById('tab-desc-fijo');
      const bloquePresets = document.getElementById('bloque-presets-porcentaje');
      const labelValor = document.getElementById('label-valor-descuento');

      if (tabPct) {
        tabPct.className = tipo === 'porcentaje' ? 'btn-pos-primario btn-pos-sm' : 'btn-pos-secundario btn-pos-sm';
      }
      if (tabFijo) {
        tabFijo.className = tipo === 'fijo' ? 'btn-pos-primario btn-pos-sm' : 'btn-pos-secundario btn-pos-sm';
      }
      if (bloquePresets) {
        bloquePresets.style.display = tipo === 'porcentaje' ? 'flex' : 'none';
      }
      if (labelValor) {
        labelValor.textContent = tipo === 'porcentaje' ? 'Cuánto descuento (%) *' : 'Cuánto descuento ($ COP) *';
      }
      if (inputValorDesc) {
        inputValorDesc.max = tipo === 'porcentaje' ? '100' : '';
        inputValorDesc.step = tipo === 'porcentaje' ? '1' : '500';
        inputValorDesc.placeholder = tipo === 'porcentaje' ? 'Ej. 10' : 'Ej. 15000';
      }
    }

    function actualizarPreviewDescuento() {
      const subtotal = obtenerSubtotalActual();
      const val = Number(inputValorDesc ? inputValorDesc.value : 0) || 0;
      const res = calcularDescuentoFactura(subtotal, tipoDescuentoDraft, val);

      const prevSub = document.getElementById('preview-desc-subtotal');
      const prevMonto = document.getElementById('preview-desc-monto');
      const prevTotal = document.getElementById('preview-desc-total');

      if (prevSub) prevSub.textContent = formatoCOP(subtotal);
      if (prevMonto) {
        const pctPreview = tipoDescuentoDraft === 'porcentaje'
          ? val
          : (subtotal > 0 ? (val / subtotal) * 100 : 0);
        const requiereGerenteDesc = pctPreview > 20 && !esGerenteActual();
        prevMonto.textContent = '- ' + formatoCOP(res.monto) + ' (' + res.etiqueta + ')' +
          (requiereGerenteDesc ? ' · requiere permiso del Gerente' : '');
        prevMonto.style.color = requiereGerenteDesc ? '#ef4444' : '';
      }
      if (prevTotal) prevTotal.textContent = formatoCOP(res.total);

      document.querySelectorAll('[data-preset-pct]').forEach(function (chip) {
        const esActivo = tipoDescuentoDraft === 'porcentaje' && Number(chip.dataset.presetPct) === val;
        chip.className = esActivo
          ? 'btn-pos-primario btn-pos-sm chip-pct-btn'
          : 'btn-pos-secundario btn-pos-sm chip-pct-btn';
      });
    }

    function abrirModalDescuento() {
      if (!modalDescuento) return;
      if (alertaDescError) alertaDescError.classList.remove('visible');

      const subNum = document.getElementById('subtitulo-modal-descuento');
      if (subNum) {
        subNum.textContent = 'Comprobante FAC-2026-' + String(consecutivoFactura).padStart(4, '0');
      }

      actualizarTabsTipoDescuento(descuentoTipo);
      if (inputValorDesc) {
        inputValorDesc.value = descuentoValor > 0 ? String(descuentoValor) : '';
      }

      if (selectMotivoDesc && inputDetalleDesc) {
        if (!descuentoMotivo) {
          selectMotivoDesc.value = '';
          inputDetalleDesc.value = '';
        } else {
          const partes = descuentoMotivo.split(' — ');
          const opcionExiste = Array.from(selectMotivoDesc.options).some(function (opt) {
            return opt.value === partes[0];
          });
          if (opcionExiste) {
            selectMotivoDesc.value = partes[0];
            inputDetalleDesc.value = partes.slice(1).join(' — ');
          } else {
            selectMotivoDesc.value = 'Otro';
            inputDetalleDesc.value = descuentoMotivo;
          }
        }
      }

      if (btnQuitarDesc) {
        btnQuitarDesc.style.visibility = descuentoValor > 0 ? 'visible' : 'hidden';
      }

      actualizarPreviewDescuento();
      modalDescuento.classList.remove('oculto');
      if (inputValorDesc) inputValorDesc.focus();
    }

    function cerrarModalDescuento() {
      if (modalDescuento) modalDescuento.classList.add('oculto');
    }

    if (btnDescuento) {
      btnDescuento.addEventListener('click', abrirModalDescuento);
    }
    if (btnCerrarModalDesc) {
      btnCerrarModalDesc.addEventListener('click', cerrarModalDescuento);
    }
    if (btnCancelarDesc) {
      btnCancelarDesc.addEventListener('click', cerrarModalDescuento);
    }
    if (modalDescuento) {
      modalDescuento.addEventListener('click', function (e) {
        if (e.target === modalDescuento) cerrarModalDescuento();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalDescuento && !modalDescuento.classList.contains('oculto')) {
        cerrarModalDescuento();
      }
    });

    document.querySelectorAll('[data-tipo-desc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        actualizarTabsTipoDescuento(btn.dataset.tipoDesc);
        actualizarPreviewDescuento();
      });
    });

    document.querySelectorAll('[data-preset-pct]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        actualizarTabsTipoDescuento('porcentaje');
        if (inputValorDesc) inputValorDesc.value = chip.dataset.presetPct;
        actualizarPreviewDescuento();
      });
    });

    if (inputValorDesc) {
      inputValorDesc.addEventListener('input', actualizarPreviewDescuento);
    }

    if (selectMotivoDesc) {
      selectMotivoDesc.addEventListener('change', function () {
        const lblDet = document.getElementById('label-motivo-detalle');
        if (lblDet) {
          lblDet.textContent =
            selectMotivoDesc.value === 'Otro'
              ? 'Especifica el motivo del descuento *'
              : 'Detalle u observación (opcional)';
        }
      });
    }

    if (btnQuitarDesc) {
      btnQuitarDesc.addEventListener('click', function () {
        descuentoTipo = 'porcentaje';
        descuentoValor = 0;
        descuentoMotivo = '';
        renderizarTicketFactura();
        cerrarModalDescuento();
        mostrarNotificacion('Descuento eliminado de la factura', 'remove_circle_outline');
      });
    }

    if (formDescuento) {
      formDescuento.addEventListener('submit', function (e) {
        e.preventDefault();
        const valor = Number(inputValorDesc ? inputValorDesc.value : 0);
        const subtotal = obtenerSubtotalActual();
        const motivoBase = selectMotivoDesc ? selectMotivoDesc.value.trim() : '';
        const detalle = inputDetalleDesc ? inputDetalleDesc.value.trim() : '';

        function mostrarErrorModal(msg) {
          if (alertaDescError) {
            alertaDescError.textContent = msg;
            alertaDescError.classList.add('visible');
          }
        }

        if (isNaN(valor) || valor <= 0) {
          mostrarErrorModal('Ingresa un descuento mayor a 0 (o pulsa "Quitar" para dejarlo en $ 0).');
          return;
        }
        if (tipoDescuentoDraft === 'porcentaje' && valor > 100) {
          mostrarErrorModal('El porcentaje de descuento no puede superar el 100%.');
          return;
        }
        if (tipoDescuentoDraft === 'fijo' && subtotal > 0 && valor > subtotal) {
          mostrarErrorModal('El descuento fijo no puede superar el subtotal (' + formatoCOP(subtotal) + ').');
          return;
        }
        // Restricción: más del 20% de descuento exige permiso del Gerente
        const pctEquivalenteDesc = tipoDescuentoDraft === 'porcentaje'
          ? valor
          : (subtotal > 0 ? (valor / subtotal) * 100 : 0);
        if (pctEquivalenteDesc > 20 && !esGerenteActual()) {
          mostrarErrorModal(
            'Este descuento equivale al ' + Math.round(pctEquivalenteDesc) + '%. Los descuentos mayores al 20% requieren autorización del Gerente. Pide acceso a Gerencia o reduce el descuento.'
          );
          return;
        }
        if (!motivoBase) {
          mostrarErrorModal('Selecciona el motivo por el cual se aplica este descuento.');
          return;
        }
        if (motivoBase === 'Otro' && detalle.length < 3) {
          mostrarErrorModal('Describe el motivo del descuento en el campo de detalle.');
          return;
        }

        if (alertaDescError) alertaDescError.classList.remove('visible');

        descuentoTipo = tipoDescuentoDraft;
        descuentoValor = valor;
        descuentoMotivo =
          motivoBase === 'Otro'
            ? detalle
            : detalle
            ? motivoBase + ' — ' + detalle
            : motivoBase;

        renderizarTicketFactura();
        cerrarModalDescuento();

        const resumen = calcularDescuentoFactura(subtotal, descuentoTipo, descuentoValor);
        mostrarNotificacion(
          'Descuento aplicado (' + resumen.etiqueta + ') · ' + descuentoMotivo,
          'percent'
        );
      });
    }

function formatearMiles(num) {
      return Math.round(num).toLocaleString('es-CO');
    }

    function generarCudeSimulado(nroPos, total, nitEmpresa) {
      const semilla = nroPos + '|' + total + '|' + nitEmpresa + '|' + Date.now();
      let h1 = 0x811c9dc5;
      let h2 = 0x1b873593;
      for (let i = 0; i < semilla.length; i++) {
        const c = semilla.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= c + i;
        h2 = Math.imul(h2, 0x85ebca6b);
      }
      const hex = (n) => (n >>> 0).toString(16).padStart(8, '0');
      return (hex(h1) + hex(h2) + hex(h1 ^ 0xa5a5a5a5) + hex(h2 ^ 0x5a5a5a5a) + hex(h1 + h2)).slice(0, 38);
    }

    function generarQrSvgDian(texto) {
      const size = 21;
      let hash = 2166136261;
      for (let i = 0; i < texto.length; i++) {
        hash ^= texto.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      let rects = '';
      const esFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let pintar = false;
          if (esFinder(r, c)) {
            const lr = r >= size - 7 ? r - (size - 7) : r;
            const lc = c >= size - 7 ? c - (size - 7) : c;
            pintar = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
          } else {
            const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
            pintar = bit === 1;
          }
          if (pintar) {
            rects += '<rect x="' + (c * 4) + '" y="' + (r * 4) + '" width="4" height="4" fill="#111827"/>';
          }
        }
      }
      return (
        '<svg width="96" height="96" viewBox="0 0 ' + (size * 4) + ' ' + (size * 4) + '" role="img" aria-label="Código QR DIAN">' +
        '<rect width="100%" height="100%" fill="#ffffff"/>' +
        rects +
        '</svg>'
      );
    }

    function obtenerDatosClienteSeleccionado() {
      const sel = document.getElementById('select-cliente-factura');
      const val = sel ? sel.value : 'cf';
      if (val === 'valletech') {
        return { nombre: 'Ingeniería ValleTech S.A.S.', documento: '901.442.810-3' };
      }
      if (val === 'mejia') {
        return { nombre: 'Carlos Andrés Mejía (Mayorista)', documento: '1.116.245.890' };
      }
      const encontrado = directorio.find(function (d) {
        return String(d.id) === String(val);
      });
      if (encontrado) {
        return {
          nombre: encontrado.nombre,
          documento: String(encontrado.documento || '').replace(/^(NIT|CC|C\.C\.)\s*/i, '') || '222222222222'
        };
      }
      return { nombre: 'Consumidor Final', documento: '222222222222' };
    }

    function construirHTMLFacturaPOS(datos) {
      const emp = identidadEmpresa;
      const ahora = datos.fecha || new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const fechaStr = pad2(ahora.getDate()) + '/' + pad2(ahora.getMonth() + 1) + '/' + ahora.getFullYear();
      let horas = ahora.getHours();
      const ampm = horas >= 12 ? 'PM' : 'AM';
      const hora12 = horas % 12 || 12;
      const hora12Str = pad2(hora12) + ':' + pad2(ahora.getMinutes()) + ':' + pad2(ahora.getSeconds()) + ' ' + ampm;
      const hora24Str = pad2(ahora.getHours()) + ':' + pad2(ahora.getMinutes()) + ':' + pad2(Math.min(59, ahora.getSeconds() + 2));

      const nroPos = 'POS-' + String(datos.consecutivo).padStart(7, '0');
      const cajero = (sesionActual && sesionActual.nombre) ? sesionActual.nombre : 'Laura Gomez';
      const cliente = datos.cliente;

      let subtotalBaseTotal = 0;
      let ivaTotal = 0;

      const filasItems = datos.items.map(function (item) {
        const totalLinea = item.precio * item.cantidad;
        const baseLinea = Math.round(totalLinea / 1.19);
        const ivaLinea = totalLinea - baseLinea;
        subtotalBaseTotal += baseLinea;
        ivaTotal += ivaLinea;

        const descItem = item.nombre + (item.detalleVariante ? ' (' + item.detalleVariante + ')' : '');
        return (
          '<tr>' +
            '<td>' + item.cantidad.toFixed(2) + '</td>' +
            '<td>' + escaparHTML(descItem) + '</td>' +
            '<td class="ticket-num">' + formatearMiles(item.precio) + '</td>' +
            '<td class="ticket-num">' + formatearMiles(totalLinea) + '</td>' +
          '</tr>' +
          '<tr>' +
            '<td></td>' +
            '<td colspan="3" class="ticket-iva-sublinea">IVA (19%): ' + formatearMiles(ivaLinea) + '</td>' +
          '</tr>'
        );
      }).join('');

      const descMonto = datos.descuentoMonto || 0;
      const totalPagar = Math.max(0, (subtotalBaseTotal + ivaTotal) - descMonto);
      const baseDespuesDesc = Math.round(totalPagar / 1.19);
      const ivaDespuesDesc = totalPagar - baseDespuesDesc;

      const metodoTexto =
        datos.metodoPago === 'transferencia'
          ? 'Transferencia / Nequi'
          : datos.metodoPago === 'tarjeta'
          ? 'Tarjeta Débito / Crédito'
          : 'Efectivo';

      const recibido = datos.montoRecibido && datos.montoRecibido >= totalPagar ? datos.montoRecibido : totalPagar;
      const cambio = datos.metodoPago === 'efectivo' ? Math.max(0, recibido - totalPagar) : 0;
      const cude = generarCudeSimulado(nroPos, totalPagar, emp.nit);

      return (
        '<div class="ticket-sep-doble"></div>' +
        '<div class="ticket-centro">' +
          '<div class="ticket-empresa-titulo">' + escaparHTML(emp.razonSocial || emp.nombreMarca) + '</div>' +
          '<div>NIT: ' + escaparHTML(emp.nit || '901.234.567-8') + '</div>' +
          '<div>' + escaparHTML(emp.direccion || '') + '</div>' +
          '<div>Tel: ' + escaparHTML(emp.telefono || '(602) 226 4510 - Tel/WhatsApp') + '</div>' +
          '<div>' + escaparHTML(emp.regimen || 'Responsable de IVA - Reg. Común') + '</div>' +
        '</div>' +
        '<div class="ticket-sep-doble"></div>' +
        '<div class="ticket-centro"><strong>DOCUMENTO EQUIVALENTE ELECTRONICO</strong><br>TIQUETE DE MAQUINA REGISTRADORA POS</div>' +
        '<div style="margin-top:4px;">' +
          '<div><strong>Nro. POS:</strong> ' + nroPos + '</div>' +
          '<div><strong>Fecha y hora:</strong> ' + fechaStr + '  ' + hora12Str + '</div>' +
          '<div><strong>Caja:</strong> ' + escaparHTML(emp.cajaNumero || '01') + ' | <strong>Cajero:</strong> ' + escaparHTML(cajero) + '</div>' +
          '<div><strong>Res. DIAN Nro:</strong> ' + escaparHTML(emp.resolucionDian || '18764000011223') + '</div>' +
          '<div><strong>Fecha Res.:</strong> ' + escaparHTML(emp.fechaResolucion || '15/01/2026 | Vigencia: 12 meses') + '</div>' +
          '<div><strong>Rango autoriz.:</strong> ' + escaparHTML(emp.rangoAutorizado || 'POS-0000001 al POS-0050000') + '</div>' +
        '</div>' +
        '<div class="ticket-sep-simple"></div>' +
        '<div>' +
          '<div><strong>Adquiriente:</strong> ' + escaparHTML(cliente.nombre) + '</div>' +
          '<div><strong>NIT / C.C.:</strong> ' + escaparHTML(cliente.documento) + '</div>' +
        '</div>' +
        '<table class="ticket-tabla-items">' +
          '<thead>' +
            '<tr>' +
              '<th>CANT</th>' +
              '<th>DESCRIPCION</th>' +
              '<th class="ticket-num">V.UNIT</th>' +
              '<th class="ticket-num">TOTAL</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + filasItems + '</tbody>' +
        '</table>' +
        '<div class="ticket-sep-simple"></div>' +
        '<div class="ticket-fila-total"><span>SUBTOTAL:</span><span>' + formatearMiles(baseDespuesDesc) + '</span></div>' +
        '<div class="ticket-fila-total"><span>DESCUENTO:</span><span>' + formatearMiles(descMonto) + '</span></div>' +
        '<div class="ticket-fila-total"><span>IVA 19%:</span><span>' + formatearMiles(ivaDespuesDesc) + '</span></div>' +
        '<div class="ticket-fila-total gran-total"><span>TOTAL A PAGAR:</span><span>$' + formatearMiles(totalPagar) + '</span></div>' +
        '<div class="ticket-sep-doble"></div>' +
        '<div><strong>MEDIO DE PAGO:</strong></div>' +
        '<div class="ticket-fila-total"><span>' + metodoTexto + '</span><span>$' + formatearMiles(recibido) + '</span></div>' +
        (datos.metodoPago === 'efectivo'
          ? '<div class="ticket-fila-total"><span>Cambio:</span><span>$' + formatearMiles(cambio) + '</span></div>'
          : '') +
        '<div class="ticket-sep-doble"></div>' +
        '<div><strong>CUDE / Validacion:</strong></div>' +
        '<div class="ticket-cude-box">' + cude + '</div>' +
        '<div><strong>Fecha/Hora Validacion:</strong> ' + fechaStr + ' ' + hora24Str + '</div>' +
        '<div class="ticket-qr-dian">' +
          generarQrSvgDian('https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=' + cude) +
          '<span style="font-size:10px;margin-top:3px;">[ CODIGO QR DIAN ]</span>' +
        '</div>' +
        '<div style="font-size:10.5px;">' +
          '<div>Software: Sistema POS ' + escaparHTML(emp.nombreMarca || 'ElPuntoTech') + ' v3.2</div>' +
          '<div>Proveedor Tec.: ' + escaparHTML(emp.razonSocial || 'ElPuntoTech Colombia S.A.S.') + '</div>' +
          '<div>NIT Prov.: ' + escaparHTML(emp.nit || '901.234.567-8') + '</div>' +
        '</div>' +
        '<div class="ticket-sep-simple"></div>' +
        '<div class="ticket-centro">Gracias por su compra. Vuelva pronto!</div>' +
        '<div class="ticket-sep-doble"></div>'
      );
    }

    const modalFacturaImp = document.getElementById('modal-factura-impresion-overlay');
    const areaImpresionFactura = document.getElementById('area-impresion-factura');
    let ultimaFacturaEmitida = null;

    function abrirVistaPreviaFactura(datosFactura, tipoFormato) {
      if (!modalFacturaImp || !areaImpresionFactura) return;
      const formato = tipoFormato === 'documento' ? 'formato-documento' : 'formato-tirilla';
      areaImpresionFactura.className = 'factura-imprimible-wrapper ' + formato;
      areaImpresionFactura.innerHTML = construirHTMLFacturaPOS(datosFactura);
      modalFacturaImp.classList.remove('oculto');
    }

    document.getElementById('btn-cerrar-modal-factura-imp')?.addEventListener('click', function () {
      modalFacturaImp.classList.add('oculto');
    });
    document.getElementById('btn-cerrar-factura-imp-sec')?.addEventListener('click', function () {
      modalFacturaImp.classList.add('oculto');
    });
    document.getElementById('btn-alternar-formato-imp')?.addEventListener('click', function () {
      if (!areaImpresionFactura) return;
      areaImpresionFactura.classList.toggle('formato-tirilla');
      areaImpresionFactura.classList.toggle('formato-documento');
    });
    document.getElementById('btn-ejecutar-impresion-real')?.addEventListener('click', function () {
      window.print();
    });

    if (modalFacturaImp) {
      modalFacturaImp.addEventListener('click', function (e) {
        if (e.target === modalFacturaImp) {
          modalFacturaImp.classList.add('oculto');
        }
      });
    }

    // =========================================================
    // PUNTO 5: ANALÍTICAS + GESTIÓN DE FACTURAS
    // =========================================================
    function formatearFechaHoraFactura(iso) {
      const f = new Date(iso);
      if (isNaN(f.getTime())) return '—';
      return f.toLocaleDateString('es-CO') + ' ' + f.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    }

    function formatoCortoCOP(valor) {
      if (valor >= 1000000) {
        return '$' + (valor / 1000000).toFixed(1).replace('.', ',').replace(',0', '') + ' M';
      }
      if (valor >= 1000) return '$' + Math.round(valor / 1000) + 'k';
      return formatoCOP(valor);
    }

    function etiquetaMetodoPago(valor) {
      if (valor === 'transferencia') return 'Transferencia / Nequi';
      if (valor === 'tarjeta') return 'Tarjeta';
      return 'Efectivo';
    }

    function inicioSegunRango(rango) {
      const inicio = new Date();
      inicio.setHours(0, 0, 0, 0);
      if (rango === 'hoy') return inicio;
      if (rango === '7d') { inicio.setDate(inicio.getDate() - 6); return inicio; }
      if (rango === '30d') { inicio.setDate(inicio.getDate() - 29); return inicio; }
      return new Date(0);
    }

    function categoriaDeItem(item) {
      if (item.categoria) return item.categoria;
      const prodItem = productos.find(function (p) { return p.id === (item.productoId || item.id); });
      return prodItem ? prodItem.categoria : '';
    }

    function lineasDeFactura(factura, productoId, categoria) {
      return (factura.items || []).filter(function (i) {
        if (productoId && (i.productoId || i.id) !== productoId) return false;
        if (categoria && categoriaDeItem(i) !== categoria) return false;
        return true;
      });
    }

    function totalLineas(factura, productoId, categoria) {
      if (!productoId && !categoria) return factura.total || 0;
      return lineasDeFactura(factura, productoId, categoria).reduce(function (acc, i) {
        return acc + i.precio * i.cantidad;
      }, 0);
    }

    function obtenerTopProductos(facturasEmitidas, productoId, categoria) {
      const mapa = {};
      facturasEmitidas.forEach(function (f) {
        lineasDeFactura(f, productoId, categoria).forEach(function (item) {
          const pid = item.productoId || item.id;
          if (!mapa[pid]) {
            const prodActual = productos.find(function (p) { return p.id === pid; });
            mapa[pid] = {
              productoId: pid,
              nombre: item.nombre,
              icono: prodActual ? prodActual.icono : 'inventory_2',
              unidades: 0,
              ingresos: 0
            };
          }
          mapa[pid].unidades += item.cantidad;
          mapa[pid].ingresos += item.precio * item.cantidad;
        });
      });
      return Object.keys(mapa).map(function (k) { return mapa[k]; })
        .sort(function (a, b) { return b.unidades - a.unidades || b.ingresos - a.ingresos; });
    }

    function recalcularMetricasFacturas() {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const emitidasHoy = facturasRegistradas.filter(function (f) {
        return f.estado !== 'anulada' && new Date(f.fechaISO) >= hoy;
      });
      ventasHoyTotal = emitidasHoy.reduce(function (acc, f) { return acc + (f.total || 0); }, 0);
      facturasHoyCount = emitidasHoy.length;

      const mVentas = document.getElementById('metrica-ventas-hoy');
      const mFacturas = document.getElementById('metrica-facturas-hoy');
      if (mVentas) mVentas.textContent = formatoCOP(ventasHoyTotal);
      if (mFacturas) mFacturas.textContent = String(facturasHoyCount);

      const top = obtenerTopProductos(
        facturasRegistradas.filter(function (f) { return f.estado !== 'anulada'; }),
        ''
      );
      const textoTop = top.length
        ? top[0].nombre + ' · ' + top[0].unidades + (top[0].unidades === 1 ? ' unidad vendida' : ' unidades vendidas') + ' · ' + formatoCOP(top[0].ingresos)
        : 'Aún no hay ventas registradas.';
      ['preview-mas-vendido', 'resumen-analisis-opciones'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = textoTop;
      });
    }

    function poblarSelectProductosAnaliticas() {
      const sel = document.getElementById('ana-producto');
      if (!sel) return;
      const valorPrevio = sel.value || '';
      const idsVistos = {};
      const opciones = [{ id: '', nombre: 'Todos los productos' }];
      productos.forEach(function (p) {
        if (!idsVistos[p.id]) { idsVistos[p.id] = true; opciones.push({ id: p.id, nombre: p.nombre }); }
      });
      facturasRegistradas.forEach(function (f) {
        (f.items || []).forEach(function (i) {
          const pid = i.productoId || i.id;
          if (pid && !idsVistos[pid]) { idsVistos[pid] = true; opciones.push({ id: pid, nombre: i.nombre }); }
        });
      });
      sel.innerHTML = opciones.map(function (o) {
        return '<option value="' + escaparHTML(o.id) + '">' + escaparHTML(o.nombre) + '</option>';
      }).join('');
      sel.value = opciones.some(function (o) { return o.id === valorPrevio; }) ? valorPrevio : '';
    }

    function renderizarAnaliticas() {
      const contenedorVista = document.getElementById('vista-analiticas');
      if (!contenedorVista) return;
      poblarSelectProductosAnaliticas();
      poblarFiltrosCategoria();

      const rangoEl = document.getElementById('ana-rango');
      const productoEl = document.getElementById('ana-producto');
      const buscarEl = document.getElementById('ana-buscar-factura');
      const rango = rangoEl ? rangoEl.value : '7d';
      const productoId = productoEl ? productoEl.value : '';
      const categoriaEl = document.getElementById('ana-categoria');
      const categoriaAna = categoriaEl ? categoriaEl.value : '';
      const busqueda = buscarEl ? buscarEl.value.trim().toLowerCase() : '';
      const inicio = inicioSegunRango(rango);

      let filtradas = facturasRegistradas.filter(function (f) {
        if (new Date(f.fechaISO) < inicio) return false;
        if ((productoId || categoriaAna) && !lineasDeFactura(f, productoId, categoriaAna).length) return false;
        if (busqueda) {
          const texto = (f.id + ' ' + (f.cliente ? f.cliente.nombre : '') + ' ' + (f.cliente ? f.cliente.documento : '')).toLowerCase();
          if (!texto.includes(busqueda)) return false;
        }
        return true;
      });
      filtradas = filtradas.slice().sort(function (a, b) {
        return new Date(b.fechaISO) - new Date(a.fechaISO);
      });
      const emitidas = filtradas.filter(function (f) { return f.estado !== 'anulada'; });

      // KPIs
      const totalVentas = emitidas.reduce(function (acc, f) { return acc + totalLineas(f, productoId, categoriaAna); }, 0);
      const unidades = emitidas.reduce(function (acc, f) {
        return acc + lineasDeFactura(f, productoId, categoriaAna).reduce(function (a2, i) { return a2 + i.cantidad; }, 0);
      }, 0);
      const kVentas = document.getElementById('ana-kpi-ventas');
      const kFacturas = document.getElementById('ana-kpi-facturas');
      const kUnidades = document.getElementById('ana-kpi-unidades');
      const kTicket = document.getElementById('ana-kpi-ticket');
      if (kVentas) kVentas.textContent = formatoCOP(totalVentas);
      if (kFacturas) kFacturas.textContent = String(emitidas.length);
      if (kUnidades) kUnidades.textContent = String(unidades);
      if (kTicket) kTicket.textContent = formatoCOP(emitidas.length ? totalVentas / emitidas.length : 0);

      // Gráfica de barras
      const contGrafica = document.getElementById('ana-grafica-barras');
      const vaciaGrafica = document.getElementById('ana-grafica-vacia');
      const tituloGrafica = document.getElementById('ana-titulo-grafica');
      const leyendaGrafica = document.getElementById('ana-leyenda-grafica');
      const buckets = [];
      if (rango === 'hoy') {
        for (let h = 0; h < 24; h += 1) {
          buckets.push({
            etiqueta: h % 6 === 0 ? String(h).padStart(2, '0') + ':00' : '',
            valor: emitidas.filter(function (f) { return new Date(f.fechaISO).getHours() === h; })
              .reduce(function (acc, f) { return acc + totalLineas(f, productoId, categoriaAna); }, 0)
          });
        }
        if (tituloGrafica) tituloGrafica.textContent = 'Ventas por hora (hoy)';
        if (leyendaGrafica) leyendaGrafica.textContent = 'Por hora';
      } else {
        const dias = rango === '7d' ? 7 : rango === '30d' ? 30 : 14;
        for (let d = dias - 1; d >= 0; d -= 1) {
          const dia = new Date();
          dia.setHours(0, 0, 0, 0);
          if (rango === 'todo') dia.setDate(dia.getDate() - d);
          else dia.setDate(dia.getDate() - d);
          const diaFin = new Date(dia);
          diaFin.setDate(diaFin.getDate() + 1);
          const delDia = emitidas.filter(function (f) {
            const fecha = new Date(f.fechaISO);
            return fecha >= dia && fecha < diaFin;
          });
          buckets.push({
            etiqueta: String(dia.getDate()).padStart(2, '0') + '/' + String(dia.getMonth() + 1).padStart(2, '0'),
            valor: delDia.reduce(function (acc, f) { return acc + totalLineas(f, productoId, categoriaAna); }, 0)
          });
        }
        if (tituloGrafica) tituloGrafica.textContent = rango === 'todo' ? 'Ventas por día (últimos 14 días)' : 'Ventas por día';
        if (leyendaGrafica) leyendaGrafica.textContent = 'Por día';
      }
      const maxBucket = Math.max.apply(null, buckets.map(function (b) { return b.valor; }).concat([0]));
      const hayVentasGrafica = maxBucket > 0;
      if (contGrafica) {
        contGrafica.innerHTML = buckets.map(function (b) {
          const altura = hayVentasGrafica ? Math.max(3, Math.round((b.valor / maxBucket) * 100)) : 0;
          return (
            '<div class="ana-barra-col" title="' + (b.etiqueta ? escaparHTML(b.etiqueta) + ' · ' : '') + formatoCOP(b.valor) + '">' +
            '<span class="ana-barra-valor">' + (b.valor
              ? (window.matchMedia('(max-width: 640px)').matches ? formatoCortoCOP(b.valor) : formatoCOP(b.valor))
              : '') + '</span>' +
            '<div class="ana-barra" style="height:' + altura + '%;"></div>' +
            '<span class="ana-barra-etiqueta">' + escaparHTML(b.etiqueta) + '</span>' +
            '</div>'
          );
        }).join('');
      }
      if (vaciaGrafica) vaciaGrafica.hidden = hayVentasGrafica;
      if (contGrafica) contGrafica.style.display = hayVentasGrafica ? '' : 'none';

      // Donut métodos de pago
      const coloresPago = { efectivo: '#10b981', transferencia: '#38bdf8', tarjeta: '#f59e0b' };
      const totalesPago = { efectivo: 0, transferencia: 0, tarjeta: 0 };
      emitidas.forEach(function (f) {
        const metodo = totalesPago[f.metodoPago] !== undefined ? f.metodoPago : 'efectivo';
        totalesPago[metodo] += totalLineas(f, productoId, categoriaAna);
      });
      const totalPagos = totalesPago.efectivo + totalesPago.transferencia + totalesPago.tarjeta;
      const donut = document.getElementById('ana-donut');
      const leyendaPagos = document.getElementById('ana-leyenda-pagos');
      const vacioPagos = document.getElementById('ana-pagos-vacio');
      if (donut && leyendaPagos) {
        if (totalPagos > 0) {
          let acumulado = 0;
          const partes = ['efectivo', 'transferencia', 'tarjeta'].map(function (metodo) {
            const pct = (totalesPago[metodo] / totalPagos) * 100;
            const desde = acumulado;
            acumulado += pct;
            return coloresPago[metodo] + ' ' + desde.toFixed(1) + '% ' + acumulado.toFixed(1) + '%';
          }).join(', ');
          donut.style.background = 'conic-gradient(' + partes + ')';
          leyendaPagos.innerHTML = ['efectivo', 'transferencia', 'tarjeta'].map(function (metodo) {
            const pct = totalPagos ? Math.round((totalesPago[metodo] / totalPagos) * 100) : 0;
            return (
              '<div class="fila"><span style="display:inline-flex;align-items:center;gap:0.5rem;"><span class="muestra" style="background:' + coloresPago[metodo] + ';"></span>' +
              etiquetaMetodoPago(metodo) + '</span><span class="celda-codigo">' + pct + '% · ' + formatoCOP(totalesPago[metodo]) + '</span></div>'
            );
          }).join('');
          if (vacioPagos) vacioPagos.hidden = true;
          donut.style.display = '';
          leyendaPagos.style.display = '';
        } else {
          donut.style.background = '';
          if (vacioPagos) vacioPagos.hidden = false;
          donut.style.display = 'none';
          leyendaPagos.style.display = 'none';
        }
      }

      // Ranking más vendidos
      const top = obtenerTopProductos(emitidas, productoId, categoriaAna);
      const contTop = document.getElementById('ana-top-productos');
      const vacioTop = document.getElementById('ana-top-vacio');
      const maxUnidades = top.length ? top[0].unidades : 0;
      if (contTop) {
        contTop.innerHTML = top.map(function (t, indice) {
          const pctBarra = maxUnidades ? Math.round((t.unidades / maxUnidades) * 100) : 0;
          return (
            '<div class="ana-top-fila">' +
            '<span class="ana-top-pos">#' + (indice + 1) + '</span>' +
            '<div style="min-width:0;"><strong style="display:flex;align-items:center;gap:0.4rem;font-size:0.9rem;color:var(--text-primary);"><i class="material-icons" style="font-size:1.05rem;color:var(--accent);" aria-hidden="true">' + escaparHTML(t.icono) + '</i><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escaparHTML(t.nombre) + '</span></strong><span class="celda-codigo" style="font-size:0.76rem;color:var(--text-secondary);">' + escaparHTML(t.productoId) + '</span></div>' +
            '<div class="ana-top-barra-bg" aria-hidden="true"><div class="ana-top-barra" style="width:' + pctBarra + '%;"></div></div>' +
            '<span class="ana-top-datos"><strong style="color:var(--text-primary);">' + t.unidades + ' und.</strong><br>' + formatoCOP(t.ingresos) + '</span>' +
            '</div>'
          );
        }).join('');
      }
      if (vacioTop) vacioTop.hidden = top.length > 0;
      if (contTop) contTop.style.display = top.length ? '' : 'none';

      // Tabla de facturas
      const tbody = document.getElementById('ana-tabla-facturas');
      const vacioFacturas = document.getElementById('ana-facturas-vacio');
      const countEl = document.getElementById('ana-facturas-count');
      if (countEl) {
        countEl.textContent = filtradas.length + (filtradas.length === 1 ? ' factura' : ' facturas');
      }
      if (tbody) {
        const visibles = filtradas.slice(0, 20);
        tbody.innerHTML = visibles.map(function (f) {
          const detalle = (f.items || []).map(function (i) {
            return i.cantidad + '× ' + i.nombre + (i.detalleVariante ? ' (' + i.detalleVariante + ')' : '');
          }).join(', ');
          const anulada = f.estado === 'anulada';
          return (
            '<tr>' +
            '<td class="celda-codigo" data-label="Factura">' + escaparHTML(f.id) + '</td>' +
            '<td style="white-space:nowrap;" data-label="Fecha">' + formatearFechaHoraFactura(f.fechaISO) + '</td>' +
            '<td data-label="Cliente"><strong style="color:var(--text-primary);">' + escaparHTML(f.cliente ? f.cliente.nombre : '—') + '</strong><span style="display:block;font-size:0.76rem;color:var(--text-secondary);">' + escaparHTML(f.cliente ? f.cliente.documento : '') + '</span></td>' +
            '<td style="max-width:230px;" data-label="Detalle"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + escaparHTML(detalle) + '">' + escaparHTML(detalle) + '</span></td>' +
            '<td data-label="Método de pago">' + etiquetaMetodoPago(f.metodoPago) + '</td>' +
            '<td class="celda-codigo" data-label="Total">' + formatoCOP(f.total || 0) + '</td>' +
            '<td data-label="Estado"><span class="badge-estado-factura ' + (anulada ? 'anulada' : 'emitida') + '">' + (anulada ? 'Anulada' : 'Emitida') + '</span></td>' +
            '<td data-label="Acciones"><div class="acciones-factura">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-ana-ver="' + escaparHTML(f.id) + '" title="Ver comprobante" aria-label="Ver factura ' + escaparHTML(f.id) + '"><i class="material-icons" style="font-size:0.95rem;">visibility</i></button>' +
            (anulada
              ? '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-ana-eliminar="' + escaparHTML(f.id) + '" title="Eliminar factura anulada" aria-label="Eliminar factura anulada ' + escaparHTML(f.id) + '"><i class="material-icons" style="font-size:0.95rem;">delete</i></button>'
              : '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-ana-anular="' + escaparHTML(f.id) + '" title="Anular factura" aria-label="Anular factura ' + escaparHTML(f.id) + '"><i class="material-icons" style="font-size:0.95rem;">block</i></button>') +
            '</div></td>' +
            '</tr>'
          );
        }).join('');
      }
      if (vacioFacturas) vacioFacturas.hidden = filtradas.length > 0;

      const actualizadoEl = document.getElementById('ana-actualizado-en');
      if (actualizadoEl) {
        actualizadoEl.textContent = 'Actualizado: ' + new Date().toLocaleTimeString('es-CO');
      }
    }

    function restaurarStockFactura(factura) {
      (factura.items || []).forEach(function (item) {
        const p = productos.find(function (prod) {
          return prod.id === (item.productoId || item.id);
        });
        if (!p) return;
        const variante = (p.variantes || []).find(function (v) { return v.id === item.varianteId; });
        if (variante) {
          variante.stock += item.cantidad;
          p.stock = sumarStockVariantes(p.variantes);
        } else {
          p.stock += item.cantidad;
        }
      });
    }

    // Filtros + refresco manual
    ['ana-rango', 'ana-producto', 'ana-categoria'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', renderizarAnaliticas);
    });
    const anaBuscar = document.getElementById('ana-buscar-factura');
    if (anaBuscar) anaBuscar.addEventListener('input', renderizarAnaliticas);
    const anaBtnActualizar = document.getElementById('ana-btn-actualizar');
    if (anaBtnActualizar) {
      anaBtnActualizar.addEventListener('click', function () {
        renderizarAnaliticas();
        mostrarNotificacion('Analíticas actualizadas con las facturas registradas', 'refresh');
      });
    }

    // Acciones sobre facturas (ver / anular / eliminar) con delegación
    const anaTabla = document.getElementById('ana-tabla-facturas');
    if (anaTabla) {
      anaTabla.addEventListener('click', async function (e) {
        const btnVer = e.target.closest('[data-ana-ver]');
        const btnAnular = e.target.closest('[data-ana-anular]');
        const btnEliminar = e.target.closest('[data-ana-eliminar]');
        const btn = btnVer || btnAnular || btnEliminar;
        if (!btn) return;
        const idFactura = (btnVer && btnVer.dataset.anaVer) || (btnAnular && btnAnular.dataset.anaAnular) || (btnEliminar && btnEliminar.dataset.anaEliminar);
        const factura = facturasRegistradas.find(function (f) { return f.id === idFactura; });
        if (!factura) return;

        if (btnVer) {
          abrirVistaPreviaFactura({
            consecutivo: factura.consecutivo,
            fecha: new Date(factura.fechaISO),
            cliente: factura.cliente || { nombre: 'Consumidor Final', documento: '222222222222' },
            items: (factura.items || []).map(function (i) {
              return { nombre: i.nombre, detalleVariante: i.detalleVariante || '', precio: i.precio, cantidad: i.cantidad };
            }),
            descuentoMonto: factura.descuentoMonto || 0,
            metodoPago: factura.metodoPago || 'efectivo',
            montoRecibido: factura.total || 0
          }, 'tirilla');
          return;
        }

        if (btnAnular) {
          if (!esGerenteActual()) {
            const rolAhora = sesionActual ? obtenerRolPorId(sesionActual.rolId) : null;
            if (!rolAhora || !rolAhora.permisos.reportes) {
              mostrarNotificacion('Tu rol no puede anular facturas. Este control es de Gerencia/reportes.', 'lock');
              return;
            }
          }
          const confirmado = await confirmarAccionPOS({
            titulo: 'Anular factura ' + factura.id,
            mensaje: 'Se anulará la factura de <strong>' + escaparHTML(factura.cliente ? factura.cliente.nombre : 'Consumidor Final') + '</strong> por <strong>' + formatoCOP(factura.total || 0) + '</strong>.',
            detalle: 'El stock vendido volverá al inventario y la factura dejará de contar en ventas, gráficas y ranking de Analíticas.',
            textoConfirmar: 'Sí, anular factura'
          });
          if (!confirmado) return;
          factura.estado = 'anulada';
          restaurarStockFactura(factura);
          if (estadoTurnos.turnoActivo) {
            estadoTurnos.turnoActivo.ventasTotal = Math.max(0, estadoTurnos.turnoActivo.ventasTotal - (factura.total || 0));
            estadoTurnos.turnoActivo.facturasCount = Math.max(0, estadoTurnos.turnoActivo.facturasCount - 1);
            guardarEstadoTurnos();
            if (typeof renderizarControlTurnos === 'function') renderizarControlTurnos();
          }
          guardarFacturasRegistradas();
          recalcularMetricasFacturas();
          renderizarAnaliticas();
          renderizarProductosFacturacion(document.getElementById('buscador-productos-pos') ? document.getElementById('buscador-productos-pos').value : '');
          renderizarCatalogo(document.getElementById('buscador-catalogo-pc') ? document.getElementById('buscador-catalogo-pc').value : '');
          mostrarNotificacion('Factura ' + factura.id + ' anulada. Stock y métricas actualizados.', 'block');
          return;
        }

        if (btnEliminar) {
          const confirmado = await confirmarAccionPOS({
            titulo: 'Eliminar factura anulada',
            mensaje: 'Se eliminará definitivamente la factura anulada <strong>' + factura.id + '</strong> (' + formatoCOP(factura.total || 0) + ').',
            detalle: 'Esta acción no se puede deshacer. El stock ya fue restaurado al anularla, por lo que el inventario no cambia.',
            textoConfirmar: 'Sí, eliminar'
          });
          if (!confirmado) return;
          facturasRegistradas = facturasRegistradas.filter(function (f) { return f.id !== factura.id; });
          guardarFacturasRegistradas();
          recalcularMetricasFacturas();
          renderizarAnaliticas();
          mostrarNotificacion('Factura anulada ' + factura.id + ' eliminada del registro', 'delete');
        }
      });
    }

    recalcularMetricasFacturas();
    renderizarAnaliticas();
    renderizarSelectorIconos();

    const btnImprimir = document.getElementById('btn-imprimir-ticket');
    if (btnImprimir) {
      btnImprimir.addEventListener('click', function () {
        const selTipo = document.getElementById('select-tipo-impresion-factura');
        const tipo = selTipo ? selTipo.value : 'tirilla';

        if (carritoFactura.length === 0 && !ultimaFacturaEmitida) {
          mostrarNotificacion('Agrega al menos un producto para previsualizar la factura', 'info');
          return;
        }

        let datosPreview = ultimaFacturaEmitida;
        if (carritoFactura.length > 0) {
          const subtotal = carritoFactura.reduce(function (acc, i) {
            return acc + i.precio * i.cantidad;
          }, 0);
          const descObj = calcularDescuentoFactura(subtotal, descuentoTipo, descuentoValor);
          const selPago = document.getElementById('select-metodo-pago');
          const inpRecibido = document.getElementById('input-monto-recibido');
          datosPreview = {
            consecutivo: consecutivoFactura,
            fecha: new Date(),
            cliente: obtenerDatosClienteSeleccionado(),
            items: JSON.parse(JSON.stringify(carritoFactura)),
            descuentoMonto: descObj.monto,
            metodoPago: selPago ? selPago.value : 'efectivo',
            montoRecibido: Number(inpRecibido ? inpRecibido.value : 0) || 0
          };
        }

        const impId = estadoImpresoras.asignacion[tipo];
        const impObj = obtenerImpresoraPorId(impId);
        const etiquetaTipo = tipo === 'tirilla' ? 'Tirilla POS' : 'Factura Estándar';
        const destinoTexto = impObj ? impObj.nombre : 'Diálogo del sistema operativo';

        abrirVistaPreviaFactura(datosPreview, tipo);
        mostrarNotificacion(
          'Vista previa (' + etiquetaTipo + ') · Destino: ' + destinoTexto,
          'print'
        );
      });
    }

    const btnPagarFactura = document.getElementById('btn-pagar-factura');
    if (btnPagarFactura) {
      btnPagarFactura.addEventListener('click', function () {
        if (carritoFactura.length === 0) {
          mostrarNotificacion('La factura está vacía. Agrega productos primero.', 'warning');
          return;
        }
        const subtotal = carritoFactura.reduce(function (acc, i) {
          return acc + i.precio * i.cantidad;
        }, 0);
        const descObj = calcularDescuentoFactura(subtotal, descuentoTipo, descuentoValor);
        const total = descObj.total;
        const selPago = document.getElementById('select-metodo-pago');
        const inpRecibido = document.getElementById('input-monto-recibido');
        const selTipo = document.getElementById('select-tipo-impresion-factura');

        // Efectivo digitado: debe alcanzar el total (el cambio se calcula en vivo)
        const montoRecibidoPago = Number(inpRecibido ? inpRecibido.value : 0) || 0;
        if (selPago && selPago.value === 'efectivo' && montoRecibidoPago > 0 && montoRecibidoPago < total) {
          mostrarNotificacion(
            'El efectivo recibido (' + formatoCOP(montoRecibidoPago) + ') no alcanza el total (' +
              formatoCOP(total) + '). Faltan ' + formatoCOP(total - montoRecibidoPago) + '.',
            'warning'
          );
          if (inpRecibido) inpRecibido.focus();
          return;
        }

        ultimaFacturaEmitida = {
          consecutivo: consecutivoFactura,
          fecha: new Date(),
          cliente: obtenerDatosClienteSeleccionado(),
          items: JSON.parse(JSON.stringify(carritoFactura)),
          descuentoMonto: descObj.monto,
          metodoPago: selPago ? selPago.value : 'efectivo',
          montoRecibido: Number(inpRecibido ? inpRecibido.value : 0) || 0
        };

        // Punto 5: la venta queda registrada para Analíticas (métricas/gráficas/facturas)
        facturasRegistradas.unshift({
          id: 'FAC-2026-' + String(consecutivoFactura).padStart(4, '0'),
          consecutivo: consecutivoFactura,
          fechaISO: ultimaFacturaEmitida.fecha.toISOString(),
          cliente: ultimaFacturaEmitida.cliente,
          items: JSON.parse(JSON.stringify(carritoFactura)),
          subtotal: subtotal,
          descuentoMonto: descObj.monto,
          total: total,
          metodoPago: ultimaFacturaEmitida.metodoPago,
          cajero: sesionActual ? sesionActual.nombre : 'Operador Mostrador',
          estado: 'emitida'
        });
        guardarFacturasRegistradas();

        carritoFactura.forEach(function (item) {
          const p = productos.find(function (prod) {
            return prod.id === (item.productoId || item.id);
          });
          if (!p) return;
          const variante = (p.variantes || []).find(function (v) {
            return v.id === item.varianteId;
          });
          if (variante) {
            variante.stock = Math.max(0, variante.stock - item.cantidad);
            p.stock = sumarStockVariantes(p.variantes);
          } else {
            p.stock = Math.max(0, p.stock - item.cantidad);
          }
        });

        if (estadoTurnos.turnoActivo) {
          estadoTurnos.turnoActivo.ventasTotal += total;
          estadoTurnos.turnoActivo.facturasCount += 1;
          guardarEstadoTurnos();
          if (typeof renderizarControlTurnos === 'function') renderizarControlTurnos();
        }
        consecutivoFactura += 1;
        carritoFactura = [];
        descuentoTipo = 'porcentaje';
        descuentoValor = 0;
        descuentoMotivo = '';
        if (inpRecibido) inpRecibido.value = '';

        // Métricas derivadas del registro: actualiza preview del index y Analíticas
        recalcularMetricasFacturas();
        renderizarAnaliticas();

        renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
        renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
        renderizarTicketFactura();

        // Abre automáticamente la factura formal emitida lista para imprimir o guardar PDF
        abrirVistaPreviaFactura(ultimaFacturaEmitida, selTipo ? selTipo.value : 'tirilla');
        mostrarNotificacion('¡Factura emitida con éxito por ' + formatoCOP(total) + '!', 'receipt_long');
      });
    }

    // --- MÓDULO CATÁLOGO E INVENTARIO (CRUD COMPLETO) ---
    let productoSeleccionadoSku = productos.length > 0 ? productos[0].id : null;
    let productoEditandoSku = null;
    let variantesFormulario = [];

    // --- Categorías personalizadas (Gerente): se SUMAN a las plantillas existentes ---
    const STORAGE_KEY_CATEGORIAS_CUSTOM = 'elpuntotech_categorias_v1';
    let categoriasPersonalizadas = (function () {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_CATEGORIAS_CUSTOM) || '[]');
        return Array.isArray(parsed) ? parsed.filter(function (c) { return typeof c === 'string' && c.trim(); }) : [];
      } catch (e) { return []; }
    })();
    let ultimaCategoriaValida = '';

    function asegurarOpcionesCategorias() {
      const sel = document.getElementById('prod-categoria');
      if (!sel) return;
      sel.querySelectorAll('option[data-categoria-custom]').forEach(function (o) { o.remove(); });
      const optCrear = sel.querySelector('option[value="__crear_categoria__"]');
      categoriasPersonalizadas.forEach(function (nombreCategoria) {
        const yaExiste = Array.from(sel.options).some(function (o) {
          return o.value.toLowerCase() === String(nombreCategoria).toLowerCase();
        });
        if (yaExiste) return;
        const opt = document.createElement('option');
        opt.value = nombreCategoria;
        opt.textContent = nombreCategoria;
        opt.dataset.categoriaCustom = '1';
        if (optCrear) sel.insertBefore(opt, optCrear);
        else sel.appendChild(opt);
      });
      poblarFiltrosCategoria();
    }

    // Filtros por categoría en Inventario, Facturación y Analíticas (mismas opciones del formulario)
    function poblarFiltrosCategoria() {
      const selFormCat = document.getElementById('prod-categoria');
      if (!selFormCat) return;
      const valores = Array.from(selFormCat.options)
        .filter(function (o) { return o.value !== '__crear_categoria__'; })
        .map(function (o) { return o.value; });
      productos.forEach(function (p) {
        if (p.categoria && !valores.includes(p.categoria)) valores.push(p.categoria);
      });
      ['filtro-categoria-catalogo', 'filtro-categoria-pos', 'ana-categoria'].forEach(function (idSel) {
        const sel = document.getElementById(idSel);
        if (!sel) return;
        const previo = sel.value;
        sel.innerHTML =
          '<option value="">Todas las categorías</option>' +
          valores.map(function (v) {
            return '<option value="' + escaparHTML(v) + '">' + escaparHTML(v) + '</option>';
          }).join('');
        sel.value = valores.includes(previo) ? previo : '';
      });
    }

    function guardarCategoriasPersonalizadas() {
      try {
        localStorage.setItem(STORAGE_KEY_CATEGORIAS_CUSTOM, JSON.stringify(categoriasPersonalizadas));
      } catch (e) {}
    }

    function actualizarMetricasCatalogo() {
      const metricaSku = document.getElementById('metrica-referencias-catalogo');
      if (metricaSku) {
        metricaSku.textContent = productos.length + ' SKU';
      }
    }

    function generarSiguienteSku() {
      let maxNum = 100;
      productos.forEach(function (p) {
        const match = p.id.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      });
      return 'SKU-EL-' + (maxNum + 1);
    }

    function renderizarVariantesFormulario() {
      const lista = document.getElementById('lista-variantes-inventario');
      if (lista) {
        lista.innerHTML = variantesFormulario
          .map(function (variante, indice) {
            const tipo = document.getElementById('prod-tipo-componente').value;
            const detalle = obtenerEtiquetaVariante(variante, tipo) || 'Referencia';
            return (
              '<li class="fila-variante-inventario">' +
              '<span><strong>' +
              escaparHTML(detalle) +
              '</strong><small>Stock: ' +
              variante.stock +
              '</small></span>' +
              '<button type="button" class="btn-pos-secundario btn-pos-sm" data-quitar-variante="' +
              indice +
              '" aria-label="Quitar variante ' +
              escaparHTML(detalle) +
              '"><i class="material-icons" aria-hidden="true">close</i></button>' +
              '</li>'
            );
          })
          .join('');
        lista.querySelectorAll('[data-quitar-variante]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            variantesFormulario.splice(Number(btn.dataset.quitarVariante), 1);
            renderizarVariantesFormulario();
            actualizarFormularioComponentes();
          });
        });
      }

      const stockInput = document.getElementById('prod-stock');
      if (stockInput && variantesFormulario.length) {
        stockInput.value = String(sumarStockVariantes(variantesFormulario));
      }
    }

    function actualizarFormularioComponentes() {
      const categoria = document.getElementById('prod-categoria');
      const tipo = document.getElementById('prod-tipo-componente');
      const config = document.getElementById('config-componentes');
      const alerta = document.getElementById('alerta-variantes-categoria');
      const grupoVoltaje = document.getElementById('grupo-variante-voltaje');
      const grupoTolerancia = document.getElementById('grupo-variante-tolerancia');
      const labelValor = document.getElementById('label-variante-valor');
      const inputValor = document.getElementById('prod-variante-valor');
      const labelVoltaje = document.getElementById('label-variante-voltaje');
      const inputVoltaje = document.getElementById('prod-variante-voltaje');
      const inputTolerancia = document.getElementById('prod-variante-tolerancia');
      const btnAgregar = document.getElementById('btn-agregar-variante');
      const stockInput = document.getElementById('prod-stock');
      const labelStock = document.getElementById('label-stock-producto');
      if (!categoria || !tipo || !config) return;

      const grupoNuevaCategoria = document.getElementById('grupo-nueva-categoria');
      if (grupoNuevaCategoria) {
        grupoNuevaCategoria.hidden = categoria.value !== '__crear_categoria__';
      }

      const esComponente = categoria.value === 'Componentes' || categoria.value === 'Microcontroladores';
      const esGerente = esGerenteActual();
      const tipoComponente = tipo.value;
      const requiereVoltaje = tipoComponente === 'capacitor' || tipoComponente === 'diodo';
      const requiereTolerancia = tipoComponente === 'resistencia';
      config.hidden = !esComponente && variantesFormulario.length === 0;
      // Crear/editar la configuración del componente (tipo + variantes nuevas) es exclusivo del Gerente
      tipo.disabled = !esComponente || !esGerente;
      ['prod-variante-valor', 'prod-variante-voltaje', 'prod-variante-tolerancia', 'prod-variante-stock'].forEach(function (idCampo) {
        const campo = document.getElementById(idCampo);
        if (campo) campo.disabled = !esGerente;
      });
      if (alerta) alerta.hidden = esComponente || variantesFormulario.length === 0;
      if (grupoVoltaje) grupoVoltaje.hidden = !requiereVoltaje;
      if (grupoTolerancia) grupoTolerancia.hidden = !requiereTolerancia;
      if (labelValor) {
        labelValor.textContent =
          tipoComponente === 'resistencia'
            ? 'Valor de resistencia *'
            : tipoComponente === 'capacitor'
            ? 'Capacitancia *'
            : tipoComponente === 'diodo'
            ? 'Referencia del diodo *'
            : tipoComponente === 'microcontrolador'
            ? 'Modelo del microcontrolador *'
            : 'Referencia / modelo *';
      }
      if (inputValor) {
        inputValor.placeholder =
          tipoComponente === 'resistencia'
            ? 'Ej. 10 kΩ'
            : tipoComponente === 'capacitor'
            ? 'Ej. 100 µF'
            : tipoComponente === 'diodo'
            ? 'Ej. 1N4007'
            : tipoComponente === 'transistor'
            ? 'Ej. BC547'
            : tipoComponente === 'microcontrolador'
            ? 'Ej. ESP32-WROOM-32'
            : 'Ej. Referencia del componente';
      }
      if (labelVoltaje) {
        labelVoltaje.textContent =
          tipoComponente === 'diodo' ? 'Tensión inversa máxima' : 'Voltaje nominal';
      }
      if (inputVoltaje) {
        inputVoltaje.placeholder =
          tipoComponente === 'diodo' ? 'Ej. 1000 V' : 'Ej. 25 V';
      }
      if (inputTolerancia && !requiereTolerancia) inputTolerancia.value = '';
      if (btnAgregar) {
        btnAgregar.disabled = !esComponente || !esGerente;
        btnAgregar.title = !esGerente
          ? 'Solo el rol Gerente puede crear variantes desde cero'
          : 'Agregar variante a la lista (luego guarda el producto)';
      }
      if (stockInput) {
        stockInput.disabled = variantesFormulario.length > 0;
        if (variantesFormulario.length) {
          stockInput.value = String(sumarStockVariantes(variantesFormulario));
        }
      }
      if (labelStock) {
        labelStock.textContent = variantesFormulario.length
          ? 'Stock total de variantes'
          : 'Stock disponible *';
      }
    }

    const btnAgregarVariante = document.getElementById('btn-agregar-variante');
    if (btnAgregarVariante) {
      btnAgregarVariante.addEventListener('click', function () {
        if (!esGerenteActual()) {
          mostrarNotificacion('Solo el rol Gerente puede crear variantes/componentes desde cero. Pide acceso a Gerencia.', 'lock');
          return;
        }
        const tipo = document.getElementById('prod-tipo-componente').value;
        const valorInput = document.getElementById('prod-variante-valor');
        const voltajeInput = document.getElementById('prod-variante-voltaje');
        const toleranciaInput = document.getElementById('prod-variante-tolerancia');
        const stockInput = document.getElementById('prod-variante-stock');
        const valor = valorInput.value.trim();
        const voltaje = voltajeInput.value.trim();
        const tolerancia = toleranciaInput.value;
        const stock = Number(stockInput.value);
        const requiereTolerancia = tipo === 'resistencia';
        const toleranciaVariante = requiereTolerancia ? toleranciaInput.value : '';

        if (!valor || !Number.isInteger(stock) || stock < 0) {
          mostrarNotificacion('Completa el valor y un stock entero válido para la variante', 'warning');
          return;
        }
        if (requiereTolerancia && !toleranciaVariante) {
          mostrarNotificacion('Selecciona la tolerancia de esta variante', 'warning');
          return;
        }
        const duplicada = variantesFormulario.some(function (variante) {
          return (
            variante.valor.toLowerCase() === valor.toLowerCase() &&
            (variante.voltaje || '').toLowerCase() === voltaje.toLowerCase() &&
            (variante.tolerancia || '') === toleranciaVariante
          );
        });
        if (duplicada) {
          mostrarNotificacion('Esa variante ya está registrada', 'warning');
          return;
        }

        const skuBase = document.getElementById('prod-sku').value.trim().toUpperCase() || 'VAR';
        let numeroVariante = variantesFormulario.length + 1;
        let idVariante = skuBase + '-V' + numeroVariante;
        while (
          variantesFormulario.some(function (variante) {
            return variante.id === idVariante;
          })
        ) {
          numeroVariante += 1;
          idVariante = skuBase + '-V' + numeroVariante;
        }
        variantesFormulario.push({
          id: idVariante,
          valor: valor,
          voltaje: voltaje,
          tolerancia: toleranciaVariante,
          stock: stock
        });
        valorInput.value = '';
        voltajeInput.value = '';
        toleranciaInput.value = '';
        stockInput.value = '';
        renderizarVariantesFormulario();
        actualizarFormularioComponentes();
      });
    }

    const categoriaProductoInput = document.getElementById('prod-categoria');
    const tipoComponenteInput = document.getElementById('prod-tipo-componente');
    if (categoriaProductoInput) {
      categoriaProductoInput.addEventListener('change', actualizarFormularioComponentes);
      categoriaProductoInput.addEventListener('change', function () {
        if (categoriaProductoInput.value === 'Microcontroladores' && esGerenteActual()) {
          tipoComponenteInput.value = 'microcontrolador';
          actualizarFormularioComponentes();
        }
        if (
          categoriaProductoInput.value !== 'Componentes' &&
          categoriaProductoInput.value !== 'Microcontroladores'
        ) return;
        const iconos = {
          resistencia: 'settings_input_component',
          capacitor: 'battery_charging_full',
          diodo: 'flash_on',
          transistor: 'memory',
          microcontrolador: 'memory',
          otro: 'settings_input_component'
        };
        const icono = document.getElementById('prod-icono');
        if (icono && esGerenteActual()) {
          icono.value = iconos[tipoComponenteInput.value] || 'settings_input_component';
          sincronizarSelectorIconos();
        }
      });
    }
    if (tipoComponenteInput) {
      tipoComponenteInput.addEventListener('change', actualizarFormularioComponentes);
    }
    if (tipoComponenteInput) {
      tipoComponenteInput.addEventListener('change', function () {
        const iconos = {
          resistencia: 'settings_input_component',
          capacitor: 'battery_charging_full',
          diodo: 'flash_on',
          transistor: 'memory',
          microcontrolador: 'memory',
          otro: 'settings_input_component'
        };
        const icono = document.getElementById('prod-icono');
        if (
          icono && esGerenteActual() && categoriaProductoInput &&
          (categoriaProductoInput.value === 'Componentes' || categoriaProductoInput.value === 'Microcontroladores')
        ) {
          icono.value = iconos[tipoComponenteInput.value] || 'settings_input_component';
          sincronizarSelectorIconos();
        }
      });
    }

    if (categoriaProductoInput) {
      categoriaProductoInput.addEventListener('change', function () {
        if (categoriaProductoInput.value === '__crear_categoria__') {
          if (!esGerenteActual()) {
            categoriaProductoInput.value = ultimaCategoriaValida || 'Microcontroladores';
            actualizarFormularioComponentes();
            mostrarNotificacion('Solo el rol Gerente puede crear categorías nuevas.', 'lock');
            return;
          }
          const inpNuevaCat = document.getElementById('prod-categoria-nueva');
          if (inpNuevaCat) setTimeout(function () { inpNuevaCat.focus(); }, 50);
        } else {
          ultimaCategoriaValida = categoriaProductoInput.value;
        }
      });
    }

    function seleccionarDetalleCatalogo(prod) {
      const iconoEl = document.getElementById('detalle-cat-icono');
      const nombreEl = document.getElementById('detalle-cat-nombre');
      const catEl = document.getElementById('detalle-cat-categoria');
      const skuEl = document.getElementById('detalle-cat-sku');
      const precioEl = document.getElementById('detalle-cat-precio');
      const descEl = document.getElementById('detalle-cat-desc');
      const stockEl = document.getElementById('detalle-cat-stock');

      if (!prod) {
        productoSeleccionadoSku = null;
        if (iconoEl) iconoEl.textContent = 'inventory_2';
        if (skuEl) skuEl.textContent = 'SIN SKU';
        if (catEl) catEl.textContent = 'Catálogo vacío';
        if (nombreEl) nombreEl.textContent = 'No hay productos registrados';
        if (descEl) descEl.textContent = 'Usa el formulario de la derecha para registrar un producto en inventario.';
        if (precioEl) precioEl.textContent = '$ 0';
        if (stockEl) stockEl.textContent = '0 und. disponibles';
        return;
      }

      productoSeleccionadoSku = prod.id;
      if (iconoEl) iconoEl.textContent = prod.icono;
      if (nombreEl) nombreEl.textContent = prod.nombre;
      if (catEl) catEl.textContent = prod.categoria;
      if (skuEl) skuEl.textContent = prod.id;
      if (precioEl) precioEl.textContent = formatoCOP(prod.precio);
      if (descEl) {
        const detallesVariantes = (prod.variantes || [])
          .map(function (variante) {
            return obtenerEtiquetaVariante(variante, prod.tipoComponente) + ' (' + variante.stock + ')';
          })
          .join(' · ');
        descEl.textContent = prod.descripcion + (detallesVariantes ? ' Variantes: ' + detallesVariantes : '');
      }
      if (stockEl) {
        stockEl.textContent =
          prod.stock + (prod.stock === 1 ? ' und. disponible' : ' und. disponibles');
      }
    }

    function cargarProductoEnFormulario(prod) {
      if (!prod) return;
      productoEditandoSku = prod.id;
      const tituloForm = document.getElementById('titulo-form-producto');
      if (tituloForm) tituloForm.textContent = 'Editar Producto (' + prod.id + ')';

      document.getElementById('prod-sku').value = prod.id;
      document.getElementById('prod-nombre').value = prod.nombre;
      const selCatCargar = document.getElementById('prod-categoria');
      if (selCatCargar && !Array.from(selCatCargar.options).some(function (o) { return o.value === prod.categoria; })) {
        const optCat = document.createElement('option');
        optCat.value = prod.categoria;
        optCat.textContent = prod.categoria;
        optCat.dataset.categoriaCustom = '1';
        const optCrearCat = selCatCargar.querySelector('option[value="__crear_categoria__"]');
        if (optCrearCat) selCatCargar.insertBefore(optCat, optCrearCat);
        else selCatCargar.appendChild(optCat);
      }
      selCatCargar.value = prod.categoria;
      ultimaCategoriaValida = prod.categoria;
      document.getElementById('prod-icono').value = prod.icono;
      document.getElementById('prod-precio').value = prod.precio;
      document.getElementById('prod-stock').value = prod.stock;
      document.getElementById('prod-descripcion').value = prod.descripcion;
      const tipoComponente = document.getElementById('prod-tipo-componente');
      if (tipoComponente) tipoComponente.value = prod.tipoComponente || 'resistencia';
      variantesFormulario = (prod.variantes || []).map(function (variante) {
        return Object.assign({}, variante);
      });
      renderizarVariantesFormulario();
      actualizarFormularioComponentes();
      sincronizarSelectorIconos();
    }

    function limpiarFormProducto() {
      productoEditandoSku = null;
      const formProd = document.getElementById('form-producto-pc');
      if (formProd) formProd.reset();
      const tituloForm = document.getElementById('titulo-form-producto');
      if (tituloForm) tituloForm.textContent = 'Crear Nuevo Producto';
      const inputSku = document.getElementById('prod-sku');
      if (inputSku) inputSku.value = generarSiguienteSku();
      const selCatLimpiar = document.getElementById('prod-categoria');
      if (selCatLimpiar) ultimaCategoriaValida = selCatLimpiar.value;
      variantesFormulario = [];
      renderizarVariantesFormulario();
      actualizarFormularioComponentes();
      sincronizarSelectorIconos();
    }

    function renderizarCatalogo(filtro) {
      const tbody = document.getElementById('tabla-productos-catalogo');
      if (!tbody) return;
      const q = (filtro || '').toLowerCase();
      const selFiltroCat = document.getElementById('filtro-categoria-catalogo');
      const categoriaFiltro = selFiltroCat ? selFiltroCat.value : '';
      const lista = productos.filter(function (p) {
        if (categoriaFiltro && p.categoria !== categoriaFiltro) return false;
        return (
          p.nombre.toLowerCase().includes(q) ||
          p.categoria.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          (p.variantes || []).some(function (variante) {
            return obtenerEtiquetaVariante(variante, p.tipoComponente).toLowerCase().includes(q);
          })
        );
      });

      const actual =
        lista.find(function (p) {
          return p.id === productoSeleccionadoSku;
        }) || lista[0] || null;

      seleccionarDetalleCatalogo(actual);
      actualizarMetricasCatalogo();

      if (lista.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="6" style="text-align:center;padding:1.75rem;color:var(--text-secondary);">No se encontraron productos con la búsqueda y/o categoría seleccionada. Prueba con «Todas las categorías».</td></tr>';
        return;
      }

      tbody.innerHTML = lista
        .map(function (p) {
          const claseFila =
            p.id === productoSeleccionadoSku ? 'fila-catalogo-seleccionada' : '';
          const claseStock = p.stock <= 5 ? 'stock-bajo-texto' : '';
          return (
            '<tr class="' +
            claseFila +
            '" style="cursor:pointer;" data-ver-prod="' +
            p.id +
            '">' +
            '<td class="celda-codigo">' +
            p.id +
            '</td>' +
            '<td><strong style="color:var(--text-primary);">' +
            p.nombre +
            '</strong></td>' +
            '<td>' +
            p.categoria +
            '</td>' +
            '<td class="' +
            claseStock +
            '">' +
            p.stock +
            ' und.</td>' +
            '<td class="celda-codigo">' +
            formatoCOP(p.precio) +
            '</td>' +
            '<td>' +
            '<div class="acciones-tabla-catalogo">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-editar-prod="' +
            p.id +
            '" title="Editar producto" aria-label="Editar ' +
            escaparHTML(p.nombre) +
            '"><i class="material-icons" style="font-size:0.95rem;" aria-hidden="true">edit</i></button>' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-prod="' +
            p.id +
            '" title="Eliminar producto" aria-label="Eliminar ' +
            escaparHTML(p.nombre) +
            '"><i class="material-icons" style="font-size:0.95rem;" aria-hidden="true">delete</i></button>' +
            '</div>' +
            '</td>' +
            '</tr>'
          );
        })
        .join('');

      tbody.querySelectorAll('[data-ver-prod]').forEach(function (fila) {
        fila.addEventListener('click', function (e) {
          if (e.target.closest('button')) return;
          const encontrado = productos.find(function (item) {
            return item.id === fila.dataset.verProd;
          });
          if (encontrado) {
            seleccionarDetalleCatalogo(encontrado);
            tbody.querySelectorAll('tr').forEach(function (tr) {
              tr.classList.remove('fila-catalogo-seleccionada');
            });
            fila.classList.add('fila-catalogo-seleccionada');
          }
        });
      });

      tbody.querySelectorAll('[data-editar-prod]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const encontrado = productos.find(function (item) {
            return item.id === btn.dataset.editarProd;
          });
          if (encontrado) {
            setPanelCatalogoOculto(false);
            seleccionarDetalleCatalogo(encontrado);
            cargarProductoEnFormulario(encontrado);
          }
        });
      });

      tbody.querySelectorAll('[data-borrar-prod]').forEach(function (btn) {
        btn.addEventListener('click', async function (e) {
          e.stopPropagation();
          const skuBorrar = btn.dataset.borrarProd;
          const prodBorrar = productos.find(function (item) {
            return item.id === skuBorrar;
          });
          if (!prodBorrar) return;

          const confirmado = await confirmarAccionPOS({
            titulo: 'Eliminar producto',
            mensaje: '¿Deseas eliminar el producto <strong>"' + prodBorrar.nombre + '"</strong> (' + prodBorrar.id + ') del inventario?',
            detalle: 'También se retirará si está agregado en la factura en curso.'
          });
          if (!confirmado) return;

          productos = productos.filter(function (item) {
            return item.id !== skuBorrar;
          });
          carritoFactura = carritoFactura.filter(function (item) {
            return (item.productoId || item.id) !== skuBorrar;
          });

          if (productoEditandoSku === skuBorrar) {
            limpiarFormProducto();
          }

          renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
          renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
          renderizarTicketFactura();
          mostrarNotificacion('Producto "' + prodBorrar.nombre + '" eliminado', 'delete');
        });
      });
    }

    const inputBuscarCat = document.getElementById('buscador-catalogo-pc');
    if (inputBuscarCat) {
      inputBuscarCat.addEventListener('input', function () {
        renderizarCatalogo(inputBuscarCat.value);
      });
    }
    const selFiltroCategoriaCatalogo = document.getElementById('filtro-categoria-catalogo');
    if (selFiltroCategoriaCatalogo) {
      selFiltroCategoriaCatalogo.addEventListener('change', function () {
        renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
      });
    }

    const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
    if (btnNuevoProducto) {
      btnNuevoProducto.addEventListener('click', function () {
        setPanelCatalogoOculto(false);
        limpiarFormProducto();
        const inputNombre = document.getElementById('prod-nombre');
        if (inputNombre) inputNombre.focus();
      });
    }

    // --- Modal "Crear desde cero": biblioteca de íconos + categoría nueva/existente ---
    const modalDesdeCero = document.getElementById('modal-desde-cero-overlay');
    let iconoAlAbrirModalDesdeCero = 'memory';

    function poblarSelectCategoriaModal() {
      const selModalCat = document.getElementById('sel-categoria-modal');
      const selFormCat = document.getElementById('prod-categoria');
      if (!selModalCat || !selFormCat) return;
      const valorPrevio = selModalCat.value;
      selModalCat.innerHTML = Array.from(selFormCat.options)
        .filter(function (o) { return o.value !== '__crear_categoria__'; })
        .map(function (o) {
          return '<option value="' + escaparHTML(o.value) + '">' + escaparHTML(o.textContent) + '</option>';
        })
        .join('');
      if (Array.from(selModalCat.options).some(function (o) { return o.value === valorPrevio; })) {
        selModalCat.value = valorPrevio;
      }
    }

    function renderizarListaCategoriasPersonalizadas() {
      const cont = document.getElementById('lista-categorias-personalizadas');
      if (!cont) return;
      if (!categoriasPersonalizadas.length) {
        cont.innerHTML =
          '<p class="ayuda-campo-pos" style="margin:0;">Aún no creaste categorías personalizadas. Las categorías base (plantillas) no se pueden eliminar.</p>';
        return;
      }
      cont.innerHTML = categoriasPersonalizadas.map(function (nombreCategoria) {
        const enUso = productos.filter(function (p) { return p.categoria === nombreCategoria; }).length;
        return (
          '<div class="fila-categoria-custom">' +
          '<div><strong style="display:block;font-size:0.88rem;color:var(--text-primary);">' + escaparHTML(nombreCategoria) + '</strong>' +
          '<span class="conteo-cat">' + (enUso ? enUso + (enUso === 1 ? ' producto la usa' : ' productos la usan') : 'Sin productos asignados') + '</span></div>' +
          '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-categoria="' + escaparHTML(nombreCategoria) + '" title="Eliminar categoría" aria-label="Eliminar categoría ' + escaparHTML(nombreCategoria) + '">' +
          '<i class="material-icons" style="font-size:0.95rem;" aria-hidden="true">delete</i><span>Eliminar</span></button>' +
          '</div>'
        );
      }).join('');
      cont.querySelectorAll('[data-borrar-categoria]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const nombreCategoria = btn.dataset.borrarCategoria;
          const enUso = productos.filter(function (p) { return p.categoria === nombreCategoria; }).length;
          if (enUso > 0) {
            mostrarNotificacion(
              'No se puede eliminar "' + nombreCategoria + '": la usan ' + enUso + (enUso === 1 ? ' producto' : ' productos') + '. Cámbiales la categoría primero.',
              'lock'
            );
            return;
          }
          const confirmado = await confirmarAccionPOS({
            titulo: 'Eliminar categoría',
            mensaje: '¿Eliminar la categoría personalizada <strong>"' + escaparHTML(nombreCategoria) + '"</strong>?',
            detalle: 'Las categorías base (plantillas) no se afectan. Esta categoría desaparecerá de la lista.',
            textoConfirmar: 'Sí, eliminar'
          });
          if (!confirmado) return;
          categoriasPersonalizadas = categoriasPersonalizadas.filter(function (c) {
            return c !== nombreCategoria;
          });
          guardarCategoriasPersonalizadas();
          asegurarOpcionesCategorias();
          poblarSelectCategoriaModal();
          const selFormCat = document.getElementById('prod-categoria');
          if (selFormCat && selFormCat.value === nombreCategoria) {
            selFormCat.value = 'Microcontroladores';
            ultimaCategoriaValida = 'Microcontroladores';
            actualizarFormularioComponentes();
          }
          renderizarListaCategoriasPersonalizadas();
          mostrarNotificacion('Categoría "' + nombreCategoria + '" eliminada', 'delete');
        });
      });
    }

    function abrirModalDesdeCero() {
      if (!esGerenteActual()) {
        mostrarNotificacion('Solo el rol Gerente puede crear desde cero (íconos y categorías nuevas).', 'lock');
        return;
      }
      if (!modalDesdeCero) return;
      const selIcono = document.getElementById('prod-icono');
      iconoAlAbrirModalDesdeCero = selIcono ? selIcono.value : 'memory';
      poblarSelectCategoriaModal();
      renderizarListaCategoriasPersonalizadas();

      const buscadorIconos = document.getElementById('buscador-iconos-modal');
      if (buscadorIconos) buscadorIconos.value = '';
      renderizarSelectorIconos('');

      const selFormCat = document.getElementById('prod-categoria');
      const radioExistente = document.getElementById('radio-categoria-existente-modal');
      const radioNueva = document.getElementById('radio-categoria-nueva-modal');
      const selModalCat = document.getElementById('sel-categoria-modal');
      const inpModalCat = document.getElementById('inp-categoria-modal');
      if (selFormCat && selFormCat.value === '__crear_categoria__') {
        if (radioNueva) radioNueva.checked = true;
        const inpFormCat = document.getElementById('prod-categoria-nueva');
        if (inpModalCat) inpModalCat.value = inpFormCat ? inpFormCat.value : '';
      } else {
        if (radioExistente) radioExistente.checked = true;
        if (selModalCat && selFormCat) selModalCat.value = selFormCat.value;
      }
      sincronizarInputsCategoriaModal();
      modalDesdeCero.classList.remove('oculto');
      if (buscadorIconos) buscadorIconos.focus();
    }

    function cerrarModalDesdeCero(restaurarIcono) {
      if (!modalDesdeCero) return;
      modalDesdeCero.classList.add('oculto');
      if (restaurarIcono) {
        const selIcono = document.getElementById('prod-icono');
        if (selIcono) selIcono.value = iconoAlAbrirModalDesdeCero;
        sincronizarSelectorIconos();
      }
    }

    function sincronizarInputsCategoriaModal() {
      const radioNueva = document.getElementById('radio-categoria-nueva-modal');
      const selModalCat = document.getElementById('sel-categoria-modal');
      const inpModalCat = document.getElementById('inp-categoria-modal');
      const esNueva = radioNueva && radioNueva.checked;
      if (selModalCat) selModalCat.disabled = esNueva;
      if (inpModalCat) inpModalCat.disabled = !esNueva;
    }

    const btnAbrirDesdeCeroForm = document.getElementById('btn-abrir-crear-desde-cero');
    if (btnAbrirDesdeCeroForm) {
      btnAbrirDesdeCeroForm.addEventListener('click', abrirModalDesdeCero);
    }
    const btnDesdeCeroToolbar = document.getElementById('btn-crear-desde-cero-inventario');
    if (btnDesdeCeroToolbar) {
      btnDesdeCeroToolbar.addEventListener('click', function () {
        if (!esGerenteActual()) {
          mostrarNotificacion('Solo el rol Gerente puede crear desde cero (íconos y categorías nuevas).', 'lock');
          return;
        }
        setPanelCatalogoOculto(false);
        limpiarFormProducto();
        abrirModalDesdeCero();
        const nombreInp = document.getElementById('prod-nombre');
        if (nombreInp) nombreInp.focus();
      });
    }
    const btnCerrarDesdeCero = document.getElementById('btn-cerrar-modal-desde-cero');
    if (btnCerrarDesdeCero) {
      btnCerrarDesdeCero.addEventListener('click', function () { cerrarModalDesdeCero(true); });
    }
    const btnCancelarDesdeCero = document.getElementById('btn-cancelar-desde-cero');
    if (btnCancelarDesdeCero) {
      btnCancelarDesdeCero.addEventListener('click', function () { cerrarModalDesdeCero(true); });
    }
    if (modalDesdeCero) {
      modalDesdeCero.addEventListener('click', function (e) {
        if (e.target === modalDesdeCero) cerrarModalDesdeCero(true);
      });
    }
    const buscadorIconosModal = document.getElementById('buscador-iconos-modal');
    if (buscadorIconosModal) {
      buscadorIconosModal.addEventListener('input', function () {
        renderizarSelectorIconos(buscadorIconosModal.value);
      });
    }
    ['radio-categoria-existente-modal', 'radio-categoria-nueva-modal'].forEach(function (idRadio) {
      const radio = document.getElementById(idRadio);
      if (radio) radio.addEventListener('change', sincronizarInputsCategoriaModal);
    });
    const btnAplicarDesdeCero = document.getElementById('btn-aplicar-desde-cero');
    if (btnAplicarDesdeCero) {
      btnAplicarDesdeCero.addEventListener('click', function () {
        if (!esGerenteActual()) {
          mostrarNotificacion('Solo el rol Gerente puede crear desde cero (íconos y categorías nuevas).', 'lock');
          return;
        }
        const selFormCat = document.getElementById('prod-categoria');
        const radioNueva = document.getElementById('radio-categoria-nueva-modal');
        if (radioNueva && radioNueva.checked) {
          const inpModalCat = document.getElementById('inp-categoria-modal');
          const nombreCategoriaNueva = inpModalCat ? inpModalCat.value.trim() : '';
          if (nombreCategoriaNueva.length < 3) {
            mostrarNotificacion('Escribe el nombre de la categoría nueva (mínimo 3 caracteres).', 'warning');
            if (inpModalCat) inpModalCat.focus();
            return;
          }
          const yaExiste = Array.from(selFormCat.options).some(function (o) {
            return o.value !== '__crear_categoria__' && o.value.toLowerCase() === nombreCategoriaNueva.toLowerCase();
          });
          if (yaExiste) {
            mostrarNotificacion('La categoría "' + nombreCategoriaNueva + '" ya existe. Úsala como existente o elige otro nombre.', 'warning');
            return;
          }
          selFormCat.value = '__crear_categoria__';
          const inpFormCat = document.getElementById('prod-categoria-nueva');
          if (inpFormCat) inpFormCat.value = nombreCategoriaNueva;
        } else {
          const selModalCat = document.getElementById('sel-categoria-modal');
          if (!selModalCat || !selModalCat.value) {
            mostrarNotificacion('Selecciona una categoría existente.', 'warning');
            return;
          }
          selFormCat.value = selModalCat.value;
          ultimaCategoriaValida = selModalCat.value;
        }
        actualizarFormularioComponentes();
        sincronizarSelectorIconos();
        cerrarModalDesdeCero(false);
        mostrarNotificacion('Ícono y categoría aplicados. Completa el resto del producto y guarda.', 'add_circle');
      });
    }

    // --- Paneles derechos ocultables (Catálogo, Clientes y Facturación), como el menú lateral ---
    let permisoInventarioSesion = false;
    let permisoDirectorioSesion = false;
    let permisoFacturacionSesion = false;

    function leerPanelOcultoStorage(clave) {
      try { return localStorage.getItem(clave) === '1'; } catch (e) { return false; }
    }

    const panelesOcultables = {
      catalogo: {
        panelId: 'panel-form-catalogo',
        gridId: 'grid-catalogo-pc',
        solapaId: 'btn-mostrar-panel-form-catalogo',
        storageKey: 'elpuntotech_panel_catalogo_oculto',
        oculto: leerPanelOcultoStorage('elpuntotech_panel_catalogo_oculto'),
        permiso: function () { return permisoInventarioSesion; },
        toggleId: 'btn-toggle-panel-form-catalogo',
        labelOcultar: 'Ocultar panel',
        labelMostrar: 'Mostrar panel'
      },
      directorio: {
        panelId: 'panel-form-directorio',
        gridId: 'grid-directorio-pc',
        solapaId: 'btn-mostrar-panel-directorio',
        storageKey: 'elpuntotech_panel_directorio_oculto',
        oculto: leerPanelOcultoStorage('elpuntotech_panel_directorio_oculto'),
        permiso: function () { return permisoDirectorioSesion; },
        toggleId: 'btn-ocultar-panel-directorio',
        labelOcultar: 'Ocultar panel',
        labelMostrar: 'Mostrar panel'
      },
      ticket: {
        panelId: 'panel-ticket-factura',
        gridId: 'grid-facturacion-pc',
        solapaId: 'btn-mostrar-panel-ticket',
        storageKey: 'elpuntotech_panel_ticket_oculto',
        oculto: leerPanelOcultoStorage('elpuntotech_panel_ticket_oculto'),
        permiso: function () { return permisoFacturacionSesion; },
        toggleId: 'btn-ocultar-panel-ticket',
        labelOcultar: 'Ocultar ticket',
        labelMostrar: 'Mostrar ticket'
      }
    };

    function sincronizarPanelOcultable(cfg) {
      const panel = document.getElementById(cfg.panelId);
      const grid = document.getElementById(cfg.gridId);
      const solapa = document.getElementById(cfg.solapaId);
      if (!panel) return;
      const puede = !!cfg.permiso();
      const mostrar = puede && !cfg.oculto;
      panel.style.display = mostrar ? '' : 'none';
      if (grid) grid.classList.toggle('panel-derecho-oculto', !mostrar);
      if (solapa) solapa.classList.toggle('oculto', mostrar || !puede);
      // Botón toggle en flujo normal (sin elementos flotantes): etiqueta según estado
      if (cfg.toggleId) {
        const btnToggle = document.getElementById(cfg.toggleId);
        if (btnToggle) {
          const spanBtn = btnToggle.querySelector('span');
          if (spanBtn) spanBtn.textContent = cfg.oculto ? cfg.labelMostrar : cfg.labelOcultar;
          const iconoBtn = btnToggle.querySelector('i.material-icons');
          if (iconoBtn) iconoBtn.textContent = cfg.oculto ? 'chevron_left' : 'chevron_right';
          btnToggle.setAttribute('aria-expanded', String(mostrar));
          btnToggle.title = (cfg.oculto ? cfg.labelMostrar : cfg.labelOcultar) + ' (panel derecho)';
        }
      }
      if (cfg === panelesOcultables.ticket) {
        if (cfg.oculto) panel.classList.remove('abierto');
        if (typeof sincronizarTicketMovil === 'function') sincronizarTicketMovil();
      }
    }

    function sincronizarTodosPanelesOcultables() {
      Object.keys(panelesOcultables).forEach(function (clavePanel) {
        sincronizarPanelOcultable(panelesOcultables[clavePanel]);
      });
    }

    function setPanelOcultable(cfg, oculto) {
      cfg.oculto = !!oculto;
      try { localStorage.setItem(cfg.storageKey, cfg.oculto ? '1' : '0'); } catch (e) {}
      sincronizarPanelOcultable(cfg);
    }

    // Compatibilidad con llamadas existentes del Catálogo
    function sincronizarVisibilidadPanelCatalogo() {
      sincronizarPanelOcultable(panelesOcultables.catalogo);
    }
    function setPanelCatalogoOculto(oculto) {
      setPanelOcultable(panelesOcultables.catalogo, oculto);
    }

    [
      { idBtn: 'btn-ocultar-panel-form-catalogo', clave: 'catalogo', mensaje: 'Panel de creación/edición oculto. Reábrelo con «Mostrar panel» en la barra de Inventario.' },
      { idBtn: 'btn-ocultar-panel-directorio', clave: 'directorio', mensaje: 'Panel de registro oculto. Reábrelo con «Mostrar panel» en esta misma vista.' },
      { idBtn: 'btn-ocultar-panel-ticket', clave: 'ticket', mensaje: 'Ticket oculto. Reábrelo con «Mostrar ticket» en esta misma vista.' }
    ].forEach(function (cfgBtn) {
      const btn = document.getElementById(cfgBtn.idBtn);
      if (!btn) return;
      btn.addEventListener('click', function () {
        const cfg = panelesOcultables[cfgBtn.clave];
        const vaOculto = !cfg.oculto;
        setPanelOcultable(cfg, vaOculto);
        if (vaOculto) {
          mostrarNotificacion(cfgBtn.mensaje, 'view_column');
        } else if (cfgBtn.clave === 'ticket' && window.matchMedia('(max-width: 1024px)').matches) {
          const panelTicketToggle = document.getElementById('panel-ticket-factura');
          if (panelTicketToggle) panelTicketToggle.classList.add('abierto');
          if (typeof sincronizarTicketMovil === 'function') sincronizarTicketMovil();
        }
      });
    });
    Object.keys(panelesOcultables).forEach(function (clavePanel) {
      const cfg = panelesOcultables[clavePanel];
      const solapa = document.getElementById(cfg.solapaId);
      if (!solapa) return;
      solapa.addEventListener('click', function () {
        setPanelOcultable(cfg, false);
      });
    });
    const btnTogglePanelCat2 = document.getElementById('btn-toggle-panel-form-catalogo');
    if (btnTogglePanelCat2) {
      btnTogglePanelCat2.addEventListener('click', function () {
        setPanelOcultable(panelesOcultables.catalogo, !panelesOcultables.catalogo.oculto);
      });
    }
    sincronizarTodosPanelesOcultables();

    const btnEditarPreviewCat = document.getElementById('btn-editar-preview-cat');
    if (btnEditarPreviewCat) {
      btnEditarPreviewCat.addEventListener('click', function () {
        const prod = productos.find(function (p) {
          return p.id === productoSeleccionadoSku;
        });
        if (prod) {
          setPanelCatalogoOculto(false);
          cargarProductoEnFormulario(prod);
        }
      });
    }

    const btnDescartarProd = document.getElementById('btn-descartar-producto');
    if (btnDescartarProd) {
      btnDescartarProd.addEventListener('click', limpiarFormProducto);
    }

    const formProducto = document.getElementById('form-producto-pc');
    if (formProducto) {
      asegurarOpcionesCategorias();
      limpiarFormProducto();

      formProducto.addEventListener('submit', function (e) {
        e.preventDefault();
        const sku = document.getElementById('prod-sku').value.trim().toUpperCase();
        const nombre = document.getElementById('prod-nombre').value.trim();
        let categoria = document.getElementById('prod-categoria').value;
        const icono = document.getElementById('prod-icono').value;
        const precio = Number(document.getElementById('prod-precio').value);
        const stockInput = document.getElementById('prod-stock');
        const stockBase = parseInt(stockInput.value, 10);
        const descripcion = document.getElementById('prod-descripcion').value.trim();
        const tipoComponente = document.getElementById('prod-tipo-componente').value;

        // Categoría nueva desde cero (Gerente): se suma a las plantillas, no las reemplaza
        let categoriaCreadaDesdeCero = '';
        if (categoria === '__crear_categoria__') {
          if (!esGerenteActual()) {
            mostrarNotificacion('Solo el rol Gerente puede crear categorías nuevas.', 'lock');
            return;
          }
          const inpNuevaCat = document.getElementById('prod-categoria-nueva');
          const nombreCategoriaNueva = inpNuevaCat ? inpNuevaCat.value.trim() : '';
          if (nombreCategoriaNueva.length < 3) {
            mostrarNotificacion('Escribe el nombre de la categoría nueva (mínimo 3 caracteres).', 'warning');
            if (inpNuevaCat) inpNuevaCat.focus();
            return;
          }
          const selCatSubmit = document.getElementById('prod-categoria');
          const categoriaDuplicada = Array.from(selCatSubmit.options).some(function (o) {
            return o.value !== '__crear_categoria__' && o.value.toLowerCase() === nombreCategoriaNueva.toLowerCase();
          });
          if (categoriaDuplicada) {
            mostrarNotificacion('La categoría "' + nombreCategoriaNueva + '" ya existe en la lista.', 'warning');
            return;
          }
          categoria = nombreCategoriaNueva;
          categoriaCreadaDesdeCero = nombreCategoriaNueva;
        }

        const variantes = variantesFormulario.map(function (variante) {
          const copia = Object.assign({}, variante);
          if (tipoComponente !== 'resistencia') copia.tolerancia = '';
          if (tipoComponente !== 'capacitor' && tipoComponente !== 'diodo') {
            copia.voltaje = '';
          }
          return copia;
        });

        if (
          tipoComponente === 'resistencia' &&
          variantes.some(function (variante) {
            return !variante.tolerancia;
          })
        ) {
          mostrarNotificacion(
            'Agrega nuevamente las variantes de resistencia para asignarles una tolerancia',
            'warning'
          );
          return;
        }

        if (categoria !== 'Componentes' && categoria !== 'Microcontroladores' && variantes.length) {
          mostrarNotificacion(
            'Conserva la categoría Componentes o Microcontroladores, o elimina las variantes antes de guardar',
            'warning'
          );
          return;
        }

        // Punto 4: crear variantes/componentes desde cero es exclusivo del Gerente.
        // No-Gerentes sí pueden guardar productos simples y conservar variantes ya existentes al editar.
        if (!esGerenteActual() && !productoEditandoSku && variantes.length) {
          mostrarNotificacion(
            'Solo el rol Gerente puede crear variantes/componentes desde cero. Guarda el producto sin variantes o pide acceso a Gerencia.',
            'lock'
          );
          return;
        }
        if (!esGerenteActual() && productoEditandoSku) {
          const original = productos.find(function (p) { return p.id === productoEditandoSku; });
          if (original && (original.variantes || []).length !== variantes.length) {
            // Variantes nuevas (o retiradas en bloque) quedan para Gerencia; se conserva el catálogo actual
            if (variantes.length > (original.variantes || []).length) {
              mostrarNotificacion('Solo el rol Gerente puede crear variantes nuevas desde cero.', 'lock');
              return;
            }
          }
        }

        if (!sku || !nombre) {
          mostrarNotificacion('Completa el código SKU y el nombre del producto', 'warning');
          return;
        }
        if (isNaN(precio) || precio <= 0) {
          mostrarNotificacion('Ingresa un precio unitario válido mayor a $ 0', 'warning');
          return;
        }
        const stock = variantes.length ? sumarStockVariantes(variantes) : stockBase;
        if (isNaN(stock) || stock < 0) {
          mostrarNotificacion('El stock disponible debe ser 0 o mayor', 'warning');
          return;
        }

        const skuDuplicado = productos.some(function (p) {
          return p.id.toUpperCase() === sku && p.id !== productoEditandoSku;
        });
        if (skuDuplicado) {
          mostrarNotificacion('Ya existe un producto registrado con el código ' + sku, 'warning');
          return;
        }

        const datosProducto = {
          id: sku,
          nombre: nombre,
          categoria: categoria,
          icono: icono,
          precio: precio,
          stock: stock,
          descripcion: descripcion || 'Componente electrónico disponible en inventario.',
          tipoComponente:
            categoria === 'Componentes' || categoria === 'Microcontroladores' ? tipoComponente : '',
          variantes: variantes
        };

        if (productoEditandoSku !== null) {
          const skuAnterior = productoEditandoSku;
          const idx = productos.findIndex(function (p) {
            return p.id === skuAnterior;
          });
          if (idx !== -1) {
            productos[idx] = datosProducto;
          }
          carritoFactura = carritoFactura.filter(function (item) {
            if ((item.productoId || item.id) !== skuAnterior) return true;
            if (item.varianteId) {
              const varianteActualizada = variantes.find(function (variante) {
                return variante.id === item.varianteId;
              });
              if (!varianteActualizada || varianteActualizada.stock <= 0) return false;
              item.productoId = datosProducto.id;
              item.nombre = datosProducto.nombre;
              item.detalleVariante = obtenerEtiquetaVariante(
                varianteActualizada,
                datosProducto.tipoComponente
              );
              item.precio = datosProducto.precio;
              item.id = varianteActualizada.id;
              item.cantidad = Math.min(item.cantidad, varianteActualizada.stock);
              return true;
            }
            if (variantes.length) return false;
            item.id = datosProducto.id;
            item.productoId = datosProducto.id;
            item.nombre = datosProducto.nombre;
            item.precio = datosProducto.precio;
            item.cantidad = Math.min(item.cantidad, datosProducto.stock);
            return item.cantidad > 0;
          });
          productoSeleccionadoSku = datosProducto.id;
          mostrarNotificacion('Producto ' + datosProducto.id + ' actualizado', 'save');
        } else {
          productos.unshift(datosProducto);
          productoSeleccionadoSku = datosProducto.id;
          mostrarNotificacion('Producto ' + datosProducto.id + ' agregado al catálogo', 'add_circle');
        }

        if (categoriaCreadaDesdeCero) {
          if (!categoriasPersonalizadas.some(function (c) { return c.toLowerCase() === categoriaCreadaDesdeCero.toLowerCase(); })) {
            categoriasPersonalizadas.push(categoriaCreadaDesdeCero);
            guardarCategoriasPersonalizadas();
          }
          asegurarOpcionesCategorias();
          mostrarNotificacion('Categoría "' + categoriaCreadaDesdeCero + '" creada y agregada a la lista', 'new_releases');
        }

        limpiarFormProducto();
        renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
        renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
        renderizarTicketFactura();
      });
    }

    // --- MÓDULO CLIENTES Y PROVEEDORES ---
    function renderizarDirectorio() {
      const cont = document.getElementById('lista-directorio-pc');
      if (!cont) return;
      const filtrados = directorio.filter(function (item) {
        return filtroDirectorio === 'todos' || item.tipo === filtroDirectorio;
      });

      cont.innerHTML = filtrados
        .map(function (ent) {
          const etiquetaTipo = ent.tipo === 'cliente' ? 'Cliente' : 'Proveedor';
          return (
            '<div class="fila-entidad-pc">' +
            '<div class="info-entidad-izq">' +
            '<div class="avatar-circular-entidad">' +
            ent.nombre.charAt(0).toUpperCase() +
            '</div>' +
            '<div>' +
            '<div style="display:flex;align-items:center;gap:0.5rem;">' +
            '<strong style="color:var(--text-primary);">' +
            ent.nombre +
            '</strong>' +
            '<span class="badge-mono">' +
            etiquetaTipo +
            '</span>' +
            '</div>' +
            '<span style="font-size:0.82rem;color:var(--text-secondary);">' +
            ent.documento +
            ' · ' +
            ent.direccion +
            '</span>' +
            '</div>' +
            '</div>' +
            '<div style="display:flex;gap:0.45rem;">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-editar-ent="' +
            ent.id +
            '"><i class="material-icons" style="font-size:1rem;">edit</i>Editar</button>' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-ent="' +
            ent.id +
            '"><i class="material-icons" style="font-size:1rem;">delete</i>Borrar</button>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      cont.querySelectorAll('[data-editar-ent]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = Number(btn.dataset.editarEnt);
          const ent = directorio.find(function (e) {
            return e.id === id;
          });
          if (!ent) return;
          setPanelOcultable(panelesOcultables.directorio, false);
          entidadEditandoId = ent.id;
          document.getElementById('titulo-form-entidad').textContent = 'Editar Registro';
          document.getElementById('ent-tipo').value = ent.tipo;
          document.getElementById('ent-nombre').value = ent.nombre;
          document.getElementById('ent-documento').value = ent.documento;
          document.getElementById('ent-direccion').value = ent.direccion;
          document.getElementById('ent-contacto').value = ent.contacto;
        });
      });

      cont.querySelectorAll('[data-borrar-ent]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const id = Number(btn.dataset.borrarEnt);
          const entBorrar = directorio.find(function (e) {
            return e.id === id;
          });
          if (!entBorrar) return;

          const rolTexto = entBorrar.tipo === 'cliente' ? 'cliente' : 'proveedor';
          const confirmado = await confirmarAccionPOS({
            titulo: 'Eliminar ' + rolTexto,
            mensaje: '¿Deseas eliminar al ' + rolTexto + ' <strong>"' + entBorrar.nombre + '"</strong> del directorio?',
            detalle: 'Documento: ' + entBorrar.documento
          });
          if (!confirmado) return;

          directorio = directorio.filter(function (e) {
            return e.id !== id;
          });

          if (entidadEditandoId === id) {
            limpiarFormDirectorio();
          }

          renderizarDirectorio();
          mostrarNotificacion('Registro "' + entBorrar.nombre + '" eliminado del directorio', 'delete');
        });
      });
    }

    document.querySelectorAll('[data-filtro-dir]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.filtroDir === filtroDirectorio));
      btn.addEventListener('click', function () {
        filtroDirectorio = btn.dataset.filtroDir;
        document.querySelectorAll('[data-filtro-dir]').forEach(function (b) {
          b.className =
            b.dataset.filtroDir === filtroDirectorio
              ? 'btn-pos-primario btn-pos-sm'
              : 'btn-pos-secundario btn-pos-sm';
          b.setAttribute('aria-pressed', String(b.dataset.filtroDir === filtroDirectorio));
        });
        renderizarDirectorio();
      });
    });

    const btnNuevoDir = document.getElementById('btn-nuevo-directorio');
    const formDirectorio = document.getElementById('form-directorio-pc');
    const btnDescartarDir = document.getElementById('btn-descartar-entidad');

    function limpiarFormDirectorio() {
      entidadEditandoId = null;
      if (formDirectorio) formDirectorio.reset();
      const t = document.getElementById('titulo-form-entidad');
      if (t) t.textContent = 'Crear Nuevo Registro';
    }

    if (btnNuevoDir) btnNuevoDir.addEventListener('click', function () {
      setPanelOcultable(panelesOcultables.directorio, false);
      limpiarFormDirectorio();
    });
    if (btnDescartarDir) btnDescartarDir.addEventListener('click', limpiarFormDirectorio);

    if (formDirectorio) {
      formDirectorio.addEventListener('submit', function (e) {
        e.preventDefault();
        const tipo = document.getElementById('ent-tipo').value;
        const nombre = document.getElementById('ent-nombre').value.trim();
        const documento = document.getElementById('ent-documento').value.trim();
        const direccion = document.getElementById('ent-direccion').value.trim();
        const contacto = document.getElementById('ent-contacto').value.trim();

        if (!nombre) {
          mostrarNotificacion('Ingresa el nombre del cliente o proveedor', 'warning');
          return;
        }

        if (entidadEditandoId !== null) {
          const idx = directorio.findIndex(function (item) {
            return item.id === entidadEditandoId;
          });
          if (idx !== -1) {
            directorio[idx] = {
              id: entidadEditandoId,
              tipo: tipo,
              nombre: nombre,
              documento: documento || 'Sin documento',
              direccion: direccion || 'Sin dirección',
              contacto: contacto || 'Sin contacto'
            };
          }
          mostrarNotificacion('Registro actualizado correctamente', 'save');
        } else {
          directorio.unshift({
            id: Date.now(),
            tipo: tipo,
            nombre: nombre,
            documento: documento || 'Sin documento',
            direccion: direccion || 'Sin dirección',
            contacto: contacto || 'Sin contacto'
          });
          mostrarNotificacion('Nuevo registro guardado en el directorio', 'person_add');
        }
        limpiarFormDirectorio();
        renderizarDirectorio();
      });
    }

    // --- MÓDULO OPCIONES Y CONFIGURACIÓN ---
    document.querySelectorAll('[data-opcion-panel]').forEach(function (card) {
      card.addEventListener('click', function () {
        const objetivo = card.dataset.opcionPanel;
        document.querySelectorAll('[data-opcion-panel]').forEach(function (c) {
          c.classList.toggle('activa', c.dataset.opcionPanel === objetivo);
        });
        document.querySelectorAll('.subpanel-opcion-pc').forEach(function (panel) {
          panel.style.display = panel.id === 'subpanel-' + objetivo ? 'block' : 'none';
        });
      });
    });

const formConfigDian = document.getElementById('form-config-dian');
    if (formConfigDian) {
      formConfigDian.addEventListener('submit', function (e) {
        e.preventDefault();
        const marca = document.getElementById('cfg-nombre-marca').value.trim();
        if (!marca) {
          mostrarNotificacion('Ingresa el nombre de la empresa', 'warning');
          return;
        }
        identidadEmpresa.nombreMarca = marca;
        identidadEmpresa.slogan = document.getElementById('cfg-slogan-marca').value.trim() || IDENTIDAD_DEFAULT.slogan;
        identidadEmpresa.razonSocial = document.getElementById('cfg-razon').value.trim();
        identidadEmpresa.nit = document.getElementById('cfg-nit').value.trim();
        identidadEmpresa.direccion = document.getElementById('cfg-dir').value.trim();

        if (guardarLocalJSON(STORAGE_KEY_IDENTIDAD, identidadEmpresa)) {
          aplicarIdentidadEmpresaEnUI();
          mostrarNotificacion('Identidad de empresa y configuración de impresoras guardadas', 'verified');
        }
      });
    }

    // PASO 2: ROLES EDITABLES, COLABORADORES Y TURNOS/CAJA

    let rolEditandoId = null;
    let colaboradorEditandoId = null;

    function renderizarRolesEditables() {
      const tbody = document.getElementById('tabla-roles-editables');
      const selColabRol = document.getElementById('colab-rol');
      if (!tbody) return;

      const badge = function (activo) {
        return activo
          ? '<span class="pill-permiso-ok">Permitido</span>'
          : '<span class="pill-permiso-no">Restringido</span>';
      };

      tbody.innerHTML = rolesSistema
        .map(function (rol) {
          const p = rol.permisos;
          return (
            '<tr>' +
            '<td><strong style="color:var(--text-primary);">' +
            escaparHTML(rol.nombre) +
            '</strong><span style="display:block;font-size:0.76rem;color:var(--text-secondary);">' +
            escaparHTML(rol.descripcion || '') +
            '</span></td>' +
            '<td style="text-align:center;">' + badge(p.facturacion) + '</td>' +
            '<td style="text-align:center;">' + badge(p.inventario) + '</td>' +
            '<td style="text-align:center;">' + badge(p.directorio) + '</td>' +
            '<td style="text-align:center;">' + badge(p.reportes) + '</td>' +
            '<td style="text-align:center;">' + badge(p.personal) + '</td>' +
            '<td><div class="acciones-tabla-catalogo">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-editar-rol="' +
            escaparHTML(rol.id) +
            '" title="Editar rol"><i class="material-icons" style="font-size:0.95rem;">edit</i></button>' +
            (rol.sistema
              ? ''
              : '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-rol="' +
                escaparHTML(rol.id) +
                '" title="Eliminar rol"><i class="material-icons" style="font-size:0.95rem;">delete</i></button>') +
            '</div></td>' +
            '</tr>'
          );
        })
        .join('');

      if (selColabRol) {
        const prev = selColabRol.value;
        selColabRol.innerHTML = rolesSistema
          .map(function (r) {
            return '<option value="' + escaparHTML(r.id) + '">' + escaparHTML(r.nombre) + '</option>';
          })
          .join('');
        if (prev) selColabRol.value = prev;
      }

      tbody.querySelectorAll('[data-editar-rol]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const rol = obtenerRolPorId(btn.dataset.editarRol);
          if (!rol) return;
          rolEditandoId = rol.id;
          document.getElementById('titulo-form-rol').textContent = 'Editar Rol: ' + rol.nombre;
          document.getElementById('rol-nombre').value = rol.nombre;
          document.getElementById('rol-descripcion').value = rol.descripcion || '';
          document.getElementById('perm-facturacion').checked = !!rol.permisos.facturacion;
          document.getElementById('perm-inventario').checked = !!rol.permisos.inventario;
          document.getElementById('perm-directorio').checked = !!rol.permisos.directorio;
          document.getElementById('perm-reportes').checked = !!rol.permisos.reportes;
          document.getElementById('perm-personal').checked = !!rol.permisos.personal;
          document.getElementById('form-rol-pc').classList.remove('oculto');
        });
      });

      tbody.querySelectorAll('[data-borrar-rol]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const id = btn.dataset.borrarRol;
          const rol = obtenerRolPorId(id);
          const enUso = colaboradoresSistema.some(function (c) {
            return c.rolId === id;
          });
          if (enUso) {
            mostrarNotificacion('No puedes eliminar un rol asignado a colaboradores activos', 'warning');
            return;
          }
          const ok = await confirmarAccionPOS({
            titulo: 'Eliminar rol',
            mensaje: '¿Eliminar el rol <strong>"' + escaparHTML(rol.nombre) + '"</strong>?',
            detalle: 'Los roles base del sistema no se eliminan.'
          });
          if (!ok) return;
          rolesSistema = rolesSistema.filter(function (r) {
            return r.id !== id;
          });
          guardarRolesYColaboradores();
          renderizarRolesEditables();
          mostrarNotificacion('Rol eliminado', 'delete');
        });
      });
    }

    const btnNuevoRol = document.getElementById('btn-nuevo-rol');
    const formRolPC = document.getElementById('form-rol-pc');
    function cerrarFormRol() {
      rolEditandoId = null;
      if (formRolPC) {
        formRolPC.reset();
        formRolPC.classList.add('oculto');
      }
    }
    if (btnNuevoRol && formRolPC) {
      btnNuevoRol.addEventListener('click', function () {
        rolEditandoId = null;
        formRolPC.reset();
        document.getElementById('titulo-form-rol').textContent = 'Crear Nuevo Rol';
        document.getElementById('perm-facturacion').checked = true;
        formRolPC.classList.remove('oculto');
      });
    }
    const btnCerrarFormRol = document.getElementById('btn-cerrar-form-rol');
    const btnCancelarRol = document.getElementById('btn-cancelar-rol');
    if (btnCerrarFormRol) btnCerrarFormRol.addEventListener('click', cerrarFormRol);
    if (btnCancelarRol) btnCancelarRol.addEventListener('click', cerrarFormRol);

    if (formRolPC) {
      formRolPC.addEventListener('submit', function (e) {
        e.preventDefault();
        const nombre = document.getElementById('rol-nombre').value.trim();
        const descripcion = document.getElementById('rol-descripcion').value.trim();
        if (nombre.length < 3) {
          mostrarNotificacion('Ingresa un nombre de rol válido (mínimo 3 caracteres)', 'warning');
          return;
        }
        const permisos = {
          facturacion: document.getElementById('perm-facturacion').checked,
          inventario: document.getElementById('perm-inventario').checked,
          directorio: document.getElementById('perm-directorio').checked,
          reportes: document.getElementById('perm-reportes').checked,
          personal: document.getElementById('perm-personal').checked
        };

        if (rolEditandoId) {
          const idx = rolesSistema.findIndex(function (r) {
            return r.id === rolEditandoId;
          });
          if (idx !== -1) {
            rolesSistema[idx] = Object.assign({}, rolesSistema[idx], {
              nombre: nombre,
              descripcion: descripcion,
              permisos: permisos
            });
          }
          mostrarNotificacion('Permisos del rol actualizados', 'admin_panel_settings');
        } else {
          rolesSistema.push({
            id: 'rol-' + Date.now(),
            nombre: nombre,
            descripcion: descripcion || 'Rol personalizado',
            sistema: false,
            permisos: permisos
          });
          mostrarNotificacion('Nuevo rol creado', 'add_circle');
        }

        guardarRolesYColaboradores();
        cerrarFormRol();
        renderizarRolesEditables();
        renderizarColaboradores();
        renderizarTablaLoginDemo();
        if (sesionActual) aplicarPerfilUsuarioEnUI(sesionActual);
      });
    }

    // --- Ficha de Colaboradores ---
    let colaboradorFotoTemporal = '';

    function sincronizarPreviewFotoColaborador() {
      const preview = document.getElementById('colab-foto-preview');
      const btnQuitar = document.getElementById('btn-quitar-foto-colab');
      if (preview) {
        preview.innerHTML = colaboradorFotoTemporal
          ? '<img src="' + colaboradorFotoTemporal + '" alt="Foto del colaborador">'
          : '<i class="material-icons" aria-hidden="true">person</i>';
      }
      if (btnQuitar) btnQuitar.style.display = colaboradorFotoTemporal ? 'inline-flex' : 'none';
    }

    const inputFotoColab = document.getElementById('colab-foto');
    if (inputFotoColab) {
      inputFotoColab.addEventListener('change', function () {
        const file = inputFotoColab.files && inputFotoColab.files[0];
        inputFotoColab.value = '';
        if (!file) return;
        leerArchivoImagen(file, function (dataUrl) {
          abrirCropperDesdeDataUrl(dataUrl, 'Recortar Foto del Colaborador', function (cropped) {
            colaboradorFotoTemporal = cropped;
            sincronizarPreviewFotoColaborador();
            mostrarNotificacion('Foto del colaborador lista (recorte circular aplicado)', 'photo_camera');
          });
        });
      });
    }
    const btnQuitarFotoColab = document.getElementById('btn-quitar-foto-colab');
    if (btnQuitarFotoColab) {
      btnQuitarFotoColab.addEventListener('click', function () {
        colaboradorFotoTemporal = '';
        sincronizarPreviewFotoColaborador();
      });
    }

    function renderizarColaboradores() {
      const cont = document.getElementById('lista-colaboradores-pc');
      if (!cont) return;

      cont.innerHTML = colaboradoresSistema
        .map(function (col) {
          const rolObj = obtenerRolPorId(col.rolId);
          const activo = col.estado === 'activo';
          const fechaIngresoTxt = col.fechaIngreso
            ? new Date(col.fechaIngreso + 'T00:00:00').toLocaleDateString('es-CO')
            : 'sin fecha de inicio';
          return (
            '<div class="fila-entidad-pc">' +
            '<div class="info-entidad-izq">' +
            '<div class="avatar-circular-entidad">' +
            (col.fotoDataUrl
              ? '<img src="' + col.fotoDataUrl + '" alt="Foto de ' + escaparHTML(col.nombre) + '">'
              : escaparHTML(obtenerIniciales(col.nombre))) +
            '</div>' +
            '<div>' +
            '<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">' +
            '<strong style="color:var(--text-primary);">' +
            escaparHTML(col.nombre) +
            '</strong>' +
            '<span class="badge-mono">' +
            escaparHTML(rolObj.nombre) +
            '</span>' +
            '<span class="' +
            (activo ? 'pill-permiso-ok' : 'pill-permiso-no') +
            '">' +
            (activo ? 'Activo' : 'Inactivo') +
            '</span>' +
            '</div>' +
            '<span style="font-size:0.8rem;color:var(--text-secondary);">' +
            escaparHTML(col.documento) +
            ' · ' +
            escaparHTML(col.cargo || 'Colaborador') +
            ' · Usuario: <code>' +
            escaparHTML(col.usuario) +
            '</code><br>Inicio: ' + escaparHTML(fechaIngresoTxt) +
            (col.descripcion ? ' · ' + escaparHTML(col.descripcion) : '') +
            '</span>' +
            '</div>' +
            '</div>' +
            '<div style="display:flex;gap:0.4rem;">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-editar-colab="' +
            escaparHTML(col.id) +
            '"><i class="material-icons" style="font-size:1rem;">edit</i></button>' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-colab="' +
            escaparHTML(col.id) +
            '"><i class="material-icons" style="font-size:1rem;">delete</i></button>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      cont.querySelectorAll('[data-editar-colab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const col = colaboradoresSistema.find(function (c) {
            return c.id === btn.dataset.editarColab;
          });
          if (!col) return;
          colaboradorEditandoId = col.id;
          document.getElementById('titulo-form-colaborador').textContent = 'Editar Ficha: ' + col.nombre;
          document.getElementById('colab-nombre').value = col.nombre;
          document.getElementById('colab-documento').value = col.documento;
          document.getElementById('colab-cargo').value = col.cargo || '';
          document.getElementById('colab-usuario').value = col.usuario;
          document.getElementById('colab-clave').value = col.clave;
          document.getElementById('colab-rol').value = col.rolId;
          document.getElementById('colab-estado').value = col.estado;
          document.getElementById('colab-fecha-ingreso').value = col.fechaIngreso || '';
          document.getElementById('colab-descripcion').value = col.descripcion || '';
          colaboradorFotoTemporal = col.fotoDataUrl || '';
          sincronizarPreviewFotoColaborador();
        });
      });

      cont.querySelectorAll('[data-borrar-colab]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const id = btn.dataset.borrarColab;
          const col = colaboradoresSistema.find(function (c) {
            return c.id === id;
          });
          if (!col) return;
          if (sesionActual && sesionActual.usuario === col.usuario) {
            mostrarNotificacion('No puedes eliminar el colaborador con sesión actualmente abierta', 'warning');
            return;
          }
          const ok = await confirmarAccionPOS({
            titulo: 'Eliminar colaborador',
            mensaje: '¿Eliminar la ficha de <strong>"' + escaparHTML(col.nombre) + '"</strong>?',
            detalle: 'Perderá acceso al sistema POS.'
          });
          if (!ok) return;
          colaboradoresSistema = colaboradoresSistema.filter(function (c) {
            return c.id !== id;
          });
          guardarRolesYColaboradores();
          limpiarFormColaborador();
          renderizarColaboradores();
          renderizarTablaLoginDemo();
          mostrarNotificacion('Ficha de colaborador eliminada', 'delete');
        });
      });
    }

    const formColaborador = document.getElementById('form-colaborador-pc');
    function limpiarFormColaborador() {
      colaboradorEditandoId = null;
      if (formColaborador) formColaborador.reset();
      colaboradorFotoTemporal = '';
      sincronizarPreviewFotoColaborador();
      const claveInp = document.getElementById('colab-clave');
      if (claveInp) claveInp.value = '1234';
      const tit = document.getElementById('titulo-form-colaborador');
      if (tit) tit.textContent = 'Registrar Colaborador';
    }

    const btnNuevoColab = document.getElementById('btn-nuevo-colaborador');
    const btnDescartarColab = document.getElementById('btn-descartar-colaborador');
    if (btnNuevoColab) btnNuevoColab.addEventListener('click', limpiarFormColaborador);
    if (btnDescartarColab) btnDescartarColab.addEventListener('click', limpiarFormColaborador);

    if (formColaborador) {
      formColaborador.addEventListener('submit', function (e) {
        e.preventDefault();
        const nombre = document.getElementById('colab-nombre').value.trim();
        const documento = document.getElementById('colab-documento').value.trim();
        const cargo = document.getElementById('colab-cargo').value.trim();
        const usuario = document.getElementById('colab-usuario').value.trim().toLowerCase();
        const clave = document.getElementById('colab-clave').value.trim();
        const rolId = document.getElementById('colab-rol').value;
        const estado = document.getElementById('colab-estado').value;
        const fechaIngreso = document.getElementById('colab-fecha-ingreso').value;
        const descripcionColab = document.getElementById('colab-descripcion').value.trim();

        if (!nombre || !documento || !usuario || !clave) {
          mostrarNotificacion('Completa nombre, documento, usuario y contraseña', 'warning');
          return;
        }
        if (!fechaIngreso || isNaN(new Date(fechaIngreso + 'T00:00:00').getTime())) {
          mostrarNotificacion('La fecha de inicio del colaborador es obligatoria.', 'warning');
          const fechaInp = document.getElementById('colab-fecha-ingreso');
          if (fechaInp) fechaInp.focus();
          return;
        }
        const usuarioDuplicado = colaboradoresSistema.some(function (c) {
          return c.usuario.toLowerCase() === usuario && c.id !== colaboradorEditandoId;
        });
        if (usuarioDuplicado) {
          mostrarNotificacion('Ese nombre de usuario ya está asignado a otro colaborador', 'warning');
          return;
        }

        if (colaboradorEditandoId) {
          const idx = colaboradoresSistema.findIndex(function (c) {
            return c.id === colaboradorEditandoId;
          });
          if (idx !== -1) {
            colaboradoresSistema[idx] = {
              id: colaboradorEditandoId,
              nombre: nombre,
              documento: documento,
              cargo: cargo || 'Colaborador',
              fechaIngreso: fechaIngreso,
              fotoDataUrl: colaboradorFotoTemporal || '',
              descripcion: descripcionColab,
              usuario: usuario,
              clave: clave,
              rolId: rolId,
              estado: estado
            };
          }
          mostrarNotificacion('Ficha de colaborador actualizada', 'save');
        } else {
          colaboradoresSistema.unshift({
            id: 'col-' + Date.now(),
            nombre: nombre,
            documento: documento,
            cargo: cargo || 'Colaborador',
            fechaIngreso: fechaIngreso,
            fotoDataUrl: colaboradorFotoTemporal || '',
            descripcion: descripcionColab,
            usuario: usuario,
            clave: clave,
            rolId: rolId,
            estado: estado
          });
          mostrarNotificacion('Colaborador registrado y habilitado', 'person_add');
        }

        guardarRolesYColaboradores();
        limpiarFormColaborador();
        renderizarColaboradores();
        renderizarTablaLoginDemo();
        if (typeof renderizarControlTurnos === 'function') renderizarControlTurnos();
      });
    }

    // --- Control de Turnos y Caja ---
    function etiquetaTipoTurno(tipoTurno) {
      if (tipoTurno === 'noche') return 'Noche (18:00 – 06:00)';
      if (tipoTurno === 'dia') return 'Día (06:00 – 18:00)';
      return 'Turno';
    }

    function turnoSegunHoraActual() {
      const hora = new Date().getHours();
      return hora >= 6 && hora < 18 ? 'dia' : 'noche';
    }

    function poblarResponsablesTurno() {
      const selResp = document.getElementById('turno-responsable-select');
      const selTipo = document.getElementById('turno-tipo-select');
      if (selTipo && !estadoTurnos.turnoActivo) {
        selTipo.value = turnoSegunHoraActual();
      }
      if (!selResp) return;
      const valorPrevio = selResp.value;
      const activos = colaboradoresSistema.filter(function (c) { return c.estado === 'activo'; });
      selResp.innerHTML = activos.length
        ? activos.map(function (c) {
            return '<option value="' + escaparHTML(c.nombre) + '">' + escaparHTML(c.nombre) + ' · ' + escaparHTML(c.cargo || 'Colaborador') + '</option>';
          }).join('')
        : '<option value="">Operador Mostrador</option>';
      if (sesionActual && activos.some(function (c) { return c.nombre === sesionActual.nombre; })) {
        selResp.value = sesionActual.nombre;
      } else if (valorPrevio && activos.some(function (c) { return c.nombre === valorPrevio; })) {
        selResp.value = valorPrevio;
      }
    }

    function renderizarControlTurnos() {
      poblarResponsablesTurno();
      const badge = document.getElementById('badge-estado-turno-caja');
      const zonaAbrir = document.getElementById('zona-abrir-turno');
      const zonaCerrar = document.getElementById('zona-cerrar-turno');
      const detalleActivo = document.getElementById('detalle-turno-activo');
      const listaHistorial = document.getElementById('lista-historial-turnos');
      if (!badge || !zonaAbrir || !zonaCerrar) return;

      const activo = estadoTurnos.turnoActivo;
      if (activo) {
        badge.textContent = 'TURNO ABIERTO · ' + etiquetaTipoTurno(activo.tipoTurno).split(' ')[0].toUpperCase();
        zonaAbrir.classList.add('oculto');
        zonaCerrar.classList.remove('oculto');
        const esperado = activo.baseInicial + activo.ventasTotal;
        if (detalleActivo) {
          detalleActivo.innerHTML =
            '<div><span>Turno:</span><strong>' + escaparHTML(etiquetaTipoTurno(activo.tipoTurno)) + '</strong></div>' +
            '<div><span>Responsable (quién toma la caja):</span><strong>' + escaparHTML(activo.responsable) + '</strong></div>' +
            '<div><span>Apertura:</span><span class="celda-codigo">' + escaparHTML(activo.horaApertura) + '</span></div>' +
            '<div><span>Había en caja (base inicial):</span><span class="celda-codigo">' + formatoCOP(activo.baseInicial) + '</span></div>' +
            '<div><span>Entró en el turno (' + activo.facturasCount + ' fac.):</span><span class="celda-codigo">' + formatoCOP(activo.ventasTotal) + '</span></div>' +
            '<div style="border-top:1px dashed var(--border-subtle);padding-top:0.3rem;"><strong>Debería quedar en caja:</strong><strong class="celda-codigo" style="color:var(--accent);">' + formatoCOP(esperado) + '</strong></div>';
        }
      } else {
        badge.textContent = 'TURNO CERRADO';
        zonaAbrir.classList.remove('oculto');
        zonaCerrar.classList.add('oculto');
      }

      if (listaHistorial) {
        if (!estadoTurnos.historial.length) {
          listaHistorial.innerHTML =
            '<p style="margin:0;font-size:0.84rem;color:var(--text-secondary);">Aún no hay cierres de caja registrados.</p>';
        } else {
          listaHistorial.innerHTML = estadoTurnos.historial
            .map(function (t) {
              const colorDif = t.diferencia === 0 ? 'var(--accent)' : t.diferencia > 0 ? '#10b981' : '#ef4444';
              return (
                '<div class="fila-entidad-pc" style="flex-direction:column;align-items:stretch;gap:0.35rem;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<strong>' + escaparHTML(t.responsable) + ' <span class="badge-mono">' + escaparHTML(etiquetaTipoTurno(t.tipoTurno)) + '</span></strong>' +
                '<span class="badge-mono">' + escaparHTML(t.horaCierre) + '</span>' +
                '</div>' +
                '<div style="font-size:0.8rem;color:var(--text-secondary);">' +
                'Había: ' + formatoCOP(t.baseInicial) + ' · Entró: ' + formatoCOP(t.ventasTotal) +
                ' · Quedó (contado): <strong>' + formatoCOP(t.efectivoContado) + '</strong>' +
                '</div>' +
                '<div style="font-size:0.8rem;color:' + colorDif + ';font-weight:600;">' +
                'Diferencia arqueo: ' + (t.diferencia >= 0 ? '+' : '') + formatoCOP(t.diferencia) +
                (t.observacion ? ' · ' + escaparHTML(t.observacion) : '') +
                '</div>' +
                '</div>'
              );
            })
            .join('');
        }
      }
    }

    const formAbrirTurno = document.getElementById('form-abrir-turno');
    if (formAbrirTurno) {
      formAbrirTurno.addEventListener('submit', function (e) {
        e.preventDefault();
        const base = Number(document.getElementById('turno-base-inicial').value);
        if (isNaN(base) || base < 0) {
          mostrarNotificacion('Ingresa una base inicial válida ($ 0 o mayor)', 'warning');
          return;
        }
        const tipoTurnoSel = document.getElementById('turno-tipo-select');
        const responsableSel = document.getElementById('turno-responsable-select');
        const tipoTurno = tipoTurnoSel && tipoTurnoSel.value ? tipoTurnoSel.value : turnoSegunHoraActual();
        const responsableTurno = (responsableSel && responsableSel.value)
          ? responsableSel.value
          : ((sesionActual && sesionActual.nombre) || 'Operador Mostrador');
        estadoTurnos.turnoActivo = {
          id: 'TUR-' + Date.now(),
          tipoTurno: tipoTurno,
          responsable: responsableTurno,
          horaApertura: new Date().toLocaleString('es-CO'),
          baseInicial: base,
          ventasTotal: 0,
          facturasCount: 0
        };
        guardarEstadoTurnos();
        renderizarControlTurnos();
        mostrarNotificacion('Turno ' + etiquetaTipoTurno(tipoTurno) + ' abierto · Responsable: ' + responsableTurno + ' · Base ' + formatoCOP(base), 'lock_open');
      });
    }

    const formCerrarTurno = document.getElementById('form-cerrar-turno');
    if (formCerrarTurno) {
      formCerrarTurno.addEventListener('submit', function (e) {
        e.preventDefault();
        const activo = estadoTurnos.turnoActivo;
        if (!activo) return;
        const contado = Number(document.getElementById('turno-efectivo-contado').value);
        if (isNaN(contado) || contado < 0) {
          mostrarNotificacion('Ingresa el efectivo contado en gaveta', 'warning');
          return;
        }
        const obs = document.getElementById('turno-observacion-cierre').value.trim();
        const esperado = activo.baseInicial + activo.ventasTotal;
        const diferencia = contado - esperado;

        estadoTurnos.historial.unshift({
          id: activo.id,
          tipoTurno: activo.tipoTurno || turnoSegunHoraActual(),
          responsable: activo.responsable,
          horaApertura: activo.horaApertura,
          horaCierre: new Date().toLocaleString('es-CO'),
          baseInicial: activo.baseInicial,
          ventasTotal: activo.ventasTotal,
          facturasCount: activo.facturasCount,
          efectivoContado: contado,
          diferencia: diferencia,
          observacion: obs
        });
        estadoTurnos.turnoActivo = null;
        guardarEstadoTurnos();
        formCerrarTurno.reset();
        renderizarControlTurnos();
        mostrarNotificacion('Turno cerrado y arqueo guardado', 'lock');
      });
    }

    const btnHeroTurnos = document.getElementById('btn-hero-turnos-caja');
    if (btnHeroTurnos) {
      btnHeroTurnos.addEventListener('click', function () {
        activarVistaWorkspace('opciones');
        const cardRoles = document.querySelector('[data-opcion-panel="roles"]');
        if (cardRoles) cardRoles.click();
      });
    }

    renderizarRolesEditables();
    renderizarColaboradores();
    renderizarControlTurnos();
    renderizarTablaLoginDemo();

    // --- Verificar si ya había sesión activa en sessionStorage ---
    try {
      const sesionPrevia = JSON.parse(sessionStorage.getItem('elpuntotech_sesion') || 'null');
      if (sesionPrevia && sesionPrevia.usuario) {
        entrarAlSistema(sesionPrevia);
      }
    } catch (e) {}
  });
})();