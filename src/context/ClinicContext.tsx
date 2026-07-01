import React, { createContext, useContext, useState, useEffect } from 'react';
import { Patient, Staff, InventoryItem, PaymentRecord } from '../types';
import { initialPatients, initialStaffList, initialInventory } from '../initialData';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface ClinicContextType {
  patients: Patient[];
  staff: Staff[];
  inventory: InventoryItem[];
  currentUser: Staff | null;
  language: 'am' | 'en';
  activeView: 'hero' | 'login' | 'workspace';
  selectedRoleForLogin: 'card' | 'triage' | 'doctor' | 'lab' | 'pharmacy' | 'admin' | null;
  login: (username: string, role: string) => boolean;
  logout: () => void;
  setLanguage: (lang: 'am' | 'en') => void;
  setActiveView: (view: 'hero' | 'login' | 'workspace') => void;
  setSelectedRoleForLogin: (role: 'card' | 'triage' | 'doctor' | 'lab' | 'pharmacy' | 'admin' | null) => void;
  
  // Patient Actions
  registerPatient: (fullName: string, age: number, gender: 'Male' | 'Female' | 'ወንድ' | 'ሴት', phoneNumber: string) => Patient;
  searchPatients: (query: string) => Patient[];
  addPayment: (patientId: string, type: 'Registration' | 'Laboratory' | 'Surgery' | 'Pharmacy', amount: number, description: string) => void;
  saveVitals: (patientId: string, vitals: any) => void;
  referToLab: (patientId: string, testName: string, price: number) => void;
  referToSurgery: (patientId: string, surgeryType: string, date: string, price: number, notes?: string) => void;
  prescribeMedicine: (patientId: string, prescriptions: any[]) => void;
  completeLabTest: (patientId: string, testName: string, result: string) => void;
  dispensePharmacy: (patientId: string, isBuyingInClinic: boolean) => void;
  dischargePatient: (patientId: string) => void;
  
  // Admin & Staff Actions
  addStaff: (fullName: string, username: string, role: any, phoneNumber: string) => void;
  addInventoryItem: (name: string, category: 'Pharmacy' | 'Laboratory', stock: number, minStock: number, unitPrice: number, unit: string) => void;
  updateStock: (itemId: string, quantity: number) => void;
  
  // Backup & Restore
  exportBackup: () => void;
  importBackup: (jsonData: string) => boolean;
  
  // Stats
  getRevenueStats: () => { daily: number; monthly: number; total: number; payments: PaymentRecord[] };
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load states from Firebase Firestore
  const [patients, setPatients] = useState<Patient[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [firebaseReady, setFirebaseReady] = useState(false);

  const [currentUser, setCurrentUser] = useState<Staff | null>(() => {
    const saved = localStorage.getItem('clinic_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [language, setLanguageState] = useState<'am' | 'en'>(() => {
    const saved = localStorage.getItem('clinic_lang');
    return (saved as 'am' | 'en') || 'am';
  });

  const [activeView, setActiveView] = useState<'hero' | 'login' | 'workspace'>(() => {
    const savedUser = localStorage.getItem('clinic_current_user');
    return savedUser ? 'workspace' : 'hero';
  });

  const [selectedRoleForLogin, setSelectedRoleForLogin] = useState<'card' | 'triage' | 'doctor' | 'lab' | 'pharmacy' | 'admin' | null>(null);

  // Set Firebase as ready on mount
  useEffect(() => {
    setFirebaseReady(true);
  }, []);

  // Sync with Firestore in real-time with fallback automatic seeding
  useEffect(() => {
    if (!firebaseReady) return;

    // Listen to staff collection
    const unsubStaff = onSnapshot(collection(db, 'staff'), (snapshot) => {
      if (snapshot.empty) {
        // Seed
        initialStaffList.forEach(async (member) => {
          try {
            await setDoc(doc(db, 'staff', member.id), member);
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `staff/${member.id}`);
          }
        });
      } else {
        const list: Staff[] = [];
        snapshot.forEach((d) => list.push(d.data() as Staff));
        setStaff(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'staff');
    });

    // Listen to inventory collection
    const unsubInv = onSnapshot(collection(db, 'inventory'), (snapshot) => {
      if (snapshot.empty) {
        // Seed
        initialInventory.forEach(async (item) => {
          try {
            await setDoc(doc(db, 'inventory', item.id), item);
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `inventory/${item.id}`);
          }
        });
      } else {
        const list: InventoryItem[] = [];
        snapshot.forEach((d) => list.push(d.data() as InventoryItem));
        setInventory(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'inventory');
    });

    // Listen to patients collection
    const unsubPatients = onSnapshot(collection(db, 'patients'), (snapshot) => {
      if (snapshot.empty) {
        // Seed
        initialPatients.forEach(async (patient) => {
          try {
            await setDoc(doc(db, 'patients', patient.id), patient);
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `patients/${patient.id}`);
          }
        });
      } else {
        const list: Patient[] = [];
        snapshot.forEach((d) => list.push(d.data() as Patient));
        list.sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
        setPatients(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'patients');
    });

    return () => {
      unsubStaff();
      unsubInv();
      unsubPatients();
    };
  }, [firebaseReady]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('clinic_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('clinic_current_user');
    }
  }, [currentUser]);

  const setLanguage = (lang: 'am' | 'en') => {
    setLanguageState(lang);
    localStorage.setItem('clinic_lang', lang);
  };

  const login = (username: string, role: string): boolean => {
    const matchedStaff = staff.find(
      (s) => s.username.toLowerCase() === username.toLowerCase() && s.role === role && s.status === 'Active'
    );
    if (matchedStaff) {
      setCurrentUser(matchedStaff);
      setActiveView('workspace');
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveView('hero');
    setSelectedRoleForLogin(null);
  };

  // Helper to generate IDs
  const generateId = (prefix: string) => {
    return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
  };

  // Patient Actions
  const registerPatient = (
    fullName: string,
    age: number,
    gender: 'Male' | 'Female' | 'ወንድ' | 'ሴት',
    phoneNumber: string
  ): Patient => {
    // Generate sequence number
    const sequence = String(patients.length + 1).padStart(4, '0');
    const cardNo = `ENT-2026-${sequence}`;
    const normalizedGender = gender === 'ወንድ' ? 'Male' : gender === 'ሴት' ? 'Female' : gender;

    const newPatient: Patient = {
      id: cardNo,
      fullName,
      age,
      gender: normalizedGender,
      phoneNumber,
      registeredAt: new Date().toISOString(),
      status: 'REGISTERED', // Sends to Triage
      registrationFeePaid: true,
      labTests: [],
      prescriptions: [],
      surgeries: [],
      payments: [
        {
          id: generateId('PAY'),
          type: 'Registration',
          amount: 200, // standard card fee
          date: new Date().toISOString(),
          description: language === 'am' ? 'የካርድ ክፍል አዲስ ታካሚ ምዝገባ እና ካርድ ክፍያ' : 'New patient registration and card fee'
        }
      ]
    };

    setDoc(doc(db, 'patients', cardNo), newPatient).catch((err) => {
      handleFirestoreError(err, OperationType.WRITE, `patients/${cardNo}`);
    });

    return newPatient;
  };

  const searchPatients = (query: string): Patient[] => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    return patients.filter(
      (p) => p.id.toLowerCase().includes(q) || p.fullName.toLowerCase().includes(q) || p.phoneNumber.includes(q)
    );
  };

  const addPayment = async (
    patientId: string,
    type: 'Registration' | 'Laboratory' | 'Surgery' | 'Pharmacy',
    amount: number,
    description: string
  ) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const newPayment: PaymentRecord = {
      id: generateId('PAY'),
      type,
      amount,
      date: new Date().toISOString(),
      description
    };

    let updatedStatus = p.status;
    let updatedLabTests = [...p.labTests];
    let updatedSurgeries = [...p.surgeries];

    if (type === 'Laboratory') {
      updatedStatus = 'LAB_PAID'; // ready for laboratory room
      updatedLabTests = p.labTests.map(t => ({ ...t, status: t.status }));
    } else if (type === 'Surgery') {
      updatedStatus = 'SURGERY_PAID'; // surgery marked as paid
      updatedSurgeries = p.surgeries.map(s => ({ ...s, status: s.status }));
    } else if (type === 'Registration') {
      updatedStatus = 'REGISTERED'; // returnee sent back to triage
    }

    const updatedPatient = {
      ...p,
      status: updatedStatus,
      labTests: updatedLabTests,
      surgeries: updatedSurgeries,
      payments: [...p.payments, newPayment]
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const saveVitals = async (patientId: string, vitals: any) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const updatedPatient = {
      ...p,
      status: 'TRIAGED' as const, // Sent to Doctor
      vitals: {
        weight: Number(vitals.weight),
        bloodPressure: vitals.bloodPressure,
        temperature: Number(vitals.temperature),
        heartRate: Number(vitals.heartRate),
        respiratoryRate: Number(vitals.respiratoryRate || 18),
        additionalNotes: vitals.additionalNotes || ''
      }
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const referToLab = async (patientId: string, testName: string, price: number) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const newTest = {
      testName,
      orderedBy: currentUser?.fullName || 'ዶ/ር አስናቀ ተሾመ',
      orderedAt: new Date().toISOString(),
      status: 'PENDING' as const,
      price
    };

    const updatedPatient = {
      ...p,
      status: 'LAB_PAYMENT_PENDING' as const,
      labTests: [...p.labTests, newTest]
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const referToSurgery = async (patientId: string, surgeryType: string, date: string, price: number, notes?: string) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const newSurgery = {
      surgeryType,
      scheduledDate: date,
      notes: notes || '',
      price,
      status: 'PENDING' as const
    };

    const updatedPatient = {
      ...p,
      status: 'SURGERY_PAYMENT_PENDING' as const,
      surgeries: [...p.surgeries, newSurgery]
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const prescribeMedicine = async (patientId: string, prescriptionsList: any[]) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const formattedPrescriptions = prescriptionsList.map((item) => ({
      medicineName: item.medicineName,
      dosage: item.dosage,
      duration: item.duration,
      quantity: Number(item.quantity || 1),
      unitPrice: Number(item.unitPrice || 0),
      isAvailableInClinic: item.isAvailableInClinic,
      status: 'PENDING' as const
    }));

    const updatedPatient = {
      ...p,
      status: 'PHARMACY_PENDING' as const,
      prescriptions: [...p.prescriptions, ...formattedPrescriptions]
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const completeLabTest = async (patientId: string, testName: string, result: string) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const updatedTests = p.labTests.map((t) => {
      if (t.testName === testName) {
        return { ...t, status: 'COMPLETED' as const, result };
      }
      return t;
    });

    const allCompleted = updatedTests.every((t) => t.status === 'COMPLETED');

    const updatedPatient = {
      ...p,
      status: allCompleted ? 'LAB_COMPLETED' : p.status,
      labTests: updatedTests
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const dispensePharmacy = async (patientId: string, isBuyingInClinic: boolean) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    let billingTotal = 0;
    const updatedPrescriptions = p.prescriptions.map((item) => {
      if (item.status === 'PENDING') {
        const status = isBuyingInClinic ? 'DISPENSED' as const : 'OUTSIDE_PURCHASE' as const;
        if (isBuyingInClinic) {
          billingTotal += item.unitPrice * item.quantity;
          updateStockByName(item.medicineName, -item.quantity);
        }
        return { ...item, status };
      }
      return item;
    });

    const newPayments = [...p.payments];
    if (isBuyingInClinic && billingTotal > 0) {
      newPayments.push({
        id: generateId('PAY'),
        type: 'Pharmacy',
        amount: billingTotal,
        date: new Date().toISOString(),
        description: language === 'am' ? `በክሊኒክ ፋርማሲ የተገዙ መድሃኒቶች ክፍያ` : `Paid pharmacy medicines`
      });
    }

    const updatedPatient = {
      ...p,
      status: 'DISCHARGED' as const,
      prescriptions: updatedPrescriptions,
      payments: newPayments
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  const dischargePatient = async (patientId: string) => {
    const p = patients.find((pat) => pat.id === patientId);
    if (!p) return;

    const updatedPatient = {
      ...p,
      status: 'DISCHARGED' as const
    };

    try {
      await setDoc(doc(db, 'patients', patientId), updatedPatient);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `patients/${patientId}`);
    }
  };

  // Admin Actions
  const addStaff = async (fullName: string, username: string, role: any, phoneNumber: string) => {
    const roleMap: Record<string, string> = {
      doctor: 'ዋና ሃኪም (ENT Specialist)',
      card: 'የካርድ ክፍል ባለሙያ',
      triage: 'ትሪያጅ ነርስ',
      lab: 'ላብራቶሪ ቴክኒሽያን',
      pharmacy: 'ፋርማሲስት',
      admin: 'ሲስተም አድሚን'
    };

    const staffId = generateId('STF');

    const newStaff: Staff = {
      id: staffId,
      fullName,
      role,
      roleNameAm: roleMap[role] || role,
      phoneNumber,
      username,
      status: 'Active',
      createdAt: new Date().toISOString().split('T')[0]
    };

    try {
      await setDoc(doc(db, 'staff', staffId), newStaff);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `staff/${staffId}`);
    }
  };

  const addInventoryItem = async (
    name: string,
    category: 'Pharmacy' | 'Laboratory',
    stock: number,
    minStock: number,
    unitPrice: number,
    unit: string
  ) => {
    const itemId = generateId('INV');

    const newItem: InventoryItem = {
      id: itemId,
      name,
      category,
      stock,
      minStock,
      unitPrice,
      unit,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    try {
      await setDoc(doc(db, 'inventory', itemId), newItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `inventory/${itemId}`);
    }
  };

  const updateStock = async (itemId: string, quantity: number) => {
    const item = inventory.find((inv) => inv.id === itemId);
    if (!item) return;

    const updatedItem = {
      ...item,
      stock: Math.max(0, item.stock + quantity)
    };

    try {
      await setDoc(doc(db, 'inventory', itemId), updatedItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `inventory/${itemId}`);
    }
  };

  const updateStockByName = async (name: string, quantity: number) => {
    const item = inventory.find((inv) => inv.name.toLowerCase() === name.toLowerCase());
    if (!item) return;

    const updatedItem = {
      ...item,
      stock: Math.max(0, item.stock + quantity)
    };

    try {
      await setDoc(doc(db, 'inventory', item.id), updatedItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `inventory/${item.id}`);
    }
  };

  // Stats Logic
  const getRevenueStats = () => {
    let daily = 0;
    let monthly = 0;
    let total = 0;
    const allPayments: PaymentRecord[] = [];

    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthStr = new Date().toISOString().substring(0, 7);

    patients.forEach((p) => {
      p.payments.forEach((pay) => {
        allPayments.push(pay);
        const amount = pay.amount;
        total += amount;

        if (pay.date.startsWith(todayStr)) {
          daily += amount;
        }
        if (pay.date.startsWith(currentMonthStr)) {
          monthly += amount;
        }
      });
    });

    return {
      daily,
      monthly,
      total,
      payments: allPayments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    };
  };

  // Backup & Restore
  const exportBackup = () => {
    const data = {
      patients,
      staff,
      inventory,
      backupDate: new Date().toISOString()
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `Dr_Asnake_Clinic_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importBackup = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.patients && parsed.staff && parsed.inventory) {
        parsed.patients.forEach(async (p: Patient) => {
          try {
            await setDoc(doc(db, 'patients', p.id), p);
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `patients/${p.id}`);
          }
        });
        parsed.staff.forEach(async (s: Staff) => {
          try {
            await setDoc(doc(db, 'staff', s.id), s);
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `staff/${s.id}`);
          }
        });
        parsed.inventory.forEach(async (i: InventoryItem) => {
          try {
            await setDoc(doc(db, 'inventory', i.id), i);
          } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, `inventory/${i.id}`);
          }
        });
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return (
    <ClinicContext.Provider
      value={{
        patients,
        staff,
        inventory,
        currentUser,
        language,
        activeView,
        selectedRoleForLogin,
        login,
        logout,
        setLanguage,
        setActiveView,
        setSelectedRoleForLogin,
        registerPatient,
        searchPatients,
        addPayment,
        saveVitals,
        referToLab,
        referToSurgery,
        prescribeMedicine,
        completeLabTest,
        dispensePharmacy,
        dischargePatient,
        addStaff,
        addInventoryItem,
        updateStock,
        exportBackup,
        importBackup,
        getRevenueStats
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const context = useContext(ClinicContext);
  if (context === undefined) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
};
