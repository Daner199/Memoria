// Música de fondo: una pista para el menú y una por tema. Suenan en bucle, bajito, con entrada y salida suaves.
// Si un archivo no existe, simplemente no suena nada (sin errores). El botón de música es aparte del de efectos.
import { ref } from 'vue'

const RUTA_MUSICA = '/assets/musica/'
const VOLUMEN = 0.2
const DURACION_FADE_MS = 900
const PASO_FADE_MS = 40
const CLAVE_SILENCIO = 'memoria-viva:musica-silenciada'

/** Lo que el jugador eligió: música apagada o encendida. Se recuerda en este navegador. */
export const musicaSilenciada = ref(leerPreferencia())

let actual: HTMLAudioElement | null = null
let nombreActual: string | null = null
const fadesEnCurso = new Map<HTMLAudioElement, number>()
const archivosFallidos = new Set<string>()
let esperandoGesto = false

function leerPreferencia(): boolean {
  try {
    return window.localStorage.getItem(CLAVE_SILENCIO) === '1'
  } catch {
    return false
  }
}

function guardarPreferencia(silenciada: boolean): void {
  try {
    window.localStorage.setItem(CLAVE_SILENCIO, silenciada ? '1' : '0')
  } catch {
    // Sin almacenamiento, la preferencia dura solo mientras la página esté abierta.
  }
}

/** Cambia el volumen de forma gradual. Al terminar, ejecuta `alTerminar` (si se pasa). */
function fundir(audio: HTMLAudioElement, hasta: number, alTerminar?: () => void): void {
  const previo = fadesEnCurso.get(audio)
  if (previo !== undefined) window.clearInterval(previo)

  const pasos = Math.max(1, Math.round(DURACION_FADE_MS / PASO_FADE_MS))
  const inicio = audio.volume
  let paso = 0
  const id = window.setInterval(() => {
    paso += 1
    const avance = Math.min(1, paso / pasos)
    audio.volume = Math.min(1, Math.max(0, inicio + (hasta - inicio) * avance))
    if (avance >= 1) {
      window.clearInterval(id)
      fadesEnCurso.delete(audio)
      alTerminar?.()
    }
  }, PASO_FADE_MS)
  fadesEnCurso.set(audio, id)
}

/** Apaga una pista con fundido y la pausa al final. */
function apagar(audio: HTMLAudioElement): void {
  fundir(audio, 0, () => audio.pause())
}

function intentarReproducir(audio: HTMLAudioElement, nombre: string): void {
  if (musicaSilenciada.value) return
  audio.volume = 0
  audio.play().then(
    () => fundir(audio, VOLUMEN),
    (error: unknown) => {
      // El navegador bloquea el sonido hasta que la persona toque la página. Esperamos ese primer toque.
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        esperarPrimerToque()
      } else {
        archivosFallidos.add(nombre)
      }
    },
  )
}

function esperarPrimerToque(): void {
  if (esperandoGesto) return
  esperandoGesto = true
  const alTocar = (): void => {
    esperandoGesto = false
    if (actual && !musicaSilenciada.value) intentarReproducir(actual, nombreActual ?? '')
  }
  window.addEventListener('pointerdown', alTocar, { once: true })
}

/** Pone la pista indicada ("menu" o el código de un tema). Si ya está sonando, no hace nada. */
export function reproducirMusica(nombre: string): void {
  if (nombre === nombreActual) return
  nombreActual = nombre

  if (actual) apagar(actual)
  actual = null
  if (archivosFallidos.has(nombre)) return

  const audio = new Audio(`${RUTA_MUSICA}${nombre}.mp3`)
  audio.loop = true
  audio.preload = 'auto'
  audio.addEventListener('error', () => {
    // Archivo que no existe o no se puede leer: silencio y listo.
    archivosFallidos.add(nombre)
    if (actual === audio) actual = null
  })

  actual = audio
  intentarReproducir(audio, nombre)
}

/** Enciende o apaga la música (no afecta a los efectos de sonido). */
export function alternarMusica(): void {
  musicaSilenciada.value = !musicaSilenciada.value
  guardarPreferencia(musicaSilenciada.value)

  if (!actual) return
  if (musicaSilenciada.value) {
    apagar(actual)
  } else {
    void actual.play().catch(() => esperarPrimerToque())
    fundir(actual, VOLUMEN)
  }
}
