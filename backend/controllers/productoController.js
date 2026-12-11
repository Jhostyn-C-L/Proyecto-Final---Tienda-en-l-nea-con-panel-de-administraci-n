const Producto = require('../models/Producto')

//Aqui se obtienen los productos con busqueda y filtro
exports.obtenerProductos = async (req, res) => {
    try {
        const{buscar, categoria} = req.query
        const filtros = {}
        if (buscar) {
            filtros.$or = [
                {nombre: {$regex: buscar, $options: 'i'}},
                {descripcion: {$regex: buscar, $options: 'i'}}
            ] 
        }
        if (categoria) {
            filtros.categoria = categoria
        }

        const productos = await Producto.find(filtros).sort({fechaCreacion: -1})

        res.json(productos)
    } catch (error) {
        res.status(500).json({mensaje: 'Ocurrio un error al obtener productos'})
    }
}

//Aqui se obtienen un producto por su ID
exports.obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }
        res.json(producto)
    } catch (error) {
        res.status(500).json({mensaje: 'El Id no es valido'})
    }
}

//Esto es para la creacion del producto
exports.crearProducto = async (req, res) => {
    try {
        const producto = await Producto.create(req.body)
        res.status(201).json({
            mensaje: 'Producto creado correctamente', producto
        })/*
        if (!nombre || !descripcion || precio === undefined) {
            return res.status(400).json({mensaje: 'Todos los campos son obligatorios'})
        }
        const producto = await Producto.create({nombre, descripcion, precio})
        */
    } catch (error) {
        res.status(400).json({mensaje: 'Hubo un error al crear el producto'})
    }
}

//Esto es para la actualizacion del producto
exports.actualizarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndUpdate(req.params.id, req.body, {new: true, runValidators: true})
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }
        /*
        const {nombre, descripcion, precio} = req.body
        if (!nombre || !descripcion || precio === undefined) {
            return res.status(400).json({mensaje: 'Recuerde que todos los campos son obligatorios'})
        }
        const producto = await Producto.findByIdAndUpdate( req.params.id, {nombre, descripcion, precio}, {new: true, runValidators: true})
        */
        res.json({
            mensaje: 'El producto fue actualizado correctamente', producto
        })
    } catch (error) {
        res.status(400).json({mensaje: 'Hubo un error al actualizar el producto'})
    }
}

//Esto es para la eliminacion del producto
exports.eliminarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id)
        
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }

        res.json({mensaje: 'El producto fue eliminado'})
    } catch (error) {
        res.status(500).json({mensaje: 'El Id no es valido'})
    }
}

module.exports = {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}