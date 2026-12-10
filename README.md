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
| Base de datos | MySQL 8 (en Docker) |

## Cómo funciona el sistema (qué se levanta)

KashPocket tiene **tres partes que corren por separado**. Para usarlo deben estar las tres encendidas:

| # | Parte | Dónde se ejecuta | Dirección |
|---|---|---|---|
| 1 | Base de datos MySQL | Contenedor Docker `kashpocket-db` | localhost:3308 (la usa el backend) |
| 2 | Backend (API REST) | Carpeta `backend/` | http://localhost:3000 |
| 3 | Frontend (la aplicación) | Carpeta `frontend/` | **http://localhost:5173** |

> **La aplicación se usa en http://localhost:5173.**
> El puerto 3000 es solo la API (`/api/...`) y muestra una vista sencilla de prueba;
> no es la aplicación final.

## Requisitos

Instalados y, en el caso de Docker, **abierto y en ejecución**:

- [Node.js](https://nodejs.org) 18 o superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git (o el proyecto descomprimido desde el `.zip`)

## Valores del entorno de demostración

Para que todo funcione copiando y pegando, **este proyecto usa estos valores fijos**
(son solo para demostración y evaluación; no son datos reales):

| Dato | Valor |
|---|---|
| Nombre del contenedor | `kashpocket-db` |
| Usuario de MySQL | `root` |
| Contraseña de MySQL | `kashpocket123` |
| Base de datos | `kashpocket` |
| Puerto de MySQL en tu equipo | `3308` |

El archivo `backend/.env.example` ya incluye estos mismos valores, de modo que no hay
que cambiar nada para ejecutar el proyecto.

## Instalación y ejecución paso a paso

Todos los comandos se escriben en una terminal (PowerShell en Windows). Los pasos 2 en adelante
se ejecutan **dentro de la carpeta del proyecto** (la que contiene `backend`, `frontend` y `database`).

### Paso 1. Crear la base de datos (MySQL en Docker)

**1.1 Crear el contenedor** (solo la primera vez; es un único comando, pégalo completo en una línea):

```bash
docker run --name kashpocket-db -e MYSQL_ROOT_PASSWORD=kashpocket123 -e MYSQL_DATABASE=kashpocket -p 3308:3306 -d mysql:8
```

Qué hace cada parte:

| Parte | Significado |
|---|---|
| `--name kashpocket-db` | Nombre que se le da al contenedor |
| `-e MYSQL_ROOT_PASSWORD=kashpocket123` | Define la contraseña del usuario `root` |
| `-e MYSQL_DATABASE=kashpocket` | Crea automáticamente la base de datos `kashpocket` |
| `-p 3308:3306` | Conecta el puerto 3308 de tu equipo con el 3306 interno de MySQL |
| `-d` | Lo ejecuta en segundo plano |
| `mysql:8` | Imagen de MySQL versión 8 (se descarga sola la primera vez; puede tardar unos minutos) |

**1.2 Esperar a que MySQL esté listo.** Tarda entre 20 y 60 segundos en arrancar. Ejecuta este comando
hasta que responda `mysqld is alive`:

```bash
docker exec kashpocket-db mysqladmin ping -u root -pkashpocket123
```

**1.3 Cargar las tablas y las categorías iniciales** con el script `database/database.sql`:

```bash
docker cp database/database.sql kashpocket-db:/tmp/database.sql
docker exec -i kashpocket-db mysql -u root -pkashpocket123 kashpocket -e "source /tmp/database.sql"
```

El primer comando copia el script dentro del contenedor y el segundo lo ejecuta sobre la
base `kashpocket`. Es normal que aparezca el aviso *"Using a password on the command line
interface can be insecure"*: no es un error.

**1.4 Comprobar que quedó bien** (deben aparecer 5 tablas: `categorias`, `cuentas`, `sobres`,
`transacciones` y `usuarios`):

```bash
docker exec -i kashpocket-db mysql -u root -pkashpocket123 -e "SHOW TABLES FROM kashpocket;"
```

> **Usos posteriores:** si apagaste el equipo o el contenedor, no vuelvas a crearlo; solo ejecuta
> `docker start kashpocket-db`.

### Paso 2. Backend (puerto 3000)

Abre una terminal y ejecuta:

```bash
cd backend
npm install
```

Crea el archivo de configuración `.env` copiando la plantilla (ya trae los valores de la
tabla de arriba):

```bash
copy .env.example .env      # Windows
# cp .env.example .env      # Linux / macOS
```

Inicia el servidor y **déjalo abierto**:

```bash
npm start
```

Comprobación: abre http://localhost:3000/api/health en el navegador; debe responder `db: true`.

### Paso 3. Frontend (puerto 5173)

Abre **otra terminal**, con el backend todavía en ejecución:

```bash
cd frontend
npm install
npm run dev
```

Abre **http://localhost:5173**, pulsa "Regístrate" y crea una cuenta. El frontend envía las
peticiones `/api` al backend mediante un proxy (configurado en `frontend/vite.config.js`),
por eso el backend debe estar corriendo en el puerto 3000.

### Paso 4. Crear el usuario administrador (opcional)

Todos los usuarios se registran como clientes. Para probar el panel de administración:

1. Regístrate en la aplicación con el correo `admin@kashpocket.com`.
2. Conviértelo en administrador con este comando:

```bash
docker exec -i kashpocket-db mysql -u root -pkashpocket123 -e "UPDATE kashpocket.usuarios SET rol='admin' WHERE correo='admin@kashpocket.com';"
```

3. Cierra sesión y vuelve a entrar: aparecerá la opción **Admin** en el menú.

### Apagar todo

- Frontend y backend: `Ctrl + C` en cada terminal.
- Base de datos: `docker stop kashpocket-db`

### Empezar de cero (opcional)

Para borrar la base de datos y repetir la instalación desde el paso 1:

```bash
docker rm -f kashpocket-db
```

## Si prefieres no usar Docker

Puedes usar un MySQL 8 instalado en tu equipo: crea una base llamada `kashpocket`, ejecuta
en ella el contenido de `database/database.sql` y ajusta en `backend/.env` el puerto,
el usuario y la contraseña de tu MySQL. El resto de los pasos (2 y 3) es igual.

## Solución de problemas

| Síntoma | Causa probable y solución |
|---|---|
| `error during connect` o Docker no responde | Docker Desktop no está abierto; ábrelo y espera a que inicie |
| `container name "/kashpocket-db" is already in use` | El contenedor ya existe. Usa `docker start kashpocket-db`, o `docker rm -f kashpocket-db` para recrearlo |
| `port is already allocated` (3308) | Otro programa usa ese puerto; ciérralo o cambia el puerto en el comando y en `backend/.env` |
| `ERROR 2002` o `Can't connect to MySQL` al cargar el script | MySQL aún está arrancando; repite el paso 1.2 hasta ver `mysqld is alive` |
| `/api/health` responde `db: false` | El contenedor no está iniciado o los datos de `backend/.env` no coinciden con la tabla de valores |
| `Access denied for user 'root'` | La contraseña del `.env` no es `kashpocket123`, o el contenedor se creó con otra |
| El frontend muestra errores de red o 500 | El backend no está corriendo en el puerto 3000 |
| Puerto 3000 o 5173 ocupado | Otro programa lo usa; ciérralo e inténtalo de nuevo |
| No aparece la opción Admin | El usuario no tiene `rol = 'admin'`; ejecuta el paso 4 y vuelve a iniciar sesión |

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
│   ├── .env.example         # Plantilla de variables de entorno (valores de demostración)
│   └── package.json
├── database/
│   └── database.sql         # Tablas y categorías iniciales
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

**No se incluyen** (se generan en cada equipo): `node_modules/` (con `npm install`),
`backend/.env` (con la copia de `.env.example`) y los datos de MySQL (con `database.sql`).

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

- Las contraseñas de los usuarios se almacenan cifradas con hash; nunca en texto plano.
- El archivo `.env` real no se sube al repositorio. El `.env.example` solo contiene valores
  de demostración; en un entorno real se usarían contraseñas y un secreto JWT propios.
- Las rutas de administración validan el rol en el backend, no solo en la interfaz.
- Un administrador no puede suspender su propia cuenta.
