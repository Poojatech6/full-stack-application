-- Seeding sample passenger data for testing
INSERT INTO passengers (name, email, phone, booking_reference, flight_number, travel_date) VALUES
('John Smith', 'john.smith@email.com', '+1-555-0101', 'ABC123', 'AI101', '2024-01-15'),
('Sarah Johnson', 'sarah.johnson@email.com', '+1-555-0102', 'DEF456', 'AI102', '2024-01-16'),
('Michael Brown', 'michael.brown@email.com', '+1-555-0103', 'GHI789', 'AI103', '2024-01-17'),
('Emily Davis', 'emily.davis@email.com', '+1-555-0104', 'JKL012', 'AI104', '2024-01-18'),
('David Wilson', 'david.wilson@email.com', '+1-555-0105', 'MNO345', 'AI105', '2024-01-19'),
('Lisa Anderson', 'lisa.anderson@email.com', '+1-555-0106', 'PQR678', 'AI106', '2024-01-20'),
('Robert Taylor', 'robert.taylor@email.com', '+1-555-0107', 'STU901', 'AI107', '2024-01-21'),
('Jennifer Martinez', 'jennifer.martinez@email.com', '+1-555-0108', 'VWX234', 'AI108', '2024-01-22');

-- Create corresponding invoice records with pending status
INSERT INTO invoices (passenger_id, download_status, parse_status) 
SELECT id, 'pending', 'pending' FROM passengers;
