import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { Patient } from '../types';
import { 
  HeartPulse, Activity, User, Clipboard, Info, 
  ChevronRight, Thermometer, Scale, ArrowRight, CheckCircle, Flame
} from 'lucide-react';

export const TriageRoom: React.FC = () => {
  const { language, patients, saveVitals } = useClinic();
  const t = translations[language];

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Form States
  const [weight, setWeight] = useState('');
  const [bloodPressure, setBloodPressure] = useState('120/80');
  const [temperature, setTemperature] = useState('36.7');
  const [heartRate, setHeartRate] = useState('72');
  const [respiratoryRate, setRespiratoryRate] = useState('18');
  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter registered patients waiting for Triage
  const waitingPatients = patients.filter((p) => p.status === 'REGISTERED');

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setWeight('');
    setBloodPressure('120/80');
    setTemperature('36.7');
    setHeartRate('72');
    setRespiratoryRate('18');
    setNotes('');
    setSuccessMsg(null);
  };

  const handleSubmitVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    saveVitals(selectedPatient.id, {
      weight,
      bloodPressure,
      temperature,
      heartRate,
      respiratoryRate,
      additionalNotes: notes
    });

    setSuccessMsg(language === 'am' ? `የትሪያጅ መረጃ ለታካሚ ${selectedPatient.fullName} በተሳካ ሁኔታ ተመዝግቦ ወደ ዶክተሩ ተልኳል!` : `Vitals recorded for ${selectedPatient.fullName}. Forwarded to Doctor.`);
    setSelectedPatient(null);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // Vital ranges validator helpers
  const isHighTemp = Number(temperature) >= 38.0;
  const isHighBP = () => {
    const sys = parseInt(bloodPressure.split('/')[0]);
    return sys >= 135;
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="border-b border-gray-200 pb-5 mb-8">
          <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-100 rounded-md py-1 px-3">
            {language === 'am' ? 'የታካሚዎች መርማሪ ክፍል (Triage)' : 'Patient Diagnostics Unit (Triage)'}
          </span>
          <h2 className="text-2xl font-extrabold text-gray-950 mt-2">
            {language === 'am' ? 'ታካሚዎችን የመቀበያ እና የመጀመሪያ ምርመራ መስሪያ' : 'Vital Signs Entry & Clinical Assessment'}
          </h2>
        </div>

        {/* Alerts */}
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-sm text-emerald-800 rounded-2xl flex items-center space-x-2.5 shadow-xs">
            <CheckCircle className="text-emerald-600 shrink-0" size={18} />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Waiting List Column */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>{t.waitingTriage}</span>
              <span className="h-5 w-5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full flex items-center justify-center font-mono">
                {waitingPatients.length}
              </span>
            </h3>

            <div className="space-y-3 max-h-120 overflow-y-auto pr-1">
              {waitingPatients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => handleSelectPatient(patient)}
                  className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
                    selectedPatient?.id === patient.id 
                      ? 'bg-amber-50 border-amber-200' 
                      : 'bg-slate-50 border-transparent hover:border-slate-200'
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-gray-950 text-xs sm:text-sm">{patient.fullName}</h4>
                    <div className="flex items-center space-x-2 text-[10px] text-gray-400 mt-1">
                      <span className="font-mono">{patient.id}</span>
                      <span>•</span>
                      <span>{patient.age} {language === 'am' ? 'ዓመት' : 'yrs'}</span>
                      <span>•</span>
                      <span>{language === 'am' ? (patient.gender === 'Male' ? 'ወንድ' : 'ሴት') : patient.gender}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-400" />
                </button>
              ))}

              {waitingPatients.length === 0 && (
                <div className="py-16 text-center">
                  <CheckCircle size={36} className="text-emerald-500 mx-auto mb-3" />
                  <p className="text-xs text-gray-400 font-medium">
                    {language === 'am' ? 'በአሁኑ ሰዓት ወረፋ ላይ ያለ ታካሚ የለም። ሁሉም ተስተናግደዋል!' : 'All patients triaged. Queue is clear!'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Vitals Input and Diagnosis Workspace */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
            {selectedPatient ? (
              <div>
                <div className="flex items-center space-x-3.5 pb-6 border-b border-gray-100 mb-6">
                  <div className="h-11 w-11 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center font-extrabold text-base border border-amber-100">
                    {selectedPatient.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">{selectedPatient.fullName}</h3>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{t.cardNo}: {selectedPatient.id} • {selectedPatient.phoneNumber}</p>
                  </div>
                </div>

                <form onSubmit={handleSubmitVitals} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Weight Entry */}
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                        <span>{t.weight}</span>
                        <Scale size={14} className="text-gray-400" />
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="70.5"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-500 font-mono"
                        required
                      />
                    </div>

                    {/* Temperature Entry */}
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                        <span>{t.temp}</span>
                        <Thermometer size={14} className="text-gray-400" />
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="36.8"
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                        className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden font-mono ${
                          isHighTemp ? 'border-rose-400 bg-rose-50/30 text-rose-800' : 'border-gray-200 focus:border-amber-500'
                        }`}
                        required
                      />
                      {isHighTemp && (
                        <span className="text-[10px] text-rose-600 font-semibold mt-1 flex items-center space-x-1">
                          <Flame size={12} />
                          <span>{language === 'am' ? 'ከፍተኛ የሰውነት ሙቀት! (Fever Warning)' : 'High Body Temperature (Fever Warning)'}</span>
                        </span>
                      )}
                    </div>

                    {/* Blood Pressure Entry */}
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                        <span>{t.bp}</span>
                        <Activity size={14} className="text-gray-400" />
                      </label>
                      <input
                        type="text"
                        placeholder="120/80"
                        value={bloodPressure}
                        onChange={(e) => setBloodPressure(e.target.value)}
                        className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden font-mono ${
                          isHighBP() ? 'border-amber-400 bg-amber-50/20 text-amber-800' : 'border-gray-200 focus:border-amber-500'
                        }`}
                        required
                      />
                      {isHighBP() && (
                        <span className="text-[10px] text-amber-600 font-semibold mt-1">
                          {language === 'am' ? 'ከፍተኛ የደም ግፊት! (Hypertension Risk)' : 'High Blood Pressure Warning'}
                        </span>
                      )}
                    </div>

                    {/* Heart Rate Entry */}
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                        <span>{t.heartRate}</span>
                        <HeartPulse size={14} className="text-gray-400" />
                      </label>
                      <input
                        type="number"
                        placeholder="72"
                        value={heartRate}
                        onChange={(e) => setHeartRate(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-500 font-mono"
                        required
                      />
                    </div>

                    {/* Respiratory Rate Entry */}
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-2 flex items-center justify-between">
                        <span>{t.respiratoryRate}</span>
                        <Clipboard size={14} className="text-gray-400" />
                      </label>
                      <input
                        type="number"
                        placeholder="18"
                        value={respiratoryRate}
                        onChange={(e) => setRespiratoryRate(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-500 font-mono"
                        required
                      />
                    </div>

                    {/* Symptoms notes */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-gray-600 mb-2">{language === 'am' ? 'ህመምተኛው የሚሰማው ህመም እና ምልክቶች' : 'Symptom Narratives / Clinical Logs'}</label>
                      <textarea
                        rows={3}
                        placeholder={language === 'am' ? 'ለምሳሌ፡ የጉሮሮ ህመም ከትኩሳት ጋር፣ ጆሮ አካባቢ ማሳከክ...' : 'e.g. Sore throat with fever for 3 days...'}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold shadow-md shadow-amber-100 transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <CheckCircle size={16} />
                    <span>{t.saveVitalsBtn}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center">
                <HeartPulse size={48} className="text-slate-300 mb-4" />
                <p className="text-sm text-gray-400 font-medium">
                  {language === 'am' ? 'እባክዎ በግራ በኩል ካለው ወረፋ ውስጥ ታካሚ ይምረጡ።' : 'Select a patient from the queue on the left to start vital signs recording.'}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
