//Direccion del backend el cual debe estar corriendo con npm run dev
const API = 'http://localhost:3000'

let token = localStorage.getItem('token') || ''
let usuario = JSON.parse(localStorage.getItem('usuario') || 'null')
let carrito = JSON.parse(localStorage.getItem('carrito') || '[]')
let productos = []

const $ = id => document.getElementById(id)

async function peticion(ruta, opciones = {}) {
    const encabezados = {
        'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opciones.headers
    }

    const respuesta = await fetch(API + ruta, {
        ...opciones, headers: encabezados
    })

    const datos = await respuesta.json().catch(() => ({}))

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Ocurrió un error en la solicitud')
    }

    return datos
}

function mostrarSeccion(id) {
    const secciones = [
        'seccioncatalogo',
        'seccioncarrito',
        'secciondetalle',
        'seccionpedidos',
        'seccionacceso',
        'seccionadmin'
    ]

    secciones.forEach(seccion => $(seccion).classList.add('oculto'))
    $(id).classList.remove('oculto')
}

function actualizarUsuario() {
    const conectado = Boolean(token && usuario)

    $('botonacceso').classList.toggle('oculto', conectado)
    $('botoncerrarsesion').classList.toggle('oculto', !conectado)
    $('botonadmin').classList.toggle( 'oculto', !conectado || usuario.rol !== 'admin')

    $('mensajeUsuario').textContent = conectado ? `Hola, ${usuario.nombre} (${usuario.rol})` : 'Bienvenido a mi tienda'

    actualizarCantidadCarrito()
}

function guardarCarrito() {
    localStorage.setItem('carrito', JSON.stringify(carrito))
    actualizarCantidadCarrito()
}

function actualizarCantidadCarrito() {
    const cantidad = carrito.reduce((suma, item) => suma + item.cantidad, 0)
    $('cantidadcarrito').textContent = cantidad
}

function escapar(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caracter])
}

// El catalogo de productos 

async function cargarProductos() {
    try {
        const buscar = $('buscarproducto').value.trim()
        const categoria = $('filtrocategoria').value

        const parametros = new URLSearchParams()
        if (buscar) parametros.set('buscar', buscar)
        if (categoria) parametros.set('categoria', categoria)

        const datos = await peticion('/productos?' + parametros.toString())
        productos = Array.isArray(datos) ? datos : datos.productos || []

        mostrarProductos()
        cargarCategorias()
    } catch (error) {
        $('listaproductos').textContent = error.message
    }
}

function mostrarProductos() {
    const contenedor = $('listaproductos')
    contenedor.innerHTML = ''

    if (productos.length === 0) {
        contenedor.textContent = 'No se han encontrado los productos'
        return
    }

    productos.forEach(producto => {
        const tarjeta = document.createElement('article')
        tarjeta.className = 'producto'

        tarjeta.innerHTML = `
            <img src="${escapar(producto.imagen)}" alt="${escapar(producto.nombre)}"
                 onerror="this.src='https://placehold.co/400x300?text=Producto'">
            <h3>${escapar(producto.nombre)}</h3>
            <p>${escapar(producto.descripcion)}</p>
            <p><strong>RD$ ${Number(producto.precio).toFixed(2)}</strong></p>
            <p>Categoría: ${escapar(producto.categoria)}</p>
            <p>Stock: ${producto.stock}</p>
            <button class="botondetalle">Ver detalle</button>
            <button class="botonagregar" ${producto.stock <= 0 ? 'disabled' : ''}>
                Agregar al carrito
            </button>
        `

        tarjeta.querySelector('.botondetalle').addEventListener('click', () => {
            mostrarDetalle(producto)
        })

        tarjeta.querySelector('.botonagregar').addEventListener('click', () => {
            agregarAlCarrito(producto)
        })

        contenedor.appendChild(tarjeta)
    })
}

//Aqui se muestra el detalle de un producto: foto, descripcion, precio, stock y boton para agregar
function mostrarDetalle(producto) {
    const contenedor = $('contenidodetalle')

    contenedor.innerHTML = `
        <img src="${escapar(producto.imagen)}" alt="${escapar(producto.nombre)}"
             onerror="this.src='https://placehold.co/400x300?text=Producto'">
        <div>
            <h3>${escapar(producto.nombre)}</h3>
            <p>${escapar(producto.descripcion)}</p>
            <p><strong>RD$ ${Number(producto.precio).toFixed(2)}</strong></p>
            <p>Categoría: ${escapar(producto.categoria)}</p>
            <p>Stock disponible: ${producto.stock}</p>
            <button class="botonagregar" ${producto.stock <= 0 ? 'disabled' : ''}>Agregar al carrito</button>
        </div>
    `

    contenedor.querySelector('.botonagregar').addEventListener('click', () => {
        agregarAlCarrito(producto)
    })

    mostrarSeccion('secciondetalle')
}

