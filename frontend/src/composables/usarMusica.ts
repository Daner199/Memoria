// Control de la música de fondo para la interfaz: encender/apagar, separado del botón de efectos.
import { readonly } from 'vue'
import { alternarMusica, musicaSilenciada } from '../audio/musica'

export function usarMusica() {
  return { silenciada: readonly(musicaSilenciada), alternar: alternarMusica }
}
