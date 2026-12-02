// Reglas de validación con zod para guardar partidas y consultar el ranking.
// Estas reglas solo revisan formas y rangos. Las reglas que dependen de la dificultad se revisan en el servicio.
import { z } from 'zod'

const codigoSimple = /^[a-z_]+$/

export const esquemaPartida = z.object({
  codigoTema: z
    .string({ error: 'Falta el tema de la partida.' })
    .regex(codigoSimple, { error: 'El tema no es válido.' }),
  codigoDificultad: z
    .string({ error: 'Falta la dificultad de la partida.' })
    .regex(codigoSimple, { error: 'La dificultad no es válida.' }),
  intentos: z
    .number({ error: 'Los intentos deben ser un número.' })
    .int({ error: 'Los intentos deben ser un número entero.' })
    .min(0, { error: 'Los intentos no pueden ser negativos.' })
    .max(500, { error: 'Demasiados intentos.' }),
  paresEncontrados: z
    .number({ error: 'Los pares encontrados deben ser un número.' })
    .int({ error: 'Los pares encontrados deben ser un número entero.' })
    .min(0, { error: 'Los pares encontrados no pueden ser negativos.' }),
  tiempoSegundos: z
    .number({ error: 'El tiempo debe ser un número.' })
    .int({ error: 'El tiempo debe ser un número entero de segundos.' })
    .min(0, { error: 'El tiempo no puede ser negativo.' })
    .max(86400, { error: 'El tiempo es demasiado largo.' }),
  rachaMaxima: z
    .number({ error: 'La racha debe ser un número.' })
    .int({ error: 'La racha debe ser un número entero.' })
    .min(0, { error: 'La racha no puede ser negativa.' }),
  usosVistazo: z
    .number({ error: 'El uso de Vistazo debe ser un número.' })
    .int({ error: 'El uso de Vistazo debe ser un número entero.' })
    .min(0)
    .max(1, { error: 'Vistazo solo se puede usar una vez por partida.' })
    .default(0),
  usosPista: z
    .number({ error: 'El uso de Pista debe ser un número.' })
    .int({ error: 'El uso de Pista debe ser un número entero.' })
    .min(0)
    .max(1, { error: 'Pista solo se puede usar una vez por partida.' })
    .default(0),
  esReto: z.boolean({ error: 'Indica si la partida es el reto del día.' }).default(false),
  imagenesEncontradas: z
    .array(
      z
        .number({ error: 'Cada imagen debe ser un número.' })
        .int({ error: 'Cada imagen debe ser un número entero.' })
        .positive({ error: 'Cada imagen debe ser un número válido.' }),
      { error: 'Las imágenes encontradas deben ser una lista.' },
    )
    .max(72, { error: 'Demasiadas imágenes encontradas.' })
    .default([]),
})

export const esquemaFechaReto = z.object({
  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'La fecha debe tener el formato AAAA-MM-DD.' })
    .optional(),
})

export const esquemaRanking = z.object({
  tema: z
    .string({ error: 'Indica el tema: ?tema=animales' })
    .regex(codigoSimple, { error: 'El tema no es válido.' }),
  dificultad: z
    .string({ error: 'Indica la dificultad: ?dificultad=facil' })
    .regex(codigoSimple, { error: 'La dificultad no es válida.' }),
})
