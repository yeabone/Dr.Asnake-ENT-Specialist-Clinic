import { Patient, Staff, InventoryItem } from './types';

export const initialStaffList: Staff[] = [
  {
    id: 'STF-001',
    fullName: 'ዶ/ር አስናቀ ተሾመ',
    role: 'doctor',
    roleNameAm: 'ዋና ሃኪም (ENT Specialist)',
    phoneNumber: '0911223344',
    username: 'doctor',
    status: 'Active',
    createdAt: '2026-01-10'
  },
  {
    id: 'STF-002',
    fullName: 'ውብአለም ካሳሁን',
    role: 'card',
    roleNameAm: 'የካርድ ክፍል ባለሙያ',
    phoneNumber: '0912345678',
    username: 'card',
    status: 'Active',
    createdAt: '2026-02-15'
  },
  {
    id: 'STF-003',
    fullName: 'ዮናስ መኮንን',
    role: 'triage',
    roleNameAm: 'ትሪያጅ ነርስ',
    phoneNumber: '0911778899',
    username: 'triage',
    status: 'Active',
    createdAt: '2026-03-01'
  },
  {
    id: 'STF-004',
    fullName: 'ሊዲያ ታደሰ',
    role: 'lab',
    roleNameAm: 'ላብራቶሪ ቴክኒሽያን',
    phoneNumber: '0922445566',
    username: 'lab',
    status: 'Active',
    createdAt: '2026-03-10'
  },
  {
    id: 'STF-005',
    fullName: 'ብርሃኑ ገብሬ',
    role: 'pharmacy',
    roleNameAm: 'ፋርማሲስት',
    phoneNumber: '0933112233',
    username: 'pharmacy',
    status: 'Active',
    createdAt: '2026-03-20'
  },
  {
    id: 'STF-006',
    fullName: 'አድሚን አስናቀ',
    role: 'admin',
    roleNameAm: 'ሲስተም አድሚን',
    phoneNumber: '0911000000',
    username: 'admin',
    status: 'Active',
    createdAt: '2026-01-01'
  }
];

export const initialInventory: InventoryItem[] = [
  // Pharmacy
  { id: 'INV-101', name: 'Amoxicillin 500mg', category: 'Pharmacy', stock: 120, minStock: 20, unitPrice: 15, unit: 'Capsule', expiryDate: '2027-12-31' },
  { id: 'INV-102', name: 'Ciprofloxacin Drop 0.3%', category: 'Pharmacy', stock: 45, minStock: 10, unitPrice: 120, unit: 'Bottle', expiryDate: '2027-06-30' },
  { id: 'INV-103', name: 'Paracetamol 500mg', category: 'Pharmacy', stock: 350, minStock: 50, unitPrice: 3, unit: 'Tablet', expiryDate: '2028-03-15' },
  { id: 'INV-104', name: 'Fluticasone Nasal Spray', category: 'Pharmacy', stock: 18, minStock: 5, unitPrice: 350, unit: 'Spray', expiryDate: '2027-09-20' },
  { id: 'INV-105', name: 'Claritin (Loratadine) 10mg', category: 'Pharmacy', stock: 95, minStock: 15, unitPrice: 8, unit: 'Tablet', expiryDate: '2028-01-10' },
  
  // Lab
  { id: 'INV-201', name: 'CBC Reagent Pack', category: 'Laboratory', stock: 80, minStock: 15, unitPrice: 180, unit: 'Test Kit', expiryDate: '2027-10-15' },
  { id: 'INV-202', name: 'Ear Swab Culture Plate', category: 'Laboratory', stock: 35, minStock: 8, unitPrice: 90, unit: 'Plate', expiryDate: '2026-12-01' },
  { id: 'INV-203', name: 'Rapid Strep A Kit', category: 'Laboratory', stock: 50, minStock: 10, unitPrice: 110, unit: 'Kit', expiryDate: '2027-04-18' },
  { id: 'INV-204', name: 'Thyroid T3/T4/TSH Reagents', category: 'Laboratory', stock: 25, minStock: 5, unitPrice: 420, unit: 'Vial', expiryDate: '2027-02-28' }
];

