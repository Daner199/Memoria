<!-- Cuadrícula de los 7 logros: los obtenidos a color y los bloqueados en gris con candado. -->
<script setup lang="ts">
import { IconLock, IconTrophy } from '@tabler/icons-vue'
import Cargando from '../ui/Cargando.vue'
import EstadoVacio from '../ui/EstadoVacio.vue'
import type { LogroApi } from '../../tipos/api'
import { formatearFecha } from '../../utilidades/formato'
import { alMoverPuntero } from '../../utilidades/holografico'

defineProps<{ logros: LogroApi[]; cargando: boolean }>()
</script>

<template>
  <Cargando v-if="cargando" variante="skeleton" :lineas="2" alto="h-24" />

  <EstadoVacio
    v-else-if="logros.length === 0"
    titulo="Sin logros todavía"
    texto="Gana partidas para desbloquear tus primeros logros."
  />

  <ul v-else class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <li
      v-for="logro in logros"
      :key="logro.codigo"
      class="flex items-start gap-3 rounded-2xl border p-4"
      :class="
        logro.obtenido
          ? 'holografico border-amarillo/50 bg-amarillo/10'
          : 'border-white/10 bg-white/5 text-texto/50'
      "
      @pointermove="logro.obtenido && alMoverPuntero($event)"
    >
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-full"
        :class="logro.obtenido ? 'bg-amarillo text-fondo' : 'bg-white/10'"
      >
        <IconTrophy v-if="logro.obtenido" :size="20" />
        <IconLock v-else :size="20" />
      </span>
      <div class="min-w-0">
        <p class="font-bold" :class="logro.obtenido ? 'text-texto' : ''">{{ logro.nombre }}</p>
        <p class="text-sm">{{ logro.descripcion }}</p>
        <p v-if="logro.obtenido && logro.fechaObtenido" class="mt-1 text-xs text-amarillo">
          Obtenido el {{ formatearFecha(logro.fechaObtenido) }}
        </p>
        <p v-else class="mt-1 text-xs">Bloqueado</p>
      </div>
    </li>
  </ul>
</template>
