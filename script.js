/*******************************
 * CONFIGURACIÓN DE USUARIOS
 *******************************/
const USERS = {
  admin: { user: "admin", pass: "admin123", page: "index_admin.html" },
  empleado: { user: "empleado", pass: "emp123", page: "index_empleado.html" }
};

/*******************************
 * LOGIN
 *******************************/
function login() {
  const rol = document.getElementById("rol")?.value;
  const usuario = document.getElementById("usuario")?.value;
  const password = document.getElementById("password")?.value;
  const error = document.getElementById("error");

  if (!rol || !usuario || !password) {
    if (error) error.innerText = "⚠ Completa todos los campos";
    return;
  }

  const userData = USERS[rol];

  if (userData && usuario === userData.user && password === userData.pass) {
    localStorage.setItem("login", "ok");
    localStorage.setItem("rol", rol);
    window.location.href = userData.page;
  } else {
    if (error) error.innerText = "❌ Usuario o contraseña incorrectos";
  }
}

function cerrarSesion() {
  localStorage.clear();
  window.location.href = "login.html";
}

/*******************************
 * PRODUCTOS
 *******************************/
let productos = JSON.parse(localStorage.getItem("productos")) || [];

function inicializarProductos() {
  if (productos.length === 0) {
    productos = [
      { nombre: "Pan Francés", precio: 0.30, imagen: "img/pan_frances.jpg" },
      { nombre: "Pan de Yema", precio: 0.50, imagen: "img/pan_yema.jpg" },
      { nombre: "Croissant", precio: 2.00, imagen: "img/croissant.jpg" },
      { nombre: "Pastel de Chocolate", precio: 5.00, imagen: "img/pastel.jpg" }
    ];
    localStorage.setItem("productos", JSON.stringify(productos));
  }
}

function mostrarProductos() {
  const rol = localStorage.getItem("rol");
  if (rol === "admin") mostrarProductosAdmin();
  if (rol === "empleado") mostrarProductosEmpleado();
}

function mostrarProductosAdmin() {
  const div = document.getElementById("listaProductos");
  if (!div) return;

  div.innerHTML = "";
  productos.forEach((p) => {
    div.innerHTML += `
      <div class="producto-admin">
        <img src="${p.imagen}">
        <b>${p.nombre}</b> - S/ ${p.precio.toFixed(2)}
      </div>
    `;
  });
}

function mostrarProductosEmpleado() {
  const div = document.getElementById("productosEmpleado");
  if (!div) return;

  div.innerHTML = "";
  productos.forEach((p) => {
    div.innerHTML += `
      <div class="pan-card">
        <img src="${p.imagen}">
        <h4>${p.nombre}</h4>
        <p>S/ ${p.precio.toFixed(2)}</p>
        <button onclick="agregarAlCarrito('${p.nombre}', ${p.precio})">Agregar</button>
      </div>
    `;
  });
}

/*******************************
 * CARRITO Y BOLETA
 *******************************/
let carrito = [];

function agregarAlCarrito(nombre, precio) {
  const prod = carrito.find(p => p.nombre === nombre);
  if (prod) {
    prod.cantidad++;
    prod.total = prod.cantidad * prod.precio;
  } else {
    carrito.push({ nombre, precio, cantidad: 1, total: precio });
  }
  mostrarBoleta();
}