export const initialPatients: Patient[] = [
  {
    id: 'ENT-2026-0001',
    fullName: 'አበበ ከበደ',
    age: 38,
    gender: 'Male',
    phoneNumber: '0911121314',
    registeredAt: '2026-06-30T09:30:00',
    status: 'DISCHARGED',
    registrationFeePaid: true,
    vitals: {
      weight: 72,
      bloodPressure: '120/80',
      temperature: 36.8,
      heartRate: 74,
      respiratoryRate: 16,
      additionalNotes: 'ቀኝ ጆሮው አካባቢ የመስማት መቀነስ እና መጠነኛ ህመም አለው።'
    },
    labTests: [
      {
        testName: 'Ear Swab Culture',
        orderedBy: 'ዶ/ር አስናቀ ተሾመ',
        orderedAt: '2026-06-30T10:00:00',
        status: 'COMPLETED',
        result: 'Staphylococcus aureus detected, sensitive to Ciprofloxacin.',
        price: 300
      }
    ],
    prescriptions: [
      {
        medicineName: 'Ciprofloxacin Drop 0.3%',
        dosage: '3 drops in right ear, twice daily',
        duration: '7 Days',
        quantity: 1,
        unitPrice: 120,
        isAvailableInClinic: true,
        status: 'DISPENSED'
      }
    ],
    surgeries: [],
    doctorDiagnosis: 'Otitis Externa (የውጪ ጆሮ ኢንፌክሽን)',
    doctorNotes: 'ታካሚው የታዘዘለትን ጠብታ እንዲጠቀም እና ውሃ ጆሮው ውስጥ እንዳይገባ ጥንቃቄ እንዲያደርግ ተነግሮታል። ከሳምንት በኋላ ቀጠሮ ተሰጥቷል።',
    payments: [
      { id: 'PAY-1001', type: 'Registration', amount: 200, date: '2026-06-30T09:30:00', description: 'የካርድ ክፍል መመዝገቢያ ክፍያ' },
      { id: 'PAY-1002', type: 'Laboratory', amount: 300, date: '2026-06-30T10:15:00', description: 'የላብራቶሪ (Ear Swab) ክፍያ' },
      { id: 'PAY-1003', type: 'Pharmacy', amount: 120, date: '2026-06-30T11:00:00', description: 'የመድሃኒት (Ciprofloxacin) ክፍያ' }
    ]
  },
  {
    id: 'ENT-2026-0002',
    fullName: 'አልማዝ አየለ',
    age: 29,
    gender: 'Female',
    phoneNumber: '0912457801',
    registeredAt: '2026-07-01T08:15:00',
    status: 'TRIAGED',
    registrationFeePaid: true,
    vitals: {
      weight: 58,
      bloodPressure: '115/75',
      temperature: 37.2,
      heartRate: 82,
      respiratoryRate: 18,
      additionalNotes: 'የጉሮሮ መድረቅ እና የመዋጥ ችግር እንዲሁም ትኩሳት።'
    },
    labTests: [],
    prescriptions: [],
    surgeries: [],
    payments: [
      { id: 'PAY-2001', type: 'Registration', amount: 200, date: '2026-07-01T08:15:00', description: 'የካርድ ክፍል መመዝገቢያ ክፍያ' }
    ]
  },
  {
    id: 'ENT-2026-0003',
    fullName: 'ታደሰ መኮንን',
    age: 45,
    gender: 'Male',
    phoneNumber: '0915334455',
    registeredAt: '2026-07-01T08:45:00',
    status: 'REGISTERED',
    registrationFeePaid: true,
    labTests: [],
    prescriptions: [],
    surgeries: [],
    payments: [
      { id: 'PAY-3001', type: 'Registration', amount: 200, date: '2026-07-01T08:45:00', description: 'የካርድ ክፍል መመዝገቢያ ክፍያ' }
    ]
  },
  {
    id: 'ENT-2026-0004',
    fullName: 'ሄለን ሰለሞን',
    age: 34,
    gender: 'Female',
    phoneNumber: '0911887766',
    registeredAt: '2026-07-01T09:00:00',
    status: 'LAB_PAYMENT_PENDING',
    registrationFeePaid: true,
    vitals: {
      weight: 64,
      bloodPressure: '130/85',
      temperature: 38.5,
      heartRate: 90,
      respiratoryRate: 20,
      additionalNotes: 'የአፍንጫ መጨናነቅ እና ከፍተኛ ራስ ምታት።'
    },
    labTests: [
      {
        testName: 'Rapid Strep A Test',
        orderedBy: 'ዶ/ር አስናቀ ተሾመ',
        orderedAt: '2026-07-01T09:10:00',
        status: 'PENDING',
        price: 250
      }
    ],
    prescriptions: [],
    surgeries: [],
    payments: [
      { id: 'PAY-4001', type: 'Registration', amount: 200, date: '2026-07-01T09:00:00', description: 'የካርድ ክፍል መመዝገቢያ ክፍያ' }
    ]
  },
  {
    id: 'ENT-2026-0005',
    fullName: 'ዮናስ አስቴር',
    age: 52,
    gender: 'Male',
    phoneNumber: '0911554422',
    registeredAt: '2026-07-01T07:30:00',
    status: 'SURGERY_PAID',
    registrationFeePaid: true,
    vitals: {
      weight: 80,
      bloodPressure: '140/90',
      temperature: 36.5,
      heartRate: 70,
      respiratoryRate: 15,
      additionalNotes: 'የአፍንጫ አጥንት መዛባት (Deviated Nasal Septum) የቀዶ ህክምና የታዘዘለት።'
    },
    labTests: [],
    prescriptions: [],
    surgeries: [
      {
        surgeryType: 'Septoplasty (የአፍንጫ አጥንት ቀዶ ህክምና)',
        scheduledDate: '2026-07-05',
        notes: 'Pre-surgery preparation is completed. Instructed to fast 8 hours prior.',
        price: 12000,
        status: 'PENDING'
      }
    ],
    payments: [
      { id: 'PAY-5001', type: 'Registration', amount: 200, date: '2026-07-01T07:30:00', description: 'የካርድ ክፍል መመዝገቢያ ክፍያ' },
      { id: 'PAY-5002', type: 'Surgery', amount: 12000, date: '2026-07-01T08:00:00', description: 'የቀዶ ህክምና ክፍያ (Septoplasty)' }
    ]
  }
];
