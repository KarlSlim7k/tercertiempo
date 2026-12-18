import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const panel = { background: 'var(--panel)', border: '1px solid var(--line)' }
const campo = { background: 'var(--ink)', border: '1px solid var(--line-2)', color: 'var(--cream)' }
const PIN_KEY = 'tercertiempo-moderar-pin'
const COLOR = { pendiente: 'var(--gold)', aprobado: 'var(--green)', rechazado: 'var(--rose)' }

// Revisión de apodos del público antes de que salgan al aire. Se abre en /#/quiniela/moderar.
// Usa el PIN de administrador; solo se recuerda mientras la pestaña está abierta.
export default function ModerarQuiniela() {
  const [pin, setPin] = useState(() => sessionStorage.getItem(PIN_KEY) ?? '')
  const [escrito, setEscrito] = useState('')
  const [lista, setLista] = useState([])
  const [error, setError] = useState('')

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

  const pendientes = lista.filter((p) => p.estado === 'pendiente').length

  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <h1 className="font-serif text-2xl font-bold" style={{ color: 'var(--cream)' }}>
        Moderar la quiniela del público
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
          <button type="button" className="programa-card-btn" onClick={salir}>
            Salir
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm" style={{ color: 'var(--rose)' }}>
          {error}
        </p>
      )}

      <ul className="mt-4 grid gap-2">
        {lista.map((p) => (
          <li key={p.id} className="rounded-sm p-3 flex items-center justify-between gap-3 flex-wrap" style={panel}>
            <span className="min-w-0">
              <strong className="block break-words" style={{ color: 'var(--cream)' }}>{p.apodo}</strong>
              <span className="text-xs" style={{ color: COLOR[p.estado] }}>
                {p.estado} · {p.votos} voto{p.votos === 1 ? '' : 's'}
              </span>
            </span>
            <span className="flex gap-2">
              <button type="button" className="programa-card-btn disabled:opacity-40" disabled={p.estado === 'aprobado'} onClick={() => marcar(p, 'aprobado')}>
                Aprobar
              </button>
              <button type="button" className="programa-card-btn disabled:opacity-40" disabled={p.estado === 'rechazado'} onClick={() => marcar(p, 'rechazado')}>
                Rechazar
              </button>
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
