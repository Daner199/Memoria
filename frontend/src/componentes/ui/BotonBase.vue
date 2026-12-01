<!-- Botón base de la app. Variantes: primario (amarillo #F4B400), secundario, fantasma y peligro.
     Muestra un giro de carga cuando la acción está en curso. -->
<script setup lang="ts">
import { computed } from 'vue'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro'

const props = withDefaults(
  defineProps<{
    variante?: Variante
    tipo?: 'button' | 'submit' | 'reset'
    cargando?: boolean
    deshabilitado?: boolean
    bloque?: boolean
  }>(),
  { variante: 'primario', tipo: 'button', cargando: false, deshabilitado: false, bloque: false },
)

const variantes: Record<Variante, string> = {
  primario: 'bg-[#F4B400] text-[#0F1226] shadow-md shadow-[#F4B400]/20',
  secundario: 'bg-[#6C3FC5] text-[#F5F5F7]',
  fantasma: 'border border-white/20 bg-white/5 text-[#F5F5F7] hover:bg-white/10',
  peligro: 'bg-[#E63946] text-[#F5F5F7]',
}

const clases = computed(() => [variantes[props.variante], props.bloque ? 'w-full' : ''])
</script>

<template>
  <button
    :type="tipo"
    :disabled="deshabilitado || cargando"
    :class="clases"
    class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold transition duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
  >
    <span
      v-if="cargando"
      class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    ></span>
    <slot />
  </button>
</template>
