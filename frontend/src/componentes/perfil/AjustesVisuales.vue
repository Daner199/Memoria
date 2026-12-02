<!-- Ajustes de accesibilidad: reducir animaciones. Se recuerda en este navegador. -->
<script setup lang="ts">
import { usarAjustesVisuales } from '../../composables/usarAjustesVisuales'
import Tarjeta from '../ui/Tarjeta.vue'

const { reducirAnimaciones, establecerReducirAnimaciones } = usarAjustesVisuales()
</script>

<template>
  <Tarjeta>
    <h2 class="mb-3 text-lg font-bold">Ajustes</h2>
    <label class="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span class="block font-semibold">Reducir animaciones</span>
        <span class="text-sm text-texto/60"
          >Menos movimiento en las pantallas y en el tablero.</span
        >
      </span>
      <input
        type="checkbox"
        class="mt-1 size-5 cursor-pointer accent-amarillo"
        :checked="reducirAnimaciones"
        @change="establecerReducirAnimaciones(($event.target as HTMLInputElement).checked)"
      />
    </label>
  </Tarjeta>
</template>
