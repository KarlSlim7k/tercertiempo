import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { porcentajes, useCintillo } from '../lib/publico.js'
import './cintillo.css'

const NOMBRES_POR_VUELTA = 4
// Enlace del público: la redirección de /juega está en vercel.json.
const DIRECCION = 'tt.crea-contenidos.com/juega'

// Una pantalla por cada grupo de apodos de cada partido con votos.
function armarPaginas(partidos) {
  return partidos.flatMap((partido) => {
    const pct = porcentajes(partido.conteo)
    if (!pct.total) return []
    const grupos = []
    for (let i = 0; i < partido.nombres.length; i += NOMBRES_POR_VUELTA) {
      grupos.push(partido.nombres.slice(i, i + NOMBRES_POR_VUELTA))
    }
    return (grupos.length ? grupos : [[]]).map((nombres, i) => ({ clave: `${partido.id}-${i}`, partido, pct, nombres }))
  })
}

function ganador(partido) {
  const { goles_local: l, goles_visitante: v } = partido
  if (l == null || v == null) return null
  return l > v ? 'L' : l < v ? 'V' : 'E'
}

// Cintillo transparente para vMix (Web Browser 1920×1080): /#/cintillo
// Opciones: ?pos=arriba  ·  ?seg=8 (segundos por pantalla)
export default function Cintillo() {
  const { datos } = useCintillo(10000)
  const [params] = useSearchParams()
  const [turno, setTurno] = useState(0)
  const segundos = Math.max(3, Number(params.get('seg')) || 8)
  const paginas = useMemo(() => armarPaginas(datos?.partidos ?? []), [datos])

  useEffect(() => {
    document.documentElement.classList.add('modo-cintillo')
    return () => document.documentElement.classList.remove('modo-cintillo')
  }, [])

  useEffect(() => {
    const t = setInterval(() => setTurno((n) => n + 1), segundos * 1000)
    return () => clearInterval(t)
  }, [segundos])

  // Al aire nunca se muestran errores ni pantallas de carga.
  if (!datos) return null

  const pagina = paginas.length ? paginas[turno % paginas.length] : null
  const final = pagina && ganador(pagina.partido)
  const eleccion = (r, partido) => (r === 'E' ? 'Empate' : r === 'L' ? partido.local : partido.visitante)

  return (
    <div className={`ct ${params.get('pos') === 'arriba' ? 'ct-arriba' : ''}`}>
      <div className="ct-marca">
        <span>Quiniela</span>
        <strong>del público</strong>
      </div>

      <div className="ct-centro">
        {pagina ? (
          <div key={pagina.clave} className="ct-pagina">
            <div className="ct-partido">
              {['L', 'E', 'V'].map((r) => (
                <span key={r} className={`ct-opcion ${final === r ? 'ct-ganador' : ''}`}>
                  {eleccion(r, pagina.partido)} <b>{pagina.pct[r]}%</b>
                </span>
              ))}
              {final && (
                <span className="ct-final">
                  Final {pagina.partido.goles_local}–{pagina.partido.goles_visitante}
                </span>
              )}
            </div>
            <div className="ct-nombres">
              {pagina.nombres.length ? (
                pagina.nombres.map((n, i) => (
                  <span key={i} className={final === n.resultado ? 'ct-ganador' : ''}>
                    <b>{n.apodo}:</b> {eleccion(n.resultado, pagina.partido)}
                    {final === n.resultado ? ' ✓' : ''}
                  </span>
                ))
              ) : (
                <span>
                  {pagina.partido.liga ? `${pagina.partido.liga} · ` : ''}{pagina.partido.local} vs {pagina.partido.visitante} · {pagina.pct.total} voto
                  {pagina.pct.total === 1 ? '' : 's'}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="ct-pagina">
            <div className="ct-partido">
              <span className="ct-opcion">¿Quién gana esta jornada?</span>
            </div>
            <div className="ct-nombres">
              <span>Manda tu pronóstico desde el celular</span>
            </div>
          </div>
        )}
      </div>

      <div className="ct-invita">
        <span>Participa en</span>
        <strong>{DIRECCION}</strong>
      </div>
    </div>
  )
}
