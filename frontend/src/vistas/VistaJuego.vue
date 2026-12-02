<!-- Pantalla de juego: HUD arriba, tablero de Phaser en el centro. Carga el tema, monta el juego, escucha los eventos
     y, al ganar, guarda la partida en el servidor, muestra los logros nuevos y pasa al resultado. -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BotonBase from '../componentes/ui/BotonBase.vue'
import Cargando from '../componentes/ui/Cargando.vue'
import EstadoVacio from '../componentes/ui/EstadoVacio.vue'
import HudJuego from '../componentes/juego/HudJuego.vue'
import ModalPausa from '../componentes/juego/ModalPausa.vue'
import { useJuegoStore } from '../almacen/juegoStore'
import { usarNotificaciones } from '../composables/usarNotificaciones'
import { usarSonido } from '../composables/usarSonido'
import { usarMusica } from '../composables/usarMusica'
import { usarTemporizador } from '../composables/usarTemporizador'
import type { EventosJuego } from '../juego/eventos'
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

function prepararMarcador(): void {
  if (!tema.value || !dificultad.value) return
  juego.prepararPartida({
    codigoTema: tema.value.codigo,
    nombreTema: tema.value.nombre,
    codigoDificultad: dificultad.value.codigo,
    totalPares: dificultad.value.pares,
  })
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
  })

  desuscripciones = [
    controlador.canal.on('card-flipped', (datos) => {
      juego.actualizarMarcador(datos)
    }),
    controlador.canal.on('pair-found', (datos) => {
      // pair-found no trae los intentos: conservamos el número que ya mostramos.
      juego.actualizarMarcador({ intentos: juego.intentos, racha: datos.racha, pares: datos.pares })
    }),
    controlador.canal.on('game-won', (datos) => {
      void terminarPartida(datos)
    }),
  ]

  prepararMarcador()
  temporizador.reiniciar()
  temporizador.iniciar()
  pausada.value = false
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

    fase.value = 'jugando'
    await nextTick()
    montar()
  } catch (error) {
    fase.value = 'error'
    mensajeError.value =
      error instanceof ErrorApi ? error.message : 'No se pudo preparar la partida.'
  }
}

/** Al ganar: pausa el tiempo, envía la partida al servidor y muestra los logros que se desbloquearon. */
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
  }
  fase.value = 'guardando'
  await enviarPartida()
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

function pausar(): void {
  if (fase.value !== 'jugando' || pausada.value) return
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
  controlador?.reiniciar()
  prepararMarcador()
  temporizador.reiniciar()
  temporizador.iniciar()
  pausada.value = false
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
      @volver="salir"
      @pausar="pausar"
      @reiniciar="reiniciar"
      @alternar-sonido="alternarSonido"
      @alternar-musica="alternarMusica"
    />

    <div class="relative flex flex-1 items-center justify-center p-2 md:p-4">
      <div
        ref="contenedor"
        aria-label="Tablero de memoria"
        class="aspect-[900/640] w-full max-w-5xl overflow-hidden rounded-2xl bg-fondo shadow-2xl"
        :class="fase === 'jugando' || fase === 'guardando' ? '' : 'invisible'"
      ></div>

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
  </div>
</template>
