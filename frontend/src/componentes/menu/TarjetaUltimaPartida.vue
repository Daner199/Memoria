<!-- Tarjeta "Última partida": tema, dificultad, estrellas, puntaje y fecha. Si no hay partidas, muestra un estado vacío. -->
<script setup lang="ts">
import { IconStar, IconStarFilled } from '@tabler/icons-vue'
import Cargando from '../ui/Cargando.vue'
import EstadoVacio from '../ui/EstadoVacio.vue'
import Insignia from '../ui/Insignia.vue'
import Tarjeta from '../ui/Tarjeta.vue'
import type { PartidaHistorialApi } from '../../tipos/api'
import { formatearFecha } from '../../utilidades/formato'

defineProps<{ partida: PartidaHistorialApi | null; cargando: boolean }>()
</script>

<template>
  <Tarjeta>
    <h2 class="mb-4 text-lg font-bold">Última partida</h2>

    <Cargando v-if="cargando" variante="skeleton" :lineas="3" alto="h-4" />

    <EstadoVacio
      v-else-if="!partida"
      titulo="Aún no has jugado"
      texto="Tu última partida aparecerá aquí."
    >
      <template #icono>
        <IconStar :size="32" />
      </template>
    </EstadoVacio>

    <div v-else class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <p class="text-xl font-bold">{{ partida.tema }}</p>
        <Insignia variante="neutro">{{ partida.dificultad }}</Insignia>
        <Insignia :variante="partida.completada ? 'exito' : 'bloqueado'">
          {{ partida.completada ? 'Ganada' : 'Sin terminar' }}
        </Insignia>
      </div>

      <div class="flex items-center gap-1" :aria-label="`${partida.estrellas} de 3 estrellas`">
        <template v-for="indice in 3" :key="indice">
          <IconStarFilled v-if="indice <= partida.estrellas" :size="26" class="text-[#F4B400]" />
          <IconStar v-else :size="26" class="text-[#F5F5F7]/25" />
        </template>
      </div>

      <p class="text-sm text-[#F5F5F7]/70">
        {{ partida.puntaje }} puntos · {{ partida.intentos }} intentos ·
        {{ formatearFecha(partida.fecha) }}
      </p>
    </div>
  </Tarjeta>
</template>
