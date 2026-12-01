<!-- Pantalla de inicio de sesión (lado derecho del layout de autenticación). Al entrar, vuelve a la página pedida o a Inicio. -->
<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import CampoTexto from '../componentes/ui/CampoTexto.vue'
import { useSesionStore } from '../almacen/sesionStore'
import { ErrorApi } from '../servicios/api'

const sesion = useSesionStore()
const router = useRouter()
const ruta = useRoute()

const nombreUsuario = ref('')
const contrasena = ref('')
const enviando = ref(false)
const errorGeneral = ref('')

async function enviar(): Promise<void> {
  errorGeneral.value = ''
  if (!nombreUsuario.value.trim() || !contrasena.value) {
    errorGeneral.value = 'Escribe tu nombre de usuario y tu contraseña.'
    return
  }

  enviando.value = true
  try {
    await sesion.iniciarSesion(nombreUsuario.value.trim(), contrasena.value)
    const destino = typeof ruta.query.redirect === 'string' ? ruta.query.redirect : '/inicio'
    await router.push(destino)
  } catch (error) {
    errorGeneral.value = error instanceof ErrorApi ? error.message : 'No se pudo iniciar sesión.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-3xl font-extrabold">Bienvenido de nuevo</h1>
      <p class="mt-2 text-[#F5F5F7]/70">Inicia sesión para seguir tu historial y tus logros.</p>
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="enviar">
      <CampoTexto
        id="usuario"
        v-model="nombreUsuario"
        etiqueta="Nombre de usuario"
        autocompletar="username"
      />
      <CampoTexto
        id="contrasena"
        v-model="contrasena"
        etiqueta="Contraseña"
        tipo="password"
        autocompletar="current-password"
      />

      <p
        v-if="errorGeneral"
        role="alert"
        class="rounded-lg bg-[#E63946]/15 px-3 py-2 text-sm text-[#E63946]"
      >
        {{ errorGeneral }}
      </p>

      <BotonBase tipo="submit" bloque :cargando="enviando">Entrar</BotonBase>
    </form>

    <p class="text-center text-sm text-[#F5F5F7]/70">
      ¿Aún no tienes cuenta?
      <RouterLink to="/registro" class="font-semibold text-[#F4B400] hover:underline"
        >Regístrate</RouterLink
      >
    </p>
  </div>
</template>
