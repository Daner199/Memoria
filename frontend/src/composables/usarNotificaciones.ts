// Cola de avisos (toasts) compartida por toda la app. Los logros nuevos, errores y confirmaciones pasan por aquí.
import { readonly, ref } from 'vue'

export type TipoAviso = 'exito' | 'error' | 'info' | 'logro'

export interface Aviso {
  id: number
  tipo: TipoAviso
  titulo: string
  texto?: string
}

const DURACION_POR_DEFECTO_MS = 4000
const avisos = ref<Aviso[]>([])
let siguienteId = 1

export function usarNotificaciones() {
  function cerrar(id: number): void {
    avisos.value = avisos.value.filter((aviso) => aviso.id !== id)
  }

  /** Muestra un aviso que se cierra solo después de un tiempo. Devuelve su id. */
  function mostrar(datos: Omit<Aviso, 'id'>, duracionMs = DURACION_POR_DEFECTO_MS): number {
    const id = siguienteId
    siguienteId += 1
    avisos.value = [...avisos.value, { ...datos, id }]
    window.setTimeout(() => cerrar(id), duracionMs)
    return id
  }

  return { avisos: readonly(avisos), mostrar, cerrar }
}
