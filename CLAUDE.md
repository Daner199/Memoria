# Proyecto "Memoria Viva": juego de memoria de cartas

> Claude Code: este archivo explica TODO el proyecto, dividido en **9 módulos**.
> Haz **un solo módulo a la vez**. Al terminarlo, explícale al usuario qué hiciste y espera su "OK" para seguir.

---

## REGLAS PARA TODOS LOS MÓDULOS

1. **Todo en español**: variables, funciones, archivos, carpetas, comentarios y mensajes.
2. **Cada archivo empieza con un comentario corto** (2-4 líneas) que diga qué hace.
3. **TypeScript estricto** (`strict: true`), sin `any`.
4. La lógica del juego va en el paquete `shared/` (`@memoria-viva/juego`, en `shared/src/juego/logica/`) y **no usa Phaser, Vue ni Express** (es lógica pura). Frontend y backend la importan; nunca se copia.
5. Al terminar cada módulo explica, en español sencillo:
   - qué archivos creaste y para qué sirve cada uno,
   - cómo probarlo paso a paso,
   - 3 preguntas que el profesor podría hacer, con su respuesta.
6. Haz un commit de Git por módulo, por ejemplo: `feat: módulo 2 - base de datos`.

**Tecnologías:** Vue 3 + Vite + TypeScript · Phaser 4 · Pinia · Vue Router · Tailwind CSS · Vitest ·
Node.js + Express + TypeScript · PostgreSQL 16 (SQL puro con `pg`) · bcrypt · JWT · zod.

---

## MÓDULO 1: Estructura base del proyecto

**Objetivo:** dejar listo el esqueleto del proyecto, que arranque y no haga nada todavía.

**Qué hacer:**
- Crear `frontend/` (Vite + Vue 3 + TypeScript, con Pinia, Vue Router, Tailwind, Phaser y Vitest instalados).
- Crear `backend/` (Express + TypeScript, con pg, bcrypt, jsonwebtoken, zod, cors, helmet, cookie-parser y dotenv).
- Configurar ESLint y Prettier.
- Crear `.gitignore`, `backend/.env.ejemplo` y `README.md`.
- Crear todas las carpetas vacías de la estructura de abajo.

**Estructura:**
```
memoria-viva/
├── CLAUDE.md
├── IMAGENES.md
├── README.md
├── frontend/
│   ├── public/assets/
│   │   ├── temas/<codigo_tema>/     (imágenes .webp de cada tema)
│   │   ├── sonidos/
│   │   └── ui/
│   ├── src/
│   │   ├── componentes/   vistas/   enrutador/   almacen/   servicios/   tipos/   estilos/   datos/
│   │   └── juego/
│   │       ├── escenas/   entidades/   logica/
│   │       └── eventos.ts
│   └── pruebas/
└── backend/
    ├── bd/            (01_esquema.sql, 02_datos_iniciales.sql, 03_vistas.sql)
    └── src/
        ├── rutas/   controladores/   servicios/   middlewares/   validaciones/   bd/
        └── servidor.ts
```

**Listo cuando:** `npm run dev` abre una página en blanco con el título "Memoria Viva",
y el backend responde `{ "estado": "ok" }` en `GET /api/salud`.

---

## MÓDULO 2: Base de datos (PostgreSQL, en 3FN)

**Objetivo:** crear las tablas y los datos iniciales.

**Archivos:** `backend/bd/01_esquema.sql`, `02_datos_iniciales.sql`, `03_vistas.sql` y `backend/src/bd/conexion.ts`.

**Tablas:**
```
categoria      (id_categoria PK, nombre UNIQUE)                         -- 'Genérico' y 'Bolivia'
usuario        (id_usuario PK, nombre_usuario UNIQUE, contrasena_hash, fecha_registro)
tema           (id_tema PK, id_categoria FK, codigo UNIQUE, nombre, descripcion, color_acento, activo)
imagen         (id_imagen PK, id_tema FK, nombre_archivo, nombre_mostrar, dato_curioso)
dificultad     (id_dificultad PK, codigo UNIQUE, nombre, filas, columnas)
partida        (id_partida PK, id_usuario FK, id_tema FK, id_dificultad FK, intentos,
                pares_encontrados, tiempo_segundos, racha_maxima, puntaje, estrellas, completada, fecha)
logro          (id_logro PK, codigo UNIQUE, nombre, descripcion, icono)
usuario_logro  (id_usuario FK, id_logro FK, fecha_obtenido, PK(id_usuario, id_logro))
```
- Agregar `CHECK` (filas y columnas > 0, total de cartas par, estrellas de 0 a 3) e índices en `partida`.
- Vista `vista_ranking`: mejor puntaje por usuario, tema y dificultad.
- Comentar en el SQL por qué cumple 1FN, 2FN y 3FN.

