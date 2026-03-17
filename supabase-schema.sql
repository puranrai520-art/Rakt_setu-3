-- ============================================================
-- RaktSetu Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor to create tables
-- ============================================================

-- Blood Requests
CREATE TABLE IF NOT EXISTS blood_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    patient_name TEXT NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    units_needed INTEGER DEFAULT 1,
    hospital_name TEXT,
    urgency TEXT DEFAULT 'normal' CHECK (urgency IN ('normal','urgent','critical')),
    status TEXT DEFAULT 'open' CHECK (status IN ('open','fulfilled','cancelled')),
    gender TEXT CHECK (gender IN ('male','female','other')),
    hemoglobin NUMERIC,
    weight NUMERIC,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    contact_phone TEXT,
    notes TEXT,
    created_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hospitals
CREATE TABLE IF NOT EXISTS hospitals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    location TEXT,
    city TEXT DEFAULT 'Kanpur',
    state TEXT DEFAULT 'Uttar Pradesh',
    address TEXT,
    phone TEXT,
    has_blood_bank BOOLEAN DEFAULT FALSE,
    emergency_available BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blood Centers
CREATE TABLE IF NOT EXISTS blood_centers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    district TEXT DEFAULT 'Kanpur',
    type TEXT,
    contact_person TEXT,
    mobile TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Eligibility Checks
CREATE TABLE IF NOT EXISTS eligibility_checks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    age NUMERIC,
    weight NUMERIC,
    hemoglobin NUMERIC,
    last_donated DATE,
    has_chronic_disease BOOLEAN DEFAULT FALSE,
    is_pregnant BOOLEAN DEFAULT FALSE,
    recent_surgery BOOLEAN DEFAULT FALSE,
    recent_tattoo BOOLEAN DEFAULT FALSE,
    on_medication BOOLEAN DEFAULT FALSE,
    result BOOLEAN,
    reasons TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Donations
CREATE TABLE IF NOT EXISTS donations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT,
    donor_name TEXT,
    donor_email TEXT,
    blood_group TEXT CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    units INTEGER DEFAULT 1,
    hospital_name TEXT,
    request_id UUID REFERENCES blood_requests(id),
    donated_at DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Enable Realtime for blood_requests (for SOS alerts)
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE blood_requests;

-- ============================================================
-- Row Level Security (RLS) - permissive for now
-- Tighten as needed for production
-- ============================================================
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE eligibility_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Public read blood_requests" ON blood_requests FOR SELECT USING (true);
CREATE POLICY "Public insert blood_requests" ON blood_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update blood_requests" ON blood_requests FOR UPDATE USING (true);

CREATE POLICY "Public read hospitals" ON hospitals FOR SELECT USING (true);
CREATE POLICY "Public read blood_centers" ON blood_centers FOR SELECT USING (true);

CREATE POLICY "Public insert eligibility_checks" ON eligibility_checks FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read eligibility_checks" ON eligibility_checks FOR SELECT USING (true);

CREATE POLICY "Public read donations" ON donations FOR SELECT USING (true);
CREATE POLICY "Public insert donations" ON donations FOR INSERT WITH CHECK (true);
