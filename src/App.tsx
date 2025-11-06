import { useState } from 'react';
import Dashboard from './components/Dashboard';
import PatientManagement from './components/PatientManagement';
import AppointmentScheduling from './components/AppointmentScheduling';
import BillingInsurance from './components/BillingInsurance';
import WardManagement from './components/WardManagement';
import DoctorModule from './components/DoctorModule';
import Navigation from './components/Navigation';

type View = 'dashboard' | 'patients' | 'appointments' | 'billing' | 'wards' | 'doctors';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'patients':
        return <PatientManagement />;
      case 'appointments':
        return <AppointmentScheduling />;
      case 'billing':
        return <BillingInsurance />;
      case 'wards':
        return <WardManagement />;
      case 'doctors':
        return <DoctorModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />
      <main className="transition-all duration-300">
        {renderView()}
      </main>
    </div>
  );
}

export default App;
