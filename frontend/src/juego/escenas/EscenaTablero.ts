// Escena del tablero: recibe los clics, aplica las reglas de @memoria-viva/juego y dibuja el resultado.
// Phaser solo anima, reproduce sonidos y muestra el globo del dato curioso. Vue recibe los eventos por el canal.
import Phaser from 'phaser'
import {
  TIEMPO_OCULTAR_MS,
  calcularEstrellas,
  crearAzarConSemilla,
  crearEstadoJuego,
  generarTablero,
  revelarPar,
  siguienteTurno,
  type Jugador,
  ocultarCartasFalladas,
  voltearCarta,
  type EstadoJuego,
} from '@memoria-viva/juego'
import { ALTO_JUEGO, ANCHO_JUEGO } from '../configuracionPhaser'
import { CLAVE_ESCENA_TABLERO, leerContexto, type ContextoJuego } from '../contexto'
import { calcularDisenoTablero } from '../entidades/disenoTablero'
import type { Carta } from '../entidades/Carta'
import { TableroVisual } from '../entidades/Tablero'
import { reproducirSonido } from '../sonidos'
import { CLAVE_REVERSO } from './EscenaBoot'

/** Altura reservada abajo para el globo con el dato curioso. */
const ALTO_GLOBO = 120
const DURACION_GLOBO_MS = 3500
/** Lo que dura el giro de una carta (ver Carta.ts), más un margen. */
const DURACION_GIRO_PAR_MS = 280

/** Convierte la posición de un clic en pantalla a coordenadas del juego (900 × 640), sea cual sea el zoom o el tamaño. */
function puntoDeJuego(canvas: HTMLCanvasElement, evento: PointerEvent): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((evento.clientX - rect.left) / rect.width) * ANCHO_JUEGO,
    y: ((evento.clientY - rect.top) / rect.height) * ALTO_JUEGO,
  }
}

export class EscenaTablero extends Phaser.Scene {
  private contexto: ContextoJuego | null = null
  private estado: EstadoJuego | null = null
  private tablero: TableroVisual | null = null
  private pausada = false
  private bloqueadaPorReparto = true
  private segundosJugados = 0
  private globo: Phaser.GameObjects.Container | null = null
  /** Duelo local: de quién es el turno y cuántos pares lleva cada jugador. */
  private turno: Jugador = 1
  private paresDuelo: [number, number] = [0, 0]

  constructor() {
    super('EscenaTablero')
  }

