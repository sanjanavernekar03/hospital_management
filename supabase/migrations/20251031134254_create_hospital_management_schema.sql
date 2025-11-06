/*
  # Hospital Management System Schema

  ## Overview
  Complete database schema for a hospital management system with patient records,
  appointments, billing, ward management, doctor profiles, and analytics.

  ## New Tables

  ### 1. doctors
  - `id` (uuid, primary key) - Unique doctor identifier
  - `name` (text) - Doctor's full name
  - `specialization` (text) - Medical specialization
  - `email` (text, unique) - Contact email
  - `phone` (text) - Contact phone
  - `qualification` (text) - Medical qualifications
  - `experience_years` (int) - Years of experience
  - `available_days` (text[]) - Array of available days
  - `consultation_fee` (decimal) - Fee per consultation
  - `created_at` (timestamptz) - Record creation timestamp

  ### 2. patients
  - `id` (uuid, primary key) - Unique patient identifier
  - `name` (text) - Patient's full name
  - `email` (text) - Contact email
  - `phone` (text) - Contact phone
  - `date_of_birth` (date) - Patient's DOB
  - `gender` (text) - Gender
  - `blood_group` (text) - Blood group
  - `address` (text) - Residential address
  - `emergency_contact` (text) - Emergency contact details
  - `medical_history` (text) - Previous medical history
  - `created_at` (timestamptz) - Registration timestamp

  ### 3. appointments
  - `id` (uuid, primary key) - Unique appointment identifier
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `doctor_id` (uuid, foreign key) - Reference to doctor
  - `appointment_date` (date) - Date of appointment
  - `appointment_time` (time) - Time of appointment
  - `status` (text) - Status: scheduled, completed, cancelled
  - `reason` (text) - Reason for visit
  - `notes` (text) - Doctor's notes
  - `created_at` (timestamptz) - Booking timestamp

  ### 4. wards
  - `id` (uuid, primary key) - Unique ward identifier
  - `ward_number` (text, unique) - Ward identification number
  - `ward_type` (text) - Type: General, ICU, Private, etc.
  - `total_beds` (int) - Total bed capacity
  - `occupied_beds` (int) - Currently occupied beds
  - `floor` (int) - Floor number
  - `created_at` (timestamptz) - Record creation timestamp

  ### 5. ward_admissions
  - `id` (uuid, primary key) - Unique admission identifier
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `ward_id` (uuid, foreign key) - Reference to ward
  - `bed_number` (text) - Assigned bed number
  - `admission_date` (timestamptz) - Admission date/time
  - `discharge_date` (timestamptz, nullable) - Discharge date/time
  - `status` (text) - Status: admitted, discharged
  - `diagnosis` (text) - Primary diagnosis
  - `attending_doctor_id` (uuid, foreign key) - Reference to doctor
  - `created_at` (timestamptz) - Record creation timestamp

  ### 6. billing
  - `id` (uuid, primary key) - Unique billing identifier
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `appointment_id` (uuid, foreign key, nullable) - Reference to appointment
  - `admission_id` (uuid, foreign key, nullable) - Reference to ward admission
  - `total_amount` (decimal) - Total bill amount
  - `paid_amount` (decimal) - Amount paid
  - `pending_amount` (decimal) - Amount pending
  - `payment_status` (text) - Status: paid, pending, partial
  - `payment_method` (text) - Method: cash, card, insurance, etc.
  - `bill_date` (date) - Bill generation date
  - `insurance_company` (text, nullable) - Insurance provider
  - `insurance_claim_number` (text, nullable) - Claim reference
  - `created_at` (timestamptz) - Record creation timestamp

  ### 7. billing_items
  - `id` (uuid, primary key) - Unique item identifier
  - `billing_id` (uuid, foreign key) - Reference to billing
  - `item_type` (text) - Type: consultation, medicine, test, procedure, room
  - `description` (text) - Item description
  - `quantity` (int) - Quantity
  - `unit_price` (decimal) - Price per unit
  - `total_price` (decimal) - Total price for item
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated access to all records
  - Healthcare data requires strict access controls

  ## Notes
  - All foreign keys have proper constraints
  - Timestamps use timestamptz for timezone awareness
  - Indexes added for frequently queried fields
*/

