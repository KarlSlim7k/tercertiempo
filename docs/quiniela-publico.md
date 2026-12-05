# Quiniela del público

Los espectadores eligen local, empate o visitante desde el celular y sus apodos salen en un cintillo.

| Para quién | Enlace |
|---|---|
| Público | `https://tercertiempo-tau.vercel.app/q` (corto; lleva a `/#/quiniela`) |
| Moderación | `https://tercertiempo-tau.vercel.app/#/quiniela/moderar` |
| vMix | `https://tercertiempo-tau.vercel.app/#/cintillo` |

## Antes de usarla (una sola vez)

1. Aplicar `supabase/migrations/20261204_quiniela_publico.sql` en el proyecto de Supabase.
2. Después, publicar el sitio. En ese orden, para que la página no salga con error.

## En cada programa

1. La quiniela usa **la jornada más reciente**; se carga igual que siempre (`scripts/pronosticos-admin.mjs jornada`).
2. Fija el enlace corto en un comentario del en vivo y ponlo en la descripción: quien ve desde el celular lo toca sin salir a escribirlo. Cada partido se cierra a su hora de inicio.
3. Abre moderación (PIN de administrador) y aprueba o rechaza apodos. La lista se actualiza sola.
4. Pon el cintillo al aire cuando quieras.

## vMix

- *Add Input → Web Browser*, 1920×1080, con el enlace del cintillo. Agrégalo al final de la lista.
- Ponlo en un canal de overlay para mostrarlo y quitarlo (botón en pantalla o atajo `OverlayInput` en la X-Touch).
- Opciones: `#/cintillo?pos=arriba` y `#/cintillo?seg=10` (segundos por pantalla; 8 si no se indica).
- Si coincide con la publicidad de overlayspro, que va abajo, usa `?pos=arriba`.

## Qué se ve

- Porcentajes por partido y hasta cuatro apodos por pantalla (los 40 más recientes por partido).
- Cuando hay resultado final, los aciertos se marcan en verde.
- Sin votos, muestra la invitación a participar.
- Los cambios tardan hasta 10 segundos. Para quitar algo de inmediato, apaga el overlay en vMix.

## Reglas y límites

- Solo salen apodos aprobados. Si alguien cambia su apodo, vuelve a revisión.
- Los porcentajes cuentan apodos pendientes y aprobados; rechazar uno también quita sus votos.
- Un voto por partido **por navegador**. Quien use varios teléfonos o borre datos puede votar de nuevo: no usarla para premios.
- Máximo 60 registros nuevos por minuto.
- No hay tabla de puntos del público todavía.
