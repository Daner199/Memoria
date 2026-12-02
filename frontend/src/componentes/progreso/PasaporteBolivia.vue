<!-- Pasaporte de Bolivia: tres sellos (uno por tema boliviano ganado) y el mapa con los departamentos
     iluminados por los lugares descubiertos. El mapa es un SVG estático de assets/mapa. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { IconCheck } from '@tabler/icons-vue'
import type { DepartamentoApi, SelloApi } from '../../tipos/api'
import Tarjeta from '../ui/Tarjeta.vue'

const props = defineProps<{
  sellos: SelloApi[]
  completo: boolean
  departamentos: DepartamentoApi[]
}>()

const svgBase = ref('')
const cargandoMapa = ref(true)

onMounted(async () => {
  try {
    const respuesta = await fetch('/assets/mapa/bolivia-departamentos.svg')
    svgBase.value = respuesta.ok ? await respuesta.text() : ''
  } catch {
    svgBase.value = ''
  } finally {
    cargandoMapa.value = false
  }
})

/** Agrega la clase "iluminado" a los departamentos que tienen algún lugar descubierto. */
const svgMapa = computed(() => {
  let svg = svgBase.value
  for (const depto of props.departamentos) {
    if (!depto.iluminado) continue
    svg = svg.replace(
      `id="${depto.codigo}" class="departamento"`,
      `id="${depto.codigo}" class="departamento iluminado"`,
    )
  }
  return svg
})

const iluminados = computed(() => props.departamentos.filter((depto) => depto.iluminado).length)
</script>

<template>
  <Tarjeta class="pasaporte">
    <header class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-lg font-bold">Pasaporte de Bolivia</h2>
      <p v-if="completo" class="text-sm font-semibold text-verde">¡Completo! Orgullo boliviano</p>
      <p v-else class="text-sm text-texto/70 tabular-nums">
        {{ iluminados }} de 9 departamentos iluminados
      </p>
    </header>

    <ul class="grid grid-cols-3 gap-3" aria-label="Sellos del pasaporte">
      <li
        v-for="sello in sellos"
        :key="sello.codigoTema"
        class="flex flex-col items-center gap-2 rounded-xl bg-white/5 p-3 text-center"
      >
        <span
          class="flex size-14 items-center justify-center rounded-full border-2 border-dashed"
          :class="
            sello.ganado
              ? 'border-solid border-amarillo bg-amarillo/20 text-amarillo'
              : 'border-white/25 text-white/30'
          "
        >
          <IconCheck v-if="sello.ganado" :size="26" aria-hidden="true" />
        </span>
        <span class="text-xs" :class="sello.ganado ? 'text-texto' : 'text-texto/50'">
          {{ sello.nombre }}
          <span class="sr-only">{{ sello.ganado ? ' (sellado)' : ' (sin sellar)' }}</span>
        </span>
      </li>
    </ul>

    <div class="mt-6">
      <div v-if="cargandoMapa" class="h-64 animate-pulse rounded-xl bg-white/5"></div>
      <!-- El SVG es un archivo estático nuestro (assets/mapa), no texto del usuario. -->
      <!-- eslint-disable vue/no-v-html -->
      <div
        v-else-if="svgMapa"
        class="mapa mx-auto w-full max-w-sm"
        role="img"
        aria-label="Mapa de Bolivia con los departamentos que ya iluminaste"
        v-html="svgMapa"
      ></div>
      <!-- eslint-enable vue/no-v-html -->
      <p v-else class="text-sm text-texto/70">
        No pudimos cargar el mapa. Intenta recargar la página.
      </p>
    </div>

    <ul class="mt-4 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
      <li v-for="depto in departamentos" :key="depto.codigo" class="flex justify-between gap-2">
        <span :class="depto.iluminado ? 'font-semibold text-amarillo' : 'text-texto/60'">{{
          depto.nombre
        }}</span>
        <span class="text-texto/60 tabular-nums"
          >{{ depto.lugaresDescubiertos }}/{{ depto.lugaresTotal }} lugares</span
        >
      </li>
    </ul>
  </Tarjeta>
</template>

<style scoped>
.mapa :deep(svg) {
  width: 100%;
  height: auto;
}
.mapa :deep(.departamento) {
  fill: rgb(255 255 255 / 0.1);
  stroke: rgb(255 255 255 / 0.35);
  stroke-width: 6;
}
.mapa :deep(.iluminado) {
  fill: #f4b400;
  stroke: #fff3c4;
  filter: drop-shadow(0 0 10px rgb(244 180 0 / 0.55));
}
</style>
