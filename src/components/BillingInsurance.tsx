import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Billing, BillingItem } from '../types';
import { DollarSign, Plus, X, CreditCard, FileText } from 'lucide-react';
import BillingForm from './BillingForm';

export default function BillingInsurance() {
  const [bills, setBills] = useState<Billing[]>([]);
  const [filteredBills, setFilteredBills] = useState<Billing[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedBill, setSelectedBill] = useState<string | null>(null);
  const [billItems, setBillItems] = useState<BillingItem[]>([]);

  useEffect(() => {
    fetchBills();
  }, []);

  useEffect(() => {
    if (filterStatus === 'all') {
      setFilteredBills(bills);
    } else {
      setFilteredBills(bills.filter(bill => bill.payment_status === filterStatus));
    }
  }, [filterStatus, bills]);

  const fetchBills = async () => {
    try {
      const { data, error } = await supabase
        .from('billing')
        .select(`
          *,
          patients (name, phone)
        `)
        .order('bill_date', { ascending: false });

      if (error) throw error;
      setBills(data || []);
      setFilteredBills(data || []);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBillItems = async (billingId: string) => {
    try {
      const { data, error } = await supabase
        .from('billing_items')
        .select('*')
        .eq('billing_id', billingId);

      if (error) throw error;
      setBillItems(data || []);
      setSelectedBill(billingId);
    } catch (error) {
      console.error('Error fetching bill items:', error);
    }
  };

  const handlePayment = async (billId: string, paymentAmount: number) => {
    const bill = bills.find(b => b.id === billId);
    if (!bill) return;

    const newPaidAmount = bill.paid_amount + paymentAmount;
    const newPendingAmount = bill.total_amount - newPaidAmount;
    const newStatus = newPendingAmount <= 0 ? 'paid' : newPendingAmount < bill.total_amount ? 'partial' : 'pending';

    try {
      const { error } = await supabase
        .from('billing')
        .update({
          paid_amount: newPaidAmount,
          pending_amount: newPendingAmount,
          payment_status: newStatus,
        })
        .eq('id', billId);

      if (error) throw error;
      fetchBills();
    } catch (error) {
      console.error('Error updating payment:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      paid: 'bg-green-100 text-green-800 border-green-300',
      pending: 'bg-red-100 text-red-800 border-red-300',
      partial: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-blue-600" />
              Billing & Insurance
            </h2>
            <p className="text-gray-600 mt-1">Manage bills, payments, and insurance claims</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            Create New Bill
          </button>
        </div>

        <div className="flex gap-3 mb-6">
          {['all', 'pending', 'partial', 'paid'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 ${
                filterStatus === status
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredBills.map((bill, index) => (
            <div
              key={bill.id}
              className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 p-6 border-2 border-gray-100 hover:border-blue-200"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">
                      {bill.patients?.name}
                    </h3>
                    <p className="text-sm text-gray-600">{bill.patients?.phone}</p>
                  </div>
                </div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border-2 ${getStatusBadge(bill.payment_status)}`}>
                  {bill.payment_status.toUpperCase()}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-700">Bill Date:</span>
                  <span className="font-semibold">{new Date(bill.bill_date).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-700">Total Amount:</span>
                  <span className="font-bold text-lg text-blue-600">${bill.total_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-700">Paid Amount:</span>
                  <span className="font-semibold text-green-600">${bill.paid_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-700">Pending Amount:</span>
                  <span className="font-semibold text-red-600">${bill.pending_amount.toFixed(2)}</span>
                </div>

                {bill.payment_method && (
                  <div className="flex items-center gap-2 py-2 bg-gray-50 px-3 rounded-lg">
                    <CreditCard className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">Payment Method: {bill.payment_method}</span>
                  </div>
                )}

                {bill.insurance_company && (
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">Insurance:</span> {bill.insurance_company}
                    </p>
                    {bill.insurance_claim_number && (
                      <p className="text-xs text-gray-600 mt-1">
                        Claim #: {bill.insurance_claim_number}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => fetchBillItems(bill.id)}
                  className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200 font-medium"
                >
                  View Items
                </button>
                {bill.pending_amount > 0 && (
                  <button
                    onClick={() => {
                      const amount = prompt(`Enter payment amount (Pending: $${bill.pending_amount.toFixed(2)}):`);
                      if (amount && !isNaN(parseFloat(amount))) {
                        handlePayment(bill.id, parseFloat(amount));
                      }
                    }}
                    className="flex-1 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors duration-200 font-medium"
                  >
                    Record Payment
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredBills.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No bills found</p>
        </div>
      )}

      {selectedBill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto transform animate-slideUp">
            <div className="sticky top-0 bg-white border-b-2 border-gray-100 p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Bill Items</h3>
              <button
                onClick={() => setSelectedBill(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {billItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{item.description}</h4>
                      <p className="text-sm text-gray-600">
                        Type: {item.item_type} | Qty: {item.quantity} | Unit Price: ${item.unit_price.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-600">${item.total_price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
              {billItems.length === 0 && (
                <p className="text-center text-gray-500 py-8">No items found for this bill</p>
              )}
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transform animate-slideUp">
            <div className="sticky top-0 bg-white border-b-2 border-gray-100 p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Create New Bill</h3>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <BillingForm onClose={() => { setShowForm(false); fetchBills(); }} />
          </div>
        </div>
      )}
    </div>
  );
}
