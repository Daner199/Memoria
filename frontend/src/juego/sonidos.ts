// Efectos de sonido del juego. Se generan con Web Audio, así que no hacen falta archivos de audio.
// Si luego se consiguen los .mp3 de IMAGENES.md, se pueden cambiar aquí sin tocar las escenas.
export type NombreSonido = 'voltear' | 'par' | 'fallo' | 'victoria' | 'clic'

interface Nota {
  frecuencia: number
  inicio: number
  duracion: number
  tipo: OscillatorType
}

const MELODIAS: Record<NombreSonido, readonly Nota[]> = {
  voltear: [{ frecuencia: 520, inicio: 0, duracion: 0.06, tipo: 'triangle' }],
  par: [
    { frecuencia: 660, inicio: 0, duracion: 0.12, tipo: 'sine' },
    { frecuencia: 880, inicio: 0.1, duracion: 0.18, tipo: 'sine' },
  ],
  fallo: [{ frecuencia: 220, inicio: 0, duracion: 0.2, tipo: 'sawtooth' }],
  victoria: [
    { frecuencia: 523, inicio: 0, duracion: 0.15, tipo: 'triangle' },
    { frecuencia: 659, inicio: 0.15, duracion: 0.15, tipo: 'triangle' },
    { frecuencia: 784, inicio: 0.3, duracion: 0.15, tipo: 'triangle' },
    { frecuencia: 1047, inicio: 0.45, duracion: 0.4, tipo: 'triangle' },
  ],
  clic: [{ frecuencia: 800, inicio: 0, duracion: 0.03, tipo: 'square' }],
}

const VOLUMEN = 0.15

let contexto: AudioContext | null = null
let silenciado = false

/** Activa o desactiva todos los sonidos del juego. */
export function establecerSilencio(valor: boolean): void {
  silenciado = valor
}

export function estaSilenciado(): boolean {
  return silenciado
}

/** Reproduce un efecto. Si el navegador no permite audio, el juego sigue sin sonido. */
export function reproducirSonido(nombre: NombreSonido): void {
  if (silenciado) return
  try {
    contexto ??= new AudioContext()
    if (contexto.state === 'suspended') {
      void contexto.resume()
    }

    const ahora = contexto.currentTime
    for (const nota of MELODIAS[nombre]) {
      const oscilador = contexto.createOscillator()
      const ganancia = contexto.createGain()
      const inicio = ahora + nota.inicio
      const fin = inicio + nota.duracion

      oscilador.type = nota.tipo
      oscilador.frequency.value = nota.frecuencia
      ganancia.gain.setValueAtTime(0.0001, inicio)
      ganancia.gain.exponentialRampToValueAtTime(VOLUMEN, inicio + 0.01)
      ganancia.gain.exponentialRampToValueAtTime(0.0001, fin)

      oscilador.connect(ganancia).connect(contexto.destination)
      oscilador.start(inicio)
      oscilador.stop(fin + 0.02)
    }
  } catch {
    // Sin audio disponible: no hacemos nada.
  }
}
