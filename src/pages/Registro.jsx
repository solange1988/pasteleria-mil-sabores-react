import { useState } from 'react'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import CampoTexto from '../components/CampoTexto.jsx'
import CamposRegion from '../components/CamposRegion.jsx'
import useFormulario from '../hooks/useFormulario.js'
import { registrarUsuario } from '../data/usuarios.js'
import { descuentoDe } from '../utils/descuentos.js'
import {
  sugerirCorreos,
  validarRun,
  validarNombreCompleto,
  validarApellidos,
  validarDireccion,
  validarCorreoPermitido,
  validarConfirmacion,
  validarContrasena,
  validarFechaNacimiento,
  validarCodigoPromocional,
} from '../utils/validaciones.js'

const INICIAL = {
  run: '', nombre: '', apellidos: '', correo: '', confirmarCorreo: '', contrasena: '', confirmarContrasena: '',
  fechaNacimiento: '', codigo: '', telefono: '', region: '', comuna: '', direccion: '',
}

// El segundo parámetro "todos" permite comparar con otro campo del formulario
const VALIDADORES = {
  run: validarRun,
  nombre: validarNombreCompleto,
  apellidos: validarApellidos,
  correo: validarCorreoPermitido,
  confirmarCorreo: (valor, todos) => validarConfirmacion(valor, todos.correo, 'correo'),
  contrasena: validarContrasena,
  confirmarContrasena: (valor, todos) => validarConfirmacion(valor, todos.contrasena, 'contraseña'),
  fechaNacimiento: validarFechaNacimiento,
  codigo: validarCodigoPromocional,
  direccion: validarDireccion,
}

function Registro() {
  const form = useFormulario(INICIAL, VALIDADORES)
  // resultado: null | { ok: true, descuento } | { ok: false, mensaje }
  const [resultado, setResultado] = useState(null)

  const [enviando, setEnviando] = useState(false)

  // POST /api/v1/auth/registro. El backend vuelve a validar todo (correo repetido, dominio, código...)
  async function enviar(evento) {
    evento.preventDefault()
    if (!form.validarTodo()) {
      setResultado(null)
      return
    }
    const { confirmarCorreo, confirmarContrasena, ...datos } = form.valores // eslint-disable-line no-unused-vars
    setEnviando(true)
    try {
      const respuesta = await registrarUsuario(datos)
      setResultado({ ok: true, descuento: descuentoDe(respuesta.usuario) })
      form.reiniciar()
    } catch (error) {
      // 400 con errores por campo: se muestran junto a cada campo; otros errores, arriba del formulario
      form.mostrarErrores(error.campos)
      setResultado({ ok: false, mensaje: error.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Container as="section" className="py-5" style={{ maxWidth: 640 }}>
      <Card className="shadow-sm border-0 p-4">
        <h1 className="text-center fs-2">Crear cuenta</h1>
        {resultado?.ok && (
          <Alert variant="success">
            ¡Registro exitoso! Ya puedes iniciar sesión.
            {resultado.descuento.porcentaje > 0 && ` Tienes ${resultado.descuento.porcentaje}% de descuento: ${resultado.descuento.motivo}.`}
          </Alert>
        )}
        {resultado && !resultado.ok && <Alert variant="danger">{resultado.mensaje}</Alert>}
        <Form noValidate onSubmit={enviar}>
          <CampoTexto etiqueta="RUN" name="run" form={form} placeholder="Ej: 12345678-5" autoComplete="off" maxLength={12}
            ayuda="Sin puntos y con guion. Se revisa el dígito verificador." />
          <CampoTexto etiqueta="Nombre" name="nombre" form={form} autoComplete="given-name" maxLength={100} />
          <CampoTexto etiqueta="Apellidos" name="apellidos" form={form} autoComplete="family-name" maxLength={100} />
          <CampoTexto etiqueta="Correo electrónico" name="correo" type="email" form={form} autoComplete="email" maxLength={100}
            sugerencias={sugerirCorreos} ayuda="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com" />
          <CampoTexto etiqueta="Confirmar correo" name="confirmarCorreo" type="email" form={form} autoComplete="email" maxLength={100}
            sugerencias={sugerirCorreos} />
          <CampoTexto etiqueta="Contraseña" name="contrasena" type="password" form={form} autoComplete="new-password" maxLength={10}
            ayuda="Entre 4 y 10 caracteres." />
          <CampoTexto etiqueta="Confirmar contraseña" name="confirmarContrasena" type="password" form={form} autoComplete="new-password" />
          <CampoTexto etiqueta="Fecha de nacimiento (opcional)" name="fechaNacimiento" type="date" form={form} autoComplete="bday" />
          <CampoTexto etiqueta="Código promocional (opcional)" name="codigo" form={form} placeholder="Ej: FELICES50" autoComplete="off"
            sugerencias={['FELICES50']} />
          <CampoTexto etiqueta="Teléfono (opcional)" name="telefono" type="tel" form={form} autoComplete="tel" />
          <CamposRegion form={form} />
          <CampoTexto etiqueta="Dirección" name="direccion" form={form} autoComplete="street-address" placeholder="Calle y número" maxLength={200} />
          <Button type="submit" variant="chocolate" className="w-100" disabled={enviando}>
            {enviando ? 'Registrando...' : 'Registrar'}
          </Button>
        </Form>
      </Card>
    </Container>
  )
}

export default Registro
