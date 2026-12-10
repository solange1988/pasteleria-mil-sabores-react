import { Form } from 'react-bootstrap'

// Campo de formulario con su etiqueta (asociada con htmlFor/id), sugerencias y mensaje de error.
// "form" es lo que devuelve useFormulario. El resto de props (type, as, rows, placeholder...)
// se pasan directo al <Form.Control>. "id" es opcional: sirve cuando dos formularios de la misma
// página tienen un campo con el mismo nombre (el id del HTML debe ser único).
// - autoComplete: siempre se envía al <input> (por defecto "on") para que el navegador ofrezca autocompletar.
// - sugerencias: lista de textos o función (valorActual) => lista. Se dibujan en un <datalist>
//   y el navegador las muestra al escribir (por ejemplo, los dominios de correo permitidos).
// - ayuda: texto corto bajo el campo que explica el formato esperado.
function CampoTexto({ etiqueta, name, form, id, sugerencias, ayuda, autoComplete = 'on', ...resto }) {
  const error = form.errores[name]
  const idCampo = id ?? name
  const valor = form.valores[name]
  const opciones = typeof sugerencias === 'function' ? sugerencias(valor) : sugerencias
  const idLista = opciones?.length ? `${idCampo}-sugerencias` : undefined
  return (
    <Form.Group className="mb-3" controlId={idCampo}>
      <Form.Label className="fw-bold">{etiqueta}</Form.Label>
      <Form.Control
        name={name}
        value={valor}
        onChange={form.cambiar}
        onBlur={form.alSalir}
        isInvalid={Boolean(error)}
        autoComplete={autoComplete}
        list={idLista}
        aria-describedby={ayuda ? `${idCampo}-ayuda` : undefined}
        {...resto}
      />
      {idLista && (
        <datalist id={idLista}>
          {opciones.map((opcion) => <option key={opcion} value={opcion} />)}
        </datalist>
      )}
      {ayuda && !error && <Form.Text id={`${idCampo}-ayuda`} muted>{ayuda}</Form.Text>}
      {error && (
        <Form.Control.Feedback type="invalid" role="alert">
          {error}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  )
}

export default CampoTexto
