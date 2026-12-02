<!-- Apilado de avisos (toasts) en la esquina inferior derecha. Los logros usan un color y un ícono propios. -->
<script setup lang="ts">
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconTrophy,
  IconX,
} from '@tabler/icons-vue'
import { usarNotificaciones, type TipoAviso } from '../../composables/usarNotificaciones'

const { avisos, cerrar } = usarNotificaciones()

const estilos: Record<TipoAviso, string> = {
  exito: 'border-verde/50',
  error: 'border-rojo/60',
  info: 'border-white/20',
  logro: 'border-amarillo/70 shadow-amarillo/20',
}
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(92vw,360px)] flex-col gap-3"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup name="aviso">
      <div
        v-for="aviso in avisos"
        :key="aviso.id"
        class="pointer-events-auto flex items-start gap-3 rounded-xl border bg-tarjeta p-4 shadow-xl"
        :class="estilos[aviso.tipo]"
      >
        <IconTrophy
          v-if="aviso.tipo === 'logro'"
          class="mt-0.5 shrink-0 text-amarillo"
          :size="24"
        />
        <IconCircleCheck
          v-else-if="aviso.tipo === 'exito'"
          class="mt-0.5 shrink-0 text-verde"
          :size="24"
        />
        <IconAlertTriangle
          v-else-if="aviso.tipo === 'error'"
          class="mt-0.5 shrink-0 text-rojo"
          :size="24"
        />
        <IconInfoCircle v-else class="mt-0.5 shrink-0 text-texto/70" :size="24" />

        <div class="min-w-0 flex-1">
          <p class="font-semibold text-texto">{{ aviso.titulo }}</p>
          <p v-if="aviso.texto" class="text-sm text-texto/70">{{ aviso.texto }}</p>
        </div>

        <button
          type="button"
          class="cursor-pointer rounded-md p-1 text-texto/60 hover:bg-white/10 hover:text-texto"
          aria-label="Cerrar aviso"
          @click="cerrar(aviso.id)"
        >
          <IconX :size="18" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
