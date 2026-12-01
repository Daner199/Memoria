<!-- Tarjeta con fondo de vidrio, borde suave y sombra. Base de casi todos los paneles de la app. -->
<script setup lang="ts">
withDefaults(defineProps<{ grande?: boolean }>(), { grande: false })
</script>

<template>
  <section
    class="rounded-2xl border border-white/10 bg-[#1A1F3D]/80 shadow-xl shadow-black/20 backdrop-blur"
    :class="grande ? 'p-8' : 'p-5'"
  >
    <slot />
  </section>
</template>
