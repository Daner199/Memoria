// Lee IMAGENES.md (la lista oficial de imágenes, sonidos y música) y revisa qué archivos ya están en su carpeta.
// Lo usan verificar:imagenes y procesar:imagenes, para que las dos cosas digan lo mismo.
import { existsSync } from 'node:fs'
import { join } from 'node:path'

export const IMAGENES_POR_TEMA = 12

/**
 * Separa IMAGENES.md en listas:
 * - temas: { codigoTema: [archivo.webp, ...] } (encabezados "Carpeta `temas/codigo/`")
 * - sonidos: [archivo.mp3, ...] (sección SONIDOS)
 * - musica: [archivo.mp3, ...] (sección MÚSICA)
 */
export function leerListaOficial(texto) {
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

/** Devuelve los nombres de `esperados` que no están dentro de `carpeta`. */
export function archivosQueFaltan(carpeta, esperados) {
  return esperados.filter((archivo) => !existsSync(join(carpeta, archivo)))
}
