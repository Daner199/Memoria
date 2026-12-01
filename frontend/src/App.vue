<!-- Componente raíz: elige el layout según meta.layout de la ruta, aplica la transición entre pantallas
     y muestra los avisos (toasts). -->
<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import LayoutAutenticacion from './layouts/LayoutAutenticacion.vue'
import LayoutPrincipal from './layouts/LayoutPrincipal.vue'
import LayoutJuego from './layouts/LayoutJuego.vue'
import Notificacion from './componentes/ui/Notificacion.vue'

const ruta = useRoute()

const layouts = {
  autenticacion: LayoutAutenticacion,
  principal: LayoutPrincipal,
  juego: LayoutJuego,
} as const

const layout = computed(() => layouts[ruta.meta.layout ?? 'principal'])
</script>

<template>
  <component :is="layout">
    <RouterView v-slot="{ Component }">
      <Transition name="pagina" mode="out-in">
        <component :is="Component" :key="ruta.path" />
      </Transition>
    </RouterView>
  </component>
  <Notificacion />
</template>