**Datos iniciales:** las 3 dificultades, las 2 categorías, los 6 temas con 12 imágenes cada uno
(con nombre y dato curioso, tal como aparecen en `IMAGENES.md`) y los 7 logros del Módulo 5.

| código | filas | columnas | pares |
|---|---|---|---|
| facil | 3 | 4 | 6 |
| medio | 4 | 4 | 8 |
| dificil | 4 | 6 | 12 |

**Listo cuando:** al ejecutar los 3 archivos SQL en la base `memoria_viva` no hay errores,
y `SELECT * FROM vista_ranking;` funciona.

---

## MÓDULO 3: Lógica del juego + pruebas (lógica pura)

**Objetivo:** las reglas del juego, sin nada visual.

**Archivos:** `juego/logica/generarTablero.ts`, `reglasPares.ts`, `calcularPuntaje.ts`, `evaluarLogros.ts`;
`tipos/juego.ts`; y las pruebas en `pruebas/`.

**Regla de comparar pares:**
1. Si el tablero está bloqueado, o la carta ya está volteada o emparejada, no pasa nada.
2. **Primera carta:** se voltea y se guarda como `primeraCarta`.
3. **Segunda carta:** se voltea, se guarda, se suma 1 intento y se bloquea el tablero.
4. **Si coinciden** (mismo `idPar`): ambas pasan a `emparejada`, +1 par, +1 racha y se emite `pair-found`.
   Si ya están todos los pares, se emite `game-won`.
5. **Si no coinciden:** la racha vuelve a 0 y, después de 900 ms, ambas vuelven a `boca_abajo`.
6. Se limpian las dos cartas guardadas y se desbloquea el tablero.

**Puntaje:** `pares×100 − 10×fallos + bonus de racha (25×(racha−1)) + bonus de tiempo`; nunca menor que 0.
**Estrellas:** 3 si intentos ≤ pares×1.5 · 2 si intentos ≤ pares×2.2 · si no, 1.

**Pruebas (Vitest):**
1. Dos cartas con el mismo `idPar` forman un par.
2. Dos cartas distintas no forman par, suman 1 intento y la racha vuelve a 0.
3. El tablero fácil tiene 12 cartas y cada imagen aparece exactamente 2 veces.
4. No se puede voltear una tercera carta con el tablero bloqueado.
5. Al encontrar el último par se emite `game-won`.
6. El puntaje nunca es negativo.
7. Las estrellas se calculan bien en sus límites.

**Listo cuando:** `npm run test` muestra todas las pruebas en verde.

---

## MÓDULO 4: Backend · Usuarios (registro y login)

**Objetivo:** que el usuario pueda registrarse, iniciar sesión y salir.

| Método | Ruta | Qué hace |
|---|---|---|
| POST | /api/auth/registro | Crea el usuario (contraseña guardada con bcrypt) |
| POST | /api/auth/login | Revisa usuario y contraseña y entrega un JWT en una cookie httpOnly |
| POST | /api/auth/salir | Borra la cookie |
| GET | /api/auth/yo | Devuelve el usuario conectado |

- Usuario: 3 a 20 letras o números. Contraseña: mínimo 8 caracteres, con letras y números (validar con zod).
- Middleware `verificarSesion.ts` para proteger rutas y `manejarErrores.ts` para responder errores en español.

**Listo cuando:** se puede probar registro, login y `/yo` desde Thunder Client o Postman.

---

## MÓDULO 5: Backend · Temas, partidas, ranking y logros

| Método | Ruta | Qué hace |
|---|---|---|
| GET | /api/temas | Temas activos agrupados por categoría, con sus imágenes |
| GET | /api/dificultades | Lista de dificultades |
| POST | /api/partidas | Guarda una partida (el servidor **recalcula** el puntaje para evitar trampas) |
| GET | /api/partidas/mias | Historial del usuario |
| GET | /api/ranking?tema=&dificultad= | Top 10 |
| GET | /api/logros/mios | Logros del usuario |

**Logros:**
| código | nombre | condición |
|---|---|---|
| primera_victoria | Primer paso | Ganar la primera partida |
| memoria_perfecta | Memoria perfecta | Ganar con intentos = pares |
| relampago | Relámpago | Ganar en fácil en menos de 30 s |
| racha_5 | Imparable | Lograr una racha de 5 |
| maestro | Maestro | Ganar en difícil |
| explorador | Explorador | Ganar en los 6 temas |
| orgullo_boliviano | Orgullo boliviano | Ganar en los 3 temas bolivianos |