function cargarCategorias() {
    const selector = $('filtrocategoria')

    //Si hay una busqueda o un filtro activo no se reconstruye la lista, para no perder las demas categorias
    if (selector.value || $('buscarproducto').value.trim()) return

    const seleccionActual = selector.value
    const categorias = [...new Set(productos.map(p => p.categoria))]

    selector.innerHTML = '<option value="">Todas las categorías</option>'

    categorias.forEach(categoria => {
        const opcion = document.createElement('option')
        opcion.value = categoria
        opcion.textContent = categoria
        selector.appendChild(opcion)
    })

    selector.value = seleccionActual
}

// Aqui estan las funciones del carrito de compras

function agregarAlCarrito(producto) {
    const existente = carrito.find(item => item.producto === producto._id)

    if (existente) {
        if (existente.cantidad >= producto.stock) {
            alert('No hay más unidades disponibles')
            return
        }
        existente.cantidad++
    } else {
        carrito.push({
            producto: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            stock: producto.stock,
            cantidad: 1
        })
    }

    guardarCarrito()
    alert('Producto agregado al carrito')
}

function mostrarCarrito() {
    const contenedor = $('listacarrito')
    contenedor.innerHTML = ''

    let total = 0

    if (carrito.length === 0) {
        contenedor.textContent = 'Tu carrito se encuentra vacío'
    }

    carrito.forEach(item => {
        total += item.precio * item.cantidad

        const fila = document.createElement('div')
        fila.className = 'fila-carrito'

        fila.innerHTML = `
            <div>
                <strong>${escapar(item.nombre)}</strong>
                <p>RD$ ${Number(item.precio).toFixed(2)} por unidad</p>
            </div>
            <input type="number" min="1" max="${item.stock}"
                   value="${item.cantidad}" aria-label="Cantidad">
            <button class="botonquitar">Quitar</button>
        `

        fila.querySelector('input').addEventListener('change', evento => {
            const cantidad = Number(evento.target.value)

            if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > item.stock) {
                alert('La cantidad no es válida o superior al stock disponible')
                mostrarCarrito()
                return
            }

            item.cantidad = cantidad
            guardarCarrito()
            mostrarCarrito()
        })

        fila.querySelector('.botonquitar').addEventListener('click', () => {
            carrito = carrito.filter(p => p.producto !== item.producto)
            guardarCarrito()
            mostrarCarrito()
        })

        contenedor.appendChild(fila)
    })

    $('totalcarrito').textContent = total.toFixed(2)
}

async function realizarPedido() {
    if (!token || !usuario) {
        alert('Debes iniciar sesión para realizar un pedido')
        mostrarSeccion('seccionacceso')
        return
    }

    if (carrito.length === 0) {
        alert('Tu carrito se encuentra vacío')
        return
    }

    try {
        const pedido = await peticion('/pedidos', {
            method: 'POST',
            body: JSON.stringify({
                items: carrito.map(item => ({
                    producto: item.producto,
                    cantidad: item.cantidad
                }))
            })
        })

        alert(pedido.mensaje || 'Pedido realizado correctamente')
        carrito = []
        guardarCarrito()
        mostrarCarrito()
        await cargarProductos()
    } catch (error) {
        alert(error.message)
    }
}

// Aqui se manejan tanto el registro como el inicio de sesión

$('formregistro').addEventListener('submit', async evento => {
    evento.preventDefault()

    try {
        const datos = await peticion('/auth/registro', {
            method: 'POST',
            body: JSON.stringify({
                nombre: $('registronombre').value.trim(),
                email: $('registroemail').value.trim(),
                password: $('registropassword').value
            })
        })

        alert(datos.mensaje || 'Cuenta creada correctamente.')
        $('formregistro').reset()
    } catch (error) {
        alert(error.message)
    }
})

