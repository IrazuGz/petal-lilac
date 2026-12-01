// Catálogo base que se carga la primera vez que se abre la app
const productosIniciales = [
{id:1,nombre:"Ramo de rosas",precio:350,stock:15,categoria:"Rosas",imagen:"https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=500",descripcion:"Hermoso ramo de rosas."},
{id:2,nombre:"Tulipanes",precio:280,stock:12,categoria:"Tulipanes",imagen:"https://images.unsplash.com/photo-1520763185298-1b434c919102?w=500",descripcion:"Elegantes tulipanes."},
{id:3,nombre:"Girasoles",precio:220,stock:10,categoria:"Girasoles",imagen:"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=500",descripcion:"Alegres girasoles."},
{id:4,nombre:"Orquídeas",precio:450,stock:8,categoria:"Orquídeas",imagen:"https://images.unsplash.com/photo-1566924825205-6d3a7e6f1e88?w=500",descripcion:"Elegantes orquídeas."},
{id:5,nombre:"Ramo lila",precio:320,stock:10,categoria:"Ramos",imagen:"https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=500",descripcion:"Ramo en tonos lilas."},
{id:6,nombre:"Flores pastel",precio:390,stock:7,categoria:"Ramos",imagen:"https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=500",descripcion:"Arreglo de flores pastel."}
];

// Crea las listas iniciales en el navegador si todavía no existen
function inicializarDatos(){
if(!localStorage.getItem("productos")){
localStorage.setItem("productos",JSON.stringify(productosIniciales));
}
if(!localStorage.getItem("pedidos")){
localStorage.setItem("pedidos",JSON.stringify([]));
}
if(!sessionStorage.getItem("carrito")){
sessionStorage.setItem("carrito",JSON.stringify([]));
}
}

inicializarDatos();

// Funciones auxiliares para leer y guardar datos en el navegador
function obtenerProductos(){
return JSON.parse(localStorage.getItem("productos")) || [];
}

function obtenerPedidos(){
return JSON.parse(localStorage.getItem("pedidos")) || [];
}

function obtenerCarrito(){
return JSON.parse(sessionStorage.getItem("carrito")) || [];
}

function guardarCarrito(carrito){
sessionStorage.setItem("carrito",JSON.stringify(carrito));
}

/* ACCESO POR ROLES */

// Valida credenciales de administrador mediante ventanas emergentes
function accesoAdmin(){
const usuario=prompt("Usuario administrador:");
const password=prompt("Contraseña:");

if(usuario==="admin" && password==="1234"){
sessionStorage.setItem("rol","admin");
location.href="administrador.html";
}else{
alert("Datos incorrectos.");
}
}

// Pide el nombre del cliente y lo guarda en la sesión
function accesoCliente(){
let nombre=prompt("Escribe tu nombre:");

if(nombre && nombre.trim()){
sessionStorage.setItem("rol","cliente");
sessionStorage.setItem("nombreCliente",nombre.trim());
location.href="cliente.html";
}
}

// Protege las páginas verificando que el usuario tenga el rol correcto
function verificarAdmin(){
if(sessionStorage.getItem("rol")!=="admin"){
alert("Acceso exclusivo para administradores.");
location.href="index.html";
}
}

function verificarCliente(){
if(sessionStorage.getItem("rol")!=="cliente"){
accesoCliente();
if(sessionStorage.getItem("rol")!=="cliente") location.href="index.html";
}
}

// Borra la sesión actual y regresa al inicio
function cerrarSesion(){
sessionStorage.clear();
location.href="index.html";
}

/* ADMINISTRADOR */

// Guarda un producto nuevo o actualiza uno existente desde el formulario
const formProducto=document.getElementById("formProducto");

