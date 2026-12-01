// Control de sonido para la interfaz: alterna silencio y recuerda la preferencia del jugador en este navegador.
import { readonly, ref } from 'vue'
import { establecerSilencio, reproducirSonido, type NombreSonido } from '../juego/sonidos'

const CLAVE_PREFERENCIA = 'memoria-viva:silencio'

function leerPreferencia(): boolean {
  try {
    return window.localStorage.getItem(CLAVE_PREFERENCIA) === '1'
  } catch {
    return false
  }
}

function guardarPreferencia(silenciado: boolean): void {
  try {
    window.localStorage.setItem(CLAVE_PREFERENCIA, silenciado ? '1' : '0')
  } catch {
    // Sin almacenamiento disponible, la preferencia solo dura mientras la página esté abierta.
  }
}

const silenciado = ref(leerPreferencia())
establecerSilencio(silenciado.value)

export function usarSonido() {
  function alternar(): void {
    silenciado.value = !silenciado.value
    establecerSilencio(silenciado.value)
    guardarPreferencia(silenciado.value)
  }

  function reproducir(nombre: NombreSonido): void {
    reproducirSonido(nombre)
  }

  return { silenciado: readonly(silenciado), alternar, reproducir }
}
