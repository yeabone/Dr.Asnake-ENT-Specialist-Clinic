import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { Patient, Prescription } from '../types';
import { 
  Pill, Activity, User, ClipboardList, CheckCircle, 
  DollarSign, ShieldCheck, ArrowRight, Printer, AlertTriangle, ChevronRight
} from 'lucide-react';

export const PharmacyRoom: React.FC = () => {
  const { language, patients, dispensePharmacy } = useClinic();
  const t = translations[language];

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [purchaseMethod, setPurchaseMethod] = useState<'clinic' | 'outside'>('clinic');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter patients currently waiting in pharmacy queue
  const pharmacyQueue = patients.filter((p) => p.status === 'PHARMACY_PENDING');

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setPurchaseMethod('clinic');
    setSuccessMsg(null);
  };

  const handleDispenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    const isBuyingInClinic = purchaseMethod === 'clinic';
    dispensePharmacy(selectedPatient.id, isBuyingInClinic);

    setSuccessMsg(
      isBuyingInClinic
        ? (language === 'am' ? `መድሃኒቶቹ ከክሊኒኩ ተሸጠው ለታካሚ ${selectedPatient.fullName} ተሰናብተዋል!` : `Prescription billed & dispensed for ${selectedPatient.fullName}. Patient discharged.`)
        : (language === 'am' ? `የታካሚ ${selectedPatient.fullName} የውጭ ማዘዣ ወረቀት ተለቋል! በሰላም ተሰናብተዋል።` : `Prescription released. Patient discharged to buy outside.`)
    );
    setSelectedPatient(null);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // Calculate prescription price total
  const getPrescriptionTotal = (prescriptions: Prescription[]) => {
    return prescriptions.reduce((acc, curr) => acc + (curr.unitPrice * curr.quantity), 0);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="border-b border-gray-200 pb-5 mb-8">
          <span className="text-xs font-bold text-purple-700 bg-purple-50 border border-purple-100 rounded-md py-1 px-3">
            {language === 'am' ? 'የመድሃኒት መሸጫ ክፍል (Pharmacy)' : 'Pharmacy Dispensary'}
          </span>
          <h2 className="text-2xl font-extrabold text-gray-950 mt-2">
            {language === 'am' ? 'ለታካሚዎች መድሃኒት የመሸጫ እና ማዘዣ ማከፋፈያ' : 'Prescription Fulfillment & Drug Dispensing'}
          </h2>
        </div>

        {/* Success alert banner */}
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-sm text-emerald-800 rounded-2xl flex items-center space-x-2.5 shadow-xs">
            <CheckCircle className="text-emerald-600 shrink-0" size={18} />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Pharmacy Queue */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>{t.waitingPharmacy}</span>
              <span className="h-5 w-5 bg-purple-100 text-purple-800 text-xs font-bold rounded-full flex items-center justify-center font-mono animate-pulse">
                {pharmacyQueue.length}
              </span>
            </h3>

            <div className="space-y-3 max-h-120 overflow-y-auto pr-1">
              {pharmacyQueue.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => handleSelectPatient(patient)}
                  className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
                    selectedPatient?.id === patient.id 
                      ? 'bg-purple-50 border-purple-200' 
                      : 'bg-slate-50 border-transparent hover:border-slate-200'
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-gray-950 text-xs sm:text-sm">{patient.fullName}</h4>
                    <div className="flex items-center space-x-2 text-[10px] text-gray-400 mt-1 font-mono">
                      <span>{patient.id}</span>
                      <span>•</span>
                      <span>{patient.prescriptions.length} {language === 'am' ? 'መድሃኒቶች' : 'drugs'}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-400" />
                </button>
              ))}

              {pharmacyQueue.length === 0 && (
                <div className="py-20 text-center">
                  <Pill size={36} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-xs text-gray-400 font-medium">
                    {language === 'am' ? 'የመድሃኒት ወረፋ ክፍት ነው! ሁሉም ተሰናብተዋል።' : 'Pharmacy queue is clear. No waiting patients!'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Active Dispensing Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
            {selectedPatient ? (
              <div>
                
                {/* Patient Header */}
                <div className="pb-5 border-b border-gray-100 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-10 w-10 bg-purple-50 text-purple-700 border border-purple-100 rounded-xl flex items-center justify-center font-black text-sm">
                      {selectedPatient.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-950">{selectedPatient.fullName}</h3>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">{selectedPatient.id} • {selectedPatient.age} {language === 'am' ? 'ዓመት' : 'yrs'} • {selectedPatient.phoneNumber}</p>
                    </div>
                  </div>

                  <span className="text-[10px] bg-purple-100 text-purple-800 border border-purple-200 font-bold px-3 py-1 rounded-lg self-start sm:self-center">
                    {selectedPatient.prescriptions.length} PRESCRIBED DRUG(S)
                  </span>
                </div>

                <form onSubmit={handleDispenseSubmit} className="space-y-6">
                  
                  {/* Prescription items list */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                      <ClipboardList size={14} className="text-purple-600" />
                      <span>{language === 'am' ? 'የታዘዙ መድሃኒቶች ዝርዝር' : 'Prescribed Medicines'}</span>
                    </h4>

                    <div className="space-y-2">
                      {selectedPatient.prescriptions.map((item, i) => (
                        <div key={i} className="flex justify-between items-center p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                          <div>
                            <span className="font-bold text-gray-900 text-xs sm:text-sm block">{item.medicineName}</span>
                            <span className="text-[11px] text-gray-400 block mt-0.5">{item.dosage} • {item.duration}</span>
                          </div>
                          
                          <div className="text-right font-mono text-xs">
                            <span className="text-slate-500 font-bold block">Qty: {item.quantity}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{item.unitPrice} Birr / unit</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Selecting purchase method */}
                  <div className="border-t border-gray-100 pt-5">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">
                      {language === 'am' ? 'የመድሃኒት መሸጫ ምርጫ' : 'Dispensary Billing Preference'}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setPurchaseMethod('clinic')}
                        className={`p-4 rounded-2xl text-left border transition cursor-pointer flex items-start space-x-3.5 ${
                          purchaseMethod === 'clinic' 
                            ? 'bg-purple-50 border-purple-200 shadow-xs' 
                            : 'bg-white border-gray-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`p-2 rounded-xl shrink-0 ${purchaseMethod === 'clinic' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'}`}>
                          <DollarSign size={18} />
                        </div>
                        <div>
                          <span className="font-bold text-gray-900 text-sm block">{t.buyInClinic}</span>
                          <span className="text-[11px] text-gray-400 mt-0.5 block">
                            {language === 'am' ? 'መድሃኒቱን እዚሁ ከፍሎ ይረከባል' : 'Patient pays & receives drugs here'}
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPurchaseMethod('outside')}
                        className={`p-4 rounded-2xl text-left border transition cursor-pointer flex items-start space-x-3.5 ${
                          purchaseMethod === 'outside' 
                            ? 'bg-purple-50 border-purple-200 shadow-xs' 
                            : 'bg-white border-gray-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`p-2 rounded-xl shrink-0 ${purchaseMethod === 'outside' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'}`}>
                          <Printer size={18} />
                        </div>
                        <div>
                          <span className="font-bold text-gray-900 text-sm block">{t.buyOutside}</span>
                          <span className="text-[11px] text-gray-400 mt-0.5 block">
                            {language === 'am' ? 'ማዘዣ ይዞ ውጭ ይገዛል (በነጻ ይሰናበታል)' : 'Release paper prescription directly'}
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Billing review & Action */}
                  <div className="p-4 bg-purple-50 border border-purple-100/50 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-2.5 text-xs text-purple-900">
                      {purchaseMethod === 'clinic' ? (
                        <>
                          <ShieldCheck size={18} className="text-purple-700" />
                          <span className="font-medium">
                            {language === 'am' ? 'የመድሃኒቶች ክፍያ ድምር፡' : 'Total Clinical Pharmacy Invoice:'}{' '}
                            <strong className="font-mono font-black text-sm text-purple-800">
                              {getPrescriptionTotal(selectedPatient.prescriptions)}.00 Birr
                            </strong>
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={18} className="text-amber-600" />
                          <span className="font-medium">
                            {language === 'am' ? 'ይህ ታካሚ መድሃኒቶቹን ከውጭ ለመግዛት መርጧል። ሂሳብ አይመዘገብም።' : 'Patient buying outside. Prescription paper print out.'}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full sm:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-100 transition cursor-pointer flex items-center justify-center space-x-1.5"
                    >
                      <span>{t.dispenseBtn}</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                </form>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-24 text-center">
                <Pill size={50} className="text-slate-300 mb-4" />
                <p className="text-sm text-gray-400 font-medium">
                  {language === 'am' ? 'እባክዎ በግራ በኩል ካለው ወረፋ ውስጥ ታካሚ ይምረጡና መድሃኒት ማደል ይጀምሩ።' : 'Select a patient from the waiting pharmacy queue on the left to activate drug dispensing controls.'}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
