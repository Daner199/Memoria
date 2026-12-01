<!-- Indicador de carga. "spinner" para acciones cortas; "skeleton" (bloques que pulsan) mientras llegan datos. -->
<script setup lang="ts">
withDefaults(defineProps<{ variante?: 'spinner' | 'skeleton'; lineas?: number; alto?: string }>(), {
  variante: 'spinner',
  lineas: 3,
  alto: 'h-5',
})
</script>

<template>
  <div v-if="variante === 'spinner'" role="status" class="flex items-center justify-center p-6">
    <span
      class="size-8 animate-spin rounded-full border-4 border-[#F4B400] border-t-transparent"
    ></span>
    <span class="sr-only">Cargando…</span>
  </div>
  <div v-else role="status" aria-label="Cargando contenido" class="flex flex-col gap-3">
    <span class="sr-only">Cargando…</span>
    <div
      v-for="indice in lineas"
      :key="indice"
      class="animate-pulse rounded-lg bg-white/10"
      :class="[alto, indice === lineas ? 'w-2/3' : 'w-full']"
    ></div>
  </div>
</template>
