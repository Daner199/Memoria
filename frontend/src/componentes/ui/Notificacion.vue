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
  exito: 'border-[#2A9D8F]/50',
  error: 'border-[#E63946]/60',
  info: 'border-white/20',
  logro: 'border-[#F4B400]/70 shadow-[#F4B400]/20',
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
        class="pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#1A1F3D] p-4 shadow-xl"
        :class="estilos[aviso.tipo]"
      >
        <IconTrophy
          v-if="aviso.tipo === 'logro'"
          class="mt-0.5 shrink-0 text-[#F4B400]"
          :size="24"
        />
        <IconCircleCheck
          v-else-if="aviso.tipo === 'exito'"
          class="mt-0.5 shrink-0 text-[#2A9D8F]"
          :size="24"
        />
        <IconAlertTriangle
          v-else-if="aviso.tipo === 'error'"
          class="mt-0.5 shrink-0 text-[#E63946]"
          :size="24"
        />
        <IconInfoCircle v-else class="mt-0.5 shrink-0 text-[#F5F5F7]/70" :size="24" />

        <div class="min-w-0 flex-1">
          <p class="font-semibold text-[#F5F5F7]">{{ aviso.titulo }}</p>
          <p v-if="aviso.texto" class="text-sm text-[#F5F5F7]/70">{{ aviso.texto }}</p>
        </div>

        <button
          type="button"
          class="cursor-pointer rounded-md p-1 text-[#F5F5F7]/60 hover:bg-white/10 hover:text-[#F5F5F7]"
          aria-label="Cerrar aviso"
          @click="cerrar(aviso.id)"
        >
          <IconX :size="18" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
