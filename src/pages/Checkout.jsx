import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Card, Form, Button, Row, Col, Alert } from 'react-bootstrap'
import CampoTexto from '../components/CampoTexto.jsx'
import CamposRegion from '../components/CamposRegion.jsx'
import TablaCarrito from '../components/TablaCarrito.jsx'
import useFormulario from '../hooks/useFormulario.js'
import { crearOrden, RECHAZADA } from '../data/ordenes.js'
import { calcularTotales } from '../utils/descuentos.js'
import formatearPrecio from '../utils/formato.js'
import { validarNombre, validarCorreo, validarRequerido, sugerirCorreos } from '../utils/validaciones.js'
import { useCarrito } from '../context/CarritoContext.jsx'
import { useSesion } from '../context/SesionContext.jsx'
import { puedeComprar } from '../auth/permisos.js'

const VALIDADORES = {
  nombre: validarNombre,
  apellidos: validarNombre,
  correo: validarCorreo,
  calle: validarRequerido,
  region: validarRequerido,
  comuna: validarRequerido,
}

// Resumen de montos: subtotal, descuento (si corresponde) y total
function ResumenTotales({ totales, etiquetaTotal }) {
  return (
    <div className="text-end mb-3">
      {totales.descuento > 0 && (
        <>
          <div>Subtotal: {formatearPrecio(totales.subtotal)}</div>
          <div className="text-success">{totales.motivo}: -{formatearPrecio(totales.descuento)}</div>
        </>
      )}
      <p className="fs-4 fw-bold mb-0">{etiquetaTotal}: {formatearPrecio(totales.total)}</p>
    </div>
  )
}

