<!-- Pantalla de juego: HUD arriba, tablero de Phaser en el centro. Carga el tema, monta el juego, escucha los eventos
     y, al ganar, guarda la partida en el servidor, muestra los logros nuevos y pasa al resultado.
     En el duelo local no se guarda nada: al final se muestra quién ganó. -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resultadoDuelo } from '@memoria-viva/juego'
import BotonBase from '../componentes/ui/BotonBase.vue'
import Cargando from '../componentes/ui/Cargando.vue'
import EstadoVacio from '../componentes/ui/EstadoVacio.vue'
import Modal from '../componentes/ui/Modal.vue'
import HudJuego from '../componentes/juego/HudJuego.vue'
import ModalPausa from '../componentes/juego/ModalPausa.vue'
import { useJuegoStore } from '../almacen/juegoStore'
import { usarNotificaciones } from '../composables/usarNotificaciones'
import { usarSonido } from '../composables/usarSonido'
import { usarMusica } from '../composables/usarMusica'
import { usarTemporizador } from '../composables/usarTemporizador'
import type { EventosJuego } from '../juego/eventos'
import { reproducirSonido } from '../juego/sonidos'
import { montarJuego, type ControladorJuego } from '../juego/montarJuego'
import { apiJuego, ErrorApi } from '../servicios/api'
import type { DatosPartidaEnvio, DificultadApi, TemaApi } from '../tipos/api'

const ruta = useRoute()
const router = useRouter()
const juego = useJuegoStore()
const { mostrar } = usarNotificaciones()
const { silenciado, alternar: alternarSonido } = usarSonido()
const { silenciada: musicaSilenciada, alternar: alternarMusica } = usarMusica()
const temporizador = usarTemporizador()
const tiempo = temporizador.formato

type Fase = 'cargando' | 'jugando' | 'guardando' | 'error'

const fase = ref<Fase>('cargando')
const mensajeError = ref('')
const pausada = ref(false)
const contenedor = ref<HTMLElement | null>(null)
const tema = ref<TemaApi | null>(null)
const dificultad = ref<DificultadApi | null>(null)

let controlador: ControladorJuego | null = null
let desuscripciones: Array<() => void> = []
let datosPendientes: DatosPartidaEnvio | null = null

const codigoTema = computed(() => String(ruta.params.tema))
const codigoDificultad = computed(() => String(ruta.params.dificultad))
/** Reto diario: la misma partida para todos, una vez al día (ruta /jugar/:tema/:dificultad?reto=1). */
const esReto = computed(() => ruta.query.reto === '1')
/** Duelo local: dos jugadores por turnos (ruta ...?duelo=1). No se guarda ni entra al ranking. */
const esDuelo = computed(() => ruta.query.duelo === '1')
/** Semilla del tablero del reto (undefined en partidas normales). */
let semilla: number | undefined
/** Ids de las imágenes encontradas en esta partida (para el álbum). */
const imagenesEncontradas: number[] = []

/** Poderes: una vez por partida cada uno (0 = sin usar, 1 = ya usado). No aparecen en el duelo. */
const usosVistazo = ref(0)
const usosPista = ref(0)
const poderesActivos = computed(() => !esDuelo.value && fase.value === 'jugando' && !pausada.value)

/** Duelo: turno actual y pares de cada jugador. */
const NOMBRES_JUGADORES = ['Jugador 1', 'Jugador 2'] as const
const turnoDuelo = ref<1 | 2>(1)
const paresDuelo = ref<[number, number]>([0, 0])
const resultadoFinal = ref<ReturnType<typeof resultadoDuelo> | null>(null)

function prepararMarcador(): void {
  if (!tema.value || !dificultad.value) return
  juego.prepararPartida({
    codigoTema: tema.value.codigo,
    nombreTema: tema.value.nombre,
    codigoDificultad: dificultad.value.codigo,
    totalPares: dificultad.value.pares,
  })
}

/** Cuenta 3-2-1 antes de empezar: no se admiten clics hasta que termina y entonces arranca el reloj. */
const cuenta = ref<string | null>(null)
let timersCuenta: number[] = []

function cancelarCuenta(): void {
  timersCuenta.forEach((timer) => window.clearTimeout(timer))
  timersCuenta = []
  cuenta.value = null
  controlador?.cuentaRegresiva(false)
}

