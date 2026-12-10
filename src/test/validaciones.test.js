import {
  validarRun,
  digitoVerificadorRun,
  validarApellidos,
  validarDireccion,
  validarCodigoProducto,
  validarCorreoPermitido,
  validarContrasena,
  validarConfirmacion,
  validarNombre,
  validarMensaje,
  validarNumeroPositivo,
} from '../utils/validaciones.js'

describe('validarCorreoPermitido', () => {
  it('acepta correos @duoc.cl, @profesor.duoc.cl y @gmail.com', () => {
    expect(validarCorreoPermitido('ana@duoc.cl').valido).toBe(true)
    expect(validarCorreoPermitido('profe@profesor.duoc.cl').valido).toBe(true)
    expect(validarCorreoPermitido('ana@gmail.com').valido).toBe(true)
  })

  it('rechaza otros dominios con un mensaje claro', () => {
    const resultado = validarCorreoPermitido('ana@hotmail.com')
    expect(resultado.valido).toBe(false)
    expect(resultado.mensaje).toContain('@duoc.cl')
  })

  it('rechaza el correo vacío', () => {
    expect(validarCorreoPermitido('   ')).toEqual({ valido: false, mensaje: 'El correo es obligatorio' })
  })
})

describe('validarContrasena', () => {
  it('acepta entre 4 y 10 caracteres (casos límite)', () => {
    expect(validarContrasena('1234').valido).toBe(true)
    expect(validarContrasena('1234567890').valido).toBe(true)
  })

  it('rechaza 3 y 11 caracteres', () => {
    expect(validarContrasena('123').valido).toBe(false)
    expect(validarContrasena('12345678901').valido).toBe(false)
  })
})

describe('validarConfirmacion', () => {
  it('falla si los valores no coinciden', () => {
    expect(validarConfirmacion('abcd', 'abce', 'contraseña').valido).toBe(false)
  })

  it('pasa si coinciden', () => {
    expect(validarConfirmacion('ana@duoc.cl', 'ana@duoc.cl', 'correo').valido).toBe(true)
  })
})

describe('validaciones de contacto', () => {
  it('el nombre solo admite letras y espacios', () => {
    expect(validarNombre('María José').valido).toBe(true)
    expect(validarNombre('Ana123').valido).toBe(false)
  })

  it('el mensaje necesita al menos 10 caracteres', () => {
    expect(validarMensaje('Hola').valido).toBe(false)
    expect(validarMensaje('Quiero cotizar una torta').valido).toBe(true)
  })
})

describe('validarNumeroPositivo', () => {
  it('rechaza negativos, decimales y texto', () => {
    expect(validarNumeroPositivo('-1').valido).toBe(false)
    expect(validarNumeroPositivo('2.5').valido).toBe(false)
    expect(validarNumeroPositivo('abc').valido).toBe(false)
    expect(validarNumeroPositivo('0').valido).toBe(true)
  })
})

describe('validaciones nuevas: RUN, apellidos, dirección y código de producto', () => {
  it('RUN: acepta el formato con puntos, sin puntos y sin guion si el dígito verificador es correcto', () => {
    expect(validarRun('12.345.678-5').valido).toBe(true)
    expect(validarRun('12345678-5').valido).toBe(true)
    expect(validarRun('123456785').valido).toBe(true)
    expect(validarRun('10000013-k').valido).toBe(true)
  })

  it('RUN: rechaza vacío, formato incorrecto y dígito verificador que no corresponde', () => {
    expect(validarRun('').mensaje).toBe('El RUN es obligatorio')
    expect(validarRun('abc').mensaje).toMatch(/Formato no válido/)
    expect(validarRun('12345678-9').mensaje).toBe('El dígito verificador no corresponde a este RUN')
  })

  it('el dígito verificador se calcula con módulo 11', () => {
    expect(digitoVerificadorRun('12345678')).toBe('5')
    expect(digitoVerificadorRun('19876543')).toBe('0')
    expect(digitoVerificadorRun('10000013')).toBe('K')
  })

  it('apellidos y dirección son obligatorios', () => {
    expect(validarApellidos('').valido).toBe(false)
    expect(validarApellidos('Pérez 2').valido).toBe(false)
    expect(validarApellidos('Pérez Soto').valido).toBe(true)
    expect(validarDireccion('').valido).toBe(false)
    expect(validarDireccion('Av. Collín 123').valido).toBe(true)
  })

  it('código de producto: 3 a 20 letras, números o guiones', () => {
    expect(validarCodigoProducto('TC001').valido).toBe(true)
    expect(validarCodigoProducto('').valido).toBe(false)
    expect(validarCodigoProducto('TC 001').valido).toBe(false)
  })
})
