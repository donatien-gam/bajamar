/* =========================================================
   Bajamar · Comportamiento de los componentes
   Se carga con: <script src="js/componentes.js" defer></script>
   ========================================================= */

/* ---------- Filtro desplegable: abrir y cerrar ----------
   Solo abre y cierra la lista. Filtrar los productos se programa
   con la pantalla Listado. */
document.querySelectorAll('.filtro').forEach((filtro) => {
  // Los ejemplos fijos del kit (inert) no se tocan.
  if (filtro.inert) return;

  const boton = filtro.querySelector('button');
  const lista = filtro.querySelector('.filtro-lista');

  const mostrar = (abierto) => {
    boton.setAttribute('aria-expanded', String(abierto));
    lista.hidden = !abierto;
  };

  boton.addEventListener('click', () => mostrar(lista.hidden));

  // Escape cierra y devuelve el foco al botón.
  filtro.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !lista.hidden) {
      mostrar(false);
      boton.focus();
    }
  });

  // Un clic fuera, o salir con la tecla Tab, también cierra.
  document.addEventListener('click', (evento) => {
    if (!filtro.contains(evento.target)) mostrar(false);
  });
  filtro.addEventListener('focusout', (evento) => {
    if (evento.relatedTarget && !filtro.contains(evento.relatedTarget)) mostrar(false);
  });
});

/* ---------- Checkout: Enter solo confirma sobre el botón ----------
   El navegador envía el formulario con Enter desde cualquier campo o
   casilla. Aquí no: el pedido solo se confirma con su botón. Las casillas
   se marcan con Espacio, como en cualquier página. */
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter' && evento.target.matches('form.checkout input')) evento.preventDefault();
});

/* ---------- Selector de color: el nombre sigue a la muestra elegida ---------- */
document.querySelectorAll('.selector-color').forEach((selector) => {
  const nombre = selector.querySelector('.selector-color-nombre');
  selector.addEventListener('change', (evento) => {
    nombre.textContent = evento.target.getAttribute('aria-label');
  });
});

/* Quien pide menos movimiento en su sistema ve los cambios sin animación. */
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Galería del producto: elegir una vista ----------
   La vista elegida crece, las demás se recorren y la boya se mueve
   debajo de ella (la animación va en css/componentes.css). */
document.querySelectorAll('.galeria').forEach((galeria) => {
  if (galeria.inert) return;
  const vistas = [...galeria.querySelectorAll('.vista')];
  vistas.forEach((vista, numero) => {
    vista.addEventListener('click', () => {
      vistas.forEach((otra) => otra.setAttribute('aria-pressed', String(otra === vista)));
      galeria.style.setProperty('--elegida', numero);
    });
  });
});

/* ---------- Galería apilada: miniaturas y fotos ----------
   Un clic en una miniatura baja a su foto. Al bajar la página, la
   miniatura de la foto que está en pantalla queda Elegida (aria-current). */
document.querySelectorAll('.galeria-apilada').forEach((galeria) => {
  if (galeria.inert) return;
  const miniaturas = [...galeria.querySelectorAll('.miniatura')];
  const fotos = [...galeria.querySelectorAll('.foto-galeria')];
  if (miniaturas.length === 0) return; // Una sola foto.

  const elegir = (numero) => miniaturas.forEach((miniatura, i) => {
    if (i === numero) miniatura.setAttribute('aria-current', 'true');
    else miniatura.removeAttribute('aria-current');
  });

  // Mientras la página baja sola por un clic, la marca no salta de foto en foto.
  let bajando = false;
  let espera;
  const soltar = () => { bajando = false; };

  // La foto en pantalla es la que cruza una línea a 45 % de la ventana.
  const observador = new IntersectionObserver((avisos) => {
    if (bajando) return;
    avisos.forEach((aviso) => {
      if (aviso.isIntersecting) elegir(fotos.indexOf(aviso.target));
    });
  }, { rootMargin: '-45% 0px -55% 0px' });
  fotos.forEach((foto) => observador.observe(foto));

  miniaturas.forEach((miniatura, numero) => {
    miniatura.addEventListener('click', () => {
      bajando = true;
      elegir(numero);
      fotos[numero].scrollIntoView({ block: 'start', behavior: menosMovimiento ? 'auto' : 'smooth' });
      clearTimeout(espera);
      espera = setTimeout(soltar, 1500); // Por si la página ya estaba ahí.
    });
  });
  document.addEventListener('scrollend', () => {
    if (!bajando) return;
    clearTimeout(espera);
    espera = setTimeout(soltar, 100);
  });
});

/* ---------- Desplegable de medidas: abrir y cerrar ---------- */
document.querySelectorAll('.desplegable-medidas').forEach((desplegable) => {
  if (desplegable.inert) return;
  const boton = desplegable.querySelector('button');
  const tabla = document.getElementById(boton.getAttribute('aria-controls'));
  boton.addEventListener('click', () => {
    boton.setAttribute('aria-expanded', String(tabla.hidden));
    tabla.hidden = !tabla.hidden;
  });
});

