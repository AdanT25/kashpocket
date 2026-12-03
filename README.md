# KashPocket

Sistema web de gestión de finanzas personales y ahorro con el **método de sobres**.
Permite registrar ingresos y gastos, organizar el dinero en sobres virtuales con meta
y ver un resumen visual con alertas tipo semáforo.

**Autor:** Braulio Adan Torres Enriquez (22490366)
**Materia:** Programación Web

## Funcionalidades

- Registro e inicio de sesión con autenticación **JWT**; cada usuario solo ve su información.
- **Cuentas** (billeteras virtuales): crear, consultar, editar y eliminar.
- **Movimientos**: ingresos y gastos con categoría, cuenta y sobre opcional (CRUD completo).
- **Sobres**: presupuestos y metas de ahorro con barra de progreso; se marcan *Completado* al llegar a su meta.
- **Validaciones**: el sistema impide saldos negativos e inconsistencias en los registros.
- **Resumen (Dashboard)**: saldo total, ingresos y gastos del mes, gráfica de dona por categoría,
  últimos movimientos y **semáforo** (verde, ámbar, rojo) en cada sobre.
- **Panel de administrador**: gestión de usuarios (suspender, reactivar, eliminar) y categorías del sistema.
- Interfaz responsiva (sidebar en escritorio, barra inferior en celular) con animaciones de
  contadores, barras de progreso y vibración al rechazar un gasto.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | React, Vite, React Router, Axios, Recharts, lucide-react |
| Backend | Node.js, Express, JWT, bcrypt |
| Base de datos | MySQL (en Docker) |

## Cómo funciona el sistema (qué se levanta)

KashPocket tiene **tres partes que corren por separado**. Para usarlo deben estar las tres encendidas:

| # | Parte | Dónde se ejecuta | Dirección |
|---|---|---|---|
| 1 | Base de datos MySQL | Contenedor Docker `kashpocket-db` | (interna, la usa el backend) |
| 2 | Backend (API REST) | Carpeta `backend/` | http://localhost:3000 |
| 3 | Frontend (la aplicación) | Carpeta `frontend/` | **http://localhost:5173** |

> **La aplicación se usa en http://localhost:5173.**
> El puerto 3000 es solo la API (`/api/...`) y muestra una vista sencilla de prueba;
> no es la aplicación final.

Se necesitan **tres terminales** (o dos, si MySQL ya está corriendo): una para el backend
y otra para el frontend.

## Estructura del proyecto

```
KashPocket/
├── backend/
│   ├── public/              # Vista sencilla de prueba (HTML)
│   ├── src/
│   │   ├── config/db.js     # Conexión a MySQL
│   │   ├── controllers/     # Lógica de cada módulo
│   │   ├── middlewares/     # auth.js (verificación de JWT y roles)
│   │   ├── routes/          # auth, cuentas, categorias, sobres,
│   │   │                    # transacciones, dashboard, admin
│   │   └── app.js           # Configuración de Express y rutas
│   ├── .env.example         # Plantilla de variables de entorno
│   └── package.json
├── database/                # Scripts SQL (tablas y categorías iniciales)
├── frontend/
│   ├── public/              # logo.png, logo-icon.png, favicon.png
│   ├── src/
│   │   ├── components/      # AnimatedNumber, Barra, MovimientoModal
│   │   ├── pages/           # Login, Registro, Dashboard, Cuentas,
│   │   │                    # Sobres, Transacciones, Admin
│   │   ├── api.js           # Cliente Axios con token JWT
│   │   ├── AuthContext.jsx  # Estado de sesión
│   │   ├── ProtectedRoute.jsx / AdminRoute.jsx
│   │   ├── Layout.jsx       # Sidebar y modal de nuevo movimiento
│   │   ├── utils.js         # Formato de dinero
│   │   ├── App.jsx          # Rutas
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js       # Proxy /api -> http://localhost:3000
└── README.md
```

## Qué incluye el repositorio (y qué no)

**Se entrega:** `backend/` (sin `node_modules` ni `.env`), `frontend/` (sin `node_modules`),
`database/` con los scripts SQL, y este `README.md`.

**No se entrega** (se genera en cada equipo):

- `node_modules/` de backend y frontend → se crea con `npm install`.
- `backend/.env` → se crea copiando `backend/.env.example` (contiene contraseñas y el secreto JWT).
- Los datos de MySQL → se crean con los scripts de `database/`.

## Requisitos

- Node.js 18 o superior
- Docker Desktop
- Git

## Instalación y ejecución

### 1. Base de datos (MySQL en Docker)

**Si el contenedor `kashpocket-db` ya existe**, solo inícialo:

```bash
docker start kashpocket-db
```

