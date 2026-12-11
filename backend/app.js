//Aqui se cargan las variables de entorno del archivo  .env
require('dotenv').config()

//Express para el servidor, Mongoose para conectar con MongoDB y cors para permitir las peticiones del frontend
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

//Aqui se importan las rutas de la API
const productoRoutes = require('./routes/productoRoutes')
const authRoutes = require('./routes/authRoutes')
const pedidoRoutes = require('./routes/pedidoRoutes')

const app = express()

//Permite las peticiones del frontend y leer el cuerpo de las peticiones con el formato JSON
app.use(cors())
app.use(express.json())

//Las rutas de la API
app.use('/productos', productoRoutes)
app.use('/auth', authRoutes)
app.use('/pedidos', pedidoRoutes)

//Conectar con MongoDB y iniciar el servidor
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB')
        const PORT = process.env.PORT || 3000
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`)
        })
    })
    .catch(error => {
        console.error('Error al conectar con MongoDB:', error.message)
    })
