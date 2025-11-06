export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  email: string;
  phone: string;
  qualification: string;
  experience_years: number;
  available_days: string[];
  consultation_fee: number;
  created_at: string;
}

export interface Patient {
  id: string;
  name: string;
  email?: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  blood_group?: string;
  address?: string;
  emergency_contact?: string;
  medical_history?: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  reason: string;
  notes?: string;
  created_at: string;
  patients?: Patient;
  doctors?: Doctor;
}

export interface Ward {
  id: string;
  ward_number: string;
  ward_type: string;
  total_beds: number;
  occupied_beds: number;
  floor: number;
  created_at: string;
}

export interface WardAdmission {
  id: string;
  patient_id: string;
  ward_id: string;
  bed_number: string;
  admission_date: string;
  discharge_date?: string;
  status: 'admitted' | 'discharged';
  diagnosis: string;
  attending_doctor_id: string;
  created_at: string;
  patients?: Patient;
  wards?: Ward;
  doctors?: Doctor;
}

export interface Billing {
  id: string;
  patient_id: string;
  appointment_id?: string;
  admission_id?: string;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  payment_status: 'paid' | 'pending' | 'partial';
  payment_method?: string;
  bill_date: string;
  insurance_company?: string;
  insurance_claim_number?: string;
  created_at: string;
  patients?: Patient;
}

export interface BillingItem {
  id: string;
  billing_id: string;
  item_type: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}
