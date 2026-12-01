<!-- Layout de las pantallas del menú: barra superior con logo, navegación, avatar y salir; y debajo, la vista activa. -->
<script setup lang="ts">
import BarraSuperior from '../componentes/menu/BarraSuperior.vue'
</script>

<template>
  <div class="min-h-screen bg-[#0F1226]">
    <BarraSuperior />
    <main class="mx-auto max-w-6xl px-4 pb-16 pt-6 md:px-6">
      <slot />
    </main>
  </div>
</template>
