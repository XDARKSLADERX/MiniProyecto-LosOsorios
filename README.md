# Los Ositos - Tienda de peluches personalizados

Proyecto de venta de ositos de peluche personalizados, con perfil de usuario
(foto de perfil y diseños guardados), en el estilo visual de "Los Osorios"
(crema + café + verde, tarjetas de catálogo, banner degradado).

## Tecnologías usadas

- **Frontend:** HTML, CSS y JavaScript puro (sin frameworks)
- **Backend:** Node.js con Express (API REST) — código simple, sin librerías avanzadas
- **Base de datos:** MySQL

### Cómo se maneja el "login" (version simple)

En lugar de usar sesiones con cookies, cuando el usuario inicia sesión el
backend le devuelve sus datos y el frontend los guarda en el navegador con
`localStorage`. Despues, cada vez que el frontend necesita hacer algo que
requiere estar logueado (guardar un osito, subir una foto), simplemente
manda el `usuario_id` junto con la peticion. Es un enfoque mas facil de
entender que las sesiones, aunque en un proyecto real de produccion lo
ideal seria usar JWT o sesiones con cookies.

## Estructura del proyecto

```
proyecto-ositos/
│
├── frontend/
│   ├── index.html          -> Página de inicio (con sección "¿Cómo funciona?")
│   ├── nosotros.html       -> Quiénes somos
│   ├── catalogo.html       -> Catálogo (agregar productos al carrito)
│   ├── personaliza.html    -> Crear un osito personalizado (requiere login)
│   ├── perfil.html         -> Perfil: foto + "mis ositos" (editar/eliminar)
│   ├── carrito.html        -> Carrito de compras (requiere login)
│   ├── contacto.html       -> Formulario de contacto
│   ├── login.html          -> Inicio de sesión
│   ├── registro.html       -> Registro de usuario
│   ├── css/style.css       -> Estilos generales (responsive)
│   ├── js/main.js          -> Lógica y llamadas a la API (fetch)
│   └── assets/              -> osito.svg y avatar-default.svg
│
├── backend/
│   ├── server.js               -> Punto de entrada del servidor Express
│   ├── db.js                   -> Conexión a MySQL (mysql2)
│   ├── package.json            -> Dependencias del backend
│   ├── middleware/
│   │   └── upload.js           -> Configuración de Multer (fotos de perfil)
│   ├── routes/
│   │   ├── usuarios.js         -> Registro, login, ver usuario, subir foto
│   │   ├── productos.js        -> Catálogo
│   │   ├── categorias.js       -> Categorías
│   │   ├── personalizaciones.js-> Crear, listar, editar y eliminar "mis ositos"
│   │   ├── carrito.js          -> Agregar, ver, actualizar y eliminar del carrito
│   │   └── contacto.js         -> Mensajes de contacto
│   └── uploads/perfiles/       -> Aquí se guardan las fotos subidas
│
└── database/
    └── schema.sql              -> Script para crear la base de datos y tablas
```

## Cómo instalar y correr el proyecto (paso a paso)

### 1. Crear la base de datos

Abre MySQL (Workbench o consola) y ejecuta el archivo:

```
database/schema.sql
```

Esto crea la base de datos `tienda_ositos`, sus tablas (incluida la columna
`foto_perfil` en `usuarios`) y algunos productos de ejemplo.

### 2. Configurar el backend

Entra a la carpeta `backend`:

```bash
cd backend
npm install
```

Abre `db.js` y coloca tu usuario y contraseña reales de MySQL.

Ejecuta el servidor:

```bash
npm start
```

El servidor quedará corriendo en: `http://127.0.0.1:5000`

### 3. Abrir el frontend

Abre la carpeta `frontend` con la extensión **Live Server** de VS Code
(clic derecho en `index.html` -> "Open with Live Server").

## Flujo de usuario

1. El usuario se registra en `registro.html`.
2. Inicia sesión en `login.html` (sus datos quedan guardados en `localStorage`).
3. En el header, el botón "Ingresar" cambia automáticamente por su avatar.
4. En `personaliza.html` puede crear diseños de ositos (nombre, color de
   pelaje, color de ropa, accesorio y mensaje). Si no ha iniciado sesión,
   se le pide que inicie sesión primero.
5. En `perfil.html` puede subir/cambiar su foto de perfil y ver todos los
   ositos que ha personalizado.

## Rutas de la API (backend)

| Método | Ruta                              | Descripción                              |
|--------|------------------------------------|--------------------------------------------|
| GET    | /api/productos                     | Lista todos los productos                  |
| GET    | /api/productos?categoria_id=1      | Filtra productos por categoría             |
| GET    | /api/categorias                    | Lista las categorías                       |
| POST   | /api/contacto                      | Guarda un mensaje de contacto              |
| POST   | /api/usuarios/registro             | Registra un nuevo usuario                  |
| POST   | /api/usuarios/login                | Inicia sesión (devuelve datos del usuario) |
| GET    | /api/usuarios/:id                  | Trae los datos de un usuario               |
| POST   | /api/usuarios/foto                 | Sube/cambia la foto de perfil              |
| POST   | /api/personalizaciones             | Crea un osito (necesita usuario_id)        |
| GET    | /api/personalizaciones/mias        | Lista los ositos de un usuario (?usuario_id=)|
| PUT    | /api/personalizaciones/:id         | Edita un osito (verifica que sea del usuario)|
| DELETE | /api/personalizaciones/:id         | Elimina un osito (?usuario_id=)            |
| POST   | /api/carrito                       | Agrega un producto al carrito              |
| GET    | /api/carrito/mio                   | Lista el carrito de un usuario (?usuario_id=)|
| PUT    | /api/carrito/:id                   | Cambia la cantidad de un producto          |
| DELETE | /api/carrito/:id                   | Elimina un producto del carrito            |

## Notas

- El carrito y "mis ositos" solo se pueden usar con sesión iniciada. El
  ícono del carrito en el header solo aparece cuando hay un usuario logueado.
- Cuando el usuario inicia sesión, en el header se muestra su foto de
  perfil junto a su nombre (en vez del botón "Ingresar").
- Los botones "Editar" y "Eliminar" en `perfil.html` permiten modificar o
  borrar cualquier osito personalizado que el usuario haya creado.
- El código está comentado en español y escrito lo más simple posible:
  sin sesiones, sin librerías de encriptación externas (se usa el módulo
  `crypto` que ya trae Node), sin patrones avanzados.
- Las fotos de perfil se guardan en `backend/uploads/perfiles` y se ven
  desde `http://127.0.0.1:5000/uploads/perfiles/...`.
- Todo el sitio es responsive: el menú se convierte en hamburguesa en
  pantallas pequeñas y las tarjetas se acomodan en columnas según el
  tamaño de pantalla.
