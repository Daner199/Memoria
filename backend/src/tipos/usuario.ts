// Datos del usuario conectado que se guardan en la sesión y se devuelven al frontend.
// Nunca incluye la contraseña ni su hash.
export interface UsuarioSesion {
  id: number
  nombreUsuario: string
}
