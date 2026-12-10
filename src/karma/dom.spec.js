// Pruebas de MANIPULACIÓN DEL DOM con Jasmine y Karma (requisito del examen, IE 2.3).
// Revisan que las acciones del usuario cambien el documento HTML real del navegador:
// clases CSS, atributos, elementos que aparecen y desaparecen y opciones que se agregan a una lista.
import { render, screen, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import Registro from '../pages/Registro.jsx'
import ConfirmarEliminar from '../components/ConfirmarEliminar.jsx'
import Encabezado from '../components/Encabezado.jsx'
import { renderizarPagina, renderizarConRouter } from '../test/rutas.js'

describe('Manipulación del DOM', () => {
  it('un error de validación agrega la clase is-invalid y un mensaje al DOM; al corregir, ambos se quitan', async () => {
    const usuario = userEvent.setup()
    renderizarPagina(<Registro />)
    const run = screen.getByLabelText('RUN')

    await usuario.type(run, '12345678-9')
    await usuario.tab() // al salir del campo se valida
    expect(run.classList.contains('is-invalid')).toBeTrue()
    expect(run.parentElement.querySelector('.invalid-feedback').textContent)
      .toBe('El dígito verificador no corresponde a este RUN')

    await usuario.clear(run)
    await usuario.type(run, '12345678-5')
    expect(run.classList.contains('is-invalid')).toBeFalse()
    expect(run.parentElement.querySelector('.invalid-feedback')).toBeNull()
  })

  it('cada campo tiene su <label for> asociado y el atributo autocomplete', () => {
    const { container } = renderizarPagina(<Registro />)
    const campos = container.querySelectorAll('form input, form select')
    expect(campos.length).toBeGreaterThan(10)
    campos.forEach((campo) => {
      expect(container.querySelector(`label[for="${campo.id}"]`)).withContext(campo.name).not.toBeNull()
      expect(campo.hasAttribute('autocomplete')).withContext(campo.name).toBeTrue()
    })
  })

  it('al escribir el correo se agregan sugerencias (<option>) al <datalist> del DOM', async () => {
    const usuario = userEvent.setup()
    renderizarPagina(<Registro />)
    const correo = screen.getByLabelText('Correo electrónico')
    expect(document.getElementById(correo.getAttribute('list') ?? 'no-existe')).toBeNull()

    await usuario.type(correo, 'ana')

    const lista = document.getElementById(correo.getAttribute('list'))
    expect(lista.tagName).toBe('DATALIST')
    expect([...lista.querySelectorAll('option')].map((o) => o.value))
      .toEqual(['ana@duoc.cl', 'ana@profesor.duoc.cl', 'ana@gmail.com'])
  })

  it('elegir una región reemplaza las <option> de la lista de comunas', async () => {
    const usuario = userEvent.setup()
    renderizarPagina(<Registro />)
    const comuna = screen.getByLabelText('Comuna')
    const antes = comuna.querySelectorAll('option').length

    await usuario.selectOptions(screen.getByLabelText('Región'), 'Región de Ñuble')

    const despues = [...comuna.querySelectorAll('option')].map((o) => o.textContent)
    expect(despues.length).toBeGreaterThan(antes)
    expect(despues).toContain('Chillán')
  })

  it('la confirmación de eliminar se inserta en document.body y se quita al cancelar', async () => {
    const usuario = userEvent.setup()
    const alCancelar = jasmine.createSpy('alCancelar')
    const { rerender } = render(
      <ConfirmarEliminar pendiente={{ nombre: 'Kuchen' }} descripcion={(p) => p.nombre} alCancelar={alCancelar} alConfirmar={() => {}} />,
    )
    const dialogo = document.body.querySelector('.modal-dialog')
    expect(dialogo).not.toBeNull()
    expect(within(dialogo).getByText('Kuchen')).toBeTruthy()

    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(alCancelar).toHaveBeenCalled()
    rerender(<ConfirmarEliminar pendiente={null} descripcion={() => ''} alCancelar={alCancelar} alConfirmar={() => {}} />)
    await waitFor(() => expect(document.body.querySelector('.modal.show')).toBeNull(), { timeout: 3000 })
  })

  it('el encabezado dibuja <header> y <nav>, y el número del carrito cambia en el DOM', () => {
    const { container, rerender } = renderizarConRouter(<Encabezado cantidadCarrito={0} usuario={null} alCerrarSesion={() => {}} />)
    expect(container.querySelector('header nav')).not.toBeNull()
    expect(container.querySelector('header .badge').textContent).toBe('0')

    rerender(<MemoryRouter><Encabezado cantidadCarrito={3} usuario={null} alCerrarSesion={() => {}} /></MemoryRouter>)
    expect(container.querySelector('header .badge').textContent).toBe('3')
  })
})
