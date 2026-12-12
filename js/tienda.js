const formatoPrecio = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
const productList = document.querySelector("#product-list");
const cartCount = document.querySelector("#cart-count");
const cartMessage = document.querySelector("#cart-message");
const cartKey = "milSaboresCarrito";

function leerCarrito() {
  try { return JSON.parse(localStorage.getItem(cartKey)) || []; }
  catch { return []; }
}

function actualizarContador() {
  const total = leerCarrito().reduce((cantidad, item) => cantidad + item.cantidad, 0);
  cartCount.textContent = total;
  cartCount.setAttribute("aria-label", `${total} productos en el carrito`);
}

function mostrarProductos() {
  productList.innerHTML = productos.map(producto => `
    <article class="product-card">
      <img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy">
      <div class="product-info">
        <p class="product-category">${producto.categoria}</p>
        <h3>${producto.nombre}</h3>
        <div class="product-bottom">
          <span class="product-price">${formatoPrecio.format(producto.precio)}</span>
          <button class="add-button" type="button" data-product-id="${producto.id}">Añadir al carrito</button>
        </div>
      </div>
    </article>`).join("");
}

productList.addEventListener("click", event => {
  const button = event.target.closest("[data-product-id]");
  if (!button) return;
  const productId = Number(button.dataset.productId);
  const cart = leerCarrito();
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.cantidad += 1;
  else cart.push({ id: productId, cantidad: 1 });
  localStorage.setItem(cartKey, JSON.stringify(cart));
  actualizarContador();
  cartMessage.textContent = `${productos.find(item => item.id === productId).nombre} añadido al carrito`;
  cartMessage.classList.add("visible");
  window.setTimeout(() => cartMessage.classList.remove("visible"), 2200);
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
mostrarProductos();
actualizarContador();
