-- Tokyo Travel Guide: database schema
-- Run: mysql -u root -p -e "source server/db/schema.sql"
-- WARNING (dev only): this drops and recreates the whole database,
-- including users and saved spots.

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS tokyo_guide;
CREATE DATABASE tokyo_guide CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tokyo_guide;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  slug VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255)
);

CREATE TABLE neighborhoods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  image_url VARCHAR(500)
);

CREATE TABLE spots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  neighborhood_id INT NOT NULL,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  short_description VARCHAR(255),          -- shown on cards
  description TEXT,                        -- shown on the detail page
  address VARCHAR(255),
  nearest_station VARCHAR(150),
  opening_hours VARCHAR(150),
  best_time_to_visit VARCHAR(150),
  budget_text VARCHAR(100),
  image_url VARCHAR(500),
  FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_spots_category (category_id),
  INDEX idx_spots_neighborhood (neighborhood_id)
);

CREATE TABLE saved_spots (
  user_id INT NOT NULL,
  spot_id INT NOT NULL,
  saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, spot_id),          -- a user can't save the same spot twice
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (spot_id) REFERENCES spots(id) ON DELETE CASCADE
);