if(formProducto){
formProducto.addEventListener("submit",function(e){
e.preventDefault();

let productos=obtenerProductos();
const id=document.getElementById("productoId").value;

const producto={
id:id?Number(id):Date.now(),
nombre:document.getElementById("nombreProducto").value,
precio:Number(document.getElementById("precioProducto").value),
stock:Number(document.getElementById("stockProducto").value),
categoria:document.getElementById("categoriaProducto").value,
imagen:document.getElementById("imagenProducto").value,
descripcion:document.getElementById("descripcionProducto").value
};

if(id){
productos=productos.map(p=>p.id===Number(id)?producto:p);
}else{
productos.push(producto);
}

localStorage.setItem("productos",JSON.stringify(productos));
formProducto.reset();
document.getElementById("productoId").value="";
cargarAdmin();
alert("Producto guardado correctamente.");
});
}

// Muestra estadísticas (totales/ventas) y llena la tabla de productos del panel admin
function cargarAdmin(){
if(!document.getElementById("tablaProductos"))return;

const productos=obtenerProductos();
const pedidos=obtenerPedidos();

document.getElementById("totalProductos").textContent=productos.length;
document.getElementById("totalPedidos").textContent=pedidos.length;

const ventas=pedidos.filter(p=>p.estado==="Entregado").reduce((s,p)=>s+p.total,0);
document.getElementById("totalVentas").textContent="$"+ventas.toFixed(2);

document.getElementById("tablaProductos").innerHTML="";

productos.forEach(p=>{
const fila=document.createElement("tr");

const datos=[p.nombre,"$"+p.precio,p.stock,p.categoria];

datos.forEach(d=>{
const td=document.createElement("td");
td.textContent=d;
fila.appendChild(td);
});

const acciones=document.createElement("td");
const editar=document.createElement("button");
editar.className="btn btn-sm btn-warning me-2";
editar.textContent="Editar";
editar.onclick=()=>editarProducto(p.id);

const eliminar=document.createElement("button");
eliminar.className="btn btn-sm btn-danger";
eliminar.textContent="Eliminar";
eliminar.onclick=()=>eliminarProducto(p.id);

acciones.append(editar,eliminar);
fila.appendChild(acciones);
document.getElementById("tablaProductos").appendChild(fila);
});

cargarPedidosAdmin();
}

// Carga los datos de un producto en el formulario para modificarlo
function editarProducto(id){
const p=obtenerProductos().find(x=>x.id===id);
if(!p)return;

document.getElementById("productoId").value=p.id;
document.getElementById("nombreProducto").value=p.nombre;
document.getElementById("precioProducto").value=p.precio;
document.getElementById("stockProducto").value=p.stock;
document.getElementById("categoriaProducto").value=p.categoria;
document.getElementById("imagenProducto").value=p.imagen;
document.getElementById("descripcionProducto").value=p.descripcion;

window.scrollTo({top:0,behavior:"smooth"});
}

// Borra un producto del inventario tras confirmar
function eliminarProducto(id){
if(!confirm("¿Deseas eliminar este producto?"))return;

const productos=obtenerProductos().filter(p=>p.id!==id);
localStorage.setItem("productos",JSON.stringify(productos));
cargarAdmin();
}

// Llena la tabla de pedidos y permite cambiar su estado (Pendiente, Entregado, etc.)
function cargarPedidosAdmin(){
const tabla=document.getElementById("tablaPedidos");
if(!tabla)return;

tabla.innerHTML="";

obtenerPedidos().forEach(p=>{
const fila=document.createElement("tr");

[p.id,p.cliente,"$"+p.total.toFixed(2),p.estado].forEach(d=>{
const td=document.createElement("td");
td.textContent=d;
fila.appendChild(td);
});

const td=document.createElement("td");
const select=document.createElement("select");
select.className="form-select";

["Pendiente","Preparando","Entregado","Cancelado"].forEach(e=>{
const op=document.createElement("option");
op.value=e;
op.textContent=e;
op.selected=e===p.estado;
select.appendChild(op);
});

select.onchange=()=>actualizarEstado(p.id,select.value);
td.appendChild(select);
fila.appendChild(td);
tabla.appendChild(fila);
});
}

// Guarda el nuevo estado de un pedido en localStorage
function actualizarEstado(id,estado){
let pedidos=obtenerPedidos();
pedidos=pedidos.map(p=>p.id===id?{...p,estado}:p);
localStorage.setItem("pedidos",JSON.stringify(pedidos));
cargarAdmin();
}