**Listo cuando:** al guardar una partida se actualizan el ranking y los logros.

---

## MÓDULO 6: Juego en Phaser (tablero y animaciones)

**Objetivo:** el tablero jugable.

**Archivos:** `juego/escenas/EscenaBoot.ts` (carga con barra de progreso), `EscenaTablero.ts` y `EscenaResultado.ts`;
`juego/entidades/Carta.ts` y `Tablero.ts`; `juego/eventos.ts`; `juego/configuracionPhaser.ts`.

**Qué hacer:**
- Phaser **solo dibuja y anima**. Las reglas se toman del Módulo 3.
- Reverso de la carta con un **patrón de aguayo** en SVG (rombos y franjas).
- Animaciones: las cartas se reparten volando, giran en 3D (escala X), brillan al hacer un par,
  tiemblan al fallar y sale confeti al ganar.
- Al hacer un par se muestra un globo con el **dato curioso**.
- Sonidos: voltear, par, fallo, victoria y clic.
- Escala `FIT` para que funcione en el celular.
- Comunicación con Vue solo por eventos: `card-flipped`, `pair-found` y `game-won`.

**Listo cuando:** se puede jugar una partida completa con imágenes de relleno.

---

## MÓDULO 7: Pantallas en Vue

**Objetivo:** las pantallas, la navegación y los componentes de interfaz. Consume la API del Módulo 5.

**Layouts** (carpeta `layouts/`):
- `LayoutAutenticacion.vue`: pantalla dividida. Izquierda: aguayo animado con el logo y el lema. Derecha: el formulario (slot).
- `LayoutPrincipal.vue`: barra superior con logo, menú Inicio / Jugar / Ranking / Perfil (el activo resaltado), avatar con iniciales y botón salir. Debajo, la vista activa.
- `LayoutJuego.vue`: pantalla completa, sin la barra del menú. La vista del juego pone su propio HUD.
- El enrutador elige el layout con `meta.layout`: `'autenticacion' | 'principal' | 'juego'`. `App.vue` renderiza el layout que corresponda.
- Las transiciones entre rutas se hacen en `App.vue` con `<Transition>`.

**Vistas** (carpeta `vistas/`):

| Vista | Ruta | Layout | Protegida |
|---|---|---|---|
| VistaLogin | /login | autenticacion | no |
| VistaRegistro | /registro | autenticacion | no |
| VistaInicio | /inicio | principal | sí |
| VistaElegirTema | /jugar | principal | sí |
| VistaJuego | /jugar/:tema/:dificultad | juego | sí |
| VistaResultado | /resultado | principal | sí |
| VistaRanking | /ranking | principal | no |
| VistaPerfil | /perfil | principal | sí |
| VistaNoEncontrada | cualquier otra ruta (404) | principal | no |

La ruta `/` redirige a `/inicio`. Las rutas protegidas redirigen a `/login` si no hay sesión.
Si ya hay sesión, `/login` y `/registro` redirigen a `/inicio`.

**Diseño aprobado:**
- **Login y registro:** pantalla dividida. Izquierda: aguayo con el logo y el lema "Juega, recuerda y conoce Bolivia". Derecha: formulario con botón amarillo `#F4B400`.
- **Inicio:** barra superior (logo; Inicio, Jugar, Ranking, Perfil; avatar con iniciales en fucsia `#D6247F`; botón salir). Una tarjeta grande de bienvenida con el botón "Jugar ahora". Una tarjeta "Última partida" con sus estrellas. Una fila "Logros recientes" en píldoras; los bloqueados en gris con candado.
- **Juego:** barra HUD arriba con tres grupos: volver + nombre del tema | intentos, tiempo, pares y racha | pausa, reiniciar y sonido. El tablero va centrado. Las cartas encontradas tienen borde verde `#2A9D8F`. El dato curioso aparece en un globo debajo del tablero (lo dibuja Phaser, Módulo 6).
- **Íconos:** Tabler Icons (`@tabler/icons-vue`).

**Componentes:**
- `componentes/ui/`: base y reutilizables. BotonBase, CampoTexto, Tarjeta, Modal, Insignia, Avatar (iniciales), Cargando (skeletons), Notificacion (toast).
- `componentes/menu/`: BarraSuperior, TarjetaBienvenida, TarjetaUltimaPartida, FilaLogrosRecientes, TarjetaTema, SelectorDificultad, FiltrosRanking.
- `componentes/juego/`: HudJuego, ModalPausa.
- `componentes/perfil/`: ResumenPerfil, TablaHistorial, GridLogros.
- `composables/`: usarTemporizador (formatea y controla el tiempo), usarSonido (reproduce efectos y recuerda si está silenciado), usarNotificaciones (cola de toasts).

