/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ClinicProvider, useClinic } from './context/ClinicContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Login } from './components/Login';
import { CardRoom } from './components/CardRoom';
import { TriageRoom } from './components/TriageRoom';
import { DoctorRoom } from './components/DoctorRoom';
import { LabRoom } from './components/LabRoom';
import { PharmacyRoom } from './components/PharmacyRoom';
import { AdminRoom } from './components/AdminRoom';
import { 
  Users, Stethoscope, HeartPulse, Beaker, Pill, ShieldAlert,
  LogOut, Award, Activity, CheckCircle, Globe, Clock
} from 'lucide-react';

function ClinicAppContent() {
  const { activeView, currentUser, login, logout, language, setLanguage } = useClinic();

  const renderActiveWorkspace = () => {
    if (!currentUser) return <Hero />;

    switch (currentUser.role) {
      case 'card':
        return <CardRoom />;
      case 'triage':
        return <TriageRoom />;
      case 'doctor':
        return <DoctorRoom />;
      case 'lab':
        return <LabRoom />;
      case 'pharmacy':
        return <PharmacyRoom />;
      case 'admin':
        return <AdminRoom />;
      default:
        return <Hero />;
    }
  };

  // Authenticated workspace rendering with left sidebar
  if (currentUser && activeView === 'workspace') {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex flex-col md:flex-row text-slate-800">
        
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col border-b md:border-b-0 md:border-r border-slate-700 shrink-0">
          
          {/* Brand header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-500/20">
                <Activity size={18} className="animate-pulse" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white tracking-tight">
                  {language === 'am' ? 'ዶክተር አስናቀ' : 'Dr. Asnake'}
                </h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">
                  {language === 'am' ? 'የአንገት በላይ ስፔሻሊት' : 'ENT Specialist'}
                </p>
              </div>
            </div>

            {/* Language toggle inside sidebar */}
            <button
              onClick={() => setLanguage(language === 'am' ? 'en' : 'am')}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-bold rounded-lg transition text-slate-300 border border-slate-700/50"
              title="Switch Language | ቋንቋ ቀይር"
            >
              {language === 'am' ? 'EN' : 'አማ'}
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 py-4 space-y-0.5">
            <div className="px-6 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {language === 'am' ? 'ክሊኒክ የስራ ክፍሎች' : 'Clinical Modules'}
            </div>

            {[
              { role: 'card', labelAm: 'ካርድ ክፍል (Card Room)', labelEn: 'Card Room', icon: Users },
              { role: 'triage', labelAm: 'ትሪያጅ ክፍል (Triage)', labelEn: 'Triage & Vitals', icon: HeartPulse },
              { role: 'doctor', labelAm: 'የዶክተር ክፍል (Doctor)', labelEn: 'Doctor Exam', icon: Stethoscope },
              { role: 'lab', labelAm: 'ላብራቶሪ ክፍል (Lab)', labelEn: 'ENT Laboratory', icon: Beaker },
              { role: 'pharmacy', labelAm: 'ፋርማሲ ክፍል (Pharmacy)', labelEn: 'Pharmacy', icon: Pill },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentUser.role === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => login(item.role, item.role)}
                  className={`w-full flex items-center px-6 py-3 text-xs font-semibold transition-all text-left border-r-4 cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-400 font-bold'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border-transparent'
                  }`}
                >
                  <Icon size={16} className={`mr-3 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span className="truncate">{language === 'am' ? item.labelAm : item.labelEn}</span>
                </button>
              );
            })}

            <div className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-t border-slate-800/40 mt-4">
              {language === 'am' ? 'የሲስተም ቁጥጥር' : 'System Administration'}
            </div>

            <button
              onClick={() => login('admin', 'admin')}
              className={`w-full flex items-center px-6 py-3 text-xs font-semibold transition-all text-left border-r-4 cursor-pointer ${
                currentUser.role === 'admin'
                  ? 'bg-blue-600 text-white border-blue-400 font-bold'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border-transparent'
              }`}
            >
              <ShieldAlert size={16} className={`mr-3 shrink-0 ${currentUser.role === 'admin' ? 'text-white' : 'text-slate-500'}`} />
              <span className="truncate">{language === 'am' ? 'አድሚን ክፍል (Admin)' : 'Admin Control Panel'}</span>
            </button>
          </nav>

          {/* User profile section at the bottom of sidebar */}
          <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/20">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {currentUser.fullName.charAt(0)}
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-bold text-white truncate max-w-[120px]">{currentUser.fullName}</p>
                <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold truncate">
                  {language === 'am' ? currentUser.roleNameAm : currentUser.role}
                </p>
              </div>
            </div>
            
            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800/80 rounded-lg transition shrink-0 cursor-pointer"
              title={language === 'am' ? 'ውጣ' : 'Logout'}
            >
              <LogOut size={15} />
            </button>
          </div>
        </aside>

        {/* Workspace Content */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Top navigation Header bar */}
          <header className="h-16 border-b border-slate-200 flex items-center justify-between px-6 sm:px-8 bg-white shrink-0">
            <div className="flex items-center space-x-3">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {language === 'am' ? 'ዲጂታል የጤና መረጃ ማስተዳደሪያ' : 'Dr. Asnake Clinical Workspace'}
              </h2>
              <span className="px-2 py-0.5 bg-green-50 text-green-700 text-[10px] font-bold border border-green-100 rounded uppercase tracking-wider font-mono">
                {language === 'am' ? 'ንቁ ሲስተም' : 'System Active'}
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{language === 'am' ? 'የዛሬ ቀን' : 'Current Date'}</p>
                <p className="text-xs font-semibold text-slate-700">
                  {new Date().toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', {
                    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                  })}
                </p>
              </div>
              
              <div className="w-px h-6 bg-slate-200 hidden sm:block"></div>
              
              <button
                onClick={logout}
                className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold rounded-xl text-slate-600 hover:text-slate-800 transition cursor-pointer"
              >
                {language === 'am' ? 'ወደ ፖርታል ማውጫ' : 'Portal Hub'}
              </button>
            </div>
          </header>

          {/* Active Workspace View */}
          <div className="flex-1 overflow-y-auto">
            {renderActiveWorkspace()}
          </div>

          {/* Footer bar */}
          <footer className="h-8 bg-slate-50 border-t border-slate-200 flex items-center justify-between px-6 sm:px-8 text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
            <div className="flex space-x-4">
              <span className="flex items-center">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                {language === 'am' ? 'የመረጃ ቋት ተገናኝቷል' : 'Database Connected'}
              </span>
              <span>☁️ {language === 'am' ? 'ባክአፕ፡ የተጠበቀ' : 'Last Backup: cached'}</span>
            </div>
            <div>
              {language === 'am' ? 'ክሊኒክ ሲስተም v1.0.4' : 'Dr. Asnake Systems © 2026'}
            </div>
          </footer>

        </div>
      </div>
    );
  }

  // Fallback / Public Views Layout
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-gray-900 selection:bg-blue-500/10 selection:text-blue-700">
      <Header />
      
      <main className="flex-1">
        {activeView === 'hero' && <Hero />}
        {activeView === 'login' && <Login />}
        {activeView === 'workspace' && renderActiveWorkspace()}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-xs text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="font-semibold text-slate-300">
            ዶክተር አስናቀ የአንገት በላይ ስፔሻሊት ክሊኒክ © 2026 (Dr. Asnake ENT Specialist Clinic)
          </p>
          <p className="text-slate-500">
            አዲስ አበባ፣ ኢትዮጵያ | ስልክ፡ +251 911 22 3344 | የዲጂታል ህክምና መረጃ ማስተዳደሪያ አስተማማኝ ሲስተም v1.0
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ClinicProvider>
      <ClinicAppContent />
    </ClinicProvider>
  );
}
