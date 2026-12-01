<!-- Historial de partidas del jugador en una tabla. Si no hay partidas, muestra un estado vacío con una invitación a jugar. -->
<script setup lang="ts">
import { IconHistory, IconStar, IconStarFilled } from '@tabler/icons-vue'
import Cargando from '../ui/Cargando.vue'
import EstadoVacio from '../ui/EstadoVacio.vue'
import Insignia from '../ui/Insignia.vue'
import type { PartidaHistorialApi } from '../../tipos/api'
import { formatearFecha, formatearTiempo } from '../../utilidades/formato'

defineProps<{ partidas: PartidaHistorialApi[]; cargando: boolean }>()
</script>

<template>
  <Cargando v-if="cargando" variante="skeleton" :lineas="4" alto="h-10" />

  <EstadoVacio
    v-else-if="partidas.length === 0"
    titulo="Todavía no hay partidas"
    texto="Cada partida que juegues aparecerá aquí con su puntaje y sus estrellas."
  >
    <template #icono>
      <IconHistory :size="32" />
    </template>
  </EstadoVacio>

  <div v-else class="overflow-x-auto rounded-2xl border border-white/10">
    <table class="w-full text-left text-sm">
      <thead class="bg-white/5 text-[#F5F5F7]/60">
        <tr>
          <th scope="col" class="px-4 py-3 font-medium">Fecha</th>
          <th scope="col" class="px-4 py-3 font-medium">Tema</th>
          <th scope="col" class="px-4 py-3 font-medium">Dificultad</th>
          <th scope="col" class="px-4 py-3 font-medium">Estrellas</th>
          <th scope="col" class="px-4 py-3 text-right font-medium">Puntaje</th>
          <th scope="col" class="px-4 py-3 text-right font-medium">Tiempo</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="partida in partidas" :key="partida.id" class="border-t border-white/5">
          <td class="px-4 py-3 text-[#F5F5F7]/70">{{ formatearFecha(partida.fecha) }}</td>
          <td class="px-4 py-3 font-medium">
            {{ partida.tema }}
            <Insignia v-if="!partida.completada" variante="bloqueado" class="ml-2"
              >Sin terminar</Insignia
            >
          </td>
          <td class="px-4 py-3">{{ partida.dificultad }}</td>
          <td class="px-4 py-3">
            <span class="flex gap-0.5" :aria-label="`${partida.estrellas} de 3 estrellas`">
              <template v-for="indice in 3" :key="indice">
                <IconStarFilled
                  v-if="indice <= partida.estrellas"
                  :size="16"
                  class="text-[#F4B400]"
                />
                <IconStar v-else :size="16" class="text-[#F5F5F7]/25" />
              </template>
            </span>
          </td>
          <td class="px-4 py-3 text-right font-bold tabular-nums">{{ partida.puntaje }}</td>
          <td class="px-4 py-3 text-right tabular-nums text-[#F5F5F7]/70">
            {{ formatearTiempo(partida.tiempoSegundos) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