/* CLIENTE */

// Inicializa la vista del cliente (catálogo, carrito e historial)
function cargarCliente(){
if(!document.getElementById("catalogoCliente"))return;
mostrarProductos(obtenerProductos());
mostrarCarrito();
mostrarHistorial();
}

// Genera las tarjetas visuales de cada flor en el catálogo
function mostrarProductos(productos){
const catalogo=document.getElementById("catalogoCliente");
catalogo.innerHTML="";

productos.forEach(p=>{
const columna=document.createElement("div");
columna.className="col-md-4";

const tarjeta=document.createElement("div");
tarjeta.className="card shadow-sm p-3 h-100";

const img=document.createElement("img");
img.src=p.imagen || "https://placehold.co/500x300?text=Flores";
img.alt=p.nombre;
img.className="producto-img";
img.onerror=()=>{img.src="https://placehold.co/500x300?text=Flores";};

const cuerpo=document.createElement("div");
cuerpo.className="card-body";

const titulo=document.createElement("h5");
titulo.textContent=p.nombre;

const descripcion=document.createElement("p");
descripcion.textContent=p.descripcion;

const precio=document.createElement("h5");
precio.textContent="$"+p.precio.toFixed(2);

const stock=document.createElement("p");
stock.textContent="Disponibles: "+p.stock;

const boton=document.createElement("button");
boton.className="btn btn-flor";
boton.textContent="Agregar al carrito";
boton.disabled=p.stock<=0;
boton.onclick=()=>agregarCarrito(p.id);

cuerpo.append(titulo,descripcion,precio,stock,boton);
tarjeta.append(img,cuerpo);
columna.appendChild(tarjeta);
catalogo.appendChild(columna);
});
}

// Filtra el catálogo por nombre o categoría según lo que escriba el usuario
function filtrarProductos(){
const busqueda=document.getElementById("buscarProducto").value.toLowerCase();
const filtrados=obtenerProductos().filter(p=>
p.nombre.toLowerCase().includes(busqueda)||
p.categoria.toLowerCase().includes(busqueda)
);
mostrarProductos(filtrados);
}

// Añade una unidad del producto al carrito validando que haya stock
function agregarCarrito(id){
let carrito=obtenerCarrito();
const producto=obtenerProductos().find(p=>p.id===id);

if(!producto || producto.stock<=0){
alert("Producto agotado.");
return;
}

const existente=carrito.find(p=>p.id===id);

if(existente){
if(existente.cantidad>=producto.stock){
alert("No hay más existencias disponibles.");
return;
}
existente.cantidad++;
}else{
carrito.push({id:producto.id,nombre:producto.nombre,precio:producto.precio,cantidad:1});
}

guardarCarrito(carrito);
mostrarCarrito();
}

// Dibuja los productos del carrito y calcula el total a pagar
function mostrarCarrito(){
const contenedor=document.getElementById("contenidoCarrito");
if(!contenedor)return;

contenedor.innerHTML="";
let total=0;

obtenerCarrito().forEach(p=>{
const subtotal=p.precio*p.cantidad;
total+=subtotal;

const linea=document.createElement("p");
linea.textContent=`${p.nombre} x ${p.cantidad} = $${subtotal.toFixed(2)}`;
contenedor.appendChild(linea);
});

document.getElementById("totalCarrito").textContent="$"+total.toFixed(2);
}

// Descuenta el stock, guarda el pedido y vacía el carrito
function confirmarPedido(){
const carrito=obtenerCarrito();

if(carrito.length===0){
alert("Tu carrito está vacío.");
return;
}

const productos=obtenerProductos();

for(const item of carrito){
const producto=productos.find(p=>p.id===item.id);
if(!producto || producto.stock<item.cantidad){
alert("No hay suficientes existencias de "+item.nombre);
return;
}
}

carrito.forEach(item=>{
const producto=productos.find(p=>p.id===item.id);
producto.stock-=item.cantidad;
});

localStorage.setItem("productos",JSON.stringify(productos));

const pedido={
id:Date.now(),
cliente:sessionStorage.getItem("nombreCliente")||"Cliente",
productos:carrito,
total:carrito.reduce((s,p)=>s+p.precio*p.cantidad,0),
estado:"Pendiente",
fecha:new Date().toLocaleDateString()
};

const pedidos=obtenerPedidos();
pedidos.push(pedido);
localStorage.setItem("pedidos",JSON.stringify(pedidos));

guardarCarrito([]);
mostrarCarrito();
mostrarHistorial();
mostrarProductos(obtenerProductos());

alert("¡Pedido registrado correctamente!");
}

