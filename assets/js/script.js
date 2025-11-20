/* catalogo tipo bbdd */
const CATALOGO = [
  { id: 1, nombre: "Camara rodado 29", precio: 6000, stock: 12 },
  { id: 2, nombre: "Plato", precio: 18000, stock: 7  },
  { id: 3, nombre: "Cubierta 700 (29)",  precio: 45000, stock: 5  },
  { id: 4, nombre: "Luz led", precio: 22000, stock: 10 },
  { id: 5, nombre: "Porta botella",  precio: 9000,  stock: 20 }
];


/*  Decalro el array vacio y luego los populo { id, nombre, precio, cantidad }*/
let carrito = [];

// clave de localStorage
const XLOCAL_STORAGE = "carrito_bicicleteria";

/*  Aplicar descuento al precio */
function precioConDescuento(precio, porcentaje) {

  // Si porcentaje es null/undefined entonces no le descuento nada (0%)
  const descuento = porcentaje ?? 0;
  const montoDesc = (precio * descuento) / 100;
  return Math.max(0, Math.round(precio - montoDesc));
}

function pedirNombre() {
  // const nombreIngresado = prompt("Ingresa tu nombre:");
  const nombreIngresado = "";
  const nombre = (nombreIngresado ?? "").trim();
  return nombre;
}


/*Buscar por ID o nombre.Para agregar productos desde botones. */
function buscarProductoPorIdONombre(textoRecibido) {

  // lo convierto a numero
  const numero = Number(textoRecibido);
  let prod = null;

  // si es numero busco por ID y guardo en "prod"
  if (!Number.isNaN(numero)) {
    prod = CATALOGO.find(p => p.id === numero);
  }

  // si prod quedo vacio busco por nombre en minusculas
  if (!prod) {
    const texto = String(textoRecibido ?? "").toLowerCase();
    prod = CATALOGO.find(p => p.nombre.toLowerCase().includes(texto));
  }

  // si no encontre el producto devuelvo null
  return prod || null;
}



/*  guardar carrito en localStorage */
function guardarCarrito() {
  localStorage.setItem(XLOCAL_STORAGE, JSON.stringify(carrito));
}


/*  Cargar carrito desde localStorage */
function cargarCarrito() {
  const data = localStorage.getItem(XLOCAL_STORAGE);
  if (!data) return;
  try {
    carrito = JSON.parse(data) || [];
  } catch {
    carrito = [];
  }
}



/* Render de catalogo en DOM (cards con boton "agregar")   */
function renderCatalogo() {
  const contenedor = document.getElementById("lista-productos");
  contenedor.innerHTML = "";

  CATALOGO.forEach(prod => {

    const card = document.createElement("article");
    card.className = "card-producto";

    const h3 = document.createElement("h3");
    h3.textContent = prod.nombre;

    const pPrecio = document.createElement("p");
    pPrecio.className = "precio";
    pPrecio.textContent = "$ " + prod.precio;

    const pStock = document.createElement("p");
    pStock.className = "stock";
    pStock.textContent = "Stock: " + prod.stock;

    const divAcc = document.createElement("div");
    divAcc.className = "acciones";

    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.value = "1";

    const btn = document.createElement("button");
    btn.textContent = "Agregar";
    btn.className = "btn-agregar";

    // deshabilitar si no hay stock
    if (prod.stock <= 0) {
      btn.disabled = true;
      pStock.textContent = "Sin stock";
    }

    btn.addEventListener("click", () => {
      const cantidad = Number(input.value);
      if (!Number.isInteger(cantidad) || cantidad <= 0) {
        mostrarMensaje("Cantidad invalida.", true);
        return;
      }
      agregarProductoDOM(prod.id, cantidad);
    });

    divAcc.appendChild(input);
    divAcc.appendChild(btn);

    card.appendChild(h3);
    card.appendChild(pPrecio);
    card.appendChild(pStock);
    card.appendChild(divAcc);

    contenedor.appendChild(card);
  });
}



/*  agregarProducto() con eventos del DOM.
 */
function agregarProductoDOM(idProducto, cantidad) {

  const producto = buscarProductoPorIdONombre(idProducto);

    //validaciones

  if (!producto) {
    mostrarMensaje("Producto no encontrado.", true);
    return;
  }

  if (producto.stock <= 0) {
    mostrarMensaje("Producto sin stock!", true);
    return;
  }

  if (cantidad > producto.stock) {
    mostrarMensaje("No hay stock suficiente.", true);
    return;
  }

  // agrego al carrito
  const existente = carrito.find(i => i.id === producto.id);
  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad
    });
  }

  // descuento stock
  producto.stock -= cantidad;

  guardarCarrito();
  renderCatalogo();
  renderCarrito();
  mostrarMensaje(`Se agregaron ${cantidad} x ${producto.nombre}`, false);
}



