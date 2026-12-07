/* =========================================================
   ELPUNTOTECH - MÓDULO DE FACTURACIÓN POS Y MODAL DE DESCUENTOS
   ========================================================= */

(function () {
  function iniciarModuloFacturacion() {
    const state = window.ElPuntoState;
    const notify = window.mostrarNotificacionPOS;
    if (!state) return;

    function obtenerSubtotalActual() {
      return state.carritoFactura.reduce(function (acc, item) {
        return acc + item.precio * item.cantidad;
      }, 0);
    }

    function renderizarProductosFacturacion(filtro) {
      const contenedor = document.getElementById('lista-productos-pos');
      if (!contenedor) return;
      const q = (filtro || '').toLowerCase();
      const filtrados = state.productos.filter(function (p) {
        return (
          p.nombre.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.categoria.toLowerCase().includes(q)
        );
      });

      if (filtrados.length === 0) {
        contenedor.innerHTML =
          '<p class="estado-vacio-productos" role="status">No se encontraron productos que coincidan con la búsqueda.</p>';
        return;
      }

      contenedor.innerHTML = filtrados
        .map(function (p) {
          return (
            '<div class="fila-producto-pos">' +
            '<div class="icono-item-pos"><i class="material-icons">' +
            p.icono +
            '</i></div>' +
            '<div>' +
            '<strong style="display:block;font-size:0.93rem;">' +
            p.nombre +
            '</strong>' +
            '<span style="font-size:0.78rem;color:var(--text-secondary);">' +
            p.id +
            ' · Stock: ' +
            p.stock +
            ' und.</span>' +
            '</div>' +
            '<span class="precio-pill-pos">' +
            state.formatoCOP(p.precio) +
            '</span>' +
            '<button type="button" class="btn-pos-primario btn-pos-sm" data-add-factura="' +
            p.id +
            '">' +
            '<i class="material-icons" style="font-size:1rem;">add</i>Agregar' +
            '</button>' +
            '</div>'
          );
        })
        .join('');

      contenedor.querySelectorAll('[data-add-factura]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          agregarAFactura(btn.dataset.addFactura);
        });
      });
    }

    function agregarAFactura(sku) {
      const prod = state.productos.find(function (p) {
        return p.id === sku;
      });
      if (!prod) return;
      const existente = state.carritoFactura.find(function (item) {
        return item.id === sku;
      });
      if (existente) {
        if (existente.cantidad < prod.stock) {
          existente.cantidad += 1;
        } else {
          notify('Stock máximo alcanzado para ' + prod.nombre, 'warning');
          return;
        }
      } else {
        if (prod.stock <= 0) {
          notify('Producto sin existencias en inventario', 'warning');
          return;
        }
        state.carritoFactura.push({
          id: prod.id,
          nombre: prod.nombre,
          precio: prod.precio,
          cantidad: 1
        });
      }
      renderizarTicketFactura();
    }

    function renderizarTicketFactura() {
      const listaEl = document.getElementById('items-ticket-factura');
      const subEl = document.getElementById('factura-subtotal');
      const descEl = document.getElementById('factura-descuento');
      const totalEl = document.getElementById('factura-total');
      const numEl = document.getElementById('numero-factura-actual');
      if (!listaEl) return;

      if (numEl) numEl.textContent = 'FAC-2026-' + String(state.consecutivoFactura).padStart(4, '0');

      if (state.carritoFactura.length === 0) {
        listaEl.innerHTML =
          '<div style="text-align:center;padding:2.25rem 1rem;color:var(--text-secondary);font-size:0.86rem;">Agrega productos electrónicos desde el listado izquierdo para iniciar la factura.</div>';
      } else {
        listaEl.innerHTML = state.carritoFactura
          .map(function (item) {
            return (
              '<div class="item-ticket-linea">' +
              '<div style="flex:1;min-width:0;">' +
              '<strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' +
              item.nombre +
              '</strong>' +
              '<span style="font-size:0.76rem;color:var(--text-secondary);">' +
              state.formatoCOP(item.precio) +
              ' c/u</span>' +
              '</div>' +
              '<div class="controles-cant-ticket">' +
              '<button type="button" class="btn-mini-cant" data-cant-delta="-1" data-sku="' +
              item.id +
              '">-</button>' +
              '<span style="min-width:20px;text-align:center;font-weight:700;">' +
              item.cantidad +
              '</span>' +
              '<button type="button" class="btn-mini-cant" data-cant-delta="1" data-sku="' +
              item.id +
              '">+</button>' +
              '<button type="button" class="btn-mini-cant" style="color:#ef4444;" data-quitar-sku="' +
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
          const idx = state.carritoFactura.findIndex(function (i) {
            return i.id === sku;
          });
          if (idx === -1) return;
          state.carritoFactura[idx].cantidad += delta;
          if (state.carritoFactura[idx].cantidad <= 0) {
            state.carritoFactura.splice(idx, 1);
          }
          renderizarTicketFactura();
        });
      });

      listaEl.querySelectorAll('[data-quitar-sku]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const sku = btn.dataset.quitarSku;
          state.carritoFactura = state.carritoFactura.filter(function (i) {
            return i.id !== sku;
          });
          renderizarTicketFactura();
        });
      });

      const subtotal = obtenerSubtotalActual();
      const resDesc = state.calcularDescuentoFactura(subtotal, state.descuentoTipo, state.descuentoValor);

      if (subEl) subEl.textContent = state.formatoCOP(subtotal);
      if (descEl) descEl.textContent = '- ' + state.formatoCOP(resDesc.monto) + ' (' + resDesc.etiqueta + ')';
      if (totalEl) totalEl.textContent = state.formatoCOP(resDesc.total);

      const filaMotivo = document.getElementById('fila-motivo-descuento');
      const textoMotivo = document.getElementById('factura-descuento-motivo');
      const btnDesc = document.getElementById('btn-aplicar-descuento');

      if (filaMotivo && textoMotivo) {
        if (state.descuentoValor > 0 && state.descuentoMotivo) {
          filaMotivo.classList.remove('oculto');
          textoMotivo.textContent = state.descuentoMotivo;
        } else {
          filaMotivo.classList.add('oculto');
          textoMotivo.textContent = '—';
        }
      }

      if (btnDesc) {
        btnDesc.classList.toggle('btn-descuento-activo', state.descuentoValor > 0);
        const spanBtn = btnDesc.querySelector('span');
        if (spanBtn) {
          spanBtn.textContent = state.descuentoValor > 0 ? 'Descuento (' + resDesc.etiqueta + ')' : 'Descuento';
        }
      }
    }

    const inputBuscarPos = document.getElementById('buscador-productos-pos');
    if (inputBuscarPos) {
      inputBuscarPos.addEventListener('input', function () {
        renderizarProductosFacturacion(inputBuscarPos.value);
      });
    }

    // --- OVERLAY / MODAL DE DESCUENTO ---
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
      const res = state.calcularDescuentoFactura(subtotal, tipoDescuentoDraft, val);

      const prevSub = document.getElementById('preview-desc-subtotal');
      const prevMonto = document.getElementById('preview-desc-monto');
      const prevTotal = document.getElementById('preview-desc-total');

      if (prevSub) prevSub.textContent = state.formatoCOP(subtotal);
      if (prevMonto) prevMonto.textContent = '- ' + state.formatoCOP(res.monto) + ' (' + res.etiqueta + ')';
      if (prevTotal) prevTotal.textContent = state.formatoCOP(res.total);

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
        subNum.textContent = 'Comprobante FAC-2026-' + String(state.consecutivoFactura).padStart(4, '0');
      }

      actualizarTabsTipoDescuento(state.descuentoTipo);
      if (inputValorDesc) {
        inputValorDesc.value = state.descuentoValor > 0 ? String(state.descuentoValor) : '';
      }

      if (selectMotivoDesc && inputDetalleDesc) {
        if (!state.descuentoMotivo) {
          selectMotivoDesc.value = '';
          inputDetalleDesc.value = '';
        } else {
          const partes = state.descuentoMotivo.split(' — ');
          const opcionExiste = Array.from(selectMotivoDesc.options).some(function (opt) {
            return opt.value === partes[0];
          });
          if (opcionExiste) {
            selectMotivoDesc.value = partes[0];
            inputDetalleDesc.value = partes.slice(1).join(' — ');
          } else {
            selectMotivoDesc.value = 'Otro';
            inputDetalleDesc.value = state.descuentoMotivo;
          }
        }
      }

      if (btnQuitarDesc) {
        btnQuitarDesc.style.visibility = state.descuentoValor > 0 ? 'visible' : 'hidden';
      }

      actualizarPreviewDescuento();
      modalDescuento.classList.remove('oculto');
      if (inputValorDesc) inputValorDesc.focus();
    }

    function cerrarModalDescuento() {
      if (modalDescuento) modalDescuento.classList.add('oculto');
    }

    if (btnDescuento) btnDescuento.addEventListener('click', abrirModalDescuento);
    if (btnCerrarModalDesc) btnCerrarModalDesc.addEventListener('click', cerrarModalDescuento);
    if (btnCancelarDesc) btnCancelarDesc.addEventListener('click', cerrarModalDescuento);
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
        state.descuentoTipo = 'porcentaje';
        state.descuentoValor = 0;
        state.descuentoMotivo = '';
        renderizarTicketFactura();
        cerrarModalDescuento();
        notify('Descuento eliminado de la factura', 'remove_circle_outline');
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
          mostrarErrorModal('El descuento fijo no puede superar el subtotal (' + state.formatoCOP(subtotal) + ').');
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

        state.descuentoTipo = tipoDescuentoDraft;
        state.descuentoValor = valor;
        state.descuentoMotivo =
          motivoBase === 'Otro'
            ? detalle
            : detalle
            ? motivoBase + ' — ' + detalle
            : motivoBase;

        renderizarTicketFactura();
        cerrarModalDescuento();

        const resumen = state.calcularDescuentoFactura(subtotal, state.descuentoTipo, state.descuentoValor);
        notify('Descuento aplicado (' + resumen.etiqueta + ') · ' + state.descuentoMotivo, 'percent');
      });
    }

    const btnImprimir = document.getElementById('btn-imprimir-ticket');
    if (btnImprimir) {
      btnImprimir.addEventListener('click', function () {
        if (state.carritoFactura.length === 0) {
          notify('Agrega al menos un producto para previsualizar impresión', 'info');
          return;
        }
        notify('Enviando tirilla a impresora de mostrador POS-80...', 'print');
      });
    }

    const btnPagarFactura = document.getElementById('btn-pagar-factura');
    if (btnPagarFactura) {
      btnPagarFactura.addEventListener('click', function () {
        if (state.carritoFactura.length === 0) {
          notify('La factura está vacía. Agrega productos primero.', 'warning');
          return;
        }
        const subtotal = obtenerSubtotalActual();
        const total = state.calcularDescuentoFactura(subtotal, state.descuentoTipo, state.descuentoValor).total;

        state.carritoFactura.forEach(function (item) {
          const p = state.productos.find(function (prod) {
            return prod.id === item.id;
          });
          if (p) p.stock = Math.max(0, p.stock - item.cantidad);
        });

        state.ventasHoyTotal += total;
        state.facturasHoyCount += 1;
        state.consecutivoFactura += 1;
        state.carritoFactura = [];
        state.descuentoTipo = 'porcentaje';
        state.descuentoValor = 0;
        state.descuentoMotivo = '';

        const mVentas = document.getElementById('metrica-ventas-hoy');
        const mFacturas = document.getElementById('metrica-facturas-hoy');
        if (mVentas) mVentas.textContent = state.formatoCOP(state.ventasHoyTotal);
        if (mFacturas) mFacturas.textContent = String(state.facturasHoyCount);

        const inputBuscarCat = document.getElementById('buscador-catalogo-pc');
        renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
        if (window.ElPuntoInventario) {
          window.ElPuntoInventario.renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
        }
        renderizarTicketFactura();
        notify('¡Factura emitida con éxito por ' + state.formatoCOP(total) + '!', 'receipt_long');
      });
    }

    window.ElPuntoFacturacion = {
      renderizarProductosFacturacion: renderizarProductosFacturacion,
      renderizarTicketFactura: renderizarTicketFactura
    };
  }

  window.iniciarModuloFacturacion = iniciarModuloFacturacion;
})();
