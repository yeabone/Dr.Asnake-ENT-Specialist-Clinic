import React, { useState, useEffect } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { Activity, Globe, LogOut, User, Clock } from 'lucide-react';

export const Header: React.FC = () => {
  const { language, setLanguage, currentUser, logout, activeView } = useClinic();
  const t = translations[language];
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString(language === 'am' ? 'am-ET' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [language]);

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'doctor': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'card': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'triage': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'lab': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'pharmacy': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const today = new Date();
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', options);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs backdrop-blur-md bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => !currentUser && window.location.reload()}>
          <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-200 flex items-center justify-center">
            <Activity size={24} className="animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight leading-none md:text-xl">
              {t.clinicName}
            </h1>
            <p className="text-xs text-gray-500 font-medium mt-1 hidden sm:block">
              {t.clinicSubName}
            </p>
          </div>
        </div>

        {/* Dynamic Controls / User Session */}
        <div className="flex items-center space-x-4">
          {/* Time & Date (Desktop) */}
          <div className="hidden lg:flex flex-col text-right">
            <span className="text-xs text-gray-400 font-mono flex items-center justify-end space-x-1">
              <Clock size={12} className="text-gray-400" />
              <span>{time}</span>
            </span>
            <span className="text-xs font-medium text-gray-600 mt-0.5">{formattedDate}</span>
          </div>

          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'am' ? 'en' : 'am')}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-100 transition duration-150"
            title="Switch Language | ቋንቋ ቀይር"
          >
            <Globe size={16} className="text-gray-500" />
            <span className="font-mono text-xs">{language === 'am' ? 'EN' : 'አማርኛ'}</span>
          </button>

          {/* Active Session Info */}
          {currentUser && activeView === 'workspace' && (
            <div className="flex items-center space-x-3 border-l border-gray-200 pl-4">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-semibold text-gray-900 leading-none">{currentUser.fullName}</span>
                <span className={`inline-flex items-center self-end px-2 py-0.5 rounded-full text-[10px] font-bold border mt-1 ${getRoleBadgeColor(currentUser.role)}`}>
                  {language === 'am' ? currentUser.roleNameAm : currentUser.role.toUpperCase()}
                </span>
              </div>
              <div className="p-2 bg-gray-50 border border-gray-100 rounded-full text-gray-600">
                <User size={18} />
              </div>
              <button
                onClick={logout}
                className="p-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 hover:text-rose-700 rounded-lg text-rose-600 transition duration-150"
                title={t.logoutBtn}
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
