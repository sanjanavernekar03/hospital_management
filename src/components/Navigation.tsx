import { Activity, Users, Calendar, DollarSign, Bed, Stethoscope } from 'lucide-react';

type View = 'dashboard' | 'patients' | 'appointments' | 'billing' | 'wards' | 'doctors';

interface NavigationProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export default function Navigation({ currentView, onViewChange }: NavigationProps) {
  const navItems = [
    { id: 'dashboard' as View, label: 'Analytics', icon: Activity },
    { id: 'patients' as View, label: 'Patients', icon: Users },
    { id: 'appointments' as View, label: 'Appointments', icon: Calendar },
    { id: 'billing' as View, label: 'Billing', icon: DollarSign },
    { id: 'wards' as View, label: 'Wards', icon: Bed },
    { id: 'doctors' as View, label: 'Doctors', icon: Stethoscope },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50 border-b-2 border-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg transform hover:scale-110 transition-transform duration-300">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Hospital Management System
            </h1>
          </div>

          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg font-medium
                    transition-all duration-300 transform hover:scale-105
                    ${isActive
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
