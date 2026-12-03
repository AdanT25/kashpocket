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

## Estructura del proyecto

```
KashPocket/
├── backend/
│   ├── public/              # Vista sencilla (HTML) servida por Express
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

## Requisitos

- Node.js 18 o superior
- Docker (para MySQL)
- Git

## Instalación y ejecución

### 1. Base de datos

Con el contenedor `kashpocket-db` ya creado:

```bash
docker start kashpocket-db
```

Ejecuta los scripts de la carpeta `database/` para crear las tablas y cargar las
categorías del sistema.

### 2. Backend

```bash
cd backend
npm install
```

Copia `.env.example` a `.env` y completa los valores (conexión a MySQL y secreto del JWT):

```bash
copy .env.example .env      # Windows
# cp .env.example .env      # Linux / macOS
```

Inicia el servidor:

```bash
npm start
```

La API queda en `http://localhost:3000`. Verifica que `http://localhost:3000/api/health`
responda con `db: true`.

### 3. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`.

## Usuario de demostración (solo para pruebas)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@kashpocket.com | hola1234 |

Cualquier persona puede crear una cuenta de cliente desde la pantalla de registro.
Estas credenciales son únicamente para la evaluación del proyecto.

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
