# Memoria Viva

Juego de memoria de cartas con imágenes de **Genérico** y **Bolivia**. Hay tres dificultades,
logros, ranking y guardado de partidas.

## Tecnologías

- **Frontend:** Vue 3, Vite, TypeScript, Phaser 3, Pinia, Vue Router, Tailwind CSS, Vitest
- **Backend:** Node.js, Express, TypeScript, PostgreSQL 16 (con `pg`), bcrypt, JWT, zod

## Instalación

1. Instala Node.js 20 o más nuevo y PostgreSQL 16.
2. Desde la raíz del proyecto, instala todas las dependencias con un solo comando:
   ```bash
   npm run instalar
   ```
3. En `backend/`, copia `.env.ejemplo` como `.env` y completa los valores.
4. En PostgreSQL, crea la base `memoria_viva` y ejecuta en orden `backend/bd/01_esquema.sql`, `02_datos_iniciales.sql` y `03_vistas.sql`.
   Si la base ya existía antes del Módulo 5, ejecuta también `backend/bd/04_usuario_sin_mayusculas.sql`.

## Cómo ejecutar

Desde la raíz, un solo comando compila `shared/` y levanta backend y frontend a la vez:

```bash
npm run dev
```

- Backend: http://localhost:3000 (comprobación: `GET /api/salud` responde `{ "estado": "ok" }`)
- Frontend: http://localhost:5173

Para trabajar con una sola parte, también puedes usar `cd backend && npm run dev` o `cd frontend && npm run dev`.
Si cambias la lógica de `shared/`, vuelve a compilarla con `npm run compilar:shared`.

## Cómo probar

```bash
cd frontend && npm run test    # pruebas de la lógica del juego (Vitest)
cd frontend && npm run lint    # revisión de código con ESLint
cd backend && npm run lint
# Prueba de precisión de clics en Phaser (requiere backend y frontend encendidos: npm run dev)
cd frontend && npm run test:clics
```

## Estructura

```
memoria-cartas/
├── CLAUDE.md          instrucciones del proyecto
├── IMAGENES.md        lista de imágenes y sonidos
├── shared/            lógica pura del juego (puntaje, logros, tablero), usada por frontend y backend
├── frontend/          aplicación Vue + Phaser
└── backend/           API con Express y PostgreSQL
```

## Capturas

(Se agregarán al terminar el proyecto.)
