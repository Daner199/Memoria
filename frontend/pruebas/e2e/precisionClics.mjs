// Prueba de precisión de clics sobre el canvas de Phaser (Módulo 6/11 del juego).
// Requiere backend (puerto 3000) y frontend (npm run dev, puerto 5173) encendidos. Ejecutar: npm run test:clics
// Comprueba esquinas y carta del medio con zoom 100/125/150 %, entrada desde el menú, ventana redimensionada y scroll.
import puppeteer from 'puppeteer-core'

const BASE = process.env.BASE_JUEGO ?? 'http://localhost:5173'
const USUARIO = `zoom${Math.floor(Math.random() * 9000 + 1000)}`
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))
// Navegador: Edge por defecto; se puede cambiar con la variable CHROME_PATH.
const EDGE =
  process.env.CHROME_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

const navegador = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--no-sandbox'],
  defaultViewport: { width: 1100, height: 800, deviceScaleFactor: 1 },
})
const pagina = await navegador.newPage()
const errores = []
pagina.on('pageerror', (e) => errores.push(e.message))

// Cuenta nueva para poder jugar.
await pagina.goto(`${BASE}/registro`, { waitUntil: 'networkidle0' })
await pagina.type('#usuario', USUARIO)
await pagina.type('#contrasena', 'clave1234')
await pagina.click('button[type="submit"]')
await esperar(1500)

const depuracion = () => pagina.evaluate(() => window.memoriaDepuracion())
const caja = () =>
  pagina.evaluate(() => {
    const r = document.querySelector('canvas').getBoundingClientRect()
    return { x: r.left, y: r.top, w: r.width, h: r.height }
  })

/** Convierte un punto del juego (900×640) en coordenadas de pantalla usando la posición actual del canvas. */
async function enPantalla(x, y) {
  const c = await caja()
  return { x: c.x + (x / 900) * c.w, y: c.y + (y / 640) * c.h }
}

/** Elige las 4 esquinas y la carta del medio a partir de las posiciones reales de las cartas. */
function objetivos(cartas) {
  const xs = cartas.map((c) => c.x)
  const ys = cartas.map((c) => c.y)
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys)
  const cercano = (px, py) =>
    cartas.reduce((mejor, c) =>
      Math.hypot(c.x - px, c.y - py) < Math.hypot(mejor.x - px, mejor.y - py) ? c : mejor,
    )
  return [
    { nombre: 'esquina sup-izq', carta: cercano(minX, minY) },
    { nombre: 'esquina sup-der', carta: cercano(maxX, minY) },
    { nombre: 'esquina inf-izq', carta: cercano(minX, maxY) },
    { nombre: 'esquina inf-der', carta: cercano(maxX, maxY) },
    { nombre: 'centro (medio)', carta: cercano((minX + maxX) / 2, (minY + maxY) / 2) },
  ]
}

const resultados = []

/** Hace clic en cada objetivo y comprueba que la carta que se voltea es la misma que se tocó. */
async function probar(etiqueta) {
  await esperar(3600) // termina la cuenta 3-2-1 (3 s) y el reparto
  const cartas = (await depuracion()).cartas
  for (const objetivo of objetivos(cartas)) {
    const antes = new Set(
      (await depuracion()).cartas.filter((c) => c.mostrandoCara).map((c) => c.id),
    )
    if (antes.has(objetivo.carta.id)) continue
    const p = await enPantalla(objetivo.carta.x, objetivo.carta.y)
    const visible = await pagina.evaluate(
      (x, y) => y >= 0 && y <= window.innerHeight && x >= 0 && x <= window.innerWidth,
      p.x,
      p.y,
    )
    if (!visible) {
      // Error de la prueba (no del juego): el punto no está en la ventana, así que no se puede hacer clic ahí.
      resultados.push({
        etiqueta,
        punto: objetivo.nombre,
        esperada: objetivo.carta.id,
        volteadas: ['FUERA DE PANTALLA'],
        ok: false,
      })
      continue
    }
    await pagina.mouse.click(p.x, p.y)
    await esperar(350)
    const despues = (await depuracion()).cartas.filter((c) => c.mostrandoCara).map((c) => c.id)
    const volteadas = despues.filter((id) => !antes.has(id))
    const ok = volteadas.length === 1 && volteadas[0] === objetivo.carta.id
    resultados.push({
      etiqueta,
      punto: objetivo.nombre,
      esperada: objetivo.carta.id,
      volteadas,
      ok,
    })
    // Segunda carta para cerrar el turno (cualquiera que no esté volteada).
    const libre = (await depuracion()).cartas.find(
      (c) => !c.mostrandoCara && c.id !== objetivo.carta.id,
    )
    if (libre) {
      const q = await enPantalla(libre.x, libre.y)
      await pagina.mouse.click(q.x, q.y)
    }
    await esperar(1100)
  }
}

const zooms = [
  { nombre: '100%', dpr: 1 },
  { nombre: '125%', dpr: 1.25 },
  { nombre: '150%', dpr: 1.5 },
]

for (const zoom of zooms) {
  // Entrada desde el menú: el canvas se monta justo después de la transición de ruta (caso real del usuario).
  await pagina.setViewport({ width: 1100, height: 800, deviceScaleFactor: zoom.dpr })
  await pagina.goto(`${BASE}/jugar`, { waitUntil: 'networkidle0' })
  await pagina.waitForFunction(() =>
    [...document.querySelectorAll('h3')].some((h) => h.textContent?.trim() === 'Animales'),
  )
  await pagina.evaluate(() => {
    const tarjeta = [...document.querySelectorAll('button')].find(
      (b) => b.querySelector('h3')?.textContent?.trim() === 'Animales',
    )
    tarjeta?.click()
  })
  await pagina.waitForSelector('canvas')
  await probar(`zoom ${zoom.nombre} · desde el menú (transición)`)

  // Carga directa de la URL del juego.
  await pagina.goto(`${BASE}/jugar/animales/facil`, { waitUntil: 'networkidle0' })
  await pagina.waitForSelector('canvas')
  await probar(`zoom ${zoom.nombre} · carga`)

  await pagina.setViewport({ width: 860, height: 700, deviceScaleFactor: zoom.dpr })
  await esperar(900)
  await probar(`zoom ${zoom.nombre} · ventana redimensionada`)

  await pagina.setViewport({ width: 1100, height: 800, deviceScaleFactor: zoom.dpr })
  await esperar(900)
  await pagina.evaluate(() => {
    document.body.style.minHeight = '2000px' // página más alta para poder hacer scroll
    window.scrollTo(0, 40) // desplaza lo justo para que el tablero completo siga visible
  })
  await esperar(400)
  await probar(`zoom ${zoom.nombre} · después de scroll`)
}

const malas = resultados.filter((r) => !r.ok)
console.log(
  `Clics probados: ${resultados.length} · correctos: ${resultados.length - malas.length} · fallidos: ${malas.length}`,
)
for (const r of resultados) {
  console.log(
    `${r.ok ? 'OK  ' : 'FALLO'} ${r.etiqueta} · ${r.punto} · esperada=${r.esperada} volteada=${JSON.stringify(r.volteadas)}`,
  )
}
console.log(`Errores de página: ${errores.length ? errores.join(' | ') : 'ninguno'}`)
await navegador.close()
process.exit(malas.length === 0 ? 0 : 1)
