//Aqui se cargan las variables de entorno del archivo .env
require('dotenv').config()

const cors = require('cors')

//Express para el servidor y Mongoose para conectar con MongoDb
const express = require('express')
const mongoose = require('mongoose')
const pedidoRoutes =  require('./routes/pedidoRoutes')

const app = express()

//Permite leer el cuerpo de las peticiones con el formato JSON
app.use(cors())
app.use(express.json())

//Las rutas de la API
app.use('/productos', require('./routes/productoRoutes'))
app.use('/auth', require('./routes/authRoutes'))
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
