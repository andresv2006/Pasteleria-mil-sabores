const checkoutCartKey = "milSaboresCarrito";
const lastOrderKey = "milSaboresUltimoPedido";
const despachoPrice = 2990;
const checkoutMoney = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0
});
const checkoutForm = document.querySelector("#checkout-form");
const checkoutContent = document.querySelector("#checkout-content");
const checkoutSuccess = document.querySelector("#checkout-success");
const checkoutEmpty = document.querySelector("#checkout-empty");
const addressFields = document.querySelector("#address-fields");
const deliveryOptions = [...document.querySelectorAll('input[name="entrega"]')];
const cartCount = document.querySelector("#cart-count");

function leerProductosDelCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(checkoutCartKey)) || [];
    if (!Array.isArray(guardado)) return [];
    return guardado.filter(item => item && productos.some(producto => producto.id === item.id) && Number.isInteger(item.cantidad) && item.cantidad > 0);
  } catch {
    return [];
  }
}

const carrito = leerProductosDelCarrito();

function calcularSubtotal() {
  return carrito.reduce((suma, item) => {
    const producto = productos.find(actual => actual.id === item.id);
    return suma + producto.precio * item.cantidad;
  }, 0);
}

function metodoEntrega() {
  return document.querySelector('input[name="entrega"]:checked')?.value || "";
}

function actualizarResumen() {
  const subtotal = calcularSubtotal();
  const despacho = metodoEntrega() === "despacho" ? despachoPrice : 0;
  document.querySelector("#subtotal").textContent = checkoutMoney.format(subtotal);
  document.querySelector("#delivery-cost").textContent = metodoEntrega()
    ? despacho ? checkoutMoney.format(despacho) : "Sin costo"
    : "Por elegir";
  document.querySelector("#order-total").textContent = checkoutMoney.format(subtotal + despacho);
}

function mostrarResumen() {
  document.querySelector("#checkout-items").innerHTML = carrito.map(item => {
    const producto = productos.find(actual => actual.id === item.id);
    return `<div class="checkout-item"><img src="${producto.imagen}" alt=""><span>${producto.nombre}<small>Cantidad: ${item.cantidad}</small></span><strong>${checkoutMoney.format(producto.precio * item.cantidad)}</strong></div>`;
  }).join("");
  cartCount.textContent = carrito.reduce((cantidad, item) => cantidad + item.cantidad, 0);
}

function actualizarEntrega() {
  const conDespacho = metodoEntrega() === "despacho";
  addressFields.hidden = !conDespacho;
  ["direccion", "region", "comuna"].forEach(id => {
    document.querySelector(`#${id}`).required = conDespacho;
  });
  document.querySelector("#entrega-error").textContent = "";
  actualizarResumen();
}

function validarCampo(campo) {
  const error = document.querySelector(`#${campo.id}-error`);
  if (!error) return campo.checkValidity();
  let mensaje = "";
  if (campo.validity.valueMissing) mensaje = "Completa este campo para continuar.";
  else if (campo.validity.typeMismatch) mensaje = "Escribe un correo electrónico válido.";
  else if (campo.value.trim().length === 0 && campo.required) mensaje = "Este campo no puede quedar vacío.";
  else if (campo.validity.tooLong) mensaje = `Usa ${campo.maxLength} caracteres o menos.`;
  campo.setCustomValidity(mensaje);
  error.textContent = mensaje;
  campo.setAttribute("aria-invalid", String(Boolean(mensaje)));
  return !mensaje;
}

function guardarPedido() {
  const entrega = metodoEntrega();
  const pedido = {
    numero: `MS-${Date.now().toString().slice(-7)}`,
    cliente: {
      nombre: document.querySelector("#nombre").value.trim(),
      apellidos: document.querySelector("#apellidos").value.trim(),
      correo: document.querySelector("#correo").value.trim()
    },
    entrega: entrega === "retiro" ? "Retiro en tienda" : "Despacho a domicilio",
    direccion: entrega === "despacho" ? {
      calle: document.querySelector("#direccion").value.trim(),
      region: document.querySelector("#region").value,
      comuna: document.querySelector("#comuna").value.trim(),
      indicaciones: document.querySelector("#indicaciones").value.trim()
    } : null,
    productos: carrito,
    subtotal: calcularSubtotal(),
    despacho: entrega === "despacho" ? despachoPrice : 0,
    fecha: new Date().toISOString()
  };
  pedido.total = pedido.subtotal + pedido.despacho;
  localStorage.setItem(lastOrderKey, JSON.stringify(pedido));
  localStorage.removeItem(checkoutCartKey);
  return pedido;
}

checkoutForm.addEventListener("input", event => {
  if (event.target.matches("input, select, textarea")) validarCampo(event.target);
});

deliveryOptions.forEach(option => option.addEventListener("change", actualizarEntrega));

checkoutForm.addEventListener("submit", event => {
  event.preventDefault();
  const campos = [...checkoutForm.querySelectorAll("input[required], select[required]")];
  const camposValidos = campos.map(validarCampo).every(Boolean);
  if (!metodoEntrega()) {
    document.querySelector("#entrega-error").textContent = "Selecciona cómo quieres recibir tu pedido.";
  }
  if (!camposValidos || !metodoEntrega()) {
    checkoutForm.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  const pedido = guardarPedido();
  checkoutContent.hidden = true;
  checkoutSuccess.hidden = false;
  cartCount.textContent = "0";
  document.querySelector("#success-message").textContent = `Pedido ${pedido.numero} registrado para ${pedido.cliente.nombre}. Enviaremos los detalles a ${pedido.cliente.correo}.`;
  document.querySelector("#success-total").textContent = checkoutMoney.format(pedido.total);
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
if (carrito.length === 0) {
  checkoutContent.hidden = true;
  checkoutEmpty.hidden = false;
} else {
  mostrarResumen();
  actualizarResumen();
}
