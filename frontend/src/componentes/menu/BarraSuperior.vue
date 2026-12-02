<!-- Barra superior del menú: logo, navegación (Inicio, Jugar, Ranking, Perfil), avatar con iniciales y botón salir. -->
<script setup lang="ts">
import {
  IconHome,
  IconLogout,
  IconMusic,
  IconMusicCancel,
  IconPlayerPlay,
  IconTrophy,
  IconUser,
} from '@tabler/icons-vue'
import { usarMusica } from '../../composables/usarMusica'
import { useRouter } from 'vue-router'
import Avatar from '../ui/Avatar.vue'
import LogoMemoria from '../ui/LogoMemoria.vue'
import { useSesionStore } from '../../almacen/sesionStore'
import { usarNotificaciones } from '../../composables/usarNotificaciones'

const sesion = useSesionStore()
const router = useRouter()
const { mostrar } = usarNotificaciones()
const { silenciada: musicaSilenciada, alternar: alternarMusica } = usarMusica()

const enlaces = [
  { ruta: '/inicio', texto: 'Inicio', icono: IconHome },
  { ruta: '/jugar', texto: 'Jugar', icono: IconPlayerPlay },
  { ruta: '/ranking', texto: 'Ranking', icono: IconTrophy },
  { ruta: '/perfil', texto: 'Perfil', icono: IconUser },
]

async function cerrarSesion(): Promise<void> {
  await sesion.cerrarSesion()
  mostrar({ tipo: 'info', titulo: 'Sesión cerrada', texto: '¡Nos vemos pronto!' })
  await router.push({ name: 'login' })
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-white/10 bg-fondo/90 backdrop-blur">
    <div
      class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6"
    >
      <RouterLink
        to="/inicio"
        class="rounded-lg focus-visible:outline-2 focus-visible:outline-amarillo"
      >
        <LogoMemoria />
      </RouterLink>

      <nav aria-label="Principal" class="flex items-center gap-1">
        <RouterLink
          v-for="enlace in enlaces"
          :key="enlace.ruta"
          :to="enlace.ruta"
          class="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-texto/80 transition hover:bg-white/10 hover:text-texto"
          active-class="bg-white/10 !text-amarillo"
        >
          <component :is="enlace.icono" :size="18" />
          <span class="hidden sm:inline">{{ enlace.texto }}</span>
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-texto/80 hover:bg-white/10 hover:text-texto"
          :aria-label="musicaSilenciada ? 'Prender la música' : 'Apagar la música'"
          :aria-pressed="musicaSilenciada"
          :title="musicaSilenciada ? 'Prender la música' : 'Apagar la música'"
          @click="alternarMusica"
        >
          <IconMusicCancel v-if="musicaSilenciada" :size="18" />
          <IconMusic v-else :size="18" />
        </button>
      </div>

      <div v-if="sesion.usuario" class="flex items-center gap-3">
        <Avatar :nombre="sesion.usuario.nombreUsuario" tamano="sm" />
        <button
          type="button"
          class="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm text-texto/80 hover:bg-white/10 hover:text-texto"
          aria-label="Cerrar sesión"
          @click="cerrarSesion"
        >
          <IconLogout :size="18" />
          <span class="hidden md:inline">Salir</span>
        </button>
      </div>
    </div>
  </header>
</template>
