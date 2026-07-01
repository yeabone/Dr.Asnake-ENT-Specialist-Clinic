import React, { useState, useRef } from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { 
  TrendingUp, Users, Shield, Beaker, Pill, HardDriveDownload, 
  UserPlus, PackagePlus, ArrowUpRight, DollarSign, CalendarCheck, HelpCircle, 
  ShieldAlert, RefreshCw, Upload, FileText, CheckCircle
} from 'lucide-react';

export const AdminRoom: React.FC = () => {
  const { 
    language, staff, inventory, addStaff, addInventoryItem, updateStock, 
    exportBackup, importBackup, getRevenueStats 
  } = useClinic();

  const t = translations[language];

  // Active Sub-Tab: 'dashboard' | 'staff' | 'inventory' | 'backup'
  const [adminTab, setAdminTab] = useState<'dashboard' | 'staff' | 'inventory' | 'backup'>('dashboard');

  const { daily, monthly, total, payments } = getRevenueStats();

  // New Staff Form States
  const [sName, setSName] = useState('');
  const [sUser, setSUser] = useState('');
  const [sRole, setSRole] = useState<'doctor' | 'card' | 'triage' | 'lab' | 'pharmacy' | 'admin'>('card');
  const [sPhone, setSPhone] = useState('');
  const [staffSuccess, setStaffSuccess] = useState(false);

  // New Inventory Form States
  const [iName, setIName] = useState('');
  const [iCategory, setICategory] = useState<'Pharmacy' | 'Laboratory'>('Pharmacy');
  const [iStock, setIStock] = useState('');
  const [iMinStock, setIMinStock] = useState('');
  const [iPrice, setIPrice] = useState('');
  const [iUnit, setIUnit] = useState('Tablet');
  const [inventorySuccess, setInventorySuccess] = useState(false);

  // File Upload Ref for Restore
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupSuccess, setBackupSuccess] = useState<string | null>(null);

  // Handlers
  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName || !sUser || !sPhone) return;
    addStaff(sName, sUser, sRole, sPhone);
    setSName('');
    setSUser('');
    setSPhone('');
    setStaffSuccess(true);
    setTimeout(() => setStaffSuccess(false), 4000);
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!iName || !iStock || !iMinStock || !iPrice) return;
    addInventoryItem(iName, iCategory, Number(iStock), Number(iMinStock), Number(iPrice), iUnit);
    setIName('');
    setIStock('');
    setIMinStock('');
    setIPrice('');
    setInventorySuccess(true);
    setTimeout(() => setInventorySuccess(false), 4000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const success = importBackup(result);
      if (success) {
        setBackupSuccess(language === 'am' ? 'የመረጃ ባክአፕ በተሳካ ሁኔታ ወደ ሲስተሙ ተመልሷል!' : 'Database restored successfully!');
      } else {
        setBackupSuccess(language === 'am' ? 'የተሳሳተ የፋይል አይነት! እባክዎ ትክክለኛ የባክአፕ ዶክመንት ይምረጡ።' : 'Failed to parse backup file. Invalid format.');
      }
      setTimeout(() => setBackupSuccess(null), 5000);
    };
    reader.readAsText(file);
  };

  // Custom SVG Chart Data Prep
  // Group payments by date for custom graph rendering
  const lastSevenDaysStats = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      const paymentsForDay = payments.filter(p => p.date.startsWith(dayStr));
      const revenue = paymentsForDay.reduce((acc, curr) => acc + curr.amount, 0);
      days.push({
        label: d.toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', { weekday: 'short' }),
        revenue: revenue,
        visits: paymentsForDay.filter(p => p.type === 'Registration').length
      });
    }
    return days;
  };

  const chartData = lastSevenDaysStats();
  const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1000);

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Workspace Title & Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 border-b border-gray-200 pb-5">
          <div>
            <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-100 rounded-md py-1 px-3">
              {language === 'am' ? 'የአስተዳዳሪ ማዕከል' : 'Administrator Control Panel'}
            </span>
            <h2 className="text-2xl font-extrabold text-gray-950 mt-2">
              {language === 'am' ? 'ዶክተር አስናቀ ክሊኒክ አጠቃላይ አስተዳደር' : 'Clinical KPI Dashboard & System Controls'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
            <button
              onClick={() => setAdminTab('dashboard')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                adminTab === 'dashboard' 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <TrendingUp size={15} />
              <span>{t.adminDashboard}</span>
            </button>

            <button
              onClick={() => setAdminTab('staff')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                adminTab === 'staff' 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Users size={15} />
              <span>{t.staffMgmt}</span>
            </button>

            <button
              onClick={() => setAdminTab('inventory')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                adminTab === 'inventory' 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Pill size={15} />
              <span>{t.inventoryMgmt}</span>
            </button>

            <button
              onClick={() => setAdminTab('backup')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                adminTab === 'backup' 
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-100' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <HardDriveDownload size={15} />
              <span>{t.backupMgmt}</span>
            </button>
          </div>
        </div>

        {/* Dashboards Tab panel */}
        {adminTab === 'dashboard' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Daily Revenue */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-bold uppercase">{t.dailyRev}</span>
                  <h3 className="text-2xl font-black text-gray-950 font-mono mt-2">{daily}.00 Birr</h3>
                  <p className="text-[10px] text-emerald-600 font-bold mt-1.5 flex items-center space-x-0.5">
                    <ArrowUpRight size={12} />
                    <span>{language === 'am' ? 'የዛሬ የቀጥታ ገቢ' : 'Today live receipts'}</span>
                  </p>
                </div>
                <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                  <DollarSign size={24} />
                </div>
              </div>

              {/* Monthly Revenue */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-bold uppercase">{t.monthlyRev}</span>
                  <h3 className="text-2xl font-black text-gray-950 font-mono mt-2">{monthly}.00 Birr</h3>
                  <p className="text-[10px] text-emerald-600 font-bold mt-1.5">
                    {language === 'am' ? 'የዚህ ወር የተጠቃለለ ገቢ' : 'This month aggregate'}
                  </p>
                </div>
                <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                  <TrendingUp size={24} />
                </div>
              </div>

              {/* Total Cumulative Revenue */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-bold uppercase">{t.totalRev}</span>
                  <h3 className="text-2xl font-black text-rose-700 font-mono mt-2">{total}.00 Birr</h3>
                  <p className="text-[10px] text-indigo-600 font-bold mt-1.5">
                    {language === 'am' ? 'አጠቃላይ ታሪካዊ ገቢ' : 'Cumulative clinic value'}
                  </p>
                </div>
                <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                  <TrendingUp size={24} />
                </div>
              </div>

              {/* Staff Directory Summary */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-bold uppercase">{t.staffCount}</span>
                  <h3 className="text-2xl font-black text-gray-950 font-mono mt-2">{staff.length}</h3>
                  <p className="text-[10px] text-slate-500 font-bold mt-1.5">
                    {language === 'am' ? 'ንቁ የስራ ሰራተኞች' : 'Active healthcare providers'}
                  </p>
                </div>
                <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                  <Users size={24} />
                </div>
              </div>

            </div>

            {/* Custom Interactive SVG Graph Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Daily Revenue Trend custom bar graph */}
              <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">{language === 'am' ? 'የቅርብ 7 ቀናት ገቢ መከታተያ ገበታ' : 'Last 7 Days Revenue Trend'}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{language === 'am' ? 'በየቀኑ የተገኘውን ገቢ የሚያሳይ ቻርት' : 'Daily gross revenue indicators (Birr)'}</p>
                  </div>
                </div>

                {/* SVG Column Chart */}
                <div className="h-64 flex items-end justify-between px-4 pt-4 border-b border-gray-100 font-mono text-[10px]">
                  {chartData.map((day, i) => {
                    // Calculate height percentage
                    const heightPercent = Math.max(10, Math.round((day.revenue / maxRevenue) * 80));
                    return (
                      <div key={i} className="flex flex-col items-center flex-1 group">
                        {/* Hover Tooltip tooltip */}
                        <span className="opacity-0 group-hover:opacity-100 bg-gray-900 text-white text-[10px] py-1 px-2 rounded-md transition duration-150 absolute mb-28 text-center font-bold pointer-events-none">
                          {day.revenue} Birr
                        </span>
                        
                        {/* Bar block */}
                        <div 
                          style={{ height: `${heightPercent}%` }}
                          className="w-8 sm:w-12 bg-rose-500/10 border-t-2 border-rose-600 rounded-t-lg transition-all duration-500 hover:bg-rose-500/20 group-hover:scale-105"
                        ></div>
                        
                        {/* Day label */}
                        <span className="font-sans font-semibold text-gray-500 mt-2">{day.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Patient Visits distribution */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-4">{language === 'am' ? 'የቅርብ 7 ቀናት የምዝገባ ፍሰት' : 'Weekly Patient Flow'}</h3>
                  <div className="space-y-4">
                    {chartData.map((day, i) => (
                      <div key={i} className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-gray-500 font-medium">{day.label}</span>
                        <div className="flex-1 mx-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            style={{ width: `${day.visits * 20}%` }} 
                            className="bg-emerald-500 h-full rounded-full"
                          ></div>
                        </div>
                        <span className="font-mono text-gray-800">{day.visits} {language === 'am' ? 'ታካሚ' : 'Visits'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-400 flex items-center space-x-2">
                  <ShieldAlert size={14} className="text-amber-500" />
                  <span>{language === 'am' ? 'የታካሚዎች ፍሰት በየቀኑ በካርድ መመዝገቢያ የሚለካ ነው።' : 'Patient numbers track daily Card registrations.'}</span>
                </div>
              </div>
            </div>

            {/* Recent Payments table log */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              <h3 className="text-base font-bold text-gray-900 mb-6">{language === 'am' ? 'የክሊኒኩ የቅርብ ጊዜ የገቢ ክፍያዎች ዝርዝር' : 'Recent Invoice Transactions Log'}</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider font-semibold">
                      <th className="pb-3 pr-4">{language === 'am' ? 'የግብይት ቁጥር' : 'Ref ID'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'የክፍያ አይነት' : 'Invoice Category'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'መግለጫ' : 'Description Details'}</th>
                      <th className="pb-3 px-4 font-mono text-right">{language === 'am' ? 'ዋጋ' : 'Fee Amount'}</th>
                      <th className="pb-3 pl-4 text-right">{language === 'am' ? 'ቀን / ሰዓት' : 'Transaction Date'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs sm:text-sm">
                    {payments.slice(0, 8).map((pay) => (
                      <tr key={pay.id} className="hover:bg-slate-50/50 transition duration-150">
                        <td className="py-4 pr-4 font-mono text-gray-500 font-bold">{pay.id}</td>
                        <td className="py-4 px-4 font-semibold text-gray-800">{pay.type}</td>
                        <td className="py-4 px-4 text-gray-500">{pay.description}</td>
                        <td className="py-4 px-4 font-mono font-black text-right text-emerald-700">+{pay.amount}.00 Birr</td>
                        <td className="py-4 pl-4 font-mono text-right text-slate-400">
                          {new Date(pay.date).toLocaleString(language === 'am' ? 'am-ET' : 'en-US', {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Staff Management panel */}
        {adminTab === 'staff' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* New Staff Registration */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center space-x-2">
                <UserPlus className="text-rose-600" />
                <span>{t.addStaffBtn}</span>
              </h3>

              {staffSuccess && (
                <div className="mb-6 p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold">
                  {language === 'am' ? 'አዲስ ሰራተኛ በተሳካ ሁኔታ ተመዝግቧል!' : 'New staff member registered successfully!'}
                </div>
              )}

              <form onSubmit={handleAddStaff} className="space-y-5 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t.fullName}</label>
                  <input
                    type="text"
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    placeholder={language === 'am' ? 'ለምሳሌ፡ ሊሊ ታደሰ' : 'e.g. Lili Tadesse'}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t.username}</label>
                  <input
                    type="text"
                    value={sUser}
                    onChange={(e) => setSUser(e.target.value)}
                    placeholder="lili"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-hidden font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t.phoneNumber}</label>
                  <input
                    type="tel"
                    value={sPhone}
                    onChange={(e) => setSPhone(e.target.value)}
                    placeholder="0911223344"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-hidden font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">{language === 'am' ? 'የስራ ክፍል' : 'Clinical Role'}</label>
                  <select
                    value={sRole}
                    onChange={(e) => setSRole(e.target.value as any)}
                    className="w-full bg-white border border-gray-200 p-2 rounded-xl focus:outline-hidden"
                  >
                    <option value="card">{language === 'am' ? 'የካርድ ክፍል' : 'Card Section'}</option>
                    <option value="triage">{language === 'am' ? 'ትሪያጅ ክፍል' : 'Triage Section'}</option>
                    <option value="doctor">{language === 'am' ? 'ዶክተር ክፍል' : 'Doctor Section'}</option>
                    <option value="lab">{language === 'am' ? 'ላብራቶሪ ክፍል' : 'Laboratory Section'}</option>
                    <option value="pharmacy">{language === 'am' ? 'ፋርማሲ ክፍል' : 'Pharmacy Section'}</option>
                    <option value="admin">{language === 'am' ? 'አድሚን ክፍል' : 'Admin Section'}</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-100 transition cursor-pointer"
                >
                  {language === 'am' ? 'ሰራተኛ መዝግብ' : 'Add Staff Member'}
                </button>
              </form>
            </div>

            {/* Staff Directory Directory */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              <h3 className="text-base font-bold text-gray-900 mb-6">{language === 'am' ? 'የክሊኒኩ ሰራተኞች ማውጫ' : 'Registered Clinical Staff Directory'}</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase font-semibold pb-3">
                      <th className="pb-3 pr-4">{language === 'am' ? 'ሙሉ ስም' : 'Staff Name'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'የስራ ድርሻ' : 'Departmental Role'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'ስልክ ቁጥር' : 'Phone'}</th>
                      <th className="pb-3 px-4 font-mono">{language === 'am' ? 'የመጠቃሚያ ስም' : 'Username'}</th>
                      <th className="pb-3 pl-4 text-right">{language === 'am' ? 'ሁኔታ' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {staff.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/50 transition">
                        <td className="py-4 pr-4 font-bold text-gray-950">{s.fullName}</td>
                        <td className="py-4 px-4 font-medium text-gray-700">
                          {language === 'am' ? s.roleNameAm : s.role.toUpperCase()}
                        </td>
                        <td className="py-4 px-4 font-mono text-slate-500">{s.phoneNumber}</td>
                        <td className="py-4 px-4 font-mono text-gray-800">{s.username}</td>
                        <td className="py-4 pl-4 text-right">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Control panel */}
        {adminTab === 'inventory' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Inventory Item form */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center space-x-2">
                <PackagePlus className="text-rose-600" />
                <span>{t.addInventoryBtn}</span>
              </h3>

              {inventorySuccess && (
                <div className="mb-6 p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold">
                  {language === 'am' ? 'እቃው በተሳካ ሁኔታ ተመዝግቧል!' : 'Inventory item logged successfully!'}
                </div>
              )}

              <form onSubmit={handleAddInventory} className="space-y-5 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">{language === 'am' ? 'የእቃው / የመድሃኒቱ ስም' : 'Item/Drug Nomenclature'}</label>
                  <input
                    type="text"
                    value={iName}
                    onChange={(e) => setIName(e.target.value)}
                    placeholder={language === 'am' ? 'ለምሳሌ፡ Fluticasone Spray' : 'e.g. Fluticasone Drop'}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-hidden"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">{language === 'am' ? 'ምድብ' : 'Category'}</label>
                    <select
                      value={iCategory}
                      onChange={(e) => setICategory(e.target.value as any)}
                      className="w-full bg-white border border-gray-200 p-2 rounded-xl focus:outline-hidden"
                    >
                      <option value="Pharmacy">{language === 'am' ? 'ፋርማሲ መድሃኒት' : 'Pharmacy Medicine'}</option>
                      <option value="Laboratory">{language === 'am' ? 'ላብራቶሪ ሪኤጀንት' : 'Lab Reagent'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">{language === 'am' ? 'መለኪያ' : 'Unit'}</label>
                    <input
                      type="text"
                      value={iUnit}
                      onChange={(e) => setIUnit(e.target.value)}
                      placeholder="Tablet"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-hidden"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1.5">{language === 'am' ? 'የክምችት መጠን' : 'Stock'}</label>
                    <input
                      type="number"
                      value={iStock}
                      onChange={(e) => setIStock(e.target.value)}
                      placeholder="100"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1.5">{language === 'am' ? 'ማስጠንቀቂያ' : 'Min'}</label>
                    <input
                      type="number"
                      value={iMinStock}
                      onChange={(e) => setIMinStock(e.target.value)}
                      placeholder="10"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1.5">{t.unitPrice}</label>
                    <input
                      type="number"
                      value={iPrice}
                      onChange={(e) => setIPrice(e.target.value)}
                      placeholder="15"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-hidden font-mono"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-100 transition cursor-pointer"
                >
                  {language === 'am' ? 'እቃ መዝግብ' : 'Add Item'}
                </button>
              </form>
            </div>

            {/* Inventory listing */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
              <h3 className="text-base font-bold text-gray-900 mb-6">{language === 'am' ? 'የፋርማሲ እና ላብራቶሪ እቃዎች ክምችት መከታተያ' : 'Pharmacy Drugs & Lab Reagents Inventory'}</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase font-semibold pb-3">
                      <th className="pb-3 pr-4">{language === 'am' ? 'የእቃው ስም' : 'Item Description'}</th>
                      <th className="pb-3 px-4">{language === 'am' ? 'ምድብ' : 'Category'}</th>
                      <th className="pb-3 px-4 text-center">{language === 'am' ? 'የክምችት መጠን' : 'Stock Status'}</th>
                      <th className="pb-3 px-4 font-mono text-right">{t.unitPrice}</th>
                      <th className="pb-3 pl-4 text-right">{language === 'am' ? 'ክምችት ጨምር' : 'Adjust Stock'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {inventory.map((item) => {
                      const isLow = item.stock <= item.minStock;
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition">
                          <td className="py-4 pr-4">
                            <span className="font-bold text-gray-950 block">{item.name}</span>
                            <span className="text-[10px] text-gray-400 font-mono mt-0.5">{item.id} • {item.unit}</span>
                          </td>
                          <td className="py-4 px-4 font-medium">
                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              item.category === 'Pharmacy' ? 'bg-purple-50 text-purple-700' : 'bg-sky-50 text-sky-700'
                            }`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center font-mono font-bold">
                            <span className={`${isLow ? 'text-rose-600 font-extrabold' : 'text-gray-800'}`}>
                              {item.stock}
                            </span>
                            {isLow && (
                              <span className="block text-[9px] text-rose-500 font-bold font-sans mt-0.5">Low Stock!</span>
                            )}
                          </td>
                          <td className="py-4 px-4 font-mono text-right text-slate-800 font-semibold">{item.unitPrice} Birr</td>
                          <td className="py-4 pl-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <button
                                onClick={() => updateStock(item.id, 50)}
                                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-800 text-[10px] font-bold rounded-md transition cursor-pointer"
                              >
                                +50
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Backups panel */}
        {adminTab === 'backup' && (
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <HardDriveDownload className="text-rose-600" />
              <span>{language === 'am' ? 'የሲስተም መረጃዎች ባክአፕ እና ወደነበረበት መመለሻ' : 'Clinical Database Backup & Restoration Engine'}</span>
            </h3>

            {backupSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs sm:text-sm rounded-2xl flex items-center space-x-2 font-semibold shadow-xs">
                <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                <span>{backupSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
              {/* Export Backup panel */}
              <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <h4 className="font-extrabold text-gray-950 text-base mb-3">
                    {language === 'am' ? '1. የሲስተም መረጃዎችን ባክአፕ አውርድ (Export Backup)' : '1. Export Clinical Records to Backup File'}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed mb-6">
                    {language === 'am' 
                      ? 'የክሊኒኩን ታካሚዎች ዝርዝር፣ የክፍያዎችን ሁኔታ፣ የሰራተኞች ዝርዝር እና የእቃዎችን ሁኔታ ሙሉ በሙሉ ባካፕ በማድረግ በ JSON ፋይል መልክ ማውረድ ይችላሉ። ይህ መረጃዎ ከማንኛውም ብልሽት ወይም መጥፋት ደህንነቱ የተጠበቀ እንዲሆን ይረዳል።'
                      : 'Download your clinic entire dataset (including clinical patient history, active staff roles, inventory stock configurations, and billing logs) as a secure JSON backup file. Keep this in a secure storage for recovery.'}
                  </p>
                </div>

                <button
                  onClick={exportBackup}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-100 transition cursor-pointer flex items-center justify-center space-x-2"
                >
                  <HardDriveDownload size={16} />
                  <span>{t.backupBtn}</span>
                </button>
              </div>

              {/* Import Backup panel */}
              <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl flex flex-col justify-between">
                <div>
                  <h4 className="font-extrabold text-gray-950 text-base mb-3">
                    {language === 'am' ? '2. የሲስተም መረጃዎችን መልስ (Import/Restore Backup)' : '2. Restore Database from JSON File'}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed mb-6">
                    {language === 'am' 
                      ? 'ከዚህ በፊት ያወረዱትን ትክክለኛ የክሊኒክ ባክአፕ JSON ፋይል በመምረጥ ወደ ሲስተሙ ማስገባት ይችላሉ። ይህን ሲያደርጉ አሁን ያሉት መረጃዎች ተሰርዘው በባክአፕ ፋይሉ ላይ ባሉት ይተካሉ!'
                      : 'Restore the entire clinic database state to a previous point in time. Uploading a valid clinical JSON backup file replaces all existing in-memory/localStorage values with your backup file details.'}
                  </p>
                </div>

                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".json"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-100 transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <Upload size={16} />
                    <span>{t.restoreBtn}</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Simulated automatic backups schedule log */}
            <div className="mt-8 p-4 bg-amber-50/20 border border-amber-100/30 rounded-2xl text-xs text-slate-700">
              <span className="font-bold text-amber-800 block mb-1.5 flex items-center space-x-1">
                <Shield size={14} />
                <span>{language === 'am' ? 'ራስ-ሰር ደህንነቱ የተጠበቀ ባክአፕ (Auto-Backup Policy)' : 'Clinical Auto-Backup Protection Program:'}</span>
              </span>
              <p className="leading-relaxed text-gray-500 text-[11px]">
                {language === 'am' 
                  ? 'ሲስተሙ በራሱ በየጊዜው (በየ 5 ደቂቃው) በታካሚዎች እና ክፍያዎች ላይ የሚደረጉ ለውጦችን ደህንነቱ በተጠበቀ መልኩ በውስጥ አካባቢያዊ ማህደረ ትውስታ (Local Browser Sandbox) ላይ በራስ-ሰር ባክአፕ ያደርጋል። ስለዚህ ገጹ ቢታደስም (Refresh ቢደረግም) ምንም መረጃ አይጠፋም!'
                  : 'The clinical scheduler executes background local database auto-save protocols every 5 minutes and caches all states securely inside your local browser storage. Any page reload or workspace disruption remains fully protected.'}
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