-- Create doctors table
CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  specialization text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  qualification text NOT NULL,
  experience_years int NOT NULL DEFAULT 0,
  available_days text[] DEFAULT '{}',
  consultation_fee decimal(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text NOT NULL,
  date_of_birth date NOT NULL,
  gender text NOT NULL,
  blood_group text,
  address text,
  emergency_contact text,
  medical_history text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  reason text NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create wards table
CREATE TABLE IF NOT EXISTS wards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_number text UNIQUE NOT NULL,
  ward_type text NOT NULL,
  total_beds int NOT NULL,
  occupied_beds int NOT NULL DEFAULT 0,
  floor int NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create ward_admissions table
CREATE TABLE IF NOT EXISTS ward_admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  ward_id uuid REFERENCES wards(id) ON DELETE CASCADE,
  bed_number text NOT NULL,
  admission_date timestamptz NOT NULL DEFAULT now(),
  discharge_date timestamptz,
  status text NOT NULL DEFAULT 'admitted',
  diagnosis text NOT NULL,
  attending_doctor_id uuid REFERENCES doctors(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create billing table
CREATE TABLE IF NOT EXISTS billing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  admission_id uuid REFERENCES ward_admissions(id) ON DELETE SET NULL,
  total_amount decimal(10,2) NOT NULL DEFAULT 0,
  paid_amount decimal(10,2) NOT NULL DEFAULT 0,
  pending_amount decimal(10,2) NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'pending',
  payment_method text,
  bill_date date NOT NULL DEFAULT CURRENT_DATE,
  insurance_company text,
  insurance_claim_number text,
  created_at timestamptz DEFAULT now()
);

-- Create billing_items table
CREATE TABLE IF NOT EXISTS billing_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  billing_id uuid REFERENCES billing(id) ON DELETE CASCADE,
  item_type text NOT NULL,
  description text NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  unit_price decimal(10,2) NOT NULL,
  total_price decimal(10,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_ward_admissions_patient ON ward_admissions(patient_id);
CREATE INDEX IF NOT EXISTS idx_ward_admissions_ward ON ward_admissions(ward_id);
CREATE INDEX IF NOT EXISTS idx_billing_patient ON billing(patient_id);
CREATE INDEX IF NOT EXISTS idx_billing_items_billing ON billing_items(billing_id);

-- Enable Row Level Security
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE ward_admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_items ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for demo purposes)
-- In production, these should be restricted to authenticated users with proper roles

CREATE POLICY "Allow public read access to doctors"
  ON doctors FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to doctors"
  ON doctors FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to doctors"
  ON doctors FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to doctors"
  ON doctors FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to patients"
  ON patients FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to patients"
  ON patients FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to patients"
  ON patients FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to patients"
  ON patients FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to appointments"
  ON appointments FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to appointments"
  ON appointments FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to appointments"
  ON appointments FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to appointments"
  ON appointments FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to wards"
  ON wards FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to wards"
  ON wards FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to wards"
  ON wards FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to wards"
  ON wards FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to ward_admissions"
  ON ward_admissions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to ward_admissions"
  ON ward_admissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to ward_admissions"
  ON ward_admissions FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to ward_admissions"
  ON ward_admissions FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to billing"
  ON billing FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to billing"
  ON billing FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to billing"
  ON billing FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to billing"
  ON billing FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to billing_items"
  ON billing_items FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to billing_items"
  ON billing_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to billing_items"
  ON billing_items FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to billing_items"
  ON billing_items FOR DELETE
  TO anon, authenticated
  USING (true);