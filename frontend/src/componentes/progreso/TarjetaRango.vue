<!-- Tarjeta del rango: título según las victorias, barra hasta el siguiente rango y cuántas faltan. -->
<script setup lang="ts">
import { computed } from 'vue'
import type { RangoApi } from '../../tipos/api'
import Tarjeta from '../ui/Tarjeta.vue'
import { alMoverPuntero } from '../../utilidades/holografico'

const props = defineProps<{
  rango: RangoApi
  victorias: number
  siguiente: RangoApi | null
  victoriasParaSiguiente: number | null
}>()

const porcentaje = computed(() => {
  if (!props.siguiente) return 100
  const desde = props.rango.minimo
  const hasta = props.siguiente.minimo
  return Math.min(100, Math.max(0, Math.round(((props.victorias - desde) / (hasta - desde)) * 100)))
})

const textoVictorias = computed(
  () => `${props.victorias} ${props.victorias === 1 ? 'victoria' : 'victorias'}`,
)
</script>

<template>
  <Tarjeta class="holografico" @pointermove="alMoverPuntero">
    <p class="text-sm font-semibold uppercase tracking-widest text-amarillo">Tu rango</p>
    <h2 class="mt-1 text-2xl font-extrabold">{{ rango.nombre }}</h2>
    <p class="text-texto/70">{{ textoVictorias }}</p>

    <div
      class="mt-4 h-3 overflow-hidden rounded-full bg-white/10"
      role="progressbar"
      aria-label="Avance al siguiente rango"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="porcentaje"
    >
      <div
        class="h-full rounded-full bg-amarillo transition-all"
        :style="{ width: `${porcentaje}%` }"
      ></div>
    </div>

    <p class="mt-2 text-sm text-texto/70">
      <template v-if="siguiente">
        Te faltan {{ victoriasParaSiguiente }} para ser {{ siguiente.nombre }}.
      </template>
      <template v-else>¡Llegaste al rango más alto: Amauta!</template>
    </p>
  </Tarjeta>
</template>
