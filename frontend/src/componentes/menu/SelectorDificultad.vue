<!-- Selector de dificultad: tres opciones con sus pares. Se usa con v-model y un grupo de botones accesible. -->
<script setup lang="ts">
import type { DificultadApi } from '../../tipos/api'

const modelo = defineModel<string>({ required: true })
defineProps<{ dificultades: DificultadApi[] }>()
</script>

<template>
  <div role="radiogroup" aria-label="Dificultad" class="grid grid-cols-1 gap-3 sm:grid-cols-3">
    <button
      v-for="dificultad in dificultades"
      :key="dificultad.codigo"
      type="button"
      role="radio"
      :aria-checked="modelo === dificultad.codigo"
      class="cursor-pointer rounded-xl border px-4 py-3 text-left transition"
      :class="
        modelo === dificultad.codigo
          ? 'border-[#F4B400] bg-[#F4B400]/15 text-[#F5F5F7]'
          : 'border-white/10 bg-white/5 text-[#F5F5F7]/80 hover:bg-white/10'
      "
      @click="modelo = dificultad.codigo"
    >
      <span class="block font-bold">{{ dificultad.nombre }}</span>
      <span class="text-sm text-[#F5F5F7]/60"
        >{{ dificultad.pares }} pares · {{ dificultad.filas }}×{{ dificultad.columnas }}</span
      >
    </button>
  </div>
</template>
