# ElPuntoTech

**Sistema POS y de gestión comercial para negocios de productos electrónicos.**

ElPuntoTech es un prototipo académico de escritorio creado para el curso Proyecto Integrador de la Universidad del Valle, sede Tuluá. Su propósito es mostrar cómo una aplicación puede reunir en un mismo flujo el catálogo de productos, el inventario, las ventas y la gestión de clientes y proveedores.

> **Estado del proyecto:** MVP demostrativo de interfaz. No es un sistema conectado a una base de datos ni está listo para procesar ventas reales.

## Contexto del proyecto

Los comercios de electrónica manejan productos con referencias, categorías, precios y existencias distintas. Además, algunos componentes —como las resistencias— necesitan especificar características o variantes al venderse. ElPuntoTech explora una interfaz para organizar esas operaciones y hacer más claro el trabajo de caja, administración y gerencia.

### Propósito

Desarrollar una plataforma POS clara y accesible que facilite la gestión de inventario, ventas y registros comerciales de empresas de productos electrónicos, y que permita consultar la información relevante para su operación.

### Alcance de esta versión

La aplicación permite recorrer los principales flujos de un POS mediante datos de ejemplo. Los cambios hechos en productos, contactos y facturas son temporales y no se envían a un servidor. Las opciones de roles, configuración, impresión y facturación son demostraciones de interfaz, no integraciones productivas.

## Funcionalidades

- **Acceso de demostración:** ingreso rápido con perfiles de empleado de caja, administrador y gerente.
- **Facturación de mostrador:** búsqueda de productos por nombre, SKU o categoría; selección de variantes cuando están disponibles; carrito, cantidades, descuentos porcentuales o fijos, motivo del descuento y resumen de totales. Los descuentos mayores al 20% requieren permiso del rol Gerente (la vista previa del modal lo advierte y el envío lo bloquea para otros roles).
- **Inventario y catálogo:** consulta, búsqueda, creación, edición y eliminación de productos, con SKU, categoría, precio, existencias, icono y descripción. Además de las categorías base (plantillas), el rol Gerente puede **crear una categoría nueva** desde el selector de categoría sin eliminar las existentes; la categoría creada queda en la lista (persistida en `localStorage`). El panel derecho se puede ocultar en tres vistas —formulario de Inventario, ficha de Clientes/Proveedores y ticket de Facturación— con botón en la propia vista y solapa circular para reabrirlo (el estado persiste por vista, igual que el menú lateral colapsable; al agregar un producto el ticket reaparece solo).
- **Componentes electrónicos:** el catálogo contempla productos con variantes. Por ejemplo, las resistencias pueden distinguirse por valor y tolerancia; el precio y el stock se gestionan según los datos de demostración. Cuando no existe la variante o componente buscado, el rol **Gerente** puede crearlo desde cero (tipo de componente —resistencia, capacitor, diodo, transistor, microcontrolador u otro—, referencia y stock por variante). El botón **«Crear desde cero»** (en la barra de Inventario y en el formulario *Crear Nuevo Producto*, donde solo se ve el ícono actual) abre una ventana con la **biblioteca completa de íconos relevantes** (con buscador) y la opción de usar una categoría existente o crear una nueva; las categorías creadas se pueden eliminar desde esa misma ventana (si no las usa ningún producto). Los demás roles ven esos controles bloqueados.
- **Analíticas y facturas:** pestaña dedicada con KPIs del período, gráfica de ventas (por día u hora), distribución por método de pago, ranking de productos más vendidos (unidades e ingresos) y filtros por período, producto y búsqueda de factura. Incluye la gestión de facturas recientes: ver el comprobante, anular (devuelve el stock y excluye la venta de las métricas) y eliminar facturas anuladas. El inicio conserva una preview rápida (ventas del turno, facturas emitidas y producto más vendido). Las facturas pagadas se registran en `localStorage` y las métricas se recalculan al pagar, anular o refrescar.
- **Roles, colaboradores y turnos:** los roles son editables (nombre y permisos). La ficha de colaborador registra nombre, puesto/cargo, documento, usuario, fecha de inicio obligatoria, foto opcional (recorte circular con zoom) y descripción opcional. El control de caja registra el tipo de turno (día/noche, preseleccionado según la hora) y quién lo toma; durante el turno muestra cuánto había en caja (base inicial), cuánto entró (ventas del turno) y cuánto debería quedar, y al cierre compara lo contado (“quedó”) contra lo esperado.
- **Clientes y proveedores:** consulta, filtrado, creación, edición y eliminación de registros.
- **Panel y opciones:** navegación por las vistas del POS, indicadores de demostración y paneles de configuración visuales.
- **Páginas informativas:** contexto del proyecto, misión y visión, objetivos, identidad de marca, avances y documentación, accesibilidad y contacto.
- **Tema y accesibilidad:** modos claro/oscuro y un botón flotante de accesibilidad y ayuda con opciones de presentación y orientación para el teclado.
- **Filtros por categoría:** Inventario, Facturación, Directorio (por tipo) y Analíticas permiten filtrar por categoría además de la búsqueda de texto.
- **Responsive y PWA instalable:** en teléfono/tablet el menú lateral se convierte en barra superior deslizable y las vistas se apilan en una columna (la sección de escritorio sigue intacta). La app es una PWA (`manifest.webmanifest` + `sw.js`): en Chrome puede **instalarse** desde el botón *Instalar app* del menú lateral (o menú ⋮ → Instalar aplicación) y funciona sin conexión gracias al service worker, que cachea el app shell. Para publicar una actualización basta subir los archivos nuevos (y subir la versión del caché en `sw.js` si cambia el shell).

