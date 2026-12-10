import { useState } from 'react'
import { Table, Alert, Button, Form } from 'react-bootstrap'
import ConfirmarEliminar from './ConfirmarEliminar.jsx'
import { ROLES } from '../data/usuarios.js'

// Tabla de usuarios para el panel de admin.
// - idActual: el administrador con sesión iniciada (no puede eliminarse ni cambiarse el rol a sí mismo)
// - alCambiarRol(usuario, rol) y alEliminar(usuario): funciones que entrega el padre
// Antes de eliminar se pide confirmación.
function ListaUsuarios({ usuarios, idActual, alCambiarRol, alEliminar }) {
  const [porEliminar, setPorEliminar] = useState(null)

  if (usuarios.length === 0) {
    return <Alert variant="info">No hay usuarios registrados.</Alert>
  }

  return (
    <>
    <Table responsive hover className="align-middle bg-white">
      <thead>
        <tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acciones</th></tr>
      </thead>
      <tbody>
        {usuarios.map((u) => (
          <tr key={u.id}>
            <td className="text-nowrap">{u.run || '—'}</td>
            <td>{`${u.nombre} ${u.apellidos ?? ''}`.trim()}</td>
            <td>{u.correo}</td>
            <td>
              <Form.Select
                size="sm"
                aria-label={`Rol de ${u.correo}`}
                value={u.rol}
                disabled={u.id === idActual}
                onChange={(e) => alCambiarRol(u, e.target.value)}
              >
                {ROLES.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
              </Form.Select>
            </td>
            <td>
              <Button
                size="sm"
                variant="outline-danger"
                aria-label={`Eliminar a ${u.correo}`}
                disabled={u.id === idActual}
                onClick={() => setPorEliminar(u)}
              >
                Eliminar
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
    <ConfirmarEliminar
      pendiente={porEliminar}
      descripcion={(u) => `al usuario ${u.correo}`}
      alCancelar={() => setPorEliminar(null)}
      alConfirmar={(u) => {
        setPorEliminar(null)
        alEliminar(u)
      }}
    />
    </>
  )
}

export default ListaUsuarios
