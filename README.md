# Proyecto Final, mi tienda online

Tienda en linea es una aplicación web de comercio electrónico que te permite consultar productos, registrarse, iniciar sesión, agregar artículos al carrito y realizar pedidos. También cuenta con un panel administrativo para gestionar productos y pedidos.

# Tecnologías utilizadas fueron las siguientes:

- HTML, CSS y JavaScript.

- Node.js y Express.

- MongoDB y Mongoose.

- Arquitectura MVC.

- JWT para autenticación.

- bcryptjs para cifrado de contraseñas.

# Proceso de instalación

1. Instalar Node.js.

2. Abrir una terminal en la carpeta backend.

3. Instalar las dependencias con "npm install"

4. Crear un archivo .env utilizando como referencia .env.example.

5. Configurar MONGODB_URI, PORT y JWT_SECRET.

## Cómo ejecutar

Crear los datos iniciales:

npm run seed

Iniciar el servidor:

npm run dev

Se debe abrir el frontend/index.html mediante Live Server en Visual Studio Code.

# Credenciales de prueba

Para el administrador:

Correo: admin@tienda.com

Contraseña: Admin123!

Para el cliente:

Correo: cliente@tienda.com

Contraseña: Cliente123!

```bash
npm install
npm start
```

El servidor corre en http://localhost:3000

## Endpoints

| Método | Ruta                    | Acceso             |
|--------|-------------------------|--------------------|
| POST   | /auth/registro          | Público            |
| POST   | /auth/login             | Público            |
| GET    | /productos              | Público            |
| GET    | /productos/:id          | Público            |
| POST   | /productos              | Administrador      |
| PUT    | /productos/:id          | Administrador      |
| DELETE | /productos/:id          | Administrador      |
| POST   | /pedidos                | Cliente autenticado|
| GET    | /pedidos/mis-pedidos    | Cliente autenticado|
| GET    | /pedidos                | Administrador      |
| PUT    | /pedidos/:id/estado     | Administrador      |

# ¿Cómo fue la división del trabajo?

Dado que por confirmacion de una pregunta que realizo una estudiante en uno de los encuentros virtuales sobre si esta actividad final se podria realizar individual, pues de ese entonces planee realizarlo de esa manera, asi que en cuanto a la división yo me encargue de todo, como el desarrollo del backend, implementacion del frontend, diseño, documentación, etc.

# Seguridad

La seguridad de la tienda se basa en las contraseñas que se almacenan cifradas mediante bcryptjs, tambien de Las rutas protegidas que utilizan JWT y validación de roles. Además de los datos de conexión que se gestionan mediante variables de entorno.