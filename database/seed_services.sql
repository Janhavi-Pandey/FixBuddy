-- Seed the service catalog from src/data/services.js.
-- Frontend taglines are stored as database descriptions because the API maps
-- the services.description field back to the frontend tagline.
-- INSERT IGNORE relies on uq_services_name and does not overwrite existing rows.

INSERT IGNORE INTO services (name, description, base_price)
VALUES
  ('Plumbing', 'Leakage, pipe fitting, drain cleaning & more', 299),
  ('Electrical', 'Wiring, fans, switches & more', 199),
  ('Cleaning', 'Home, kitchen, sofa, bathroom & more', 349),
  ('AC Repair', 'Installation, service, gas refilling & more', 399),
  ('Appliance Repair', 'Washing machine, fridge, microwave & more', 299),
  ('Painting', 'Wall painting, texture, wallpaper & more', 649),
  ('Carpentry', 'Furniture repair, fitting, polishing & more', 249),
  ('Pest Control', 'Cockroach, termite, mosquito & more', 449);
