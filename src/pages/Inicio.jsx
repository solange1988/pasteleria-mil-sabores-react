import { Link } from 'react-router-dom'
import { Container, Row, Col, Button, Ratio } from 'react-bootstrap'
import Catalogo from '../components/Catalogo.jsx'
import Cargando from '../components/Cargando.jsx'
import useCarga from '../hooks/useCarga.js'
import { listarProductos } from '../data/productos.js'
import { useAgregarAlCarrito } from '../context/CarritoContext.jsx'

const IDS_DESTACADOS = [1, 4, 5, 10]

function Inicio() {
  const agregar = useAgregarAlCarrito() // undefined si es Vendedor
  // Los productos vienen del backend: GET /api/v1/productos
  const carga = useCarga(listarProductos, [])

  return (
    <Container>
      {/* Portada */}
      <Row as="section" className="align-items-center py-5 g-4" aria-labelledby="titulo-portada">
        <Col lg={6}>
          <h1 id="titulo-portada" className="mb-3">50 años endulzando a Chile</h1>
          <p className="lh-lg">
            Pastelería Mil Sabores celebra su 50° aniversario como referente de la repostería
            chilena. Famosos por participar en el récord Guinness de la torta más grande del
            mundo en 1995, hoy renovamos nuestra tienda online para ofrecerte una experiencia
            de compra moderna, cercana y llena de tradición.
          </p>
          <Button as={Link} to="/productos" variant="chocolate" size="lg">Ver productos</Button>
        </Col>
        <Col lg={6}>
          <img src="/img/hero-pasteleria.jpg" alt="Pastelería Mil Sabores" className="img-portada" />
        </Col>
      </Row>

      <section aria-labelledby="titulo-destacados">
        <h2 id="titulo-destacados" className="text-center mb-4">Productos destacados</h2>
        <Cargando carga={carga}>
          {(productos) => (
            <Catalogo productos={productos.filter((p) => IDS_DESTACADOS.includes(p.id))} alAgregar={agregar} />
          )}
        </Cargando>
      </section>

      <section aria-labelledby="titulo-historia">
        <h2 id="titulo-historia" className="text-center mt-5 mb-4">Conoce nuestra historia</h2>
        <div className="mx-auto" style={{ maxWidth: 720 }}>
          <Ratio aspectRatio="16x9">
            <iframe
              src="https://www.youtube.com/embed/xvH8Ap_II3A"
              title="Historia Pastelería Mil Sabores"
              allowFullScreen
            />
          </Ratio>
        </div>
      </section>
    </Container>
  )
}

export default Inicio
