// Carta visual de Phaser: reverso con aguayo, cara con la imagen, y animaciones de giro, brillo y temblor.
// No decide nada del juego: solo se muestra y anima. Las reglas están en @memoria-viva/juego.
import Phaser from 'phaser'

export const COLOR_CARTA = 0xf5f5f7
export const COLOR_BORDE_EMPAREJADA = 0x2a9d8f
const PROPORCION_IMAGEN = 0.9
const DURACION_GIRO_MS = 120

export class Carta extends Phaser.GameObjects.Container {
  readonly idCarta: number
  readonly idPar: number

  private readonly tamano: number
  private readonly reverso: Phaser.GameObjects.Image | null
  private readonly cara: Phaser.GameObjects.Image
  private readonly borde: Phaser.GameObjects.Graphics
  private mostrandoCara = false

  constructor(
    escena: Phaser.Scene,
    x: number,
    y: number,
    tamano: number,
    idCarta: number,
    idPar: number,
    claveCara: string,
    claveReverso: string,
  ) {
    super(escena, x, y)
    this.idCarta = idCarta
    this.idPar = idPar
    this.tamano = tamano

    const fondo = escena.add.graphics()
    fondo.fillStyle(COLOR_CARTA, 1)
    fondo.fillRoundedRect(-tamano / 2, -tamano / 2, tamano, tamano, tamano * 0.1)

    this.reverso = escena.textures.exists(claveReverso)
      ? escena.add
          .image(0, 0, claveReverso)
          .setDisplaySize(tamano * PROPORCION_IMAGEN, tamano * PROPORCION_IMAGEN)
      : null

    this.cara = escena.add
      .image(0, 0, claveCara)
      .setDisplaySize(tamano * PROPORCION_IMAGEN, tamano * PROPORCION_IMAGEN)
      .setVisible(false)

    this.borde = escena.add.graphics()
    this.borde.setVisible(false)

    const hijos: Phaser.GameObjects.GameObject[] = [fondo]
    if (this.reverso) hijos.push(this.reverso)
    hijos.push(this.cara, this.borde)
    this.add(hijos)

    this.setSize(tamano, tamano)
    this.setInteractive(
      new Phaser.Geom.Rectangle(-tamano / 2, -tamano / 2, tamano, tamano),
      Phaser.Geom.Rectangle.Contains,
    )
    if (this.input) this.input.cursor = 'pointer'

    escena.add.existing(this)
  }

  /** Gira la carta para mostrar la cara (imagen). */
  voltear(): Promise<void> {
    return this.girar(true)
  }

  /** Gira la carta para mostrar el reverso. */
  ocultar(): Promise<void> {
    return this.girar(false)
  }

  /** Borde verde y pulso: la carta ya forma parte de un par. */
  marcarEmparejada(): Promise<void> {
    this.borde.clear()
    this.borde.lineStyle(6, COLOR_BORDE_EMPAREJADA, 1)
    this.borde.strokeRoundedRect(
      -this.tamano / 2,
      -this.tamano / 2,
      this.tamano,
      this.tamano,
      this.tamano * 0.1,
    )
    this.borde.setVisible(true)

    return new Promise((resolver) => {
      this.scene.tweens.add({
        targets: this,
        scale: 1.08,
        yoyo: true,
        duration: 180,
        ease: 'Sine.easeInOut',
        onComplete: () => resolver(),
      })
    })
  }

  /** Tiembla de lado a lado: la pareja no coincidió. */
  temblar(): Promise<void> {
    const xOriginal = this.x
    return new Promise((resolver) => {
      this.scene.tweens.add({
        targets: this,
        x: xOriginal + 10,
        yoyo: true,
        repeat: 3,
        duration: 45,
        onComplete: () => {
          this.x = xOriginal
          resolver()
        },
      })
    })
  }

  /** Gira la carta en horizontal (escala X) hasta cambiar de cara a la mitad del giro. */
  private girar(mostrarCara: boolean): Promise<void> {
    return new Promise((resolver) => {
      this.scene.tweens.add({
        targets: this,
        scaleX: 0,
        duration: DURACION_GIRO_MS,
        ease: 'Sine.easeIn',
        onComplete: () => {
          this.mostrandoCara = mostrarCara
          this.cara.setVisible(mostrarCara)
          this.reverso?.setVisible(!mostrarCara)
          this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            duration: DURACION_GIRO_MS,
            ease: 'Sine.easeOut',
            onComplete: () => resolver(),
          })
        },
      })
    })
  }

  get estaMostrandoCara(): boolean {
    return this.mostrandoCara
  }
}
