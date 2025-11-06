import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Ward, WardAdmission } from '../types';
import { Bed, Plus, X, UserCheck, UserX } from 'lucide-react';
import WardForm from './WardForm';
import AdmissionForm from './AdmissionForm';

export default function WardManagement() {
  const [wards, setWards] = useState<Ward[]>([]);
  const [admissions, setAdmissions] = useState<WardAdmission[]>([]);
  const [showWardForm, setShowWardForm] = useState(false);
  const [showAdmissionForm, setShowAdmissionForm] = useState(false);
  const [selectedWard, setSelectedWard] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWards();
    fetchAdmissions();
  }, []);

  const fetchWards = async () => {
    try {
      const { data, error } = await supabase
        .from('wards')
        .select('*')
        .order('ward_number');

      if (error) throw error;
      setWards(data || []);
    } catch (error) {
      console.error('Error fetching wards:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('ward_admissions')
        .select(`
          *,
          patients (name, phone),
          wards (ward_number, ward_type),
          doctors (name, specialization)
        `)
        .eq('status', 'admitted')
        .order('admission_date', { ascending: false });

      if (error) throw error;
      setAdmissions(data || []);
    } catch (error) {
      console.error('Error fetching admissions:', error);
    }
  };

  const handleDischarge = async (admissionId: string, wardId: string) => {
    if (!confirm('Are you sure you want to discharge this patient?')) return;

    try {
      const { error: admissionError } = await supabase
        .from('ward_admissions')
        .update({
          status: 'discharged',
          discharge_date: new Date().toISOString(),
        })
        .eq('id', admissionId);

      if (admissionError) throw admissionError;

      const ward = wards.find(w => w.id === wardId);
      if (ward) {
        const { error: wardError } = await supabase
          .from('wards')
          .update({ occupied_beds: ward.occupied_beds - 1 })
          .eq('id', wardId);

        if (wardError) throw wardError;
      }

      fetchWards();
      fetchAdmissions();
    } catch (error) {
      console.error('Error discharging patient:', error);
    }
  };

  const getOccupancyColor = (ward: Ward) => {
    const percentage = (ward.occupied_beds / ward.total_beds) * 100;
    if (percentage >= 90) return 'text-red-600 bg-red-100';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const getOccupancyPercentage = (ward: Ward) => {
    return ((ward.occupied_beds / ward.total_beds) * 100).toFixed(0);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Bed className="w-8 h-8 text-blue-600" />
              Ward Management
            </h2>
            <p className="text-gray-600 mt-1">Manage hospital wards and patient admissions</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowWardForm(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              <Plus className="w-5 h-5" />
              Add Ward
            </button>
            <button
              onClick={() => setShowAdmissionForm(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              <UserCheck className="w-5 h-5" />
              Admit Patient
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Ward Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wards.map((ward, index) => (
                <div
                  key={ward.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 p-6 border-2 border-gray-100 hover:border-blue-200"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-lg">
                        <Bed className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-gray-800">{ward.ward_number}</h4>
                        <p className="text-sm text-gray-600">Floor {ward.floor}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getOccupancyColor(ward)}`}>
                      {getOccupancyPercentage(ward)}%
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-semibold">Type:</span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                        {ward.ward_type}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-semibold">Total Beds:</span>
                      <span className="text-gray-800 font-bold">{ward.total_beds}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-semibold">Occupied:</span>
                      <span className="text-red-600 font-bold">{ward.occupied_beds}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-semibold">Available:</span>
                      <span className="text-green-600 font-bold">{ward.total_beds - ward.occupied_beds}</span>
                    </div>
                  </div>

                  <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-500"
                      style={{ width: `${getOccupancyPercentage(ward)}%` }}
                    />
                  </div>

                  <button
                    onClick={() => setSelectedWard(ward.id)}
                    className="mt-4 w-full py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 font-medium"
                  >
                    View Patients
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Current Admissions</h3>
            <div className="space-y-4">
              {admissions
                .filter(admission => !selectedWard || admission.ward_id === selectedWard)
                .map((admission, index) => (
                  <div
                    key={admission.id}
                    className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 p-6 border-2 border-gray-100 hover:border-blue-200"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-3 rounded-lg">
                            <UserCheck className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-gray-800">
                              {admission.patients?.name}
                            </h4>
                            <p className="text-sm text-gray-600">{admission.patients?.phone}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gray-700">
                              <span className="font-semibold">Ward:</span>
                              <span>{admission.wards?.ward_number} ({admission.wards?.ward_type})</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                              <span className="font-semibold">Bed:</span>
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-semibold">
                                {admission.bed_number}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                              <span className="font-semibold">Doctor:</span>
                              <span>{admission.doctors?.name}</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gray-700">
                              <span className="font-semibold">Admitted:</span>
                              <span>{new Date(admission.admission_date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                              <span className="font-semibold">Diagnosis:</span>
                              <span className="text-red-600">{admission.diagnosis}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                              <span className="font-semibold">Specialization:</span>
                              <span className="text-blue-600">{admission.doctors?.specialization}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDischarge(admission.id, admission.ward_id)}
                        className="ml-4 p-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors duration-200"
                        title="Discharge Patient"
                      >
                        <UserX className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            {admissions.filter(admission => !selectedWard || admission.ward_id === selectedWard).length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <UserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No current admissions</p>
              </div>
            )}

            {selectedWard && (
              <button
                onClick={() => setSelectedWard(null)}
                className="mt-4 px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200 font-medium"
              >
                Show All Wards
              </button>
            )}
          </div>
        </>
      )}

      {showWardForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full transform animate-slideUp">
            <div className="sticky top-0 bg-white border-b-2 border-gray-100 p-6 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-2xl font-bold text-gray-800">Add New Ward</h3>
              <button
                onClick={() => setShowWardForm(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <WardForm onClose={() => { setShowWardForm(false); fetchWards(); }} />
          </div>
        </div>
      )}

      {showAdmissionForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform animate-slideUp">
            <div className="sticky top-0 bg-white border-b-2 border-gray-100 p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Admit Patient</h3>
              <button
                onClick={() => setShowAdmissionForm(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <AdmissionForm onClose={() => { setShowAdmissionForm(false); fetchWards(); fetchAdmissions(); }} />
          </div>
        </div>
      )}
    </div>
  );
}