**Extras obligatorios:**
- **Transiciones** entre rutas (fundido y deslizamiento suave). El modo "reducir animaciones" del Módulo 8 las desactiva.
- **Skeletons** (`componentes/ui/Cargando`) mientras cargan temas, ranking e historial.
- **Toasts** para los logros nuevos, con `usarNotificaciones`. Aparecen al terminar la partida.
- **Estados vacíos** con mensaje claro: ranking sin partidas, historial sin partidas y perfil sin logros.

**Pinia:** `sesionStore` (usuario conectado) y `juegoStore` (intentos, pares, dificultad, tiempo, racha).

**Listo cuando:** el flujo completo funciona: login → inicio → jugar → resultado → ranking, y el perfil muestra el historial y los logros.

---

## MÓDULO 8: Diseño final y pulido

- **Paleta:** fondo `#0F1226`, tarjetas `#1A1F3D` con efecto vidrio. Acentos de aguayo: rojo `#E63946`,
  fucsia `#D6247F`, verde `#2A9D8F`, amarillo `#F4B400`, morado `#6C3FC5`. Texto `#F5F5F7`.
- **Fuentes:** `Fredoka` para títulos e `Inter` para textos.
- Botones con hover y animación suave, transiciones entre pantallas y logo "Memoria Viva" en SVG.
- Responsive (celular, tablet y PC), contraste alto y opción de "reducir animaciones".
- Revisar que todos los archivos tengan su comentario inicial.

---

## MÓDULO 9: Documentación

- README: qué es, tecnologías, instalación paso a paso, cómo ejecutar, cómo probar y capturas.
- Diagrama de la base de datos.
- Comando `npm run verificar:imagenes` (desde la raíz): lista las imágenes que faltan en cada tema, comparando `IMAGENES.md` con `frontend/public/assets/temas/`.
- Sección **"Cómo agregar un tema nuevo"**: crear la carpeta `public/assets/temas/<codigo>/` con 12 imágenes,
  insertar el tema y sus 12 imágenes en la BD, y listo, sin tocar código.

---

## MÓDULO 10: Extras innovadores (opcionales)

**Objetivo:** funciones extra que hacen el juego más divertido. Se hacen **después** del Módulo 9 y **uno a la vez**.
Cada extra tiene su propia prueba. Si una regla depende del puntaje o de los logros, va en `shared/` para que el backend la use igual.

| Extra | Qué hace | Detalle |
|---|---|---|
| **Pasaporte de Bolivia** | Sellos por cada tema boliviano ganado | Un sello por tema (fauna, lugares, comida). Con los 3 sellos, el pasaporte se muestra completo en el Perfil. Se apoya en el logro `orgullo_boliviano`. |
| **Reto diario** | Un tablero igual para todos, cada día | El tema y la dificultad salen de la fecha, y la fecha es la semilla del azar de `generarTablero` (ya recibe `azar`). Una vez al día. Tiene su propio ranking del día. |
| **Álbum de colección** | Las imágenes que el jugador ya encontró | Muestra las 72 imágenes: descubiertas a color y el resto en silueta. Se guarda en una tabla `usuario_imagen`. |
| **Poderes Vistazo y Pista** | Dos ayudas por partida | **Vistazo**: muestra todas las cartas 1 segundo (−30 puntos). **Pista**: revela un par sin contar intento (−50 puntos). Cada uno se usa una vez por partida. El servidor recibe los usos y recalcula el puntaje. |
| **Rangos** | Título según las victorias | **Aprendiz** (0) · **Viajero** (5) · **Explorador** (15) · **Guardián** (30) · **Amauta** (60). Función pura `calcularRango(victorias)` en `shared/`. |
| **Duelo local** | Dos jugadores en el mismo equipo | Turnos alternos: gana quien tenga más pares. No guarda nada en el ranking. |
| **Tarjeta para compartir** | Imagen con el resultado | Al ganar se genera una imagen (canvas) con tema, estrellas y puntaje. Se descarga, o se comparte con la Web Share API si el navegador la tiene. |
| **Efecto holográfico** | Brillo que sigue al puntero | En la tarjeta de rango y en los logros. Solo CSS. Se desactiva con "reducir animaciones". |
| **Cuenta 3-2-1** | Cuenta regresiva antes de empezar | Muestra 3, 2, 1 con sonido mientras se reparten las cartas. No se admiten clics durante la cuenta. |
| **Música por tema** | Una melodía de fondo por categoría | Una pista suave para Genérico y otra para Bolivia. Se pausa con el botón de sonido. |

**Listo cuando:** cada extra funciona en el flujo completo y tiene al menos una prueba de su lógica.
