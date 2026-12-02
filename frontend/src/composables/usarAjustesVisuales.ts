// Ajuste de "reducir animaciones". Si la persona nunca lo eligió, se usa la preferencia del sistema operativo.
// Se aplica con la clase "reducir-animaciones" en <html>, que usan los estilos y también el tablero de Phaser.
import { readonly, ref } from 'vue'

const CLAVE = 'memoria-viva:reducir-animaciones'
const CLASE = 'reducir-animaciones'

function preferenciaInicial(): boolean {
  try {
    const guardada = window.localStorage.getItem(CLAVE)
    if (guardada === '1') return true
    if (guardada === '0') return false
  } catch {
    // Sin almacenamiento, miramos solo la preferencia del sistema.
  }
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export const reducirAnimaciones = ref(preferenciaInicial())

function aplicar(valor: boolean): void {
  document.documentElement.classList.toggle(CLASE, valor)
}

aplicar(reducirAnimaciones.value)

export function usarAjustesVisuales() {
  function establecerReducirAnimaciones(valor: boolean): void {
    reducirAnimaciones.value = valor
    aplicar(valor)
    try {
      window.localStorage.setItem(CLAVE, valor ? '1' : '0')
    } catch {
      // Sin almacenamiento, el cambio dura solo esta sesión.
    }
  }

  return { reducirAnimaciones: readonly(reducirAnimaciones), establecerReducirAnimaciones }
}
