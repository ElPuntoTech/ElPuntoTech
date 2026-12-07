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

    const CUENTAS_DEMO = {
      'caja.mostrador01': {
        usuario: 'caja.mostrador01',
        clave: '1234',
        nombre: 'Mostrador 01',
        rol: 'Empleado de Caja',
        permisos: 'Facturación · Catálogo · Clientes'
      },
      'admin.elpuntotech': {
        usuario: 'admin.elpuntotech',
        clave: '1234',
        nombre: 'Admin Sistema',
        rol: 'Administrador',
        permisos: 'Inventario · Roles · Proveedores · Caja'
      },
      'gerencia.general': {
        usuario: 'gerencia.general',
        clave: '1234',
        nombre: 'Gerencia General',
        rol: 'Gerente',
        permisos: 'Reportes · DIAN · Control Total'
      }
    };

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
      return 'Referencia / modelo';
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
      opciones: 'Sistema / Opciones y Configuración'
    };

    function activarVistaWorkspace(nombreVista) {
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

    document.querySelectorAll('[data-demo-rellenar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const userKey = btn.dataset.demoRellenar;
        const cuenta = CUENTAS_DEMO[userKey];
        if (!cuenta) return;
        inputUsuario.value = cuenta.usuario;
        inputClave.value = cuenta.clave;
        if (alertaLogin) alertaLogin.classList.remove('visible');
        mostrarNotificacion('Credenciales cargadas: ' + cuenta.rol, 'person');
      });
    });

    document.querySelectorAll('[data-demo-entrar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const userKey = btn.dataset.demoEntrar;
        const cuenta = CUENTAS_DEMO[userKey];
        if (!cuenta) return;
        entrarAlSistema(cuenta);
        mostrarNotificacion('Bienvenido a ElPuntoTech (' + cuenta.rol + ')', 'verified_user');
      });
    });

    if (formLogin) {
      formLogin.addEventListener('submit', function (e) {
        e.preventDefault();
        const u = (inputUsuario.value || '').trim().toLowerCase();
        const c = (inputClave.value || '').trim();
        const cuenta = CUENTAS_DEMO[u];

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
      const filtrados = productos.filter(function (p) {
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
          '<p class="estado-vacio-productos" role="status">No se encontraron productos que coincidan con la búsqueda.</p>';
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
          detalleVariante: variante
            ? obtenerEtiquetaVariante(variante, prod.tipoComponente)
            : '',
          precio: prod.precio,
          cantidad: 1
        });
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
              '<button type="button" class="btn-mini-cant" aria-label="Disminuir cantidad de ' +
              escaparHTML(item.nombre + (item.detalleVariante ? ' ' + item.detalleVariante : '')) +
              '" data-cant-delta="-1" data-sku="' +
              item.id +
              '">-</button>' +
              '<span style="min-width:20px;text-align:center;font-weight:700;">' +
              item.cantidad +
              '</span>' +
              '<button type="button" class="btn-mini-cant" aria-label="Aumentar cantidad de ' +
              escaparHTML(item.nombre + (item.detalleVariante ? ' ' + item.detalleVariante : '')) +
              '" data-cant-delta="1" data-sku="' +
              item.id +
              '">+</button>' +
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

      listaEl.querySelectorAll('[data-cant-delta]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sku = btn.dataset.sku;
          const delta = Number(btn.dataset.cantDelta);
          const idx = carritoFactura.findIndex(function (i) {
            return i.id === sku;
          });
          if (idx === -1) return;
          if (delta > 0) {
            const linea = carritoFactura[idx];
            const productoLinea = productos.find(function (p) {
              return p.id === (linea.productoId || linea.id);
            });
            const varianteLinea = productoLinea && (productoLinea.variantes || []).find(function (v) {
              return v.id === linea.varianteId;
            });
            const stockLinea = varianteLinea ? varianteLinea.stock : productoLinea && productoLinea.stock;
            if (!productoLinea || carritoFactura[idx].cantidad >= stockLinea) {
              mostrarNotificacion('Stock máximo alcanzado para ' + linea.nombre, 'warning');
              return;
            }
          }
          carritoFactura[idx].cantidad += delta;
          if (carritoFactura[idx].cantidad <= 0) {
            if (window.anunciarAccesibilidadPOS) {
              window.anunciarAccesibilidadPOS('Producto quitado de la factura: ' + carritoFactura[idx].nombre);
            }
            carritoFactura.splice(idx, 1);
          } else if (window.anunciarAccesibilidadPOS) {
            window.anunciarAccesibilidadPOS(
              'Cantidad de ' +
                carritoFactura[idx].nombre +
                ': ' +
                carritoFactura[idx].cantidad
            );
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
    }

    const inputBuscarPos = document.getElementById('buscador-productos-pos');
    if (inputBuscarPos) {
      inputBuscarPos.addEventListener('input', function () {
        renderizarProductosFacturacion(inputBuscarPos.value);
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
      if (prevMonto) prevMonto.textContent = '- ' + formatoCOP(res.monto) + ' (' + res.etiqueta + ')';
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

    const btnImprimir = document.getElementById('btn-imprimir-ticket');
    if (btnImprimir) {
      btnImprimir.addEventListener('click', function () {
        if (carritoFactura.length === 0) {
          mostrarNotificacion('Agrega al menos un producto para previsualizar impresión', 'info');
          return;
        }
        mostrarNotificacion('Enviando tirilla a impresora de mostrador POS-80...', 'print');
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
        const total = calcularDescuentoFactura(subtotal, descuentoTipo, descuentoValor).total;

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

        ventasHoyTotal += total;
        facturasHoyCount += 1;
        consecutivoFactura += 1;
        carritoFactura = [];
        descuentoTipo = 'porcentaje';
        descuentoValor = 0;
        descuentoMotivo = '';

        const mVentas = document.getElementById('metrica-ventas-hoy');
        const mFacturas = document.getElementById('metrica-facturas-hoy');
        if (mVentas) mVentas.textContent = formatoCOP(ventasHoyTotal);
        if (mFacturas) mFacturas.textContent = String(facturasHoyCount);

        renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
        renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
        renderizarTicketFactura();
        mostrarNotificacion('¡Factura emitida con éxito por ' + formatoCOP(total) + '!', 'receipt_long');
      });
    }

    // --- MÓDULO CATÁLOGO E INVENTARIO (CRUD COMPLETO) ---
    let productoSeleccionadoSku = productos.length > 0 ? productos[0].id : null;
    let productoEditandoSku = null;
    let variantesFormulario = [];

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

      const esComponente = categoria.value === 'Componentes';
      const tipoComponente = tipo.value;
      const requiereVoltaje = tipoComponente === 'capacitor' || tipoComponente === 'diodo';
      const requiereTolerancia = tipoComponente === 'resistencia';
      config.hidden = !esComponente && variantesFormulario.length === 0;
      tipo.disabled = !esComponente;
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
      if (btnAgregar) btnAgregar.disabled = !esComponente;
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
        if (categoriaProductoInput.value !== 'Componentes') return;
        const iconos = {
          resistencia: 'settings_input_component',
          capacitor: 'battery_charging_full',
          diodo: 'flash_on',
          transistor: 'memory',
          otro: 'settings_input_component'
        };
        const icono = document.getElementById('prod-icono');
        if (icono) icono.value = iconos[tipoComponenteInput.value] || 'settings_input_component';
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
          otro: 'settings_input_component'
        };
        const icono = document.getElementById('prod-icono');
        if (icono && categoriaProductoInput && categoriaProductoInput.value === 'Componentes') {
          icono.value = iconos[tipoComponenteInput.value] || 'settings_input_component';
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
      document.getElementById('prod-categoria').value = prod.categoria;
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
    }

    function limpiarFormProducto() {
      productoEditandoSku = null;
      const formProd = document.getElementById('form-producto-pc');
      if (formProd) formProd.reset();
      const tituloForm = document.getElementById('titulo-form-producto');
      if (tituloForm) tituloForm.textContent = 'Crear Nuevo Producto';
      const inputSku = document.getElementById('prod-sku');
      if (inputSku) inputSku.value = generarSiguienteSku();
      variantesFormulario = [];
      renderizarVariantesFormulario();
      actualizarFormularioComponentes();
    }

    function renderizarCatalogo(filtro) {
      const tbody = document.getElementById('tabla-productos-catalogo');
      if (!tbody) return;
      const q = (filtro || '').toLowerCase();
      const lista = productos.filter(function (p) {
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
          '<tr><td colspan="6" style="text-align:center;padding:1.75rem;color:var(--text-secondary);">No se encontraron productos que coincidan con la búsqueda.</td></tr>';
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

    const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
    if (btnNuevoProducto) {
      btnNuevoProducto.addEventListener('click', function () {
        limpiarFormProducto();
        const inputNombre = document.getElementById('prod-nombre');
        if (inputNombre) inputNombre.focus();
      });
    }

    const btnEditarPreviewCat = document.getElementById('btn-editar-preview-cat');
    if (btnEditarPreviewCat) {
      btnEditarPreviewCat.addEventListener('click', function () {
        const prod = productos.find(function (p) {
          return p.id === productoSeleccionadoSku;
        });
        if (prod) cargarProductoEnFormulario(prod);
      });
    }

    const btnDescartarProd = document.getElementById('btn-descartar-producto');
    if (btnDescartarProd) {
      btnDescartarProd.addEventListener('click', limpiarFormProducto);
    }

    const formProducto = document.getElementById('form-producto-pc');
    if (formProducto) {
      limpiarFormProducto();

      formProducto.addEventListener('submit', function (e) {
        e.preventDefault();
        const sku = document.getElementById('prod-sku').value.trim().toUpperCase();
        const nombre = document.getElementById('prod-nombre').value.trim();
        const categoria = document.getElementById('prod-categoria').value;
        const icono = document.getElementById('prod-icono').value;
        const precio = Number(document.getElementById('prod-precio').value);
        const stockInput = document.getElementById('prod-stock');
        const stockBase = parseInt(stockInput.value, 10);
        const descripcion = document.getElementById('prod-descripcion').value.trim();
        const tipoComponente = document.getElementById('prod-tipo-componente').value;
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

        if (categoria !== 'Componentes' && variantes.length) {
          mostrarNotificacion(
            'Conserva la categoría Componentes o elimina las variantes antes de guardar',
            'warning'
          );
          return;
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
          tipoComponente: categoria === 'Componentes' ? tipoComponente : '',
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

    if (btnNuevoDir) btnNuevoDir.addEventListener('click', limpiarFormDirectorio);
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
        mostrarNotificacion('Parámetros empresariales y de facturación DIAN guardados', 'verified');
      });
    }

    // --- Verificar si ya había sesión activa en sessionStorage ---
    try {
      const sesionPrevia = JSON.parse(sessionStorage.getItem('elpuntotech_sesion') || 'null');
      if (sesionPrevia && sesionPrevia.usuario) {
        entrarAlSistema(sesionPrevia);
      }
    } catch (e) {}
  });
})();