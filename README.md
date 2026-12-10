# Práctica 8- API de productos con MVC y JWT

## Cómo ejecutar

```bash
npm install
npm start
```

El servidor corre en http://localhost:3000

## Endpoints

| Método | Ruta              | Acceso             |
|--------|-------------------|--------------------|
| POST   | /auth/registro    | Público            |
| POST   | /auth/login       | Público            |
| GET    | /productos        | Público            |
| GET    | /productos/:id    | Público            |
| POST   | /productos        | Se requiere token  |
| PUT    | /productos/:id    | Se requiere token  |
| DELETE | /productos/:id    | Se requiere token  |
