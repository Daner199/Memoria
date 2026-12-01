// Estado de la partida en curso (marcador del HUD) y del último resultado guardado.
// Vue lo llena con los eventos del canal de Phaser y con la respuesta del servidor al terminar.
import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { RespuestaGuardarPartida } from '../tipos/api'

export interface DatosMarcador {
  intentos: number
  racha: number
  pares: number
}

export const useJuegoStore = defineStore('juego', () => {
  const intentos = ref(0)
  const pares = ref(0)
  const racha = ref(0)
  const totalPares = ref(0)
  const nombreTema = ref('')
  const codigoTema = ref('')
  const codigoDificultad = ref('')
  const resultado = ref<RespuestaGuardarPartida | null>(null)

  /** Pone el marcador en cero antes de empezar (o reiniciar) una partida. */
  function prepararPartida(datos: {
    codigoTema: string
    nombreTema: string
    codigoDificultad: string
    totalPares: number
  }): void {
    codigoTema.value = datos.codigoTema
    nombreTema.value = datos.nombreTema
    codigoDificultad.value = datos.codigoDificultad
    totalPares.value = datos.totalPares
    intentos.value = 0
    pares.value = 0
    racha.value = 0
    resultado.value = null
  }

  function actualizarMarcador(datos: DatosMarcador): void {
    intentos.value = datos.intentos
    racha.value = datos.racha
    pares.value = datos.pares
  }

  function guardarResultado(respuesta: RespuestaGuardarPartida): void {
    resultado.value = respuesta
  }

  return {
    intentos,
    pares,
    racha,
    totalPares,
    nombreTema,
    codigoTema,
    codigoDificultad,
    resultado,
    prepararPartida,
    actualizarMarcador,
    guardarResultado,
  }
})
