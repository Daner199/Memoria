<!-- Barra HUD del juego: volver y nombre del tema | intentos, tiempo, pares y racha | pausa, reiniciar,
     música y efectos. La música y los efectos tienen botones separados. -->
<script setup lang="ts">
import {
  IconArrowLeft,
  IconBulb,
  IconEye,
  IconMusic,
  IconMusicCancel,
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
  musicaSilenciada: boolean
  /** Los poderes solo aparecen en partidas normales y en el reto. */
  mostrarPoderes?: boolean
  vistazoDisponible?: boolean
  pistaDisponible?: boolean
}>()

const emit = defineEmits<{
  volver: []
  pausar: []
  reiniciar: []
  alternarSonido: []
  alternarMusica: []
  vistazo: []
  pista: []
}>()
</script>

<template>
  <header
    class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-tarjeta/80 px-4 py-3 backdrop-blur"
  >
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm text-texto/80 hover:bg-white/10 hover:text-texto"
        @click="emit('volver')"
      >
        <IconArrowLeft :size="18" />
        <span class="hidden sm:inline">Volver</span>
      </button>
      <h1 class="text-lg font-bold">{{ nombreTema }}</h1>
    </div>

    <dl class="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
      <div class="flex gap-1.5">
        <dt class="text-texto/60">Intentos</dt>
        <dd class="font-bold tabular-nums">{{ intentos }}</dd>
      </div>
      <div class="flex gap-1.5">
        <dt class="text-texto/60">Tiempo</dt>
        <dd class="font-bold tabular-nums">{{ tiempo }}</dd>
      </div>
      <div class="flex gap-1.5">
        <dt class="text-texto/60">Pares</dt>
        <dd class="font-bold tabular-nums">{{ pares }}/{{ totalPares }}</dd>
      </div>
      <div class="flex gap-1.5">
        <dt class="text-texto/60">Racha</dt>
        <dd class="font-bold tabular-nums text-amarillo">{{ racha }}</dd>
      </div>
    </dl>

    <div class="flex items-center gap-1">
      <template v-if="mostrarPoderes">
        <button
          type="button"
          class="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="!vistazoDisponible"
          title="Vistazo: ve todas las cartas 1 segundo (−30 puntos, una vez)"
          @click="emit('vistazo')"
        >
          <IconEye :size="18" aria-hidden="true" />
          <span>Vistazo</span>
        </button>
        <button
          type="button"
          class="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="!pistaDisponible"
          title="Pista: revela un par sin contar intento (−50 puntos, una vez)"
          @click="emit('pista')"
        >
          <IconBulb :size="18" aria-hidden="true" />
          <span>Pista</span>
        </button>
      </template>
      <button
        type="button"
        class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
        aria-label="Pausar"
        title="Pausar"
        @click="emit('pausar')"
      >
        <IconPlayerPause :size="20" />
      </button>
      <button
        type="button"
        class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
        aria-label="Reiniciar partida"
        title="Reiniciar"
        @click="emit('reiniciar')"
      >
        <IconRefresh :size="20" />
      </button>
      <button
        type="button"
        class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
        :aria-label="musicaSilenciada ? 'Prender la música' : 'Apagar la música'"
        :aria-pressed="musicaSilenciada"
        :title="musicaSilenciada ? 'Prender la música' : 'Apagar la música'"
        @click="emit('alternarMusica')"
      >
        <IconMusicCancel v-if="musicaSilenciada" :size="20" />
        <IconMusic v-else :size="20" />
      </button>
      <button
        type="button"
        class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
        :aria-label="silenciado ? 'Prender los efectos' : 'Apagar los efectos'"
        :aria-pressed="silenciado"
        :title="silenciado ? 'Prender los efectos' : 'Apagar los efectos'"
        @click="emit('alternarSonido')"
      >
        <IconVolumeOff v-if="silenciado" :size="20" />
        <IconVolume v-else :size="20" />
      </button>
    </div>
  </header>
</template>
