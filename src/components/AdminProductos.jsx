import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Row, Col, Card, Form, Button, Table, Alert } from 'react-bootstrap'
import CampoTexto from './CampoTexto.jsx'
import Cargando from './Cargando.jsx'
import ConfirmarEliminar from './ConfirmarEliminar.jsx'
import useFormulario from '../hooks/useFormulario.js'
import useCarga from '../hooks/useCarga.js'
import {
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  categoriasDe,
} from '../data/productos.js'
import formatearPrecio from '../utils/formato.js'
import {
  validarRequerido,
  validarNumeroPositivo,
  validarPrecioOferta,
  validarCodigoProducto,
} from '../utils/validaciones.js'

const VACIO = {
  codigo: '', nombre: '', categoria: '', precio: '', precioOferta: '', stock: '', stockCritico: '5',
  imagen: '/img/logo.png', descripcion: '',
}
// Todos los campos son obligatorios salvo la oferta: el PUT del backend reemplaza el producto completo
const VALIDADORES = {
  codigo: validarCodigoProducto,
  nombre: validarRequerido,
  categoria: validarRequerido,
  precio: validarNumeroPositivo,
  precioOferta: (valor, todos) => validarPrecioOferta(valor, todos.precio),
  stock: validarNumeroPositivo,
  stockCritico: validarNumeroPositivo,
  imagen: validarRequerido,
  descripcion: validarRequerido,
}

// Productos del panel.
//  - editable = true (Administrador): formulario para crear/editar + botones Editar y Eliminar (CRUD completo)
//  - editable = false (Vendedor): solo la tabla, con enlace al detalle de cada producto
function AdminProductos({ editable = true }) {
  const carga = useCarga(listarProductos, [])
  const [editandoId, setEditandoId] = useState(null)
  const [error, setError] = useState('')
  const [porEliminar, setPorEliminar] = useState(null) // producto que espera confirmación
  const form = useFormulario(VACIO, VALIDADORES)
  // Sugerencias del campo Categoría: las categorías que ya existen
  const categorias = categoriasDe(carga.datos ?? [])

  // POST /api/v1/productos (crear) o PUT /api/v1/productos/{id} (editar)
  async function guardar(evento) {
    evento.preventDefault()
    setError('')
    if (!form.validarTodo()) return
    const datos = {
      ...form.valores,
      precio: Number(form.valores.precio),
      precioOferta: Number(form.valores.precioOferta) || 0,
      stock: Number(form.valores.stock),
      stockCritico: Number(form.valores.stockCritico),
    }
    try {
      if (editandoId) await actualizarProducto(editandoId, datos)
      else await crearProducto(datos)
      cancelar()
      carga.recargar()
    } catch (e) {
      form.mostrarErrores(e.campos)
      setError(e.message)
    }
  }

  function editar(producto) {
    setError('')
    setEditandoId(producto.id)
    form.reiniciar({
      ...VACIO,
      ...producto,
      precio: String(producto.precio),
      precioOferta: producto.precioOferta ? String(producto.precioOferta) : '',
      stock: String(producto.stock),
      stockCritico: String(producto.stockCritico ?? 5),
      codigo: producto.codigo ?? '',
      descripcion: producto.descripcion ?? '',
    })
  }

  function cancelar() {
    setEditandoId(null)
    form.reiniciar()
  }

  // DELETE /api/v1/productos/{id}, después de confirmar. El backend no deja eliminar un producto que ya se vendió.
  async function eliminar(id) {
    setPorEliminar(null)
    setError('')
    try {
      await eliminarProducto(id)
      if (id === editandoId) cancelar()
      carga.recargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const tabla = (
    <Cargando carga={carga}>
      {(productos) => (
        <Table responsive hover className="align-middle bg-white">
          <thead>
            <tr><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Crítico</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className={p.critico ? 'table-warning' : ''}>
                <td>{p.codigo}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td>
                  {p.precioOferta > 0 ? (
                    <><del className="text-secondary me-1">{formatearPrecio(p.precio)}</del>{formatearPrecio(p.precioOferta)}</>
                  ) : (
                    formatearPrecio(p.precio)
                  )}
                </td>
                <td>{p.stock}</td>
                <td>{p.stockCritico}</td>
                <td className="text-nowrap">
                  {editable ? (
                    <>
                      <Button size="sm" variant="outline-primary" className="me-1" onClick={() => editar(p)}>Editar</Button>
                      <Button size="sm" variant="outline-danger" aria-label={`Eliminar ${p.nombre}`} onClick={() => setPorEliminar(p)}>Eliminar</Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline-primary" as={Link} to={`/producto/${p.id}`}>Ver detalle</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Cargando>
  )

  if (!editable) return tabla

  const confirmacion = (
    <ConfirmarEliminar
      pendiente={porEliminar}
      descripcion={(p) => `${p.nombre} (${p.codigo})`}
      alCancelar={() => setPorEliminar(null)}
      alConfirmar={(p) => eliminar(p.id)}
    />
  )

  return (
    <Row className="g-4">
      <Col lg={4}>
        <Card className="shadow-sm border-0 p-3">
          <h2 className="fs-4">{editandoId ? `Editar producto #${editandoId}` : 'Nuevo producto'}</h2>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form noValidate onSubmit={guardar}>
            <CampoTexto etiqueta="Código" name="codigo" form={form} placeholder="Ej: TC001" autoComplete="off" maxLength={20} />
            <CampoTexto etiqueta="Nombre" name="nombre" form={form} autoComplete="off" maxLength={100} />
            <CampoTexto etiqueta="Categoría" name="categoria" form={form} autoComplete="off"
              sugerencias={categorias} ayuda="Elige una existente o escribe una nueva." />
            <CampoTexto etiqueta="Precio" name="precio" type="number" min="0" form={form} autoComplete="off" />
            <CampoTexto etiqueta="Precio de oferta (opcional)" name="precioOferta" type="number" min="0" form={form} autoComplete="off" />
            <CampoTexto etiqueta="Stock" name="stock" type="number" min="0" form={form} autoComplete="off" />
            <CampoTexto etiqueta="Stock crítico (aviso cuando el stock llega a este número)" name="stockCritico" type="number" min="0" form={form} autoComplete="off" />
            <CampoTexto etiqueta="Imagen (ruta)" name="imagen" form={form} autoComplete="off" />
            <CampoTexto etiqueta="Descripción" name="descripcion" as="textarea" rows={3} form={form} autoComplete="off" maxLength={500} />
            <div className="d-flex gap-2">
              <Button type="submit" variant="chocolate">{editandoId ? 'Guardar cambios' : 'Crear producto'}</Button>
              {editandoId && <Button variant="secondary" onClick={cancelar}>Cancelar</Button>}
            </div>
          </Form>
        </Card>
      </Col>
      <Col lg={8}>{tabla}</Col>
      {confirmacion}
    </Row>
  )
}

export default AdminProductos
