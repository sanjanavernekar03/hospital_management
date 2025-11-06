import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Patient } from '../types';
import { Plus, Trash2 } from 'lucide-react';

interface BillingFormProps {
  onClose: () => void;
}

interface BillItem {
  item_type: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export default function BillingForm({ onClose }: BillingFormProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    payment_method: '',
    insurance_company: '',
    insurance_claim_number: '',
  });
  const [items, setItems] = useState<BillItem[]>([{
    item_type: 'consultation',
    description: '',
    quantity: 1,
    unit_price: 0,
    total_price: 0,
  }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    const { data } = await supabase
      .from('patients')
      .select('id, name, phone')
      .order('name');
    setPatients(data || []);
  };

  const addItem = () => {
    setItems([...items, {
      item_type: 'consultation',
      description: '',
      quantity: 1,
      unit_price: 0,
      total_price: 0,
    }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof BillItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    if (field === 'quantity' || field === 'unit_price') {
      newItems[index].total_price = newItems[index].quantity * newItems[index].unit_price;
    }

    setItems(newItems);
  };

  const getTotalAmount = () => {
    return items.reduce((sum, item) => sum + item.total_price, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const totalAmount = getTotalAmount();

      const { data: billingData, error: billingError } = await supabase
        .from('billing')
        .insert([{
          patient_id: formData.patient_id,
          total_amount: totalAmount,
          paid_amount: 0,
          pending_amount: totalAmount,
          payment_status: 'pending',
          payment_method: formData.payment_method || null,
          bill_date: new Date().toISOString().split('T')[0],
          insurance_company: formData.insurance_company || null,
          insurance_claim_number: formData.insurance_claim_number || null,
        }])
        .select()
        .single();

      if (billingError) throw billingError;

      const itemsToInsert = items.map(item => ({
        billing_id: billingData.id,
        ...item,
      }));

      const { error: itemsError } = await supabase
        .from('billing_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      onClose();
    } catch (error) {
      console.error('Error creating bill:', error);
      alert('Error creating bill. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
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

      <div className="border-2 border-gray-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-bold text-gray-800">Bill Items</h4>
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200 space-y-3">
              <div className="flex gap-2">
                <select
                  value={item.item_type}
                  onChange={(e) => updateItem(index, 'item_type', e.target.value)}
                  className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none"
                >
                  <option value="consultation">Consultation</option>
                  <option value="medicine">Medicine</option>
                  <option value="test">Test</option>
                  <option value="procedure">Procedure</option>
                  <option value="room">Room Charges</option>
                </select>

                <input
                  type="text"
                  placeholder="Description"
                  required
                  value={item.description}
                  onChange={(e) => updateItem(index, 'description', e.target.value)}
                  className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none"
                />

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Unit Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={item.unit_price}
                    onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Total</label>
                  <input
                    type="number"
                    value={item.total_price.toFixed(2)}
                    readOnly
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg bg-gray-100 font-semibold text-blue-600"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t-2 border-gray-300">
          <div className="flex justify-between items-center">
            <span className="text-lg font-bold text-gray-800">Total Amount:</span>
            <span className="text-2xl font-bold text-blue-600">${getTotalAmount().toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Payment Method
          </label>
          <select
            value={formData.payment_method}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
          >
            <option value="">Select Method</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="insurance">Insurance</option>
            <option value="check">Check</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Insurance Company
          </label>
          <input
            type="text"
            value={formData.insurance_company}
            onChange={(e) => setFormData({ ...formData, insurance_company: e.target.value })}
            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Insurance Claim Number
          </label>
          <input
            type="text"
            value={formData.insurance_claim_number}
            onChange={(e) => setFormData({ ...formData, insurance_claim_number: e.target.value })}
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
          {saving ? 'Creating Bill...' : 'Create Bill'}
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
