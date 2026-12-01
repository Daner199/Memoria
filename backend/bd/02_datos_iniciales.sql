-- Archivo 02: carga los datos iniciales del juego: categorías, dificultades, temas, imágenes y logros.
-- Se ejecuta después de 01_esquema.sql. Es seguro ejecutarlo más de una vez: no duplica datos.

-- ------------------------------------------------------------
-- Categorías
-- ------------------------------------------------------------
INSERT INTO categoria (nombre) VALUES
  ('Genérico'),
  ('Bolivia')
ON CONFLICT (nombre) DO NOTHING;

-- ------------------------------------------------------------
-- Dificultades (pares: fácil 6, medio 8, difícil 12)
-- ------------------------------------------------------------
INSERT INTO dificultad (codigo, nombre, filas, columnas) VALUES
  ('facil',   'Fácil',   3, 4),
  ('medio',   'Medio',   4, 4),
  ('dificil', 'Difícil', 4, 6)
ON CONFLICT (codigo) DO NOTHING;

-- ------------------------------------------------------------
-- Temas (3 genéricos y 3 bolivianos).
-- Se busca la categoría por nombre, así no hay que escribir números de id a mano.
-- ------------------------------------------------------------
INSERT INTO tema (id_categoria, codigo, nombre, descripcion, color_acento)
SELECT c.id_categoria, v.codigo, v.nombre, v.descripcion, v.color
FROM (VALUES
  ('Genérico', 'animales',        'Animales',          'Caritas y animales del mundo.',              '#E63946'),
  ('Genérico', 'frutas',          'Frutas',            'Frutas de todos los colores.',               '#2A9D8F'),
  ('Genérico', 'espacio',         'Espacio',           'Planetas, cohetes y estrellas.',             '#6C3FC5'),
  ('Bolivia',  'fauna_bolivia',   'Fauna de Bolivia',  'Animales que viven en Bolivia.',             '#D6247F'),
  ('Bolivia',  'lugares_bolivia', 'Lugares de Bolivia','Paisajes y sitios históricos de Bolivia.',   '#F4B400'),
  ('Bolivia',  'comida_bolivia',  'Comida boliviana',  'Platos típicos de todo el país.',            '#E63946')
) AS v (categoria, codigo, nombre, descripcion, color)
JOIN categoria c ON c.nombre = v.categoria
ON CONFLICT (codigo) DO NOTHING;

