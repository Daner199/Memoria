<!-- Mensaje para cuando no hay datos todavía (ranking vacío, sin partidas, etc.). Siempre explica qué hacer. -->
<script setup lang="ts">
defineProps<{ titulo: string; texto?: string }>()
</script>

<template>
  <div
    class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 p-8 text-center"
  >
    <div class="text-[#F5F5F7]/50"><slot name="icono" /></div>
    <p class="text-lg font-semibold">{{ titulo }}</p>
    <p v-if="texto" class="max-w-sm text-sm text-[#F5F5F7]/70">{{ texto }}</p>
    <slot />
  </div>
</template>
