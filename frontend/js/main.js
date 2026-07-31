// main.js - Logica del frontend

const API_URL = "http://127.0.0.1:5000/api";
const AVATAR_DEFECTO = "assets/avatar-default.svg";

// Icono de carrito en SVG (se reutiliza en el header)
const ICONO_CARRITO = `
<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="9" cy="21" r="1"></circle>
    <circle cx="20" cy="21" r="1"></circle>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
</svg>`;

// Funciones para manejar el usuario en localStorage
function guardarUsuario(usuario) {
    localStorage.setItem("usuario", JSON.stringify(usuario));
}

function obtenerUsuario() {
    const datos = localStorage.getItem("usuario");
    return datos ? JSON.parse(datos) : null;
}

function cerrarSesion() {
    localStorage.removeItem("usuario");
    window.location.href = "index.html";
}

// MENU HAMBURGUESA (responsive)
function iniciarMenu() {
    const boton = document.querySelector(".menu-hamburguesa");
    const nav = document.querySelector(".nav");

    if (boton && nav) {
        boton.addEventListener("click", () => {
            nav.classList.toggle("abierto");
        });
    }
}

// ACTUALIZAR EL HEADER: boton de "Ingresar" o (foto + nombre)
// y el icono del carrito (solo si hay sesion iniciada)
async function mostrarEstadoSesion() {
    const areaAuth = document.getElementById("auth-area");
    const areaCarrito = document.getElementById("carrito-area");
    const usuario = obtenerUsuario();

    if (areaAuth) {
        if (usuario) {
            const foto = usuario.foto_perfil ? `http://127.0.0.1:5000${usuario.foto_perfil}` : AVATAR_DEFECTO;

            areaAuth.innerHTML = `
                <a href="perfil.html" class="auth-sesion" title="Mi perfil">
                    <img src="${foto}" alt="Foto de perfil" class="avatar-chico">
                    <span>${usuario.nombre}</span>
                </a>
            `;
        } else {
            areaAuth.innerHTML = `<a href="login.html" class="btn btn-primario">Ingresar</a>`;
        }
    }

    if (areaCarrito) {
        if (usuario) {
            let cantidadTotal = 0;
            try {
                const respuesta = await fetch(`${API_URL}/carrito/mio?usuario_id=${usuario.id}`);
                const items = await respuesta.json();
                cantidadTotal = items.reduce((total, item) => total + item.cantidad, 0);
            } catch (error) {
                console.error("Error al contar el carrito:", error);
            }

            areaCarrito.innerHTML = `
                <a href="carrito.html" class="carrito-icono" title="Mi carrito">
                    ${ICONO_CARRITO}
                    ${cantidadTotal > 0 ? `<span class="carrito-contador">${cantidadTotal}</span>` : ""}
                </a>
            `;
        } else {
            areaCarrito.innerHTML = "";
        }
    }
}

// BOTON "CERRAR SESION" (solo existe en perfil.html)
function iniciarBotonLogout() {
    const boton = document.getElementById("btn-logout");
    if (!boton) return;

    boton.addEventListener("click", cerrarSesion);
}

// CARGAR CATALOGO (llama a GET /api/productos)
async function cargarCatalogo() {
    const contenedor = document.getElementById("catalogo-grid");
    if (!contenedor) return; // solo se ejecuta en catalogo.html

    const coloresPorCategoria = {
        "Clasico": "bg-clasico",
        "Gigante": "bg-gigante",
        "Graduacion": "bg-graduacion",
        "Romantico": "bg-romantico"
    };

    try {
        const respuesta = await fetch(`${API_URL}/productos`);
        const productos = await respuesta.json();

        contenedor.innerHTML = "";

        productos.forEach((producto) => {
            const claseColor = coloresPorCategoria[producto.categoria_nombre] || "bg-clasico";

            const tarjeta = document.createElement("div");
            tarjeta.className = "card-producto";
            tarjeta.innerHTML = `
                <div class="card-img ${claseColor}">
                    <img src="assets/osito.svg" alt="${producto.nombre}">
                </div>
                <div class="card-info">
                    <span class="tag">${producto.categoria_nombre.toUpperCase()}</span>
                    <h3>${producto.nombre}</h3>
                    <p class="precio">$${Number(producto.precio).toLocaleString("es-CO")}</p>
                    <button class="btn-agregar-carrito" data-producto-id="${producto.id}">Agregar al carrito</button>
                </div>
            `;
            contenedor.appendChild(tarjeta);
        });

        contenedor.querySelectorAll(".btn-agregar-carrito").forEach((boton) => {
            boton.addEventListener("click", () => agregarAlCarrito(boton.dataset.productoId));
        });
    } catch (error) {
        contenedor.innerHTML = "<p>No se pudo cargar el catalogo. Verifica que el servidor Express este encendido.</p>";
        console.error("Error al cargar productos:", error);
    }
}