function iniciarCuenta(): void {
  cancelarCuenta()
  controlador?.cuentaRegresiva(true)
  const pasos = ['3', '2', '1', '¡Ya!']
  pasos.forEach((texto, indice) => {
    timersCuenta.push(
      window.setTimeout(() => {
        cuenta.value = texto
        reproducirSonido('clic')
      }, indice * 800),
    )
  })
  timersCuenta.push(
    window.setTimeout(() => {
      cuenta.value = null
      timersCuenta = []
      controlador?.cuentaRegresiva(false)
      temporizador.reiniciar()
      temporizador.iniciar()
    }, pasos.length * 800),
  )
}

/** Pone los poderes y el duelo como al empezar una partida. */
function prepararEstadoPartida(): void {
  usosVistazo.value = 0
  usosPista.value = 0
  turnoDuelo.value = 1
  paresDuelo.value = [0, 0]
  resultadoFinal.value = null
}

/** Crea el juego de Phaser y se suscribe a sus eventos. */
function montar(): void {
  if (!contenedor.value || !tema.value || !dificultad.value) return
  limpiarJuego()

  controlador = montarJuego({
    contenedor: contenedor.value,
    codigoTema: tema.value.codigo,
    nombreTema: tema.value.nombre,
    colorAcento: tema.value.colorAcento,
    dificultad: {
      codigo: dificultad.value.codigo,
      filas: dificultad.value.filas,
      columnas: dificultad.value.columnas,
    },
    imagenes: tema.value.imagenes,
    semilla,
    modoDuelo: esDuelo.value,
  })

  imagenesEncontradas.length = 0
  desuscripciones = [
    controlador.canal.on('card-flipped', (datos) => {
      juego.actualizarMarcador(datos)
    }),
    controlador.canal.on('pair-found', (datos) => {
      // pair-found no trae los intentos: conservamos el número que ya mostramos.
      juego.actualizarMarcador({ intentos: juego.intentos, racha: datos.racha, pares: datos.pares })
      if (!imagenesEncontradas.includes(datos.idImagen)) imagenesEncontradas.push(datos.idImagen)
    }),
    controlador.canal.on('turno-cambiado', (datos) => {
      turnoDuelo.value = datos.jugador
      paresDuelo.value = [datos.paresJugador1, datos.paresJugador2]
    }),
    controlador.canal.on('game-won', (datos) => {
      if (esDuelo.value) {
        finalizarDuelo()
      } else {
        void terminarPartida(datos)
      }
    }),
  ]

  prepararMarcador()
  temporizador.reiniciar()
  pausada.value = false
  iniciarCuenta()
}

function limpiarJuego(): void {
  desuscripciones.forEach((cancelar) => cancelar())
  desuscripciones = []
  controlador?.destruir()
  controlador = null
}

async function cargarPartida(): Promise<void> {
  fase.value = 'cargando'
  mensajeError.value = ''
  try {
    const [respuestaTemas, respuestaNiveles] = await Promise.all([
      apiJuego.temas(),
      apiJuego.dificultades(),
    ])
    const todos = respuestaTemas.categorias.flatMap((categoria) => categoria.temas)
    tema.value = todos.find((item) => item.codigo === codigoTema.value) ?? null
    dificultad.value =
      respuestaNiveles.dificultades.find((nivel) => nivel.codigo === codigoDificultad.value) ?? null

    if (!tema.value || !dificultad.value) {
      fase.value = 'error'
      mensajeError.value = 'No encontramos ese tema o esa dificultad. Elige otra vez desde el menú.'
      return
    }

    semilla = undefined
    if (esReto.value && !esDuelo.value) {
      const [respuestaReto, respuestaProgreso] = await Promise.all([
        apiJuego.retoHoy(),
        apiJuego.progreso(),
      ])
      if (
        respuestaReto.reto.codigoTema !== codigoTema.value ||
        respuestaReto.reto.codigoDificultad !== codigoDificultad.value
      ) {
        fase.value = 'error'
        mensajeError.value = 'Ese no es el reto de hoy. Entra desde el inicio para jugarlo.'
        return
      }
      if (respuestaProgreso.progreso.retoHoyJugado) {
        fase.value = 'error'
        mensajeError.value = 'Ya jugaste el reto de hoy. Mañana hay otro, o juega un tema normal.'
        return
      }
      semilla = respuestaReto.reto.semilla
    }

    prepararEstadoPartida()
    fase.value = 'jugando'
    await nextTick()
    montar()
  } catch (error) {
    fase.value = 'error'
    mensajeError.value =
      error instanceof ErrorApi ? error.message : 'No se pudo preparar la partida.'
  }
}

