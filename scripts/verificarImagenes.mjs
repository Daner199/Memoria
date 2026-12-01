// Lista las imágenes que faltan por tema: compara IMAGENES.md (la lista oficial) con frontend/public/assets/temas/.
// Uso: npm run verificar:imagenes. Sale con código 1 si falta alguna imagen (útil antes de publicar).
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const rutaLista = join(raiz, 'IMAGENES.md')
const carpetaTemas = join(raiz, 'frontend', 'public', 'assets', 'temas')
const IMAGENES_POR_TEMA = 12

/** Lee IMAGENES.md y devuelve { codigoTema: [nombreArchivo.webp, ...] }. */
function leerListaOficial(texto) {
  const temas = {}
  let temaActual = null
  for (const linea of texto.split(/\r?\n/)) {
    const encabezado = linea.match(/Carpeta `temas\/([a-z0-9_]+)\/`/)
    if (encabezado) {
      temaActual = encabezado[1]
      temas[temaActual] = []
      continue
    }
    const fila = linea.match(/^\|\s*([a-z0-9_]+\.webp)\s*\|/)
    if (fila && temaActual) {
      temas[temaActual].push(fila[1])
    }
  }
  return temas
}

const lista = leerListaOficial(readFileSync(rutaLista, 'utf8'))
const codigos = Object.keys(lista)

if (codigos.length === 0) {
  console.error('No encontré temas en IMAGENES.md. Revisa que las carpetas tengan el formato "Carpeta `temas/codigo/`".')
  process.exit(1)
}

let faltantesTotales = 0
console.log('Imágenes por tema (según IMAGENES.md):\n')

for (const codigo of codigos) {
  const esperadas = lista[codigo]
  const carpeta = join(carpetaTemas, codigo)
  const faltan = esperadas.filter((archivo) => !existsSync(join(carpeta, archivo)))
  const presentes = esperadas.length - faltan.length
  faltantesTotales += faltan.length

  const aviso = esperadas.length !== IMAGENES_POR_TEMA ? `  (IMAGENES.md lista ${esperadas.length}, se esperaban ${IMAGENES_POR_TEMA})` : ''
  if (faltan.length === 0) {
    console.log(`[OK]      ${codigo.padEnd(18)} ${presentes}/${esperadas.length}${aviso}`)
  } else {
    console.log(`[FALTAN]  ${codigo.padEnd(18)} ${presentes}/${esperadas.length}${aviso}`)
    for (const archivo of faltan) {
      console.log(`            - ${archivo}`)
    }
  }
}

console.log(
  faltantesTotales === 0
    ? '\nTodas las imágenes están en su lugar.'
    : `\nFaltan ${faltantesTotales} imagen(es). Guárdalas en frontend/public/assets/temas/<tema>/ con el nombre exacto.`,
)
process.exit(faltantesTotales === 0 ? 0 : 1)
