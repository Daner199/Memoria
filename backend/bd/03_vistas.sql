-- Archivo 03: crea las vistas (consultas guardadas) del juego.
-- Se ejecuta después de 01 y 02. Una vista no guarda datos: siempre calcula el resultado con los datos actuales.

-- ------------------------------------------------------------
-- vista_ranking: el MEJOR puntaje de cada usuario en cada tema y dificultad.
-- - Solo cuenta partidas completadas (completada = TRUE).
-- - DISTINCT ON toma una fila por (usuario, tema, dificultad): la de mayor puntaje.
--   Si hay empate, gana la partida más rápida.
-- - La consulta de afuera ordena el resultado final de mayor a menor puntaje.
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW vista_ranking AS
SELECT *
FROM (
  SELECT DISTINCT ON (p.id_usuario, p.id_tema, p.id_dificultad)
         u.nombre_usuario,
         t.codigo  AS codigo_tema,
         t.nombre  AS tema,
         d.codigo  AS codigo_dificultad,
         d.nombre  AS dificultad,
         p.puntaje,
         p.estrellas,
         p.tiempo_segundos,
         p.fecha
  FROM partida p
  JOIN usuario u    ON u.id_usuario    = p.id_usuario
  JOIN tema t       ON t.id_tema       = p.id_tema
  JOIN dificultad d ON d.id_dificultad = p.id_dificultad
  WHERE p.completada = TRUE
  ORDER BY p.id_usuario, p.id_tema, p.id_dificultad, p.puntaje DESC, p.tiempo_segundos ASC
) AS mejores
ORDER BY puntaje DESC, tiempo_segundos ASC;