/*  Quitar producto en el DOM ! */
function quitarProductoDOM(idProd) {

  const idx = carrito.findIndex(item => item.id === idProd);
  if (idx === -1) return;

  const item = carrito[idx];
  const prod = buscarProductoPorIdONombre(item.id);

  // devolver stock
  if (prod) {
    prod.stock += item.cantidad;
  }

  carrito.splice(idx, 1);

  guardarCarrito();
  renderCatalogo();
  renderCarrito();
  mostrarMensaje(`Se elimino ${item.nombre}`, false);
}



/*  renderizo el carrito en la  tabla*/
function renderCarrito() {

  const cuerpo = document.getElementById("carrito-body");
  const tabla  = document.getElementById("tabla-carrito");
  const msg    = document.getElementById("mensaje-carrito-vacio");

  cuerpo.innerHTML = "";

  if (carrito.length === 0) {
    msg.classList.remove("oculto");
    tabla.classList.add("oculto");
    actualizarTotales(0);
    return;
  }

  msg.classList.add("oculto");
  tabla.classList.remove("oculto");

  carrito.forEach(item => {

    const tr = document.createElement("tr");

    const tdNom = document.createElement("td");
    tdNom.textContent = item.nombre;

    const tdPre = document.createElement("td");
    tdPre.textContent = "$ " + item.precio;

    const tdCant = document.createElement("td");
    tdCant.textContent = item.cantidad;

    const tdSub = document.createElement("td");
    tdSub.textContent = "$ " + (item.precio * item.cantidad);

    const tdAcc = document.createElement("td");
    const btnX = document.createElement("button");
    btnX.textContent = "(quitar del carrito)";
    btnX.className = "btn-quitar";

    btnX.addEventListener("click", () => quitarProductoDOM(item.id));
    tdAcc.appendChild(btnX);

    tr.appendChild(tdNom);
    tr.appendChild(tdPre);
    tr.appendChild(tdCant);
    tr.appendChild(tdSub);
    tr.appendChild(tdAcc);

    cuerpo.appendChild(tr);
  });

  // calculo y muetro el total del carrito
  const total = carrito.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  actualizarTotales(total);
}



/*  Totales + descuento */
function actualizarTotales(total) {
  const spanBruto = document.getElementById("total-bruto");
  const spanFinal = document.getElementById("total-final");
  const desc = Number(document.getElementById("input-descuento").value) || 0;

  spanBruto.textContent = "$" + total;

  const totalDesc = precioConDescuento(total, desc);
  spanFinal.textContent = "$" + totalDesc;
}



/* finalizar compra  */
function finalizarCompra() {

  if (carrito.length === 0) {
    mostrarMensaje("Carrito vacio!, agrega productos antes de finalizar.", true);
    return;
  }

  const desc = Number(document.getElementById("input-descuento").value) || 0;
  const total = carrito.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const totalFinal = precioConDescuento(total, desc);

  mostrarMensaje(`Compra finalizada: $${totalFinal}. Muchas Gracias por tu compra!`, false);

  carrito = [];
  guardarCarrito();
  renderCarrito();
  renderCatalogo();
}



/*  Helper para mostrar mensajes en pantalla */
function mostrarMensaje(texto, esError) {
  const msg = document.getElementById("mensaje-estado");
  msg.textContent = texto;
  msg.style.color = esError ? "#b02a37" : "#198754";
}



/*  Manejo de evento: aplicar descuento */

document.getElementById("form-descuento")
  .addEventListener("submit", e => {
    e.preventDefault();
    renderCarrito();
    if (carrito.length === 0) {
      mostrarMensaje("Carrito vacio!, no puede aplicarse descuento.", true);
    } else if (Number(document.getElementById("input-descuento").value) === 0) {
      mostrarMensaje("No puede aplicarse un descuento de cero.", true);
    } else {
      mostrarMensaje("Descuento aplicado.", false);
    }
  });

/*  Manejo de evento: finalizar compra */
document.getElementById("btn-finalizar")
  .addEventListener("click", finalizarCompra);


/*  rutina de inicio general */
function inicio() {

  cargarCarrito();

  // sync stock con carrito guardado
  carrito.forEach(item => {
    const prod = CATALOGO.find(p => p.id === item.id);
    if (prod) prod.stock -= item.cantidad;
  });

  renderCatalogo();
  renderCarrito();
}

// llamo a inicio cuando carga el DOM
document.addEventListener("DOMContentLoaded", inicio);







