import React from 'react';
import { Home, PieChart, Plus, Users, User } from 'lucide-react';
import { translations } from '../utils/formatters';

interface BottomNavigationProps {
  activeTab: 'home' | 'reports' | 'paona' | 'profile';
  setActiveTab: (tab: 'home' | 'reports' | 'paona' | 'profile') => void;
  onOpenAddModal: (defaultType?: 'income' | 'expense' | 'receivable' | 'payable') => void;
  language: 'bn' | 'en';
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  language,
}) => {
  const t = translations[language];

  return (
    <nav
      id="bottom-navigation-bar"
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-3 py-2 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-around relative">
        {/* Home */}
        <button
          id="nav-btn-home"
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-all ${
            activeTab === 'home'
              ? 'text-emerald-700 font-semibold'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className={`p-1 rounded-full ${activeTab === 'home' ? 'bg-emerald-50' : ''}`}>
            <Home className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 whitespace-nowrap">{t.home}</span>
        </button>

        {/* Reports */}
        <button
          id="nav-btn-reports"
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-all ${
            activeTab === 'reports'
              ? 'text-emerald-700 font-semibold'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className={`p-1 rounded-full ${activeTab === 'reports' ? 'bg-emerald-50' : ''}`}>
            <PieChart className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 whitespace-nowrap">{t.reports}</span>
        </button>

        {/* Elevated + (Add Transaction) Button */}
        <div className="flex flex-col items-center -mt-6">
          <button
            id="nav-btn-add-transaction"
            type="button"
            onClick={() => onOpenAddModal()}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none ring-4 ring-white"
            aria-label="Add Transaction"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
          <span className="text-[10px] font-medium text-emerald-800 mt-1 whitespace-nowrap">
            {t.add}
          </span>
        </div>

        {/* Paona (Receivable / Payable) */}
        <button
          id="nav-btn-paona"
          type="button"
          onClick={() => setActiveTab('paona')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-all ${
            activeTab === 'paona'
              ? 'text-emerald-700 font-semibold'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className={`p-1 rounded-full ${activeTab === 'paona' ? 'bg-emerald-50' : ''}`}>
            <Users className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 whitespace-nowrap">{t.paona}</span>
        </button>

        {/* Profile */}
        <button
          id="nav-btn-profile"
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-all ${
            activeTab === 'profile'
              ? 'text-emerald-700 font-semibold'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <div className={`p-1 rounded-full ${activeTab === 'profile' ? 'bg-emerald-50' : ''}`}>
            <User className="w-5 h-5" />
          </div>
          <span className="text-[11px] mt-0.5 whitespace-nowrap">{t.profile}</span>
        </button>
      </div>
    </nav>
  );
};