// AGREGAR UN PRODUCTO AL CARRITO (requiere sesion iniciada)
async function agregarAlCarrito(productoId) {
    const usuario = obtenerUsuario();

    if (!usuario) {
        alert("Debes iniciar sesion para agregar productos al carrito");
        window.location.href = "login.html";
        return;
    }

    try {
        await fetch(`${API_URL}/carrito`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario_id: usuario.id, producto_id: productoId })
        });

        mostrarEstadoSesion();
        alert("Producto agregado al carrito");
    } catch (error) {
        console.error("Error al agregar al carrito:", error);
    }
}

// PAGINA DEL CARRITO
async function cargarCarrito() {
    const contenedor = document.getElementById("carrito-lista");
    if (!contenedor) return;

    const usuario = obtenerUsuario();
    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/carrito/mio?usuario_id=${usuario.id}`);
        const items = await respuesta.json();

        if (items.length === 0) {
            contenedor.innerHTML = `<p class="mensaje-vacio">Tu carrito esta vacio. <a href="catalogo.html" style="color:var(--marron-boton); font-weight:600;">Ver catalogo</a>.</p>`;
            document.getElementById("carrito-total").style.display = "none";
            return;
        }

        let total = 0;
        contenedor.innerHTML = "";

        items.forEach((item) => {
            const subtotal = item.precio * item.cantidad;
            total += subtotal;

            const fila = document.createElement("div");
            fila.className = "carrito-item";
            fila.innerHTML = `
                <div class="carrito-item-info">
                    <h3>${item.nombre}</h3>
                    <p>$${Number(item.precio).toLocaleString("es-CO")} c/u</p>
                </div>
                <div class="carrito-cantidad">
                    <button class="btn-restar" data-id="${item.id}" data-cantidad="${item.cantidad}">-</button>
                    <span>${item.cantidad}</span>
                    <button class="btn-sumar" data-id="${item.id}" data-cantidad="${item.cantidad}">+</button>
                </div>
                <p><strong>$${subtotal.toLocaleString("es-CO")}</strong></p>
                <button class="carrito-eliminar" data-id="${item.id}">Eliminar</button>
            `;
            contenedor.appendChild(fila);
        });

        document.getElementById("carrito-total").style.display = "flex";
        document.getElementById("carrito-total-numero").textContent = `$${total.toLocaleString("es-CO")}`;

        contenedor.querySelectorAll(".btn-sumar").forEach((boton) => {
            boton.addEventListener("click", () => cambiarCantidadCarrito(boton.dataset.id, Number(boton.dataset.cantidad) + 1));
        });
        contenedor.querySelectorAll(".btn-restar").forEach((boton) => {
            boton.addEventListener("click", () => {
                const nuevaCantidad = Number(boton.dataset.cantidad) - 1;
                if (nuevaCantidad < 1) {
                    eliminarDelCarrito(boton.dataset.id);
                } else {
                    cambiarCantidadCarrito(boton.dataset.id, nuevaCantidad);
                }
            });
        });
        contenedor.querySelectorAll(".carrito-eliminar").forEach((boton) => {
            boton.addEventListener("click", () => eliminarDelCarrito(boton.dataset.id));
        });
    } catch (error) {
        contenedor.innerHTML = "<p class='mensaje-vacio'>No se pudo cargar el carrito.</p>";
        console.error("Error al cargar el carrito:", error);
    }
}

async function cambiarCantidadCarrito(id, cantidad) {
    await fetch(`${API_URL}/carrito/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cantidad })
    });
    cargarCarrito();
    mostrarEstadoSesion();
}

