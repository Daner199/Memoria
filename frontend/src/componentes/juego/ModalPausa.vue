<!-- Ventana de pausa: reanudar, reiniciar la partida o salir al menú. -->
<script setup lang="ts">
import BotonBase from '../ui/BotonBase.vue'
import Modal from '../ui/Modal.vue'

defineProps<{ abierto: boolean }>()
const emit = defineEmits<{
  reanudar: []
  reiniciar: []
  salir: []
}>()
</script>

<template>
  <Modal :abierto="abierto" titulo="Partida en pausa" @cerrar="emit('reanudar')">
    <div class="flex flex-col gap-3">
      <p class="text-sm text-[#F5F5F7]/70">Tu tiempo está detenido. Cuando vuelvas, seguimos.</p>
      <BotonBase bloque @click="emit('reanudar')">Reanudar</BotonBase>
      <BotonBase bloque variante="secundario" @click="emit('reiniciar')"
        >Reiniciar partida</BotonBase
      >
      <BotonBase bloque variante="fantasma" @click="emit('salir')">Salir al menú</BotonBase>
    </div>
  </Modal>
</template>
