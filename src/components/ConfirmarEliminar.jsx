import { Modal, Button } from 'react-bootstrap'

// Ventana de confirmación antes de eliminar algo (producto, usuario...).
// - pendiente: lo que se quiere eliminar, o null si la ventana está cerrada
// - descripcion(pendiente): texto que identifica qué se va a eliminar
// - alConfirmar(pendiente) y alCancelar(): funciones que entrega el padre
function ConfirmarEliminar({ pendiente, descripcion, alConfirmar, alCancelar }) {
  return (
    <Modal show={Boolean(pendiente)} onHide={alCancelar} centered>
      <Modal.Header closeButton>
        <Modal.Title as="h2" className="fs-5">Confirmar eliminación</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        ¿Seguro que quieres eliminar <strong>{pendiente ? descripcion(pendiente) : ''}</strong>? Esta acción no se puede deshacer.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={alCancelar}>Cancelar</Button>
        <Button variant="danger" onClick={() => alConfirmar(pendiente)}>Sí, eliminar</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ConfirmarEliminar
