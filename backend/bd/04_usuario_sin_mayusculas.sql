-- Archivo 04: los nombres de usuario no distinguen mayúsculas (Ana = ana = ANA).
-- Úsalo en una base que YA tiene datos. No borra nada y se puede ejecutar más de una vez.
-- Paso 1 (consulta): si devuelve filas, hay nombres que solo difieren en mayúsculas. Hay que renombrarlos
--                    antes del paso 2, porque el índice no se puede crear con duplicados.
-- Paso 2 (índice): índice único sobre LOWER(nombre_usuario). Hace que la base de datos rechace duplicados.

-- Paso 1: nombres repetidos sin distinguir mayúsculas (debe devolver 0 filas).
SELECT LOWER(nombre_usuario) AS nombre_repetido, COUNT(*) AS veces
FROM usuario
GROUP BY LOWER(nombre_usuario)
HAVING COUNT(*) > 1;

-- Paso 2: índice único sin distinguir mayúsculas.
CREATE UNIQUE INDEX IF NOT EXISTS usuario_nombre_lower_key ON usuario (LOWER(nombre_usuario));
