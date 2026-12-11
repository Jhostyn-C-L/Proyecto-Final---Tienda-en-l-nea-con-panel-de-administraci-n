const express = require('express') 
const router = express.Router()

const {registrar, login} = require('../controllers/authController')
//Las rutas publicas, donde cada ruta se asocia con su funcion del controlador
router.post('/registro', registrar)
router.post('/login', login)

module.exports = router
