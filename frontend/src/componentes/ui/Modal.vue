<!-- Ventana emergente centrada. Se cierra con Esc, con el botón X o al tocar el fondo. Se dibuja fuera del flujo de la página. -->
<script setup lang="ts">
import { watch, onBeforeUnmount } from 'vue'
import { IconX } from '@tabler/icons-vue'

const props = defineProps<{ abierto: boolean; titulo: string }>()
const emit = defineEmits<{ cerrar: [] }>()

function alPresionarTecla(evento: KeyboardEvent): void {
  if (evento.key === 'Escape') emit('cerrar')
}

watch(
  () => props.abierto,
  (abierto) => {
    if (abierto) window.addEventListener('keydown', alPresionarTecla)
    else window.removeEventListener('keydown', alPresionarTecla)
  },
  { immediate: true },
)

onBeforeUnmount(() => window.removeEventListener('keydown', alPresionarTecla))
</script>

<template>
  <Teleport to="body">
    <Transition name="desvanecer">
      <div
        v-if="abierto"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1226]/70 p-4 backdrop-blur-sm"
        @click.self="emit('cerrar')"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="titulo"
          class="w-full max-w-md rounded-2xl border border-white/10 bg-[#1A1F3D] p-6 shadow-2xl"
        >
          <header class="mb-4 flex items-center justify-between gap-4">
            <h2 class="text-xl font-bold">{{ titulo }}</h2>
            <button
              type="button"
              class="cursor-pointer rounded-lg p-1 text-[#F5F5F7]/70 hover:bg-white/10 hover:text-[#F5F5F7]"
              aria-label="Cerrar"
              @click="emit('cerrar')"
            >
              <IconX :size="22" />
            </button>
          </header>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
