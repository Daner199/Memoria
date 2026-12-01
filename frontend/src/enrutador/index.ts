// Enrutador de Vue Router. Cada ruta indica su layout en meta.layout y si necesita sesión (meta.requiereSesion).
// El guardia de navegación pregunta al servidor si hay sesión la primera vez y redirige según corresponda.
import { createRouter, createWebHistory } from 'vue-router'
import { useSesionStore } from '../almacen/sesionStore'

declare module 'vue-router' {
  interface RouteMeta {
    layout?: 'autenticacion' | 'principal' | 'juego'
    requiereSesion?: boolean
    /** 'fundido' no usa desplazamiento (necesario en la pantalla de juego). */
    transicion?: 'pagina' | 'fundido'
  }
}

const enrutador = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/inicio' },
    {
      path: '/login',
      name: 'login',
      component: () => import('../vistas/VistaLogin.vue'),
      meta: { layout: 'autenticacion' },
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('../vistas/VistaRegistro.vue'),
      meta: { layout: 'autenticacion' },
    },
    {
      path: '/inicio',
      name: 'inicio',
      component: () => import('../vistas/VistaInicio.vue'),
      meta: { layout: 'principal', requiereSesion: true },
    },
    {
      path: '/jugar',
      name: 'jugar',
      component: () => import('../vistas/VistaElegirTema.vue'),
      meta: { layout: 'principal', requiereSesion: true },
    },
    {
      path: '/jugar/:tema/:dificultad',
      name: 'juego',
      component: () => import('../vistas/VistaJuego.vue'),
      meta: { layout: 'juego', requiereSesion: true, transicion: 'fundido' },
    },
    {
      path: '/resultado',
      name: 'resultado',
      component: () => import('../vistas/VistaResultado.vue'),
      meta: { layout: 'principal', requiereSesion: true },
    },
    {
      path: '/ranking',
      name: 'ranking',
      component: () => import('../vistas/VistaRanking.vue'),
      meta: { layout: 'principal' },
    },
    {
      path: '/perfil',
      name: 'perfil',
      component: () => import('../vistas/VistaPerfil.vue'),
      meta: { layout: 'principal', requiereSesion: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'noEncontrada',
      component: () => import('../vistas/VistaNoEncontrada.vue'),
      meta: { layout: 'principal' },
    },
  ],
})

enrutador.beforeEach(async (destino) => {
  const sesion = useSesionStore()
  if (!sesion.cargada) {
    await sesion.cargarSesion()
  }

  if (destino.meta.requiereSesion && !sesion.estaConectado) {
    return { name: 'login', query: { redirect: destino.fullPath } }
  }
  if ((destino.name === 'login' || destino.name === 'registro') && sesion.estaConectado) {
    return { name: 'inicio' }
  }
  return true
})

export default enrutador