## Probar la aplicación

### Requisitos

- Un navegador de escritorio actualizado.
- Conexión a Internet para cargar las fuentes Inter/JetBrains Mono y los iconos Material Icons. Sin conexión, algunos recursos visuales externos pueden no mostrarse.
- No se necesita instalar paquetes ni compilar el proyecto.

### Abrir

Clona el repositorio:

```bash
git clone https://github.com/BrayanUrquijo/Taller-Proyecto-Integrador.git
cd Taller-Proyecto-Integrador
```

Abre `index.html` en un navegador de escritorio. También puedes abrir la carpeta en VS Code y usar una extensión de servidor local. En la pantalla inicial, elige un perfil de demostración o ingresa con una de estas cuentas:

| Perfil | Usuario | Clave |
|---|---|---|
| Empleado de Caja | `caja.mostrador01` | `1234` |
| Administrador | `admin.elpuntotech` | `1234` |
| Gerente General | `gerencia.general` | `1234` |

Las credenciales están visibles en la propia aplicación y **no deben utilizarse como autenticación real**.

### Recorrido sugerido

1. Entra con **Empleado de Caja** y abre **Facturación**.
2. Busca un producto, agrégalo al comprobante y prueba la cantidad y los descuentos.
3. Abre **Inventario y Catálogo** para revisar o modificar un producto de ejemplo.
4. Explora **Clientes y Proveedores** para gestionar registros del directorio.
5. Entra con **Gerente General**, crea un componente desde cero en Inventario (con ícono del selector visual), véndelo en Facturación y revisa su impacto en **Analíticas**; allí también puedes anular esa factura.
6. Usa **Información** en el menú lateral para visitar las páginas del proyecto y consultar los PDF de avances.

## Páginas del proyecto

| Página | Contenido |
|---|---|
| `index.html` | Inicio, acceso demo y vistas del POS. |
| `Nosotros.html` | Contexto, misión, visión y pilares del proyecto. |
| `Objetivos.html` | Objetivo general y objetivos específicos. |
| `Avances.html` | Visores y enlaces a los documentos de diseño y arquitectura. |
| `Identidad-de-Marca.html` | Identidad visual, tipografía y paleta de marca. |
| `Accesibilidad.html` | Descripción de las opciones y el alcance de accesibilidad de esta versión. |
| `Contacto.html` | Formulario demostrativo e información del equipo. |

Los documentos de referencia se encuentran en `docs/`: `Wireframe.pdf` y `Arquitectura-de-la-informacion.pdf`.

## Estructura del repositorio

