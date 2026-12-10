const Producto = require('../models/Producto')

//Aqui se obtienen todos los productos
const obtenerProductos = async (req, res) => {
    try {
        const productos = await Producto.find()
        res.status(200).json(productos)
    } catch (error) {
        res.status(500).json({mensaje: 'Ocurrio un error al obtener productos'})
    }
}

//Aqui se obtienen un producto por su ID
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }
        res.status(200).json(producto)
    } catch (error) {
        res.status(400).json({mensaje: 'El Id no es valido'})
    }
}

//Esto es para la creacion del producto
const crearProducto = async (req, res) => {
    try {
        const {nombre, descripcion, precio} = req.body
        if (!nombre || !descripcion || precio === undefined) {
            return res.status(400).json({mensaje: 'Todos los campos son obligatorios'})
        }
        const producto = await Producto.create({nombre, descripcion, precio})
        
        res.status(201).json(producto)
    } catch (error) {
        res.status(400).json({mensaje: 'Hubo un error al crear el producto'})
    }
}

//Esto es para la actualizacion del producto
const actualizarProducto = async (req, res) => {
    try {
        const {nombre, descripcion, precio} = req.body
        if (!nombre || !descripcion || precio === undefined) {
            return res.status(400).json({mensaje: 'Recuerde que todos los campos son obligatorios'})
        }
        const producto = await Producto.findByIdAndUpdate( req.params.id, {nombre, descripcion, precio}, {new: true, runValidators: true})
        
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }

        res.status(200).json(producto)
    } catch (error) {
        res.status(400).json({mensaje: 'Hubo un error al actualizar el producto'})
    }
}

//Esto es para la eliminacion del producto
const eliminarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id)
        
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }

        res.status(200).json({mensaje: 'El producto fue eliminado', producto})
    } catch (error) {
        res.status(400).json({mensaje: 'El Id no es valido'})
    }
}

module.exports = {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}