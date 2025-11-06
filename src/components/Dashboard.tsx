import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Users, Calendar, DollarSign, Bed, TrendingUp, Activity } from 'lucide-react';

interface Stats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  pendingBills: number;
  occupiedBeds: number;
  totalBeds: number;
  totalRevenue: number;
  paidRevenue: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalPatients: 0,
    totalDoctors: 0,
    todayAppointments: 0,
    pendingBills: 0,
    occupiedBeds: 0,
    totalBeds: 0,
    totalRevenue: 0,
    paidRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [
        patientsRes,
        doctorsRes,
        appointmentsRes,
        billsRes,
        wardsRes,
        revenueRes,
      ] = await Promise.all([
        supabase.from('patients').select('id', { count: 'exact' }),
        supabase.from('doctors').select('id', { count: 'exact' }),
        supabase.from('appointments').select('id', { count: 'exact' })
          .eq('appointment_date', new Date().toISOString().split('T')[0])
          .eq('status', 'scheduled'),
        supabase.from('billing').select('id', { count: 'exact' })
          .neq('payment_status', 'paid'),
        supabase.from('wards').select('occupied_beds, total_beds'),
        supabase.from('billing').select('total_amount, paid_amount'),
      ]);

      const totalBeds = wardsRes.data?.reduce((sum, ward) => sum + ward.total_beds, 0) || 0;
      const occupiedBeds = wardsRes.data?.reduce((sum, ward) => sum + ward.occupied_beds, 0) || 0;
      const totalRevenue = revenueRes.data?.reduce((sum, bill) => sum + bill.total_amount, 0) || 0;
      const paidRevenue = revenueRes.data?.reduce((sum, bill) => sum + bill.paid_amount, 0) || 0;

      setStats({
        totalPatients: patientsRes.count || 0,
        totalDoctors: doctorsRes.count || 0,
        todayAppointments: appointmentsRes.count || 0,
        pendingBills: billsRes.count || 0,
        occupiedBeds,
        totalBeds,
        totalRevenue,
        paidRevenue,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    icon: Icon,
    title,
    value,
    subtitle,
    color,
    bgColor,
    delay
  }: {
    icon: React.ElementType;
    title: string;
    value: string | number;
    subtitle?: string;
    color: string;
    bgColor: string;
    delay: number;
  }) => (
    <div
      className={`bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 p-6 border-2 border-gray-100 hover:${color}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`${bgColor} p-4 rounded-xl`}>
          <Icon className={`w-8 h-8 ${color}`} />
        </div>
        <TrendingUp className={`w-6 h-6 ${color}`} />
      </div>
      <h3 className="text-gray-600 text-sm font-semibold mb-2">{title}</h3>
      <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
      {subtitle && <p className="text-gray-500 text-sm">{subtitle}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 flex items-center gap-3 mb-2">
          <Activity className="w-10 h-10 text-blue-600" />
          Analytics Dashboard
        </h1>
        <p className="text-gray-600 text-lg">Real-time overview of hospital operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={Users}
          title="Total Patients"
          value={stats.totalPatients}
          color="text-blue-600"
          bgColor="bg-blue-50"
          delay={0}
        />
        <StatCard
          icon={Calendar}
          title="Today's Appointments"
          value={stats.todayAppointments}
          subtitle="Scheduled"
          color="text-green-600"
          bgColor="bg-green-50"
          delay={100}
        />
        <StatCard
          icon={DollarSign}
          title="Pending Bills"
          value={stats.pendingBills}
          subtitle="Awaiting payment"
          color="text-red-600"
          bgColor="bg-red-50"
          delay={200}
        />
        <StatCard
          icon={Bed}
          title="Bed Occupancy"
          value={`${stats.occupiedBeds}/${stats.totalBeds}`}
          subtitle={`${((stats.occupiedBeds / stats.totalBeds) * 100 || 0).toFixed(0)}% occupied`}
          color="text-purple-600"
          bgColor="bg-purple-50"
          delay={300}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border-2 border-gray-100 hover:shadow-2xl transition-all duration-300">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-green-600" />
            Revenue Overview
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 font-semibold">Total Revenue</span>
                <span className="text-2xl font-bold text-blue-600">${stats.totalRevenue.toFixed(2)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 font-semibold">Collected</span>
                <span className="text-2xl font-bold text-green-600">${stats.paidRevenue.toFixed(2)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(stats.paidRevenue / stats.totalRevenue) * 100 || 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 font-semibold">Pending</span>
                <span className="text-2xl font-bold text-red-600">
                  ${(stats.totalRevenue - stats.paidRevenue).toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-red-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${((stats.totalRevenue - stats.paidRevenue) / stats.totalRevenue) * 100 || 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-2 border-gray-100 hover:shadow-2xl transition-all duration-300">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-600" />
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border-2 border-blue-100">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-600" />
                <span className="font-semibold text-gray-700">Total Doctors</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">{stats.totalDoctors}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-100">
              <div className="flex items-center gap-3">
                <Calendar className="w-8 h-8 text-green-600" />
                <span className="font-semibold text-gray-700">Available Beds</span>
              </div>
              <span className="text-2xl font-bold text-green-600">{stats.totalBeds - stats.occupiedBeds}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border-2 border-purple-100">
              <div className="flex items-center gap-3">
                <Bed className="w-8 h-8 text-purple-600" />
                <span className="font-semibold text-gray-700">Occupancy Rate</span>
              </div>
              <span className="text-2xl font-bold text-purple-600">
                {((stats.occupiedBeds / stats.totalBeds) * 100 || 0).toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">Hospital Management System</h2>
        <p className="text-blue-50 text-lg mb-4">
          Welcome to the comprehensive hospital management dashboard. Monitor all key metrics and operations in real-time.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-sm text-blue-50">Patient Records</p>
            <p className="text-2xl font-bold">Active</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-sm text-blue-50">Appointments</p>
            <p className="text-2xl font-bold">Scheduled</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-sm text-blue-50">Billing</p>
            <p className="text-2xl font-bold">Automated</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-sm text-blue-50">Ward Status</p>
            <p className="text-2xl font-bold">Live</p>
          </div>
        </div>
      </div>
    </div>
  );
}
