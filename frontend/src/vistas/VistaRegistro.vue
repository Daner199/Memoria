<!-- Pantalla de registro. Valida el formato antes de enviar y muestra los errores del servidor junto al campo.
     Las reglas son las mismas del backend (Módulo 4). -->
<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import CampoTexto from '../componentes/ui/CampoTexto.vue'
import { useSesionStore } from '../almacen/sesionStore'
import { ErrorApi } from '../servicios/api'

const sesion = useSesionStore()
const router = useRouter()

const nombreUsuario = ref('')
const contrasena = ref('')
const enviando = ref(false)
const errorNombre = ref('')
const errorContrasena = ref('')
const errorGeneral = ref('')

function validar(): boolean {
  errorNombre.value = /^[A-Za-z0-9]{3,20}$/.test(nombreUsuario.value)
    ? ''
    : 'Usa de 3 a 20 letras o números, sin espacios.'
  if (contrasena.value.length < 8) {
    errorContrasena.value = 'La contraseña debe tener al menos 8 caracteres.'
  } else if (!/[A-Za-z]/.test(contrasena.value) || !/[0-9]/.test(contrasena.value)) {
    errorContrasena.value = 'Incluye al menos una letra y un número.'
  } else {
    errorContrasena.value = ''
  }
  return !errorNombre.value && !errorContrasena.value
}

async function enviar(): Promise<void> {
  errorGeneral.value = ''
  if (!validar()) return

  enviando.value = true
  try {
    await sesion.registrar(nombreUsuario.value, contrasena.value)
    await router.push({ name: 'inicio' })
  } catch (error) {
    // El servidor dice si el nombre ya existe; ese mensaje va junto al campo del nombre.
    const mensaje = error instanceof ErrorApi ? error.message : 'No se pudo crear la cuenta.'
    if (error instanceof ErrorApi && error.estado === 409) {
      errorNombre.value = mensaje
    } else {
      errorGeneral.value = mensaje
    }
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-3xl font-extrabold">Crea tu cuenta</h1>
      <p class="mt-2 text-[#F5F5F7]/70">
        Guarda tus partidas, sube en el ranking y colecciona logros.
      </p>
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="enviar">
      <CampoTexto
        id="usuario"
        v-model="nombreUsuario"
        etiqueta="Nombre de usuario"
        autocompletar="username"
        ayuda="De 3 a 20 letras o números."
        :error="errorNombre"
      />
      <CampoTexto
        id="contrasena"
        v-model="contrasena"
        etiqueta="Contraseña"
        tipo="password"
        autocompletar="new-password"
        ayuda="Mínimo 8 caracteres, con letras y números."
        :error="errorContrasena"
      />

      <p
        v-if="errorGeneral"
        role="alert"
        class="rounded-lg bg-[#E63946]/15 px-3 py-2 text-sm text-[#E63946]"
      >
        {{ errorGeneral }}
      </p>

      <BotonBase tipo="submit" bloque :cargando="enviando">Crear cuenta</BotonBase>
    </form>

    <p class="text-center text-sm text-[#F5F5F7]/70">
      ¿Ya tienes cuenta?
      <RouterLink to="/login" class="font-semibold text-[#F4B400] hover:underline"
        >Inicia sesión</RouterLink
      >
    </p>
  </div>
</template>
