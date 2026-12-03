-- Archivo 06: cambia 6 de los 12 lugares de Bolivia (tema lugares_bolivia).
-- Se hace con UPDATE y no con DELETE + INSERT: cada fila conserva su id, así que el álbum (usuario_imagen)
-- y las partidas no se borran. Se puede ejecutar más de una vez: si ya se cambió, no toca nada.
-- Consecuencia: quien ya tenía descubierto el lugar viejo, ahora tiene descubierto el nuevo en su mismo sitio.

BEGIN;

UPDATE imagen
SET nombre_archivo = 'sucre.webp',
    nombre_mostrar = 'Sucre, Ciudad Blanca',
    dato_curioso = 'Es la capital constitucional de Bolivia. Sus casas blancas le dieron el apodo de Ciudad Blanca.'
WHERE nombre_archivo = 'isla_del_sol.webp'
  AND id_tema = (SELECT id_tema FROM tema WHERE codigo = 'lugares_bolivia');

UPDATE imagen
SET nombre_archivo = 'parque_sajama.webp',
    nombre_mostrar = 'Parque Sajama',
    dato_curioso = 'Ahí está el Sajama, la montaña más alta de Bolivia, con 6.542 metros.'
WHERE nombre_archivo = 'valle_de_la_luna.webp'
  AND id_tema = (SELECT id_tema FROM tema WHERE codigo = 'lugares_bolivia');

UPDATE imagen
SET nombre_archivo = 'cristo_concordia.webp',
    nombre_mostrar = 'Cristo de la Concordia',
    dato_curioso = 'Es una de las estatuas de Cristo más altas del mundo: mide unos 34 metros.'
WHERE nombre_archivo = 'teleferico.webp'
  AND id_tema = (SELECT id_tema FROM tema WHERE codigo = 'lugares_bolivia');

UPDATE imagen
SET nombre_archivo = 'rurrenabaque.webp',
    nombre_mostrar = 'Rurrenabaque',
    dato_curioso = 'Es la puerta de entrada al Parque Madidi, a orillas del río Beni.'
WHERE nombre_archivo = 'madidi.webp'
  AND id_tema = (SELECT id_tema FROM tema WHERE codigo = 'lugares_bolivia');

UPDATE imagen
SET nombre_archivo = 'valle_concepcion.webp',
    nombre_mostrar = 'Valle de la Concepción',
    dato_curioso = 'Es un valle de Tarija, una región famosa por sus viñedos y su vino.'
WHERE nombre_archivo = 'laguna_colorada.webp'
  AND id_tema = (SELECT id_tema FROM tema WHERE codigo = 'lugares_bolivia');

UPDATE imagen
SET nombre_archivo = 'reserva_manuripi.webp',
    nombre_mostrar = 'Reserva Manuripi',
    dato_curioso = 'Aquí se recolecta la castaña, la nuez de Brasil que crece en el bosque amazónico.'
WHERE nombre_archivo = 'noel_kempff.webp'
  AND id_tema = (SELECT id_tema FROM tema WHERE codigo = 'lugares_bolivia');

COMMIT;

-- Comprobación: deben ser 12 lugares, sin nombres viejos, y el álbum no debe haber cambiado de tamaño.
SELECT COUNT(*) AS lugares_bolivia
FROM imagen i JOIN tema t ON t.id_tema = i.id_tema
WHERE t.codigo = 'lugares_bolivia';

SELECT COUNT(*) AS nombres_viejos
FROM imagen i JOIN tema t ON t.id_tema = i.id_tema
WHERE t.codigo = 'lugares_bolivia'
  AND i.nombre_archivo IN ('isla_del_sol.webp', 'valle_de_la_luna.webp', 'teleferico.webp',
                           'madidi.webp', 'laguna_colorada.webp', 'noel_kempff.webp');
