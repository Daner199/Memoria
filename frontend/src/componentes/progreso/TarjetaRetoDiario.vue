<!-- Tarjeta del reto de hoy: el tema y la dificultad son los mismos para todos, y solo se juega una vez al día. -->
<script setup lang="ts">
import { IconCalendarEvent } from '@tabler/icons-vue'
import BotonBase from '../ui/BotonBase.vue'
import Tarjeta from '../ui/Tarjeta.vue'

defineProps<{
  nombreTema: string
  nombreDificultad: string
  jugado: boolean
  cargando: boolean
}>()

defineEmits<{ jugar: [] }>()
</script>

<template>
  <Tarjeta>
    <p class="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-verde">
      <IconCalendarEvent :size="18" aria-hidden="true" />
      Reto del día
    </p>
    <template v-if="cargando">
      <div class="mt-3 h-7 w-2/3 animate-pulse rounded bg-white/10"></div>
    </template>
    <template v-else>
      <h2 class="mt-1 text-2xl font-extrabold">{{ nombreTema }}</h2>
      <p class="text-texto/70">
        Dificultad {{ nombreDificultad.toLowerCase() }}. Mismas cartas para todos.
      </p>
      <div class="mt-4">
        <BotonBase v-if="!jugado" @click="$emit('jugar')">Jugar el reto de hoy</BotonBase>
        <p v-else class="text-sm text-texto/70">
          Ya jugaste el reto de hoy. ¡Vuelve mañana por otro!
        </p>
      </div>
    </template>
  </Tarjeta>
</template>
