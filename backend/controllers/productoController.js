const Producto = require('../models/Producto')

//Esta funcion sirve para evitar que los caracteres especiales de la busqueda se interpreten como una expresion regular
const escaparTexto = texto => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

//Aqui se obtienen los productos con busqueda por nombre y filtro por categoria
exports.obtenerProductos = async (req, res) => {
    try {
        const {buscar, categoria} = req.query
        const filtros = {}
        if (buscar) {
            filtros.nombre = {$regex: escaparTexto(String(buscar)), $options: 'i'}
        }
        if (categoria) {
            filtros.categoria = String(categoria)
        }

        const productos = await Producto.find(filtros).sort({fechaCreacion: -1})

        res.json(productos)
    } catch (error) {
        res.status(500).json({mensaje: 'Ocurrio un error al obtener productos'})
    }
}

//Aqui se obtiene un producto por su ID
exports.obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }
        res.json(producto)
    } catch (error) {
        //Si el id no tiene un formato valido, Mongoose lanza un error y se responde 400
        res.status(400).json({mensaje: 'El Id no es valido'})
    }
}

//Esto es para la creacion del producto
exports.crearProducto = async (req, res) => {
    try {
        const {nombre, descripcion, precio, categoria, stock, imagen} = req.body || {}
        const producto = await Producto.create({nombre, descripcion, precio, categoria, stock, imagen})
        res.status(201).json({
            mensaje: 'Producto creado correctamente', producto
        })
    } catch (error) {
        //Si no pasa las validaciones del modelo (campos faltantes, precio o stock invalidos), responde 400
        res.status(400).json({mensaje: 'Hubo un error al crear el producto, revise que los datos sean validos'})
    }
}

//Esto es para la actualizacion del producto
exports.actualizarProducto = async (req, res) => {
    try {
        const {nombre, descripcion, precio, categoria, stock, imagen} = req.body || {}
        const producto = await Producto.findByIdAndUpdate(
            req.params.id,
            {nombre, descripcion, precio, categoria, stock, imagen},
            {new: true, runValidators: true}
        )
        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }
        res.json({
            mensaje: 'El producto fue actualizado correctamente', producto
        })
    } catch (error) {
        res.status(400).json({mensaje: 'Hubo un error al actualizar el producto, revise el id y los datos'})
    }
}

//Esto es para la eliminacion del producto
exports.eliminarProducto = async (req, res) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id)

        if (!producto) {
            return res.status(404).json({mensaje: 'El producto no fue encontrado'})
        }

        res.json({mensaje: 'El producto fue eliminado', producto})
    } catch (error) {
        res.status(400).json({mensaje: 'El Id no es valido'})
    }
}
