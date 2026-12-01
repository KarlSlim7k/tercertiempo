import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ultimoProgramaCon } from '../data/programas.js'

// Enlace fijo para vMix: /#/vivo/<horarios|resultados|analisis> abre el deck publicado más reciente.
export default function Vivo() {
  const { tipo } = useParams()
  const programa = ultimoProgramaCon(tipo)

  useEffect(() => {
    if (programa) window.location.replace(`${import.meta.env.BASE_URL}${programa.decks[tipo]}?vivo`)
  }, [programa, tipo])

  return (
    <main className="px-4 py-10 text-center" style={{ color: 'var(--cream)' }}>
      {programa ? `Cargando ${programa.titulo}…` : 'No hay una presentación de ese tipo.'}
    </main>
  )
}
