<!-- Tarjeta de un tema con su portada. Si la portada (la primera imagen) aún no existe, muestra un degradado con el color del tema. -->
<script setup lang="ts">
import { ref } from 'vue'
import type { TemaApi } from '../../tipos/api'

const props = defineProps<{ tema: TemaApi }>()
const emit = defineEmits<{ elegir: [codigo: string] }>()

const portada = props.tema.imagenes[0]
const rutaPortada = portada ? `/assets/temas/${props.tema.codigo}/${portada.nombreArchivo}` : null
const portadaRota = ref(false)
</script>

<template>
  <button
    type="button"
    class="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1A1F3D] text-left shadow-lg transition duration-200 hover:-translate-y-1 hover:border-[#F4B400]/60 focus-visible:outline-2 focus-visible:outline-[#F4B400]"
    @click="emit('elegir', tema.codigo)"
  >
    <div
      class="relative aspect-[4/3] w-full overflow-hidden"
      :style="{ background: `linear-gradient(135deg, ${tema.colorAcento}, #1A1F3D)` }"
    >
      <img
        v-if="rutaPortada && !portadaRota"
        :src="rutaPortada"
        :alt="portada?.nombreMostrar ?? tema.nombre"
        class="size-full object-cover transition duration-300 group-hover:scale-105"
        @error="portadaRota = true"
      />
      <span
        v-else
        class="flex size-full items-center justify-center text-5xl font-extrabold text-[#F5F5F7]/80"
      >
        {{ tema.nombre.charAt(0) }}
      </span>
    </div>
    <div class="flex flex-1 flex-col gap-1 p-4">
      <h3 class="text-lg font-bold">{{ tema.nombre }}</h3>
      <p class="text-sm text-[#F5F5F7]/70">{{ tema.descripcion }}</p>
      <p class="mt-auto pt-2 text-xs text-[#F5F5F7]/50">{{ tema.imagenes.length }} imágenes</p>
    </div>
  </button>
</template>
