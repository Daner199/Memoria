<!-- Logo "Memoria Viva": tres cartas apiladas con colores del aguayo y el nombre. Se usa en la barra y en el login. -->
<script setup lang="ts">
withDefaults(defineProps<{ conTexto?: boolean }>(), { conTexto: true })
</script>

<template>
  <div class="inline-flex items-center gap-2.5" aria-label="Memoria Viva">
    <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true">
      <rect
        x="4"
        y="10"
        width="22"
        height="28"
        rx="5"
        fill="#E63946"
        transform="rotate(-12 15 24)"
      />
      <rect x="14" y="8" width="22" height="28" rx="5" fill="#2A9D8F" transform="rotate(4 25 22)" />
      <rect
        x="22"
        y="14"
        width="22"
        height="28"
        rx="5"
        fill="#F4B400"
        transform="rotate(14 33 28)"
      />
      <polygon points="33,22 37,28 33,34 29,28" fill="#0F1226" />
    </svg>
    <span v-if="conTexto" class="text-lg font-bold tracking-tight text-[#F5F5F7]"
      >Memoria Viva</span
    >
  </div>
</template>
