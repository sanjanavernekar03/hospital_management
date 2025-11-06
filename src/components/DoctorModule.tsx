import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Doctor, Appointment } from '../types';
import { Stethoscope, Plus, Edit, Trash2, X, Calendar, Users } from 'lucide-react';
import DoctorForm from './DoctorForm';

export default function DoctorModule() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [doctorAppointments, setDoctorAppointments] = useState<Appointment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      fetchDoctorAppointments(selectedDoctor.id);
    }
  }, [selectedDoctor]);

  const fetchDoctors = async () => {
    try {
      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .order('name');

      if (error) throw error;
      setDoctors(data || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctorAppointments = async (doctorId: string) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patients (name, phone)
        `)
        .eq('doctor_id', doctorId)
        .order('appointment_date', { ascending: false })
        .limit(10);

      if (error) throw error;
      setDoctorAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this doctor?')) return;

    try {
      const { error } = await supabase
        .from('doctors')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchDoctors();
      if (selectedDoctor?.id === id) {
        setSelectedDoctor(null);
      }
    } catch (error) {
      console.error('Error deleting doctor:', error);
    }
  };

  const handleEdit = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingDoctor(null);
    fetchDoctors();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Stethoscope className="w-8 h-8 text-blue-600" />
              Doctor Management
            </h2>
            <p className="text-gray-600 mt-1">Manage doctor profiles and schedules</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            Add New Doctor
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Doctors List</h3>
            {doctors.map((doctor, index) => (
              <div
                key={doctor.id}
                onClick={() => setSelectedDoctor(doctor)}
                className={`bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 p-4 border-2 cursor-pointer ${
                  selectedDoctor?.id === doctor.id ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-blue-200'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-lg">
                      <Stethoscope className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">{doctor.name}</h4>
                      <p className="text-xs text-blue-600">{doctor.specialization}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-600">
                    <span className="font-semibold">Experience:</span> {doctor.experience_years} years
                  </p>
                  <p className="text-gray-600">
                    <span className="font-semibold">Fee:</span> ${doctor.consultation_fee}
                  </p>
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(doctor);
                    }}
                    className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 text-sm font-medium"
                  >
                    <Edit className="w-4 h-4 inline mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(doctor.id);
                    }}
                    className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors duration-200 text-sm font-medium"
                  >
                    <Trash2 className="w-4 h-4 inline mr-1" />
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {doctors.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <Stethoscope className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No doctors found</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            {selectedDoctor ? (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-md p-6 border-2 border-gray-100">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-4 rounded-xl">
                      <Stethoscope className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">{selectedDoctor.name}</h3>
                      <p className="text-blue-600 font-semibold">{selectedDoctor.specialization}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Email</p>
                      <p className="font-semibold text-gray-800">{selectedDoctor.email}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Phone</p>
                      <p className="font-semibold text-gray-800">{selectedDoctor.phone}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Qualification</p>
                      <p className="font-semibold text-gray-800">{selectedDoctor.qualification}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Experience</p>
                      <p className="font-semibold text-gray-800">{selectedDoctor.experience_years} years</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Consultation Fee</p>
                      <p className="font-semibold text-green-600 text-xl">${selectedDoctor.consultation_fee}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Available Days</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedDoctor.available_days.map((day) => (
                          <span key={day} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6 border-2 border-gray-100">
                  <h4 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-blue-600" />
                    Recent Appointments
                  </h4>
                  <div className="space-y-3">
                    {doctorAppointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-colors duration-200"
                      >
                        <div className="flex items-center gap-3">
                          <Users className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-semibold text-gray-800">{appointment.patients?.name}</p>
                            <p className="text-sm text-gray-600">{appointment.patients?.phone}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-800">
                            {new Date(appointment.appointment_date).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-600">{appointment.appointment_time}</p>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold mt-1 ${
                            appointment.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {appointment.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {doctorAppointments.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No appointments found for this doctor
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-12 text-center border-2 border-gray-100">
                <Stethoscope className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-xl">Select a doctor to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform animate-slideUp">
            <div className="sticky top-0 bg-white border-b-2 border-gray-100 p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">
                {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
              </h3>
              <button
                onClick={handleFormClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <DoctorForm doctor={editingDoctor} onClose={handleFormClose} />
          </div>
        </div>
      )}
    </div>
  );
}
