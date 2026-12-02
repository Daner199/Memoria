<!-- Inicio: bienvenida, rango, reto del día, última partida y logros recientes. Carga los bloques en paralelo y muestra skeletons mientras tanto. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import TarjetaBienvenida from '../componentes/menu/TarjetaBienvenida.vue'
import TarjetaUltimaPartida from '../componentes/menu/TarjetaUltimaPartida.vue'
import FilaLogrosRecientes from '../componentes/menu/FilaLogrosRecientes.vue'
import TarjetaRango from '../componentes/progreso/TarjetaRango.vue'
import TarjetaRetoDiario from '../componentes/progreso/TarjetaRetoDiario.vue'
import Tarjeta from '../componentes/ui/Tarjeta.vue'
import { useSesionStore } from '../almacen/sesionStore'
import { usarNotificaciones } from '../composables/usarNotificaciones'
import { apiJuego } from '../servicios/api'
import type {
  CategoriaApi,
  DificultadApi,
  LogroApi,
  PartidaHistorialApi,
  ProgresoApi,
  RetoApi,
} from '../tipos/api'

const sesion = useSesionStore()
const router = useRouter()
const { mostrar } = usarNotificaciones()

const cargandoPartida = ref(true)
const ultimaPartida = ref<PartidaHistorialApi | null>(null)
const cargandoLogros = ref(true)
const logros = ref<LogroApi[]>([])
const cargandoProgreso = ref(true)
const progreso = ref<ProgresoApi | null>(null)
const reto = ref<RetoApi | null>(null)
const nombresTemas = ref<Record<string, string>>({})
const nombresDificultades = ref<Record<string, string>>({})

const nombreTemaReto = computed(() =>
  reto.value ? (nombresTemas.value[reto.value.codigoTema] ?? reto.value.codigoTema) : '',
)
const nombreDificultadReto = computed(() =>
  reto.value ? (nombresDificultades.value[reto.value.codigoDificultad] ?? '') : '',
)

async function cargarUltimaPartida(): Promise<void> {
  try {
    const respuesta = await apiJuego.historial()
    ultimaPartida.value = respuesta.partidas[0] ?? null
  } catch {
    mostrar({ tipo: 'error', titulo: 'No pudimos cargar tu última partida' })
  } finally {
    cargandoPartida.value = false
  }
}

async function cargarLogros(): Promise<void> {
  try {
    const respuesta = await apiJuego.logros()
    logros.value = respuesta.logros
  } catch {
    mostrar({ tipo: 'error', titulo: 'No pudimos cargar tus logros' })
  } finally {
    cargandoLogros.value = false
  }
}

/** Rango, reto del día y nombres (de temas y dificultades) para las tarjetas de progreso. */
async function cargarProgreso(): Promise<void> {
  try {
    const [respuestaProgreso, respuestaReto, respuestaTemas, respuestaNiveles] = await Promise.all([
      apiJuego.progreso(),
      apiJuego.retoHoy(),
      apiJuego.temas(),
      apiJuego.dificultades(),
    ])
    progreso.value = respuestaProgreso.progreso
    reto.value = respuestaReto.reto
    nombresTemas.value = Object.fromEntries(
      respuestaTemas.categorias.flatMap((categoria: CategoriaApi) =>
        categoria.temas.map((tema) => [tema.codigo, tema.nombre]),
      ),
    )
    nombresDificultades.value = Object.fromEntries(
      respuestaNiveles.dificultades.map((nivel: DificultadApi) => [nivel.codigo, nivel.nombre]),
    )
  } catch {
    mostrar({ tipo: 'error', titulo: 'No pudimos cargar tu rango y el reto de hoy' })
  } finally {
    cargandoProgreso.value = false
  }
}

function jugarReto(): void {
  if (!reto.value) return
  void router.push({
    name: 'juego',
    params: { tema: reto.value.codigoTema, dificultad: reto.value.codigoDificultad },
    query: { reto: '1' },
  })
}

onMounted(() => {
  void Promise.all([cargarUltimaPartida(), cargarLogros(), cargarProgreso()])
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <TarjetaBienvenida :nombre="sesion.usuario?.nombreUsuario ?? ''" />

    <div class="grid gap-6 md:grid-cols-2">
      <TarjetaRango
        v-if="progreso"
        :rango="progreso.rango"
        :victorias="progreso.victorias"
        :siguiente="progreso.siguienteRango"
        :victorias-para-siguiente="progreso.victoriasParaSiguiente"
      />
      <Tarjeta v-else-if="cargandoProgreso" class="h-40 animate-pulse" aria-hidden="true"></Tarjeta>

      <TarjetaRetoDiario
        v-if="reto && progreso"
        :nombre-tema="nombreTemaReto"
        :nombre-dificultad="nombreDificultadReto"
        :jugado="progreso.retoHoyJugado"
        :cargando="false"
        @jugar="jugarReto"
      />
      <Tarjeta v-else-if="cargandoProgreso" class="h-40 animate-pulse" aria-hidden="true"></Tarjeta>
    </div>

    <div class="grid gap-6 md:grid-cols-2">
      <TarjetaUltimaPartida :partida="ultimaPartida" :cargando="cargandoPartida" />

      <Tarjeta>
        <h2 class="mb-4 text-lg font-bold">Logros recientes</h2>
        <FilaLogrosRecientes :logros="logros" :cargando="cargandoLogros" />
      </Tarjeta>
    </div>
  </div>
</template>
