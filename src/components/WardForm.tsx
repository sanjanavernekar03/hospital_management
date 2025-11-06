import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface WardFormProps {
  onClose: () => void;
}

export default function WardForm({ onClose }: WardFormProps) {
  const [formData, setFormData] = useState({
    ward_number: '',
    ward_type: 'General',
    total_beds: 10,
    floor: 1,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from('wards')
        .insert([{ ...formData, occupied_beds: 0 }]);

      if (error) throw error;
      onClose();
    } catch (error) {
      console.error('Error creating ward:', error);
      alert('Error creating ward. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Ward Number *
        </label>
        <input
          type="text"
          required
          value={formData.ward_number}
          onChange={(e) => setFormData({ ...formData, ward_number: e.target.value })}
          placeholder="e.g., W-101, ICU-1"
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Ward Type *
        </label>
        <select
          value={formData.ward_type}
          onChange={(e) => setFormData({ ...formData, ward_type: e.target.value })}
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
        >
          <option value="General">General</option>
          <option value="ICU">ICU</option>
          <option value="Private">Private</option>
          <option value="Semi-Private">Semi-Private</option>
          <option value="Emergency">Emergency</option>
          <option value="Pediatric">Pediatric</option>
          <option value="Maternity">Maternity</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Total Beds *
          </label>
          <input
            type="number"
            required
            min="1"
            value={formData.total_beds}
            onChange={(e) => setFormData({ ...formData, total_beds: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Floor *
          </label>
          <input
            type="number"
            required
            min="0"
            value={formData.floor}
            onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Creating Ward...' : 'Create Ward'}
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