/** Al ganar una partida normal: pausa el tiempo, envía la partida al servidor y muestra los logros. */
async function terminarPartida(datos: EventosJuego['game-won']): Promise<void> {
  if (!tema.value || !dificultad.value) return
  temporizador.pausar()
  datosPendientes = {
    codigoTema: tema.value.codigo,
    codigoDificultad: dificultad.value.codigo,
    intentos: datos.intentos,
    paresEncontrados: datos.pares,
    tiempoSegundos: datos.tiempoSegundos,
    rachaMaxima: datos.rachaMaxima,
    esReto: esReto.value,
    imagenesEncontradas: [...imagenesEncontradas],
    usosVistazo: usosVistazo.value,
    usosPista: usosPista.value,
  }
  fase.value = 'guardando'
  await enviarPartida()
}

/** Al terminar el duelo: se calcula quién ganó y se muestra. No se guarda nada. */
function finalizarDuelo(): void {
  temporizador.pausar()
  resultadoFinal.value = resultadoDuelo(paresDuelo.value[0], paresDuelo.value[1])
}

async function enviarPartida(): Promise<void> {
  if (!datosPendientes) return
  try {
    const respuesta = await apiJuego.guardarPartida(datosPendientes)
    juego.guardarResultado(respuesta)
    for (const logro of respuesta.logrosNuevos) {
      mostrar(
        {
          tipo: 'logro',
          titulo: `¡Logro desbloqueado: ${logro.nombre}!`,
          texto: logro.descripcion,
        },
        6000,
      )
    }
    datosPendientes = null
    await router.push({ name: 'resultado' })
  } catch (error) {
    fase.value = 'error'
    mensajeError.value =
      error instanceof ErrorApi && error.estado !== 0
        ? error.message
        : 'Uy, no pudimos guardar tu partida. Revisa tu internet y dale otra vez.'
  }
}

/** Vistazo: ve todas las cartas un segundo (−30 puntos, una vez por partida). */
function usarVistazo(): void {
  if (!poderesActivos.value || usosVistazo.value > 0 || !controlador) return
  if (controlador.vistazo()) usosVistazo.value = 1
}

/** Pista: revela un par sin contar intento (−50 puntos, una vez por partida). */
function usarPista(): void {
  if (!poderesActivos.value || usosPista.value > 0 || !controlador) return
  if (controlador.pista()) usosPista.value = 1
}

function pausar(): void {
  if (fase.value !== 'jugando' || pausada.value || resultadoFinal.value || cuenta.value !== null)
    return
  controlador?.pausar()
  temporizador.pausar()
  pausada.value = true
}

function reanudar(): void {
  if (!pausada.value) return
  controlador?.reanudar()
  temporizador.reanudar()
  pausada.value = false
}

function reiniciar(): void {
  if (fase.value !== 'jugando') return
  if (esReto.value && !esDuelo.value) {
    mostrar({
      tipo: 'info',
      titulo: 'El reto no se reinicia',
      texto: 'Solo tienes un intento por día.',
    })
    return
  }
  controlador?.reiniciar()
  imagenesEncontradas.length = 0
  prepararEstadoPartida()
  prepararMarcador()
  temporizador.reiniciar()
  pausada.value = false
  iniciarCuenta()
}

function salir(): void {
  void router.push({ name: 'jugar' })
}

function reintentar(): void {
  if (datosPendientes) {
    fase.value = 'guardando'
    void enviarPartida()
  } else {
    void cargarPartida()
  }
}

onMounted(() => {
  void cargarPartida()
})

