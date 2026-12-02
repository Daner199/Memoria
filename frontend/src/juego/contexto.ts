// Datos de la partida que Phaser necesita (tema, dificultad, imágenes y canal de eventos).
// Se guardan en el registro de Phaser y las escenas los leen desde ahí.
import type { Dificultad, ImagenTema } from '@memoria-viva/juego'
import type { CanalJuego } from './eventos'

export interface ContextoJuego {
  codigoTema: string
  nombreTema: string
  colorAcento: string
  dificultad: Dificultad
  imagenes: readonly ImagenTema[]
  canal: CanalJuego
  /** Si viene, el tablero se genera con esta semilla (reto diario: mismas cartas para todos). */
  semilla?: number
  /** Duelo local: dos jugadores por turnos, sin guardar la partida. */
  modoDuelo?: boolean
  /** Cuenta 3-2-1 en curso: el tablero no admite clics hasta que termine. */
  cuentaActiva?: boolean
}

export const CLAVE_CONTEXTO = 'contextoJuego'
/** Clave del registro donde se guarda la escena del tablero, para que el controlador la pueda pausar. */
export const CLAVE_ESCENA_TABLERO = 'escenaTablero'

/** Lee el contexto del registro. Lanza un error claro si alguien olvidó pasarlo. */
export function leerContexto(escena: Phaser.Scene): ContextoJuego {
  const valor: unknown = escena.registry.get(CLAVE_CONTEXTO)
  if (!valor || typeof valor !== 'object') {
    throw new Error('Falta el contexto de la partida: usa montarJuego() para iniciar el juego.')
  }
  return valor as ContextoJuego
}

/** Nombre de la textura de una imagen de tema, por ejemplo "imagen:animales:leon.webp". */
export function claveImagen(codigoTema: string, nombreArchivo: string): string {
  return `imagen:${codigoTema}:${nombreArchivo}`
}
