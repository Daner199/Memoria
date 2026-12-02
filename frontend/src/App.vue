<!-- Componente raíz: elige el layout según meta.layout de la ruta, aplica la transición entre pantallas
     y muestra los avisos (toasts). -->
<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { reproducirMusica } from './audio/musica'
import './composables/usarAjustesVisuales'
import LayoutAutenticacion from './layouts/LayoutAutenticacion.vue'
import LayoutPrincipal from './layouts/LayoutPrincipal.vue'
import LayoutJuego from './layouts/LayoutJuego.vue'
import Notificacion from './componentes/ui/Notificacion.vue'
import { EVENTO_TRANSICION_TERMINADA } from './juego/eventos'

const ruta = useRoute()

const layouts = {
  autenticacion: LayoutAutenticacion,
  principal: LayoutPrincipal,
  juego: LayoutJuego,
} as const

const layout = computed(() => layouts[ruta.meta.layout ?? 'principal'])

// Música: en el juego suena la pista del tema; en el resto de pantallas, la del menú.
watch(
  () => (ruta.name === 'juego' ? String(ruta.params.tema) : 'menu'),
  (pista) => reproducirMusica(pista),
  { immediate: true },
)

// La pantalla de juego usa solo fundido: un desplazamiento (transform) moría mientras Phaser calculaba
// la posición del canvas y dejaba los clics desfasados.
const nombreTransicion = computed(() => (ruta.meta.transicion === 'fundido' ? 'fundido' : 'pagina'))

function alTerminarTransicion(): void {
  window.dispatchEvent(new Event(EVENTO_TRANSICION_TERMINADA))
}
</script>

<template>
  <component :is="layout">
    <RouterView v-slot="{ Component }">
      <Transition :name="nombreTransicion" mode="out-in" @after-enter="alTerminarTransicion">
        <component :is="Component" :key="ruta.path" />
      </Transition>
    </RouterView>
  </component>
  <Notificacion />
</template>
