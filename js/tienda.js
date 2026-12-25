/* =========================================================
   Bajamar · La tienda: carrito y pantallas
   Se carga así, en este orden y con defer:
     <script src="js/productos.js" defer></script>
     <script src="js/tienda.js" defer></script>
     <script src="js/componentes.js" defer></script>
   Este archivo arma lo que cambia según los datos (tarjetas, página de
   producto, carrito, resumen, confirmación). Después, js/componentes.js
   le da a cada pieza su comportamiento del kit (galería, filtros, panel…).
   ========================================================= */

const formatoPrecio = new Intl.NumberFormat('es-MX');
const ENVIO_A_DOMICILIO = 100;

/* Evita que un texto escrito por la persona se lea como HTML. */
const limpio = (texto) => String(texto)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/* "$549" o "$549 MXN", con "$", número y MXN en elementos separados. */
const monto = (numero, conMXN = false) =>
  `<span class="monto"><span>$</span><span>${formatoPrecio.format(numero)}</span>${conMXN ? '<span> MXN</span>' : ''}</span>`;

const buscarProducto = (id) => PRODUCTOS.find((producto) => producto.id === id);

/* Lo que va después de "?" en la dirección: producto.html?id=trunk-liso */
const parametro = (nombre) => new URLSearchParams(window.location.search).get(nombre);

/* "Talla M", "Talla 25", "Talla única", "Medida única". */
const textoTalla = (producto, talla) => (producto.unica ? producto.unica : `Talla ${talla}`);

/* Foto pequeña del carrito: la del producto; Trunk liso en Carbón o
   Concreto usa su foto "Solo" de la galería, del color elegido. */
const fotoDe = (producto, color) => {
  if (producto.galeria && color !== 'azul-alberca') {
    return `img/galeria/${producto.id}-${COLORES[color].foto}-01-solo.webp`;
  }
  return `img/productos/${producto.id}.webp`;
};

/* Menú: marca el corte activo con aria-current="page" (el chip naranja). */
const marcarCorteActivo = (corte) => {
  document.querySelectorAll('.encabezado-menu a[data-corte]').forEach((enlace) => {
    if (enlace.dataset.corte === corte) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  });
};


/* =========================================================
   Carrito (guardado en localStorage)
   Cada línea: { id, talla, color, cantidad }.
   El carrito se conserva al cerrar y volver a abrir la tienda.
   ========================================================= */

const CLAVE_CARRITO = 'bajamar-carrito';

const leerCarrito = () => {
  try {
    const lineas = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    // Solo líneas de productos que existen, con cantidad de 1 o más.
    return lineas.filter((linea) => buscarProducto(linea.id) && linea.cantidad >= 1);
  } catch {
    return [];
  }
};

const guardarCarrito = (lineas) => {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(lineas));
  pintarCarrito();
  document.dispatchEvent(new CustomEvent('carrito:cambio'));
};

const contarPiezas = (lineas) => lineas.reduce((suma, linea) => suma + linea.cantidad, 0);
const sumarCarrito = (lineas) => lineas.reduce((suma, linea) => suma + buscarProducto(linea.id).precio * linea.cantidad, 0);

/* Agrega una pieza. Si ya hay una igual (mismo producto, talla y color),
   solo sube su cantidad. */
const agregarAlCarrito = (id, talla, color) => {
  const lineas = leerCarrito();
  const igual = lineas.find((linea) => linea.id === id && linea.talla === talla && linea.color === color);
  if (igual) igual.cantidad += 1;
  else lineas.push({ id, talla, color, cantidad: 1 });
  guardarCarrito(lineas);
};

/* Contador del encabezado: "Carrito [2]". */
const pintarContador = (piezas) => {
  document.querySelectorAll('.encabezado-carrito').forEach((boton) => {
    boton.querySelector('.t-menu-contador').textContent = `[${piezas}]`;
    boton.querySelector('.solo-lector').textContent = `, ${piezas} ${piezas === 1 ? 'producto' : 'productos'}`;
  });
};

