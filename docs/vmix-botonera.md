# vMix + X-Touch Mini: presentaciones en vivo

Guía para una sesión de Claude Code en la máquina de realización.

## Tu tarea

1. Agregar las presentaciones como fuentes de navegador en vMix.
2. Configurar en la X-Touch Mini los botones de anterior y siguiente diapositiva.
3. Actualizar el SVG del mapa de la botonera.

## Cómo funciona el sitio

- Rutas fijas `/#/vivo/<tipo>`: muestran la presentación más reciente que exista de ese tipo, sin barra de navegación (`src/pages/Vivo.jsx`).
- `/#/vivo/<tipo>/sig` y `/#/vivo/<tipo>/ant`: avanzan o retroceden una diapositiva. La botonera las manda con `BrowserNavigate`.
- No se usan `BrowserBack` ni `BrowserForward`: "atrás" llevaba a una página en blanco. Si ya hay atajos con esas funciones, reemplázalos.

Se probó en un navegador local sin ventana. **Falta probarlo en vMix con la X-Touch.**

## Antes de tocar vMix

- Confirma que no se esté transmitiendo ni grabando.
- Respalda el preset actual y exporta los atajos (*Settings → Shortcuts*). Trabaja sobre una copia del preset.
- No cambies atajos existentes. Si n38 o n39 ya tienen algo asignado, pregunta antes.

## 1. Fuentes de navegador

*Add Input → Web Browser*, 1920×1080, una por enlace. Renombra cada input como se indica.

| Nombre del input | URL |
|---|---|
| VIVO Analisis | `https://tercertiempo-tau.vercel.app/#/vivo/analisis` |
| VIVO Resultados | `https://tercertiempo-tau.vercel.app/#/vivo/resultados` |
| VIVO Horarios | `https://tercertiempo-tau.vercel.app/#/vivo/horarios` |
| VIVO Pronosticos | `https://tercertiempo-tau.vercel.app/#/pronosticos/envivo` |

- Agrégalas al final de la lista, para no mover los números de entrada que ya usan otros atajos (por ejemplo, la cuenta atrás en la fuente 14).
- La función `AddInput` de la API de vMix no documenta un tipo para navegador web. Hazlo desde la interfaz (con control de escritorio o pidiéndoselo al operador).
- Cada tipo abre su último material disponible, así que pueden ser de programas distintos.

## 2. Botonera (X-Touch Mini, canal MIDI 11)

Propuesta: capa B, fila 1, en botones que el mapa marca como libres.

| Nota | Función | Value | Acción |
|---|---|---|---|
| n38 | `BrowserNavigate` | `https://tercertiempo-tau.vercel.app/#/vivo/<tipo>/ant` | Diapositiva anterior |
| n39 | `BrowserNavigate` | `https://tercertiempo-tau.vercel.app/#/vivo/<tipo>/sig` | Diapositiva siguiente |

*Settings → Shortcuts → Add*, presiona el botón físico para que vMix aprenda la nota, y elige función, input y Value. `<tipo>` (`analisis`, `resultados` u `horarios`) debe coincidir con el input.

- **Input:** cada orden lleva el tipo en la URL, así que un par de botones sirve para una sola presentación. Pregunta al operador cuál va en n38/n39 y si quiere más pares para las otras (quedan libres n37 y n40–n47).
- No apliques estos atajos a *VIVO Pronosticos*: no tiene diapositivas.
- Alternativa sin cambiar de capa: push de las perillas 6 y 7 de la capa A (n5 y n6). Hoy son audio de las entradas 6 y 7; solo si el operador confirma que ya no se usan.

## 3. Pruebas

Para cada presentación, con la fuente en Preview:

1. Carga completa y sin la barra "Navegación".
2. n39 avanza una diapositiva y n38 retrocede una; el contador de arriba a la derecha lo confirma.
3. En la primera y la última diapositiva no pasa nada raro al seguir presionando.
4. Guarda el preset, cierra vMix, ábrelo y repite.

Antes de probar, recarga las fuentes que ya estuvieran abiertas (cierra y abre el preset).

Si los botones no responden, revisa que el Value y el input coincidan. Si al presionar la presentación parpadea o vuelve a la primera diapositiva, repórtalo.

`BrowserReload` solo recarga la presentación; para tomar un programa recién publicado, cierra y abre el preset.

## 4. SVG del mapa de la botonera

El SVG no está en este repositorio. Búscalo en la máquina de realización o pide la ruta. Si solo existe la imagen, pide permiso para recrearlo a partir de ella. Conserva una copia del original.

Actualiza **solo después de probar**, con la asignación que realmente quedó:

- n38: "Diapositiva ANTERIOR". n39: "Diapositiva SIGUIENTE".
- Color nuevo y distinto para estos botones, con su entrada "Presentaciones" en la leyenda.
- Mismo estilo que el resto (tamaño, tipografía, etiqueta de nota).
- Si hay una imagen exportada (PNG o JPG), regenérala y revisa que ningún texto se salga de su botón.

## Al terminar

Reporta qué fuentes se agregaron y con qué número, qué atajos se crearon, qué pruebas pasaron o fallaron, y las rutas del preset, del respaldo y del SVG.