$('formlogin').addEventListener('submit', async evento => {
    evento.preventDefault()

    try {
        const datos = await peticion('/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                email: $('loginemail').value.trim(),
                password: $('loginpassword').value
            })
        })

        token = datos.token
        usuario = datos.usuario

        localStorage.setItem('token', token)
        localStorage.setItem('usuario', JSON.stringify(usuario))

        actualizarUsuario()
        $('formlogin').reset()
        mostrarSeccion('seccioncatalogo')
        alert('El inicio de sesión fue correcto')
    } catch (error) {
        alert(error.message)
    }
})

function cerrarSesion() {
    token = ''
    usuario = null

    localStorage.removeItem('token')
    localStorage.removeItem('usuario')

    actualizarUsuario()
    mostrarSeccion('seccioncatalogo')
    alert('Sesión cerrada')
}

// Aqui se manejan el historial de los pedidos

async function cargarMisPedidos() {
    if (!token) {
        alert('Debes iniciar sesión para poder consultar tus pedidos')
        mostrarSeccion('seccionacceso')
        return
    }

    try {
        const pedidos = await peticion('/pedidos/mis-pedidos')
        const contenedor = $('listapedidos')
        contenedor.innerHTML = ''

        if (!pedidos.length) {
            contenedor.textContent = 'Todavía no tienes pedidos'
            return
        }

        pedidos.forEach(pedido => {
            const fila = document.createElement('article')
            fila.className = 'pedido'

            const fecha = new Date(pedido.fecha).toLocaleString('es-DO')
            const nombres = pedido.items.map(item =>
                `${escapar(item.nombre)} x ${item.cantidad}`
            ).join(', ')

            fila.innerHTML = `
                <h3>Pedido del ${fecha}</h3>
                <p>Productos: ${nombres}</p>
                <p>Total: RD$ ${Number(pedido.total).toFixed(2)}</p>
                <p>Estado: <strong>${escapar(pedido.estado)}</strong></p>
            `

            contenedor.appendChild(fila)
        })
    } catch (error) {
        alert(error.message)
    }
}

// Aqui se manjea la administracion de productos

$('formularioproducto').addEventListener('submit', async evento => {
    evento.preventDefault()

    try {
        const nuevoProducto = {
            nombre: $('nombreproducto').value.trim(),
            descripcion: $('productodescripcion').value.trim(),
            precio: Number($('productoprecio').value),
            categoria: $('productocategoria').value.trim(),
            stock: Number($('productostock').value),
            imagen: $('productoimagen').value.trim()
        }

        const datos = await peticion('/productos', {
            method: 'POST',
            body: JSON.stringify(nuevoProducto)
        })

        alert(datos.mensaje || 'El producto fue creado correctamente')
        $('formularioproducto').reset()
        await cargarProductos()
        await cargarAdminProductos()
    } catch (error) {
        alert(error.message)
    }
})

async function cargarAdminProductos() {
    try {
        const lista = await peticion('/productos')
        const contenedor = $('listaadminproductos')
        contenedor.innerHTML = ''

        const elementos = Array.isArray(lista) ? lista : lista.productos || []

        elementos.forEach(producto => {
            const fila = document.createElement('div')
            fila.className = 'fila-admin'

            fila.innerHTML = `
                <img class="miniatura" src="${escapar(producto.imagen)}" alt="${escapar(producto.nombre)}"
                     onerror="this.src='https://placehold.co/60x45?text=Foto'">
                <span>${escapar(producto.nombre)} - RD$ ${Number(producto.precio).toFixed(2)} - Stock: ${producto.stock}</span>
                <div>
                    <button class="btnEditar">Editar</button>
                    <button class="btnEliminar">Eliminar</button>
                </div>
            `

            fila.querySelector('.btnEditar').addEventListener('click', async () => {
                const nombre = prompt('Nombre:', producto.nombre)
                if (nombre === null) return

                const descripcion = prompt('Descripción:', producto.descripcion)
                if (descripcion === null) return

                const precio = prompt('Precio:', producto.precio)
                if (precio === null) return

                const categoria = prompt('Categoría:', producto.categoria)
                if (categoria === null) return

                const stock = prompt('Stock:', producto.stock)
                if (stock === null) return

                const imagen = prompt('URL de imagen:', producto.imagen)
                if (imagen === null) return

                try {
                    await peticion('/productos/' + producto._id, {
                        method: 'PUT',
                        body: JSON.stringify({
                            nombre: nombre.trim(),
                            descripcion: descripcion.trim(),
                            precio: Number(precio),
                            categoria: categoria.trim(),
                            stock: Number(stock),
                            imagen: imagen.trim()
                        })
                    })

                    alert('El producto fue actualizado')
                    await cargarProductos()
                    await cargarAdminProductos()
                } catch (error) {
                    alert(error.message)
                }
            })

            fila.querySelector('.btnEliminar').addEventListener('click', async () => {
                if (!confirm(`¿Eliminar ${producto.nombre}?`)) return

                try {
                    await peticion('/productos/' + producto._id, {
                        method: 'DELETE'
                    })

                    alert('El producto fue eliminado')
                    await cargarProductos()
                    await cargarAdminProductos()
                } catch (error) {
                    alert(error.message)
                }
            })

            contenedor.appendChild(fila)
        })
    } catch (error) {
        $('listaadminproductos').textContent = error.message
    }
}