function mostrarBoleta() {
  const tbody = document.getElementById("detalleBoleta");
  const totalSpan = document.getElementById("totalVenta");
  if (!tbody || !totalSpan) return;

  tbody.innerHTML = "";
  let total = 0;
  carrito.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.nombre}</td>
        <td>S/ ${p.precio.toFixed(2)}</td>
        <td>${p.cantidad}</td>
        <td>S/ ${p.total.toFixed(2)}</td>
      </tr>`;
    total += p.total;
  });
  totalSpan.innerText = total.toFixed(2);
}

/*******************************
 * GENERAR PDF DE BOLETA
 *******************************/
function generarPDF() {
  const contenido = document.getElementById("boleta");
  const ventana = window.open("", "", "width=800,height=600");
  ventana.document.write("<html><head><title>Boleta</title></head><body>");
  ventana.document.write(contenido.innerHTML);
  ventana.document.write("</body></html>");
  ventana.document.close();
  ventana.print();
}

/*******************************
 * VENTAS
 *******************************/
function guardarVenta() {
  if (carrito.length === 0) {
    alert("No hay productos");
    return;
  }

  let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
  ventas.push({
    fecha: new Date().toLocaleString(),
    productos: carrito,
    total: parseFloat(document.getElementById("totalVenta").innerText)
  });

  localStorage.setItem("ventas", JSON.stringify(ventas));
  carrito = [];
  mostrarBoleta();
  alert("✅ Venta guardada");
}

/*******************************
 * VENDEDORES MEJORADOS
 *******************************/

let vendedores = JSON.parse(localStorage.getItem("vendedores")) || [];

function agregarVendedorCompleto() {
  const nombre = document.getElementById("vendedorNombre").value;
  const dni = document.getElementById("vendedorDni").value;
  const telefono = document.getElementById("vendedorTelefono").value;
  const foto = document.getElementById("vendedorFoto").value || "https://cdn-icons-png.flaticon.com/512/847/847969.png";

  if (!nombre || !dni || !telefono) {
    alert("Completa todos los datos");
    return;
  }

  vendedores.push({ nombre, dni, telefono, foto });
  localStorage.setItem("vendedores", JSON.stringify(vendedores));
  mostrarVendedores();

  document.getElementById("vendedorNombre").value = "";
  document.getElementById("vendedorDni").value = "";
  document.getElementById("vendedorTelefono").value = "";
  document.getElementById("vendedorFoto").value = "";
}

function mostrarVendedores() {
  const contenedor = document.getElementById("listaVendedores");
  if (!contenedor) return;

  contenedor.innerHTML = "";

  vendedores.forEach((v, i) => {
    contenedor.innerHTML += `
      <div class="card-vendedor">
        <img src="${v.foto}">
        <h3>${v.nombre}</h3>
        <p>DNI: ${v.dni}</p>
        <p>📞 ${v.telefono}</p>
        <button class="btn" onclick="editarVendedor(${i})">✏ Editar</button>
        <button class="btn" onclick="eliminarVendedor(${i})">🗑 Eliminar</button>
      </div>
    `;
  });
}

function eliminarVendedor(index) {
  if (!confirm("¿Eliminar este vendedor?")) return;
  vendedores.splice(index, 1);
  localStorage.setItem("vendedores", JSON.stringify(vendedores));
  mostrarVendedores();
}

function editarVendedor(index) {
  const v = vendedores[index];

  const nombre = prompt("Nombre:", v.nombre);
  const dni = prompt("DNI:", v.dni);
  const telefono = prompt("Teléfono:", v.telefono);
  const foto = prompt("URL Foto:", v.foto);

  if (nombre && dni && telefono) {
    vendedores[index] = { nombre, dni, telefono, foto };
    localStorage.setItem("vendedores", JSON.stringify(vendedores));
    mostrarVendedores();
  }
}

document.addEventListener("DOMContentLoaded", mostrarVendedores);

/*******************************
 * CLIENTES
 *******************************/
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];

function agregarCliente() {
  const nombre = document.getElementById("clienteNombre")?.value;
  const dni = document.getElementById("clienteDni")?.value;

  if (!nombre || !dni) return;

  clientes.push({ nombre, dni });
  localStorage.setItem("clientes", JSON.stringify(clientes));
  mostrarClientes();
}

function mostrarClientes() {
  const ul = document.getElementById("listaClientes");
  if (!ul) return;

  ul.innerHTML = "";
  clientes.forEach(c => {
    ul.innerHTML += `<li>${c.nombre} - DNI: ${c.dni}</li>`;
  });
}

/*******************************
 * CARGA AUTOMÁTICA
 *******************************/
window.onload = function () {
  inicializarProductos();
  mostrarProductos();
  mostrarVendedores();
  mostrarClientes();
};

/*******************************
 * FECHA AUTOMÁTICA
 *******************************/
document.addEventListener("DOMContentLoaded", () => {
  const fecha = document.getElementById("fechaActual");
  if (fecha) fecha.innerText = new Date().toLocaleString();
});


// PRODUCTOS CON IMÁGENES FUNCIONALES
if (productos.length === 0) {
  productos = [
    {
      nombre: "Pan Francés",
      precio: 0.30,
      imagen: "https://images.unsplash.com/photo-1608198093002-ad4e005484c5?auto=format&fit=crop&w=400&q=80"
    },
    {
      nombre: "Pan de Yema",
      precio: 0.50,
      imagen: "https://images.unsplash.com/photo-1589307004395-338b3b01f394?auto=format&fit=crop&w=400&q=80"
    },
    {
      nombre: "Croissant",
      precio: 2.00,
      imagen: "https://images.unsplash.com/photo-1608198093002-ad4e005484c5?auto=format&fit=crop&w=400&q=80"
    },
    {
      nombre: "Pastel de Chocolate",
      precio: 5.00,
      imagen: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=400&q=80"
    },
    {
      nombre: "Empanada",
      precio: 2.50,
      imagen: "https://images.unsplash.com/photo-1589307004395-338b3b01f394?auto=format&fit=crop&w=400&q=80"
    },
    {
      nombre: "Pan Integral",
      precio: 1.00,
      imagen: "https://images.unsplash.com/photo-1608198093002-ad4e005484c5?auto=format&fit=crop&w=400&q=80"
    }
  ];

  localStorage.setItem("productos", JSON.stringify(productos));
}
