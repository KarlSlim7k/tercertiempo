// Fuente de verdad de qué programas existen y qué decks tiene cada uno.
// Para agregar un programa nuevo: copiar sus HTML a public/programas/<numero>/
// y agregar un objeto aquí. Un deck ausente (null) oculta su botón en el catálogo.
export const PROGRAMAS = [
  {
    numero: 42,
    titulo: 'Programa 42',
    liga: 'Primera Fuerza Especial · Liga Luis Pirata Fuente',
    decks: {
      horarios: 'programas/42/horarios.html',
      resultados: 'programas/42/resultados.html',
      analisis: 'programas/42/analisis.html',
    },
  },
  {
    numero: 43,
    titulo: 'Programa 43',
    liga: 'Primera Fuerza Especial · Primera A',
    decks: {
      horarios: null,
      resultados: 'programas/43/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 44,
    titulo: 'Programa 44',
    liga: 'Primera Fuerza Especial · Semifinales',
    decks: {
      horarios: null,
      resultados: 'programas/44/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 45,
    titulo: 'Programa 45',
    liga: 'Mundial 2026 · Primera Fuerza Especial · Primera A',
    decks: {
      horarios: null,
      resultados: 'programas/45/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 46,
    titulo: 'Programa 46',
    liga: 'Mundial 2026 · Liga MX · Fuerza Especial · Primera A · Veteranos 50+',
    decks: {
      horarios: null,
      resultados: 'programas/46/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 47,
    titulo: 'Programa 47',
    liga: 'Mundial 2026 · Final Fuerza Especial · Liga MX · Primera A · Veteranos 50+',
    decks: {
      horarios: null,
      resultados: 'programas/47/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 48,
    titulo: 'Programa 48',
    liga: 'Gran Final · Primera Fuerza Especial',
    decks: {
      horarios: 'programas/48/horarios.html',
      resultados: 'programas/48/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 49,
    titulo: 'Programa 49',
    liga: 'Final Ida Fuerza Especial · Primera A · Veteranos 50+ · Liga MX',
    decks: {
      horarios: null,
      resultados: 'programas/49/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 50,
    titulo: 'Programa 50',
    liga: 'Final Vuelta Fuerza Especial · Primera A · Cuartos Veteranos 50+',
    decks: {
      horarios: null,
      resultados: 'programas/50/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 51,
    titulo: 'Programa 51',
    liga: 'Final Fuerza Especial · Resultados Primera A',
    decks: {
      horarios: null,
      resultados: 'programas/51/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 52,
    titulo: 'Programa 52',
    liga: 'Primera Fuerza A J-34 · Resultados de ligas de Perote',
    decks: {
      horarios: 'programas/52/horarios.html',
      resultados: 'programas/52/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 53,
    titulo: 'Programa 53',
    liga: 'Primera Fuerza A · Resultados y tabla provisional J-34',
    decks: {
      horarios: null,
      resultados: 'programas/53/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 54,
    titulo: 'Programa 54',
    liga: 'Arranca Primera Especial · Recta final Primera A',
    decks: {
      horarios: null,
      resultados: 'programas/54/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 55,
    titulo: 'Programa 55',
    liga: 'Resultados J-1 Fuerza Especial · Primera A · Entrevista Rangers',
    decks: {
      horarios: null,
      resultados: 'programas/55/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 56,
    titulo: 'Programa 56',
    liga: 'Entrevista Beto Ortega Rosas · Veteranos 40+ · Fuerza Especial J-2 · Primera A J-36',
    decks: {
      horarios: null,
      resultados: 'programas/56/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 57,
    titulo: 'Programa 57',
    liga: 'Reto Ardilla vs Barbie · Veteranos 40+ · Primera Fuerza Especial J-3 · Primera A J-37',
    decks: {
      horarios: null,
      resultados: 'programas/57/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 58,
    titulo: 'Programa 58',
    liga: 'Correcaminos vs Everton · Veteranos 40+ Gran Final · Primera Fuerza Especial J-1 a J-3 · Primera A J-37',
    decks: {
      horarios: null,
      resultados: 'programas/58/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 59,
    titulo: 'Programa 59',
    liga: 'Rol de juegos · Primera Fuerza Especial J-4 · Pendientes Primera Fuerza A',
    decks: {
      horarios: 'programas/59/horarios.html',
      resultados: 'programas/59/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 60,
    titulo: 'Programa 60',
    liga: 'Primera Fuerza A · Pendientes resueltos',
    decks: {
      horarios: null,
      resultados: 'programas/60/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 61,
    titulo: 'Programa 61',
    liga: 'Primera Fuerza A · Tabla oficial J-37 · Segunda Fuerza Grupo 2 Zona Sur',
    decks: {
      horarios: null,
      resultados: 'programas/61/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 62,
    titulo: 'Programa 62',
    liga: 'Fin de Semana Deportivo · Veteranos 40+ · Última Jornada Primera Fuerza A · Primera Especial J-5 · Cuartos de Final Segunda Fuerza',
    decks: {
      horarios: 'programas/62/horarios.html',
      resultados: 'programas/62/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 63,
    titulo: 'Programa 63',
    liga: 'Unión Victoria campeón Veteranos 40+ · Primera Fuerza Especial J-5 · Primera A J-38 y cuartos definidos',
    decks: {
      horarios: null,
      resultados: 'programas/63/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 64,
    titulo: 'Programa 64',
    liga: 'Primera Fuerza Especial J-6 · Primera A cuartos de ida · Everton cae ante Molinos',
    decks: {
      horarios: null,
      resultados: 'programas/64/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 67,
    titulo: 'Programa 67',
    liga: 'Everton a semifinales · Primera Fuerza Especial J-7 · Primera A vuelta · Segunda Fuerza',
    decks: {
      horarios: null,
      resultados: 'programas/67/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 69,
    titulo: 'Programa 69',
    liga: 'Finalistas Segunda Fuerza · Primera A semifinales · Primera Fuerza Especial pendientes y tabla · Veteranos rol J-1',
    decks: {
      horarios: null,
      resultados: 'programas/69/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 71,
    titulo: 'Programa 71',
    liga: 'Primera Fuerza Especial J-8 · Primera A semifinales · Segunda Fuerza finales de ida · Zona Norte y Sur vuelta',
    decks: {
      horarios: 'programas/71/horarios.html',
      resultados: null,
      analisis: null,
    },
  },
  {
    numero: 72,
    titulo: 'Programa 72',
    liga: 'Perris, primer finalista de la Primera A · Primera Fuerza Especial J-8 · Cuervos gana al Everton · Final de Segunda Fuerza',
    decks: {
      horarios: null,
      resultados: 'programas/72/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 73,
    titulo: 'Programa 73',
    liga: 'Primera Fuerza Especial J-9 · Primera A semifinal de vuelta · Finales Segunda Fuerza · Zonas Norte y Sur · Análisis J-9',
    decks: {
      horarios: 'programas/73/horarios.html',
      resultados: 'programas/73/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 74,
    titulo: 'Programa 74',
    liga: 'Primera Fuerza Especial J-10 · Final de ida Primera A Cuervos vs Perris · Finales Segunda Fuerza A · Zona Norte',
    decks: {
      horarios: 'programas/74/horarios.html',
      resultados: null,
      analisis: null,
    },
  },
  {
    numero: 75,
    titulo: 'Programa 75',
    liga: 'Primera Fuerza Especial J-10 y J-11 · Final vuelta Primera A Perris vs Cuervos · Tercer lugar · Final Zona Norte',
    decks: {
      horarios: 'programas/75/horarios.html',
      resultados: 'programas/75/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 76,
    titulo: 'Programa 76',
    liga: 'Perris F.C. campeón Primera A · Resultados Primera Especial J-11 · Primera Copa Infantil · Béisbol y Don Elmer',
    decks: {
      horarios: null,
      resultados: 'programas/76/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 77,
    titulo: 'Programa 77',
    liga: 'Primera Fuerza Especial J-12 · Galaxi vs Sor Juana · Real Victoria vs Juárez F.C. · Cuartos de final vuelta · Quiniela ronda 2',
    decks: {
      horarios: 'programas/77/horarios.html',
      resultados: null,
      analisis: 'programas/77/analisis.html',
    },
  },
  {
    numero: 78,
    titulo: 'Programa 78',
    liga: 'Primera Fuerza Especial J-12 · Galaxi 3–0 Sor Juana · Real Victoria 3–0 Juárez F.C. · Tabla del descenso · Goleo · Campeonas femenil · Quiniela ronda 2',
    decks: {
      horarios: null,
      resultados: 'programas/78/resultados.html',
      analisis: 'programas/78/analisis.html',
    },
  },
  {
    numero: 79,
    titulo: 'Programa 79',
    liga: 'Primera Fuerza Especial J-13 · Visita de Don José Luis, delegado de Galaxi · Halcones vs Liverpool · Red Bull\'s vs Arsenal · Juárez F.C. vs Galaxi · Quiniela ronda 3',
    decks: {
      horarios: 'programas/79/horarios.html',
      resultados: null,
      analisis: 'programas/79/analisis.html',
    },
  },
  {
    numero: 81,
    titulo: 'Programa 81',
    liga: 'Emmanuel Aguilar, duatleta · Playoffs béisbol infantil · Gran final de Las Vigas · Primera Fuerza Especial J-14 · Quiniela',
    decks: {
      horarios: 'programas/81/horarios.html',
      resultados: null,
      analisis: 'programas/81/analisis.html',
    },
  },
  {
    numero: 82,
    titulo: 'Programa 82',
    liga: 'Primera Fuerza Especial J-14 · Galaxi 2–6 Ranger\'s · Comparativa J-13 vs J-14 · Gran final de béisbol en Las Vigas · La Carrilla de Don Elmer',
    decks: {
      horarios: null,
      resultados: 'programas/82/resultados.html',
      analisis: 'programas/82/analisis.html',
    },
  },
  {
    numero: 83,
    titulo: 'Programa 83',
    liga: 'Don Javier Ríos · Gran final de béisbol, juego 3 · Play off Liga Peroteña · Primera Fuerza Especial J-15 · Análisis y quiniela · El cotorreo con Don Elmer',
    decks: {
      horarios: 'programas/83/horarios.html',
      resultados: null,
      analisis: 'programas/83/analisis.html',
    },
  },
  {
    numero: 84,
    titulo: 'Programa 84',
    liga: 'Pamela Arcudia, aguas abiertas y triatlón · Primera Fuerza Especial J-15 · Resultados, tabla y comparativa J-14 vs J-15',
    decks: {
      horarios: 'programas/84/horarios.html',
      resultados: 'programas/84/resultados.html',
      analisis: 'programas/84/analisis.html',
    },
  },
  {
    numero: 85,
    titulo: 'Programa 85',
    liga: 'Cruz Azul bicampeón · Festejos con el doctor Gabriel · Primera Fuerza Especial J-16 y Primera Fuerza A J-1 · Quiniela · El cotorreo con Don Elmer',
    decks: {
      horarios: 'programas/85/horarios.html',
      resultados: null,
      analisis: 'programas/85/analisis.html',
    },
  },
  {
    numero: 86,
    titulo: 'Programa 86',
    liga: 'Primera Fuerza Especial J-16 · Sabinal vence a Galaxi, Sor Juana más líder y Juárez arriba · Primera A J-1 · Tabla · Rol Veteranos J-11 · ¿Regresa Don Elmer o entra Wensis?',
    decks: {
      horarios: null,
      resultados: 'programas/86/resultados.html',
      analisis: null,
    },
  },
  {
    numero: 87,
    titulo: 'Programa 87',
    liga: 'Último programa del año · Sabinal remonta a Real Victoria, Juárez empata con Pinochos · Piso parejo y estadísticas · Primera A J-2 · Don Elmer y su Carrilla',
    decks: {
      horarios: null,
      resultados: 'programas/87/resultados.html',
      analisis: 'programas/87/analisis.html',
    },
  },
]

export function ultimoPrograma() {
  return PROGRAMAS.reduce((a, b) => (b.numero > a.numero ? b : a))
}

// Último programa que sí tiene ese material (horarios, resultados o analisis).
export function ultimoProgramaCon(tipo) {
  return PROGRAMAS.filter((p) => p.decks[tipo]).sort((a, b) => b.numero - a.numero)[0]
}
