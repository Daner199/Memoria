// Procesa las fotos de imagenes-originales/<tema>/ (jpg, png o webp, del tamaño que sea):
// recorta cuadrado desde el centro, las deja en 512×512, las pasa a WebP (calidad 80) y las guarda en
// frontend/public/assets/temas/<tema>/ con el nombre oficial de IMAGENES.md (minúsculas, sin tildes).
// La foto puede llamarse "León.png", "leon.jpg" o "Salar de Uyuni.jpg": se busca en las columnas Archivo y Nombre.
// Uso: npm run procesar:imagenes
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { archivoOficialPara, archivosQueFaltan, archivosQueSobran, leerListaOficial } from './lib/listaOficial.mjs'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const carpetaOriginales = join(raiz, 'imagenes-originales')
const carpetaTemas = join(raiz, 'frontend', 'public', 'assets', 'temas')
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp']
const TAMANO = 512
const CALIDAD = 80

const lista = leerListaOficial(readFileSync(join(raiz, 'IMAGENES.md'), 'utf8'))

if (!existsSync(carpetaOriginales)) {
  console.error('No existe la carpeta imagenes-originales/. Créala con una subcarpeta por tema.')
  process.exit(1)
}

/** Procesa una foto: recorte cuadrado centrado, 512×512, WebP calidad 80. */
async function procesarFoto(origen, destino) {
  mkdirSync(dirname(destino), { recursive: true })
  await sharp(origen)
    .rotate() // respeta la orientación que tienen las fotos de celular
    .resize(TAMANO, TAMANO, { fit: 'cover', position: 'centre' })
    .webp({ quality: CALIDAD })
    .toFile(destino)
}

const resumen = { procesadas: 0, errores: [], temasDesconocidos: [], sinCoincidencia: [], duplicadas: [] }
const temas = readdirSync(carpetaOriginales).filter((nombre) =>
  statSync(join(carpetaOriginales, nombre)).isDirectory(),
)

for (const tema of temas) {
  const carpetaTema = join(carpetaOriginales, tema)
  if (!lista.temas[tema]) {
    resumen.temasDesconocidos.push(tema)
    continue
  }

  const fotos = readdirSync(carpetaTema)
    .filter((archivo) => EXTENSIONES.includes(extname(archivo).toLowerCase()))
    .sort()
  if (fotos.length === 0) {
    console.log(`[${tema}] no hay fotos todavía`)
    continue
  }

  console.log(`[${tema}] ${fotos.length} foto(s)`)
  const yaUsadas = new Set()
  for (const foto of fotos) {
    const oficial = archivoOficialPara(lista.alias[tema], basename(foto, extname(foto)))
    if (!oficial) {
      resumen.sinCoincidencia.push(`${tema}/${foto}`)
      console.log(`  ✗ ${foto} (no coincide con ningún nombre de IMAGENES.md)`)
      continue
    }
    if (yaUsadas.has(oficial)) {
      resumen.duplicadas.push(`${tema}/${foto} → ${oficial}`)
      console.log(`  ✗ ${foto} (ya hay otra foto para ${oficial}; esta se saltó)`)
      continue
    }
    yaUsadas.add(oficial)

    try {
      await procesarFoto(join(carpetaTema, foto), join(carpetaTemas, tema, oficial))
      resumen.procesadas += 1
      console.log(`  ✓ ${foto} → ${oficial}`)
    } catch (error) {
      resumen.errores.push(`${tema}/${foto}: ${error instanceof Error ? error.message : String(error)}`)
      console.log(`  ✗ ${foto} (no se pudo procesar)`)
    }
  }
}

console.log(`\nListo: ${resumen.procesadas} imagen(es) procesadas.`)
if (resumen.temasDesconocidos.length) {
  console.log(`Carpetas que no son de ningún tema y se ignoraron: ${resumen.temasDesconocidos.join(', ')}`)
}
if (resumen.sinCoincidencia.length) {
  console.log(`Estas no coinciden con Archivo ni Nombre de IMAGENES.md, así que no se guardaron:\n  ${resumen.sinCoincidencia.join('\n  ')}`)
}
if (resumen.duplicadas.length) {
  console.log(`Estas se saltaron porque otra foto ya ocupa ese nombre:\n  ${resumen.duplicadas.join('\n  ')}`)
}
if (resumen.errores.length) {
  console.log('Errores:\n  ' + resumen.errores.join('\n  '))
}

// Qué falta según IMAGENES.md, tema por tema (comparación exacta, con mayúsculas).
console.log('\nFALTAN POR TEMA (según IMAGENES.md):')
let faltan = 0
for (const codigo of Object.keys(lista.temas)) {
  const carpeta = join(carpetaTemas, codigo)
  const pendientes = archivosQueFaltan(carpeta, lista.temas[codigo])
  const sobran = archivosQueSobran(carpeta, lista.temas[codigo])
  faltan += pendientes.length
  if (pendientes.length === 0) {
    console.log(`  [OK]     ${codigo}`)
  } else {
    console.log(`  [FALTAN] ${codigo} (${pendientes.length}): ${pendientes.join(', ')}`)
  }
  if (sobran.length) console.log(`           [SOBRAN] ${sobran.join(', ')} (no están en IMAGENES.md)`)
}
console.log(faltan === 0 ? '\n¡Todas las imágenes están listas!' : `\nFaltan ${faltan} imagen(es) en total.`)

process.exit(resumen.errores.length ? 1 : 0)
