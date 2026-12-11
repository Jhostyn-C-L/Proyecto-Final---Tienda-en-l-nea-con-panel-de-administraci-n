//Modelo de usuario, bcrypt para encriptar las contraseñas y jsonwebtoken para crear los tokens
const Usuario = require('../models/Usuario')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

//Aqui se registra al usuario (siempre como cliente)
exports.registrar = async (req, res) => {
    try {
        //Se reciben los datos del usuario y se valida que no falte ninguno con el codigo 400
        const {nombre, email, password} = req.body || {}
        if (!nombre || !email || !password) {
            return res.status(400).json({mensaje: 'Todos los campos son obligatorios'})
        }

        //Se verifica si ya existe un usuario con ese email con codigo 409
        const emailNormalizado = String(email).trim().toLowerCase()
        const existe = await Usuario.findOne({ email: emailNormalizado })
        if (existe) {
            return res.status(409).json({mensaje: 'El correo ya está registrado'})
        }

        //Nunca se guarda la contraseña en texto plano ya que se encripta con bcrypt
        const passwordEncriptada = await bcrypt.hash(String(password), 10)

        const usuario = await Usuario.create({
            nombre, email: emailNormalizado, password: passwordEncriptada, rol: 'cliente'
        })

        //Se responde 201 con los datos del usuario, sin la contraseña
        res.status(201).json({
            mensaje: 'Usuario registrado correctamente', usuario: {
                _id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol
            }
        })
    } catch (error) {
        //Aqui se controlan los correos duplicados por el indice unico
        if (error.code === 11000) {
            return res.status(409).json({mensaje: 'El correo ya está registrado'})
        }
        res.status(500).json({mensaje: 'Hubo un error al registrar el usuario'})
    }
}

//Para el inicio de sesión
exports.login = async (req, res) => {
    try {
        //Aqui se reciben el email y la contraseña con codigo 400 si es que falta alguno
        const {email, password} = req.body || {}
        if (!email || !password) {
            return res.status(400).json({mensaje: 'Tanto el email como la contraseña son obligatorios'})
        }

        const usuario = await Usuario.findOne({ email: String(email).trim().toLowerCase() })

        //Si el email no existe o la contraseña no coincide, se responde 401 con el mismo mensaje en ambos casos
        if (!usuario) {
            return res.status(401).json({mensaje: 'Las credenciales son invalidas'})
        }
        const passwordValida = await bcrypt.compare(String(password), usuario.password)
        if (!passwordValida) {
            return res.status(401).json({mensaje: 'Las credenciales son invalidas'})
        }

        //Se genera el token con el id y el rol del usuario, firmado con JWT_SECRET desde el .env y con expiracion de 1 hora
        const token = jwt.sign(
            {id: usuario._id, rol: usuario.rol}, process.env.JWT_SECRET,
            {expiresIn: '1h'}
        )

        //Aqui se responde con 200 con el token y con los datos del usuario, esto sin la contraseña
        res.status(200).json({
            mensaje: 'Login exitoso', token, usuario: {
                _id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol
            }
        })
    } catch (error) {
        res.status(500).json({mensaje: 'Error al intentar iniciar sesion'})
    }
}