/* Selector de color unido a una galería (data-galeria="id"): cambia las
   fotos al color elegido. Cada muestra dice su color en data-foto y cada
   foto su vista en data-foto, como en los nombres de img/galeria/. */
document.querySelectorAll('.selector-color[data-galeria]').forEach((selector) => {
  const galeria = document.getElementById(selector.dataset.galeria);
  selector.addEventListener('change', (evento) => {
    const color = evento.target.dataset.foto;
    galeria.querySelectorAll('img[data-foto]').forEach((foto) => {
      foto.src = `img/galeria/${galeria.dataset.producto}-${color}-${foto.dataset.foto}.webp`;
    });
  });
});

/* ---------- Selector de entrega y Selector de pago ----------
   Cada opción dice en data-panel qué campos muestra. Al elegirla se ven
   solo esos campos; sin data-panel (Pagar al recibir) no se ve ninguno. */
document.querySelectorAll('.selector-forma').forEach((selector) => {
  if (selector.inert) return;
  const opciones = selector.querySelectorAll('.selector-forma-opciones input[type="radio"]');
  const mostrar = () => {
    opciones.forEach((opcion) => {
      if (opcion.dataset.panel) document.getElementById(opcion.dataset.panel).hidden = !opcion.checked;
    });
  };
  opciones.forEach((opcion) => opcion.addEventListener('change', mostrar));
  mostrar();
});

/* ---------- Campo de formulario: marcar y quitar el error ----------
   Con error, el campo lleva aria-invalid y aria-describedby (el lector de
   pantalla lee el mensaje). Sin error, no lleva ninguno de los dos. */
const marcarError = (campo, conError) => {
  const mensaje = campo.closest('.campo').querySelector('.mensaje-error');
  if (conError) {
    campo.setAttribute('aria-invalid', 'true');
    if (mensaje) campo.setAttribute('aria-describedby', mensaje.id);
  } else {
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
  }
};

// El error se quita solo al escribir.
document.addEventListener('input', (evento) => {
  const campo = evento.target;
  if (campo.closest('.campo') && campo.getAttribute('aria-invalid') === 'true' && campo.value.trim()) {
    marcarError(campo, false);
  }
});

/* ---------- Campo de formulario: reglas de cada dato ----------
   El campo dice su regla en data-valida, por ejemplo data-valida="telefono".
   - escribir: acomoda lo escrito (solo dígitos, con espacios o diagonal).
   - revisar: devuelve el mensaje de error, o '' si el dato está bien. */
const MENSAJE_VACIO = 'Completa este campo para continuar';
const soloDigitos = (texto) => texto.replace(/\D/g, '');

