// Revisa los recursos del juego contra la lista oficial (IMAGENES.md): imágenes por tema, sonidos y música.
// Uso: npm run verificar:imagenes. Sale con código 1 si falta algo, para usarlo antes de publicar.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const rutaLista = join(raiz, 'IMAGENES.md')
const carpetaTemas = join(raiz, 'frontend', 'public', 'assets', 'temas')
const carpetaSonidos = join(raiz, 'frontend', 'public', 'assets', 'sonidos')
const carpetaMusica = join(raiz, 'frontend', 'public', 'assets', 'musica')
const IMAGENES_POR_TEMA = 12

/**
 * Lee IMAGENES.md y separa las listas por sección:
 * - temas: { codigoTema: [archivo.webp, ...] } (de los encabezados "Carpeta `temas/codigo/`")
 * - sonidos: [archivo.mp3, ...] (sección "SONIDOS")
 * - musica: [archivo.mp3, ...] (sección "MÚSICA")
 */
function leerListaOficial(texto) {
  const temas = {}
  const sonidos = []
  const musica = []
  let seccion = null
  let temaActual = null

  for (const linea of texto.split(/\r?\n/)) {
    if (linea.startsWith('## ')) {
      seccion = linea.includes('SONIDOS') ? 'sonidos' : linea.includes('MÚSICA') ? 'musica' : null
      temaActual = null
    }
    const encabezado = linea.match(/Carpeta `temas\/([a-z0-9_]+)\/`/)
    if (encabezado) {
      temaActual = encabezado[1]
      temas[temaActual] = []
      continue
    }
    const fila = linea.match(/^\|\s*([a-z0-9_]+\.(webp|mp3))\s*\|/)
    if (!fila) continue
    if (temaActual && fila[2] === 'webp') temas[temaActual].push(fila[1])
    if (seccion === 'sonidos' && fila[2] === 'mp3') sonidos.push(fila[1])
    if (seccion === 'musica' && fila[2] === 'mp3') musica.push(fila[1])
  }
  return { temas, sonidos, musica }
}

const lista = leerListaOficial(readFileSync(rutaLista, 'utf8'))
let faltantesTotales = 0

/** Muestra una lista de archivos esperados y cuáles faltan en la carpeta. Devuelve cuántos faltan. */
function revisar(titulo, carpeta, esperados, etiqueta) {
  const faltan = esperados.filter((archivo) => !existsSync(join(carpeta, archivo)))
  const presentes = esperados.length - faltan.length
  faltantesTotales += faltan.length

  console.log(`${titulo} (${presentes}/${esperados.length})`)
  if (faltan.length === 0) {
    console.log(`  [OK] todo en su lugar`)
  } else {
    for (const archivo of faltan) console.log(`  [FALTA] ${archivo}`)
  }
  return faltan.length
}

const codigos = Object.keys(lista.temas)
if (codigos.length === 0) {
  console.error('No encontré temas en IMAGENES.md. Revisa el formato de los encabezados "Carpeta `temas/codigo/`".')
  process.exit(1)
}

console.log('IMÁGENES POR TEMA\n')
for (const codigo of codigos) {
  const esperadas = lista.temas[codigo]
  const aviso = esperadas.length !== IMAGENES_POR_TEMA ? `  (IMAGENES.md lista ${esperadas.length}, se esperaban ${IMAGENES_POR_TEMA})` : ''
  revisar(`Tema ${codigo}${aviso}`, join(carpetaTemas, codigo), esperadas)
}

console.log('\nSONIDOS DE EFECTO')
revisar('Sonidos', carpetaSonidos, lista.sonidos)

console.log('\nMÚSICA DE FONDO')
revisar('Música', carpetaMusica, lista.musica)

console.log(
  faltantesTotales === 0
    ? '\nTodo está en su lugar.'
    : `\nFaltan ${faltantesTotales} archivo(s). Guárdalos con el nombre exacto de IMAGENES.md.`,
)
process.exit(faltantesTotales === 0 ? 0 : 1)
