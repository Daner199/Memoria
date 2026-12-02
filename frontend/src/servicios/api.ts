// Cliente de la API: una sola función para todas las peticiones, con cookies de sesión y errores en español.
// Las rutas empiezan con /api; en desarrollo Vite las envía al backend (ver vite.config.ts).
import type {
  CategoriaApi,
  DatosPartidaEnvio,
  DificultadApi,
  FilaRankingApi,
  LogroApi,
  PartidaHistorialApi,
  ProgresoApi,
  RespuestaGuardarPartida,
  RetoApi,
  UsuarioSesion,
} from '../tipos/api'

export class ErrorApi extends Error {
  readonly estado: number

  constructor(mensaje: string, estado: number) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.estado = estado
  }
}

interface OpcionesPeticion {
  metodo?: 'GET' | 'POST'
  cuerpo?: unknown
}

function mensajeDeRespuesta(datos: unknown): string | null {
  if (
    datos &&
    typeof datos === 'object' &&
    'mensaje' in datos &&
    typeof datos.mensaje === 'string'
  ) {
    return datos.mensaje
  }
  return null
}

async function pedir<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const conCuerpo = opciones.cuerpo !== undefined
  let respuesta: Response
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: opciones.metodo ?? 'GET',
      credentials: 'include',
      headers: conCuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: conCuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
    })
  } catch {
    throw new ErrorApi('No hay conexión con el servidor. Revisa que esté encendido.', 0)
  }

  const datos: unknown = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    throw new ErrorApi(
      mensajeDeRespuesta(datos) ?? 'No se pudo completar la acción.',
      respuesta.status,
    )
  }
  return datos as T
}

export const apiAuth = {
  registrar: (nombreUsuario: string, contrasena: string) =>
    pedir<{ usuario: UsuarioSesion }>('/auth/registro', {
      metodo: 'POST',
      cuerpo: { nombreUsuario, contrasena },
    }),
  iniciarSesion: (nombreUsuario: string, contrasena: string) =>
    pedir<{ usuario: UsuarioSesion }>('/auth/login', {
      metodo: 'POST',
      cuerpo: { nombreUsuario, contrasena },
    }),
  cerrarSesion: () => pedir<{ mensaje: string }>('/auth/salir', { metodo: 'POST' }),
  usuarioActual: () => pedir<{ usuario: UsuarioSesion }>('/auth/yo'),
}

export const apiJuego = {
  temas: () => pedir<{ categorias: CategoriaApi[] }>('/temas'),
  dificultades: () => pedir<{ dificultades: DificultadApi[] }>('/dificultades'),
  guardarPartida: (datos: DatosPartidaEnvio) =>
    pedir<RespuestaGuardarPartida>('/partidas', { metodo: 'POST', cuerpo: datos }),
  historial: () => pedir<{ partidas: PartidaHistorialApi[] }>('/partidas/mias'),
  ranking: (codigoTema: string, codigoDificultad: string) =>
    pedir<{ ranking: FilaRankingApi[] }>(
      `/ranking?${new URLSearchParams({ tema: codigoTema, dificultad: codigoDificultad }).toString()}`,
    ),
  logros: () => pedir<{ logros: LogroApi[] }>('/logros/mios'),
  progreso: () => pedir<{ progreso: ProgresoApi }>('/progreso/mio'),
  retoHoy: () => pedir<{ reto: RetoApi }>('/reto/hoy'),
  rankingDiario: (fecha?: string) =>
    pedir<{ fecha: string; ranking: FilaRankingApi[] }>(
      fecha ? `/ranking/diario?fecha=${fecha}` : '/ranking/diario',
    ),
}
