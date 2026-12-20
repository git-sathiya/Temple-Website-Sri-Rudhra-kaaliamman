-- ==========================================
-- Supabase / PostgreSQL Database Setup Script
-- Sri Ruthra Kaliamman Temple Website
-- ==========================================
-- This script creates the 4 tables required to handle booking forms and sign-ups
-- with up to 25,000 active records.
-- It enables Row Level Security (RLS) and defines insert-only policies for public users.

-- ------------------------------------------
-- 1. Table: volunteers (volunteer.html)
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.volunteers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Personal details
    full_name TEXT NOT NULL,
    dob DATE NOT NULL,
    gender TEXT NOT NULL,
    nationality TEXT NOT NULL,
    nric TEXT,
    
    -- Contact details
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    
    -- Interests & Availability
    roles TEXT[] NOT NULL DEFAULT '{}', -- Store multiple checkbox values as text array
    roles_other TEXT,
    days TEXT[] NOT NULL DEFAULT '{}', -- Store available days
    time_slots TEXT[] NOT NULL DEFAULT '{}', -- Store preferred time slots
    commitment TEXT NOT NULL,
    
    -- Experience & Skills
    has_experience TEXT NOT NULL,
    experience_details TEXT,
    skills TEXT,
    languages TEXT[] NOT NULL DEFAULT '{}',
    languages_other TEXT,
    is_member TEXT NOT NULL,
    hear_about TEXT,
    
    -- Emergency details
    emergency_name TEXT NOT NULL,
    emergency_relation TEXT NOT NULL,
    emergency_phone TEXT NOT NULL,
    
    -- Consent & Signatures
    pdpa_consent BOOLEAN NOT NULL DEFAULT FALSE,
    declarant_name TEXT NOT NULL,
    declaration_date DATE NOT NULL,
    declaration_confirm BOOLEAN NOT NULL DEFAULT FALSE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;

-- Enable Public Insertion (Anyone can sign up, only authenticated admins can read)
CREATE POLICY "Enable public insert for volunteers" 
ON public.volunteers 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Enable admin read/select for volunteers" 
ON public.volunteers 
FOR SELECT 
USING (auth.role() = 'authenticated');


-- ------------------------------------------
-- 2. Table: hall_bookings (hall-booking.html)
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.hall_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Contact details
    contact_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    contact_address TEXT,
    relationship TEXT NOT NULL,
    
    -- Event details
    ceremony_types TEXT[] NOT NULL DEFAULT '{}',
    other_ceremony TEXT,
    event_date DATE NOT NULL,
    alt_event_date DATE,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    guest_count INTEGER NOT NULL,
    hall_preference TEXT,
    
    -- Requirements
    catering TEXT,
    decoration TEXT,
    equipment TEXT[] NOT NULL DEFAULT '{}',
    special_requests TEXT,
    
    -- Declaration
    declaration BOOLEAN NOT NULL DEFAULT FALSE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.hall_bookings ENABLE ROW LEVEL SECURITY;

-- Enable Public Insertion
CREATE POLICY "Enable public insert for hall_bookings" 
ON public.hall_bookings 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Enable admin read/select for hall_bookings" 
ON public.hall_bookings 
FOR SELECT 
USING (auth.role() = 'authenticated');


-- ------------------------------------------
-- 3. Table: navarathiri_bookings (navarathiri-booking.html)
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.navarathiri_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Performer details
    group_name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    num_performers INTEGER NOT NULL,
    
    -- Performance details
    performance_types TEXT[] NOT NULL DEFAULT '{}',
    other_performance TEXT,
    performance_title TEXT,
    duration TEXT NOT NULL,
    preferred_days TEXT[] NOT NULL DEFAULT '{}',
    
    -- Technical Requirements & portfolio
    equipment TEXT[] NOT NULL DEFAULT '{}',
    equipment_other TEXT,
    bio TEXT,
    portfolio_link TEXT,
    sample_media_urls TEXT[] NOT NULL DEFAULT '{}', -- Store file URLs/paths uploaded to Supabase Storage
    
    -- Declaration
    declaration BOOLEAN NOT NULL DEFAULT FALSE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.navarathiri_bookings ENABLE ROW LEVEL SECURITY;

-- Enable Public Insertion
CREATE POLICY "Enable public insert for navarathiri_bookings" 
ON public.navarathiri_bookings 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Enable admin read/select for navarathiri_bookings" 
ON public.navarathiri_bookings 
FOR SELECT 
USING (auth.role() = 'authenticated');


