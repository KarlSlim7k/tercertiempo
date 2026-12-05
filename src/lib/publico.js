import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// Quiniela del público: ver supabase/migrations/20261204_quiniela_publico.sql
export const APODO_MAX = 24
const DISPOSITIVO_KEY = 'tercertiempo-publico-dispositivo'
let dispositivoEnMemoria = null

// Identifica al teléfono para que cada quien edite solo sus votos. No es un dato personal.
export function idDispositivo() {
  try {
    const guardado = localStorage.getItem(DISPOSITIVO_KEY)
    if (guardado) return guardado
  } catch {
    /* almacenamiento no disponible */
  }
  dispositivoEnMemoria ??= crypto.randomUUID()
  try {
    localStorage.setItem(DISPOSITIVO_KEY, dispositivoEnMemoria)
  } catch {
    /* el identificador dura solo esta visita */
  }
  return dispositivoEnMemoria
}

// Jornada más reciente con conteos y apodos aprobados. Si falla una recarga se conserva lo último bueno.
export function useCintillo(cadaMs = 10000) {
  const [datos, setDatos] = useState(null)
  const [estado, setEstado] = useState('cargando') // cargando | listo | error

  const cargar = useCallback(async () => {
    const { data, error } = await supabase.rpc('publico_cintillo')
    if (error) {
      setEstado((e) => (e === 'listo' ? e : 'error'))
      return
    }
    setDatos(data)
    setEstado('listo')
  }, [])

  useEffect(() => {
    cargar()
    const t = setInterval(cargar, cadaMs)
    return () => clearInterval(t)
  }, [cargar, cadaMs])

  return { datos, estado, recargar: cargar }
}

// Porcentajes enteros de L, E y V.
export function porcentajes(conteo) {
  const total = conteo.L + conteo.E + conteo.V
  const de = (n) => (total ? Math.round((n * 100) / total) : 0)
  return { total, L: de(conteo.L), E: de(conteo.E), V: de(conteo.V) }
}
