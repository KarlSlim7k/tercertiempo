import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { APODO_MAX, idDispositivo, porcentajes, useCintillo } from '../lib/publico.js'
import { formatoInicio, useAhora } from '../lib/usePronosticos.js'

const panel = { background: 'var(--panel)', border: '1px solid var(--line)' }
const campo = { background: 'var(--ink)', border: '1px solid var(--line-2)', color: 'var(--cream)' }
const ESTADOS = {
  pendiente: 'Tu apodo está en revisión. Tus votos ya cuentan.',
  aprobado: 'Tu apodo fue aprobado: puede salir al aire.',
  rechazado: 'Tu apodo no fue aprobado. Cámbialo y vuelve a elegir un partido.',
}

// Formulario del público: apodo y un toque por partido. Se abre en /#/quiniela.
export default function QuinielaPublico() {
  const { datos, estado, recargar } = useCintillo(30000)
  const [apodo, setApodo] = useState('')
  const [mios, setMios] = useState({ estado: null, votos: {} })
  const [guardando, setGuardando] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const ahora = useAhora(15000)

  const cargarMios = useCallback(async () => {
    const { data } = await supabase.rpc('publico_mis_votos', { p_dispositivo: idDispositivo() })
    if (!data) return
    setMios({ estado: data.estado, votos: data.votos })
    setApodo((actual) => actual || data.apodo)
  }, [])

  useEffect(() => {
    cargarMios()
  }, [cargarMios])

  async function votar(partido, resultado) {
    const limpio = apodo.trim()
    if (limpio.length < 2) {
      setError('Primero escribe tu apodo.')
      document.getElementById('apodo')?.focus()
      return
    }
    setError('')
    setAviso('')
    setGuardando(partido.id)
    const { error: err } = await supabase.rpc('publico_votar', {
      p_dispositivo: idDispositivo(),
      p_apodo: limpio,
      p_partido: partido.id,
      p_resultado: resultado,
    })
    if (err) setError(err.message)
    else {
      setAviso(`Voto guardado: ${partido.local} vs ${partido.visitante}`)
      await Promise.all([cargarMios(), recargar()])
    }
    setGuardando(null)
  }

  const partidos = datos?.partidos ?? []

  // Por liga; dentro de cada una, primero los abiertos y al final los cerrados.
  const grupos = useMemo(() => {
    const porLiga = new Map()
    for (const p of partidos) {
      if (!porLiga.has(p.liga)) porLiga.set(p.liga, [])
      porLiga.get(p.liga).push(p)
    }
    const cerrado = (p) => ahora >= new Date(p.inicio)
    return [...porLiga].map(([liga, lista]) => ({
      liga,
      partidos: [...lista].sort((a, b) => cerrado(a) - cerrado(b) || new Date(a.inicio) - new Date(b.inicio)),
    }))
  }, [partidos, ahora])

  const abiertos = partidos.filter((p) => ahora < new Date(p.inicio))
  const votados = abiertos.filter((p) => mios.votos[p.id]).length

  return (
    <main className="max-w-xl mx-auto px-4 pb-8 pt-8">
      <p className="masthead-kicker text-[11px] mb-1">Participa desde casa</p>
      <h1 className="font-serif text-3xl font-bold" style={{ color: 'var(--cream)' }}>
        Quiniela del público
      </h1>
      {datos?.jornada && (
        <p className="mt-1 text-sm" style={{ color: 'var(--dim)' }}>
          {grupos.map((g) => g.liga).join(' y ') || datos.jornada.liga}
        </p>
      )}

      {/* Apodo y avance siempre a la vista, debajo del encabezado del sitio. */}
      <div className="sticky top-[65px] z-10 mt-5 rounded-sm p-3 shadow-lg" style={{ ...panel, background: 'var(--ink)' }}>
        <label htmlFor="apodo" className="text-xs block" style={{ color: 'var(--dim)' }}>
          Tu apodo
        </label>
        <input
          id="apodo"
          type="text"
          autoComplete="nickname"
          maxLength={APODO_MAX}
          value={apodo}
          onChange={(e) => setApodo(e.target.value)}
          className="mt-1 w-full rounded-sm px-3 py-1.5 text-base"
          style={campo}
        />
        <p className="mt-1.5 text-xs flex justify-between gap-2" style={{ color: 'var(--dimmer)' }}>
          <span>Puede salir en la transmisión. Sin teléfono ni datos personales.</span>
          {abiertos.length > 0 && (
            <strong className="whitespace-nowrap" style={{ color: votados === abiertos.length ? 'var(--green)' : 'var(--gold)' }}>
              Votaste {votados} de {abiertos.length}
            </strong>
          )}
        </p>
        {mios.estado && (
          <p role="status" className="mt-1 text-xs" style={{ color: mios.estado === 'rechazado' ? 'var(--rose)' : 'var(--gold)' }}>
            {ESTADOS[mios.estado]}
          </p>
        )}
        {aviso && !error && (
          <p role="status" className="mt-1 text-xs" style={{ color: 'var(--green)' }}>
            ✓ {aviso}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-1 text-xs" style={{ color: 'var(--rose)' }}>
            {error}
          </p>
        )}
      </div>

      {estado === 'cargando' && <p className="mt-4" style={{ color: 'var(--dim)' }}>Cargando…</p>}
      {estado === 'error' && (
        <p role="alert" className="mt-4" style={{ color: 'var(--rose)' }}>
          La quiniela no está disponible por ahora. Intenta más tarde.
        </p>
      )}

      {grupos.map((g) => (
        <section key={g.liga} aria-label={g.liga} className="mt-6">
          <h2 className="masthead-kicker text-[12px] mb-2">{g.liga}</h2>
          <ul className="grid gap-3">
            {g.partidos.map((p) => {
              const cerrado = ahora >= new Date(p.inicio)
              const elegido = mios.votos[p.id]
              const pct = porcentajes(p.conteo)
              return (
                <li key={p.id} className="rounded-sm p-3" style={{ ...panel, opacity: cerrado ? 0.6 : 1 }}>
                  <p className="text-[11px] flex justify-between gap-2" style={{ color: 'var(--dimmer)' }}>
                    <span>{formatoInicio(p.inicio)}</span>
                    <span style={{ color: cerrado ? 'var(--rose)' : elegido ? 'var(--green)' : 'var(--gold)' }}>
                      {guardando === p.id ? 'Guardando…' : cerrado ? 'Cerrado' : elegido ? '✓ Guardado' : 'Elige'}
                    </span>
                  </p>
                  <p className="mt-1 font-bold text-center" style={{ color: 'var(--cream)' }}>
                    {p.local} <span style={{ color: 'var(--dimmer)' }}>vs</span> {p.visitante}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      ['L', p.local],
                      ['E', 'Empate'],
                      ['V', p.visitante],
                    ].map(([clave, texto]) => (
                      <button
                        key={clave}
                        type="button"
                        disabled={cerrado || guardando !== null}
                        aria-pressed={elegido === clave}
                        aria-label={clave === 'E' ? 'Empate' : `Gana ${texto}`}
                        onClick={() => votar(p, clave)}
                        className="rounded-sm px-2 py-2 text-sm leading-tight disabled:opacity-60"
                        style={
                          elegido === clave
                            ? { background: 'var(--gold)', color: 'var(--ink)', border: '1px solid var(--gold)', fontWeight: 700 }
                            : { color: 'var(--cream)', border: '1px solid var(--line-2)' }
                        }
                      >
                        {texto}
                        {pct.total > 0 && <span className="block text-[11px] opacity-80">{pct[clave]} %</span>}
                      </button>
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </main>
  )
}
