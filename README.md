# EduCampus — Sistema de Gestión de Cursos

Proyecto final de **Tecnologías Web II (SIS-215)** — Rubro asignado **N.º 3: Gestión de Cursos**
(administración de cursos, estudiantes e inscripciones).

**Autor:** Eduardo Marín Espinoza

**Aplicación desplegada:** https://educampus-gestion-cursos.vercel.app

---

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Enrutamiento | React Router v6 |
| Cliente HTTP | Axios (interceptores de request/response) |
| Backend | Funciones serverless de Vercel (Node + Express + TypeScript) |
| Autenticación | JWT HS256 (`jsonwebtoken`), contraseñas SHA-1 |
| Estilos | CSS propio con tokens de diseño (sin framework) |
| Despliegue | Vercel (frontend y API en el mismo proyecto) |

## Cuentas de demostración

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin` | `admin123` | Administrador | Ver, crear, modificar y eliminar registros |
| `invitado` | `invitado123` | Invitado | Solo visualizar registros |

## Estructura del proyecto

```
api/                      Backend serverless
  _lib/
    app.ts                Rutas REST (auth, cursos, estudiantes, inscripciones)
    auth.ts               Firma y verificación de JWT, middlewares de rol
    db.ts                 Almacén de datos sembrado
    validacion.ts         Validación de entradas del lado del servidor
    types.ts
  index.ts                Punto de entrada de la función en Vercel
  dev-server.ts           Servidor Express local (npm run dev:api)

src/
  assets/                 Ilustraciones SVG
  components/             Componentes reutilizables (Campo, Modal, Tabla, Seo…)
  context/                AuthContext y NotificacionContext
  hooks/                  useAuth, useNotificacion
  pages/                  Landing, Login, Catalogo, NoEncontrado
    admin/                Resumen, Cursos, Estudiantes, Inscripciones
  routes/                 AppRoutes, RutaProtegida, catálogo de rutas
  services/               http, authService, cursoService, estudianteService, inscripcionService
  styles/                 Tokens, componentes y layout
  types/                  Interfaces del dominio
  utils/                  Formato de moneda y fechas
```

## API REST

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/verify` | Autenticado |
| POST | `/api/auth/logout` | Autenticado |
| GET | `/api/cursos/publicos` | Público (landing) |
| GET | `/api/cursos` · `/api/cursos/:id` | admin + invitado |
| POST | `/api/cursos` | Solo admin |
| PUT | `/api/cursos/:id` | Solo admin |
| DELETE | `/api/cursos/:id` | Solo admin |
| GET | `/api/estudiantes` | admin + invitado |
| POST · PUT · DELETE | `/api/estudiantes[/:id]` | Solo admin |
| GET | `/api/inscripciones` | admin + invitado |
| POST · PUT · DELETE | `/api/inscripciones[/:id]` | Solo admin |

Las rutas de escritura responden **403** si el rol no es `admin` y **422** con un objeto
`errores` por campo cuando la validación falla.

## Ejecución local

```bash
npm install
npm run dev:api     # API Express en http://localhost:3001
npm run dev         # Frontend en http://localhost:5173
```

Vite redirige `/api` hacia el puerto 3001, de modo que el mismo código funciona
sin cambios en local y en Vercel.

```bash
npm run build       # Verificación de tipos + bundle de producción
```

## Nota sobre la persistencia

El almacén de datos (`api/_lib/db.ts`) vive en la memoria de la instancia serverless:
las operaciones de escritura son reales durante la sesión y los datos vuelven al estado
inicial cuando Vercel recicla la instancia por inactividad. Para persistencia definitiva
basta con sustituir ese módulo por un cliente de base de datos conservando la misma interfaz.