/* Una Línea del carrito (molécula del kit). */
const lineaDelCarrito = (linea, numero) => {
  const producto = buscarProducto(linea.id);
  return `
    <article class="linea-carrito">
      <img class="linea-carrito-foto" src="${fotoDe(producto, linea.color)}" alt="">
      <div class="linea-carrito-datos">
        <div class="linea-carrito-cabeza t-producto-nombre">
          <p>${producto.nombre}</p>
          <p>${monto(producto.precio * linea.cantidad)}</p>
        </div>
        <p class="linea-carrito-detalle t-etiqueta-detalle">${textoTalla(producto, linea.talla)} · ${COLORES[linea.color].corto}</p>
        <div class="cantidad t-enlace-base" role="group" aria-label="Cantidad de ${producto.nombre}">
          <button type="button" aria-label="Restar" data-accion="restar" data-linea="${numero}"${linea.cantidad === 1 ? ' disabled' : ''}>–</button>
          <output>${linea.cantidad}</output>
          <button type="button" aria-label="Sumar" data-accion="sumar" data-linea="${numero}">+</button>
        </div>
        <button type="button" class="enlace-texto t-enlace-pequeno" data-accion="eliminar" data-linea="${numero}">Eliminar<span class="solo-lector"> ${producto.nombre}</span></button>
      </div>
    </article>`;
};

/* Panel del carrito: título, líneas y totales. El panel (abrir, cerrar,
   foco) lo maneja js/componentes.js; aquí solo se llena. */
const panelCarrito = document.getElementById('panel-carrito');
const partePanel = (nombre) => panelCarrito.querySelector(`[data-carrito="${nombre}"]`);

const pintarCarrito = () => {
  const lineas = leerCarrito();
  const piezas = contarPiezas(lineas);
  const subtotal = sumarCarrito(lineas);
  pintarContador(piezas);
  if (!panelCarrito) return;

  document.getElementById('panel-carrito-titulo').textContent = `Tu carrito (${piezas})`;
  partePanel('lineas').innerHTML = lineas.map(lineaDelCarrito).join('');
  // En el carrito, total = subtotal: el envío se elige en el checkout.
  partePanel('subtotal').innerHTML = monto(subtotal);
  partePanel('total').innerHTML = monto(subtotal, true);

  const vacio = lineas.length === 0;
  partePanel('vacio').hidden = !vacio;
  partePanel('totales').hidden = vacio;
  partePanel('ir-a-pagar').hidden = vacio;
};

/* Sumar, Restar y Eliminar. Después de pintar de nuevo, el foco vuelve
   al mismo botón (o a uno cercano) para no perderse con el teclado. */
if (panelCarrito) {
  partePanel('lineas').addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton) return;
    const lineas = leerCarrito();
    const numero = Number(boton.dataset.linea);
    const accion = boton.dataset.accion;

    if (accion === 'sumar') lineas[numero].cantidad += 1;
    if (accion === 'restar' && lineas[numero].cantidad > 1) lineas[numero].cantidad -= 1;
    if (accion === 'eliminar') lineas.splice(numero, 1);
    guardarCarrito(lineas);

    let siguiente;
    if (accion === 'eliminar') {
      // El Eliminar de la línea que quedó en su lugar, o Cerrar si ya no hay líneas.
      const restantes = partePanel('lineas').querySelectorAll('[data-accion="eliminar"]');
      siguiente = restantes[Math.min(numero, restantes.length - 1)] || panelCarrito.querySelector('.panel-carrito-cerrar');
    } else {
      siguiente = partePanel('lineas').querySelector(`[data-accion="${accion}"][data-linea="${numero}"]`);
      // Restar se deshabilita en 1: el foco pasa a Sumar.
      if (siguiente.disabled) siguiente = partePanel('lineas').querySelector(`[data-accion="sumar"][data-linea="${numero}"]`);
    }
    siguiente.focus();
  });
}

pintarCarrito();


