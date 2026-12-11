const mongoose = require('mongoose') 

//Este es el esquema del pedido con el usuario que lo hizo, productos (con nombre, precio y cantidad), total, estado y fecha
const pedidoSchema = new mongoose.Schema({
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true},
    items: [{
        producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true},
        nombre: { type: String, required: true },
        precio: { type: Number, required: true },
        cantidad: { type: Number, required: true, min: 1 }
    }],
    total: { type: Number, required: true, min: 0 },
    estado: { type: String, enum: ['pendiente', 'enviado', 'entregado'], default: 'pendiente' },
    fecha: { type: Date, default: Date.now }
})
//Aqui se exporta el modelo para poder usarlo en los controladores
module.exports = mongoose.model('Pedido', pedidoSchema)