// Aqui se manejan la administracion de los pedidos

async function cargarAdminPedidos() {
    try {
        const pedidos = await peticion('/pedidos')
        const contenedor = $('listaadminpedidos')
        contenedor.innerHTML = ''

        if (!pedidos.length) {
            contenedor.textContent = 'No hay pedidos registrados'
            return
        }

        pedidos.forEach(pedido => {
            const fila = document.createElement('div')
            fila.className = 'pedido'

            const cliente = pedido.usuario?.nombre || 'Cliente'
            const opciones = ['pendiente', 'enviado', 'entregado']

            fila.innerHTML = `
                <p><strong>Cliente:</strong> ${escapar(cliente)}</p>
                <p><strong>Productos:</strong> ${pedido.items.map(item => `${escapar(item.nombre)} x ${item.cantidad}`).join(', ')}</p>
                <p><strong>Total:</strong> RD$ ${Number(pedido.total).toFixed(2)}</p>
                <p><strong>Fecha:</strong> ${new Date(pedido.fecha).toLocaleString('es-DO')}</p>
                <label>Estado del pedido:</label>
                <select class="estadoPedido">
                    ${opciones.map(estado => `
                        <option value="${estado}" ${pedido.estado === estado ? 'selected' : ''}>
                            ${estado}
                        </option>
                    `).join('')}
                </select>
                <button class="btnEstado">Actualizar estado</button>
            `

            fila.querySelector('.btnEstado').addEventListener('click', async () => {
                const estado = fila.querySelector('.estadoPedido').value

                try {
                    const datos = await peticion(`/pedidos/${pedido._id}/estado`, {
                        method: 'PUT',
                        body: JSON.stringify({ estado })
                    })

                    alert(datos.mensaje || 'Estado actualizado')
                    await cargarAdminPedidos()
                } catch (error) {
                    alert(error.message)
                }
            })

            contenedor.appendChild(fila)
        })
    } catch (error) {
        $('listaadminpedidos').textContent = error.message
    }
}

// Aqui se maneja la navegacion 

$('botoncatalogo').addEventListener('click', () => {
    mostrarSeccion('seccioncatalogo')
    cargarProductos()
})

$('botoncarrito').addEventListener('click', () => {
    mostrarSeccion('seccioncarrito')
    mostrarCarrito()
})

$('botonpedidos').addEventListener('click', async () => {
    if (!token) {
        alert('Inicia la sesión para consultar tus pedidos')
        mostrarSeccion('seccionacceso')
        return
    }

    mostrarSeccion('seccionpedidos')
    await cargarMisPedidos()
})

$('botonacceso').addEventListener('click', () => {
    mostrarSeccion('seccionacceso')
})

$('botoncerrarsesion').addEventListener('click', cerrarSesion)

$('botonadmin').addEventListener('click', async () => {
    if (!token || usuario?.rol !== 'admin') {
        alert('No tienes permiso para acceder')
        return
    }

    mostrarSeccion('seccionadmin')
    await cargarAdminProductos()
    await cargarAdminPedidos()
})

$('botonbuscar').addEventListener('click', cargarProductos)

$('buscarproducto').addEventListener('keydown', evento => {
    if (evento.key === 'Enter') cargarProductos()
})

$('filtrocategoria').addEventListener('change', cargarProductos)

$('botoncomprar').addEventListener('click', realizarPedido)

$('botonvolver').addEventListener('click', () => {
    mostrarSeccion('seccioncatalogo')
})

// El inicio 

actualizarUsuario()
cargarProductos()
mostrarCarrito()