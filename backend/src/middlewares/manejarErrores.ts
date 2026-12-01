// Manejador de errores de Express: responde siempre JSON con un mensaje en español.
// Los ErrorApp se responden con su código; los errores inesperados se registran y dan 500.
import type { NextFunction, Request, Response } from 'express'
import { ErrorApp } from '../servicios/errorApp.js'

function esJsonInvalido(error: unknown): boolean {
  // body-parser lanza un SyntaxError con status 400 cuando el cuerpo no es JSON válido.
  return error instanceof SyntaxError && 'status' in error && error.status === 400
}

export function manejarErrores(
  error: unknown,
  _peticion: Request,
  respuesta: Response,
  _siguiente: NextFunction,
): void {
  if (error instanceof ErrorApp) {
    respuesta.status(error.estado).json({ mensaje: error.message })
    return
  }

  if (esJsonInvalido(error)) {
    respuesta.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido.' })
    return
  }

  console.error('Error inesperado:', error)
  respuesta.status(500).json({ mensaje: 'Ocurrió un error en el servidor.' })
}
