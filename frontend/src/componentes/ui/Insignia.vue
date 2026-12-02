<!-- Píldora pequeña para etiquetas y logros. Variantes: neutro, exito (verde), acento (amarillo) y bloqueado (gris). -->
<script setup lang="ts">
withDefaults(defineProps<{ variante?: 'neutro' | 'exito' | 'acento' | 'bloqueado' }>(), {
  variante: 'neutro',
})

const estilos = {
  neutro: 'bg-white/10 text-texto',
  exito: 'bg-verde/20 text-verde border-verde/40',
  acento: 'bg-amarillo/20 text-amarillo border-amarillo/40',
  bloqueado: 'bg-white/5 text-texto/50 border-white/10',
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