// Muestra la lista de pedidos anteriores hechos por el cliente actual
function mostrarHistorial(){
const contenedor=document.getElementById("historialCliente");
if(!contenedor)return;

contenedor.innerHTML="";

const nombre=sessionStorage.getItem("nombreCliente");
const pedidos=obtenerPedidos().filter(p=>p.cliente===nombre);

if(pedidos.length===0){
contenedor.textContent="Todavía no tienes pedidos.";
return;
}

pedidos.forEach(p=>{
const tarjeta=document.createElement("div");
tarjeta.className="border rounded p-3 mb-2";

const texto=document.createElement("p");
texto.textContent=`Pedido #${p.id} | Total: $${p.total.toFixed(2)} | Estado: ${p.estado}`;

tarjeta.appendChild(texto);
contenedor.appendChild(tarjeta);
});
}

/* =====================================
   API GBIF - CONSULTA REAL DE JSON
===================================== */

// Busca especies de flores en la API pública de GBIF y muestra los datos botánicos y el JSON
async function consultarGBIFFlores(){

const entrada=document.getElementById("buscarFlorGBIF");
const estado=document.getElementById("estadoGBIF");
const resultados=document.getElementById("resultadosGBIF");
const json=document.getElementById("jsonGBIF");

const nombre=entrada.value.trim();

if(!nombre){
estado.textContent="Escribe el nombre de una flor.";
resultados.innerHTML="";
json.textContent="";
return;
}

estado.textContent="Consultando API GBIF...";
resultados.innerHTML="";
json.textContent="";

try{
// Petición HTTP GET a la API de GBIF
const url="https://api.gbif.org/v1/species/search?q="+
encodeURIComponent(nombre)+
"&rank=SPECIES&status=ACCEPTED&limit=10";

const respuesta=await fetch(url,{
method:"GET",
headers:{"Accept":"application/json"}
});

if(!respuesta.ok){
throw new Error("Error HTTP: "+respuesta.status);
}

const datos=await respuesta.json();

// Muestra el JSON crudo en pantalla
json.textContent=JSON.stringify(datos,null,2);

if(!datos.results || datos.results.length===0){
estado.textContent="No se encontraron resultados.";
return;
}

estado.textContent="Resultados encontrados: "+datos.count;

// Crea una tarjeta con la información botánica de cada resultado
datos.results.forEach(flor=>{

const tarjeta=document.createElement("div");
tarjeta.className="card shadow-sm p-3 mb-3";

const titulo=document.createElement("h5");
titulo.textContent=flor.canonicalName||flor.scientificName||"Sin nombre";

const cientifico=document.createElement("p");
cientifico.textContent="Nombre científico: "+(flor.scientificName||"No disponible");

const familia=document.createElement("p");
familia.textContent="Familia: "+(flor.family||"No disponible");

const genero=document.createElement("p");
genero.textContent="Género: "+(flor.genus||"No disponible");

const rango=document.createElement("p");
rango.textContent="Clasificación: "+(flor.rank||"No disponible");

const codigo=document.createElement("p");
codigo.textContent="Identificador GBIF: "+(flor.key||"No disponible");

tarjeta.append(titulo,cientifico,familia,genero,rango,codigo);
resultados.appendChild(tarjeta);

});

}catch(error){
// Manejo de errores si falla la conexión o la API
console.error("Error GBIF:",error);
estado.textContent="No fue posible conectar con GBIF. Intenta nuevamente.";
json.textContent=error.message;

}
}
