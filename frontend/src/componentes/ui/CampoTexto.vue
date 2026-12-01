<!-- Campo de texto con etiqueta, ayuda y mensaje de error. Se usa con v-model. -->
<script setup lang="ts">
const modelo = defineModel<string>({ default: '' })

defineProps<{
  id: string
  etiqueta: string
  tipo?: string
  autocompletar?: string
  ayuda?: string
  error?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-[#F5F5F7]/90">{{ etiqueta }}</label>
    <input
      :id="id"
      v-model="modelo"
      :type="tipo ?? 'text'"
      :autocomplete="autocompletar"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined"
      class="rounded-xl border border-white/15 bg-[#0F1226] px-4 py-2.5 text-[#F5F5F7] placeholder:text-[#F5F5F7]/40 focus:border-[#F4B400] focus:outline-none focus:ring-2 focus:ring-[#F4B400]/40"
      :class="error ? 'border-[#E63946]' : ''"
    />
    <p v-if="ayuda && !error" :id="`${id}-ayuda`" class="text-xs text-[#F5F5F7]/60">{{ ayuda }}</p>
    <p v-if="error" :id="`${id}-error`" class="text-sm text-[#E63946]">{{ error }}</p>
  </div>
</template>