// El carrito viene del contexto del carrito y el usuario (o null) del contexto de sesión.
function Checkout() {
  const { carrito, vaciar } = useCarrito()
  const { usuario } = useSesion()
  // Si el usuario inició sesión, sus datos (nombre, apellidos, dirección...) se completan automáticamente.
  // Para cuentas antiguas sin apellidos, se separa el nombre completo.
  const [primerNombre = '', ...resto] = (usuario?.nombre ?? '').split(' ')
  const tieneApellidos = Boolean(usuario?.apellidos)
  const form = useFormulario(
    {
      nombre: tieneApellidos ? usuario.nombre : primerNombre,
      apellidos: tieneApellidos ? usuario.apellidos : resto.join(' '),
      correo: usuario?.correo ?? '',
      calle: usuario?.direccion ?? '', departamento: '', region: usuario?.region ?? '', comuna: usuario?.comuna ?? '', indicaciones: '',
    },
    VALIDADORES,
  )
  // resultado: null (llenando el formulario) | { exito, orden, lineas, faltantes }
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  // Vista previa del total. El valor definitivo lo calcula el backend con los precios de la base de datos.
  const totales = calcularTotales(carrito, usuario)

  // POST /api/v1/boletas. El backend valida el stock, aplica el descuento y descuenta el stock.
  async function pagar(evento) {
    evento.preventDefault()
    if (!form.validarTodo()) return

    const { valores } = form
    setEnviando(true)
    setError('')
    try {
      const orden = await crearOrden({
        correo: valores.correo.trim(),
        cliente: `${valores.nombre} ${valores.apellidos}`.trim(),
        direccion: [`${valores.calle} ${valores.departamento}`.trim(), valores.comuna, valores.region].join(', '),
        carrito,
      })
      // Las líneas de la boleta traen el precio que cobró el backend; la imagen se toma del carrito
      const lineas = orden.lineas.map((l) => ({ ...l, imagen: carrito.find((c) => c.id === l.id)?.imagen }))
      if (orden.estado === RECHAZADA) {
        // pago rechazado: el backend guardó la boleta como rechazada y NO descontó stock
        setResultado({ exito: false, orden, lineas, faltantes: orden.faltantes })
      } else {
        setResultado({ exito: true, orden, lineas, faltantes: [] })
        vaciar() // compra aprobada: se vacía el carrito
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setEnviando(false)
    }
  }

  // El Vendedor no compra (el backend también lo rechaza con 403)
  if (!puedeComprar(usuario)) {
    return (
      <Container as="section" className="py-5 text-center">
        <h1>Compras no disponibles</h1>
        <Alert variant="info" className="d-inline-block">
          El vendedor solo consulta productos y órdenes; no puede comprar.
        </Alert>
      </Container>
    )
  }

  if (resultado) {
    const { orden } = resultado
    return (
      <Container as="section" className="py-5" style={{ maxWidth: 820 }}>
        <Card className="shadow-sm border-0 p-4">
          {resultado.exito ? (
            <h1 className="fs-3 text-success">✔ Se ha realizado la compra. Nro #{orden.numero}</h1>
          ) : (
            <>
              <h1 className="fs-3 text-danger">✖ No se pudo realizar el pago. Nro #{orden.numero}</h1>
              <Alert variant="danger">
                Stock insuficiente para: {resultado.faltantes.join(', ')}
              </Alert>
              <Button variant="success" className="mb-3" onClick={() => setResultado(null)}>
                Volver a realizar el pago
              </Button>
            </>
          )}
          {orden.regalo && resultado.exito && <Alert variant="info">🎁 ¡Feliz cumpleaños! Incluye: {orden.regalo}.</Alert>}
          <p className="mb-1"><strong>Cliente:</strong> {orden.cliente} ({orden.correo})</p>
          <p><strong>Dirección:</strong> {orden.direccion}</p>
          <TablaCarrito carrito={resultado.lineas} />
          <ResumenTotales totales={orden} etiquetaTotal={resultado.exito ? 'Total pagado' : 'Total a pagar'} />
          {resultado.exito && <Button as={Link} to="/productos" variant="chocolate">Seguir comprando</Button>}
        </Card>
      </Container>
    )
  }

  if (carrito.length === 0) {
    return (
      <Container as="section" className="py-5 text-center">
        <p>No hay productos para pagar.</p>
        <Button as={Link} to="/productos" variant="chocolate">Ver productos</Button>
      </Container>
    )
  }

  return (
    <Container as="section" className="py-5" style={{ maxWidth: 820 }}>
      <Card className="shadow-sm border-0 p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h1 className="fs-3 mb-0">Carrito de compra</h1>
          <span className="badge bg-primary fs-6">Total a pagar: {formatearPrecio(totales.total)}</span>
        </div>
        <TablaCarrito carrito={carrito} />
        <ResumenTotales totales={totales} etiquetaTotal="Total" />

        {error && <Alert variant="danger">{error}</Alert>}
        <Form noValidate onSubmit={pagar}>
          <h2 className="fs-4 mt-3">Información del cliente</h2>
          <Row>
            <Col sm={6}><CampoTexto etiqueta="Nombre" name="nombre" form={form} autoComplete="given-name" /></Col>
            <Col sm={6}><CampoTexto etiqueta="Apellidos" name="apellidos" form={form} autoComplete="family-name" /></Col>
          </Row>
          <CampoTexto etiqueta="Correo" name="correo" type="email" form={form} autoComplete="email" sugerencias={sugerirCorreos} />

          <h2 className="fs-4 mt-3">Dirección de entrega</h2>
          <Row>
            <Col sm={8}><CampoTexto etiqueta="Calle" name="calle" form={form} autoComplete="street-address" /></Col>
            <Col sm={4}><CampoTexto etiqueta="Departamento (opcional)" name="departamento" form={form} placeholder="Ej: 603" autoComplete="address-line2" /></Col>
          </Row>
          <CamposRegion form={form} />
          <CampoTexto
            etiqueta="Indicaciones para la entrega (opcional)"
            name="indicaciones"
            as="textarea"
            rows={3}
            form={form}
            placeholder="Ej: Entre calles, color del edificio, no tiene timbre."
          />
          <div className="text-end">
            <Button type="submit" variant="success" size="lg" disabled={enviando}>
              {enviando ? 'Procesando pago...' : `Pagar ahora ${formatearPrecio(totales.total)}`}
            </Button>
          </div>
        </Form>
      </Card>
    </Container>
  )
}

export default Checkout
