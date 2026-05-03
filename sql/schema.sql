-- Create Database
CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

-- Create Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock_quantity INT NOT NULL DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed Data (Optional)
INSERT INTO products (name, sku, category, price, stock_quantity, description) VALUES
('Red Velvet Chair', 'RVC-001', 'Furniture', 120.00, 15, 'Elegant red velvet upholstered chair.'),
('Crimson Desk Lamp', 'CDL-002', 'Lighting', 45.00, 8, 'Modern desk lamp with a crimson red finish.'),
('Black Obsidian Vase', 'BOV-003', 'Decor', 35.00, 5, 'Sleek black obsidian glass vase.'),
('White Marble Coffee Table', 'WMC-004', 'Furniture', 250.00, 3, 'Solid white marble coffee table with black steel legs.');
