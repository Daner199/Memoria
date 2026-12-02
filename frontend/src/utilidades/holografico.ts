// Efecto holográfico (Módulo 10D): guarda dónde está el puntero dentro de la tarjeta.
// El brillo lo dibuja el CSS (clase .holografico en estilos/main.css) usando estas dos variables.
export function alMoverPuntero(evento: PointerEvent): void {
  const elemento = evento.currentTarget
  if (!(elemento instanceof HTMLElement)) return
  const rect = elemento.getBoundingClientRect()
  elemento.style.setProperty('--mx', `${((evento.clientX - rect.left) / rect.width) * 100}%`)
  elemento.style.setProperty('--my', `${((evento.clientY - rect.top) / rect.height) * 100}%`)
}
