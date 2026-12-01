<!-- Avatar circular con las iniciales del nombre, sobre fondo fucsia (#D6247F). -->
<script setup lang="ts">
import { computed } from 'vue'
import { iniciales } from '../../utilidades/formato'

const props = withDefaults(defineProps<{ nombre: string; tamano?: 'sm' | 'md' | 'lg' }>(), {
  tamano: 'md',
})

const texto = computed(() => iniciales(props.nombre))
const medidas = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-16 text-xl' } as const
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D6247F] font-bold text-[#F5F5F7] shadow-md shadow-[#D6247F]/30"
    :class="medidas[tamano]"
    role="img"
    :aria-label="`Avatar de ${nombre}`"
  >
    {{ texto }}
  </span>
</template>
