import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Patient, Doctor, Ward } from '../types';

interface AdmissionFormProps {
  onClose: () => void;
}

export default function AdmissionForm({ onClose }: AdmissionFormProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    ward_id: '',
    bed_number: '',
    diagnosis: '',
    attending_doctor_id: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
    fetchWards();
  }, []);

  const fetchPatients = async () => {
    const { data } = await supabase
      .from('patients')
      .select('id, name, phone')
      .order('name');
    setPatients(data || []);
  };

  const fetchDoctors = async () => {
    const { data } = await supabase
      .from('doctors')
      .select('id, name, specialization')
      .order('name');
    setDoctors(data || []);
  };

  const fetchWards = async () => {
    const { data } = await supabase
      .from('wards')
      .select('*')
      .order('ward_number');
    setWards(data || []);
  };

  const getAvailableWards = () => {
    return wards.filter(ward => ward.occupied_beds < ward.total_beds);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const selectedWard = wards.find(w => w.id === formData.ward_id);
      if (!selectedWard || selectedWard.occupied_beds >= selectedWard.total_beds) {
        alert('Selected ward has no available beds');
        setSaving(false);
        return;
      }

      const { error: admissionError } = await supabase
        .from('ward_admissions')
        .insert([{
          ...formData,
          status: 'admitted',
          admission_date: new Date().toISOString(),
        }]);

      if (admissionError) throw admissionError;

      const { error: wardError } = await supabase
        .from('wards')
        .update({ occupied_beds: selectedWard.occupied_beds + 1 })
        .eq('id', formData.ward_id);

      if (wardError) throw wardError;

      onClose();
    } catch (error) {
      console.error('Error admitting patient:', error);
      alert('Error admitting patient. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Patient *
        </label>
        <select
          required
          value={formData.patient_id}
          onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
        >
          <option value="">Select Patient</option>
          {patients.map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.name} - {patient.phone}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Ward * {getAvailableWards().length === 0 && <span className="text-red-600">(No available wards)</span>}
        </label>
        <select
          required
          value={formData.ward_id}
          onChange={(e) => setFormData({ ...formData, ward_id: e.target.value })}
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
        >
          <option value="">Select Ward</option>
          {getAvailableWards().map((ward) => (
            <option key={ward.id} value={ward.id}>
              {ward.ward_number} - {ward.ward_type} (Available: {ward.total_beds - ward.occupied_beds})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Bed Number *
        </label>
        <input
          type="text"
          required
          value={formData.bed_number}
          onChange={(e) => setFormData({ ...formData, bed_number: e.target.value })}
          placeholder="e.g., B-01, B-02"
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Attending Doctor *
        </label>
        <select
          required
          value={formData.attending_doctor_id}
          onChange={(e) => setFormData({ ...formData, attending_doctor_id: e.target.value })}
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
        >
          <option value="">Select Doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Diagnosis *
        </label>
        <textarea
          required
          value={formData.diagnosis}
          onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
          rows={3}
          placeholder="Enter primary diagnosis..."
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none resize-none"
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={saving || getAvailableWards().length === 0}
          className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Admitting Patient...' : 'Admit Patient'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-semibold"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
