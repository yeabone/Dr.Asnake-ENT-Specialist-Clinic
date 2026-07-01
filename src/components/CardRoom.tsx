import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { Patient } from '../types';
import { 
  UserPlus, Search, CreditCard, History, User, CheckCircle, 
  Phone, Calendar, ClipboardList, RefreshCw, LogOut, ArrowRight, Check, DollarSign
} from 'lucide-react';

export const CardRoom: React.FC = () => {
  const { 
    language, registerPatient, patients, searchPatients, addPayment, logout 
  } = useClinic();
  
  const t = translations[language];

  // Tabs: 'register' | 'search' | 'payments'
  const [activeTab, setActiveTab] = useState<'register' | 'search' | 'payments'>('register');
  
  // Registration Form State
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [phone, setPhone] = useState('');
  const [regSuccessMsg, setRegSuccessMsg] = useState<string | null>(null);

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Quick Notification State
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);

  // Register Handler
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !age || !phone) return;

    const patient = registerPatient(fullName, Number(age), gender, phone);
    
    // Clear Form
    setFullName('');
    setAge('');
    setPhone('');
    
    setRegSuccessMsg(`${t.registerSuccess} ${patient.id} | 200 Birr Paid`);
    setTimeout(() => setRegSuccessMsg(null), 8000);
  };

  // Filter pending payment patients
  const pendingPaymentsPatients = patients.filter(
    (p) => p.status === 'LAB_PAYMENT_PENDING' || p.status === 'SURGERY_PAYMENT_PENDING'
  );

  const handleProcessPayment = (patient: Patient) => {
    let type: 'Laboratory' | 'Surgery' = 'Laboratory';
    let amount = 0;
    let description = '';

    if (patient.status === 'LAB_PAYMENT_PENDING') {
      type = 'Laboratory';
      const pendingTests = patient.labTests.filter(t => t.status === 'PENDING');
      amount = pendingTests.reduce((acc, t) => acc + t.price, 0);
      description = language === 'am' 
        ? `የላብራቶሪ ምርመራ ክፍያ - ${pendingTests.map(t => t.testName).join(', ')}` 
        : `Laboratory payment for ${pendingTests.map(t => t.testName).join(', ')}`;
    } else {
      type = 'Surgery';
      const pendingSurgeries = patient.surgeries.filter(s => s.status === 'PENDING');
      amount = pendingSurgeries.reduce((acc, s) => acc + s.price, 0);
      description = language === 'am'
        ? `የቀዶ ህክምና ክፍያ - ${pendingSurgeries.map(s => s.surgeryType).join(', ')}`
        : `Surgery payment for ${pendingSurgeries.map(s => s.surgeryType).join(', ')}`;
    }

    addPayment(patient.id, type, amount, description);
    setPaymentSuccessMsg(language === 'am' ? `ክፍያ ${amount} ብር ለታካሚ ${patient.fullName} ተቀብለናል!` : `Payment of ${amount} Birr accepted for ${patient.fullName}!`);
    setTimeout(() => setPaymentSuccessMsg(null), 5000);
  };

  // Helper local alias
  const p = selectedPatient;

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Workspace Title & Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 border-b border-gray-200 pb-5">
          <div>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md py-1 px-3">
              {language === 'am' ? 'የካርድ እና ምዝገባ ክፍል' : 'Card & Registration Unit'}
            </span>
            <h2 className="text-2xl font-extrabold text-gray-950 mt-2">
              {language === 'am' ? 'የታካሚዎች ምዝገባ እና ክፍያ መስሪያ' : 'Patient Intake & Billing Workspace'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
            <button
              onClick={() => setActiveTab('register')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'register' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <UserPlus size={15} />
              <span>{t.registerNew}</span>
            </button>

            <button
              onClick={() => setActiveTab('search')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'search' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Search size={15} />
              <span>{language === 'am' ? 'የታካሚዎች ታሪክ እና ፍለጋ' : 'Search & History'}</span>
            </button>

            <button
              onClick={() => setActiveTab('payments')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer relative ${
                activeTab === 'payments' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <CreditCard size={15} />
              <span>{t.collectPayment}</span>
              {pendingPaymentsPatients.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                  {pendingPaymentsPatients.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Global Action Notifications */}
        {paymentSuccessMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-sm text-emerald-800 rounded-2xl flex items-center space-x-2.5 shadow-sm">
            <CheckCircle className="text-emerald-600 shrink-0" size={18} />
            <span className="font-semibold">{paymentSuccessMsg}</span>
          </div>
        )}

        {/* Workspace Panels */}
        {activeTab === 'register' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Registration Form */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-xs p-6 sm:p-8">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center space-x-2">
                <UserPlus className="text-indigo-600" />
                <span>{language === 'am' ? 'አዲስ ታካሚ በስርዓቱ ላይ መመዝገብ' : 'Onboard New ENT Patient'}</span>
              </h3>

              {regSuccessMsg && (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start space-x-3 text-emerald-900">
                    <CheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                    <div>
                      <h4 className="font-bold text-sm">{language === 'am' ? 'ምዝገባው ተጠናቋል!' : 'Registration Completed Successfully!'}</h4>
                      <p className="text-xs mt-0.5">{regSuccessMsg}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setSearchQuery(patients[0]?.id || '');
                      setActiveTab('search');
                      setSelectedPatient(patients[0]);
                    }}
                    className="shrink-0 px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition"
                  >
                    {language === 'am' ? 'የታካሚውን ታሪክ እይ' : 'View Patient History'}
                  </button>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">{t.fullName}</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={language === 'am' ? 'ለምሳሌ፡ አበበ ከበደ ታሪኩ' : 'e.g. Abebe Kebede'}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500"
                      required
                    />
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">{t.phoneNumber}</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0911223344"
                      pattern="^(09|07)\d{8}$"
                      title="ልክ እንደ 0911223344 ያሉ 10 ቁጥሮችን ያስገቡ"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 font-mono"
                      required
                    />
                  </div>

                  {/* Age */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">{t.age}</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="35"
                      min="1"
                      max="120"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 font-mono"
                      required
                    />
                  </div>

                  {/* Gender Selection */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">{t.gender}</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setGender('Male')}
                        className={`py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                          gender === 'Male' 
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold' 
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        {t.male}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('Female')}
                        className={`py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                          gender === 'Female' 
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold' 
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        {t.female}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Fee Billing Summary Box */}
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="text-gray-500" />
                    <span className="font-semibold text-gray-700">{language === 'am' ? 'የካርድ ምዝገባ ክፍያ' : 'Card Registration Fee'}</span>
                  </div>
                  <span className="text-lg font-black text-indigo-700 font-mono">200.00 Birr</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-100 transition cursor-pointer flex items-center justify-center space-x-2"
                >
                  <UserPlus size={18} />
                  <span>{t.registerBtn}</span>
                </button>
              </form>
            </div>

            {/* Quick Guidelines */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-6 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
                  {language === 'am' ? 'የካርድ ክፍል መመሪያዎች' : 'Card Section Workflow'}
                </h4>
                <ul className="space-y-4 text-xs text-gray-500 leading-relaxed">
                  <li className="flex items-start space-x-2">
                    <span className="h-5 w-5 shrink-0 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold font-mono">1</span>
                    <span>{language === 'am' ? 'አዲስ መጣ ታካሚዎችን ሙሉ ስም፣ ስልክ፣ ጾታ እና እድሜ በመጠየቅ ይመዝግቡ።' : 'Gather full name, phone, gender, and age from new patient.'}</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="h-5 w-5 shrink-0 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold font-mono">2</span>
                    <span>{language === 'am' ? 'ከታካሚው 200 የካርድ መክፈያ ብር ተቀብለው መመዝገቢያ አዝራሩን ይጫኑ። ስርዓቱ በራሱ የካርድ ቁጥር ይሰጣል።' : 'Collect 200 Birr registration card fee. System auto-generates unique card code.'}</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="h-5 w-5 shrink-0 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold font-mono">3</span>
                    <span>{language === 'am' ? 'የተመዘገቡ ታካሚዎች በራስ-ሰር የትሪያጅ ነርስ ወረፋ ውስጥ ስለሚገቡ ታካሚውን ወደ ትሪያጅ ክፍል ይምሩ።' : 'Registered patients instantly queued up in Triage workspace queue.'}</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="h-5 w-5 shrink-0 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold font-mono">4</span>
                    <span>{language === 'am' ? 'የቆዩ ታካሚዎች ሲመጡ በስልካቸው ወይም በካርድ ቁጥራቸው ፈልገው ክፍያ ይቀበሉ።' : 'For returnees, search by card or phone, take fee, send to triage.'}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-gray-100 text-center">
                <p className="text-[10px] text-gray-400 font-mono">ዶክተር አስናቀ ዲጂታል ሲስተም v1.0</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'search' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Search Box and Patient List */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
              <h3 className="text-base font-bold text-gray-900 mb-4">{language === 'am' ? 'ታካሚ ፈልግ' : 'Search Patient Database'}</h3>
              
              <div className="relative mb-5">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Search size={16} />
                </div>
                <input
                  type="text"
                  placeholder={t.searchPatient}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              {/* Patient List Results */}
              <div className="space-y-3 max-h-120 overflow-y-auto pr-1">
                {(searchQuery ? searchPatients(searchQuery) : patients).map((patient) => (
                  <button
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                      selectedPatient?.id === patient.id 
                        ? 'bg-indigo-50 border-indigo-200' 
                        : 'bg-slate-50 border-transparent hover:border-slate-200'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-gray-900 text-xs sm:text-sm">{patient.fullName}</h4>
                      <div className="flex items-center space-x-2 text-[11px] text-gray-400 mt-1">
                        <span className="font-mono">{patient.id}</span>
                        <span>•</span>
                        <span>{patient.age} {language === 'am' ? 'ዓመት' : 'yrs'}</span>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      patient.status === 'DISCHARGED' ? 'bg-gray-100 text-gray-600' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      {patient.status}
                    </span>
                  </button>
                ))}
                
                {(searchQuery ? searchPatients(searchQuery) : patients).length === 0 && (
                  <p className="text-center text-xs text-gray-400 py-6">{t.noPatients}</p>
                )}
              </div>
            </div>

            {/* Patient Clinical & Billing Dossier (የታካሚ ታሪክ) */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              {p ? (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-100 gap-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="h-12 w-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-700 font-extrabold text-lg">
                        {p.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{p.fullName}</h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{t.cardNo}: {p.id}</p>
                      </div>
                    </div>

                    <div className="flex flex-col text-left sm:text-right">
                      <span className="text-xs text-gray-400">{language === 'am' ? 'የታካሚው የክሊኒክ ሁኔታ' : 'Clinical Status'}</span>
                      <span className="text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg mt-1 w-fit sm:self-end font-mono">
                        {p.status}
                      </span>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-gray-100">
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase">{language === 'am' ? 'ስልክ ቁጥር' : 'Phone'}</span>
                      <span className="text-sm font-semibold text-gray-800 font-mono flex items-center space-x-1.5 mt-1">
                        <Phone size={14} className="text-gray-400" />
                        <span>{p.phoneNumber}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase">{language === 'am' ? 'ዕድሜ / ጾታ' : 'Age / Gender'}</span>
                      <span className="text-sm font-semibold text-gray-800 mt-1 block">
                        {p.age} {language === 'am' ? 'እድሜ' : 'Yrs'} / {language === 'am' ? (p.gender === 'Male' ? 'ወንድ' : 'ሴት') : p.gender}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase">{language === 'am' ? 'የተመዘገበበት ቀን' : 'Registered On'}</span>
                      <span className="text-sm font-semibold text-gray-800 font-mono mt-1 block">
                        {new Date(p.registeredAt).toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US')}
                      </span>
                    </div>
                  </div>

                  {/* Vitals & Diagnoses History */}
                  <div className="space-y-6 pt-6">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                        <ClipboardList size={14} className="text-indigo-600" />
                        <span>{language === 'am' ? 'የትሪያጅ ምርመራ መረጃ (Vital Signs)' : 'Triage Vitals'}</span>
                      </h4>
                      {p.vitals ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 font-mono text-xs">
                          <div>
                            <span className="text-gray-400 block text-[10px] uppercase font-sans font-bold">{t.weight}</span>
                            <span className="text-gray-800 font-bold mt-0.5 block">{p.vitals.weight} kg</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[10px] uppercase font-sans font-bold">{t.bp}</span>
                            <span className="text-gray-800 font-bold mt-0.5 block">{p.vitals.bloodPressure}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[10px] uppercase font-sans font-bold">{t.temp}</span>
                            <span className="text-gray-800 font-bold mt-0.5 block">{p.vitals.temperature} °C</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[10px] uppercase font-sans font-bold">{t.heartRate}</span>
                            <span className="text-gray-800 font-bold mt-0.5 block">{p.vitals.heartRate} bpm</span>
                          </div>
                          {p.vitals.additionalNotes && (
                            <div className="col-span-2 sm:col-span-4 mt-2 pt-2 border-t border-slate-200/50 font-sans text-xs text-gray-500">
                              <span className="font-bold text-gray-700 block mb-0.5">{language === 'am' ? 'ምልከታዎች፡' : 'Observation Notes:'}</span>
                              {p.vitals.additionalNotes}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400 italic pl-2">{language === 'am' ? 'የትሪያጅ መረጃ ገና አልተመዘገበም' : 'No triage vitals saved yet.'}</p>
                      )}
                    </div>

                    {/* Diagnosis & Prescriptions if any */}
                    {(p.doctorDiagnosis || p.labTests.length > 0 || p.prescriptions.length > 0) && (
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center space-x-1.5">
                          <History size={14} className="text-indigo-600" />
                          <span>{language === 'am' ? 'የዶክተር ምርመራ ታሪክ' : 'Doctor Diagnosis & Medical Orders'}</span>
                        </h4>

                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 text-xs">
                          {p.doctorDiagnosis && (
                            <div>
                              <span className="text-gray-400 block text-[10px] uppercase font-bold">{t.diagnosis}</span>
                              <p className="text-gray-800 font-bold mt-1 text-sm">{p.doctorDiagnosis}</p>
                            </div>
                          )}

                          {p.doctorNotes && (
                            <div>
                              <span className="text-gray-400 block text-[10px] uppercase font-bold">{t.notes}</span>
                              <p className="text-gray-600 mt-1 italic">{p.doctorNotes}</p>
                            </div>
                          )}

                          {/* Ordered Labs */}
                          {p.labTests.length > 0 && (
                            <div className="pt-2 border-t border-slate-200/50">
                              <span className="text-gray-400 block text-[10px] uppercase font-bold mb-1.5">{t.labResults}</span>
                              <div className="space-y-1.5">
                                {p.labTests.map((lab, i) => (
                                  <div key={i} className="flex justify-between text-[11px] bg-white p-2 border border-slate-200 rounded-lg">
                                    <span className="font-semibold text-gray-800">{lab.testName}</span>
                                    <span className={`font-bold ${lab.status === 'COMPLETED' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                      {lab.status === 'COMPLETED' ? `[DONE]: ${lab.result}` : `[PENDING]`}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Prescribed Drugs */}
                          {p.prescriptions.length > 0 && (
                            <div className="pt-2 border-t border-slate-200/50">
                              <span className="text-gray-400 block text-[10px] uppercase font-bold mb-1.5">{t.orderPharmacy}</span>
                              <div className="space-y-1.5">
                                {p.prescriptions.map((rx, i) => (
                                  <div key={i} className="flex justify-between items-center bg-white p-2 border border-slate-200 rounded-lg text-[11px]">
                                    <div>
                                      <span className="font-semibold text-gray-800">{rx.medicineName}</span>
                                      <span className="text-[10px] text-gray-400 block mt-0.5">{rx.dosage} • {rx.duration}</span>
                                    </div>
                                    <span className="text-slate-500 font-mono font-bold">Qty: {rx.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Payments History */}
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                        <CreditCard size={14} className="text-indigo-600" />
                        <span>{t.paymentHistory}</span>
                      </h4>
                      <div className="space-y-2">
                        {p.payments.map((pay, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 font-mono text-xs">
                            <div className="font-sans">
                              <span className="font-bold text-gray-800 block">{pay.type} {language === 'am' ? 'ክፍያ' : 'Payment'}</span>
                              <span className="text-[10px] text-gray-400 mt-0.5 block font-mono">{pay.description}</span>
                            </div>
                            <span className="text-indigo-700 font-extrabold shrink-0 pl-2">+{pay.amount} Birr</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Control workflow triggers */}
                    {p.status === 'DISCHARGED' && (
                      <div className="pt-4 border-t border-gray-100 flex justify-end">
                        <button
                          onClick={() => {
                            // Quick control button to send back to triage if patient comes back later
                            addPayment(p.id, 'Registration', 200, language === 'am' ? 'የቆየ ታካሚ እንደገና መምጣት የካርድ ክፍያ' : 'Patient return visit card fee');
                            setSelectedPatient(null);
                            setPaymentSuccessMsg(language === 'am' ? `ታካሚው ክፍያ ፈጽሞ እንደገና ወደ ትሪያጅ ተመርቷል!` : `Returnee payment processed. Sent to Triage.`);
                          }}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-100 hover:bg-indigo-700 cursor-pointer flex items-center space-x-2"
                        >
                          <RefreshCw size={14} />
                          <span>{language === 'am' ? 'እንደገና ታካሚውን ወደ ትሪያጅ ላክ (200 ብር)' : 'Process Re-visit & Send to Triage'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-20 text-center">
                  <ClipboardList size={48} className="text-slate-300 mb-4" />
                  <p className="text-sm text-gray-400 font-medium">
                    {language === 'am' ? 'እባክዎ በግራ በኩል ካለው የታካሚዎች ዝርዝር ውስጥ ታካሚ ይምረጡ ወይም ይፈልጉ።' : 'Select a patient from the search panel to display their full clinical and billing history.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <CreditCard className="text-indigo-600" />
              <span>{language === 'am' ? 'የተላኩ ክፍያዎችን መቀበያ ክፍል' : 'Accept Doctor-Referred Payments'}</span>
            </h3>

            {pendingPaymentsPatients.length === 0 ? (
              <div className="py-16 text-center">
                <CheckCircle size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-gray-400 font-medium">
                  {language === 'am' ? 'በአሁኑ ሰዓት ክፍያ የሚከፍል ታካሚ ወረፋ ላይ የለም።' : 'No patients currently waiting for referral payments.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingPaymentsPatients.map((patient) => {
                  let amount = 0;
                  let title = '';
                  let itemsList: string[] = [];

                  if (patient.status === 'LAB_PAYMENT_PENDING') {
                    title = language === 'am' ? 'የላብራቶሪ ክፍያ' : 'Laboratory Fees';
                    const tests = patient.labTests.filter(t => t.status === 'PENDING');
                    amount = tests.reduce((acc, t) => acc + t.price, 0);
                    itemsList = tests.map(t => t.testName);
                  } else {
                    title = language === 'am' ? 'የቀዶ ህክምና ክፍያ' : 'Surgery Fees';
                    const surgeries = patient.surgeries.filter(s => s.status === 'PENDING');
                    amount = surgeries.reduce((acc, s) => acc + s.price, 0);
                    itemsList = surgeries.map(s => s.surgeryType);
                  }

                  return (
                    <div key={patient.id} className="bg-slate-50 rounded-2xl border border-slate-100 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-bold text-gray-950 text-sm sm:text-base">{patient.fullName}</h4>
                            <span className="text-[11px] text-gray-400 font-mono block mt-0.5">{patient.id}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                            patient.status === 'LAB_PAYMENT_PENDING' ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {title}
                          </span>
                        </div>

                        {/* Items list detail */}
                        <div className="mt-4 space-y-2">
                          <span className="text-[10px] text-gray-400 block font-bold uppercase">{language === 'am' ? 'የታዘዙ ነገሮች' : 'Prescribed Details'}</span>
                          <div className="space-y-1">
                            {itemsList.map((item, i) => (
                              <div key={i} className="text-xs bg-white border border-slate-100 px-2 py-1.5 rounded-lg text-gray-700 font-medium">
                                {item}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Payment Action */}
                      <div className="mt-5 border-t border-slate-200/50 pt-4">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-xs text-gray-500 font-medium">{language === 'am' ? 'አጠቃላይ ክፍያ፡' : 'Total Due:'}</span>
                          <span className="text-base font-black text-indigo-700 font-mono">{amount}.00 Birr</span>
                        </div>

                        <button
                          onClick={() => handleProcessPayment(patient)}
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-100 transition cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <DollarSign size={13} />
                          <span>{language === 'am' ? 'ክፍያ ተቀበል' : 'Process Payment'}</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
