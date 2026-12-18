# Plan: mejoras de la quiniela del público e integración con crea_overlays_vmix

Ordenado por prioridad. Cada fase se puede publicar sola. Nada de esto está aplicado todavía.

## Fase 1 · Antes del próximo programa (urgente, riesgo bajo)

| # | Tarea | Dónde | Hecho cuando |
|---|---|---|---|
| 1.1 | Corregir «Napoles» → «Nápoles» (jornada `pfa-j1` y cualquier deck) | `scripts/jornada-pfa-j1.json`, recargar con `pronosticos-admin.mjs jornada` | El formulario muestra «Nápoles» |
| 1.2 | Separar el formulario por liga (encabezados «Primera Fuerza Especial» / «Primera Fuerza A») en vez de mezclar por hora | `src/pages/QuinielaPublico.jsx` | Cada liga sale en su bloque, ordenada por hora |
| 1.3 | Partidos cerrados al final y atenuados | `QuinielaPublico.jsx` | Los abiertos siempre quedan arriba |
| 1.4 | Contador «Votaste X de N» y confirmación visible de voto guardado | `QuinielaPublico.jsx` | Se actualiza al votar |
| 1.5 | Apodo siempre a la vista: barra fija arriba con el apodo, o aviso al tocar un partido sin apodo (hoy solo sale un error en rojo arriba) | `QuinielaPublico.jsx` | En celular no hace falta subir para ver el apodo |

## Fase 2 · PIN de administrador numérico de 6 dígitos

Hoy el PIN vive como hash en `public.config` (`admin_pin_hash`) y lo valida `privado.admin_ok`. No existe función para cambiarlo.

| # | Tarea | Dónde |
|---|---|---|
| 2.1 ✅ | Migración con `privado.admin_ok` que exija `^[0-9]{6}$` antes de comparar el hash | `supabase/migrations/` (nueva) |
| 2.2 ✅ | Cambio del PIN: **un solo paso con tu intervención**: tú eliges los 6 dígitos y se guarda su hash con `crypt(..., gen_salt('bf'))` en `config`. El PIN nunca se escribe en el chat ni en el repositorio | SQL manual o comando nuevo `pronosticos-admin.mjs set-admin-pin` (pide el PIN nuevo en consola) |
| 2.3 ✅ | Actualizar `SUPABASE_ADMIN_PIN` en `.env.local` | local |
| 2.4 ✅ | Campo de PIN con `inputmode="numeric"`, `maxLength=6`, solo dígitos, en la página de moderación | `src/pages/ModerarQuiniela.jsx` |
| 2.5 | Freno de intentos: tras 5 fallos seguidos, bloqueo temporal (hoy solo hay una pausa de 0.5 s) | migración, tabla de intentos |
| 2.6 | **Decidido:** los PIN de los conductores (Pedro, Doctor, Héctor) se quedan como están, en 4 dígitos. Solo cambia el PIN de administrador/moderación. `admin_set_pin` no se toca | sin cambios |

Orden obligatorio: aplicar 2.1 y 2.2 juntos, porque con la regla nueva el PIN actual de 4 dígitos dejaría de funcionar.

## Fase 3 · Moderación más cómoda (web actual)

| # | Tarea | Dónde |
|---|---|---|
| 3.1 ✅ | Filtros Pendientes / Aprobados / Rechazados y buscador | `ModerarQuiniela.jsx` |
| 3.2 ✅ | Botón «Aprobar todos los pendientes» (con confirmación) | `ModerarQuiniela.jsx` + función `publico_moderar_lote` |
| 3.3 ✅ | Aviso cuando llegan apodos nuevos: contador en el título de la pestaña y sonido opcional | `ModerarQuiniela.jsx` |
| 3.4 ✅ | Ver qué votó cada persona (detalle por apodo) | `publico_moderar_lista` ampliada |
| 3.5 ✅ | Lista de apodos bloqueados (palabras prohibidas) que manda a «pendiente» o rechaza solo | migración + `publico_votar` |

## Fase 4 · Integración con `crea_overlays_vmix`

Sigue el patrón que ya describe `FUTURAS.md`: estado en `server.js` + `normalize*` + `revision` + `payload()` + sección en `overlay.html` + pestaña en `index.html`.

| # | Tarea | Dónde |
|---|---|---|
| 4.1 ✅ | El servidor local guarda el PIN de 6 dígitos en un archivo de configuración fuera del repositorio y llama a Supabase por RPC; el navegador del panel nunca lo ve | `server.js` |
| 4.2 ✅ | Endpoints `GET /api/quiniela` (apodos, estados, conteos) y `POST /api/quiniela/moderar`, `POST /api/quiniela/aire` | `server.js` |
| 4.3 ✅ | Pestaña «Quiniela público» en el panel: lista de apodos con aprobar/rechazar, selector de partido y botón «Mostrar al aire» | `index.html` |
| 4.4 ✅ | Salida `overlay.html?section=quiniela`: el cintillo actual (porcentajes + apodos) con el estilo y animaciones del paquete, y soporte de `position=top`, `scale`, `duration` | `overlay.html`, `theme.css` |
| 4.5 ✅ | Botones grandes en la vista Operador: Mostrar/Quitar cintillo, Siguiente partido, Aprobar pendientes | `index.html` (vista `?view=operador`) |
| 4.6 ✅ | Atajos de la X-Touch (`quiniela-mostrar`, `quiniela-siguiente`) y registro en `airlog` | `server.js`, `XTOUCH-MARCADOR.md` |
| 4.7 ✅ | Pruebas con `node --test` y actualizar `README.txt` y `FUTURAS.md` | `test/` |

Decisiones previas: el panel no tiene contraseña, así que debe usarse solo en la red del estudio; si hay corte de internet, el overlay conserva lo último que mostró.

## Fase 5 · Opcional, después

- Tabla de puntos del público (hoy no existe) y ganador de la jornada.
- Un voto por persona más fuerte que «por navegador» (hoy no sirve para premios).
- Retirar `#/cintillo` en Vercel cuando el overlay local lo reemplace.

## Orden sugerido y riesgos

1. Fase 1 → 2 → 3 se pueden entregar antes del siguiente programa.
2. Fase 4 depende de la 2 (el PIN nuevo) y es la más grande.
3. Las migraciones cambian la base de producción: cada una se prueba y se aplica por separado.
