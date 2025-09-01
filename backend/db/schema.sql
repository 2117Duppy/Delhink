-- PostgreSQL Schema for Hospitals Table
CREATE TABLE IF NOT EXISTS hospitals (
    id SERIAL PRIMARY KEY,
    hospital_id VARCHAR(255) UNIQUE NOT NULL,       -- Unique ID (registration number)
    hospital_name VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100) DEFAULT 'Delhi',
    contact_number VARCHAR(50),
    email VARCHAR(255) UNIQUE,
    
    -- Manual bed/patient info
    total_beds INTEGER DEFAULT 0,
    available_beds INTEGER DEFAULT 0,
    icu_beds INTEGER DEFAULT 0,
    general_beds INTEGER DEFAULT 0,
    maternity_beds INTEGER DEFAULT 0,
    special_care_beds INTEGER DEFAULT 0,
    total_patients INTEGER DEFAULT 0,
    last_updated_manual_data TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_hospitals_city ON hospitals(city);
CREATE INDEX IF NOT EXISTS idx_hospitals_name ON hospitals(hospital_name);
CREATE INDEX IF NOT EXISTS idx_hospitals_id ON hospitals(hospital_id);

-- Note:
-- Users table handles authentication. 'hospital_admin' role users are linked to a hospital_id.
-- You can create a foreign key if needed for mapping multiple users to hospitals.
