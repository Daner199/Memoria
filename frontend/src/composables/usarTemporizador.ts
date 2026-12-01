// Cronómetro para el HUD: cuenta segundos, se puede pausar, reanudar y reiniciar. Se limpia solo al salir de la vista.
import { computed, getCurrentScope, onScopeDispose, ref } from 'vue'
import { formatearTiempo } from '../utilidades/formato'

export function usarTemporizador() {
  const segundos = ref(0)
  const formato = computed(() => formatearTiempo(segundos.value))
  let intervalo: number | null = null

  function iniciar(): void {
    if (intervalo !== null) return
    intervalo = window.setInterval(() => {
      segundos.value += 1
    }, 1000)
  }

  function pausar(): void {
    if (intervalo === null) return
    window.clearInterval(intervalo)
    intervalo = null
  }

  function reiniciar(): void {
    pausar()
    segundos.value = 0
  }

  if (getCurrentScope()) {
    onScopeDispose(pausar)
  }

  return { segundos, formato, iniciar, pausar, reanudar: iniciar, reiniciar }
}
