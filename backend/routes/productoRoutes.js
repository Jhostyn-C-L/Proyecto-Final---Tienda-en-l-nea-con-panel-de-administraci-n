const express = require('express')
const router = express.Router()

const productoController = require('../controllers/productoController')
const {verificarToken, verificarAdmin} = require('../middlewares/auth')

//Aqui estan las rutas publicas 
router.get('/', productoController.obtenerProductos)
router.get('/:id', productoController.obtenerProducto)

//Aqui estan las rutas protegidas, solo para el administrador
router.post('/', verificarToken, verificarAdmin, productoController.crearProducto)
router.put('/:id', verificarToken, verificarAdmin, productoController.actualizarProducto)
router.delete('/:id', verificarToken, verificarAdmin, productoController.eliminarProducto)

module.exports = router
