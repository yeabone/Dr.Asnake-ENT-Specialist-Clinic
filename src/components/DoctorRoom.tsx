import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { Patient, LabTest, Prescription } from '../types';
import { 
  Stethoscope, Activity, User, HeartPulse, Beaker, Pill, Scissors, 
  Calendar, CheckCircle, ArrowRight, Plus, Trash2, ShieldAlert, ListFilter
} from 'lucide-react';

export const DoctorRoom: React.FC = () => {
  const { 
    language, patients, referToLab, referToSurgery, prescribeMedicine, dischargePatient, inventory 
  } = useClinic();

  const t = translations[language];

  // Active View Tab: 'consultation' | 'surgeries'
  const [activeTab, setActiveTab] = useState<'consultation' | 'surgeries'>('consultation');
  
  // Selected Patient for Active Consultation
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Clinical Exam Form States
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  
  // Doctor Referral/Prescription States
  const [labTestsOrder, setLabTestsOrder] = useState<string[]>([]);
  const [surgeryOrder, setSurgeryOrder] = useState({ active: false, type: 'Tonsillectomy (የቶንሲል ቀዶ ህክምና)', date: '', price: 8000, notes: '' });
  
  // Prescription List
  const [prescriptionList, setPrescriptionList] = useState<any[]>([]);
  const [tempDrug, setTempDrug] = useState({ name: '', dosage: '1 tablet, 3 times daily', duration: '5 Days', quantity: 15 });

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Common ENT Lab Tests
  const entLabTests = [
    { name: 'Rapid Strep A Test', price: 250 },
    { name: 'Throat Swab Culture', price: 350 },
    { name: 'Ear Swab Culture', price: 300 },
    { name: 'Complete Blood Count (CBC)', price: 200 },
    { name: 'Thyroid Function Panel (T3/T4/TSH)', price: 800 }
  ];

  // Common ENT Surgery presets
  const entSurgeries = [
    { type: 'Tonsillectomy (የቶንሲል ቀዶ ህክምና)', price: 8000 },
    { type: 'Septoplasty (የአፍንጫ አጥንት ቀዶ ህክምና)', price: 12000 },
    { type: 'Myringotomy (የጆሮ ታምቡር ቀዶ ህክምና)', price: 9500 },
    { type: 'Adenoidectomy (የአድኖይድ እጢ ቀዶ ህክምና)', price: 7500 }
  ];

  // Available medicines in inventory to suggest
  const pharmacyDrugs = inventory.filter(item => item.category === 'Pharmacy');

  // Filter patients waiting for Doctor (either triaged, or lab completed)
  const doctorQueue = patients.filter(
    (p) => p.status === 'TRIAGED' || p.status === 'LAB_COMPLETED'
  );

  // Filter Scheduled Surgeries
  const surgerySchedules = patients.filter(
    p => p.surgeries.length > 0
  ).flatMap(p => p.surgeries.map(s => ({ patientName: p.fullName, cardNo: p.id, ...s })));

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setDiagnosis(patient.doctorDiagnosis || '');
    setNotes(patient.doctorNotes || '');
    setLabTestsOrder([]);
    setSurgeryOrder({ active: false, type: 'Tonsillectomy (የቶንሲል ቀዶ ህክምና)', date: '', price: 8000, notes: '' });
    setPrescriptionList([]);
    setSuccessMsg(null);
  };

  const handleAddDrug = () => {
    if (!tempDrug.name) return;
    
    // Find price and availability from inventory
    const matched = pharmacyDrugs.find(d => d.name === tempDrug.name);
    const price = matched ? matched.unitPrice : 15;
    const isAvail = matched ? matched.stock > 0 : false;

    setPrescriptionList([...prescriptionList, {
      medicineName: tempDrug.name,
      dosage: tempDrug.dosage,
      duration: tempDrug.duration,
      quantity: Number(tempDrug.quantity),
      unitPrice: price,
      isAvailableInClinic: isAvail
    }]);

    setTempDrug({ name: '', dosage: '1 tablet, 3 times daily', duration: '5 Days', quantity: 15 });
  };

  const handleRemoveDrug = (index: number) => {
    setPrescriptionList(prescriptionList.filter((_, i) => i !== index));
  };

  const handleToggleLabTest = (testName: string) => {
    if (labTestsOrder.includes(testName)) {
      setLabTestsOrder(labTestsOrder.filter(t => t !== testName));
    } else {
      setLabTestsOrder([...labTestsOrder, testName]);
    }
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    // 1. Update diagnosis and notes in patient clinical record
    selectedPatient.doctorDiagnosis = diagnosis;
    selectedPatient.doctorNotes = notes;

    // 2. Process Medical Orders in sequence
    // Order Lab
    if (labTestsOrder.length > 0) {
      labTestsOrder.forEach((testName) => {
        const testPreset = entLabTests.find(t => t.name === testName);
        const price = testPreset ? testPreset.price : 200;
        referToLab(selectedPatient.id, testName, price);
      });
      setSuccessMsg(language === 'am' ? `ታካሚው ለላብራቶሪ ምርመራ ክፍያ እንዲፈጽም ወደ ካርድ ክፍል ተመርቷል!` : `Patient referred to Lab. Payment is pending at Card Section.`);
    } 
    // Order Surgery
    else if (surgeryOrder.active && surgeryOrder.date) {
      referToSurgery(
        selectedPatient.id, 
        surgeryOrder.type, 
        surgeryOrder.date, 
        surgeryOrder.price, 
        surgeryOrder.notes
      );
      setSuccessMsg(language === 'am' ? `የቀዶ ህክምና ቀጠሮ ተመዝግቧል! ታካሚው ክፍያ ለመፈጸም ወደ ካርድ ክፍል ተመርቷል።` : `Surgery appointment scheduled! Referral sent to Card Section for billing.`);
    }
    // Prescribe Medicine
    else if (prescriptionList.length > 0) {
      prescribeMedicine(selectedPatient.id, prescriptionList);
      setSuccessMsg(language === 'am' ? `የመድሃኒት ማዘዣ ተመዝግቧል! ታካሚው ወደ ፋርማሲ ተመርቷል።` : `Prescription compiled! Patient routed to Pharmacy Dispensary.`);
    } 
    // General Discharge
    else {
      dischargePatient(selectedPatient.id);
      setSuccessMsg(language === 'am' ? `ታካሚው በተሳካ ሁኔታ ተመርምሮ ተሰናብቷል።` : `Patient examination completed and discharged.`);
    }

    setSelectedPatient(null);
    setTimeout(() => setSuccessMsg(null), 6000);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 border-b border-gray-200 pb-5">
          <div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md py-1 px-3">
              {language === 'am' ? 'የዶክተር ማማከርያ ክፍል' : 'Doctor Specialist Consultation'}
            </span>
            <h2 className="text-2xl font-extrabold text-gray-950 mt-2">
              {language === 'am' ? 'ዶ/ር አስናቀ ተሾመ - የአንገት በላይ ስፔሻሊስት' : 'Dr. Asnake Teshome - ENT Clinician Suite'}
            </h2>
          </div>

          <div className="flex gap-2 mt-4 md:mt-0">
            <button
              onClick={() => setActiveTab('consultation')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'consultation' 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Stethoscope size={15} />
              <span>{language === 'am' ? 'የታካሚዎች ምርመራ' : 'Patient Consultations'}</span>
            </button>

            <button
              onClick={() => setActiveTab('surgeries')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer relative ${
                activeTab === 'surgeries' 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Scissors size={15} />
              <span>{language === 'am' ? 'የቀዶ ህክምና ቀጠሮዎች' : 'Surgery Schedules'}</span>
              {surgerySchedules.filter(s => s.status === 'PENDING').length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center font-mono">
                  {surgerySchedules.filter(s => s.status === 'PENDING').length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-sm text-emerald-800 rounded-2xl flex items-center space-x-2.5 shadow-xs">
            <CheckCircle className="text-emerald-600 shrink-0" size={18} />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {activeTab === 'consultation' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Patients Waiting Queue */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
                <span>{language === 'am' ? 'የታካሚዎች መመርመሪያ ወረፋ' : 'Doctor Clinical Queue'}</span>
                <span className="h-5 w-5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full flex items-center justify-center font-mono animate-pulse">
                  {doctorQueue.length}
                </span>
              </h3>

              <div className="space-y-3 max-h-120 overflow-y-auto pr-1">
                {doctorQueue.map((patient) => (
                  <button
                    key={patient.id}
                    onClick={() => handleSelectPatient(patient)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex flex-col justify-between cursor-pointer ${
                      selectedPatient?.id === patient.id 
                        ? 'bg-emerald-50 border-emerald-200 shadow-xs' 
                        : 'bg-slate-50 border-transparent hover:border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <h4 className="font-bold text-gray-950 text-xs sm:text-sm">{patient.fullName}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        patient.status === 'LAB_COMPLETED' ? 'bg-sky-100 text-sky-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {patient.status === 'LAB_COMPLETED' ? (language === 'am' ? 'ላብ የተጠናቀቀ' : 'Lab Done') : (language === 'am' ? 'ትሪያጅ ያለፈ' : 'Triaged')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2 pt-2 border-t border-gray-200/50">
                      <span className="font-mono">{patient.id} • {patient.age} {language === 'am' ? 'ዓመት' : 'yrs'}</span>
                      <span className="font-semibold text-emerald-700">{language === 'am' ? 'ምረምር' : 'Examine'} &rarr;</span>
                    </div>
                  </button>
                ))}

                {doctorQueue.length === 0 && (
                  <div className="py-20 text-center">
                    <CheckCircle size={36} className="text-emerald-500 mx-auto mb-3" />
                    <p className="text-xs text-gray-400 font-medium">
                      {language === 'am' ? 'ለዛሬ ሁሉም ታካሚዎች ተመርምረው ተጠናቀዋል!' : 'Consultation queue is empty. Good job, Doctor!'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Examination Form */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              {selectedPatient ? (
                <div>
                  
                  {/* Patient Clinical Profile Info */}
                  <div className="pb-5 border-b border-gray-100 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="h-10 w-10 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl flex items-center justify-center font-black text-sm">
                        {selectedPatient.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-gray-950">{selectedPatient.fullName}</h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{selectedPatient.id} • {selectedPatient.age} {language === 'am' ? 'ዓመት' : 'yrs'} • {language === 'am' ? (selectedPatient.gender === 'Male' ? 'ወንድ' : 'ሴት') : selectedPatient.gender}</p>
                      </div>
                    </div>

                    {/* Vitals Summary Badge */}
                    {selectedPatient.vitals && (
                      <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex gap-4 text-[10px] font-mono">
                        <div>
                          <span className="text-gray-400 block font-sans font-bold">{t.bp}</span>
                          <span className="text-gray-800 font-bold mt-0.5 block">{selectedPatient.vitals.bloodPressure}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-sans font-bold">{t.temp}</span>
                          <span className="text-gray-800 font-bold mt-0.5 block">{selectedPatient.vitals.temperature} °C</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-sans font-bold">{t.heartRate}</span>
                          <span className="text-gray-800 font-bold mt-0.5 block">{selectedPatient.vitals.heartRate} bpm</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Vitals Clinical Symptoms and Lab Results block */}
                  {selectedPatient.vitals?.additionalNotes && (
                    <div className="mb-6 p-3.5 bg-amber-50/20 border border-amber-100/30 rounded-xl text-xs text-slate-700">
                      <span className="font-bold text-amber-800 block mb-1">{language === 'am' ? 'የትሪያጅ ማስታወሻ እና ቅሬታዎች (Chief Complaints)' : 'Chief Complaints & Symptoms:'}</span>
                      {selectedPatient.vitals.additionalNotes}
                    </div>
                  )}

                  {/* Show Lab Results if Returned */}
                  {selectedPatient.labTests.length > 0 && (
                    <div className="mb-6 p-4 bg-sky-50/30 border border-sky-100 rounded-2xl space-y-2 text-xs">
                      <h4 className="font-bold text-sky-900 flex items-center space-x-1">
                        <Beaker size={14} />
                        <span>{language === 'am' ? 'የላብራቶሪ ምርመራ ውጤቶች' : 'Laboratory Diagnosis Results:'}</span>
                      </h4>
                      <div className="space-y-1.5">
                        {selectedPatient.labTests.map((t, i) => (
                          <div key={i} className="flex justify-between p-2 bg-white rounded-lg border border-sky-100/60 font-mono text-[11px]">
                            <span className="font-semibold text-gray-700">{t.testName}</span>
                            <span className="font-bold text-sky-800">{t.status === 'COMPLETED' ? t.result : '[PENDING PAYMENT]'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Diagnosis & Treatment orders form */}
                  <form onSubmit={handleFinalSubmit} className="space-y-6">
                    
                    {/* Clinical Impressions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-2">{t.diagnosis}</label>
                        <input
                          type="text"
                          placeholder={language === 'am' ? 'ለምሳሌ፡ የቶንሲል ህመም፣ ጆሮ ኢንፌክሽን...' : 'e.g. Chronic Tonsillitis, Sinusitis...'}
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-emerald-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-2">{t.notes}</label>
                        <input
                          type="text"
                          placeholder={language === 'am' ? 'መመሪያዎች ወይም ምክሮች...' : 'Followup instructions...'}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    {/* MEDICAL ORDERS (ላብ፣ ቀዶ ህክምና፣ ወይም ፋርማሲ) */}
                    <div className="border-t border-gray-100 pt-5">
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4">
                        {language === 'am' ? 'የታካሚ ቀጣይ ህክምና ትዕዛዞች' : 'Clinical Treatment Orders'}
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Order Lab Tests */}
                        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                          <h5 className="font-bold text-xs text-gray-800 mb-3 flex items-center space-x-1">
                            <Beaker size={14} className="text-sky-600" />
                            <span>{t.orderLab}</span>
                          </h5>
                          
                          <div className="space-y-2 text-xs">
                            {entLabTests.map((test) => (
                              <label key={test.name} className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200/50 cursor-pointer hover:border-sky-300">
                                <input
                                  type="checkbox"
                                  checked={labTestsOrder.includes(test.name)}
                                  onChange={() => handleToggleLabTest(test.name)}
                                  disabled={surgeryOrder.active} // Mutually exclusive for simplicity in routing
                                  className="text-emerald-600 rounded"
                                />
                                <div>
                                  <span className="font-medium text-gray-800 block">{test.name}</span>
                                  <span className="text-[10px] text-gray-400 font-mono">{test.price} Birr</span>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Schedule Surgery */}
                        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between">
                          <div>
                            <h5 className="font-bold text-xs text-gray-800 mb-3 flex items-center space-x-1">
                              <Scissors size={14} className="text-rose-600" />
                              <span>{t.orderSurgery}</span>
                            </h5>

                            <label className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200/50 cursor-pointer mb-3">
                              <input
                                type="checkbox"
                                checked={surgeryOrder.active}
                                onChange={(e) => setSurgeryOrder({ ...surgeryOrder, active: e.target.checked })}
                                disabled={labTestsOrder.length > 0} // Mutually exclusive for clean clinic flow
                                className="text-emerald-600 rounded"
                              />
                              <span className="text-xs font-bold text-gray-700">{language === 'am' ? 'ቀዶ ህክምና ቀጠሮ ይኑረው' : 'Schedule Surgery'}</span>
                            </label>

                            {surgeryOrder.active && (
                              <div className="space-y-3 text-xs">
                                <div>
                                  <label className="text-[10px] font-bold text-gray-500 mb-1 block">{t.surgeryType}</label>
                                  <select
                                    value={surgeryOrder.type}
                                    onChange={(e) => {
                                      const matched = entSurgeries.find(s => s.type === e.target.value);
                                      setSurgeryOrder({ ...surgeryOrder, type: e.target.value, price: matched ? matched.price : 8000 });
                                    }}
                                    className="w-full bg-white border border-gray-200 p-1.5 rounded-md"
                                  >
                                    {entSurgeries.map(s => <option key={s.type} value={s.type}>{s.type}</option>)}
                                  </select>
                                </div>

                                <div>
                                  <label className="text-[10px] font-bold text-gray-500 mb-1 block">{t.surgeryDate}</label>
                                  <input
                                    type="date"
                                    value={surgeryOrder.date}
                                    onChange={(e) => setSurgeryOrder({ ...surgeryOrder, date: e.target.value })}
                                    className="w-full bg-white border border-gray-200 p-1.5 rounded-md font-mono"
                                    required
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          {surgeryOrder.active && (
                            <div className="mt-4 p-2 bg-rose-50 border border-rose-100/50 rounded-lg text-right font-mono text-xs">
                              <span className="text-rose-700 font-bold font-sans block text-[10px]">{language === 'am' ? 'የቀዶ ህክምና ዋጋ፡' : 'Surgery Fee:'}</span>
                              <span className="font-extrabold text-rose-800">{surgeryOrder.price}.00 Birr</span>
                            </div>
                          )}
                        </div>

                        {/* Prescribe Pharmacy */}
                        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between">
                          <div>
                            <h5 className="font-bold text-xs text-gray-800 mb-3 flex items-center space-x-1">
                              <Pill size={14} className="text-purple-600" />
                              <span>{t.orderPharmacy}</span>
                            </h5>

                            {/* Drug Selection Input presets */}
                            <div className="space-y-2.5 text-xs mb-3">
                              <div>
                                <label className="text-[9px] font-bold text-gray-500 block mb-0.5">{language === 'am' ? 'የመድሃኒት ስም' : 'Drug Name'}</label>
                                <select
                                  value={tempDrug.name}
                                  onChange={(e) => setTempDrug({ ...tempDrug, name: e.target.value })}
                                  className="w-full bg-white border border-gray-200 p-1.5 rounded-md"
                                >
                                  <option value="">-- {language === 'am' ? 'መድሃኒት ምረጥ' : 'Select Medicine'} --</option>
                                  {pharmacyDrugs.map(d => (
                                    <option key={d.id} value={d.name}>
                                      {d.name} ({d.stock > 0 ? `${d.stock} in stock` : 'Out of Stock'})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[9px] font-bold text-gray-500 block mb-0.5">{language === 'am' ? 'ቆይታ' : 'Duration'}</label>
                                  <input
                                    type="text"
                                    value={tempDrug.duration}
                                    onChange={(e) => setTempDrug({ ...tempDrug, duration: e.target.value })}
                                    className="w-full bg-white border border-gray-200 p-1.5 rounded-md"
                                  />
                                </div>
                                <div>
                                  <label className="text-[9px] font-bold text-gray-500 block mb-0.5">{language === 'am' ? 'ብዛት' : 'Qty'}</label>
                                  <input
                                    type="number"
                                    value={tempDrug.quantity}
                                    onChange={(e) => setTempDrug({ ...tempDrug, quantity: Number(e.target.value) })}
                                    className="w-full bg-white border border-gray-200 p-1.5 rounded-md font-mono"
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={handleAddDrug}
                                disabled={surgeryOrder.active || labTestsOrder.length > 0}
                                className="w-full py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 text-[11px] font-bold rounded-lg transition flex items-center justify-center space-x-1 disabled:opacity-50"
                              >
                                <Plus size={12} />
                                <span>{language === 'am' ? 'መድሃኒት ጨምር' : 'Add to Prescription'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Temp List compilation */}
                          {prescriptionList.length > 0 && (
                            <div className="space-y-1 max-h-24 overflow-y-auto pt-2 border-t border-slate-200/50">
                              {prescriptionList.map((item, i) => (
                                <div key={i} className="flex justify-between items-center bg-white p-1.5 border border-slate-200 rounded-md text-[10px]">
                                  <div className="truncate pr-1">
                                    <span className="font-bold text-gray-800 block truncate">{item.medicineName}</span>
                                    <span className="text-gray-400 block text-[9px]">{item.dosage}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveDrug(i)}
                                    className="text-rose-500 hover:text-rose-700 shrink-0"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>
                    </div>

                    {/* Final Action Submission Banner */}
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center space-x-2 text-xs text-emerald-900 font-medium">
                        <Stethoscope className="text-emerald-600 shrink-0" size={16} />
                        <span>
                          {labTestsOrder.length > 0 
                            ? (language === 'am' ? `የታዘዙ የላብ ምርመራዎች ብዛት፡ ${labTestsOrder.length}። ታካሚው መክፈያ ካርድ ክፍል ይሄዳል።` : `Referral compiled. Lab testing fees pending.`)
                            : surgeryOrder.active 
                            ? (language === 'am' ? `የታዘዘ የቀዶ ህክምና፡ ${surgeryOrder.type}። ታካሚው መክፈያ ካርድ ክፍል ይሄዳል።` : `Surgery appointment compiled. Booking fees pending.`)
                            : prescriptionList.length > 0
                            ? (language === 'am' ? `የታዘዙ መድሃኒቶች ብዛት፡ ${prescriptionList.length}። ታካሚው ፋርማሲ ክፍል ይሄዳል።` : `Prescriptions compiled. Medicine dispenser pending.`)
                            : (language === 'am' ? `ምርመራው ተጠናቋል። ታካሚው በሰላም ይሰናበታል።` : `No special referrals. Regular Clinical Discharge.`)}
                        </span>
                      </div>

                      <button
                        type="submit"
                        className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-200 transition cursor-pointer flex items-center justify-center space-x-1.5"
                      >
                        <CheckCircle size={14} />
                        <span>
                          {labTestsOrder.length > 0 
                            ? t.sendToLabBtn 
                            : surgeryOrder.active 
                            ? t.sendToSurgeryBtn 
                            : prescriptionList.length > 0 
                            ? t.sendToPharmacyBtn 
                            : t.dischargeBtn}
                        </span>
                        <ArrowRight size={14} />
                      </button>
                    </div>

                  </form>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-24 text-center">
                  <Stethoscope size={50} className="text-slate-300 mb-4" />
                  <p className="text-sm text-gray-400 font-medium">
                    {language === 'am' ? 'እባክዎ በግራ በኩል ካለው ወረፋ ውስጥ ታካሚ ይምረጡና ምርመራ ይጀምሩ።' : 'Select a patient from the waiting queue on the left to activate medical assessment controls.'}
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {activeTab === 'surgeries' && (
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <Scissors className="text-rose-600" />
              <span>{language === 'am' ? 'የቀዶ ህክምና ቀጠሮዎች ዝርዝር መከታተያ' : 'Surgery Appointments Directory'}</span>
            </h3>

            {surgerySchedules.length === 0 ? (
              <div className="py-20 text-center">
                <Calendar size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-gray-400 font-medium">
                  {language === 'am' ? 'በአሁኑ ሰዓት የተቀጠረ የቀዶ ህክምና ቀጠሮ የለም።' : 'No upcoming surgeries scheduled.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider font-semibold">
                      <th className="pb-3 pr-4">{language === 'am' ? 'ታካሚ' : 'Patient Name'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'የቀዶ ህክምና አይነት' : 'Surgery Description'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'የቀጠሮ ቀን' : 'Scheduled Date'}</th>
                      <th className="pb-3 px-4 text-right">{language === 'am' ? 'ዋጋ' : 'Fee Due'}</th>
                      <th className="pb-3 pl-4 text-right">{language === 'am' ? 'ሁኔታ' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs sm:text-sm">
                    {surgerySchedules.map((s, i) => (
                      <tr key={i} className="hover:bg-slate-50/50 transition duration-150">
                        <td className="py-4 pr-4">
                          <span className="font-bold text-gray-950 block">{s.patientName}</span>
                          <span className="text-[10px] text-gray-400 font-mono mt-0.5">{s.cardNo}</span>
                        </td>
                        <td className="py-4 px-4 font-medium text-gray-700">{s.surgeryType}</td>
                        <td className="py-4 px-4 font-mono font-semibold text-indigo-700">{s.scheduledDate}</td>
                        <td className="py-4 px-4 font-mono text-right font-bold text-gray-800">{s.price} Birr</td>
                        <td className="py-4 pl-4 text-right">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
