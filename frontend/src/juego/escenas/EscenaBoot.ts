// Escena de carga: muestra una barra de progreso, carga las imágenes del tema y crea imágenes de respaldo
// para las que no existan todavía. Al terminar, pasa al tablero.
import Phaser from 'phaser'
import { ANCHO_JUEGO, ALTO_JUEGO } from '../configuracionPhaser'
import { claveImagen, leerContexto } from '../contexto'

export const CLAVE_REVERSO = 'reverso-aguayo'
const RUTA_REVERSO = '/assets/ui/aguayo.svg'
/** Amarillo de la barra de progreso (#F4B400, el color de los botones principales). */
const COLOR_BARRA = 0xf4b400

export class EscenaBoot extends Phaser.Scene {
  private readonly faltantes = new Set<string>()

  constructor() {
    super('EscenaBoot')
  }

  preload(): void {
    const contexto = leerContexto(this)
    const centroX = ANCHO_JUEGO / 2
    const centroY = ALTO_JUEGO / 2

    const texto = this.add
      .text(centroX, centroY - 40, 'Cargando…', {
        fontFamily: 'Inter, sans-serif',
        fontSize: '22px',
        color: '#F5F5F7',
      })
      .setOrigin(0.5)
    const barra = this.add.graphics()

    this.load.on('progress', (progreso: number) => {
      barra.clear()
      barra.fillStyle(COLOR_BARRA, 1)
      barra.fillRoundedRect(centroX - 160, centroY, 320 * progreso, 12, 6)
      texto.setText(`Cargando… ${Math.round(progreso * 100)}%`)
    })

    // Si una imagen no existe (todavía no hay arte), no detenemos el juego: usaremos una imagen de respaldo.
    this.load.on('loaderror', (archivo: Phaser.Loader.File) => {
      this.faltantes.add(archivo.key)
    })

    this.load.image(CLAVE_REVERSO, RUTA_REVERSO)
    for (const imagen of contexto.imagenes) {
      this.load.image(
        claveImagen(contexto.codigoTema, imagen.nombreArchivo),
        `/assets/temas/${contexto.codigoTema}/${imagen.nombreArchivo}`,
      )
    }
  }

  create(): void {
    const contexto = leerContexto(this)

    for (const imagen of contexto.imagenes) {
      const clave = claveImagen(contexto.codigoTema, imagen.nombreArchivo)
      if (this.faltantes.has(clave) || !this.textures.exists(clave)) {
        generarImagenDeRespaldo(this, clave, imagen.nombreMostrar, contexto.colorAcento)
      }
    }

    // Esperamos a las fuentes (Fredoka) para que los textos del juego salgan con la letra correcta.
    void document.fonts.ready.then(() => {
      if (this.sys.isActive()) this.scene.start('EscenaTablero')
    })
  }
}

/** Dibuja una carta de respaldo con la inicial y el nombre, para usarla mientras no hay arte del tema. */
function generarImagenDeRespaldo(
  escena: Phaser.Scene,
  clave: string,
  nombre: string,
  colorAcento: string,
): void {
  const tamano = 256
  const lienzo = document.createElement('canvas')
  lienzo.width = tamano
  lienzo.height = tamano
  const contexto2d = lienzo.getContext('2d')
  if (!contexto2d) return

  const degradado = contexto2d.createLinearGradient(0, 0, tamano, tamano)
  degradado.addColorStop(0, colorAcento)
  degradado.addColorStop(1, '#1A1F3D')
  contexto2d.fillStyle = degradado
  contexto2d.fillRect(0, 0, tamano, tamano)

  contexto2d.fillStyle = 'rgba(255, 255, 255, 0.95)'
  contexto2d.textAlign = 'center'
  contexto2d.textBaseline = 'middle'
  contexto2d.font = 'bold 120px Fredoka, sans-serif'
  contexto2d.fillText(nombre.charAt(0).toUpperCase(), tamano / 2, tamano / 2 - 20)
  contexto2d.font = 'bold 26px Inter, sans-serif'
  contexto2d.fillText(nombre, tamano / 2, tamano - 36, tamano - 24)

  escena.textures.addCanvas(clave, lienzo)
}
