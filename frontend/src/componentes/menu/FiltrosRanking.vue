<!-- Filtros del ranking: tema y dificultad. Se usan con v-model:tema y v-model:dificultad. -->
<script setup lang="ts">
export interface OpcionFiltro {
  codigo: string
  nombre: string
}

const tema = defineModel<string>('tema', { required: true })
const dificultad = defineModel<string>('dificultad', { required: true })

defineProps<{ temas: OpcionFiltro[]; dificultades: OpcionFiltro[] }>()

const clasesSelect =
  'rounded-xl border border-white/15 bg-[#0F1226] px-3 py-2.5 text-[#F5F5F7] focus:border-[#F4B400] focus:outline-none focus:ring-2 focus:ring-[#F4B400]/40'
</script>

<template>
  <div class="flex flex-col gap-3 sm:flex-row">
    <label class="flex flex-1 flex-col gap-1.5 text-sm font-medium">
      Tema
      <select v-model="tema" :class="clasesSelect">
        <option v-for="opcion in temas" :key="opcion.codigo" :value="opcion.codigo">
          {{ opcion.nombre }}
        </option>
      </select>
    </label>
    <label class="flex flex-1 flex-col gap-1.5 text-sm font-medium">
      Dificultad
      <select v-model="dificultad" :class="clasesSelect">
        <option v-for="opcion in dificultades" :key="opcion.codigo" :value="opcion.codigo">
          {{ opcion.nombre }}
        </option>
      </select>
    </label>
  </div>
</template>
