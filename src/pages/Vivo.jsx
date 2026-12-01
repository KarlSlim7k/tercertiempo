import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ultimoProgramaCon } from '../data/programas.js'

// Enlace fijo para vMix: /#/vivo/<horarios|resultados|analisis> muestra el deck publicado más reciente.
// Los botones usan BrowserNavigate hacia /#/vivo/<tipo>/sig o /ant: solo cambia el fragmento de la URL,
// así que no depende del historial del navegador ni de haber hecho clic en la página.
const TECLAS = { sig: 'ArrowRight', ant: 'ArrowLeft' }

export default function Vivo() {
  const { tipo, accion } = useParams()
  const navigate = useNavigate()
  const marco = useRef(null)
  const [cargado, setCargado] = useState(null)

  const programa = ultimoProgramaCon(tipo)
  const src = programa && `${import.meta.env.BASE_URL}${programa.decks[tipo]}?vivo`

  useEffect(() => {
    const tecla = TECLAS[accion]
    if (!tecla || !src || cargado !== src) return

    const deck = marco.current.contentWindow
    deck.dispatchEvent(new deck.KeyboardEvent('keydown', { key: tecla }))
    const actual = [...deck.document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('active'))
    sessionStorage.setItem(src, actual)
    // Se regresa al enlace base para que la misma orden pueda repetirse.
    navigate(`/vivo/${tipo}`, { replace: true })
  }, [accion, cargado, src, tipo, navigate])

  // Si vMix recarga la página completa al recibir una orden, se retoma la diapositiva en la que iba.
  function alCargar() {
    const deck = marco.current.contentWindow
    if (TECLAS[accion]) deck.show?.(Number(sessionStorage.getItem(src) ?? 0))
    deck.focus()
    setCargado(src)
  }

  if (!programa) {
    return (
      <main className="px-4 py-10 text-center" style={{ color: 'var(--cream)' }}>
        No hay una presentación de ese tipo.
      </main>
    )
  }

  return (
    <iframe
      key={src}
      ref={marco}
      src={src}
      title={programa.titulo}
      onLoad={alCargar}
      allow="fullscreen"
      className="fixed inset-0 z-50 w-full h-full border-0"
    />
  )
}
