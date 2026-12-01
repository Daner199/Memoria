<!-- Tarjeta grande de bienvenida del inicio, con el botón "Jugar ahora". -->
<script setup lang="ts">
import { IconPlayerPlay } from '@tabler/icons-vue'
import { useRouter } from 'vue-router'
import BotonBase from '../ui/BotonBase.vue'
import Tarjeta from '../ui/Tarjeta.vue'

defineProps<{ nombre: string }>()
const router = useRouter()
</script>

<template>
  <Tarjeta grande class="relative overflow-hidden">
    <div
      class="absolute -right-10 -top-10 size-48 rounded-full bg-[#F4B400]/10 blur-2xl"
      aria-hidden="true"
    ></div>
    <div class="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase tracking-widest text-[#2A9D8F]">Bienvenido</p>
        <h1 class="mt-1 text-3xl font-extrabold md:text-4xl">¡Hola, {{ nombre }}!</h1>
        <p class="mt-2 max-w-lg text-[#F5F5F7]/70">
          ¿Listo para recordar? Elige un tema de Genérico o Bolivia y pon a prueba tu memoria.
        </p>
      </div>
      <BotonBase class="shrink-0" @click="router.push('/jugar')">
        <IconPlayerPlay :size="20" />
        Jugar ahora
      </BotonBase>
    </div>
  </Tarjeta>
</template>
