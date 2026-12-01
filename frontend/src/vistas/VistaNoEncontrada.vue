<!-- Página 404: la dirección no existe. Ofrece volver a Inicio (o a Login si no hay sesión). -->
<script setup lang="ts">
import { computed } from 'vue'
import { IconMapOff } from '@tabler/icons-vue'
import { useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import Tarjeta from '../componentes/ui/Tarjeta.vue'
import { useSesionStore } from '../almacen/sesionStore'

const sesion = useSesionStore()
const router = useRouter()
const destino = computed(() => (sesion.estaConectado ? { name: 'inicio' } : { name: 'login' }))
</script>

<template>
  <div class="mx-auto max-w-lg py-12">
    <Tarjeta grande class="text-center">
      <p class="text-6xl font-extrabold text-[#F4B400]">404</p>
      <h1 class="mt-2 text-2xl font-bold">Página no encontrada</h1>
      <p class="mt-2 text-[#F5F5F7]/70">La dirección que buscas no existe o se movió.</p>
      <BotonBase class="mt-6" @click="router.push(destino)">
        <IconMapOff :size="18" />
        Volver al inicio
      </BotonBase>
    </Tarjeta>
  </div>
</template>
