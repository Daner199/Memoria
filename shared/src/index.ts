// Punto de entrada de @memoria-viva/juego: exporta la lógica y los tipos que usan frontend y backend.
// Solo reexporta; aquí no hay lógica.
export type * from './tipos/juego.js'

export { generarTablero } from './juego/logica/generarTablero.js'
export {
  TIEMPO_OCULTAR_MS,
  crearEstadoJuego,
  ocultarCartasFalladas,
  voltearCarta,
} from './juego/logica/reglasPares.js'
export { RANGOS, calcularRango, siguienteRango, type Rango } from './juego/logica/rangos.js'
export {
  crearAzarConSemilla,
  retoDelDia,
  semillaDelDia,
  type RetoDiario,
} from './juego/logica/reto.js'
export {
  calcularEstrellas,
  calcularPuntaje,
  type DatosPuntaje,
} from './juego/logica/calcularPuntaje.js'
export {
  TEMAS_BOLIVIA,
  TEMAS_GENERICOS,
  TODOS_LOS_TEMAS,
  evaluarLogros,
  type CodigoLogro,
  type HistorialJugador,
  type ResultadoPartida,
} from './juego/logica/evaluarLogros.js'
export {
  DEPARTAMENTO_DE_LUGAR,
  DEPARTAMENTOS,
  departamentosDelPasaporte,
  type DepartamentoPasaporte,
} from './juego/logica/pasaporte.js'
export { revelarPar } from './juego/logica/reglasPares.js'
export { COSTO_PISTA, COSTO_VISTAZO } from './juego/logica/calcularPuntaje.js'
export {
  resultadoDuelo,
  siguienteTurno,
  type Jugador,
  type ResultadoDuelo,
} from './juego/logica/duelo.js'
