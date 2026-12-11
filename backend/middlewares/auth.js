const jwt = require('jsonwebtoken')

//El middleware va verificar el token jwt antes de ejecutar el controlador
const verificarToken = (req, res, next) => {
    //Aqui se lee el encabezado authorization con el formato Bearer TOKEN
    const authorization = req.headers.authorization

    //En caso de que no exista o que no tenga el formato correcto, se responde 401
    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({mensaje: 'Acceso denegado, debe de iniciar sesión'})
    }

    //Aqui se extrae el token que es lo que viene despues de Bearer
    const token = authorization.split(' ')[1]

    try {
        //Se verifica la firma y la expiracion del token con la clave del .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        //Aqui se guardan los datos del token en req.usuario y se continua con el controlador
        req.usuario = decoded
        next()
    } catch (error) {
        //En caso de que el token no sea valido o ya haya expirado, se responde con 401
        return res.status(401).json({mensaje: 'El token es invalido o esta expirado'})
    }
}

//Este middleware se usa despues de verificarToken y solo deja pasar a los administradores (403 si no lo es)
const verificarAdmin = (req, res, next) => {
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json({mensaje: 'Acceso denegado, debe ser administrador'})
    }
    next()
}

module.exports = { verificarToken, verificarAdmin }