async function eliminarDelCarrito(id) {
    await fetch(`${API_URL}/carrito/${id}`, { method: "DELETE" });
    cargarCarrito();
    mostrarEstadoSesion();
}

// FORMULARIO DE CONTACTO
function iniciarFormularioContacto() {
    const formulario = document.getElementById("form-contacto");
    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const datos = {
            nombre: document.getElementById("nombre").value,
            email: document.getElementById("email").value,
            mensaje: document.getElementById("mensaje").value
        };

        const estado = document.getElementById("estado-contacto");

        try {
            const respuesta = await fetch(`${API_URL}/contacto`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();

            estado.textContent = resultado.mensaje || resultado.error;
            estado.className = respuesta.ok ? "mensaje-estado exito" : "mensaje-estado error";
            if (respuesta.ok) formulario.reset();
        } catch (error) {
            estado.textContent = "No se pudo enviar el mensaje. Intenta mas tarde.";
            estado.className = "mensaje-estado error";
        }
    });
}

// FORMULARIO DE PERSONALIZACION (necesita usuario logueado)
function iniciarFormularioPersonaliza() {
    const formulario = document.getElementById("form-personaliza");
    if (!formulario) return;

    const usuario = obtenerUsuario();
    const estado = document.getElementById("estado-personaliza");

    if (!usuario) {
        estado.innerHTML = 'Debes <a href="login.html" style="color:inherit; text-decoration:underline;">iniciar sesion</a> para guardar tu osito.';
        estado.className = "mensaje-estado error";
    }

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (!usuario) {
            window.location.href = "login.html";
            return;
        }

        const datos = {
            usuario_id: usuario.id,
            nombre_osito: document.getElementById("nombre_osito").value,
            color_pelaje: document.getElementById("color_pelaje").value,
            color_ropa: document.getElementById("color_ropa").value,
            accesorio: document.getElementById("accesorio").value,
            mensaje: document.getElementById("mensaje_personaliza").value
        };

        try {
            const respuesta = await fetch(`${API_URL}/personalizaciones`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();

            estado.textContent = resultado.mensaje || resultado.error;
            estado.className = respuesta.ok ? "mensaje-estado exito" : "mensaje-estado error";
            if (respuesta.ok) formulario.reset();
        } catch (error) {
            estado.textContent = "No se pudo guardar tu osito. Intenta mas tarde.";
            estado.className = "mensaje-estado error";
        }
    });
}

// FORMULARIO DE REGISTRO
function iniciarFormularioRegistro() {
    const formulario = document.getElementById("form-registro");
    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const datos = {
            nombre: document.getElementById("reg_nombre").value,
            email: document.getElementById("reg_email").value,
            password: document.getElementById("reg_password").value
        };

        const estado = document.getElementById("estado-registro");

        try {
            const respuesta = await fetch(`${API_URL}/usuarios/registro`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();

            estado.textContent = resultado.mensaje || resultado.error;
            estado.className = respuesta.ok ? "mensaje-estado exito" : "mensaje-estado error";

            if (respuesta.ok) {
                formulario.reset();
                setTimeout(() => { window.location.href = "login.html"; }, 1200);
            }
        } catch (error) {
            estado.textContent = "No se pudo completar el registro.";
            estado.className = "mensaje-estado error";
        }
    });
}

