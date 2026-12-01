<!-- Menú de juego: elige la dificultad y el tema (agrupados por categoría). Al elegir un tema, empieza la partida. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { IconAlertTriangle, IconPhotoOff } from '@tabler/icons-vue'
import { useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import Cargando from '../componentes/ui/Cargando.vue'
import EstadoVacio from '../componentes/ui/EstadoVacio.vue'
import SelectorDificultad from '../componentes/menu/SelectorDificultad.vue'
import TarjetaTema from '../componentes/menu/TarjetaTema.vue'
import { apiJuego, ErrorApi } from '../servicios/api'
import type { CategoriaApi, DificultadApi } from '../tipos/api'

const router = useRouter()

const cargando = ref(true)
const errorCarga = ref('')
const categorias = ref<CategoriaApi[]>([])
const dificultades = ref<DificultadApi[]>([])
const dificultadElegida = ref('facil')

async function cargar(): Promise<void> {
  cargando.value = true
  errorCarga.value = ''
  try {
    const [temas, niveles] = await Promise.all([apiJuego.temas(), apiJuego.dificultades()])
    categorias.value = temas.categorias
    dificultades.value = niveles.dificultades
  } catch (error) {
    errorCarga.value =
      error instanceof ErrorApi ? error.message : 'No se pudieron cargar los temas.'
  } finally {
    cargando.value = false
  }
}

function elegirTema(codigoTema: string): void {
  void router.push({
    name: 'juego',
    params: { tema: codigoTema, dificultad: dificultadElegida.value },
  })
}

onMounted(() => {
  void cargar()
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <header class="flex flex-col gap-4">
      <div>
        <h1 class="text-3xl font-extrabold">Elige tu tema</h1>
        <p class="mt-1 text-[#F5F5F7]/70">
          Primero la dificultad, después el tema que quieras jugar.
        </p>
      </div>
      <SelectorDificultad
        v-if="dificultades.length"
        v-model="dificultadElegida"
        :dificultades="dificultades"
      />
    </header>

    <Cargando v-if="cargando" variante="skeleton" :lineas="4" alto="h-40" />

    <EstadoVacio v-else-if="errorCarga" titulo="No pudimos cargar los temas" :texto="errorCarga">
      <template #icono>
        <IconAlertTriangle :size="32" />
      </template>
      <BotonBase variante="fantasma" @click="cargar">Intentar de nuevo</BotonBase>
    </EstadoVacio>

    <EstadoVacio
      v-else-if="categorias.length === 0"
      titulo="Todavía no hay temas"
      texto="Cuando se agreguen temas con sus imágenes, aparecerán aquí."
    >
      <template #icono>
        <IconPhotoOff :size="32" />
      </template>
    </EstadoVacio>

    <section v-for="categoria in categorias" v-else :key="categoria.id" class="flex flex-col gap-4">
      <h2 class="text-xl font-bold text-[#F4B400]">{{ categoria.nombre }}</h2>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <TarjetaTema
          v-for="tema in categoria.temas"
          :key="tema.id"
          :tema="tema"
          @elegir="elegirTema"
        />
      </div>
    </section>
  </div>
</template>
