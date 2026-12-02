<!-- Perfil: resumen del jugador, rango, álbum de colección, logros e historial de partidas. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ResumenPerfil from '../componentes/perfil/ResumenPerfil.vue'
import TablaHistorial from '../componentes/perfil/TablaHistorial.vue'
import GridLogros from '../componentes/perfil/GridLogros.vue'
import AjustesVisuales from '../componentes/perfil/AjustesVisuales.vue'
import TarjetaRango from '../componentes/progreso/TarjetaRango.vue'
import AlbumColeccion from '../componentes/progreso/AlbumColeccion.vue'
import PasaporteBolivia from '../componentes/progreso/PasaporteBolivia.vue'
import Tarjeta from '../componentes/ui/Tarjeta.vue'
import { useSesionStore } from '../almacen/sesionStore'
import { usarNotificaciones } from '../composables/usarNotificaciones'
import { apiJuego } from '../servicios/api'
import type { LogroApi, PartidaHistorialApi, ProgresoApi } from '../tipos/api'

const sesion = useSesionStore()
const { mostrar } = usarNotificaciones()

const cargando = ref(true)
const partidas = ref<PartidaHistorialApi[]>([])
const logros = ref<LogroApi[]>([])
const progreso = ref<ProgresoApi | null>(null)

const victorias = computed(() => partidas.value.filter((partida) => partida.completada).length)
const mejorPuntaje = computed(() =>
  partidas.value.reduce((mejor, partida) => Math.max(mejor, partida.puntaje), 0),
)
const logrosObtenidos = computed(() => logros.value.filter((logro) => logro.obtenido).length)

onMounted(async () => {
  try {
    const [historial, listaLogros, datosProgreso] = await Promise.all([
      apiJuego.historial(),
      apiJuego.logros(),
      apiJuego.progreso(),
    ])
    partidas.value = historial.partidas
    logros.value = listaLogros.logros
    progreso.value = datosProgreso.progreso
  } catch {
    mostrar({
      tipo: 'error',
      titulo: 'No pudimos cargar tu perfil',
      texto: 'Intenta recargar la página.',
    })
  } finally {
    cargando.value = false
  }
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <ResumenPerfil
      :nombre="sesion.usuario?.nombreUsuario ?? ''"
      :partidas="partidas.length"
      :victorias="victorias"
      :mejor-puntaje="mejorPuntaje"
      :logros-obtenidos="logrosObtenidos"
      :logros-total="logros.length"
    />

    <div v-if="progreso" class="grid gap-6 md:grid-cols-2">
      <TarjetaRango
        :rango="progreso.rango"
        :victorias="progreso.victorias"
        :siguiente="progreso.siguienteRango"
        :victorias-para-siguiente="progreso.victoriasParaSiguiente"
      />
    </div>

    <PasaporteBolivia
      v-if="progreso"
      :sellos="progreso.pasaporte.sellos"
      :completo="progreso.pasaporte.completo"
      :departamentos="progreso.pasaporte.departamentos"
    />

    <AlbumColeccion
      v-if="progreso"
      :imagenes="progreso.album.imagenes"
      :total="progreso.album.total"
      :descubiertas="progreso.album.descubiertas"
    />
    <Tarjeta v-else-if="cargando" class="h-40 animate-pulse" aria-hidden="true"></Tarjeta>

    <Tarjeta>
      <h2 class="mb-4 text-lg font-bold">Logros</h2>
      <GridLogros :logros="logros" :cargando="cargando" />
    </Tarjeta>

    <section class="flex flex-col gap-3">
      <h2 class="text-lg font-bold">Historial de partidas</h2>
      <TablaHistorial :partidas="partidas" :cargando="cargando" />
    </section>

    <AjustesVisuales />
  </div>
</template>
