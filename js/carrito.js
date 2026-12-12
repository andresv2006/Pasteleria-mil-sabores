const cartKey = "milSaboresCarrito";
const formatoPrecioCarrito = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0
});
const cartProducts = document.querySelector("#cart-products");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotals = document.querySelector("#cart-totals");
const cartMessage = document.querySelector("#cart-message");
const clearCartButton = document.querySelector("#clear-cart");
const checkoutLink = document.querySelector("#checkout-link");

function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(cartKey)) || [];
    return Array.isArray(guardado)
      ? guardado.filter(item => productos.some(producto => producto.id === item.id) && Number.isInteger(item.cantidad) && item.cantidad > 0)
      : [];
  } catch {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(cartKey, JSON.stringify(carrito));
  renderizarCarrito();
}

function renderizarProductos() {
  cartProducts.innerHTML = productos.map(producto => `
    <article class="cart-product-card">
      <img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy">
      <div class="cart-product-info">
        <p class="product-category">${producto.categoria}</p>
        <h3>${producto.nombre}</h3>
        <strong>${formatoPrecioCarrito.format(producto.precio)}</strong>
      </div>
      <button class="add-button" type="button" data-add-id="${producto.id}" aria-label="Añadir ${producto.nombre} al carrito">Añadir</button>
    </article>`).join("");
}

function renderizarCarrito() {
  const carrito = leerCarrito();
  const unidades = carrito.reduce((total, item) => total + item.cantidad, 0);
  const total = carrito.reduce((suma, item) => {
    const producto = productos.find(actual => actual.id === item.id);
    return suma + producto.precio * item.cantidad;
  }, 0);

  cartCount.textContent = unidades;
  cartCount.setAttribute("aria-label", `${unidades} productos en el carrito`);
  clearCartButton.disabled = carrito.length === 0;
  cartTotals.hidden = carrito.length === 0;
  checkoutLink.setAttribute("aria-disabled", String(carrito.length === 0));
  checkoutLink.tabIndex = carrito.length === 0 ? -1 : 0;
  checkoutLink.classList.toggle("is-disabled", carrito.length === 0);

  if (carrito.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span aria-hidden="true">♡</span>
        <h3>Tu carrito está vacío</h3>
        <p>Cuando encuentres algo rico, aparecerá aquí.</p>
        <a class="text-link" href="./index.html#productos">Explorar productos <span aria-hidden="true">→</span></a>
      </div>`;
    return;
  }

  cartItems.innerHTML = `
    <div class="cart-table-wrap">
      <table class="cart-table">
        <thead><tr><th scope="col">Producto</th><th scope="col">Precio</th><th scope="col">Cantidad</th><th scope="col">Subtotal</th><th scope="col"><span class="visually-hidden">Acciones</span></th></tr></thead>
        <tbody>${carrito.map(item => {
          const producto = productos.find(actual => actual.id === item.id);
          return `<tr>
            <td><div class="cart-item-name"><img src="${producto.imagen}" alt=""><span>${producto.nombre}</span></div></td>
            <td>${formatoPrecioCarrito.format(producto.precio)}</td>
            <td><div class="quantity-control" aria-label="Cantidad de ${producto.nombre}">
              <button type="button" data-decrease-id="${producto.id}" aria-label="Restar una unidad de ${producto.nombre}" ${item.cantidad === 1 ? "disabled" : ""}>−</button>
              <span>${item.cantidad}</span>
              <button type="button" data-increase-id="${producto.id}" aria-label="Añadir una unidad de ${producto.nombre}">+</button>
            </div></td>
            <td class="line-total">${formatoPrecioCarrito.format(producto.precio * item.cantidad)}</td>
            <td><button class="remove-item" type="button" data-remove-id="${producto.id}" aria-label="Eliminar ${producto.nombre}">×</button></td>
          </tr>`;
        }).join("")}</tbody>
      </table>
    </div>`;
  document.querySelector("#cart-units").textContent = unidades;
  document.querySelector("#cart-total").textContent = formatoPrecioCarrito.format(total);
}

function notificar(mensaje) {
  cartMessage.textContent = mensaje;
  cartMessage.classList.add("visible");
  window.setTimeout(() => cartMessage.classList.remove("visible"), 2200);
}

cartProducts.addEventListener("click", event => {
  const button = event.target.closest("[data-add-id]");
  if (!button) return;
  const productId = Number(button.dataset.addId);
  const carrito = leerCarrito();
  const existente = carrito.find(item => item.id === productId);
  if (existente) existente.cantidad += 1;
  else carrito.push({ id: productId, cantidad: 1 });
  guardarCarrito(carrito);
  notificar(`${productos.find(producto => producto.id === productId).nombre} añadido al carrito`);
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-increase-id], button[data-decrease-id], button[data-remove-id]");
  if (!button) return;
  const productId = Number(button.dataset.increaseId ?? button.dataset.decreaseId ?? button.dataset.removeId);
  let carrito = leerCarrito();
  const item = carrito.find(actual => actual.id === productId);

  if (button.hasAttribute("data-increase-id") && item) item.cantidad += 1;
  if (button.hasAttribute("data-decrease-id") && item && item.cantidad > 1) item.cantidad -= 1;
  if (button.hasAttribute("data-remove-id")) carrito = carrito.filter(actual => actual.id !== productId);

  guardarCarrito(carrito);
});

clearCartButton.addEventListener("click", () => {
  if (!leerCarrito().length || !window.confirm("¿Quieres vaciar el carrito?")) return;
  guardarCarrito([]);
});

checkoutLink.addEventListener("click", event => {
  if (checkoutLink.getAttribute("aria-disabled") === "true") event.preventDefault();
});

window.addEventListener("storage", event => {
  if (event.key === cartKey) renderizarCarrito();
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderizarProductos();
renderizarCarrito();
