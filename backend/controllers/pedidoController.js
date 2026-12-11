const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

//Aqui se crea el pedido (osea, el total se calcula con los precios de la base de datos, no con los del navegador)
exports.crearPedido = async (req, res) => {
    try {
        const {items} = req.body || {}
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({mensaje: 'El pedido debe contener productos'})
        }
        let total = 0
        const productosPedido = []

        //Se verifican los productos y las existencias
        for (const item of items) {
            if (!item.producto || !Number.isInteger(item.cantidad) || item.cantidad < 1) {
                return res.status(400).json({
                    mensaje: 'El producto o la cantidad es inválida'
                })
            }
            const producto = await Producto.findById(item.producto)
            if (!producto) {
                return res.status(404).json({mensaje: 'Uno de los productos no existe'})
            }
            if (producto.stock < item.cantidad) {
                return res.status(400).json({
                    mensaje: `El stock es insuficiente para ${producto.nombre}`
                })
            }
            productosPedido.push({
                producto: producto._id, nombre: producto.nombre, precio: producto.precio,
                cantidad: item.cantidad
            })
            total += producto.precio * item.cantidad
        }

        //Se descuentan las existencias de cada producto
        for (const item of productosPedido) {
            const producto = await Producto.findById(item.producto)
            producto.stock -= item.cantidad
            await producto.save()
        }

        const pedido = await Pedido.create({
            usuario: req.usuario.id, items: productosPedido, total
        })
        res.status(201).json({
            mensaje: 'El pedido fue creado correctamente', pedido
        })
    } catch (error) {
        //Si algun id de producto no tiene un formato valido, se responde 400
        if (error.name === 'CastError') {
            return res.status(400).json({mensaje: 'El id de uno de los productos no es valido'})
        }
        res.status(500).json({mensaje: 'Ocurrio un error al crear el pedido'})
    }
}

//Aqui se obtiene el historial del cliente que inicio sesion (solo ve sus propios pedidos)
exports.misPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find({usuario: req.usuario.id})
            .populate('items.producto', 'nombre imagen').sort({fecha: -1})
        res.json(pedidos)
    } catch (error) {
        res.status(500).json({mensaje: 'Ocurrio un error al obtener sus pedidos'})
    }
}

//Aqui se obtienen todos los pedidos (solo el administrador)
exports.obtenerPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate('usuario', 'nombre email').populate('items.producto', 'nombre imagen').sort({fecha: -1})
        res.json(pedidos)
    } catch (error) {
        res.status(500).json({mensaje: 'Ocurrio un error al obtener los pedidos'})
    }
}

//Aqui se actualiza el estado del pedido (solo el administrador)
exports.actualizarEstado = async (req, res) => {
    try {
        const {estado} = req.body || {}
        const estadosPermitidos = ['pendiente', 'enviado', 'entregado']
        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de pedido no válido'
            })
        }
        const pedido = await Pedido.findByIdAndUpdate(
            req.params.id,
            {estado},
            {new: true, runValidators: true}
        )
        if (!pedido) {
            return res.status(404).json({
                mensaje: 'El pedido no fue encontrado'
            })
        }

        res.json({
            mensaje: 'Estado actualizado correctamente',
            pedido
        })
    } catch (error) {
        res.status(400).json({mensaje: 'El Id del pedido no es valido'})
    }
}
