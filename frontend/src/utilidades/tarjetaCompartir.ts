// Tarjeta para compartir (Módulo 10D): dibuja el resultado en un canvas y lo comparte con la Web Share API,
// o lo descarga si el navegador no puede compartir archivos.
// Los textos se calculan aparte (textosDeTarjeta) para poder probarlos sin canvas.

export interface DatosTarjeta {
  nombreTema: string
  codigoDificultad: string
  estrellas: number
  puntaje: number
  jugador: string
}

const NOMBRES_DIFICULTAD: Record<string, string> = {
  facil: 'Fácil',
  medio: 'Medio',
  dificil: 'Difícil',
}

const TAMANO = 1080

/** Los textos que lleva la tarjeta. Sin dibujo, así se pueden probar. */
export function textosDeTarjeta(datos: DatosTarjeta): {
  titulo: string
  subtitulo: string
  estrellas: string
  puntaje: string
  pie: string
} {
  const dificultad = NOMBRES_DIFICULTAD[datos.codigoDificultad] ?? datos.codigoDificultad
  return {
    titulo: datos.nombreTema,
    subtitulo: `Dificultad ${dificultad.toLowerCase()} · ${datos.jugador}`,
    estrellas: `${datos.estrellas} de 3 estrellas`,
    puntaje: `${datos.puntaje} puntos`,
    pie: 'Memoria Viva · ¿Me ganas?',
  }
}

/** Nombre de archivo sin tildes ni espacios: "Fuerte de Samaipata" → "memoria-viva-fuerte-de-samaipata.png". */
export function nombreDeArchivo(nombreTema: string): string {
  const base = nombreTema
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `memoria-viva-${base || 'partida'}.png`
}

/** Dibuja una estrella de 5 puntas centrada en (cx, cy). */
function dibujarEstrella(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radio: number,
  lleno: boolean,
): void {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const radioActual = i % 2 === 0 ? radio : radio * 0.45
    const angulo = (Math.PI / 5) * i - Math.PI / 2
    const x = cx + Math.cos(angulo) * radioActual
    const y = cy + Math.sin(angulo) * radioActual
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  if (lleno) {
    ctx.fillStyle = '#F4B400'
    ctx.fill()
  } else {
    ctx.strokeStyle = 'rgba(245, 245, 247, 0.35)'
    ctx.lineWidth = 6
    ctx.stroke()
  }
}

/** Dibuja la tarjeta cuadrada (1080 × 1080) con los colores del juego. */
export function dibujarTarjeta(datos: DatosTarjeta): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = TAMANO
  canvas.height = TAMANO
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('El navegador no puede dibujar la tarjeta.')
  const textos = textosDeTarjeta(datos)

  const fondo = ctx.createLinearGradient(0, 0, TAMANO, TAMANO)
  fondo.addColorStop(0, '#0F1226')
  fondo.addColorStop(1, '#1A1F3D')
  ctx.fillStyle = fondo
  ctx.fillRect(0, 0, TAMANO, TAMANO)

  // Franja de colores del juego arriba.
  const colores = ['#E63946', '#2A9D8F', '#F4B400', '#D6247F', '#6C3FC5']
  colores.forEach((color, i) => {
    ctx.fillStyle = color
    ctx.fillRect((TAMANO / colores.length) * i, 0, TAMANO / colores.length + 1, 22)
  })

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#2A9D8F'
  ctx.font = '600 44px Inter, sans-serif'
  ctx.fillText('RESULTADO', TAMANO / 2, 150)

  ctx.fillStyle = '#F5F5F7'
  ctx.font = '700 92px Fredoka, sans-serif'
  ctx.fillText(textos.titulo, TAMANO / 2, 270, TAMANO - 120)

  ctx.fillStyle = 'rgba(245, 245, 247, 0.7)'
  ctx.font = '400 40px Inter, sans-serif'
  ctx.fillText(textos.subtitulo, TAMANO / 2, 350, TAMANO - 120)

  for (let i = 0; i < 3; i++) {
    dibujarEstrella(ctx, TAMANO / 2 - 200 + i * 200, 520, 85, i < datos.estrellas)
  }

  ctx.fillStyle = '#F4B400'
  ctx.font = '700 130px Fredoka, sans-serif'
  ctx.fillText(textos.puntaje, TAMANO / 2, 720, TAMANO - 120)

  ctx.fillStyle = 'rgba(245, 245, 247, 0.6)'
  ctx.font = '400 36px Inter, sans-serif'
  ctx.fillText(textos.estrellas, TAMANO / 2, 820)

  ctx.fillStyle = 'rgba(245, 245, 247, 0.5)'
  ctx.font = '500 36px Inter, sans-serif'
  ctx.fillText(textos.pie, TAMANO / 2, TAMANO - 90)

  return canvas
}

function aBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolver, rechazar) => {
    canvas.toBlob(
      (blob) => (blob ? resolver(blob) : rechazar(new Error('No se pudo crear la imagen.'))),
      'image/png',
    )
  })
}

/**
 * Comparte la tarjeta con la Web Share API si el navegador puede compartir archivos.
 * Si no, la descarga. Devuelve qué pasó: 'compartida', 'descargada' o 'cancelada' (el jugador cerró el menú).
 */
export async function compartirTarjeta(
  datos: DatosTarjeta,
): Promise<'compartida' | 'descargada' | 'cancelada'> {
  const blob = await aBlob(dibujarTarjeta(datos))
  const nombre = nombreDeArchivo(datos.nombreTema)
  const archivo = new File([blob], nombre, { type: 'image/png' })
  const textos = textosDeTarjeta(datos)

  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({
        files: [archivo],
        title: 'Memoria Viva',
        text: `${textos.titulo}: ${textos.puntaje}`,
      })
      return 'compartida'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelada'
      throw error
    }
  }

  const enlace = document.createElement('a')
  const url = URL.createObjectURL(blob)
  enlace.href = url
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'descargada'
}
