// Error con código HTTP y mensaje en español. Los servicios lo lanzan y manejarErrores lo responde.
export class ErrorApp extends Error {
  readonly estado: number

  constructor(estado: number, mensaje: string) {
    super(mensaje)
    this.name = 'ErrorApp'
    this.estado = estado
  }
}
