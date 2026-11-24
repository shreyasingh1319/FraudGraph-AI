
import { useEffect, useState } from 'react'
import CytoscapeComponent from 'react-cytoscapejs'
import axios from 'axios'

function FraudGraph() {
  const [elements, setElements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cyInstance, setCyInstance] = useState(null)

  useEffect(() => {
    axios.get('http://127.0.0.1:8002/graph-data')
      .then(response => {
        setElements([
          ...response.data.nodes,
          ...response.data.edges
        ])
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setError('Unable to load fraud network graph.')
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!cyInstance || elements.length === 0) return

    const cy = cyInstance

    const arrangeGraph = () => {
      cy.resize()

      const layout = cy.layout({
        name: 'cose',
        animate: false,
        randomize: true,
        fit: true,
        padding: 80,
        nodeRepulsion: 12000,
        idealEdgeLength: 130,
        edgeElasticity: 100,
        nestingFactor: 1,
        gravity: 0.4,
        componentSpacing: 180,
        numIter: 1000
      })

      layout.one('layoutstop', () => {
        cy.resize()
        cy.fit(cy.elements(), 80)
        cy.center()
      })

      layout.run()
    }

    arrangeGraph()
    window.addEventListener('resize', arrangeGraph)

    return () => {
      window.removeEventListener('resize', arrangeGraph)
    }
  }, [cyInstance, elements])

  const stylesheet = [
    {
      selector: 'node',
      style: {
        'label': 'data(label)',
        'font-size': 12,
        'font-weight': 'bold',
        'text-valign': 'center',
        'text-halign': 'center',
        'text-wrap': 'wrap',
        'color': '#ffffff',
        'text-outline-color': '#10172c',
        'text-outline-width': 2,
        'width': 72,
        'height': 72,
        'border-width': 2,
        'background-opacity': 1
      }
    },
    {
      selector: 'node[type="Account"]',
      style: {
        'background-color': '#1769ff',
        'border-color': '#7db5ff',
        'shadow-blur': 20,
        'shadow-color': '#2684ff',
        'shadow-opacity': 0.8,
        'shadow-offset-x': 0,
        'shadow-offset-y': 0
      }
    },
    {
      selector: 'node[type="Complaint"]',
      style: {
        'background-color': '#e56b22',
        'border-color': '#ffb36b',
        'shadow-blur': 16,
        'shadow-color': '#ff852e',
        'shadow-opacity': 0.65
      }
    },
    {
      selector: 'node[type="UPI"]',
      style: {
        'background-color': '#079b80',
        'border-color': '#5fffd7',
        'shadow-blur': 20,
        'shadow-color': '#00e6b8',
        'shadow-opacity': 0.8
      }
    },
    {
      selector: 'node[type="Device"]',
      style: {
        'background-color': '#7839db',
        'border-color': '#c5a2ff',
        'shadow-blur': 20,
        'shadow-color': '#985bff',
        'shadow-opacity': 0.8
      }
    },
    {
      selector: 'edge',
      style: {
        'width': 2.5,
        'line-color': '#526fa9',
        'target-arrow-color': '#64aaff',
        'target-arrow-shape': 'triangle',
        'arrow-scale': 1.2,
        'curve-style': 'bezier',
        'opacity': 0.9
      }
    }
  ]

  if (loading) {
    return <p>Loading fraud network...</p>
  }

  if (error) {
    return <p style={{ color: '#ff7777' }}>{error}</p>
  }

  return (
    <div style={{
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      marginTop: '35px',
      fontFamily: 'Inter, Arial, sans-serif'
    }}>

      <div style={{
        background: 'linear-gradient(145deg, #111c35, #0a1225)',
        border: '1px solid #293e68',
        borderRadius: '18px',
        overflow: 'hidden',
        width: '100%',
        boxShadow: '0 12px 40px rgba(0,0,0,0.35), 0 0 25px rgba(37,99,235,0.08)'
      }}>

        <div style={{
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '18px',
          borderBottom: '1px solid #293e68'
        }}>
          <div>
            <h2 style={{
              margin: 0,
              fontSize: '23px',
              color: '#e7efff'
            }}>
              ◈ Fraud Network Graph
            </h2>
            <p style={{
              margin: '7px 0 0',
              color: '#8198bd',
              fontSize: '13px'
            }}>
              Interactive financial fraud relationship mapping
            </p>
          </div>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px',
            fontSize: '13px',
            fontWeight: 'bold'
          }}>
            <span style={{ color: '#60a5fa' }}>● Account</span>
            <span style={{ color: '#fb923c' }}>● Complaint</span>
            <span style={{ color: '#34d399' }}>● UPI ID</span>
            <span style={{ color: '#c084fc' }}>● Device</span>
          </div>
        </div>

        <div style={{
          width: '100%',
          height: '650px',
          minWidth: 0,
          position: 'relative',
          background: 'radial-gradient(circle at center, #142444 0%, #0b1429 55%, #080f20 100%)',
          overflow: 'hidden'
        }}>
          <CytoscapeComponent
            elements={elements}
            stylesheet={stylesheet}
            layout={{ name: 'preset' }}
            cy={cy => setCyInstance(cy)}
            style={{
              width: '100%',
              height: '100%',
              display: 'block'
            }}
          />
        </div>

        <div style={{
          padding: '17px 22px',
          background: '#101b32',
          borderTop: '1px solid #293e68',
          color: '#9db0d0',
          fontSize: '13px',
          lineHeight: '1.7'
        }}>
          <span style={{ color: '#65a8ff', fontWeight: 'bold' }}>
            INVESTIGATION NOTE
          </span>
          <br />
          This graph displays relationships between accounts, complaints,
          UPI IDs and devices. Shared identifiers are investigation leads,
          not proof of fraud.
        </div>

      </div>
    </div>
  )
}

export default FraudGraph
