import { Link, useParams } from 'react-router-dom'
import { Container, Row, Col, Card, Alert } from 'react-bootstrap'
import Catalogo from '../components/Catalogo.jsx'
import Cargando from '../components/Cargando.jsx'
import useCarga from '../hooks/useCarga.js'
import { listarProductos, categoriasDe } from '../data/productos.js'
import { crearSlug } from '../utils/formato.js'
import { useAgregarAlCarrito } from '../context/CarritoContext.jsx'

// Ruta /categorias: muestra todas las categorías.
// Ruta /categorias/:slug: muestra los productos de esa categoría (/categorias/tortas-cuadradas).
function Categorias() {
  const { slug } = useParams()
  const agregar = useAgregarAlCarrito() // undefined si es Vendedor
  const carga = useCarga(listarProductos, [])
  return (
    <Cargando carga={carga}>
      {(productos) => <VistaCategorias productos={productos} slug={slug} alAgregar={agregar} />}
    </Cargando>
  )
}

function VistaCategorias({ productos, slug, alAgregar }) {
  const categorias = categoriasDe(productos)

  if (slug) {
    const categoria = categorias.find((c) => crearSlug(c) === slug)
    return (
      <Container as="section" className="py-4">
        <Link to="/categorias">&larr; Todas las categorías</Link>
        {categoria ? (
          <>
            <h1 className="text-center my-3">{categoria}</h1>
            <Catalogo productos={productos.filter((p) => p.categoria === categoria)} alAgregar={alAgregar} />
          </>
        ) : (
          <Alert variant="warning" className="mt-3">Esa categoría no existe.</Alert>
        )}
      </Container>
    )
  }

  return (
    <Container as="section" className="py-4">
      <h1 className="text-center mb-4">Categorías</h1>
      <Row xs={1} sm={2} lg={4} className="g-4">
        {categorias.map((categoria) => {
          const deLaCategoria = productos.filter((p) => p.categoria === categoria)
          return (
            <Col key={categoria}>
              <Card className="h-100 shadow-sm border-0 text-center">
                <Link to={`/categorias/${crearSlug(categoria)}`}>
                  <Card.Img variant="top" src={deLaCategoria[0].imagen} alt={categoria} className="img-producto" />
                </Link>
                <Card.Body>
                  <Card.Title as="h2" className="fs-5">
                    <Link to={`/categorias/${crearSlug(categoria)}`} className="text-reset text-decoration-none">{categoria}</Link>
                  </Card.Title>
                  <Card.Text className="text-secondary">{deLaCategoria.length} productos</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          )
        })}
      </Row>
    </Container>
  )
}

export default Categorias