const REGLAS = {
  // Algo antes de la @, algo después, un punto y una terminación: tu@correo.com
  correo: {
    revisar: (texto) => (/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(texto) ? '' : 'Escribe un correo válido para continuar'),
  },
  // 10 dígitos: 55 0000 0000. Si trae la clave de México (+52), se quita.
  telefono: {
    escribir: (texto) => {
      let digitos = soloDigitos(texto);
      if (digitos.length === 12 && digitos.startsWith('52')) digitos = digitos.slice(2);
      return [digitos.slice(0, 3), digitos.slice(3, 6), digitos.slice(6)].filter(Boolean).join(' ');
    },
    revisar: (texto) => (soloDigitos(texto).length === 10 ? '' : 'Escribe los 10 dígitos para continuar'),
  },
  // 16 dígitos en grupos de 4: 1234 1234 1234 1234
  tarjeta: {
    escribir: (texto) => (soloDigitos(texto).match(/\d{1,4}/g) || []).join(' '),
    revisar: (texto) => (soloDigitos(texto).length === 16 ? '' : 'Escribe los 16 dígitos para continuar'),
  },
  // MM/AA: mes de 01 a 12 y que no haya pasado. Vale hasta el último día del mes.
  vencimiento: {
    escribir: (texto) => {
      let digitos = soloDigitos(texto.replace(/^(\d)\//, '0$1/')); // "1/" pasa a "01/"
      if (digitos.length === 6 && digitos.slice(2, 4) === '20') digitos = digitos.slice(0, 2) + digitos.slice(4); // 12/2027
      if (digitos.length === 2 && texto.endsWith('/')) return `${digitos}/`;
      return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
    },
    revisar: (texto) => {
      const partes = texto.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (!partes) return 'Escribe mes y año (MM/AA) para continuar';
      const hoy = new Date();
      const mesDeHoy = hoy.getFullYear() * 12 + hoy.getMonth();
      const mesDeTarjeta = (2000 + Number(partes[2])) * 12 + Number(partes[1]) - 1;
      return mesDeTarjeta < mesDeHoy ? 'Esta tarjeta ya venció' : '';
    },
  },
  // 3 dígitos
  cvc: {
    escribir: soloDigitos,
    revisar: (texto) => (/^\d{3}$/.test(texto) ? '' : 'Escribe los 3 dígitos para continuar'),
  },
};

/* El error de un campo obligatorio: vacío, mal escrito o ninguno (''). */
const errorDe = (campo) => {
  const texto = campo.value.trim();
  if (!texto) return MENSAJE_VACIO;
  const regla = REGLAS[campo.dataset.valida];
  return regla ? regla.revisar(texto) : '';
};

const acomodar = (campo) => {
  const regla = REGLAS[campo.dataset.valida];
  if (!regla || !regla.escribir) return;
  const texto = regla.escribir(campo.value);
  if (texto !== campo.value) campo.value = texto;
};
// Al escribir al final del campo se acomoda al momento. Si corriges algo en
// medio, se espera a que salgas del campo, para no mover el cursor.
document.addEventListener('input', (evento) => {
  const campo = evento.target;
  if (campo.dataset.valida && campo.selectionStart === campo.value.length) acomodar(campo);
});
document.addEventListener('focusout', (evento) => {
  if (evento.target.dataset.valida) acomodar(evento.target);
});

/* ---------- Checkout: el Resumen sigue a la entrega y al pago ----------
   <form class="checkout" novalidate> con los selectores y el Resumen.
   - Entrega: Domicilio suma $100 de envío; Punto es gratis y nombra el punto.
   - Pago: el botón dice "Confirmar y pagar" (tarjeta) o "Confirmar pedido".
   - El botón nunca se deshabilita: marca en rojo los campos obligatorios
     vacíos o mal escritos y lleva la vista y el foco al primero.
   La tarjeta es solo de muestra: el formulario nunca se envía ni guarda nada. */
const ENVIO_DOMICILIO = 100;
const formatoNumero = new Intl.NumberFormat('es-MX');

/* "$" y el número en elementos separados, como pide la página 08. */
const crearMonto = (numero) => {
  const monto = document.createElement('span');
  monto.className = 'monto';
  const signo = document.createElement('span');
  signo.textContent = '$';
  const valor = document.createElement('span');
  valor.textContent = formatoNumero.format(numero);
  monto.append(signo, valor);
  return monto;
};

document.querySelectorAll('form.checkout').forEach((formulario) => {
  const resumen = formulario.querySelector('.resumen');
  const parte = (nombre) => resumen.querySelector(`[data-resumen="${nombre}"]`);

  const actualizar = () => {
    // Se lee cada vez: en la tienda cambia si editas el carrito.
    const subtotal = Number(resumen.dataset.subtotal);
    const aDomicilio = formulario.querySelector('[data-entrega="domicilio"]').checked;
    const conTarjeta = formulario.querySelector('[data-pago="tarjeta"]').checked;
    const punto = formulario.querySelector('.selector-punto input:checked');
    const nombrePunto = punto.closest('.opcion').querySelector('.opcion-titulo').textContent;

    parte('entrega').textContent = aDomicilio ? 'Envío a domicilio' : `Recoger en ${nombrePunto}`;
    parte('envio').replaceChildren(aDomicilio ? crearMonto(ENVIO_DOMICILIO) : 'Gratis');
    parte('total').textContent = formatoNumero.format(subtotal + (aDomicilio ? ENVIO_DOMICILIO : 0));
    // "El mismo total que viste en el carrito" solo es cierto sin envío.
    parte('aviso').hidden = aDomicilio;
    parte('boton').textContent = conTarjeta ? 'Confirmar y pagar' : 'Confirmar pedido';
  };

  formulario.addEventListener('change', actualizar);
  actualizar();

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault(); // Nunca se envía.
    const obligatorios = [...formulario.querySelectorAll('input[required]')]
      .filter((campo) => !campo.closest('[hidden]'));
    // Con error: vacío o mal escrito, según la regla de cada campo (REGLAS).
    const conError = obligatorios.filter((campo) => {
      acomodar(campo);
      const error = errorDe(campo);
      const mensaje = campo.closest('.campo').querySelector('.mensaje-error');
      if (mensaje && error) mensaje.textContent = error;
      marcarError(campo, Boolean(error));
      return error;
    });
    if (conError.length) {
      conError[0].focus({ preventScroll: true });
      conError[0].scrollIntoView({ block: 'center', behavior: menosMovimiento ? 'auto' : 'smooth' });
      return;
    }
    // Todo bien: la tienda (js/tienda.js) guarda el pedido y abre Confirmación.
    // En el kit nadie escucha este aviso y no pasa nada más.
    formulario.dispatchEvent(new CustomEvent('checkout:listo', { bubbles: true }));
  });
});

