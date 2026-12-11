const mongoose = require('mongoose')

//Este es el esquema del producto donde todos los campos son obligatorios, el precio debe ser mayor que 0 y el stock un entero no negativo
const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true },
    precio: { type: Number, required: true, min: 0.01 },
    categoria: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, validate: {
        validator: Number.isInteger,
        message: 'El stock debe ser un número entero'
    } },
    imagen: { type: String, required: true },
    fechaCreacion: { type: Date, default: Date.now }
})
//Aqui se exporta el modelo para poder usarlo en los controladores
module.exports = mongoose.model('Producto', productoSchema)