-- ------------------------------------------
-- 4. Table: bursary_applications (bursary-application.html)
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.bursary_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Applicant particulars
    applicant_name TEXT NOT NULL,
    applicant_nric TEXT NOT NULL,
    applicant_dob DATE NOT NULL,
    nationality TEXT NOT NULL,
    home_address TEXT NOT NULL,
    gender TEXT NOT NULL,
    religion TEXT NOT NULL,
    school_name TEXT NOT NULL,
    school_class TEXT NOT NULL,
    student_email TEXT NOT NULL,
    applicant_volunteer TEXT NOT NULL,
    
    -- Father's particulars
    father_name TEXT,
    father_nationality TEXT,
    father_nric TEXT,
    father_occupation TEXT,
    father_income TEXT,
    father_contact TEXT,
    father_email TEXT,
    father_current_volunteer TEXT,
    father_willing_volunteer TEXT,
    
    -- Mother's particulars
    mother_name TEXT,
    mother_nationality TEXT,
    mother_nric TEXT,
    mother_occupation TEXT,
    mother_income TEXT,
    mother_contact TEXT,
    mother_email TEXT,
    mother_current_volunteer TEXT,
    mother_willing_volunteer TEXT,
    
    -- Sibling status
    sibling_applying TEXT NOT NULL,
    sibling_details TEXT,
    
    -- URLs for Uploaded Documents (stored in Supabase Storage)
    doc_birth_cert_url TEXT,
    doc_exam_results_urls TEXT[] NOT NULL DEFAULT '{}',
    doc_psle_url TEXT,
    doc_o_level_urls TEXT[] NOT NULL DEFAULT '{}',
    doc_tertiary_url TEXT,
    doc_income_proof_urls TEXT[] NOT NULL DEFAULT '{}',
    doc_other_urls TEXT[] NOT NULL DEFAULT '{}',
    doc_endorsement_url TEXT,
    
    -- PDPA Consent
    pdpa_consent BOOLEAN NOT NULL DEFAULT FALSE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.bursary_applications ENABLE ROW LEVEL SECURITY;

-- Enable Public Insertion
CREATE POLICY "Enable public insert for bursary_applications" 
ON public.bursary_applications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Enable admin read/select for bursary_applications" 
ON public.bursary_applications 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- ------------------------------------------
-- 5. Indexes for Performance (Handles up to 25,000 active records efficiently)
-- ------------------------------------------
CREATE INDEX IF NOT EXISTS idx_volunteers_email ON public.volunteers (email);
CREATE INDEX IF NOT EXISTS idx_hall_bookings_date ON public.hall_bookings (event_date);
CREATE INDEX IF NOT EXISTS idx_navarathiri_bookings_email ON public.navarathiri_bookings (contact_email);
CREATE INDEX IF NOT EXISTS idx_bursary_applications_nric ON public.bursary_applications (applicant_nric);

-- ------------------------------------------
-- 6. Storage Bucket & Policies for Form Attachments (Bursary, Navarathiri)
-- ------------------------------------------
-- Create a private bucket for submitted attachments (Birth Cert, Income Proof, Media, etc.)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('temple-attachments', 'temple-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Policy: Allow public applicants to upload attachments during submission
CREATE POLICY "Allow public upload to temple-attachments"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'temple-attachments');

-- Policy: Allow only authenticated admins to view/download attachments (PDPA Compliant)
CREATE POLICY "Allow authenticated admin read on temple-attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'temple-attachments' AND auth.role() = 'authenticated');

-- ------------------------------------------
-- 7. Admin DELETE Policies (Authenticated Admins Only — for Date-Range Cleanup)
-- ------------------------------------------
CREATE POLICY "Enable admin delete for volunteers"
ON public.volunteers FOR DELETE
USING (auth.role() = 'authenticated');

CREATE POLICY "Enable admin delete for hall_bookings"
ON public.hall_bookings FOR DELETE
USING (auth.role() = 'authenticated');

CREATE POLICY "Enable admin delete for navarathiri_bookings"
ON public.navarathiri_bookings FOR DELETE
USING (auth.role() = 'authenticated');

CREATE POLICY "Enable admin delete for bursary_applications"
ON public.bursary_applications FOR DELETE
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated admin delete on temple-attachments"
ON storage.objects FOR DELETE
USING (bucket_id = 'temple-attachments' AND auth.role() = 'authenticated');
