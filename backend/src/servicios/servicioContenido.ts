// Consultas de contenido del juego: temas activos con sus imágenes, y dificultades.
// Son solo lectura. Los temas se agrupan por categoría para que el menú de Vue los muestre directamente.
import { conexion } from '../bd/conexion.js'

export interface ImagenPublica {
  id: number
  nombreArchivo: string
  nombreMostrar: string
  datoCurioso: string | null
}

export interface TemaPublico {
  id: number
  codigo: string
  nombre: string
  descripcion: string
  colorAcento: string
  imagenes: ImagenPublica[]
}

export interface CategoriaPublica {
  id: number
  nombre: string
  temas: TemaPublico[]
}

export interface DificultadPublica {
  codigo: string
  nombre: string
  filas: number
  columnas: number
  pares: number
}

interface FilaTemaImagen {
  id_categoria: number
  categoria: string
  id_tema: number
  codigo: string
  nombre: string
  descripcion: string
  color_acento: string
  id_imagen: number | null
  nombre_archivo: string | null
  nombre_mostrar: string | null
  dato_curioso: string | null
}

/** Temas activos agrupados por categoría, cada uno con sus imágenes. */
export async function listarTemasActivos(): Promise<CategoriaPublica[]> {
  const { rows } = await conexion.query<FilaTemaImagen>(`
    SELECT c.id_categoria, c.nombre AS categoria,
           t.id_tema, t.codigo, t.nombre, t.descripcion, t.color_acento,
           i.id_imagen, i.nombre_archivo, i.nombre_mostrar, i.dato_curioso
    FROM tema t
    JOIN categoria c ON c.id_categoria = t.id_categoria
    LEFT JOIN imagen i ON i.id_tema = t.id_tema
    WHERE t.activo = TRUE
    ORDER BY c.id_categoria, t.id_tema, i.id_imagen
  `)

  const categorias = new Map<number, CategoriaPublica>()
  const temas = new Map<number, TemaPublico>()

  for (const fila of rows) {
    let categoria = categorias.get(fila.id_categoria)
    if (!categoria) {
      categoria = { id: fila.id_categoria, nombre: fila.categoria, temas: [] }
      categorias.set(fila.id_categoria, categoria)
    }

    let tema = temas.get(fila.id_tema)
    if (!tema) {
      tema = {
        id: fila.id_tema,
        codigo: fila.codigo,
        nombre: fila.nombre,
        descripcion: fila.descripcion,
        colorAcento: fila.color_acento.trim(),
        imagenes: [],
      }
      temas.set(fila.id_tema, tema)
      categoria.temas.push(tema)
    }

    if (fila.id_imagen !== null && fila.nombre_archivo !== null && fila.nombre_mostrar !== null) {
      tema.imagenes.push({
        id: fila.id_imagen,
        nombreArchivo: fila.nombre_archivo,
        nombreMostrar: fila.nombre_mostrar,
        datoCurioso: fila.dato_curioso,
      })
    }
  }

  return [...categorias.values()]
}

/** Dificultades del juego, con el número de pares que tiene cada una. */
export async function listarDificultades(): Promise<DificultadPublica[]> {
  const { rows } = await conexion.query<{
    codigo: string
    nombre: string
    filas: number
    columnas: number
    pares: number
  }>(`
    SELECT codigo, nombre, filas, columnas, (filas * columnas) / 2 AS pares
    FROM dificultad
    ORDER BY id_dificultad
  `)
  return rows
}
