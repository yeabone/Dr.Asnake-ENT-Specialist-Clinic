export type PatientStatus =
  | 'REGISTERED'                    // Wait for Triage
  | 'TRIAGED'                       // Wait for Doctor
  | 'LAB_PAYMENT_PENDING'          // Referred to Lab, needs payment at Card Room
  | 'LAB_PAID'                      // Lab paid, wait for Lab Room
  | 'LAB_COMPLETED'                 // Lab done, wait for Doctor follow-up
  | 'SURGERY_PAYMENT_PENDING'       // Referred to Surgery, needs payment at Card Room
  | 'SURGERY_PAID'                  // Surgery paid, scheduled
  | 'PHARMACY_PENDING'              // Prescription sent to Pharmacy
  | 'DISCHARGED';                   // Visit completed

export interface VitalSigns {
  weight: number;          // kg
  bloodPressure: string;   // e.g. 120/80
  temperature: number;     // °C
  heartRate: number;       // bpm
  respiratoryRate?: number; // bpm
  additionalNotes?: string;
}

export interface LabTest {
  testName: string;
  orderedBy: string;
  orderedAt: string;
  status: 'PENDING' | 'COMPLETED';
  result?: string;
  price: number;
}

export interface Prescription {
  medicineName: string;
  dosage: string;
  duration: string;
  quantity: number;
  unitPrice: number;
  isAvailableInClinic: boolean;
  status: 'PENDING' | 'DISPENSED' | 'OUTSIDE_PURCHASE';
}

export interface SurgeryAppointment {
  surgeryType: string;
  scheduledDate: string;
  notes?: string;
  price: number;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
}

export interface Patient {
  id: string;              // Card number e.g., ENT-2026-0001
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'ወንድ' | 'ሴት';
  phoneNumber: string;
  registeredAt: string;
  status: PatientStatus;
  
  // Clinical logs
  vitals?: VitalSigns;
  labTests: LabTest[];
  prescriptions: Prescription[];
  surgeries: SurgeryAppointment[];
  doctorDiagnosis?: string;
  doctorNotes?: string;
  
  // Payment Logs
  registrationFeePaid: boolean;
  payments: PaymentRecord[];
}

export interface PaymentRecord {
  id: string;
  type: 'Registration' | 'Laboratory' | 'Surgery' | 'Pharmacy' | 'ክፍያ';
  amount: number;
  date: string;
  description: string;
}

export interface Staff {
  id: string;
  fullName: string;
  role: 'admin' | 'card' | 'triage' | 'doctor' | 'lab' | 'pharmacy';
  roleNameAm: string;
  phoneNumber: string;
  username: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Pharmacy' | 'Laboratory';
  stock: number;
  minStock: number;
  unitPrice: number;
  unit: string;
  expiryDate?: string;
}

export interface SystemStats {
  totalPatients: number;
  dailyRevenue: number;
  monthlyRevenue: number;
  totalRevenue: number;
}