onBeforeUnmount(() => {
  cancelarCuenta()
  limpiarJuego()
  temporizador.pausar()
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <HudJuego
      v-if="tema"
      :nombre-tema="tema.nombre"
      :intentos="juego.intentos"
      :tiempo="tiempo"
      :pares="juego.pares"
      :total-pares="juego.totalPares"
      :racha="juego.racha"
      :silenciado="silenciado"
      :musica-silenciada="musicaSilenciada"
      :mostrar-poderes="!esDuelo"
      :vistazo-disponible="poderesActivos && usosVistazo === 0"
      :pista-disponible="poderesActivos && usosPista === 0"
      @volver="salir"
      @pausar="pausar"
      @reiniciar="reiniciar"
      @alternar-sonido="alternarSonido"
      @alternar-musica="alternarMusica"
      @vistazo="usarVistazo"
      @pista="usarPista"
    />

    <div
      v-if="esDuelo && fase === 'jugando'"
      class="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 bg-tarjeta/60 px-4 py-2 text-sm"
      role="status"
      aria-live="polite"
    >
      <p class="font-bold text-amarillo">Turno de {{ NOMBRES_JUGADORES[turnoDuelo - 1] }}</p>
      <p>
        {{ NOMBRES_JUGADORES[0] }}:
        <span class="font-bold tabular-nums">{{ paresDuelo[0] }}</span> pares
      </p>
      <p>
        {{ NOMBRES_JUGADORES[1] }}:
        <span class="font-bold tabular-nums">{{ paresDuelo[1] }}</span> pares
      </p>
    </div>

    <div class="relative flex flex-1 items-center justify-center p-2 md:p-4">
      <div
        ref="contenedor"
        aria-label="Tablero de memoria"
        class="aspect-[900/640] w-full max-w-5xl overflow-hidden rounded-2xl bg-fondo shadow-2xl"
        :class="fase === 'jugando' || fase === 'guardando' ? '' : 'invisible'"
      ></div>

      <!-- Cuenta 3-2-1: esta capa encima del tablero también evita que lleguen clics al canvas. -->
      <div
        v-if="cuenta"
        role="status"
        aria-live="assertive"
        class="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-fondo/40"
      >
        <span :key="cuenta" class="cuenta-numero text-8xl font-extrabold text-amarillo">{{
          cuenta
        }}</span>
      </div>

      <div v-if="fase === 'cargando'" class="absolute inset-0 flex items-center justify-center">
        <Cargando variante="spinner" />
      </div>

      <div
        v-if="fase === 'guardando'"
        class="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-fondo/75"
      >
        <Cargando variante="spinner" />
        <p class="font-semibold">Guardando tu partida…</p>
      </div>

      <div v-if="fase === 'error'" class="absolute inset-0 flex items-center justify-center p-4">
        <EstadoVacio titulo="Uy, algo se trabó" :texto="mensajeError">
          <div class="flex gap-3">
            <BotonBase @click="reintentar">Reintentar</BotonBase>
            <BotonBase variante="fantasma" @click="salir">Volver al menú</BotonBase>
          </div>
        </EstadoVacio>
      </div>
    </div>

    <ModalPausa :abierto="pausada" @reanudar="reanudar" @reiniciar="reiniciar" @salir="salir" />

    <Modal :abierto="resultadoFinal !== null" titulo="Resultado del duelo" @cerrar="salir">
      <div v-if="resultadoFinal" class="flex flex-col gap-4">
        <p class="text-2xl font-extrabold">
          <template v-if="resultadoFinal.ganador">
            ¡Gana {{ NOMBRES_JUGADORES[resultadoFinal.ganador - 1] }}!
          </template>
          <template v-else>¡Empate!</template>
        </p>
        <p class="text-texto/80 tabular-nums">
          {{ NOMBRES_JUGADORES[0] }}: {{ resultadoFinal.paresJugador1 }} pares ·
          {{ NOMBRES_JUGADORES[1] }}: {{ resultadoFinal.paresJugador2 }} pares
        </p>
        <p class="text-sm text-texto/60">El duelo no se guarda en el ranking.</p>
        <div class="flex flex-wrap gap-3">
          <BotonBase @click="reiniciar">Jugar otra vez</BotonBase>
          <BotonBase variante="fantasma" @click="salir">Volver al menú</BotonBase>
        </div>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.cuenta-numero {
  animation: pulsar-cuenta 0.8s ease-out both;
}

@keyframes pulsar-cuenta {
  from {
    transform: scale(1.6);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* Con "reducir animaciones", el número aparece sin movimiento. */
:global(html.reducir-animaciones) .cuenta-numero {
  animation: none;
}
</style>
