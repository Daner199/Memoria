<!-- Resultado de la partida: estrellas animadas, puntaje, datos y logros nuevos. Botones para jugar otra vez o volver al menú. -->
<script setup lang="ts">
import { computed } from 'vue'
import { IconPlayerPlay, IconStar, IconStarFilled, IconTrophy } from '@tabler/icons-vue'
import { useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import EstadoVacio from '../componentes/ui/EstadoVacio.vue'
import Insignia from '../componentes/ui/Insignia.vue'
import Tarjeta from '../componentes/ui/Tarjeta.vue'
import { useJuegoStore } from '../almacen/juegoStore'
import { formatearTiempo } from '../utilidades/formato'

const juego = useJuegoStore()
const router = useRouter()

const datos = computed(() => juego.resultado)
const partida = computed(() => datos.value?.partida ?? null)
const logrosNuevos = computed(() => datos.value?.logrosNuevos ?? [])

function jugarOtraVez(): void {
  if (!partida.value) return
  void router.push({
    name: 'juego',
    params: { tema: partida.value.codigoTema, dificultad: partida.value.codigoDificultad },
  })
}
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col gap-6">
    <EstadoVacio
      v-if="!partida"
      titulo="No hay resultado que mostrar"
      texto="Termina una partida para ver aquí tus estrellas y tu puntaje."
    >
      <template #icono>
        <IconStar :size="32" />
      </template>
      <BotonBase @click="router.push({ name: 'jugar' })">Ir a jugar</BotonBase>
    </EstadoVacio>

    <template v-else>
      <Tarjeta grande class="text-center">
        <p class="text-sm font-semibold uppercase tracking-widest text-[#2A9D8F]">
          {{ juego.nombreTema || partida.codigoTema }}
        </p>
        <h1 class="mt-1 text-4xl font-extrabold">¡Ganaste!</h1>

        <div
          class="mt-6 flex items-center justify-center gap-2"
          :aria-label="`${partida.estrellas} de 3 estrellas`"
        >
          <template v-for="indice in 3" :key="indice">
            <IconStarFilled
              v-if="indice <= partida.estrellas"
              :size="56"
              class="resultado-estrella text-[#F4B400]"
              :style="{ animationDelay: `${(indice - 1) * 180}ms` }"
            />
            <IconStar v-else :size="56" class="text-[#F5F5F7]/25" />
          </template>
        </div>

        <p class="mt-6 text-sm text-[#F5F5F7]/60">Puntaje</p>
        <p class="text-5xl font-extrabold tabular-nums text-[#F4B400]">{{ partida.puntaje }}</p>

        <dl class="mt-6 grid grid-cols-3 gap-3">
          <div class="rounded-xl bg-white/5 p-3">
            <dt class="text-xs text-[#F5F5F7]/60">Intentos</dt>
            <dd class="text-xl font-bold tabular-nums">{{ partida.intentos }}</dd>
          </div>
          <div class="rounded-xl bg-white/5 p-3">
            <dt class="text-xs text-[#F5F5F7]/60">Tiempo</dt>
            <dd class="text-xl font-bold tabular-nums">
              {{ formatearTiempo(partida.tiempoSegundos) }}
            </dd>
          </div>
          <div class="rounded-xl bg-white/5 p-3">
            <dt class="text-xs text-[#F5F5F7]/60">Pares</dt>
            <dd class="text-xl font-bold tabular-nums">{{ partida.paresEncontrados }}</dd>
          </div>
        </dl>

        <div v-if="logrosNuevos.length" class="mt-6 flex flex-col items-center gap-2">
          <p class="text-sm font-semibold text-[#F4B400]">Logros nuevos</p>
          <div class="flex flex-wrap justify-center gap-2">
            <Insignia v-for="logro in logrosNuevos" :key="logro.codigo" variante="acento">
              <IconTrophy :size="16" />
              {{ logro.nombre }}
            </Insignia>
          </div>
        </div>

        <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <BotonBase @click="jugarOtraVez">
            <IconPlayerPlay :size="18" />
            Jugar otra vez
          </BotonBase>
          <BotonBase variante="fantasma" @click="router.push({ name: 'jugar' })">Menú</BotonBase>
        </div>
      </Tarjeta>
    </template>
  </div>
</template>

<style scoped>
.resultado-estrella {
  animation: aparecer-estrella 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes aparecer-estrella {
  from {
    transform: scale(0) rotate(-40deg);
    opacity: 0;
  }
  to {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .resultado-estrella {
    animation: none;
  }
}
</style>
