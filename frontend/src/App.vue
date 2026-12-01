<!-- Componente raíz. TEMPORAL (Módulo 6): muestra una partida de prueba con imágenes de relleno
     y el registro de eventos que llegan a Vue. El Módulo 7 la reemplaza por las vistas reales. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { ImagenTema } from '@memoria-viva/juego'
import { montarJuego, type ControladorJuego } from './juego/montarJuego'

const contenedor = ref<HTMLElement | null>(null)
const registro = ref<string[]>([])
const iniciada = ref(false)
let controlador: ControladorJuego | null = null

const imagenesDePrueba: ImagenTema[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  nombreArchivo: `relleno${i + 1}.webp`,
  nombreMostrar: `Imagen ${i + 1}`,
  datoCurioso: i % 2 === 0 ? `Dato curioso de la imagen ${i + 1}.` : null,
}))

function iniciarPrueba(): void {
  if (!contenedor.value) return
  controlador?.destruir()
  registro.value = []

  controlador = montarJuego({
    contenedor: contenedor.value,
    codigoTema: 'demo',
    nombreTema: 'Demo',
    colorAcento: '#E63946',
    dificultad: { codigo: 'facil', filas: 3, columnas: 4 },
    imagenes: imagenesDePrueba,
  })
  controlador.canal.on('card-flipped', (datos) => {
    registro.value.push(
      `card-flipped carta=${datos.idCarta} intentos=${datos.intentos} racha=${datos.racha}`,
    )
  })
  controlador.canal.on('pair-found', (datos) => {
    registro.value.push(`pair-found par=${datos.idPar} pares=${datos.pares}`)
  })
  controlador.canal.on('game-won', (datos) => {
    registro.value.push(
      `game-won intentos=${datos.intentos} estrellas=${datos.estrellas} tiempo=${datos.tiempoSegundos}s`,
    )
  })
  // Para pruebas automáticas desde la consola del navegador (solo en esta demo).
  Object.assign(window, { juegoDemo: controlador })
  iniciada.value = true
}

onMounted(() => {
  iniciarPrueba()
})

onBeforeUnmount(() => {
  controlador?.destruir()
})
</script>

<template>
  <div class="min-h-screen bg-[#0F1226] p-4 text-[#F5F5F7]">
    <div class="mx-auto flex max-w-4xl flex-col gap-3">
      <h1 class="text-2xl font-bold">Memoria Viva · prueba del tablero (Módulo 6)</h1>
      <div class="flex gap-2">
        <button
          class="rounded-lg bg-[#F4B400] px-4 py-2 font-semibold text-[#0F1226]"
          type="button"
          @click="iniciarPrueba"
        >
          Nueva partida de prueba
        </button>
        <span v-if="iniciada" class="self-center text-sm text-[#2A9D8F]">Partida lista</span>
      </div>
      <div
        ref="contenedor"
        class="w-full overflow-hidden rounded-xl bg-[#0F1226]"
        style="aspect-ratio: 900 / 640"
      ></div>
      <ol class="max-h-48 overflow-auto rounded-lg bg-[#1A1F3D] p-3 font-mono text-xs">
        <li v-for="(linea, indice) in registro" :key="indice">{{ linea }}</li>
      </ol>
    </div>
  </div>
</template>
