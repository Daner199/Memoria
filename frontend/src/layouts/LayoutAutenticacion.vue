<!-- Layout de login y registro: pantalla dividida. Izquierda: aguayo animado con el logo y el lema. Derecha: el formulario. -->
<script setup lang="ts">
import LogoMemoria from '../componentes/ui/LogoMemoria.vue'
</script>

<template>
  <div class="grid min-h-screen bg-[#0F1226] md:grid-cols-2">
    <aside
      class="aguayo-animado relative flex min-h-56 flex-col justify-between overflow-hidden p-8 md:min-h-screen md:p-12"
    >
      <div
        class="absolute inset-0 bg-gradient-to-br from-[#0F1226]/85 via-[#0F1226]/60 to-[#0F1226]/85"
      ></div>
      <div class="relative">
        <LogoMemoria />
      </div>
      <div class="relative max-w-md">
        <p class="text-3xl font-extrabold leading-tight md:text-5xl">
          Juega, recuerda y conoce Bolivia
        </p>
      </div>
    </aside>

    <main class="flex items-center justify-center p-6 md:p-12">
      <div class="w-full max-w-sm">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.aguayo-animado {
  background-image: url('/assets/ui/aguayo.svg');
  background-size: 220px 220px;
  background-color: #1a1f3d;
  animation: deslizar-aguayo 40s linear infinite;
}

@keyframes deslizar-aguayo {
  to {
    background-position: 440px 440px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .aguayo-animado {
    animation: none;
  }
}
</style>
