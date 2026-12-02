// Canal de eventos entre Phaser y Vue: card-flipped, pair-found y game-won.
// Phaser emite; Vue escucha. Así ninguno de los dos depende del otro.
/** Datos que viajan con cada evento. Incluyen el marcador para que Vue no tenga que calcularlo. */
export interface EventosJuego {
  'card-flipped': { idCarta: number; intentos: number; racha: number; pares: number }
  'pair-found': {
    idPar: number
    /** Id de la imagen de ese par (para el álbum). */
    idImagen: number
    datoCurioso: string | null
    racha: number
    pares: number
  }
  /** Solo en el duelo local: de quién es el turno y los pares de cada jugador. */
  'turno-cambiado': { jugador: 1 | 2; paresJugador1: number; paresJugador2: number }
  'game-won': {
    intentos: number
    pares: number
    rachaMaxima: number
    tiempoSegundos: number
    estrellas: 1 | 2 | 3
  }
}

export type NombreEvento = keyof EventosJuego

type Oyente<K extends NombreEvento> = (datos: EventosJuego[K]) => void

/** Canal con tipos: cada evento solo acepta los datos que le corresponden. */
export class CanalJuego {
  private readonly oyentes: { [K in NombreEvento]: Set<Oyente<K>> } = {
    'card-flipped': new Set(),
    'pair-found': new Set(),
    'game-won': new Set(),
    'turno-cambiado': new Set(),
  }

  /** Suscribe un oyente. Devuelve una función para cancelar la suscripción. */
  on<K extends NombreEvento>(nombre: K, oyente: Oyente<K>): () => void {
    this.conjunto(nombre).add(oyente)
    return () => this.conjunto(nombre).delete(oyente)
  }

  emit<K extends NombreEvento>(nombre: K, datos: EventosJuego[K]): void {
    for (const oyente of this.conjunto(nombre)) {
      oyente(datos)
    }
  }

  private conjunto<K extends NombreEvento>(nombre: K): Set<Oyente<K>> {
    return this.oyentes[nombre]
  }
}

/** Evento de ventana que App.vue dispara al terminar una transición entre pantallas (ver montarJuego). */
export const EVENTO_TRANSICION_TERMINADA = 'memoria:transicion-terminada'
