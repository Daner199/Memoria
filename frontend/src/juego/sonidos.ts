// Efectos de sonido del juego. Si existe el .mp3 de la carpeta sonidos/ se usa; si no, suena un tono generado
// con Web Audio. Así el juego siempre suena, aunque todavía no haya archivos.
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

/** Nombre del archivo de cada efecto dentro de frontend/public/assets/sonidos/ (ver IMAGENES.md). */
export const ARCHIVOS_SONIDOS: Record<NombreSonido, string> = {
  voltear: 'voltear.mp3',
  par: 'par.mp3',
  fallo: 'fallo.mp3',
  victoria: 'victoria.mp3',
  clic: 'clic.mp3',
}

const VOLUMEN = 0.15
const VOLUMEN_ARCHIVO = 0.6

let contexto: AudioContext | null = null
let silenciado = false
const archivos = new Map<NombreSonido, HTMLAudioElement>()
const archivosFallidos = new Set<NombreSonido>()

/** Activa o desactiva todos los efectos del juego (la música es aparte). */
export function establecerSilencio(valor: boolean): void {
  silenciado = valor
}

export function estaSilenciado(): boolean {
  return silenciado
}

function audioDelEfecto(nombre: NombreSonido): HTMLAudioElement | null {
  if (archivosFallidos.has(nombre)) return null
  let audio = archivos.get(nombre)
  if (!audio) {
    audio = new Audio(`/assets/sonidos/${ARCHIVOS_SONIDOS[nombre]}`)
    audio.preload = 'auto'
    audio.volume = VOLUMEN_ARCHIVO
    audio.addEventListener('error', () => archivosFallidos.add(nombre))
    archivos.set(nombre, audio)
  }
  return audio
}

/** Tono generado con Web Audio, para cuando no hay archivo. */
function sintetizar(nombre: NombreSonido): void {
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

/** Reproduce un efecto. Si el navegador no permite audio, el juego sigue sin sonido. */
export function reproducirSonido(nombre: NombreSonido): void {
  if (silenciado) return

  const audio = audioDelEfecto(nombre)
  if (audio && !archivosFallidos.has(nombre)) {
    audio.currentTime = 0
    void audio.play().catch(() => sintetizar(nombre))
    return
  }
  sintetizar(nombre)
}
