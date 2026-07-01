import React from 'react';
import { useClinic } from '../context/ClinicContext';
import { translations } from '../utils/translations';
import { 
  Users, Stethoscope, HeartPulse, Activity, 
  Beaker, Pill, ShieldAlert, Award, Calendar, Phone, MapPin 
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { language, setSelectedRoleForLogin, setActiveView } = useClinic();
  const t = translations[language];

  const clinicPortals = [
    {
      role: 'card' as const,
      titleAm: 'የካርድ ክፍል',
      titleEn: 'Card & Registration',
      descAm: 'አዲስ ታካሚ መመዝገቢያ፣ የካርድ መክፈያ እና ክፍያ መቀበያ።',
      descEn: 'Register patients, assign card numbers, and manage billing.',
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:border-indigo-300'
    },
    {
      role: 'triage' as const,
      titleAm: 'ትሪያጅ ክፍል',
      titleEn: 'Triage & Vital Signs',
      descAm: 'የታካሚዎችን ክብደት፣ ደም ግፊት እና ሙቀት መርማሪ።',
      descEn: 'Record weight, blood pressure, pulse rate and vital logs.',
      icon: HeartPulse,
      color: 'bg-amber-50 text-amber-600 border-amber-100 hover:border-amber-300'
    },
    {
      role: 'doctor' as const,
      titleAm: 'የዶክተር ክፍል',
      titleEn: 'Medical Practitioner (Doctor)',
      descAm: 'ታካሚዎችን በወረፋ መርምሮ መድሃኒት፣ ላብራቶሪ ወይም ቀዶ ህክምና ማዘዣ።',
      descEn: 'Examine patients, prescribe drugs, or refer to Lab/Surgery.',
      icon: Stethoscope,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:border-emerald-300'
    },
    {
      role: 'lab' as const,
      titleAm: 'የላብራቶሪ ክፍል',
      titleEn: 'Laboratory & Diagnostics',
      descAm: 'ከዶክተር የታዘዙ ምርመራዎችን ሰርቶ ውጤት መላኪያ።',
      descEn: 'Run diagnostic tests and report results back to practitioner.',
      icon: Beaker,
      color: 'bg-sky-50 text-sky-600 border-sky-100 hover:border-sky-300'
    },
    {
      role: 'pharmacy' as const,
      titleAm: 'የፋርማሲ ክፍል',
      titleEn: 'Pharmacy & Dispensary',
      descAm: 'የታዘዙ መድሃኒቶችን ለታካሚዎች ማደያ እና መሸጫ።',
      descEn: 'Dispense clinic prescriptions and process payment records.',
      icon: Pill,
      color: 'bg-purple-50 text-purple-600 border-purple-100 hover:border-purple-300'
    },
    {
      role: 'admin' as const,
      titleAm: 'የአድሚን ክፍል',
      titleEn: 'Clinical Administrator',
      descAm: 'አጠቃላይ የክሊኒክ ገቢ፣ የሰራተኞች እና የመድሃኒት ክምችት መቆጣጠሪያ።',
      descEn: 'Manage clinical staffs, monitor revenues, and view inventory.',
      icon: ShieldAlert,
      color: 'bg-rose-50 text-rose-600 border-rose-100 hover:border-rose-300'
    }
  ];

  const coreServices = [
    { titleAm: 'የጆሮ ህክምና (Ear Treatments)', descAm: 'ጆሮ ማጠብ፣ የመስማት ችሎታ ምርመራ፣ የጆሮ ኢንፌክሽን ህክምና።' },
    { titleAm: 'የአፍንጫ ህክምና (Nose & Sinus)', descAm: 'የሳይነስ ህክምና፣ የአፍንጫ አጥንት መዛባት ቀዶ ህክምና (Septoplasty)።' },
    { titleAm: 'የጉሮሮ ህክምና (Throat & Tonsils)', descAm: 'የቶንሲል ህክምና፣ የጉሮሮ ቁስለት፣ የድምፅ መጎርነን መፍትሄዎች።' },
    { titleAm: 'የአንገት በላይ ቀዶ ህክምና (ENT Surgery)', descAm: 'የተወሳሰቡ የጆሮ፣ የአፍንጫ እና የጉሮሮ ቀዶ ጥገና ህክምናዎች።' }
  ];

  const handlePortalClick = (role: 'card' | 'triage' | 'doctor' | 'lab' | 'pharmacy' | 'admin') => {
    setSelectedRoleForLogin(role);
    setActiveView('login');
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clinic Hero Showcase */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden mb-12">
          <div className="relative px-6 py-12 sm:px-12 sm:py-20 lg:py-24 bg-gradient-to-br from-blue-700 to-indigo-900 text-white overflow-hidden">
            {/* Decorative Geometric Elements */}
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-blue-500/10 pointer-events-none"></div>
            <div className="absolute right-10 -bottom-10 w-40 h-40 rounded-full bg-indigo-500/20 pointer-events-none"></div>
            
            <div className="relative max-w-3xl z-10">
              <span className="inline-flex items-center space-x-1 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-blue-100 tracking-wide uppercase border border-white/10 mb-6">
                <Award size={14} className="text-amber-400" />
                <span>{language === 'am' ? 'ባለሙያ የአንገት በላይ ክሊኒክ' : 'Top ENT Specialist Clinic'}</span>
              </span>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-none text-white">
                {language === 'am' ? 'ዶክተር አስናቀ' : 'Dr. Asnake'} <span className="text-blue-200">{language === 'am' ? 'የአንገት በላይ ስፔሻሊስት ክሊኒክ' : 'ENT Specialist Clinic'}</span>
              </h1>
              
              <p className="mt-4 sm:mt-6 text-base sm:text-lg text-blue-50/90 font-light leading-relaxed">
                {t.heroDesc}
              </p>

              {/* Clinic Fast Facts */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-8 text-sm">
                <div className="flex items-center space-x-2.5 text-blue-100/90">
                  <MapPin size={18} className="text-blue-300 shrink-0" />
                  <span>{t.address}</span>
                </div>
                <div className="flex items-center space-x-2.5 text-blue-100/90">
                  <Phone size={18} className="text-blue-300 shrink-0" />
                  <span>+251 911 22 3344</span>
                </div>
                <div className="flex items-center space-x-2.5 text-blue-100/90">
                  <Calendar size={18} className="text-blue-300 shrink-0" />
                  <span>{language === 'am' ? 'ከሰኞ - ቅዳሜ (8፡00 - 12፡00)' : 'Mon - Sat (2:00 - 12:00 Local)'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Portal Entry Sections */}
        <div className="mb-14">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight sm:text-3xl">
              {t.enterPortal}
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              {t.chooseRole}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {clinicPortals.map((portal) => {
              const IconComp = portal.icon;
              return (
                <button
                  key={portal.role}
                  onClick={() => handlePortalClick(portal.role)}
                  className={`group text-left p-6 bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between h-56 cursor-pointer relative overflow-hidden`}
                >
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition duration-200 text-slate-800 scale-150">
                    <IconComp size={100} />
                  </div>
                  
                  <div className={`p-3.5 rounded-xl border ${portal.color} w-fit`}>
                    <IconComp size={24} />
                  </div>

                  <div className="mt-4">
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition duration-150 flex items-center justify-between">
                      <span>{language === 'am' ? portal.titleAm : portal.titleEn}</span>
                      <span className="text-xs font-mono font-normal text-gray-400 opacity-0 group-hover:opacity-100 transition pl-2">
                        {portal.role.toUpperCase()} &rarr;
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                      {language === 'am' ? portal.descAm : portal.descEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clinical Services Overview */}
        <div className="bg-white rounded-3xl border border-gray-100 p-8 sm:p-10 shadow-xs">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Activity className="text-emerald-600" />
            <span>{language === 'am' ? 'ክሊኒኩ የሚሰጣቸው ልዩ ልዩ ህክምናዎች' : 'Clinic Core Medical Services'}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {coreServices.map((srv, i) => (
              <div key={i} className="flex space-x-4 p-4 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition">
                <div className="h-10 w-10 shrink-0 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-700 font-bold">
                  {i + 1}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-950 text-sm sm:text-base">{srv.titleAm}</h4>
                  <p className="text-xs text-gray-500 mt-1">{srv.descAm}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
