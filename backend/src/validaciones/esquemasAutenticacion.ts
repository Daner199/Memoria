// Reglas de validación con zod para registro e inicio de sesión, con mensajes en español.
// Si un dato no cumple, validar() lanza un ErrorApp 400 con el primer mensaje.
import { z } from 'zod'
import { ErrorApp } from '../servicios/errorApp.js'

export const esquemaRegistro = z.object({
  nombreUsuario: z
    .string({ error: 'El nombre de usuario es obligatorio.' })
    .regex(/^[A-Za-z0-9]{3,20}$/, {
      error: 'El nombre de usuario debe tener de 3 a 20 letras o números, sin espacios.',
    }),
  contrasena: z
    .string({ error: 'La contraseña es obligatoria.' })
    .min(8, { error: 'La contraseña debe tener al menos 8 caracteres.' })
    .max(72, { error: 'La contraseña es demasiado larga (máximo 72 caracteres).' })
    .regex(/[A-Za-z]/, { error: 'La contraseña debe tener al menos una letra.' })
    .regex(/[0-9]/, { error: 'La contraseña debe tener al menos un número.' }),
})

export const esquemaInicioSesion = z.object({
  nombreUsuario: z
    .string({ error: 'Escribe tu nombre de usuario.' })
    .min(1, { error: 'Escribe tu nombre de usuario.' }),
  contrasena: z
    .string({ error: 'Escribe tu contraseña.' })
    .min(1, { error: 'Escribe tu contraseña.' }),
})

/** Valida los datos con un esquema zod. Si falla, lanza ErrorApp 400 con el primer mensaje. */
export function validar<T extends z.ZodType>(esquema: T, datos: unknown): z.output<T> {
  const resultado = esquema.safeParse(datos)
  if (!resultado.success) {
    throw new ErrorApp(400, resultado.error.issues[0]?.message ?? 'Los datos no son válidos.')
  }
  return resultado.data
}
