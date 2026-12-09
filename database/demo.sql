-- Optional manual demo data. Run this after schema.sql if you want a second trek.
START TRANSACTION;

INSERT INTO treks (
  name, slug, short_description, full_description, destination, starting_point,
  category, difficulty, nights, days, altitude, temperature, best_season,
  price_mode, price, gst_percent, cover_image, status, featured, display_order
) VALUES (
  'Hampta Pass Trek', 'hampta-pass-trek',
  'A dramatic crossover trek from Manali to Chandratal Lake.',
  'Cross lush valleys, high mountain passes and the stark landscapes of Spiti.',
  'Himachal Pradesh, India', 'Manali', 'Himalayan Trek', 'Moderate', 4, 5,
  '14,100 ft', '5°C to -5°C', 'June to October', 'fixed', 12999.00, 5.00,
  '', 'published', 0, 2
);
SET @demo_trek_id = LAST_INSERT_ID();

INSERT INTO itinerary_days
  (trek_id, day_number, title, route, description, altitude, trek_distance,
   trek_duration, drive_distance, drive_duration, meals, accommodation, image)
VALUES
  (@demo_trek_id, 1, 'Manali to Jobra', 'Manali → Jobra',
   'Drive to Jobra and hike to the first campsite.', '9,800 ft', '4 km',
   '3 hours', '42 km', '2 hours', 'Lunch, Snacks & Dinner',
   'Tents on sharing basis', '');

INSERT INTO trek_items (trek_id, type, text, display_order) VALUES
  (@demo_trek_id, 'inclusion', 'Certified trek leader and camping equipment.', 1),
  (@demo_trek_id, 'exclusion', 'Personal expenses and travel insurance.', 1),
  (@demo_trek_id, 'highlight', 'Cross Hampta Pass and visit Chandratal Lake.', 1);

INSERT INTO trek_batches
  (trek_id, departure_date, return_date, total_seats, booked_seats, price, status, notes)
VALUES
  (@demo_trek_id, '2027-06-12', '2027-06-16', 12, 0, 12999.00, 'Open', 'Demo batch');

COMMIT;
