// Revisa el diseño en celular (375 px), tablet (768 px) y PC (1280 px): que no haya desplazamiento horizontal
// y que los botones principales sean tocables. Requiere backend (3000) y frontend (npm run dev, 5173).
// Ejecutar: npm run test:responsive
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE_JUEGO ?? 'http://localhost:5173'
const EDGE =
  process.env.CHROME_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const CARPETA_CAPTURAS = join(fileURLToPath(new URL('.', import.meta.url)), 'capturas')
mkdirSync(CARPETA_CAPTURAS, { recursive: true })

const dispositivos = [
  { nombre: 'celular 375', ancho: 375, alto: 667, dpr: 2 },
  { nombre: 'tablet 768', ancho: 768, alto: 1024, dpr: 2 },
  { nombre: 'PC 1280', ancho: 1280, alto: 800, dpr: 1 },
]
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

const navegador = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--no-sandbox'],
})
const pagina = await navegador.newPage()
const fallos = []

// Crea una cuenta para poder entrar a las pantallas protegidas.
const usuario = `resp${Math.floor(Math.random() * 9000 + 1000)}`
await pagina.setViewport({ width: 1280, height: 800 })
await pagina.goto(`${BASE}/registro`, { waitUntil: 'networkidle0' })
await pagina.type('#usuario', usuario)
await pagina.type('#contrasena', 'clave1234')
await pagina.click('button[type="submit"]')
await esperar(1500)

const pantallas = [
  { ruta: '/login', nombre: 'login', publica: true },
  { ruta: '/inicio', nombre: 'inicio' },
  { ruta: '/jugar', nombre: 'menu-temas' },
  { ruta: '/jugar/animales/facil', nombre: 'juego', esperaCanvas: true },
  { ruta: '/ranking', nombre: 'ranking' },
  { ruta: '/perfil', nombre: 'perfil' },
]

for (const dispositivo of dispositivos) {
  await pagina.setViewport({
    width: dispositivo.ancho,
    height: dispositivo.alto,
    deviceScaleFactor: dispositivo.dpr,
  })
  for (const pantalla of pantallas) {
    await pagina.goto(`${BASE}${pantalla.ruta}`, { waitUntil: 'networkidle0' })
    if (pantalla.esperaCanvas) await pagina.waitForSelector('canvas', { timeout: 15000 })
    await esperar(900)

    const medidas = await pagina.evaluate(() => {
      const ancho = document.documentElement.clientWidth
      const scroll = document.documentElement.scrollWidth
      // Botones y enlaces demasiado pequeños para tocar con el dedo (menos de 40 px).
      const pequenos = [...document.querySelectorAll('button, a')]
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0 && (r.width < 40 || r.height < 40)
        })
        .map((el) =>
          (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30),
        )
      return { ancho, scroll, pequenos }
    })

    const etiqueta = `${dispositivo.nombre} · ${pantalla.nombre}`
    if (medidas.scroll > medidas.ancho + 1) {
      fallos.push(
        `${etiqueta}: desplazamiento horizontal (${medidas.scroll}px en pantalla de ${medidas.ancho}px)`,
      )
    }
    console.log(
      `${medidas.scroll <= medidas.ancho + 1 ? 'OK  ' : 'FALLO'} ${etiqueta}${medidas.pequenos.length ? ' · botones chicos: ' + medidas.pequenos.slice(0, 3).join(', ') : ''}`,
    )
    await pagina.screenshot({
      path: join(CARPETA_CAPTURAS, `${dispositivo.ancho}-${pantalla.nombre}.png`),
    })
  }
}

console.log(
  fallos.length
    ? `\n${fallos.length} problema(s):\n${fallos.join('\n')}`
    : '\nTodo cabe bien en los tres tamaños.',
)
await navegador.close()
process.exit(fallos.length ? 1 : 0)
