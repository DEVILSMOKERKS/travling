-- Himalayan Trails MySQL schema. The application creates the database first.

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS treks (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(180) NOT NULL, slug VARCHAR(180) NOT NULL,
  short_description TEXT NOT NULL, full_description TEXT NOT NULL,
  destination VARCHAR(180) NOT NULL, starting_point VARCHAR(180) NOT NULL,
  category VARCHAR(120) NOT NULL, difficulty VARCHAR(80) NOT NULL,
  nights TINYINT UNSIGNED NOT NULL DEFAULT 0, days TINYINT UNSIGNED NOT NULL DEFAULT 0,
  altitude VARCHAR(120) NOT NULL, temperature VARCHAR(120) NOT NULL,
  best_season VARCHAR(180) NOT NULL, price_mode VARCHAR(30) NOT NULL DEFAULT 'on_request',
  price DECIMAL(10,2) NULL, gst_percent DECIMAL(5,2) NOT NULL DEFAULT 5.00,
  cover_image VARCHAR(500) NOT NULL, status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  featured TINYINT(1) NOT NULL DEFAULT 0, display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_treks_slug (slug), KEY idx_treks_status_order (status, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS itinerary_days (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, trek_id INT UNSIGNED NOT NULL,
  day_number TINYINT UNSIGNED NOT NULL, title VARCHAR(180) NOT NULL, route VARCHAR(255) NOT NULL,
  description TEXT NOT NULL, altitude VARCHAR(120) NOT NULL, trek_distance VARCHAR(80) NOT NULL,
  trek_duration VARCHAR(80) NOT NULL, drive_distance VARCHAR(80) NOT NULL,
  drive_duration VARCHAR(80) NOT NULL, meals VARCHAR(255) NOT NULL,
  accommodation VARCHAR(255) NOT NULL, image VARCHAR(500) NOT NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_itinerary_trek_day (trek_id, day_number),
  CONSTRAINT fk_itinerary_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS trek_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, trek_id INT UNSIGNED NOT NULL,
  type VARCHAR(30) NOT NULL, text TEXT NOT NULL, display_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY idx_trek_items_trek (trek_id, type, display_order),
  CONSTRAINT fk_trek_items_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS trek_batches (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, trek_id INT UNSIGNED NOT NULL,
  departure_date DATE NOT NULL, return_date DATE NULL,
  total_seats INT UNSIGNED NOT NULL DEFAULT 12, booked_seats INT UNSIGNED NOT NULL DEFAULT 0,
  price DECIMAL(10,2) NULL, status VARCHAR(40) NOT NULL DEFAULT 'Open', notes VARCHAR(500) NOT NULL,
  PRIMARY KEY (id), KEY idx_batches_date (departure_date),
  CONSTRAINT fk_batches_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS faqs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, question VARCHAR(500) NOT NULL, answer TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0, PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT, inquiry_no VARCHAR(40) NOT NULL,
  name VARCHAR(120) NOT NULL, phone VARCHAR(40) NOT NULL, email VARCHAR(255) NOT NULL,
  trek_id INT UNSIGNED NULL, batch_id INT UNSIGNED NULL, travelers INT UNSIGNED NOT NULL DEFAULT 1,
  pickup VARCHAR(160) NOT NULL, message TEXT NOT NULL, status VARCHAR(30) NOT NULL DEFAULT 'New',
  internal_notes TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uq_inquiries_number (inquiry_no), KEY idx_inquiries_created (created_at),
  CONSTRAINT fk_inquiries_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE SET NULL,
  CONSTRAINT fk_inquiries_batch FOREIGN KEY (batch_id) REFERENCES trek_batches(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  `key` VARCHAR(100) NOT NULL, value TEXT NOT NULL, PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