/* =========================================================
   Pantalla 01 · Listado (index.html)
   Filtra por corte (tarjetas de corte o menú: index.html?corte=trunk),
   por talla y por color, y ordena por precio.
   ========================================================= */

const listado = document.querySelector('[data-listado="productos"]');
if (listado) {
  const conteo = document.querySelector('[data-listado="conteo"]');
  const vacio = document.querySelector('[data-listado="vacio"]');
  const botonOrden = document.querySelector('[data-listado="orden"]');
  const estadoOrden = document.querySelector('[data-listado="orden-estado"]');
  const titulo = document.querySelector('[data-listado="titulo"]');
  const migaActual = document.querySelector('[data-listado="miga"]');
  const tarjetasCorte = document.querySelectorAll('.tarjeta-corte[data-corte]');
  const casillas = document.querySelectorAll('.filtro input[type="checkbox"]');

  let corte = CORTES[parametro('corte')] ? parametro('corte') : null;
  // Orden: sin orden (como Figma) → de menor a mayor → de mayor a menor.
  let orden = 'ninguno';

  const marcadas = (lista) => [...document.querySelectorAll(`#${lista} input:checked`)].map((casilla) => casilla.value);

  /* Tarjeta de producto (molécula del kit). Agotado: sin enlace. */
  const tarjeta = (producto) => {
    const colores = producto.colores.map((color) =>
      `<li class="color--${color}"><span class="solo-lector">${COLORES[color].nombre}</span></li>`).join('');
    const tallas = producto.unica
      ? `<li>${producto.unica}</li>`
      : producto.tallas.map(({ talla, agotada }) =>
        (agotada ? `<li><s>${talla}</s><span class="solo-lector"> agotada</span></li>` : `<li>${talla}</li>`)).join('');
    const nombre = producto.agotado
      ? producto.nombre
      : `<a href="producto.html?id=${producto.id}">${producto.nombre}</a>`;
    const precio = producto.agotado ? `${monto(producto.precio)} · Agotado` : monto(producto.precio);
    return `
      <article class="tarjeta-producto${producto.agotado ? ' tarjeta-producto--agotado' : ''}">
        <div class="tarjeta-producto-foto"><img src="img/productos/${producto.id}.webp" alt=""></div>
        <div class="tarjeta-producto-datos">
          <h2 class="tarjeta-producto-nombre t-producto-nombre">${nombre}</h2>
          <p class="t-cuerpo-base">${precio}</p>
          <ul class="tarjeta-producto-colores" aria-label="Colores">${colores}</ul>
          <ul class="tarjeta-producto-tallas t-talla-tarjeta" aria-label="Tallas">${tallas}</ul>
        </div>
      </article>`;
  };

  const pintarListado = () => {
    const tallas = marcadas('filtro-talla');
    const colores = marcadas('filtro-color');

    let productos = PRODUCTOS.filter((producto) => {
      if (corte && producto.corte !== corte) return false;
      // Talla: el producto debe tener disponible (no agotada) alguna talla marcada.
      if (tallas.length && !producto.tallas.some((t) => !t.agotada && tallas.includes(t.talla))) return false;
      if (colores.length && !producto.colores.some((color) => colores.includes(color))) return false;
      return true;
    });
    if (orden === 'menor') productos = [...productos].sort((a, b) => a.precio - b.precio);
    if (orden === 'mayor') productos = [...productos].sort((a, b) => b.precio - a.precio);

    listado.innerHTML = productos.map(tarjeta).join('');
    listado.hidden = productos.length === 0;
    vacio.hidden = productos.length > 0;
    conteo.textContent = `${productos.length} ${productos.length === 1 ? 'producto' : 'productos'} · Precios en MXN`;

    // Corte elegido: su tarjeta (Elegida), el chip del menú y el título.
    tarjetasCorte.forEach((tarjetaCorte) => tarjetaCorte.setAttribute('aria-pressed', String(tarjetaCorte.dataset.corte === corte)));
    marcarCorteActivo(corte);
    const nombre = corte === 'accesorios' ? CORTES.accesorios.nombre : 'Trajes de baño';
    titulo.textContent = nombre;
    migaActual.textContent = nombre;
    document.title = `${nombre} · bajamar`;
  };

  const elegirCorte = (nuevo) => {
    corte = nuevo;
    // La dirección cambia sin recargar: así se puede compartir el enlace.
    history.replaceState(null, '', corte ? `?corte=${corte}` : window.location.pathname);
    pintarListado();
  };

  tarjetasCorte.forEach((tarjetaCorte) => {
    tarjetaCorte.addEventListener('click', () => {
      elegirCorte(corte === tarjetaCorte.dataset.corte ? null : tarjetaCorte.dataset.corte);
    });
  });

  // Un enlace del menú a un corte, estando ya en el listado: filtra sin recargar.
  document.querySelectorAll('.encabezado-menu a[data-corte]').forEach((enlace) => {
    enlace.addEventListener('click', (evento) => {
      evento.preventDefault();
      elegirCorte(enlace.dataset.corte);
    });
  });

  casillas.forEach((casilla) => casilla.addEventListener('change', pintarListado));

  // Ya estás en el listado: "Seguir comprando" solo cierra el panel.
  if (panelCarrito) {
    panelCarrito.querySelector('.panel-carrito-seguir').addEventListener('click', (evento) => {
      evento.preventDefault();
      document.dispatchEvent(new CustomEvent('panel-carrito:cerrar'));
    });
  }

  botonOrden.addEventListener('click', () => {
    orden = { ninguno: 'menor', menor: 'mayor', mayor: 'ninguno' }[orden];
    // Ordenado: el Control pequeño va en su estado Activo (aria-pressed).
    botonOrden.setAttribute('aria-pressed', String(orden !== 'ninguno'));
    estadoOrden.textContent = { ninguno: '', menor: ', de menor a mayor', mayor: ', de mayor a menor' }[orden];
    pintarListado();
  });

  document.querySelector('[data-listado="limpiar"]').addEventListener('click', () => {
    casillas.forEach((casilla) => { casilla.checked = false; });
    elegirCorte(null);
    conteo.focus();
  });

  pintarListado();
}