**Si no existe** (primera vez en el equipo), créalo con la misma contraseña y puerto
que pondrás en `backend/.env`:

```bash
docker run --name kashpocket-db -e MYSQL_ROOT_PASSWORD=TU_CONTRASEÑA -e MYSQL_DATABASE=kashpocket -p 3306:3306 -d mysql:8
```

Espera unos segundos a que MySQL arranque y luego carga las tablas y categorías iniciales
con los scripts de la carpeta `database/` (si hay varios, ejecútalos en orden):

```bash
docker cp database/NOMBRE_DEL_SCRIPT.sql kashpocket-db:/tmp/script.sql
docker exec -it kashpocket-db mysql -u root -p kashpocket -e "source /tmp/script.sql"
```

Se pedirá la contraseña de root. Para comprobar que todo quedó bien:

```bash
docker exec -it kashpocket-db mysql -u root -p -e "SHOW TABLES FROM kashpocket;"
```

Deben aparecer las tablas `usuarios`, `cuentas`, `categorias`, `sobres` y `transacciones`.

### 2. Backend (puerto 3000)

```bash
cd backend
npm install
```

Crea el archivo `.env` a partir de la plantilla y completa los valores (conexión a MySQL
y secreto del JWT; la contraseña debe coincidir con la del contenedor):

```bash
copy .env.example .env      # Windows
# cp .env.example .env      # Linux / macOS
```

Inicia el servidor:

```bash
npm start
```

Verifica que la API y la base de datos estén conectadas abriendo
http://localhost:3000/api/health: debe responder `db: true`.

### 3. Frontend (puerto 5173)

En **otra terminal**, con el backend ya encendido:

```bash
cd frontend
npm install
npm run dev
```

Abre **http://localhost:5173** y crea una cuenta desde "Regístrate".

El frontend envía las peticiones `/api` al backend mediante un proxy configurado en
`frontend/vite.config.js`, por eso el backend debe estar corriendo en el puerto 3000.

### 4. Crear el usuario administrador

Los usuarios se registran como clientes. Para tener acceso al panel de administración,
registra una cuenta desde la aplicación (por ejemplo `admin@kashpocket.com`) y conviértela
en administrador:

```bash
docker exec -it kashpocket-db mysql -u root -p -e "UPDATE kashpocket.usuarios SET rol='admin' WHERE correo='admin@kashpocket.com';"
```

Cierra sesión y vuelve a entrar: aparecerá la opción **Admin** en el menú.

Usuario de demostración usado durante el desarrollo (solo para pruebas):

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@kashpocket.com | hola1234 |

### Apagar todo

- Frontend y backend: `Ctrl + C` en cada terminal.
- Base de datos: `docker stop kashpocket-db`

## Solución de problemas

| Síntoma | Causa probable |
|---|---|
| `/api/health` responde `db: false` | El contenedor no está iniciado, o los datos de `backend/.env` no coinciden con los de MySQL |
| El frontend muestra errores de red o 500 | El backend no está corriendo en el puerto 3000 |
| "Port already in use" | Otro programa usa el puerto 3000, 5173 o 3306 |
| Pantalla sin estilos o sin logo | Falta `npm install` en `frontend` o se abrió otro puerto distinto al 5173 |
| No aparece la opción Admin | El usuario no tiene `rol = 'admin'`; ejecuta el paso 4 y vuelve a iniciar sesión |

## API

Todas las rutas llevan el prefijo `/api` y, salvo `auth`, requieren el encabezado
`Authorization: Bearer <token>`.

| Módulo | Rutas |
|---|---|
| Autenticación | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Cuentas | `GET /cuentas`, `POST /cuentas`, `PUT /cuentas/:id`, `DELETE /cuentas/:id` |
| Categorías | `GET /categorias`, `POST /categorias`, `PUT /categorias/:id`, `DELETE /categorias/:id` |
| Sobres | `GET /sobres`, `GET /sobres/:id`, `POST /sobres`, `PUT /sobres/:id`, `DELETE /sobres/:id` |
| Transacciones | `GET /transacciones`, `POST /transacciones`, `PUT /transacciones/:id`, `DELETE /transacciones/:id` |
| Dashboard | `GET /dashboard` |
| Administración | `GET /admin/estadisticas`, `GET /admin/usuarios`, `PATCH /admin/usuarios/:id/estado`, `DELETE /admin/usuarios/:id`, CRUD de `/admin/categorias` |

## Seguridad

- Las contraseñas se almacenan cifradas con hash; nunca en texto plano.
- El archivo `.env` no se sube al repositorio; usa `.env.example` como guía.
- Las rutas de administración validan el rol en el backend, no solo en la interfaz.
- Un administrador no puede suspender su propia cuenta.