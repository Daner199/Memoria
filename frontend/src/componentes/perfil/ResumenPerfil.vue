<!-- Resumen del perfil: avatar con iniciales y cifras de partidas, victorias, mejor puntaje y logros. -->
<script setup lang="ts">
import Avatar from '../ui/Avatar.vue'
import Tarjeta from '../ui/Tarjeta.vue'

defineProps<{
  nombre: string
  partidas: number
  victorias: number
  mejorPuntaje: number
  logrosObtenidos: number
  logrosTotal: number
}>()
</script>

<template>
  <Tarjeta grande>
    <div class="flex flex-col gap-6 md:flex-row md:items-center">
      <div class="flex items-center gap-4">
        <Avatar :nombre="nombre" tamano="lg" />
        <div>
          <p class="text-sm text-[#F5F5F7]/60">Jugador</p>
          <h1 class="text-2xl font-extrabold">{{ nombre }}</h1>
        </div>
      </div>

      <dl class="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4">
        <div class="rounded-xl bg-white/5 p-3 text-center">
          <dt class="text-xs text-[#F5F5F7]/60">Partidas</dt>
          <dd class="text-2xl font-bold tabular-nums">{{ partidas }}</dd>
        </div>
        <div class="rounded-xl bg-white/5 p-3 text-center">
          <dt class="text-xs text-[#F5F5F7]/60">Victorias</dt>
          <dd class="text-2xl font-bold tabular-nums">{{ victorias }}</dd>
        </div>
        <div class="rounded-xl bg-white/5 p-3 text-center">
          <dt class="text-xs text-[#F5F5F7]/60">Mejor puntaje</dt>
          <dd class="text-2xl font-bold tabular-nums text-[#F4B400]">{{ mejorPuntaje }}</dd>
        </div>
        <div class="rounded-xl bg-white/5 p-3 text-center">
          <dt class="text-xs text-[#F5F5F7]/60">Logros</dt>
          <dd class="text-2xl font-bold tabular-nums">{{ logrosObtenidos }}/{{ logrosTotal }}</dd>
        </div>
      </dl>
    </div>
  </Tarjeta>
</template>