/* =========================================================
   Pantalla 02 · Página de producto (producto.html?id=…)
   Una sola plantilla para los 11 productos disponibles. Sin id abre
   Trunk liso, como Figma. Un producto agotado no tiene página.
   ========================================================= */

const paginaProducto = document.querySelector('[data-producto="pagina"]');
if (paginaProducto) {
  const producto = buscarProducto(parametro('id') || 'trunk-liso');
  if (!producto || producto.agotado) {
    window.location.replace('index.html');
  } else {
    const parte = (nombre) => paginaProducto.querySelector(`[data-producto="${nombre}"]`);
    const corte = CORTES[producto.corte];
    const colorInicial = producto.colores[0];

    document.title = `${producto.nombre} · bajamar`;
    marcarCorteActivo(producto.corte);
    // Los accesorios no son trajes de baño: "Inicio / Accesorios".
    parte('miga-trajes').hidden = producto.corte === 'accesorios';
    parte('miga-corte').textContent = corte.nombre;
    parte('miga-corte').href = `index.html?corte=${producto.corte}`;
    parte('nombre').textContent = producto.nombre;
    parte('precio').innerHTML = monto(producto.precio, true);

    /* Galería: Trunk liso tiene 4 vistas por color y abre en la 02
       (Puesto), como Figma. Los demás tienen una sola foto. */
    const galeria = document.getElementById('galeria');
    const vista = (numero, nombre, foto, elegida) => `
      <button type="button" class="vista" aria-pressed="${elegida}"><span class="vista-pie"><span class="vista-numero t-etiqueta-numero">${numero}</span><span class="vista-nombre t-etiqueta-pequena">${nombre}</span></span><span class="vista-foto">${foto}</span></button>`;
    if (producto.galeria) {
      const vistas = [['01', 'Solo', '01-solo'], ['02', 'Puesto', '02-puesto'], ['03', 'Tela de cerca', '03-tela'], ['04', 'Espalda', '04-espalda']];
      galeria.dataset.producto = producto.id;
      galeria.style.setProperty('--elegida', 1);
      galeria.querySelector('.galeria-fotos').innerHTML = vistas.map(([numero, nombre, foto], i) =>
        vista(numero, nombre, `<img src="img/galeria/${producto.id}-${COLORES[colorInicial].foto}-${foto}.webp" alt="" data-foto="${foto}">`, i === 1)).join('');
    } else {
      galeria.style.setProperty('--elegida', 0);
      galeria.querySelector('.galeria-fotos').innerHTML =
        vista('01', 'Solo', `<img src="img/productos/${producto.id}.webp" alt="">`, true);
    }

    /* Selector de color: las muestras del producto. Con galería, el
       selector cambia las fotos (data-galeria, en js/componentes.js). */
    const selectorColor = parte('selector-color');
    if (producto.galeria) selectorColor.dataset.galeria = galeria.id;
    selectorColor.querySelector('.selector-color-nombre').textContent = COLORES[colorInicial].nombre;
    selectorColor.querySelector('.selector-color-muestras').innerHTML = producto.colores.map((color) => `
      <label class="muestra-de-color muestra-de-color--${color}"><input type="radio" name="color" value="${color}" data-foto="${COLORES[color].foto}" autocomplete="off" aria-label="${COLORES[color].nombre}"${color === colorInicial ? ' checked' : ''}></label>`).join('');

    /* Selector de talla: sin talla elegida al entrar. */
    const selectorTalla = parte('selector-talla');
    const tallas = producto.unica ? [{ talla: producto.unica }] : producto.tallas;
    selectorTalla.querySelector('.selector-talla-tallas').innerHTML = tallas.map(({ talla, agotada }) => `
      <label class="talla t-talla-selector"><input type="radio" name="talla" value="${talla}" autocomplete="off"${agotada ? ' disabled' : ''}>${talla}${agotada ? '<span class="solo-lector"> agotada</span>' : ''}</label>`).join('');
    // Guía de tallas: solo en trajes de baño (los accesorios no tienen tabla).
    parte('guia').hidden = producto.corte === 'accesorios';

    /* Tela (o Material, en Sandalias y Lentes de sol), Descripción y
       Cuidados. Solo Trunk liso tiene foto de la tela. */
    parte('tela-titulo').textContent = producto.tituloTela || 'Tela';
    parte('tela-texto').textContent = producto.tela;
    parte('descripcion').textContent = producto.descripcion;
    parte('cuidados').textContent = producto.cuidados;
    parte('tela-foto').hidden = !producto.galeria;
    parte('ver-tela').hidden = !producto.galeria;

    /* Medidas por talla: trajes de baño, una fila por cada talla del
       producto (también las agotadas). */
    const largos = LARGOS[producto.corte];
    const medidas = largos
      ? producto.tallas.map(({ talla }) => ({ talla, cintura: CINTURAS[talla], largo: largos[talla] }))
      : [];
    parte('medidas').hidden = producto.corte === 'accesorios';
    parte('medidas-filas').innerHTML = medidas.map(({ talla, cintura, largo }) => `
      <tr><th scope="row" class="t-enlace-base">${talla}</th><td>${cintura}</td><td>${largo}</td></tr>`).join('');

    /* Foto de la tela y "Ver foto de cerca" siguen al color elegido. */
    let colorElegido = colorInicial;
    const fotoTela = parte('tela-foto').querySelector('img');
    const pintarTela = () => {
      if (producto.galeria) fotoTela.src = `img/galeria/${producto.id}-${COLORES[colorElegido].foto}-03-tela.webp`;
    };
    pintarTela();
    selectorColor.addEventListener('change', (evento) => {
      colorElegido = evento.target.value;
      pintarTela();
    });

    // "Ver foto de cerca": elige la vista 03 de la galería y sube a verla.
    parte('ver-tela').addEventListener('click', () => {
      const vistaTela = galeria.querySelectorAll('.vista')[2];
      vistaTela.click();
      vistaTela.focus({ preventScroll: true });
      galeria.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });

    /* Agregar al carrito: sin talla, el selector se marca en rojo y la
       vista sube a él. Con talla, se agrega y se abre el panel. */
    const errorTalla = selectorTalla.querySelector('.mensaje-error');
    selectorTalla.addEventListener('change', () => {
      selectorTalla.removeAttribute('aria-invalid');
      selectorTalla.removeAttribute('aria-describedby');
    });
    parte('agregar').addEventListener('click', (evento) => {
      const talla = selectorTalla.querySelector('input:checked');
      if (!talla) {
        selectorTalla.setAttribute('aria-invalid', 'true');
        selectorTalla.setAttribute('aria-describedby', errorTalla.id);
        const primera = selectorTalla.querySelector('input:not(:disabled)');
        primera.focus({ preventScroll: true });
        selectorTalla.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
      agregarAlCarrito(producto.id, talla.value, colorElegido);
      document.dispatchEvent(new CustomEvent('panel-carrito:abrir', { detail: evento.currentTarget }));
    });
  }
}


/* =========================================================
   Pantalla 04 · Checkout (checkout.html)
   El Resumen muestra el carrito. Envío, total y texto del botón los
   calcula js/componentes.js. Con todo lleno, guarda el pedido y abre
   Confirmación. La tarjeta es solo de muestra: no se guarda ni se envía.
   ========================================================= */

const CLAVE_PEDIDO = 'bajamar-pedido';
const CLAVE_NUMERO = 'bajamar-ultimo-pedido';
const checkout = document.querySelector('form.checkout');

if (checkout) {
  if (leerCarrito().length === 0) window.location.replace('index.html');

  const resumen = checkout.querySelector('.resumen');

  const pintarResumen = () => {
    const lineas = leerCarrito();
    resumen.querySelector('[data-resumen="productos"]').innerHTML = lineas.map((linea) => {
      const producto = buscarProducto(linea.id);
      return `
        <div class="resumen-producto">
          <img src="${fotoDe(producto, linea.color)}" alt="">
          <div class="resumen-producto-datos">
            <div class="resumen-producto-cabeza t-producto-nombre"><p>${producto.nombre}</p><p>${monto(producto.precio * linea.cantidad)}</p></div>
            <p class="resumen-detalle t-etiqueta-detalle">${textoTalla(producto, linea.talla)} · ${COLORES[linea.color].corto} · Cantidad: <span>${linea.cantidad}</span></p>
          </div>
        </div>`;
    }).join('');
    const subtotal = sumarCarrito(lineas);
    resumen.dataset.subtotal = subtotal;
    resumen.querySelector('[data-resumen="subtotal"]').innerHTML = monto(subtotal);
    // Avisa al formulario para que el total se calcule de nuevo.
    checkout.dispatchEvent(new Event('change'));
  };
  pintarResumen();
  document.addEventListener('carrito:cambio', pintarResumen);

  // En el checkout, "Ir a pagar" del panel solo cierra el panel:
  // ya estás aquí y no se borra lo que escribiste.
  if (panelCarrito) {
    partePanel('ir-a-pagar').addEventListener('click', (evento) => {
      evento.preventDefault();
      document.dispatchEvent(new CustomEvent('panel-carrito:cerrar'));
    });
  }
  // Si vaciaste el carrito desde el panel, al cerrarlo vuelves al listado.
  document.addEventListener('panel-carrito:cerrado', () => {
    if (leerCarrito().length === 0) window.location.href = 'index.html';
  });

  checkout.addEventListener('checkout:listo', () => {
    const valor = (id) => document.getElementById(id).value.trim();
    const lineas = leerCarrito();
    const aDomicilio = checkout.querySelector('[data-entrega="domicilio"]').checked;
    const conTarjeta = checkout.querySelector('[data-pago="tarjeta"]').checked;
    const subtotal = sumarCarrito(lineas);
    const envio = aDomicilio ? ENVIO_A_DOMICILIO : 0;
    const dia = document.getElementById('checkout-dia');
    const textoDia = dia.options[dia.selectedIndex].text;

    // Número de pedido: el primero es #1048 (como Figma) y cada pedido suma 1.
    const numero = (Number(localStorage.getItem(CLAVE_NUMERO)) || 1047) + 1;
    localStorage.setItem(CLAVE_NUMERO, numero);

    const pedido = {
      numero,
      lineas,
      subtotal,
      envio,
      total: subtotal + envio,
      entrega: aDomicilio ? 'domicilio' : 'punto',
      pago: conTarjeta ? 'tarjeta' : 'recibir',
    };
    if (aDomicilio) {
      pedido.llega = checkout.querySelector('[data-llega]').textContent;
      pedido.direccion = {
        calle: valor('checkout-calle'),
        colonia: valor('checkout-colonia'),
        cp: valor('checkout-cp'),
        alcaldia: valor('checkout-alcaldia'),
      };
    } else {
      pedido.punto = checkout.querySelector('.selector-punto input:checked').value;
      pedido.dia = textoDia.charAt(0).toLowerCase() + textoDia.slice(1);
      pedido.horario = document.getElementById('checkout-horario').value;
    }
    // Los datos de la tarjeta no se guardan en ningún lado.

    localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido));
    localStorage.removeItem(CLAVE_CARRITO); // El pedido ya se hizo: el carrito queda vacío.
    window.location.href = 'confirmacion.html';
  });
}


