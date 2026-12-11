const express = require('express') 
const router = express.Router()

const pedidoController = require('../controllers/pedidoController')
const {verificarToken, verificarAdmin} = require('../middlewares/auth')

//Aqui estan las operaciones del cliente que requieren iniciar sesion
router.post('/', verificarToken, pedidoController.crearPedido)
router.get('/mis-pedidos', verificarToken, pedidoController.misPedidos)

//Aqui estan las operaciones del administrador
router.get('/', verificarToken, verificarAdmin, pedidoController.obtenerPedidos)
router.put('/:id/estado', verificarToken, verificarAdmin, pedidoController.actualizarEstado)

module.exports = router