  create(): void {
    const contexto = leerContexto(this)
    this.contexto = contexto
    this.registry.set(CLAVE_ESCENA_TABLERO, this)
    this.pausada = false
    this.bloqueadaPorReparto = true
    this.segundosJugados = 0
    this.turno = 1
    this.paresDuelo = [0, 0]
    // Con "reducir animaciones", el tablero se mueve más rápido (menos tiempo de giro y de reparto).
    this.tweens.timeScale = document.documentElement.classList.contains('reducir-animaciones')
      ? 6
      : 1

    // Con semilla (reto diario) el tablero sale igual para todos; sin ella, es al azar.
    const azar = contexto.semilla !== undefined ? crearAzarConSemilla(contexto.semilla) : undefined
    const cartas = generarTablero(contexto.imagenes, contexto.dificultad, azar)
    this.estado = crearEstadoJuego(cartas)

    const diseno = calcularDisenoTablero(
      contexto.dificultad.filas,
      contexto.dificultad.columnas,
      ANCHO_JUEGO,
      ALTO_JUEGO - ALTO_GLOBO,
    )
    this.tablero = new TableroVisual(this, {
      cartas,
      diseno,
      columnas: contexto.dificultad.columnas,
      codigoTema: contexto.codigoTema,
      claveReverso: CLAVE_REVERSO,
      anchoEscena: ANCHO_JUEGO,
    })
    this.tablero.repartir(() => {
      this.bloqueadaPorReparto = false
    })

    // Clics: se leen del evento nativo del canvas y se convierten a coordenadas del juego con el rectángulo
    // que tiene el canvas en ese momento. No dependemos de cachés ni de zonas interactivas que se mueven.
    const canvas = this.game.canvas
    const alPresionar = (evento: PointerEvent): void => {
      const punto = puntoDeJuego(canvas, evento)
      const id = this.tablero?.cartaEnPunto(punto.x, punto.y)
      if (id !== undefined) this.voltear(id)
    }
    canvas.addEventListener('pointerdown', alPresionar)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      canvas.removeEventListener('pointerdown', alPresionar)
    })

    // Contador de segundos. Se detiene mientras la partida está pausada.
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (!this.pausada) this.segundosJugados += 1
      },
    })
  }

  /** Estado visible del tablero para depuración (solo desarrollo y pruebas automáticas). */
  depuracion(): {
    cartas: Array<{ id: number; x: number; y: number; tamano: number; mostrandoCara: boolean }>
  } {
    const tablero = this.tablero
    return {
      cartas: (tablero?.posicionesFijasDeCartas() ?? []).map((c) => ({
        ...c,
        mostrandoCara: tablero?.obtener(c.id)?.estaMostrandoCara ?? false,
      })),
    }
  }

  /** Pausa la partida: no se pueden voltear cartas y el tiempo deja de correr. */
  pausar(): void {
    if (this.pausada) return
    this.pausada = true
    this.time.paused = true
    this.tweens.pauseAll()
  }

  reanudar(): void {
    if (!this.pausada) return
    this.pausada = false
    this.time.paused = false
    this.tweens.resumeAll()
  }

  /** Empieza una partida nueva con las mismas opciones (tema y dificultad). */
  reiniciarPartida(): void {
    this.scene.restart()
  }

  /**
   * Poder Vistazo: muestra todas las cartas que siguen boca abajo durante 1 segundo.
   * No cambia el estado de la partida. Solo se usa entre turnos (sin carta volteada).
   */
  usarVistazo(): boolean {
    const estadoActual = this.estado
    const tablero = this.tablero
    if (
      !estadoActual ||
      !tablero ||
      this.pausada ||
      this.bloqueadaPorReparto ||
      this.contexto?.cuentaActiva
    )
      return false
    if (estadoActual.bloqueado || estadoActual.primeraCarta !== null) return false

    const ocultas = estadoActual.cartas
      .filter((carta) => carta.estado === 'boca_abajo')
      .map((carta) => tablero.obtener(carta.id))
      .filter((visual): visual is Carta => visual !== undefined)
    if (ocultas.length === 0) return false

    this.bloqueadaPorReparto = true
    for (const visual of ocultas) void visual.voltear()
    this.time.delayedCall(1000, () => {
      for (const visual of ocultas) void visual.ocultar()
      this.bloqueadaPorReparto = false
    })
    return true
  }

  /**
   * Poder Pista: revela un par que falta, sin contar intento (ver revelarPar en la lógica).
   */
  usarPista(): boolean {
    const contexto = this.contexto
    const estadoActual = this.estado
    const tablero = this.tablero
    if (!contexto || !estadoActual || !tablero) return false
    if (this.pausada || this.bloqueadaPorReparto || this.contexto?.cuentaActiva) return false

    const { estado: nuevoEstado, eventos } = revelarPar(estadoActual)
    if (nuevoEstado === estadoActual) return false
    this.estado = nuevoEstado

    const parEncontrado = eventos.find((evento) => evento.tipo === 'pair-found')
    if (parEncontrado?.tipo === 'pair-found') {
      for (const carta of tablero.delPar(parEncontrado.idPar)) void carta.voltear()
      this.mostrarPar(tablero, parEncontrado.idPar, contexto)
    }
    if (eventos.some((evento) => evento.tipo === 'game-won')) {
      this.terminarPartida(nuevoEstado, contexto)
    }
    return true
  }

  /**
   * Voltea la carta con ese id, si la regla lo permite.
   * Lo llaman los clics de Phaser y, si hace falta, otros controles de la pantalla.
   */
  voltear(idCarta: number): void {
    const contexto = this.contexto
    const estadoActual = this.estado
    const tablero = this.tablero
    if (!contexto || !estadoActual || !tablero) return
    if (this.pausada || this.bloqueadaPorReparto || this.contexto?.cuentaActiva) return

    const { estado: nuevoEstado, eventos } = voltearCarta(estadoActual, idCarta)
    if (nuevoEstado === estadoActual) return
    this.estado = nuevoEstado

    const carta = tablero.obtener(idCarta)
    if (!carta) return
    reproducirSonido('voltear')
    void carta.voltear()

    for (const evento of eventos) {
      if (evento.tipo === 'pair-found') {
        this.mostrarPar(tablero, evento.idPar, contexto)
      }
      if (evento.tipo === 'game-won') {
        this.terminarPartida(nuevoEstado, contexto)
      }
    }

    contexto.canal.emit('card-flipped', {
      idCarta,
      intentos: nuevoEstado.intentos,
      racha: nuevoEstado.racha,
      pares: nuevoEstado.pares,
    })

    // Si el tablero quedó bloqueado, la pareja no coincidió: la hace temblar y, después, la oculta.
    if (
      nuevoEstado.bloqueado &&
      nuevoEstado.primeraCarta !== null &&
      nuevoEstado.segundaCarta !== null
    ) {
      this.resolverFallo(tablero, nuevoEstado.primeraCarta, nuevoEstado.segundaCarta)
    }
  }

  private mostrarPar(tablero: TableroVisual, idPar: number, contexto: ContextoJuego): void {
    const estado = this.estado
    if (!estado) return
    reproducirSonido('par')

    // Esperamos a que termine el giro de las cartas antes de animar el pulso (las dos usan la escala).
    this.time.delayedCall(DURACION_GIRO_PAR_MS, () => {
      for (const carta of tablero.delPar(idPar)) {
        void carta.marcarEmparejada()
      }
    })

    // El globo dice "¡Ahí está!" y el dato curioso; si el tema no tiene datos (genéricos), dice el nombre.
    if (contexto.modoDuelo) {
      this.paresDuelo[this.turno - 1] += 1
      this.emitirTurno(contexto)
    }

    const datos = estado.cartas.find((c) => c.idPar === idPar)
    const texto = datos
      ? `¡Ahí está! ${datos.imagen.datoCurioso ?? `Es ${datos.imagen.nombreMostrar}.`}`
      : '¡Ahí está!'
    this.mostrarGlobo(texto)

    contexto.canal.emit('pair-found', {
      idPar,
      idImagen: datos?.imagen.id ?? 0,
      datoCurioso: datos?.imagen.datoCurioso ?? null,
      racha: estado.racha,
      pares: estado.pares,
    })
  }

  private terminarPartida(estado: EstadoJuego, contexto: ContextoJuego): void {
    const paresTotales = estado.cartas.length / 2
    const estrellas = calcularEstrellas(paresTotales, estado.intentos)

    reproducirSonido('victoria')
    if (!contexto.modoDuelo) this.scene.launch('EscenaResultado', { estrellas })

    contexto.canal.emit('game-won', {
      intentos: estado.intentos,
      pares: estado.pares,
      rachaMaxima: estado.rachaMaxima,
      tiempoSegundos: this.segundosJugados,
      estrellas,
    })
  }

  /** Tiembla las dos cartas que no coincidieron y, después de un momento, las vuelve a ocultar. */
  private resolverFallo(tablero: TableroVisual, idA: number, idB: number): void {
    reproducirSonido('fallo')
    const a = tablero.obtener(idA)
    const b = tablero.obtener(idB)
    if (!a || !b) return
    void a.temblar()
    void b.temblar()
    this.mostrarFrase('Uy, casi casi', (a.x + b.x) / 2, (a.y + b.y) / 2)

    this.time.delayedCall(TIEMPO_OCULTAR_MS, () => {
      if (!this.estado) return
      this.estado = ocultarCartasFalladas(this.estado)
      void a.ocultar()
      void b.ocultar()
      if (this.contexto?.modoDuelo) {
        this.turno = siguienteTurno(this.turno)
        this.emitirTurno(this.contexto)
      }
    })
  }

  /** Avisa a Vue de quién tiene el turno y cómo van los pares en el duelo. */
  private emitirTurno(contexto: ContextoJuego): void {
    contexto.canal.emit('turno-cambiado', {
      jugador: this.turno,
      paresJugador1: this.paresDuelo[0],
      paresJugador2: this.paresDuelo[1],
    })
  }

  /** Una frase corta que sube y se desvanece encima de las cartas (por ejemplo "Uy, casi casi"). */
  private mostrarFrase(texto: string, x: number, y: number): void {
    const frase = this.add
      .text(x, y, texto, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '30px',
        color: '#F4B400',
        stroke: '#0F1226',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
    this.tweens.add({
      targets: frase,
      y: y - 60,
      alpha: 0,
      duration: 1100,
      ease: 'Sine.easeOut',
      onComplete: () => frase.destroy(),
    })
  }

  /** Muestra un globo debajo del tablero con el texto indicado. Desaparece solo. */
  private mostrarGlobo(texto: string | null): void {
    if (!texto) return
    this.globo?.destroy()

    const ancho = Math.min(ANCHO_JUEGO - 40, 620)
    const alto = 78
    const x = ANCHO_JUEGO / 2
    const y = ALTO_JUEGO - ALTO_GLOBO / 2

    const fondo = this.add.graphics()
    fondo.fillStyle(0x1a1f3d, 0.95)
    fondo.lineStyle(3, 0xf4b400, 1)
    fondo.fillRoundedRect(-ancho / 2, -alto / 2, ancho, alto, 16)
    fondo.strokeRoundedRect(-ancho / 2, -alto / 2, ancho, alto, 16)

    const etiqueta = this.add
      .text(0, 0, texto, {
        fontFamily: 'Inter, sans-serif',
        fontSize: '18px',
        color: '#F5F5F7',
        align: 'center',
        wordWrap: { width: ancho - 40 },
      })
      .setOrigin(0.5)

    const globo = this.add.container(x, y, [fondo, etiqueta])
    globo.setAlpha(0)
    this.globo = globo

    this.tweens.add({ targets: globo, alpha: 1, duration: 250 })
    this.time.delayedCall(DURACION_GLOBO_MS, () => {
      this.tweens.add({
        targets: globo,
        alpha: 0,
        duration: 300,
        onComplete: () => globo.destroy(),
      })
    })
  }
}
