const mongoose = require('mongoose')

//Este es el esquema del usuario que contiene nombre, email unico, contraseña (encriptada), rol y fecha de registro
const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        enum: ['cliente', 'admin'],
        default: 'cliente'
    },
    fechaRegistro: {
        type: Date,
        default: Date.now
    }
})

//Aqui se exporta el modelo para usarlo en los controladores
module.exports = mongoose.model('Usuario', usuarioSchema)
