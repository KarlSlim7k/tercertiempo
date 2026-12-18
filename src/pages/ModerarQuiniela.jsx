import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const panel = { background: 'var(--panel)', border: '1px solid var(--line)' }
const campo = { background: 'var(--ink)', border: '1px solid var(--line-2)', color: 'var(--cream)' }
const PIN_KEY = 'tercertiempo-moderar-pin'
const FILTROS = [
  ['pendiente', 'Pendientes'],
  ['aprobado', 'Aprobados'],
  ['rechazado', 'Rechazados'],
  ['todos', 'Todos'],
]
const TITULO = 'Moderar la quiniela del público'
const RESULTADO = { L: 'gana local', E: 'empate', V: 'gana visitante' }

// Pitido corto para avisar de apodos nuevos (solo suena si se activó el sonido).
function pitar() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gan = ctx.createGain()
    osc.frequency.value = 880
    gan.gain.value = 0.15
    osc.connect(gan)
    gan.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.25)
    osc.onended = () => ctx.close()
  } catch {
    /* sin audio disponible */
  }
}

const COLOR = { pendiente: 'var(--gold)', aprobado: 'var(--green)', rechazado: 'var(--rose)' }

// Revisión de apodos del público antes de que salgan al aire. Se abre en /#/quiniela/moderar.
// Usa el PIN de administrador; solo se recuerda mientras la pestaña está abierta.
export default function ModerarQuiniela() {
  const [pin, setPin] = useState(() => sessionStorage.getItem(PIN_KEY) ?? '')
  const [escrito, setEscrito] = useState('')
  const [lista, setLista] = useState([])
  const [error, setError] = useState('')
  const [filtro, setFiltro] = useState('pendiente')
  const [busca, setBusca] = useState('')
  const [abierto, setAbierto] = useState(null)
  const [sonido, setSonido] = useState(false)
  const [palabras, setPalabras] = useState([])
  const [nueva, setNueva] = useState('')
  const previos = useRef(null)

  const salir = useCallback(() => {
    sessionStorage.removeItem(PIN_KEY)
    setPin('')
    setLista([])
  }, [])

  const cargar = useCallback(async () => {
    if (!pin) return
    const { data, error: err } = await supabase.rpc('publico_moderar_lista', { p_admin_pin: pin })
    if (err) {
      setError(err.message)
      // Con un PIN equivocado no se sigue intentando.
      if (err.code === '28000') salir()
      return
    }
    sessionStorage.setItem(PIN_KEY, pin)
    setError('')
    setLista(data)
  }, [pin, salir])

  const cargarPalabras = useCallback(async () => {
    if (!pin) return
    const { data } = await supabase.rpc('publico_palabras_lista', { p_admin_pin: pin })
    if (data) setPalabras(data)
  }, [pin])

  useEffect(() => {
    cargarPalabras()
  }, [cargarPalabras])

  useEffect(() => {
    cargar()
    const t = setInterval(cargar, 10000)
    return () => clearInterval(t)
  }, [cargar])

  async function marcar(p, estado) {
    const { error: err } = await supabase.rpc('publico_moderar', {
      p_admin_pin: pin,
      p_participante: p.id,
      p_apodo: p.apodo,
      p_estado: estado,
    })
    await cargar()
    if (err) setError(err.message)
  }

  const pendientesLista = useMemo(() => lista.filter((p) => p.estado === 'pendiente'), [lista])
  const pendientes = pendientesLista.length

  // Aviso de apodos nuevos: número en el título de la pestaña y, si se activó, un pitido.
  useEffect(() => {
    document.title = pendientes ? `(${pendientes}) ${TITULO}` : TITULO
    return () => {
      document.title = 'Tercer Tiempo'
    }
  }, [pendientes])

  useEffect(() => {
    const ids = new Set(pendientesLista.map((p) => p.id))
    if (previos.current && sonido && [...ids].some((id) => !previos.current.has(id))) pitar()
    previos.current = ids
  }, [pendientesLista, sonido])

  const conteo = useMemo(
    () => ({
      pendiente: pendientes,
      aprobado: lista.filter((p) => p.estado === 'aprobado').length,
      rechazado: lista.filter((p) => p.estado === 'rechazado').length,
      todos: lista.length,
    }),
    [lista, pendientes],
  )

  const visibles = useMemo(() => {
    const q = busca.trim().toLowerCase()
    return lista.filter(
      (p) => (filtro === 'todos' || p.estado === filtro) && (!q || p.apodo.toLowerCase().includes(q)),
    )
  }, [lista, filtro, busca])

  async function aprobarPendientes() {
    if (!pendientes) return
    if (!window.confirm(`¿Aprobar los ${pendientes} apodos pendientes? Podrán salir al aire.`)) return
    const { error: err } = await supabase.rpc('publico_moderar_lote', {
      p_admin_pin: pin,
      p_ids: pendientesLista.map((p) => p.id),
      p_estado: 'aprobado',
    })
    await cargar()
    if (err) setError(err.message)
  }

  async function agregarPalabra(e) {
    e.preventDefault()
    if (!nueva.trim()) return
    const { error: err } = await supabase.rpc('publico_palabras_agregar', { p_admin_pin: pin, p_palabra: nueva })
    if (err) setError(err.message)
    else {
      setError('')
      setNueva('')
    }
    await cargarPalabras()
  }

  async function quitarPalabra(palabra) {
    const { error: err } = await supabase.rpc('publico_palabras_quitar', { p_admin_pin: pin, p_palabra: palabra })
    if (err) setError(err.message)
    await cargarPalabras()
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="font-serif text-2xl font-bold" style={{ color: 'var(--cream)' }}>
        {TITULO}
      </h1>

      {!pin ? (
        <form
          className="mt-4 rounded-sm p-4 flex items-end gap-3 flex-wrap"
          style={panel}
          onSubmit={(e) => {
            e.preventDefault()
            setError('')
            setPin(escrito)
            setEscrito('')
          }}
        >
          <label className="text-sm" style={{ color: 'var(--dim)' }}>
            PIN de administrador
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="off"
              value={escrito}
              onChange={(e) => setEscrito(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="block mt-1 rounded-sm px-3 py-2"
              style={campo}
            />
          </label>
          <button type="submit" className="programa-card-btn" disabled={escrito.length !== 6}>
            Entrar
          </button>
        </form>
      ) : (
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-sm" style={{ color: 'var(--dim)' }}>
            {pendientes} por revisar · {lista.length} en total
          </p>
          <span className="flex gap-2">
            <button
              type="button"
              className="programa-card-btn"
              aria-pressed={sonido}
              onClick={() => {
                if (!sonido) pitar()
                setSonido(!sonido)
              }}
            >
              Sonido: {sonido ? 'sí' : 'no'}
            </button>
            <button type="button" className="programa-card-btn" onClick={salir}>
              Salir
            </button>
          </span>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm" style={{ color: 'var(--rose)' }}>
          {error}
        </p>
      )}

      {pin && (
        <>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Filtro por estado">
            {FILTROS.map(([clave, texto]) => (
              <button
                key={clave}
                type="button"
                role="tab"
                aria-selected={filtro === clave}
                onClick={() => setFiltro(clave)}
                className="rounded-sm px-3 py-1.5 text-sm"
                style={
                  filtro === clave
                    ? { background: 'var(--gold)', color: 'var(--ink)', border: '1px solid var(--gold)', fontWeight: 700 }
                    : { color: 'var(--cream)', border: '1px solid var(--line-2)' }
                }
              >
                {texto} ({conteo[clave]})
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-2 flex-wrap">
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar apodo"
              aria-label="Buscar apodo"
              className="flex-1 min-w-[10rem] rounded-sm px-3 py-2"
              style={campo}
            />
            <button type="button" className="programa-card-btn disabled:opacity-40" disabled={!pendientes} onClick={aprobarPendientes}>
              Aprobar todos los pendientes ({pendientes})
            </button>
          </div>
        </>
      )}

      <ul className="mt-4 grid gap-2">
        {pin && visibles.length === 0 && (
          <li className="text-sm" style={{ color: 'var(--dim)' }}>
            {filtro === 'pendiente' && !busca ? 'No hay apodos por revisar.' : 'Sin resultados.'}
          </li>
        )}
        {visibles.map((p) => (
          <li key={p.id} className="rounded-sm p-3" style={panel}>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="min-w-0">
                <strong className="block break-words" style={{ color: 'var(--cream)' }}>{p.apodo}</strong>
                <span className="text-xs" style={{ color: COLOR[p.estado] }}>
                  {p.estado} · {p.votos} voto{p.votos === 1 ? '' : 's'}
                </span>
                {p.votos > 0 && (
                  <button
                    type="button"
                    className="ml-2 text-xs underline"
                    style={{ color: 'var(--dim)' }}
                    aria-expanded={abierto === p.id}
                    onClick={() => setAbierto(abierto === p.id ? null : p.id)}
                  >
                    {abierto === p.id ? 'Ocultar votos' : 'Ver votos'}
                  </button>
                )}
              </span>
              <span className="flex gap-2">
                <button type="button" className="programa-card-btn disabled:opacity-40" disabled={p.estado === 'aprobado'} onClick={() => marcar(p, 'aprobado')}>
                  Aprobar
                </button>
                <button type="button" className="programa-card-btn disabled:opacity-40" disabled={p.estado === 'rechazado'} onClick={() => marcar(p, 'rechazado')}>
                  Rechazar
                </button>
              </span>
            </div>
            {abierto === p.id && (
              <ul className="mt-2 text-xs grid gap-0.5" style={{ color: 'var(--dim)' }}>
                {p.detalle.map((v, i) => (
                  <li key={i}>
                    {v.local} vs {v.visitante}:{' '}
                    <strong style={{ color: 'var(--cream)' }}>
                      {v.resultado === 'L' ? v.local : v.resultado === 'V' ? v.visitante : 'empate'}
                    </strong>{' '}
                    ({RESULTADO[v.resultado]})
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {pin && (
        <section className="mt-8 rounded-sm p-4" style={panel} aria-label="Palabras bloqueadas">
          <h2 className="font-bold" style={{ color: 'var(--cream)' }}>Palabras bloqueadas</h2>
          <p className="mt-1 text-xs" style={{ color: 'var(--dimmer)' }}>
            Un apodo nuevo que las contenga (sin acentos ni signos) se rechaza solo. Puedes aprobarlo a mano.
          </p>
          <form className="mt-2 flex gap-2" onSubmit={agregarPalabra}>
            <input
              type="text"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              maxLength={24}
              aria-label="Palabra a bloquear"
              placeholder="Palabra"
              className="flex-1 rounded-sm px-3 py-2"
              style={campo}
            />
            <button type="submit" className="programa-card-btn" disabled={!nueva.trim()}>
              Agregar
            </button>
          </form>
          <ul className="mt-2 flex flex-wrap gap-2">
            {palabras.length === 0 && (
              <li className="text-xs" style={{ color: 'var(--dim)' }}>Todavía no hay palabras.</li>
            )}
            {palabras.map((w) => (
              <li key={w}>
                <button
                  type="button"
                  onClick={() => quitarPalabra(w)}
                  aria-label={`Quitar ${w}`}
                  className="rounded-sm px-2 py-1 text-xs"
                  style={{ color: 'var(--cream)', border: '1px solid var(--line-2)' }}
                >
                  {w} ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
