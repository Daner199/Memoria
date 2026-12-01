// Amplía el tipo Request de Express para que el middleware verificarSesion guarde req.usuario.
// Solo define tipos; no se ejecuta nada al importarlo.
import type { UsuarioSesion } from './usuario.js'

declare module 'express-serve-static-core' {
  interface Request {
    usuario?: UsuarioSesion
  }
}
