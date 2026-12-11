# 🌍 WorldWander

Red social de viajes: crea tus viajes, publica fotos de cada parada con su ubicación, míralas en un mapa y comenta las aventuras de otros viajeros.

### ▶️ [Ver la demo](https://worldwander.onrender.com)

> La demo está en el plan gratuito de Render: si nadie la ha usado en un rato, **la primera carga tarda alrededor de un minuto** mientras el servidor arranca. Después va con normalidad.

**Cuenta de prueba**, para entrar sin registrarte:

| Email | Contraseña |
|---|---|
| `ana@gmail.com` | `1234` |

También puedes crear tu propia cuenta desde la pantalla de registro.

---

## ✨ Funcionalidades

- **Registro e inicio de sesión** con email y contraseña (Passport, contraseñas cifradas con bcrypt).
- **Viajes:** crea, renombra y borra tus viajes.
- **Posts con foto y ubicación:** sube una foto (se guarda en Cloudinary), elige el lugar con el buscador de Mapbox y aparece como punto en el mapa del viaje.
- **Comentarios** en los posts de cualquier viajero.
- **Social:** todos los viajes de la comunidad y los usuarios con más viajes.
- **Perfiles:** tu perfil con tus viajes, perfiles públicos de otros usuarios y edición de nombre, email y foto.
- **Permisos:** solo el dueño de un viaje puede editarlo, borrarlo o añadirle posts.
- **Documentación de la API** con Swagger en [`/api-docs`](https://worldwander.onrender.com/api-docs).

## 🛠️ Tecnologías

| Área | Herramientas |
|---|---|
| Servidor | Node.js · Express · Handlebars (renderizado en servidor) |
| Base de datos | PostgreSQL · Prisma ORM |
| Autenticación | Passport (estrategia local) · express-session · bcrypt |
| Archivos | Multer · Cloudinary |
| Mapas | Mapbox GL JS |
| Documentación | Swagger (swagger-jsdoc + swagger-ui-express) |
| Despliegue | Render (servidor) · Neon (PostgreSQL) |

## 📁 Estructura

```
├── app.js            # Configuración de Express, sesión, Swagger y manejo de errores
├── routes/           # auth, user, trip, posts, comments
├── views/            # Plantillas Handlebars
├── config/           # Passport, Cloudinary y Multer
├── middleware/       # Autenticación y subida de imágenes
└── prisma/           # Esquema y migraciones de la base de datos
```

---

## 🚀 Ejecutarlo en local

Necesitas Node.js 18 o superior, una base de datos PostgreSQL y cuentas gratuitas de [Cloudinary](https://cloudinary.com) y [Mapbox](https://www.mapbox.com).

```bash
git clone https://github.com/ricardoyp/backend-proyect.git
cd backend-proyect
npm install
```

Crea un archivo `.env` en la raíz:

```
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/worldwander"
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
MAPBOX_API_KEY=
SESSION_SECRET=una_frase_larga_y_aleatoria
```

Crea las tablas y arranca:

```bash
npx prisma migrate deploy
npm run dev
```

La app queda en [http://localhost:3000](http://localhost:3000).

---

Hecho por [Ricardo Yáñez](https://github.com/ricardoyp).
