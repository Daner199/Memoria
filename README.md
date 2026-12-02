# Memoria Viva

Un juego de memoria con cartas de **animales, frutas, espacio** y de **Bolivia** (fauna, lugares y comida).
Tiene tres niveles de dificultad, logros, ranking y tu historial de partidas. ¡A ver quién tiene mejor memoria!

## Qué usa

- **Frontend:** Vue 3, Vite, TypeScript, Phaser 4 (el tablero), Pinia, Vue Router, Tailwind CSS, Tabler Icons y Vitest
- **Backend:** Node.js, Express, TypeScript, PostgreSQL 16 (con `pg`), bcrypt, JWT y zod
- **Compartido:** `shared/` tiene la lógica del juego (puntaje, estrellas, logros y tablero). Frontend y backend la usan igual, sin copiarla

## Instalación

1. Ten instalado Node.js 20 o más nuevo, y PostgreSQL 16.
2. Desde la raíz del proyecto, instala todo de una vez:
   ```bash
   npm run instalar
   ```
3. En `backend/`, copia `.env.ejemplo` como `.env` y pon tus datos (usuario, contraseña y el secreto del JWT).
4. En PostgreSQL crea la base `memoria_viva` y ejecuta en orden `backend/bd/01_esquema.sql`, `02_datos_iniciales.sql` y `03_vistas.sql`.
   Si la base ya existía antes del Módulo 5, ejecuta también `backend/bd/04_usuario_sin_mayusculas.sql`.

## Cómo jugar en tu compu

```bash
npm run dev
```

Con ese solo comando se compila `shared/` y se levantan el backend y el frontend a la vez:

- Juego: http://localhost:5173
- Backend: http://localhost:3000 (si `GET /api/salud` responde `{ "estado": "ok" }`, todo bien)

Si solo quieres trabajar con una parte, usa `cd backend && npm run dev` o `cd frontend && npm run dev`.
Cuando cambies algo de `shared/`, vuelve a compilarlo con `npm run compilar:shared`.

## Imágenes, sonidos y música

Las imágenes, los sonidos y la música van en `frontend/public/assets/`, con los nombres exactos de `IMAGENES.md`.
Para ver qué te falta, corre:

```bash
npm run verificar:imagenes
```

Si todavía no hay archivos de audio, el juego funciona igual: suenan tonos generados y no hay música. Sin errores, prometido.

### Cómo cargar las fotos de los temas

1. Pon tus fotos (jpg, png o webp, del tamaño que sea) en la carpeta del tema dentro de `imagenes-originales/`.
   Por ejemplo: `imagenes-originales/animales/leon.jpg`. Las carpetas son `animales`, `frutas`, `espacio`, `fauna_bolivia`, `lugares_bolivia` y `comida_bolivia`.
2. Ponle al archivo el nombre que quieras, con mayúsculas, tildes o espacios: `León.png`, `Salar de Uyuni.jpg` o `Cóndor andino.jpg` sirven.
   El comando lo busca en `IMAGENES.md` (en la columna "Archivo" y en la columna "Nombre") y lo guarda con el nombre oficial en minúsculas (`leon.webp`, `salar_uyuni.webp`, `condor.webp`).
   Si una foto no coincide con ninguno de los dos nombres, no se guarda y el comando te la avisa.
3. Corre:
   ```bash
   npm run procesar:imagenes
   ```
   El comando recorta cada foto cuadrada desde el centro, la deja en 512×512, la pasa a WebP (calidad 80) y la guarda en `frontend/public/assets/temas/<tema>/`.
   Al final te dice qué imágenes siguen faltando, tema por tema.

Las fotos originales no se suben a Git (la carpeta `imagenes-originales/` está en `.gitignore`), así que puedes dejarlas ahí sin miedo.

## Cómo probar

```bash
cd frontend && npm run test          # pruebas de la lógica del juego (Vitest)
cd frontend && npm run lint          # revisión de código con ESLint
cd backend && npm run lint

# Pruebas en Edge (con backend y frontend encendidos: npm run dev)
cd frontend && npm run test:clics       # que el clic caiga en la carta correcta (zoom 100, 125 y 150 %, scroll, etc.)
cd frontend && npm run test:responsive  # que todo quepa en celular (375 px), tablet y PC, sin scroll horizontal
```

Las pruebas de clics y de diseño dejan sus capturas en `frontend/pruebas/e2e/capturas/` (esa carpeta no se sube a Git).

## Estructura

```
memoria-cartas/
├── CLAUDE.md          instrucciones del proyecto
├── IMAGENES.md        lista de imágenes, sonidos y música
├── shared/            lógica del juego compartida (puntaje, logros, tablero)
├── frontend/          la app en Vue y el juego en Phaser
└── backend/           la API con Express y PostgreSQL
```

## Capturas

(Se agregarán al terminar el proyecto.)
