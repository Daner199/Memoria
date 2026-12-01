// Funciones pequeñas para mostrar datos: tiempo "mm:ss", iniciales para los avatares y fechas en español.

/** Convierte segundos en "mm:ss". 65 → "01:05". */
export function formatearTiempo(segundosTotales: number): string {
  const total = Math.max(0, Math.floor(segundosTotales))
  const minutos = Math.floor(total / 60)
  const segundos = total % 60
  return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`
}

/** Iniciales para el avatar: "Juan Pérez" → "JP", "ana23" → "AN", "" → "?". */
export function iniciales(nombre: string): string {
  const partes = nombre
    .trim()
    .split(/\s+/)
    .filter((parte) => parte.length > 0)
  if (partes.length === 0) return '?'
  if (partes.length === 1) {
    return (partes[0] ?? '?').slice(0, 2).toUpperCase()
  }
  return partes
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase()
}

/** Fecha corta en español: "1 dic 2026". Si la fecha no es válida, devuelve texto vacío. */
export function formatearFecha(textoIso: string): string {
  const fecha = new Date(textoIso)
  if (Number.isNaN(fecha.getTime())) return ''
  return fecha.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
}