// FORMULARIO DE LOGIN
function iniciarFormularioLogin() {
    const formulario = document.getElementById("form-login");
    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const datos = {
            email: document.getElementById("login_email").value,
            password: document.getElementById("login_password").value
        };

        const estado = document.getElementById("estado-login");

        try {
            const respuesta = await fetch(`${API_URL}/usuarios/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();

            estado.textContent = resultado.mensaje || resultado.error;
            estado.className = respuesta.ok ? "mensaje-estado exito" : "mensaje-estado error";

            if (respuesta.ok) {
                guardarUsuario(resultado.usuario);
                setTimeout(() => { window.location.href = "perfil.html"; }, 800);
            }
        } catch (error) {
            estado.textContent = "No se pudo iniciar sesion.";
            estado.className = "mensaje-estado error";
        }
    });
}

// PAGINA DE PERFIL: datos del usuario, subir foto y "mis ositos"
function cargarPerfil() {
    const contenedor = document.getElementById("perfil-datos");
    if (!contenedor) return; // solo se ejecuta en perfil.html

    const usuario = obtenerUsuario();

    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    const foto = usuario.foto_perfil ? `http://127.0.0.1:5000${usuario.foto_perfil}` : AVATAR_DEFECTO;

    document.getElementById("perfil-foto").src = foto;
    document.getElementById("perfil-nombre").textContent = usuario.nombre;
    document.getElementById("perfil-email").textContent = usuario.email;

    cargarMisOsitos(usuario.id);
}

function iniciarFormularioFoto() {
    const formulario = document.getElementById("form-foto");
    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const usuario = obtenerUsuario();
        const input = document.getElementById("input-foto");
        const estado = document.getElementById("estado-foto");

        if (!usuario) {
            window.location.href = "login.html";
            return;
        }
        if (!input.files[0]) {
            estado.textContent = "Selecciona una imagen primero";
            estado.className = "mensaje-estado error";
            return;
        }

        const datosFormulario = new FormData();
        datosFormulario.append("usuario_id", usuario.id);
        datosFormulario.append("foto", input.files[0]);

        try {
            const respuesta = await fetch(`${API_URL}/usuarios/foto`, {
                method: "POST",
                body: datosFormulario
            });
            const resultado = await respuesta.json();

            estado.textContent = resultado.mensaje || resultado.error;
            estado.className = respuesta.ok ? "mensaje-estado exito" : "mensaje-estado error";

            if (respuesta.ok) {
                usuario.foto_perfil = resultado.foto_perfil;
                guardarUsuario(usuario);
                document.getElementById("perfil-foto").src = `http://127.0.0.1:5000${resultado.foto_perfil}`;
            }
        } catch (error) {
            estado.textContent = "No se pudo subir la foto.";
            estado.className = "mensaje-estado error";
        }
    });
}

// MIS OSITOS PERSONALIZADOS (listar, editar y eliminar)
async function cargarMisOsitos(usuarioId) {
    const contenedor = document.getElementById("mis-ositos");
    if (!contenedor) return;

    try {
        const respuesta = await fetch(`${API_URL}/personalizaciones/mias?usuario_id=${usuarioId}`);
        const ositos = await respuesta.json();

        if (ositos.length === 0) {
            contenedor.innerHTML = `<p class="mensaje-vacio">Aun no has creado ningun osito. <a href="personaliza.html" style="color:var(--marron-boton); font-weight:600;">Crea el primero aqui</a>.</p>`;
            return;
        }

        contenedor.innerHTML = "";
        ositos.forEach((osito) => {
            const tarjeta = document.createElement("div");
            tarjeta.className = "card-producto";
            tarjeta.dataset.id = osito.id;
            tarjeta.innerHTML = tarjetaOsitoHTML(osito);
            contenedor.appendChild(tarjeta);
        });

        contenedor.querySelectorAll(".btn-eliminar").forEach((boton) => {
            boton.addEventListener("click", () => eliminarOsito(boton.dataset.id, usuarioId));
        });
        contenedor.querySelectorAll(".btn-editar").forEach((boton) => {
            boton.addEventListener("click", () => mostrarFormularioEdicion(boton.dataset.id, usuarioId));
        });
    } catch (error) {
        contenedor.innerHTML = "<p class='mensaje-vacio'>No se pudieron cargar tus ositos.</p>";
        console.error("Error al cargar mis ositos:", error);
    }
}

