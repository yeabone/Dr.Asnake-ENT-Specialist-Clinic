import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { Patient } from '../types';
import { 
  Beaker, Activity, User, FileText, CheckCircle, 
  ArrowRight, Award, FlaskConical, ChevronRight
} from 'lucide-react';

export const LabRoom: React.FC = () => {
  const { language, patients, completeLabTest } = useClinic();
  const t = translations[language];

  // Selected patient for testing
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Form result states
  const [testResults, setTestResults] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter patients waiting for Lab (status LAB_PAID)
  const waitingPatients = patients.filter((p) => p.status === 'LAB_PAID');

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    
    // Pre-populate empty result strings for each pending test
    const results: Record<string, string> = {};
    patient.labTests.forEach((test) => {
      if (test.status === 'PENDING') {
        results[test.testName] = '';
      }
    });
    setTestResults(results);
    setSuccessMsg(null);
  };

  const handleResultChange = (testName: string, value: string) => {
    setTestResults({
      ...testResults,
      [testName]: value
    });
  };

  const handleSubmitResults = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    // Loop through each pending test and submit the entered result
    selectedPatient.labTests.forEach((test) => {
      if (test.status === 'PENDING') {
        const result = testResults[test.testName] || 'Normal';
        completeLabTest(selectedPatient.id, test.testName, result);
      }
    });

    setSuccessMsg(language === 'am' ? `የላብራቶሪ ምርመራ ውጤቶች በተሳካ ሁኔታ ተመዝግበው ለዶክተሩ ተልከዋል!` : `Laboratory results reported. Sent back to Doctor.`);
    setSelectedPatient(null);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="border-b border-gray-200 pb-5 mb-8">
          <span className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-100 rounded-md py-1 px-3">
            {language === 'am' ? 'የላብራቶሪ መመርመሪያ ክፍል' : 'Laboratory & Diagnostics Center'}
          </span>
          <h2 className="text-2xl font-extrabold text-gray-950 mt-2">
            {language === 'am' ? 'የታዘዙ የጆሮ፣ አፍንጫ እና ጉሮሮ ምርመራዎች መሥሪያ' : 'ENT Lab Diagnostics & Reporting'}
          </h2>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-sm text-emerald-800 rounded-2xl flex items-center space-x-2.5 shadow-xs">
            <CheckCircle className="text-emerald-600 shrink-0" size={18} />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Waiting Lab Queue */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>{language === 'am' ? 'የላብራቶሪ ምርመራ ተጠባባቂዎች' : 'Patients Waiting for Lab'}</span>
              <span className="h-5 w-5 bg-sky-100 text-sky-800 text-xs font-bold rounded-full flex items-center justify-center font-mono">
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
                      ? 'bg-sky-50 border-sky-200' 
                      : 'bg-slate-50 border-transparent hover:border-slate-200'
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-gray-950 text-xs sm:text-sm">{patient.fullName}</h4>
                    <div className="flex items-center space-x-2 text-[10px] text-gray-400 mt-1 font-mono">
                      <span>{patient.id}</span>
                      <span>•</span>
                      <span>{patient.labTests.filter(t => t.status === 'PENDING').length} {language === 'am' ? 'ምርመራዎች' : 'tests'}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-400" />
                </button>
              ))}

              {waitingPatients.length === 0 && (
                <div className="py-20 text-center">
                  <FlaskConical size={36} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-xs text-gray-400 font-medium">
                    {language === 'am' ? 'በአሁኑ ሰዓት ወረፋ ላይ ያለ ታካሚ የለም። ሁሉም የላብ ምርመራ ተጠናቋል!' : 'All lab orders processed. No pending patients!'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Enter Diagnostic Results */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
            {selectedPatient ? (
              <div>
                
                {/* Patient Profile */}
                <div className="pb-5 border-b border-gray-100 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-10 w-10 bg-sky-50 text-sky-700 border border-sky-100 rounded-xl flex items-center justify-center font-black text-sm">
                      {selectedPatient.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-950">{selectedPatient.fullName}</h3>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">{selectedPatient.id} • {selectedPatient.age} {language === 'am' ? 'ዓመት' : 'yrs'} • {language === 'am' ? (selectedPatient.gender === 'Male' ? 'ወንድ' : 'ሴት') : selectedPatient.gender}</p>
                    </div>
                  </div>

                  <span className="text-[10px] bg-sky-100 text-sky-800 border border-sky-200 font-bold font-mono px-3 py-1 rounded-lg self-start sm:self-center">
                    {selectedPatient.labTests.filter(t => t.status === 'PENDING').length} PENDING TEST(S)
                  </span>
                </div>

                <form onSubmit={handleSubmitResults} className="space-y-6">
                  <div className="space-y-5">
                    {selectedPatient.labTests.filter(t => t.status === 'PENDING').map((test) => (
                      <div key={test.testName} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-gray-800 flex items-center space-x-1">
                            <FileText size={14} className="text-sky-600" />
                            <span>{test.testName}</span>
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">Ordered by: {test.orderedBy}</span>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">{language === 'am' ? 'የላብ ምርመራ ውጤት / ግኝት' : 'Lab Test Diagnosis Findings'}</label>
                          <input
                            type="text"
                            placeholder={language === 'am' ? 'ለምሳሌ፡ Staphylococcus aureus detected፣ Normal CBC...' : 'e.g. Staphylococcus aureus detected, Normal indices...'}
                            value={testResults[test.testName] || ''}
                            onChange={(e) => handleResultChange(test.testName, e.target.value)}
                            className="w-full bg-white px-4 py-2 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:border-sky-500"
                            required
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Submission triggers */}
                  <button
                    type="submit"
                    className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold shadow-md shadow-sky-100 transition cursor-pointer flex items-center justify-center space-x-1.5"
                  >
                    <CheckCircle size={15} />
                    <span>{language === 'am' ? 'ውጤቶችን መዝግብና ለዶክተሩ መልስ' : 'Submit Results & Return to Doctor'}</span>
                    <ArrowRight size={15} />
                  </button>
                </form>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-24 text-center">
                <Beaker size={50} className="text-slate-300 mb-4" />
                <p className="text-sm text-gray-400 font-medium">
                  {language === 'am' ? 'እባክዎ በግራ በኩል ካለው ወረፋ ውስጥ ታካሚ ይምረጡና ውጤት መመዝገብ ይጀምሩ።' : 'Select a patient from the waiting diagnostics queue on the left to start lab entries.'}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
