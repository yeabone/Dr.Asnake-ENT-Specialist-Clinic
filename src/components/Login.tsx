import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { ArrowLeft, Lock, User, Key, CheckCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const { language, selectedRoleForLogin, login, setActiveView, setSelectedRoleForLogin } = useClinic();
  const t = translations[language];

  const [username, setUsername] = useState<string>(selectedRoleForLogin || '');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedRoleForLogin) return;

    // Validate using the context login
    const success = login(username, selectedRoleForLogin);
    if (success) {
      // success routing is handled by context state
    } else {
      setError(t.invalidLogin);
    }
  };

  const getRoleLabel = (role: string | null) => {
    if (!role) return '';
    switch (role) {
      case 'card': return language === 'am' ? 'የካርድ ክፍል' : 'Card Section';
      case 'triage': return language === 'am' ? 'ትሪያጅ ክፍል' : 'Triage Section';
      case 'doctor': return language === 'am' ? 'የዶክተር ክፍል' : 'Doctor Section';
      case 'lab': return language === 'am' ? 'ላብራቶሪ ክፍል' : 'Laboratory Section';
      case 'pharmacy': return language === 'am' ? 'የፋርማሲ ክፍል' : 'Pharmacy Section';
      case 'admin': return language === 'am' ? 'የአድሚን ክፍል' : 'Admin Section';
      default: return role;
    }
  };

  const handleDemoFill = () => {
    if (selectedRoleForLogin) {
      setUsername(selectedRoleForLogin);
      setPassword(selectedRoleForLogin + '123');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 flex flex-col justify-center">
      <div className="max-w-md w-full mx-auto px-6">
        
        {/* Back Button */}
        <button
          onClick={() => {
            setSelectedRoleForLogin(null);
            setActiveView('hero');
          }}
          className="inline-flex items-center space-x-2 text-sm font-semibold text-gray-600 hover:text-blue-700 mb-6 cursor-pointer group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition duration-150" />
          <span>{t.backBtn}</span>
        </button>

        {/* Login Card */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-4">
              <Lock size={22} />
            </div>
            <h2 className="text-xl font-extrabold text-gray-950 tracking-tight">
              {t.loginTitle}
            </h2>
            <p className="text-xs font-bold text-blue-700 bg-blue-50 rounded-md py-1 px-3 w-fit mx-auto mt-2 border border-blue-100">
              {getRoleLabel(selectedRoleForLogin)}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-xs text-rose-700 rounded-xl font-medium">
                {error}
              </div>
            )}

            {/* Username Input */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t.username}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-sm"
                  required
                  placeholder={selectedRoleForLogin || ''}
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t.password}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Key size={16} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-sm"
                  required
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Auto Fill Quick Button for Ease of Testing */}
            <button
              type="button"
              onClick={handleDemoFill}
              className="w-full py-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-100 hover:bg-slate-100 rounded-lg flex items-center justify-center space-x-1.5 transition"
            >
              <CheckCircle size={12} className="text-blue-600" />
              <span>
                {language === 'am' ? 'የናሙና መግቢያ መረጃ በራስ-ሰር ሙላ (Quick Fill)' : 'Autofill Demo Account Credentials'}
              </span>
            </button>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-200 hover:bg-blue-700 cursor-pointer transition"
            >
              {t.loginBtn}
            </button>
          </form>

          {/* Credentials Info Note */}
          <div className="mt-6 border-t border-gray-100 pt-5 text-[11px] text-gray-400">
            <span className="font-bold block mb-1 text-gray-500">
              {language === 'am' ? 'ክፍል መግቢያ ማሳሰቢያ፡' : 'Standard Clinic Credentials info:'}
            </span>
            <span>
              {language === 'am' 
                ? `የካርድ ክፍል ለመግባት የተጠቃሚ ስም: "card" ፣ ፓስወርድ: "card123" ይጠቀሙ። ለእያንዳንዱ ክፍልም የስሙን የመጀመሪያ ቃል በመውሰድ "123" ይጨምሩበት (ለምሳሌ doctor / doctor123)።`
                : `For Demo check, each section uses its name as username and appends '123' as password. (e.g. doctor / doctor123, triage / triage123, lab / lab123, etc.)`}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
