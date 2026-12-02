// Revisa los recursos del juego contra la lista oficial (IMAGENES.md): imágenes por tema, sonidos y música.
// Uso: npm run verificar:imagenes. Sale con código 1 si falta algo, para usarlo antes de publicar.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { IMAGENES_POR_TEMA, archivosQueFaltan, leerListaOficial } from './lib/listaOficial.mjs'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const lista = leerListaOficial(readFileSync(join(raiz, 'IMAGENES.md'), 'utf8'))
const carpetas = {
  temas: join(raiz, 'frontend', 'public', 'assets', 'temas'),
  sonidos: join(raiz, 'frontend', 'public', 'assets', 'sonidos'),
  musica: join(raiz, 'frontend', 'public', 'assets', 'musica'),
}

let faltantesTotales = 0

/** Muestra una lista de archivos esperados y cuáles faltan. Devuelve cuántos faltan. */
function revisar(titulo, carpeta, esperados) {
  const faltan = archivosQueFaltan(carpeta, esperados)
  faltantesTotales += faltan.length
  console.log(`${titulo} (${esperados.length - faltan.length}/${esperados.length})`)
  if (faltan.length === 0) {
    console.log('  [OK] todo en su lugar')
  } else {
    for (const archivo of faltan) console.log(`  [FALTA] ${archivo}`)
  }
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
  revisar(`Tema ${codigo}${aviso}`, join(carpetas.temas, codigo), esperadas)
}

console.log('\nSONIDOS DE EFECTO')
revisar('Sonidos', carpetas.sonidos, lista.sonidos)

console.log('\nMÚSICA DE FONDO')
revisar('Música', carpetas.musica, lista.musica)

console.log(
  faltantesTotales === 0
    ? '\nTodo está en su lugar.'
    : `\nFaltan ${faltantesTotales} archivo(s). Guárdalos con el nombre exacto de IMAGENES.md.`,
)
process.exit(faltantesTotales === 0 ? 0 : 1)
