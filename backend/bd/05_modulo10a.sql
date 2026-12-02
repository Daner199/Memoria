-- Archivo 05: cambios de la base para el Módulo 10A (rangos, álbum de colección y reto diario).
-- Se ejecuta en la base memoria_viva, después de 01 a 04. No borra datos y se puede ejecutar más de una vez.

-- ------------------------------------------------------------
-- 1) partida: poderes usados (Vistazo y Pista, máximo una vez cada uno) y fecha del reto diario.
--    reto_fecha queda en NULL cuando la partida no es el reto del día.
-- ------------------------------------------------------------
ALTER TABLE partida ADD COLUMN IF NOT EXISTS usos_vistazo SMALLINT NOT NULL DEFAULT 0 CHECK (usos_vistazo IN (0, 1));
ALTER TABLE partida ADD COLUMN IF NOT EXISTS usos_pista   SMALLINT NOT NULL DEFAULT 0 CHECK (usos_pista IN (0, 1));
ALTER TABLE partida ADD COLUMN IF NOT EXISTS reto_fecha   DATE;

-- Un solo reto diario por usuario y por día.
CREATE UNIQUE INDEX IF NOT EXISTS partida_reto_usuario_dia_key
  ON partida (id_usuario, reto_fecha)
  WHERE reto_fecha IS NOT NULL;

-- ------------------------------------------------------------
-- 2) usuario_imagen: el álbum. Cada fila es una imagen que el jugador ya encontró.
--    Las 72 imágenes salen de la tabla imagen; las que no están aquí se muestran en silueta.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuario_imagen (
  id_usuario        INTEGER NOT NULL REFERENCES usuario (id_usuario) ON DELETE CASCADE,
  id_imagen         INTEGER NOT NULL REFERENCES imagen (id_imagen) ON DELETE CASCADE,
  fecha_descubierta TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id_usuario, id_imagen)  -- cada imagen se descubre una sola vez por usuario
);

-- ------------------------------------------------------------
-- 3) vista_ranking_diario: el MEJOR puntaje de cada usuario en cada reto diario.
--    El backend filtra por fecha_reto para mostrar el ranking de un día.
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW vista_ranking_diario AS
SELECT *
FROM (
  SELECT DISTINCT ON (p.id_usuario, p.reto_fecha)
         u.nombre_usuario,
         p.reto_fecha AS fecha_reto,
         p.puntaje,
         p.estrellas,
         p.tiempo_segundos,
         p.fecha
  FROM partida p
  JOIN usuario u ON u.id_usuario = p.id_usuario
  WHERE p.completada = TRUE
    AND p.reto_fecha IS NOT NULL
  ORDER BY p.id_usuario, p.reto_fecha, p.puntaje DESC, p.tiempo_segundos ASC
) AS mejores
ORDER BY fecha_reto DESC, puntaje DESC, tiempo_segundos ASC;

-- ------------------------------------------------------------
-- 4) vista_victorias: cuántas partidas completadas tiene cada usuario.
--    El rango se calcula en shared/ con calcularRango(victorias); no se guarda en la base.
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW vista_victorias AS
SELECT u.id_usuario,
       u.nombre_usuario,
       COUNT(p.id_partida) AS victorias
FROM usuario u
LEFT JOIN partida p ON p.id_usuario = u.id_usuario AND p.completada = TRUE
GROUP BY u.id_usuario, u.nombre_usuario;

-- ------------------------------------------------------------
-- Comprobación: estas tres consultas deben ejecutarse sin error.
-- ------------------------------------------------------------
SELECT COUNT(*) AS imagenes_descubiertas FROM usuario_imagen;
SELECT * FROM vista_ranking_diario LIMIT 5;
SELECT * FROM vista_victorias LIMIT 5;