-- ------------------------------------------------------------
-- Imágenes: 12 por tema, tal como están en IMAGENES.md.
-- Los temas genéricos no tienen dato curioso (NULL).
-- ------------------------------------------------------------
INSERT INTO imagen (id_tema, nombre_archivo, nombre_mostrar, dato_curioso)
SELECT t.id_tema, v.archivo, v.mostrar, v.dato
FROM (VALUES
  -- Animales
  ('animales', 'leon.webp',     'León',     NULL),
  ('animales', 'gato.webp',     'Gato',     NULL),
  ('animales', 'perro.webp',    'Perro',    NULL),
  ('animales', 'jirafa.webp',   'Jirafa',   NULL),
  ('animales', 'elefante.webp', 'Elefante', NULL),
  ('animales', 'mono.webp',     'Mono',     NULL),
  ('animales', 'tigre.webp',    'Tigre',    NULL),
  ('animales', 'oso.webp',      'Oso',      NULL),
  ('animales', 'zorro.webp',    'Zorro',    NULL),
  ('animales', 'panda.webp',    'Panda',    NULL),
  ('animales', 'koala.webp',    'Koala',    NULL),
  ('animales', 'conejo.webp',   'Conejo',   NULL),
  -- Frutas
  ('frutas', 'manzana.webp',  'Manzana',  NULL),
  ('frutas', 'platano.webp',  'Plátano',  NULL),
  ('frutas', 'uva.webp',      'Uva',      NULL),
  ('frutas', 'fresa.webp',    'Fresa',    NULL),
  ('frutas', 'sandia.webp',   'Sandía',   NULL),
  ('frutas', 'pina.webp',     'Piña',     NULL),
  ('frutas', 'naranja.webp',  'Naranja',  NULL),
  ('frutas', 'cereza.webp',   'Cereza',   NULL),
  ('frutas', 'kiwi.webp',     'Kiwi',     NULL),
  ('frutas', 'mango.webp',    'Mango',    NULL),
  ('frutas', 'pera.webp',     'Pera',     NULL),
  ('frutas', 'limon.webp',    'Limón',    NULL),
  -- Espacio
  ('espacio', 'sol.webp',        'Sol',        NULL),
  ('espacio', 'luna.webp',       'Luna',       NULL),
  ('espacio', 'tierra.webp',     'Tierra',     NULL),
  ('espacio', 'saturno.webp',    'Saturno',    NULL),
  ('espacio', 'cohete.webp',     'Cohete',     NULL),
  ('espacio', 'astronauta.webp', 'Astronauta', NULL),
  ('espacio', 'cometa.webp',     'Cometa',     NULL),
  ('espacio', 'estrella.webp',   'Estrella',   NULL),
  ('espacio', 'ovni.webp',       'OVNI',       NULL),
  ('espacio', 'satelite.webp',   'Satélite',   NULL),
  ('espacio', 'telescopio.webp', 'Telescopio', NULL),
  ('espacio', 'galaxia.webp',    'Galaxia',    NULL),
  -- Fauna de Bolivia
  ('fauna_bolivia', 'jucumari.webp',          'Jucumari',          'Es el único oso nativo de Sudamérica.'),
  ('fauna_bolivia', 'condor.webp',            'Cóndor andino',     'Sus alas abiertas pueden superar los 3 metros.'),
  ('fauna_bolivia', 'jaguar.webp',            'Jaguar',            'Es el felino más grande de América.'),
  ('fauna_bolivia', 'bufeo.webp',             'Bufeo',             'Es un delfín de río que vive en la Amazonía boliviana.'),
  ('fauna_bolivia', 'paraba_frente_roja.webp','Paraba frente roja','Solo existe en Bolivia.'),
  ('fauna_bolivia', 'llama.webp',             'Llama',             'Se usa como animal de carga en los Andes desde hace miles de años.'),
  ('fauna_bolivia', 'vicuna.webp',            'Vicuña',            'Su lana es una de las fibras más finas del mundo.'),
  ('fauna_bolivia', 'flamenco.webp',          'Flamenco andino',   'Miles de flamencos viven en las lagunas del altiplano.'),
  ('fauna_bolivia', 'capiguara.webp',         'Capiguara',         'Es el roedor más grande del mundo.'),
  ('fauna_bolivia', 'anta.webp',              'Anta',              'Es el mamífero terrestre más grande de Sudamérica.'),
  ('fauna_bolivia', 'londra.webp',            'Londra',            'Es la nutria más grande del mundo.'),
  ('fauna_bolivia', 'tucan.webp',             'Tucán',             'Su pico es enorme, pero muy liviano.'),
  -- Lugares de Bolivia
  ('lugares_bolivia', 'salar_uyuni.webp',      'Salar de Uyuni',         'Es el desierto de sal más grande del mundo.'),
  ('lugares_bolivia', 'lago_titicaca.webp',    'Lago Titicaca',          'Es el lago navegable más alto del mundo.'),
  ('lugares_bolivia', 'isla_del_sol.webp',     'Isla del Sol',           'Según la leyenda inca, allí nacieron el Sol y los primeros incas.'),
  ('lugares_bolivia', 'tiwanaku.webp',         'Tiwanaku',               'Es Patrimonio de la Humanidad, famoso por la Puerta del Sol.'),
  ('lugares_bolivia', 'samaipata.webp',        'Fuerte de Samaipata',    'Es una enorme roca tallada por culturas antiguas.'),
  ('lugares_bolivia', 'madidi.webp',           'Parque Madidi',          'Es uno de los lugares con más biodiversidad del planeta.'),
  ('lugares_bolivia', 'laguna_colorada.webp',  'Laguna Colorada',        'Su color rojo viene de algas y minerales.'),
  ('lugares_bolivia', 'cerro_rico.webp',       'Cerro Rico de Potosí',   'Su plata hizo de Potosí una de las ciudades más ricas del mundo colonial.'),
  ('lugares_bolivia', 'misiones_chiquitos.webp','Misiones de Chiquitos','Sus templos jesuíticos son Patrimonio de la Humanidad.'),
  ('lugares_bolivia', 'valle_de_la_luna.webp', 'Valle de la Luna',       'Sus formaciones de arcilla parecen la superficie de la Luna.'),
  ('lugares_bolivia', 'teleferico.webp',       'Teleférico de La Paz',   'Es la red de teleféricos urbanos más grande del mundo.'),
  ('lugares_bolivia', 'noel_kempff.webp',      'Parque Noel Kempff',     'Es Patrimonio Natural de la Humanidad.'),
  -- Comida boliviana
  ('comida_bolivia', 'saltena.webp',     'Salteña',       'Es tradición comerla a media mañana.'),
  ('comida_bolivia', 'majadito.webp',    'Majadito',      'Es un plato cruceño de arroz con charque.'),
  ('comida_bolivia', 'sopa_de_mani.webp','Sopa de maní',  'Se sirve con papas fritas encima.'),
  ('comida_bolivia', 'silpancho.webp',   'Silpancho',     'Nació en Cochabamba.'),
  ('comida_bolivia', 'pique_macho.webp', 'Pique macho',   'Es un plato cochabambino ideal para compartir.'),
  ('comida_bolivia', 'cunape.webp',      'Cuñapé',        'Es un pan de queso y almidón de yuca.'),
  ('comida_bolivia', 'sonso.webp',       'Sonso',         'Se hace con yuca y queso, y se dora a la parrilla.'),
  ('comida_bolivia', 'anticucho.webp',   'Anticucho',     'Son brochetas de corazón que se venden de noche.'),
  ('comida_bolivia', 'api_con_pastel.webp','Api con pastel','Es una bebida caliente de maíz morado.'),
  ('comida_bolivia', 'fricase.webp',     'Fricasé',       'Es una sopa picante de cerdo, típica de La Paz.'),
  ('comida_bolivia', 'chairo.webp',      'Chairo',        'Es una sopa paceña que lleva chuño.'),
  ('comida_bolivia', 'tucumana.webp',    'Tucumana',      'Es una empanada frita muy popular en La Paz.')
) AS v (codigo, archivo, mostrar, dato)
JOIN tema t ON t.codigo = v.codigo
ON CONFLICT (id_tema, nombre_archivo) DO NOTHING;

-- ------------------------------------------------------------
-- Logros (los 7 del Módulo 5)
-- ------------------------------------------------------------
INSERT INTO logro (codigo, nombre, descripcion, icono) VALUES
  ('primera_victoria', 'Primer paso',        'Ganar la primera partida.',                      'pie'),
  ('memoria_perfecta', 'Memoria perfecta',   'Ganar con intentos igual al número de pares.',   'cerebro'),
  ('relampago',        'Relámpago',          'Ganar en fácil en menos de 30 segundos.',        'rayo'),
  ('racha_5',          'Imparable',          'Lograr una racha de 5 pares seguidos.',          'fuego'),
  ('maestro',          'Maestro',            'Ganar en difícil.',                              'corona'),
  ('explorador',       'Explorador',         'Ganar en los 6 temas.',                          'brujula'),
  ('orgullo_boliviano','Orgullo boliviano',  'Ganar en los 3 temas bolivianos.',               'bandera')
ON CONFLICT (codigo) DO NOTHING;
