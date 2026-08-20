import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Battery, 
  Signal, 
  Smartphone, 
  Maximize2, 
  Minimize2 
} from 'lucide-react';
import { Transaction, AppSettings, TransactionType } from './types';
import { StorageService } from './services/storage';
import { HomeScreen } from './components/HomeScreen';
import { ReportsScreen } from './components/ReportsScreen';
import { PaonaScreen } from './components/PaonaScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { BottomNavigation } from './components/BottomNavigation';
import { AddTransactionModal } from './components/AddTransactionModal';
import { PinLockModal } from './components/PinLockModal';
import { TransactionDetailModal } from './components/TransactionDetailModal';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() => StorageService.getSettings());
  const [activeTab, setActiveTab] = useState<'home' | 'reports' | 'paona' | 'profile'>('home');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [initialAddType, setInitialAddType] = useState<TransactionType>('expense');
  const [selectedDetailTx, setSelectedDetailTx] = useState<Transaction | null>(null);

  // Device frame toggle (for desktop view showcase)
  const [useDeviceMockup, setUseDeviceMockup] = useState(false);

  // Security Lock State
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !settings.pinLockEnabled);

  // Current system clock
  const [currentTime, setCurrentTime] = useState<string>('09:41');

  useEffect(() => {
    // Load initial stored transactions
    const loaded = StorageService.getTransactions();
    setTransactions(loaded);

    // Clock ticker
    const updateTime = () => {
      const d = new Date();
      const h = String(d.getHours()).padStart(2, '0');
      const m = String(d.getMinutes()).padStart(2, '0');
      setCurrentTime(`${h}:${m}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Compute stats dynamically
  const summary = StorageService.calculateSummary(transactions);

  // Add Transaction
  const handleSaveTransaction = async (data: {
    type: TransactionType;
    title: string;
    amount: number;
    date: string;
    category: string;
    note?: string;
    personName?: string;
  }) => {
    const newTx = StorageService.addTransaction(data);
    setTransactions(StorageService.getTransactions());
  };

  // Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    StorageService.deleteTransaction(id);
    setTransactions(StorageService.getTransactions());
  };

  // Toggle Paona Paid
  const handleTogglePaid = (id: string) => {
    StorageService.togglePaonaPaid(id);
    setTransactions(StorageService.getTransactions());
  };

  // Update Settings
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = StorageService.saveSettings(newSettings);
    setSettings(updated);
    if (!updated.pinLockEnabled) {
      setIsUnlocked(true);
    }
  };

  // Reset Data
  const handleResetData = () => {
    StorageService.clearAllData();
    setTransactions([]);
  };

  // Restore Data
  const handleRestoreData = (count: number) => {
    setTransactions(StorageService.getTransactions());
    setSettings(StorageService.getSettings());
  };

  const handleOpenAddModal = (defaultType: TransactionType = 'expense') => {
    setInitialAddType(defaultType);
    setIsAddModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-0 sm:p-4 text-slate-800 font-['Hind_Siliguri',sans-serif]">
      {/* PIN Lock Security Screen if active */}
      {settings.pinLockEnabled && !isUnlocked && (
        <PinLockModal
          correctPin={settings.pinCode}
          onSuccess={() => setIsUnlocked(true)}
          language={settings.language}
        />
      )}

      {/* Main Flutter Mobile Container */}
      <div 
        id="flutter-mobile-app-root"
        className={`w-full bg-slate-100 flex flex-col relative transition-all duration-300 ${
          useDeviceMockup
            ? 'max-w-[420px] h-[860px] rounded-[48px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] border-[10px] border-slate-800 ring-1 ring-slate-700 overflow-hidden my-4'
            : 'max-w-md min-h-screen sm:min-h-[850px] sm:max-h-[92vh] sm:rounded-3xl sm:shadow-2xl sm:border sm:border-slate-300/40 overflow-hidden'
        }`}
      >
        {/* Top Status Bar (Android / Flutter style) */}
        <div className="w-full bg-slate-900 text-slate-200 px-5 pt-2 pb-1.5 flex items-center justify-between text-xs select-none shrink-0 z-20">
          <span className="font-semibold tracking-tight">{currentTime}</span>

          {/* Notch / Camera indicator for phone view */}
          {useDeviceMockup && (
            <div className="w-20 h-4 bg-black rounded-full mx-auto" />
          )}

          <div className="flex items-center gap-2 text-slate-300">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono">100%</span>
              <Battery className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Scrollable Screen Content */}
        <main className="flex-1 overflow-y-auto px-4 pt-3 pb-6 relative scrollbar-none">
          {activeTab === 'home' && (
            <HomeScreen
              transactions={transactions}
              summary={summary}
              settings={settings}
              onOpenAddModal={handleOpenAddModal}
              onNavigateToTab={setActiveTab}
              onSelectTransaction={(tx) => setSelectedDetailTx(tx)}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsScreen
              transactions={transactions}
              summary={summary}
              settings={settings}
              onOpenAddModal={() => handleOpenAddModal('expense')}
            />
          )}

          {activeTab === 'paona' && (
            <PaonaScreen
              transactions={transactions}
              summary={summary}
              settings={settings}
              onOpenAddModal={handleOpenAddModal}
              onTogglePaid={handleTogglePaid}
              onDelete={handleDeleteTransaction}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              transactionsCount={transactions.length}
              onResetData={handleResetData}
              onRestoreData={handleRestoreData}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <BottomNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAddModal={handleOpenAddModal}
          language={settings.language}
        />

        {/* Home indicator bar for phone feel */}
        {useDeviceMockup && (
          <div className="w-full bg-white pb-1 pt-0.5 flex justify-center z-40">
            <div className="w-32 h-1 bg-slate-300 rounded-full" />
          </div>
        )}
      </div>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        initialType={initialAddType}
        onSave={handleSaveTransaction}
        language={settings.language}
      />

      {/* Transaction Detail & Action Modal */}
      <TransactionDetailModal
        transaction={selectedDetailTx}
        onClose={() => setSelectedDetailTx(null)}
        onDelete={handleDeleteTransaction}
        onTogglePaid={handleTogglePaid}
        settings={settings}
      />

      {/* Desktop view switcher tool (Bottom helper banner on wide screens) */}
      <aside 
        aria-label="Display mode controls"
        className="hidden sm:flex items-center gap-3 mt-3 text-slate-400 text-xs select-none"
      >
        <span>MY Money (আমার মানি) Mobile App View</span>
        <span>•</span>
        <button
          type="button"
          onClick={() => setUseDeviceMockup(prev => !prev)}
          className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full border border-slate-700 transition"
        >
          {useDeviceMockup ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Full Width Mobile</span>
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5" />
              <span>Device Frame View</span>
            </>
          )}
        </button>
      </aside>
    </div>
  );
}