/* =========================================================
   Pantalla 05 · Confirmación (confirmacion.html)
   Muestra el último pedido. Si no hay ninguno, queda el ejemplo de
   Figma que ya está escrito en el HTML.
   ========================================================= */

const confirmacion = document.querySelector('[data-confirmacion="pagina"]');
if (confirmacion) {
  let pedido = null;
  try { pedido = JSON.parse(localStorage.getItem(CLAVE_PEDIDO)); } catch { pedido = null; }

  if (pedido) {
    const parte = (nombre) => confirmacion.querySelector(`[data-confirmacion="${nombre}"]`);
    parte('numero').textContent = `#${pedido.numero}`;

    // Qué sigue: el paso 2 depende de la entrega y el 3 del pago.
    if (pedido.entrega === 'punto') {
      const punto = PUNTOS[pedido.punto];
      parte('paso-entrega').textContent = `Lo recoges en ${punto.nombre} el ${pedido.dia}, de ${pedido.horario}.`;
    } else {
      // Figma solo tiene el texto para recoger en un punto. Aquí va la
      // frase del Selector de entrega, "Llega el …" (aprobada por Donatien).
      parte('paso-entrega').textContent = `Llega el ${pedido.llega}.`;
    }
    parte('paso-pago').textContent = pedido.pago === 'recibir'
      ? 'Pagas el total al recibirlo.'
      : 'Ya pagaste con tarjeta, no hay que pagar al recibir.';

    // Detalle del pedido.
    if (pedido.entrega === 'punto') {
      const punto = PUNTOS[pedido.punto];
      // "Metro Bellas Artes, Líneas 2 y 8 · Centro Histórico": sin la zona (Centro).
      parte('detalle-entrega').textContent = `${punto.nombre}, ${punto.detalle.split(' · ').slice(1).join(' · ')}`;
    } else {
      const d = pedido.direccion;
      parte('detalle-entrega').textContent = `${d.calle}, ${d.colonia} · ${d.cp} · ${d.alcaldia}`;
    }
    const formaDePago = pedido.pago === 'recibir' ? 'Al recibir' : 'Tarjeta de crédito o débito';
    parte('detalle-pago').innerHTML = `${limpio(formaDePago)} · ${monto(pedido.total, true)}`;
    parte('detalle-total').innerHTML = monto(pedido.total, true);
  }
}