```text
.
├── index.html                 # Aplicación POS y acceso demo
├── Nosotros.html              # Misión, visión y contexto
├── Objetivos.html             # Objetivos del proyecto
├── Avances.html               # Documentos PDF del proyecto
├── Identidad-de-Marca.html    # Identidad visual
├── Accesibilidad.html         # Información de accesibilidad
├── Contacto.html              # Formulario de contacto demo
├── css/
│   └── styles.css             # Estilos compartidos
├── js/
│   ├── app.js                 # Lógica cargada por las páginas HTML
│   ├── theme.js               # Aplica tema y estado del menú al iniciar
│   ├── state.js               # Estado y datos iniciales de la versión modular
│   ├── ui.js                  # Interfaz y páginas informativas modulares
│   ├── facturacion.js         # Módulo de facturación modular
│   ├── inventario.js          # Módulo de inventario modular
│   └── directorio.js          # Módulo de directorio y opciones modular
├── img/
│   └── logo-elpuntotech.svg   # Isotipo de la marca
├── docs/                      # Wireframe y arquitectura de información
├── DESIGN.md                 # Referencia de diseño
└── COLORES.md                # Referencia de colores
```

### Nota sobre los archivos JavaScript

Las páginas HTML cargan `js/theme.js` y `js/app.js`. `app.js` contiene actualmente la lógica activa de la aplicación. Los archivos `state.js`, `ui.js`, `facturacion.js`, `inventario.js` y `directorio.js` también están en el repositorio como módulos separados, pero no se incluyen en las páginas actuales. Antes de cambiar la organización del JavaScript, verifica los `<script>` de cada HTML y evita cargar al mismo tiempo lógica duplicada.

## Tecnología y datos

- HTML semántico, CSS y JavaScript nativo.
- No hay `package.json`, proceso de build ni framework de frontend configurado.
- Google Fonts y Material Icons se cargan desde servicios externos.
- El estado de productos, contactos y carrito se mantiene en memoria durante la sesión de la página; al recargar, vuelve a los datos iniciales.
- El registro de facturas pagadas/anuladas, los roles y colaboradores, los turnos de caja, la identidad de empresa y las impresoras configuradas se guardan en `localStorage` de este navegador (en una primera visita se siembran facturas demo recientes para que Analíticas tenga datos). El tema, el estado del menú lateral y las preferencias de accesibilidad también usan `localStorage`; la sesión demo se mantiene en `sessionStorage`.
- No hay backend, API, base de datos, autenticación/autorización real, integración con pasarela de pago, envío a la DIAN ni impresión física.
- Los perfiles y permisos que muestra la pantalla de acceso son ilustrativos; no protegen los módulos con controles de seguridad.
- La interfaz está planteada para escritorio; no se ofrece una experiencia móvil específica.

## Accesibilidad

El widget flotante **Accesibilidad y ayuda** permite ajustar el tamaño del texto, activar alto contraste, subrayar enlaces y reducir movimiento. También incluye ayuda básica de teclado. La interfaz incorpora etiquetas accesibles, foco visible, enlace para saltar al contenido y anuncios de algunos cambios dinámicos.

Estas mejoras no equivalen a una certificación de conformidad WCAG. La versión actual no incluye funciones de audio específicas y todavía requiere validación completa con tecnologías de asistencia y pruebas de contraste.

## Guía para contribuir

1. Revisa `DESIGN.md` y `COLORES.md` antes de modificar la presentación.
2. Conserva el español, los nombres de archivos existentes y las rutas relativas.
3. Reutiliza `css/styles.css` para estilos compartidos y mantén el tema claro/oscuro.
4. Usa HTML semántico, etiquetas asociadas a los campos, nombres accesibles para controles y estados de foco visibles.
5. Evita presentar como funcional una integración que solo muestra una confirmación visual.
6. Prueba los cambios en el navegador, en los temas claro y oscuro, y revisa que los enlaces y recursos locales funcionen.

### Verificaciones disponibles

No hay una suite automatizada de pruebas configurada. Para cambios de JavaScript, puedes ejecutar:

```powershell
node --check js\app.js
git diff --check
```

## Equipo

Proyecto Integrador — Universidad del Valle, sede Tuluá.
