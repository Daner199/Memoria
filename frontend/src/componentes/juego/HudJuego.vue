<!-- Barra HUD del juego: volver y nombre del tema | intentos, tiempo, pares y racha | pausa, reiniciar y sonido. -->
<script setup lang="ts">
import {
  IconArrowLeft,
  IconPlayerPause,
  IconRefresh,
  IconVolume,
  IconVolumeOff,
} from '@tabler/icons-vue'

defineProps<{
  nombreTema: string
  intentos: number
  tiempo: string
  pares: number
  totalPares: number
  racha: number
  silenciado: boolean
}>()

const emit = defineEmits<{
  volver: []
  pausar: []
  reiniciar: []
  alternarSonido: []
}>()
</script>

<template>
  <header
    class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1A1F3D]/80 px-4 py-3 backdrop-blur"
  >
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-[#F5F5F7]/80 hover:bg-white/10 hover:text-[#F5F5F7]"
        @click="emit('volver')"
      >
        <IconArrowLeft :size="18" />
        <span class="hidden sm:inline">Volver</span>
      </button>
      <h1 class="text-lg font-bold">{{ nombreTema }}</h1>
    </div>

    <dl class="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
      <div class="flex gap-1.5">
        <dt class="text-[#F5F5F7]/60">Intentos</dt>
        <dd class="font-bold tabular-nums">{{ intentos }}</dd>
      </div>
      <div class="flex gap-1.5">
        <dt class="text-[#F5F5F7]/60">Tiempo</dt>
        <dd class="font-bold tabular-nums">{{ tiempo }}</dd>
      </div>
      <div class="flex gap-1.5">
        <dt class="text-[#F5F5F7]/60">Pares</dt>
        <dd class="font-bold tabular-nums">{{ pares }}/{{ totalPares }}</dd>
      </div>
      <div class="flex gap-1.5">
        <dt class="text-[#F5F5F7]/60">Racha</dt>
        <dd class="font-bold tabular-nums text-[#F4B400]">{{ racha }}</dd>
      </div>
    </dl>

    <div class="flex items-center gap-1">
      <button
        type="button"
        class="cursor-pointer rounded-lg p-2 hover:bg-white/10"
        aria-label="Pausar"
        title="Pausar"
        @click="emit('pausar')"
      >
        <IconPlayerPause :size="20" />
      </button>
      <button
        type="button"
        class="cursor-pointer rounded-lg p-2 hover:bg-white/10"
        aria-label="Reiniciar partida"
        title="Reiniciar"
        @click="emit('reiniciar')"
      >
        <IconRefresh :size="20" />
      </button>
      <button
        type="button"
        class="cursor-pointer rounded-lg p-2 hover:bg-white/10"
        :aria-label="silenciado ? 'Activar sonido' : 'Silenciar'"
        :aria-pressed="silenciado"
        :title="silenciado ? 'Activar sonido' : 'Silenciar'"
        @click="emit('alternarSonido')"
      >
        <IconVolumeOff v-if="silenciado" :size="20" />
        <IconVolume v-else :size="20" />
      </button>
    </div>
  </header>
</template>