/* ---------- Panel del carrito: abrir y cerrar ----------
   Lo abre todo botón con aria-controls="panel-carrito". Mientras está
   abierto, el resto de la página queda inerte (no se puede tocar), así
   el foco con Tab se queda dentro del panel. */
const panel = document.getElementById('panel-carrito');
if (panel) {
  const fondo = document.querySelector('.panel-carrito-fondo');
  const abridores = document.querySelectorAll('[aria-controls="panel-carrito"]');
  let quienAbrio = null;
  let inertes = [];
  let espera = null;

  const abrir = (boton) => {
    clearTimeout(espera);
    quienAbrio = boton;
    fondo.hidden = false;
    panel.hidden = false;
    inertes = [...document.body.children].filter((parte) => parte !== panel && parte !== fondo && !parte.inert && parte.tagName !== 'SCRIPT');
    inertes.forEach((parte) => { parte.inert = true; });
    abridores.forEach((abridor) => abridor.setAttribute('aria-expanded', 'true'));
    // Un cuadro después, para que se vea la entrada por la derecha.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      panel.classList.add('abierto');
      fondo.classList.add('abierto');
    }));
    panel.querySelector('.panel-carrito-cerrar').focus();
  };

  const cerrar = () => {
    if (panel.hidden) return;
    panel.classList.remove('abierto');
    fondo.classList.remove('abierto');
    inertes.forEach((parte) => { parte.inert = false; });
    abridores.forEach((abridor) => abridor.setAttribute('aria-expanded', 'false'));
    espera = setTimeout(() => { panel.hidden = true; fondo.hidden = true; }, menosMovimiento ? 0 : 300);
    if (quienAbrio) quienAbrio.focus();
    document.dispatchEvent(new CustomEvent('panel-carrito:cerrado'));
  };

  abridores.forEach((boton) => boton.addEventListener('click', () => abrir(boton)));
  // La tienda también lo abre y lo cierra con un aviso: "Agregar al carrito"
  // lo abre (y el foco vuelve a ese botón al cerrar); "Ir a pagar" lo cierra
  // si ya estás en el checkout.
  document.addEventListener('panel-carrito:abrir', (evento) => abrir(evento.detail));
  document.addEventListener('panel-carrito:cerrar', cerrar);
  panel.querySelector('.panel-carrito-cerrar').addEventListener('click', cerrar);
  fondo.addEventListener('click', cerrar);
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrar();
  });
}

/* ---------- Selector de entrega: los días para recoger ----------
   Toda lista con data-dias se llena con 5 días: el primero es 2 días
   después de hoy (la fecha de la computadora de quien abre la página)
   y luego los 4 siguientes. Escritos en español, con mayúscula al
   inicio: "Sábado 19 de diciembre". El valor de cada opción es la fecha
   en formato AAAA-MM-DD. */
const DIAS_DE_ESPERA = 2;
const DIAS_A_ELEGIR = 5;
const formatoDia = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

// "sábado 19 de diciembre". formatToParts da cada parte por separado;
// así se arma el texto sin la coma que pone es-MX ("sábado, 19 de…").
const escribirFecha = (fecha) => {
  const parte = (tipo) => formatoDia.formatToParts(fecha).find((p) => p.type === tipo).value;
  return `${parte('weekday')} ${parte('day')} de ${parte('month')}`;
};

// Lo mismo con mayúscula al inicio: "Sábado 19 de diciembre".
const escribirDia = (fecha) => {
  const texto = escribirFecha(fecha);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// Hoy más los días pedidos. setDate pasa solo al mes o al año siguiente.
const dentroDe = (dias) => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return fecha;
};

const fechaComoValor = (fecha) => [
  fecha.getFullYear(),
  String(fecha.getMonth() + 1).padStart(2, '0'),
  String(fecha.getDate()).padStart(2, '0'),
].join('-');

document.querySelectorAll('select[data-dias]').forEach((lista) => {
  const opciones = [];
  for (let i = 0; i < DIAS_A_ELEGIR; i += 1) {
    const fecha = dentroDe(DIAS_DE_ESPERA + i);
    opciones.push(new Option(escribirDia(fecha), fechaComoValor(fecha)));
  }
  lista.replaceChildren(...opciones);
});

/* ---------- Selector de entrega: fecha de llegada a domicilio ----------
   Todo <span data-llega> recibe la fecha de 3 días después de hoy, en
   minúsculas porque va a media frase: "Llega el jueves 24 de diciembre".
   Es una maqueta: no se cuentan días festivos. */
const DIAS_ENVIO_DOMICILIO = 3;
document.querySelectorAll('[data-llega]').forEach((fecha) => {
  fecha.textContent = escribirFecha(dentroDe(DIAS_ENVIO_DOMICILIO));
});
