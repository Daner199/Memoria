# Memoria Viva

Juego de memoria de cartas con imágenes de **Genérico** y **Bolivia**. Hay tres dificultades,
logros, ranking y guardado de partidas.

## Tecnologías

- **Frontend:** Vue 3, Vite, TypeScript, Phaser 3, Pinia, Vue Router, Tailwind CSS, Vitest
- **Backend:** Node.js, Express, TypeScript, PostgreSQL 16 (con `pg`), bcrypt, JWT, zod

## Instalación

1. Instala Node.js 20 o más nuevo y PostgreSQL 16.
2. Instala las dependencias en las dos carpetas:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```
3. En `backend/`, copia `.env.ejemplo` como `.env` y completa los valores.

## Cómo ejecutar

En dos terminales:

```bash
# Terminal 1: backend (http://localhost:3000)
cd backend && npm run dev

# Terminal 2: frontend (http://localhost:5173)
cd frontend && npm run dev
```

Comprobación rápida del backend: `GET http://localhost:3000/api/salud` debe responder `{ "estado": "ok" }`.

## Cómo probar

```bash
cd frontend && npm run test    # pruebas de la lógica del juego (Vitest)
cd frontend && npm run lint    # revisión de código con ESLint
cd backend && npm run lint
```

## Estructura

```
memoria-cartas/
├── CLAUDE.md          instrucciones del proyecto
├── IMAGENES.md        lista de imágenes y sonidos
├── frontend/          aplicación Vue + Phaser
└── backend/           API con Express y PostgreSQL
```

## Capturas

(Se agregarán al terminar el proyecto.)
