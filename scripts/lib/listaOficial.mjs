// Lee IMAGENES.md (la lista oficial de imágenes, sonidos y música) y revisa qué archivos ya están en su carpeta.
// Lo usan verificar:imagenes y procesar:imagenes, para que las dos cosas digan lo mismo.
import { readdirSync } from 'node:fs'
import { basename } from 'node:path'

export const IMAGENES_POR_TEMA = 12

/**
 * Pasa un nombre a la forma que usamos para comparar: minúsculas, sin tildes, ñ → n,
 * espacios → guion bajo. Ej.: "Salar de Uyuni" → "salar_de_uyuni", "Cóndor andino" → "condor_andino".
 */
export function normalizarNombre(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
}

/**
 * Separa IMAGENES.md en listas:
 * - temas: { codigoTema: [archivo.webp, ...] } (encabezados "Carpeta `temas/codigo/`")
 * - alias: { codigoTema: { nombreNormalizado: archivo.webp } } (columnas "Archivo" y "Nombre")
 *   Si dos nombres apuntan a archivos distintos, se guarda null (ambiguo) y no se usa.
 * - sonidos: [archivo.mp3, ...] (sección SONIDOS)
 * - musica: [archivo.mp3, ...] (sección MÚSICA)
 */
export function leerListaOficial(texto) {
  const temas = {}
  const alias = {}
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
      alias[temaActual] = {}
      continue
    }
    const fila = linea.match(/^\|\s*([a-z0-9_]+\.(webp|mp3))\s*\|\s*([^|]*?)\s*\|/)
    if (!fila) continue
    const [, archivo, extension, nombre] = fila
    if (temaActual && extension === 'webp') {
      temas[temaActual].push(archivo)
      registrarAlias(alias[temaActual], normalizarNombre(basename(archivo, '.webp')), archivo)
      registrarAlias(alias[temaActual], normalizarNombre(nombre), archivo)
    }
    if (seccion === 'sonidos' && extension === 'mp3') sonidos.push(archivo)
    if (seccion === 'musica' && extension === 'mp3') musica.push(archivo)
  }
  return { temas, alias, sonidos, musica }
}

function registrarAlias(mapa, clave, archivo) {
  if (!clave) return
  if (!Object.hasOwn(mapa, clave)) mapa[clave] = archivo
  else if (mapa[clave] !== archivo) mapa[clave] = null
}

/**
 * Dado el nombre de una foto (sin extensión), devuelve el archivo oficial de IMAGENES.md
 * (por ejemplo "Salar de Uyuni" → "salar_uyuni.webp"), o null si no coincide o es ambiguo.
 */
export function archivoOficialPara(mapaAlias, nombreSinExtension) {
  return mapaAlias[normalizarNombre(nombreSinExtension)] ?? null
}

/** Lista los nombres de archivo que hay dentro de una carpeta (vacía si no existe). */
export function listarArchivos(carpeta) {
  try {
    return readdirSync(carpeta)
  } catch {
    return []
  }
}

/**
 * Devuelve los nombres de `esperados` que no están dentro de `carpeta`.
 * La comparación es exacta, con mayúsculas y minúsculas (en Linux importa; en Windows no lo notaríamos).
 */
export function archivosQueFaltan(carpeta, esperados) {
  const presentes = new Set(listarArchivos(carpeta))
  return esperados.filter((archivo) => !presentes.has(archivo))
}

/** Devuelve los archivos que hay en `carpeta` pero que no están en `esperados` (sobran). */
export function archivosQueSobran(carpeta, esperados) {
  const oficiales = new Set(esperados)
  return listarArchivos(carpeta).filter((archivo) => !oficiales.has(archivo))
}
