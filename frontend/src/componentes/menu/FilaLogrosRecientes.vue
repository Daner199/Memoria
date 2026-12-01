<!-- Fila de logros en píldoras. Los obtenidos van primero (los más recientes antes); los bloqueados en gris con candado. -->
<script setup lang="ts">
import { computed } from 'vue'
import { IconLock, IconTrophy } from '@tabler/icons-vue'
import Cargando from '../ui/Cargando.vue'
import Insignia from '../ui/Insignia.vue'
import type { LogroApi } from '../../tipos/api'

const props = defineProps<{ logros: LogroApi[]; cargando: boolean }>()

const ordenados = computed(() =>
  [...props.logros].sort((a, b) => {
    if (a.obtenido !== b.obtenido) return a.obtenido ? -1 : 1
    const fechaA = a.fechaObtenido ? Date.parse(a.fechaObtenido) : 0
    const fechaB = b.fechaObtenido ? Date.parse(b.fechaObtenido) : 0
    return fechaB - fechaA
  }),
)
</script>

<template>
  <Cargando v-if="cargando" variante="skeleton" :lineas="1" alto="h-9" />
  <ul v-else class="flex flex-wrap gap-2" aria-label="Logros recientes">
    <li v-for="logro in ordenados" :key="logro.codigo">
      <Insignia :variante="logro.obtenido ? 'acento' : 'bloqueado'" :title="logro.descripcion">
        <IconTrophy v-if="logro.obtenido" :size="16" />
        <IconLock v-else :size="16" />
        {{ logro.nombre }}
        <span class="sr-only">{{ logro.obtenido ? '(obtenido)' : '(bloqueado)' }}</span>
      </Insignia>
    </li>
  </ul>
</template>
