<!-- Píldora pequeña para etiquetas y logros. Variantes: neutro, exito (verde), acento (amarillo) y bloqueado (gris). -->
<script setup lang="ts">
withDefaults(defineProps<{ variante?: 'neutro' | 'exito' | 'acento' | 'bloqueado' }>(), {
  variante: 'neutro',
})

const estilos = {
  neutro: 'bg-white/10 text-[#F5F5F7]',
  exito: 'bg-[#2A9D8F]/20 text-[#2A9D8F] border-[#2A9D8F]/40',
  acento: 'bg-[#F4B400]/20 text-[#F4B400] border-[#F4B400]/40',
  bloqueado: 'bg-white/5 text-[#F5F5F7]/50 border-white/10',
} as const
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border border-transparent px-3 py-1 text-sm font-medium"
    :class="estilos[variante]"
  >
    <slot />
  </span>
</template>
