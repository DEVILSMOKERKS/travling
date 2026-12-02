CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS treks (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  slug VARCHAR(191) NOT NULL UNIQUE,
  short_description TEXT,
  full_description LONGTEXT,
  destination VARCHAR(191),
  starting_point VARCHAR(191),
  category VARCHAR(191),
  difficulty VARCHAR(100),
  nights INT DEFAULT 0,
  days INT DEFAULT 0,
  altitude VARCHAR(100),
  temperature VARCHAR(100),
  best_season VARCHAR(191),
  price_mode VARCHAR(50) DEFAULT 'on_request',
  price INT,
  gst_percent INT DEFAULT 5,
  cover_image TEXT,
  status VARCHAR(32) DEFAULT 'draft',
  featured TINYINT(1) DEFAULT 0,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_treks_status_order (status, display_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS itinerary_days (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  trek_id INT UNSIGNED NOT NULL,
  day_number INT NOT NULL,
  title VARCHAR(191) NOT NULL,
  route VARCHAR(255),
  description TEXT,
  altitude VARCHAR(100),
  trek_distance VARCHAR(100),
  trek_duration VARCHAR(100),
  drive_distance VARCHAR(100),
  drive_duration VARCHAR(100),
  meals TEXT,
  accommodation TEXT,
  image TEXT,
  KEY idx_itinerary_days_trek_day (trek_id, day_number),
  CONSTRAINT fk_itinerary_days_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS trek_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  trek_id INT UNSIGNED NOT NULL,
  type VARCHAR(32) NOT NULL,
  text TEXT NOT NULL,
  display_order INT DEFAULT 0,
  KEY idx_trek_items_trek_type_order (trek_id, type, display_order),
  CONSTRAINT fk_trek_items_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS trek_batches (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  trek_id INT UNSIGNED NOT NULL,
  departure_date DATE NOT NULL,
  return_date DATE,
  total_seats INT NOT NULL DEFAULT 12,
  booked_seats INT NOT NULL DEFAULT 0,
  price INT,
  status VARCHAR(50) DEFAULT 'Open',
  notes TEXT,
  KEY idx_trek_batches_trek_departure (trek_id, departure_date),
  CONSTRAINT fk_trek_batches_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  inquiry_no VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(254) NOT NULL DEFAULT '',
  trek_id INT UNSIGNED,
  batch_id INT UNSIGNED,
  travelers INT DEFAULT 1,
  pickup VARCHAR(160),
  message TEXT,
  status VARCHAR(32) DEFAULT 'New',
  internal_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_inquiries_created_at (created_at),
  KEY idx_inquiries_status_created_at (status, created_at),
  CONSTRAINT fk_inquiries_trek FOREIGN KEY (trek_id) REFERENCES treks(id) ON DELETE SET NULL,
  CONSTRAINT fk_inquiries_batch FOREIGN KEY (batch_id) REFERENCES trek_batches(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS faqs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  `key` VARCHAR(191) NOT NULL PRIMARY KEY,
  value TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
