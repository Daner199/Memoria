-- Archivo 01: crea las tablas del juego "Memoria Viva".
-- Se ejecuta primero, dentro de la base de datos memoria_viva.
-- Si ya existen las tablas y quieres empezar de cero, borra la base de datos y créala otra vez.

-- ============================================================
-- POR QUÉ ESTE ESQUEMA CUMPLE 1FN, 2FN Y 3FN
-- ============================================================
-- 1FN (valores atómicos): cada columna guarda UN solo dato. No hay listas separadas por comas
--     ni columnas repetidas como "imagen1, imagen2...": las imágenes tienen su propia tabla.
-- 2FN (sin dependencias parciales): casi todas las llaves primarias son de una sola columna,
--     así que no pueden tener dependencias parciales. La única llave compuesta es
--     usuario_logro(id_usuario, id_logro): fecha_obtenido depende de las dos juntas
--     (qué usuario y qué logro), no solo de una de ellas.
-- 3FN (sin dependencias transitivas): ningún dato depende de otro dato que no sea la llave.
--     - El nombre de la categoría vive en categoria, no se repite en cada tema.
--     - El nombre del tema vive en tema, no se repite en cada partida (partida solo guarda id_tema).
--     - El dato curioso vive en imagen, porque describe a esa imagen.
--     - Los pares NO se guardan: se calculan como filas * columnas / 2 en la tabla dificultad.
--       Si se guardaran, podrían contradecir a filas y columnas.

-- ------------------------------------------------------------
-- categoria: agrupa los temas ('Genérico' y 'Bolivia').
-- ------------------------------------------------------------
CREATE TABLE categoria (
  id_categoria SERIAL PRIMARY KEY,
  nombre       VARCHAR(40) NOT NULL UNIQUE
);

-- ------------------------------------------------------------
-- usuario: cuentas de jugadores. Solo se guarda el hash de la contraseña (bcrypt), nunca la contraseña.
-- ------------------------------------------------------------
CREATE TABLE usuario (
  id_usuario      SERIAL PRIMARY KEY,
  nombre_usuario  VARCHAR(20) NOT NULL UNIQUE
                  CHECK (nombre_usuario ~ '^[A-Za-z0-9]{3,20}$'),  -- 3 a 20 letras o números
  contrasena_hash VARCHAR(100) NOT NULL,                          -- bcrypt guarda unos 60 caracteres
  fecha_registro  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ana, ana y ANA son el mismo usuario: el índice único sobre LOWER() lo garantiza en la base de datos.
-- (El UNIQUE de arriba distingue mayúsculas; este índice es el que realmente cuenta.)
CREATE UNIQUE INDEX usuario_nombre_lower_key ON usuario (LOWER(nombre_usuario));

-- ------------------------------------------------------------
-- tema: cada tema del juego (animales, frutas, fauna_bolivia...).
-- 'codigo' es el nombre de su carpeta en frontend/public/assets/temas/.
-- ------------------------------------------------------------
CREATE TABLE tema (
  id_tema      SERIAL PRIMARY KEY,
  id_categoria INTEGER NOT NULL REFERENCES categoria (id_categoria),
  codigo       VARCHAR(40) NOT NULL UNIQUE CHECK (codigo ~ '^[a-z_]+$'),
  nombre       VARCHAR(80) NOT NULL,
  descripcion  TEXT NOT NULL,
  color_acento CHAR(7) NOT NULL CHECK (color_acento ~ '^#[0-9A-Fa-f]{6}$'),  -- por ejemplo #E63946
  activo       BOOLEAN NOT NULL DEFAULT TRUE
);

-- ------------------------------------------------------------
-- imagen: las 12 cartas de cada tema. 'dato_curioso' aparece al hacer un par (NULL en temas genéricos).
-- ------------------------------------------------------------
CREATE TABLE imagen (
  id_imagen      SERIAL PRIMARY KEY,
  id_tema        INTEGER NOT NULL REFERENCES tema (id_tema) ON DELETE CASCADE,
  nombre_archivo VARCHAR(80) NOT NULL CHECK (nombre_archivo ~ '^[a-z0-9_]+\.webp$'),
  nombre_mostrar VARCHAR(80) NOT NULL,
  dato_curioso   TEXT,
  UNIQUE (id_tema, nombre_archivo)  -- una imagen no se repite dentro del mismo tema
);

-- ------------------------------------------------------------
-- dificultad: tamaño del tablero. Los pares se calculan: filas * columnas / 2.
-- ------------------------------------------------------------
CREATE TABLE dificultad (
  id_dificultad SERIAL PRIMARY KEY,
  codigo        VARCHAR(20) NOT NULL UNIQUE,
  nombre        VARCHAR(40) NOT NULL,
  filas         SMALLINT NOT NULL CHECK (filas > 0),
  columnas      SMALLINT NOT NULL CHECK (columnas > 0),
  CHECK ((filas * columnas) % 2 = 0)  -- total de cartas par, para que todas tengan pareja
);

-- ------------------------------------------------------------
-- partida: resultado de cada juego guardado.
-- El servidor recalcula el puntaje (Módulo 5) para evitar trampas.
-- ------------------------------------------------------------
CREATE TABLE partida (
  id_partida        SERIAL PRIMARY KEY,
  id_usuario        INTEGER NOT NULL REFERENCES usuario (id_usuario) ON DELETE CASCADE,
  id_tema           INTEGER NOT NULL REFERENCES tema (id_tema),
  id_dificultad     INTEGER NOT NULL REFERENCES dificultad (id_dificultad),
  intentos          INTEGER NOT NULL CHECK (intentos >= 0),
  pares_encontrados INTEGER NOT NULL CHECK (pares_encontrados >= 0),
  tiempo_segundos   INTEGER NOT NULL CHECK (tiempo_segundos >= 0),
  racha_maxima      INTEGER NOT NULL CHECK (racha_maxima >= 0),
  puntaje           INTEGER NOT NULL CHECK (puntaje >= 0),
  estrellas         SMALLINT NOT NULL CHECK (estrellas BETWEEN 0 AND 3),
  completada        BOOLEAN NOT NULL DEFAULT FALSE,
  fecha             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices: aceleran el historial del usuario y el ranking.
CREATE INDEX idx_partida_usuario_fecha ON partida (id_usuario, fecha DESC);
CREATE INDEX idx_partida_ranking ON partida (id_tema, id_dificultad, puntaje DESC);

-- ------------------------------------------------------------
-- logro: los 7 logros del juego. 'icono' es el nombre del dibujo SVG que usará Vue.
-- ------------------------------------------------------------
CREATE TABLE logro (
  id_logro    SERIAL PRIMARY KEY,
  codigo      VARCHAR(40) NOT NULL UNIQUE,
  nombre      VARCHAR(60) NOT NULL,
  descripcion TEXT NOT NULL,
  icono       VARCHAR(40) NOT NULL
);

-- ------------------------------------------------------------
-- usuario_logro: qué logros tiene cada usuario (relación muchos a muchos).
-- ------------------------------------------------------------
CREATE TABLE usuario_logro (
  id_usuario     INTEGER NOT NULL REFERENCES usuario (id_usuario) ON DELETE CASCADE,
  id_logro       INTEGER NOT NULL REFERENCES logro (id_logro) ON DELETE CASCADE,
  fecha_obtenido TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id_usuario, id_logro)  -- un usuario obtiene cada logro una sola vez
);
