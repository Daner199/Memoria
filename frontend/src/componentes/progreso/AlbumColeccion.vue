<!-- Álbum de colección: las imágenes que el jugador ya encontró se ven a color; el resto, en silueta. -->
<script setup lang="ts">
import { computed } from 'vue'
import type { ImagenAlbumApi } from '../../tipos/api'
import Tarjeta from '../ui/Tarjeta.vue'

const props = defineProps<{
  imagenes: ImagenAlbumApi[]
  total: number
  descubiertas: number
}>()

/** Agrupa las imágenes por tema, respetando el orden que llega de la API. */
const grupos = computed(() => {
  const mapa = new Map<string, { nombre: string; imagenes: ImagenAlbumApi[] }>()
  for (const imagen of props.imagenes) {
    let grupo = mapa.get(imagen.codigoTema)
    if (!grupo) {
      grupo = { nombre: imagen.nombreTema, imagenes: [] }
      mapa.set(imagen.codigoTema, grupo)
    }
    grupo.imagenes.push(imagen)
  }
  return [...mapa.entries()].map(([codigo, grupo]) => ({ codigo, ...grupo }))
})

function rutaImagen(imagen: ImagenAlbumApi): string {
  return `/assets/temas/${imagen.codigoTema}/${imagen.nombreArchivo}`
}
</script>

<template>
  <Tarjeta>
    <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-lg font-bold">Álbum de colección</h2>
      <p class="text-sm text-texto/70 tabular-nums">
        {{ descubiertas }} de {{ total }} descubiertas
      </p>
    </div>

    <div v-for="grupo in grupos" :key="grupo.codigo" class="mb-6 last:mb-0">
      <h3 class="mb-2 text-sm font-semibold text-texto/80">{{ grupo.nombre }}</h3>
      <ul class="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        <li
          v-for="imagen in grupo.imagenes"
          :key="imagen.id"
          class="flex flex-col items-center gap-1 rounded-xl bg-white/5 p-2 text-center"
        >
          <img
            :src="rutaImagen(imagen)"
            :alt="imagen.descubierta ? imagen.nombreMostrar : 'Imagen por descubrir'"
            loading="lazy"
            class="aspect-square w-full rounded-lg object-cover"
            :class="imagen.descubierta ? '' : 'opacity-40 brightness-0'"
          />
          <span class="text-xs text-texto/80">{{
            imagen.descubierta ? imagen.nombreMostrar : '???'
          }}</span>
        </li>
      </ul>
    </div>
  </Tarjeta>
</template>
