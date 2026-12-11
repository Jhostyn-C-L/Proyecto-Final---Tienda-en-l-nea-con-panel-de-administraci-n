require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')
const productos = [
    { nombre: 'Mouse inalambrico', descripcion: 'Mouse optico con 6 botones',
      precio: 850, categoria: 'accesorios', stock: 20, imagen: 'https://placehold.co/600x400?text=Mouse'},
       {
        nombre: 'Teclado mecánico', descripcion: 'Teclado mecánico cómodo para escribir y jugar.',
        precio: 1850, categoria: 'accesorios', stock: 15,  imagen: 'https://placehold.co/600x400?text=Teclado'
    },
    {
        nombre: 'Monitor 24 pulgadas', descripcion: 'Monitor Full HD para trabajo y entretenimiento.',
        precio: 7800, categoria: 'computacion', stock: 8, imagen: 'https://placehold.co/600x400?text=Monitor'
    },
    {
        nombre: 'Memoria USB 64 GB', descripcion: 'Memoria USB para almacenar y transportar archivos.',
        precio: 550, categoria: 'almacenamiento', stock: 30, imagen: 'https://placehold.co/600x400?text=USB'
    },
    {
        nombre: 'Audífonos Bluetooth', descripcion: 'Audífonos inalámbricos con sonido estéreo.',
        precio: 1450,  categoria: 'audio',  stock: 12,  imagen: 'https://placehold.co/600x400?text=Audifonos'
    },
    {
        nombre: 'Disco SSD 500 GB', descripcion: 'Unidad de estado sólido para mejorar el rendimiento.',
        precio: 3200,   categoria: 'almacenamiento',  stock: 10,  imagen: 'https://placehold.co/600x400?text=SSD'
    }
]
const sembrar = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('No se pudo encontrar MONGODB_URI en el archivo .env')
        }
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Conectado a MongoDB.')
        // Borrar datos anteriores
        await Pedido.deleteMany({})
        await Producto.deleteMany({})
        await Usuario.deleteMany({})

        // Para insertar los productos de prueba
        await Producto.insertMany(productos)

        // Para crear contraseñas cifrada
        const passwordAdmin = await bcrypt.hash('JCAdmin123!', 10)
        const passwordCliente = await bcrypt.hash('MLCliente123!', 10)

        // Para crear las cuentas de prueba
        await Usuario.create([{
            nombre: 'Administrador',
            email: 'admin@tienda.com',
            password: passwordAdmin,
            rol: 'admin'
        },
        {
            nombre: 'Cliente de prueba',
            email: 'cliente@tienda.com',
            password: passwordCliente,
            rol: 'cliente'
        }
    ])
        console.log('Datos de prueba creados')
        console.log('Productos creados:', productos.length)
        console.log('Administrador: admin@tienda.com')
        console.log('Cliente: cliente@tienda.com')
    } catch (error) {
        console.error('Error al sembrar los datos:', error.message)
        process.exitCode = 1
    } finally {
        await mongoose.disconnect()
        console.log('Conexión a MongoDB cerrada')
    }
}
sembrar()