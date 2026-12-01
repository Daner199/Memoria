// Estado de la sesión: quién está conectado. Se consulta una vez al arrancar (cargarSesion) y en cada login/logout.
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { apiAuth } from '../servicios/api'
import type { UsuarioSesion } from '../tipos/api'

export const useSesionStore = defineStore('sesion', () => {
  const usuario = ref<UsuarioSesion | null>(null)
  const cargada = ref(false)
  const estaConectado = computed(() => usuario.value !== null)

  /** Pregunta al servidor si hay sesión. Si no la hay o falla, queda como desconectado. */
  async function cargarSesion(): Promise<void> {
    try {
      const respuesta = await apiAuth.usuarioActual()
      usuario.value = respuesta.usuario
    } catch {
      usuario.value = null
    } finally {
      cargada.value = true
    }
  }

  async function iniciarSesion(nombreUsuario: string, contrasena: string): Promise<void> {
    const respuesta = await apiAuth.iniciarSesion(nombreUsuario, contrasena)
    usuario.value = respuesta.usuario
    cargada.value = true
  }

  async function registrar(nombreUsuario: string, contrasena: string): Promise<void> {
    const respuesta = await apiAuth.registrar(nombreUsuario, contrasena)
    usuario.value = respuesta.usuario
    cargada.value = true
  }

  /** Cierra la sesión en el servidor. Aunque falle la red, el navegador queda desconectado. */
  async function cerrarSesion(): Promise<void> {
    try {
      await apiAuth.cerrarSesion()
    } finally {
      usuario.value = null
    }
  }

  return { usuario, cargada, estaConectado, cargarSesion, iniciarSesion, registrar, cerrarSesion }
})
