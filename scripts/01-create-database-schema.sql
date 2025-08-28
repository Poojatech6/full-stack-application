-- Creating database schema for invoice management system
-- Create passengers table to store passenger data
CREATE TABLE IF NOT EXISTS passengers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  booking_reference VARCHAR(100) NOT NULL UNIQUE,
  flight_number VARCHAR(20),
  travel_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create invoices table to store invoice information
CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  passenger_id INTEGER REFERENCES passengers(id) ON DELETE CASCADE,
  invoice_number VARCHAR(100),
  invoice_date DATE,
  airline VARCHAR(100),
  amount DECIMAL(10, 2),
  gstin VARCHAR(50),
  pdf_path VARCHAR(500),
  download_status VARCHAR(20) DEFAULT 'pending', -- pending, success, not_found, error
  parse_status VARCHAR(20) DEFAULT 'pending', -- pending, success, error
  flagged_for_review BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_passengers_booking_ref ON passengers(booking_reference);
CREATE INDEX IF NOT EXISTS idx_invoices_passenger_id ON invoices(passenger_id);
CREATE INDEX IF NOT EXISTS idx_invoices_download_status ON invoices(download_status);
CREATE INDEX IF NOT EXISTS idx_invoices_parse_status ON invoices(parse_status);
