// Pasaporte de Bolivia (Módulo 10B): cada lugar de Bolivia descubierto ilumina su departamento en el mapa.
// Son funciones puras: el backend y el frontend usan la misma tabla.

/** Los nueve departamentos. El código es el id del trazado en assets/mapa/bolivia-departamentos.svg. */
export const DEPARTAMENTOS = [
  { codigo: 'beni', nombre: 'Beni' },
  { codigo: 'chuquisaca', nombre: 'Chuquisaca' },
  { codigo: 'cochabamba', nombre: 'Cochabamba' },
  { codigo: 'la_paz', nombre: 'La Paz' },
  { codigo: 'oruro', nombre: 'Oruro' },
  { codigo: 'pando', nombre: 'Pando' },
  { codigo: 'potosi', nombre: 'Potosí' },
  { codigo: 'santa_cruz', nombre: 'Santa Cruz' },
  { codigo: 'tarija', nombre: 'Tarija' },
] as const

/** Departamento de cada lugar de Bolivia (nombre de archivo → código del departamento). */
export const DEPARTAMENTO_DE_LUGAR: Readonly<Record<string, string>> = {
  'salar_uyuni.webp': 'potosi',
  'cerro_rico.webp': 'potosi',
  'lago_titicaca.webp': 'la_paz',
  'tiwanaku.webp': 'la_paz',
  'sucre.webp': 'chuquisaca',
  'parque_sajama.webp': 'oruro',
  'cristo_concordia.webp': 'cochabamba',
  'rurrenabaque.webp': 'beni',
  'valle_concepcion.webp': 'tarija',
  'reserva_manuripi.webp': 'pando',
  'samaipata.webp': 'santa_cruz',
  'misiones_chiquitos.webp': 'santa_cruz',
}

export interface DepartamentoPasaporte {
  codigo: string
  nombre: string
  iluminado: boolean
  lugaresDescubiertos: number
  lugaresTotal: number
}

/** Dice qué departamentos están iluminados, según los nombres de archivo de los lugares descubiertos. */
export function departamentosDelPasaporte(
  lugaresDescubiertos: readonly string[],
): DepartamentoPasaporte[] {
  return DEPARTAMENTOS.map((depto) => {
    const lugaresDelDepto = Object.entries(DEPARTAMENTO_DE_LUGAR)
      .filter(([, codigo]) => codigo === depto.codigo)
      .map(([archivo]) => archivo)
    const descubiertos = lugaresDelDepto.filter((archivo) =>
      lugaresDescubiertos.includes(archivo),
    ).length
    return {
      codigo: depto.codigo,
      nombre: depto.nombre,
      iluminado: descubiertos > 0,
      lugaresDescubiertos: descubiertos,
      lugaresTotal: lugaresDelDepto.length,
    }
  })
}