function tarjetaOsitoHTML(osito) {
    return `
        <div class="card-img bg-clasico">
            <img src="assets/osito.svg" alt="${osito.nombre_osito}">
        </div>
        <div class="card-info">
            <span class="tag">${osito.color_pelaje ? osito.color_pelaje.toUpperCase() : ""}</span>
            <h3>${osito.nombre_osito}</h3>
            <p style="color:var(--texto-gris); font-size:0.9rem;">Ropa: ${osito.color_ropa || "-"} - Accesorio: ${osito.accesorio || "Ninguno"}</p>
            <div class="card-acciones">
                <button class="btn-editar" data-id="${osito.id}">Editar</button>
                <button class="btn-eliminar" data-id="${osito.id}">Eliminar</button>
            </div>
        </div>
    `;
}

async function eliminarOsito(id, usuarioId) {
    const confirmado = confirm("¿Seguro que quieres eliminar este osito?");
    if (!confirmado) return;

    try {
        await fetch(`${API_URL}/personalizaciones/${id}?usuario_id=${usuarioId}`, { method: "DELETE" });
        cargarMisOsitos(usuarioId);
    } catch (error) {
        console.error("Error al eliminar el osito:", error);
    }
}

async function mostrarFormularioEdicion(id, usuarioId) {
    const respuesta = await fetch(`${API_URL}/personalizaciones/mias?usuario_id=${usuarioId}`);
    const ositos = await respuesta.json();
    const osito = ositos.find((o) => o.id == id);
    if (!osito) return;

    const tarjeta = document.querySelector(`.card-producto[data-id="${id}"]`);

    tarjeta.innerHTML = `
        <div class="card-info">
            <div class="campo">
                <label>Nombre del osito</label>
                <input type="text" id="editar-nombre-${id}" value="${osito.nombre_osito}">
            </div>
            <div class="campo">
                <label>Color de pelaje</label>
                <input type="text" id="editar-pelaje-${id}" value="${osito.color_pelaje || ""}">
            </div>
            <div class="campo">
                <label>Color de ropa</label>
                <input type="text" id="editar-ropa-${id}" value="${osito.color_ropa || ""}">
            </div>
            <div class="campo">
                <label>Accesorio</label>
                <input type="text" id="editar-accesorio-${id}" value="${osito.accesorio || ""}">
            </div>
            <div class="campo">
                <label>Mensaje</label>
                <textarea id="editar-mensaje-${id}">${osito.mensaje || ""}</textarea>
            </div>
            <div class="card-acciones">
                <button class="btn-editar" id="guardar-${id}">Guardar</button>
                <button class="btn-eliminar" id="cancelar-${id}">Cancelar</button>
            </div>
        </div>
    `;

    document.getElementById(`cancelar-${id}`).addEventListener("click", () => cargarMisOsitos(usuarioId));

    document.getElementById(`guardar-${id}`).addEventListener("click", async () => {
        const datos = {
            usuario_id: usuarioId,
            nombre_osito: document.getElementById(`editar-nombre-${id}`).value,
            color_pelaje: document.getElementById(`editar-pelaje-${id}`).value,
            color_ropa: document.getElementById(`editar-ropa-${id}`).value,
            accesorio: document.getElementById(`editar-accesorio-${id}`).value,
            mensaje: document.getElementById(`editar-mensaje-${id}`).value
        };

        await fetch(`${API_URL}/personalizaciones/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        cargarMisOsitos(usuarioId);
    });
}

// INICIO: se ejecuta cuando el HTML termina de cargar
document.addEventListener("DOMContentLoaded", () => {
    iniciarMenu();
    mostrarEstadoSesion();
    cargarCatalogo();
    cargarCarrito();
    iniciarFormularioContacto();
    iniciarFormularioPersonaliza();
    iniciarFormularioRegistro();
    iniciarFormularioLogin();
    cargarPerfil();
    iniciarFormularioFoto();
    iniciarBotonLogout();
});
