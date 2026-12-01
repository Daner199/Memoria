<!-- Ranking: el mejor puntaje de cada jugador por tema y dificultad. Resalta la fila del jugador conectado. -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { IconStar, IconStarFilled, IconTrophy } from '@tabler/icons-vue'
import { useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import Cargando from '../componentes/ui/Cargando.vue'
import EstadoVacio from '../componentes/ui/EstadoVacio.vue'
import FiltrosRanking, { type OpcionFiltro } from '../componentes/menu/FiltrosRanking.vue'
import { useSesionStore } from '../almacen/sesionStore'
import { apiJuego, ErrorApi } from '../servicios/api'
import type { DificultadApi, FilaRankingApi } from '../tipos/api'
import { formatearFecha, formatearTiempo } from '../utilidades/formato'

const sesion = useSesionStore()
const router = useRouter()

const temas = ref<OpcionFiltro[]>([])
const dificultades = ref<DificultadApi[]>([])
const tema = ref('')
const dificultad = ref('facil')

const cargando = ref(true)
const errorCarga = ref('')
const filas = ref<FilaRankingApi[]>([])

const opcionesDificultad = computed<OpcionFiltro[]>(() =>
  dificultades.value.map((nivel) => ({ codigo: nivel.codigo, nombre: nivel.nombre })),
)

async function cargarOpciones(): Promise<void> {
  const [respuestaTemas, respuestaNiveles] = await Promise.all([
    apiJuego.temas(),
    apiJuego.dificultades(),
  ])
  temas.value = respuestaTemas.categorias.flatMap((categoria) =>
    categoria.temas.map((item) => ({ codigo: item.codigo, nombre: item.nombre })),
  )
  dificultades.value = respuestaNiveles.dificultades
  tema.value = temas.value[0]?.codigo ?? ''
}

async function cargarRanking(): Promise<void> {
  if (!tema.value) return
  cargando.value = true
  errorCarga.value = ''
  try {
    const respuesta = await apiJuego.ranking(tema.value, dificultad.value)
    filas.value = respuesta.ranking
  } catch (error) {
    filas.value = []
    errorCarga.value = error instanceof ErrorApi ? error.message : 'No se pudo cargar el ranking.'
  } finally {
    cargando.value = false
  }
}

function esMio(fila: FilaRankingApi): boolean {
  return sesion.usuario?.nombreUsuario.toLowerCase() === fila.nombreUsuario.toLowerCase()
}

function jugarEsteTema(): void {
  void router.push({ name: 'juego', params: { tema: tema.value, dificultad: dificultad.value } })
}

watch([tema, dificultad], () => {
  void cargarRanking()
})

onMounted(async () => {
  try {
    await cargarOpciones()
    await cargarRanking()
  } catch (error) {
    cargando.value = false
    errorCarga.value = error instanceof ErrorApi ? error.message : 'No se pudo cargar el ranking.'
  }
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="flex flex-col gap-4">
      <div>
        <h1 class="text-3xl font-extrabold">Ranking</h1>
        <p class="mt-1 text-[#F5F5F7]/70">Los mejores puntajes por tema y dificultad.</p>
      </div>
      <FiltrosRanking
        v-if="temas.length"
        v-model:tema="tema"
        v-model:dificultad="dificultad"
        :temas="temas"
        :dificultades="opcionesDificultad"
      />
    </header>

    <Cargando v-if="cargando" variante="skeleton" :lineas="5" alto="h-10" />

    <EstadoVacio v-else-if="errorCarga" titulo="No pudimos cargar el ranking" :texto="errorCarga" />

    <EstadoVacio
      v-else-if="filas.length === 0"
      titulo="Aún no hay partidas en este tema"
      texto="Juega esta dificultad y sé el primero en aparecer aquí."
    >
      <template #icono>
        <IconTrophy :size="32" />
      </template>
      <BotonBase @click="jugarEsteTema">Jugar este tema</BotonBase>
    </EstadoVacio>

    <div v-else class="overflow-x-auto rounded-2xl border border-white/10">
      <table class="w-full text-left text-sm">
        <thead class="bg-white/5 text-[#F5F5F7]/60">
          <tr>
            <th scope="col" class="px-4 py-3 font-medium">#</th>
            <th scope="col" class="px-4 py-3 font-medium">Jugador</th>
            <th scope="col" class="px-4 py-3 font-medium">Estrellas</th>
            <th scope="col" class="px-4 py-3 text-right font-medium">Puntaje</th>
            <th scope="col" class="px-4 py-3 text-right font-medium">Tiempo</th>
            <th scope="col" class="px-4 py-3 text-right font-medium">Fecha</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(fila, indice) in filas"
            :key="`${fila.nombreUsuario}-${fila.fecha}`"
            class="border-t border-white/5"
            :class="esMio(fila) ? 'bg-[#F4B400]/10' : ''"
          >
            <td class="px-4 py-3 font-bold tabular-nums">{{ indice + 1 }}</td>
            <td class="px-4 py-3 font-medium">
              {{ fila.nombreUsuario }}
              <span v-if="esMio(fila)" class="ml-2 text-xs font-semibold text-[#F4B400]">(tú)</span>
            </td>
            <td class="px-4 py-3">
              <span class="flex gap-0.5" :aria-label="`${fila.estrellas} de 3 estrellas`">
                <template v-for="estrella in 3" :key="estrella">
                  <IconStarFilled
                    v-if="estrella <= fila.estrellas"
                    :size="16"
                    class="text-[#F4B400]"
                  />
                  <IconStar v-else :size="16" class="text-[#F5F5F7]/25" />
                </template>
              </span>
            </td>
            <td class="px-4 py-3 text-right font-bold tabular-nums">{{ fila.puntaje }}</td>
            <td class="px-4 py-3 text-right tabular-nums text-[#F5F5F7]/70">
              {{ formatearTiempo(fila.tiempoSegundos) }}
            </td>
            <td class="px-4 py-3 text-right text-[#F5F5F7]/70">{{ formatearFecha(fila.fecha) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
