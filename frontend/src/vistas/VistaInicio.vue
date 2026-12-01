<!-- Inicio: bienvenida, última partida y logros recientes. Carga los tres bloques en paralelo y muestra skeletons mientras tanto. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import TarjetaBienvenida from '../componentes/menu/TarjetaBienvenida.vue'
import TarjetaUltimaPartida from '../componentes/menu/TarjetaUltimaPartida.vue'
import FilaLogrosRecientes from '../componentes/menu/FilaLogrosRecientes.vue'
import Tarjeta from '../componentes/ui/Tarjeta.vue'
import { useSesionStore } from '../almacen/sesionStore'
import { usarNotificaciones } from '../composables/usarNotificaciones'
import { apiJuego } from '../servicios/api'
import type { LogroApi, PartidaHistorialApi } from '../tipos/api'

const sesion = useSesionStore()
const { mostrar } = usarNotificaciones()

const cargandoPartida = ref(true)
const ultimaPartida = ref<PartidaHistorialApi | null>(null)
const cargandoLogros = ref(true)
const logros = ref<LogroApi[]>([])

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

onMounted(() => {
  void Promise.all([cargarUltimaPartida(), cargarLogros()])
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <TarjetaBienvenida :nombre="sesion.usuario?.nombreUsuario ?? ''" />

    <div class="grid gap-6 md:grid-cols-2">
      <TarjetaUltimaPartida :partida="ultimaPartida" :cargando="cargandoPartida" />

      <Tarjeta>
        <h2 class="mb-4 text-lg font-bold">Logros recientes</h2>
        <FilaLogrosRecientes :logros="logros" :cargando="cargandoLogros" />
      </Tarjeta>
    </div>
  </div>
</template>
