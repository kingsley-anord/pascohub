-- Adds the short names students use (prisma/data/school-aliases.json) to schools that are already in the database.
-- The seed skips those schools. On an empty database this changes nothing, and the seed adds the names itself.
-- Only missing names are added, at the end. Nothing is removed.
UPDATE "School" AS school
SET "aliases" = COALESCE(school."aliases", ARRAY[]::TEXT[]) || ARRAY(
  SELECT alias
  FROM unnest(extra.aliases) WITH ORDINALITY AS added(alias, position)
  WHERE alias <> ALL (COALESCE(school."aliases", ARRAY[]::TEXT[]))
  ORDER BY position
)
FROM (
  VALUES
    ('Accra Technical University', ARRAY['atu']),
    ('Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development', ARRAY['aamusted', 'usted']),
    ('Bolgatanga Technical University', ARRAY['btu']),
    ('C.K. Tedam University of Technology and Applied Sciences', ARRAY['ckt-utas', 'cktutas', 'utas']),
    ('Cape Coast Technical University', ARRAY['cctu']),
    ('Dr. Hilla Limann Technical University', ARRAY['dhltu']),
    ('Ghana Communication Technology University', ARRAY['gctu', 'gtuc']),
    ('Ghana Institute of Management and Public Administration', ARRAY['gimpa']),
    ('Ho Technical University', ARRAY['htu']),
    ('Koforidua Technical University', ARRAY['ktu']),
    ('Kumasi Technical University', ARRAY['kstu']),
    ('Kwame Nkrumah University of Science and Technology', ARRAY['knust']),
    ('S.D. Dombo University of Business and Integrated Development Studies', ARRAY['ubids', 'sdd-ubids', 'sddubids']),
    ('Sunyani Technical University', ARRAY['stu']),
    ('Takoradi Technical University', ARRAY['ttu']),
    ('Tamale Technical University', ARRAY['tatu']),
    ('University for Development Studies', ARRAY['uds']),
    ('University of Cape Coast', ARRAY['ucc']),
    ('University of Education, Winneba', ARRAY['uew']),
    ('University of Energy and Natural Resources', ARRAY['uenr']),
    ('University of Environment and Sustainable Development', ARRAY['uesd']),
    ('University of Ghana', ARRAY['ug', 'legon']),
    ('University of Health and Allied Science', ARRAY['uhas']),
    ('University of Media, Arts and Communication', ARRAY['unimac', 'gij', 'nafti', 'gil']),
    ('University of Mines and Technology', ARRAY['umat']),
    ('University of Professional Studies, Accra', ARRAY['upsa'])
) AS extra(name, aliases)
WHERE school."name" = extra.name
  AND NOT COALESCE(school."aliases", ARRAY[]::TEXT[]) @> extra.aliases;
