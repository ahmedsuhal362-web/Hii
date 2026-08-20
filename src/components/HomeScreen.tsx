import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  HandCoins, 
  CircleDollarSign, 
  Wallet, 
  Search, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ChevronRight,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Transaction, CashSummary, AppSettings, TransactionType } from '../types';
import { 
  formatCurrency, 
  formatDate, 
  translations, 
  CATEGORY_MAP 
} from '../utils/formatters';

interface HomeScreenProps {
  transactions: Transaction[];
  summary: CashSummary;
  settings: AppSettings;
  onOpenAddModal: (type?: TransactionType) => void;
  onNavigateToTab: (tab: 'home' | 'reports' | 'paona' | 'profile') => void;
  onSelectTransaction?: (tx: Transaction) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  transactions,
  summary,
  settings,
  onOpenAddModal,
  onNavigateToTab,
  onSelectTransaction,
}) => {
  const t = translations[settings.language];
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | TransactionType>('all');

  // Filter transactions
  const filteredTransactions = transactions.filter((tx) => {
    // Filter by type if not all
    if (activeFilter !== 'all' && tx.type !== activeFilter) return false;
    
    // Search query match
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchTitle = tx.title?.toLowerCase().includes(q);
    const matchNote = tx.note?.toLowerCase().includes(q);
    const matchPerson = tx.personName?.toLowerCase().includes(q);
    const matchAmount = tx.amount.toString().includes(q);
    return matchTitle || matchNote || matchPerson || matchAmount;
  });

  // Recent 5 transactions when not searching, or filtered list
  const displayTransactions = searchQuery.trim() 
    ? filteredTransactions 
    : (activeFilter === 'all' ? transactions.slice(0, 5) : filteredTransactions.slice(0, 8));

  const getTypeBadge = (type: TransactionType, isPaid?: boolean) => {
    switch (type) {
      case 'income':
        return {
          label: t.income,
          textColor: 'text-emerald-700',
          bgColor: 'bg-emerald-50 border-emerald-200',
          icon: <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />,
          amountPrefix: '+',
          amountColor: 'text-emerald-700',
        };
      case 'expense':
        return {
          label: t.expense,
          textColor: 'text-rose-700',
          bgColor: 'bg-rose-50 border-rose-200',
          icon: <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />,
          amountPrefix: '-',
          amountColor: 'text-rose-700',
        };
      case 'receivable':
        return {
          label: isPaid ? `${t.iWillGet} (${t.paid})` : t.iWillGet,
          textColor: 'text-sky-700',
          bgColor: 'bg-sky-50 border-sky-200',
          icon: <HandCoins className="w-3.5 h-3.5 text-sky-600" />,
          amountPrefix: '↗',
          amountColor: 'text-sky-700',
        };
      case 'payable':
        return {
          label: isPaid ? `${t.iWillGive} (${t.paid})` : t.iWillGive,
          textColor: 'text-amber-700',
          bgColor: 'bg-amber-50 border-amber-200',
          icon: <CircleDollarSign className="w-3.5 h-3.5 text-amber-600" />,
          amountPrefix: '↘',
          amountColor: 'text-amber-700',
        };
    }
  };

  return (
    <div id="home-screen" className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* App Header Bar with greeting & quick security badge */}
      <div className="flex items-center justify-between px-1 pt-1">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              {settings.language === 'bn' ? 'আমার মানি' : 'MY Money'}
            </span>
            <span className="text-[10px] text-slate-600 font-medium bg-slate-200/60 px-2 py-0.5 rounded-full">
              {t.offlineBadge}
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight mt-1">
            {settings.language === 'bn' ? 'স্বাগতম, আপনার হিসাব' : 'Welcome to your Ledger'}
          </h1>
        </div>

        <button
          id="home-profile-quick-btn"
          type="button"
          onClick={() => onNavigateToTab('profile')}
          className="w-10 h-10 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center font-bold text-sm shadow-xs transition"
          title="Profile & Settings"
        >
          {settings.language === 'bn' ? 'হিসাব' : 'MY'}
        </button>
      </div>

      {/* 1. TOP BALANCE CARD (Compact, clean modern gradient card) */}
      <div 
        id="top-balance-card" 
        className="bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 rounded-3xl p-4 text-white shadow-lg shadow-emerald-950/15 relative overflow-hidden"
      >
        {/* Subtle background decoration */}
        <div className="absolute -right-8 -top-8 w-28 h-28 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -left-8 -bottom-8 w-24 h-24 bg-teal-400/10 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center justify-between text-emerald-200/90 text-xs font-medium">
            <span className="flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-300" />
              {t.totalBalance}
            </span>
            <span className="text-[11px] bg-emerald-700/60 text-emerald-100 px-2 py-0.5 rounded-lg">
              {settings.language === 'bn' ? 'বর্তমান স্থিতি' : 'Available Balance'}
            </span>
          </div>

          <div className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-baseline gap-1">
            <span>
              {formatCurrency(
                summary.totalBalance,
                settings.currency,
                settings.useBengaliDigits,
                settings.language
              )}
            </span>
          </div>

          {/* Sub Row: আজকের আয় & আজকের খরচ */}
          <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <div className="text-[10px] text-emerald-200/75 truncate">{t.todayIncome}</div>
                <div className="font-bold text-white text-xs truncate">
                  {formatCurrency(
                    summary.todayIncome,
                    settings.currency,
                    settings.useBengaliDigits,
                    settings.language
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5">
              <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
                <TrendingDown className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <div className="text-[10px] text-rose-200/75 truncate">{t.todayExpense}</div>
                <div className="font-bold text-white text-xs truncate">
                  {formatCurrency(
                    summary.todayExpense,
                    settings.currency,
                    settings.useBengaliDigits,
                    settings.language
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. QUICK ACTION CARDS (4 Large Cards) */}
      <div id="quick-action-cards-section" className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {settings.language === 'bn' ? 'দ্রুত অ্যাকশন ও সারসংক্ষেপ' : 'Quick Actions & Overview'}
          </h2>
          <span className="text-[10px] text-slate-400">
            {settings.language === 'bn' ? 'ট্যাপ করে নতুন হিসাব যোগ করুন' : 'Tap card to add'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Card 1: আজকের আয় */}
          <button
            id="quick-card-today-income"
            type="button"
            onClick={() => onOpenAddModal('income')}
            className="group relative py-2.5 px-3 rounded-2xl bg-white border border-emerald-100 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all duration-200 text-left flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                + {settings.language === 'bn' ? 'যোগ' : 'Add'}
              </span>
            </div>
            <div className="mt-1.5">
              <div className="text-[15px] font-semibold text-slate-700 truncate leading-snug">{t.todayIncome}</div>
              <div className="text-base font-extrabold text-emerald-700 mt-0.5 truncate">
                {formatCurrency(
                  summary.todayIncome,
                  settings.currency,
                  settings.useBengaliDigits,
                  settings.language
                )}
              </div>
            </div>
          </button>

          {/* Card 2: আজকের খরচ */}
          <button
            id="quick-card-today-expense"
            type="button"
            onClick={() => onOpenAddModal('expense')}
            className="group relative py-2.5 px-3 rounded-2xl bg-white border border-rose-100 hover:border-rose-300 shadow-xs hover:shadow-md transition-all duration-200 text-left flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition">
                <TrendingDown className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                + {settings.language === 'bn' ? 'যোগ' : 'Add'}
              </span>
            </div>
            <div className="mt-1.5">
              <div className="text-[15px] font-semibold text-slate-700 truncate leading-snug">{t.todayExpense}</div>
              <div className="text-base font-extrabold text-rose-700 mt-0.5 truncate">
                {formatCurrency(
                  summary.todayExpense,
                  settings.currency,
                  settings.useBengaliDigits,
                  settings.language
                )}
              </div>
            </div>
          </button>

          {/* Card 3: আমি পাবো */}
          <button
            id="quick-card-receivable"
            type="button"
            onClick={() => onOpenAddModal('receivable')}
            className="group relative py-2.5 px-3 rounded-2xl bg-white border border-sky-100 hover:border-sky-300 shadow-xs hover:shadow-md transition-all duration-200 text-left flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition">
                <HandCoins className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                + {settings.language === 'bn' ? 'যোগ' : 'Add'}
              </span>
            </div>
            <div className="mt-1.5">
              <div className="text-[15px] font-semibold text-slate-700 truncate leading-snug">{t.iWillGet}</div>
              <div className="text-base font-extrabold text-sky-700 mt-0.5 truncate">
                {formatCurrency(
                  summary.totalReceivable,
                  settings.currency,
                  settings.useBengaliDigits,
                  settings.language
                )}
              </div>
            </div>
          </button>

          {/* Card 4: আমি দিবো */}
          <button
            id="quick-card-payable"
            type="button"
            onClick={() => onOpenAddModal('payable')}
            className="group relative py-2.5 px-3 rounded-2xl bg-white border border-amber-100 hover:border-amber-300 shadow-xs hover:shadow-md transition-all duration-200 text-left flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition">
                <CircleDollarSign className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                + {settings.language === 'bn' ? 'যোগ' : 'Add'}
              </span>
            </div>
            <div className="mt-1.5">
              <div className="text-[15px] font-semibold text-slate-700 truncate leading-snug">{t.iWillGive}</div>
              <div className="text-base font-extrabold text-amber-700 mt-0.5 truncate">
                {formatCurrency(
                  summary.totalPayable,
                  settings.currency,
                  settings.useBengaliDigits,
                  settings.language
                )}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Search & Filter Bar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2">
        <Search className="w-4 h-4 text-slate-400 ml-1 shrink-0" />
        <input
          id="home-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full text-xs text-slate-800 bg-transparent focus:outline-none placeholder:text-slate-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-[11px] text-slate-400 hover:text-slate-700 px-1"
          >
            ✕
          </button>
        )}
      </div>

      {/* 3. RECENT TRANSACTIONS SECTION */}
      <div id="recent-transactions-section" className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-bold text-slate-800">
              {searchQuery ? (settings.language === 'bn' ? 'অনুসন্ধানের ফলাফল' : 'Search Results') : t.recentTransactions}
            </h2>
          </div>
          {transactions.length > 5 && !searchQuery && (
            <button
              id="view-all-transactions-btn"
              type="button"
              onClick={() => onNavigateToTab('reports')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5"
            >
              <span>{t.viewAll}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Transaction Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-full font-medium transition whitespace-nowrap ${
              activeFilter === 'all'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.all} ({transactions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('income')}
            className={`px-3 py-1 rounded-full font-medium transition whitespace-nowrap ${
              activeFilter === 'income'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50'
            }`}
          >
            {t.income}
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('expense')}
            className={`px-3 py-1 rounded-full font-medium transition whitespace-nowrap ${
              activeFilter === 'expense'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-rose-50'
            }`}
          >
            {t.expense}
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('receivable')}
            className={`px-3 py-1 rounded-full font-medium transition whitespace-nowrap ${
              activeFilter === 'receivable'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-sky-50'
            }`}
          >
            {t.iWillGet}
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('payable')}
            className={`px-3 py-1 rounded-full font-medium transition whitespace-nowrap ${
              activeFilter === 'payable'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50'
            }`}
          >
            {t.iWillGive}
          </button>
        </div>

        {/* Transaction Cards List */}
        {displayTransactions.length === 0 ? (
          <div 
            id="empty-transactions-card"
            className="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-xs space-y-2"
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <div className="font-bold text-slate-700 text-sm">
              {t.noTransactions}
            </div>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              {t.noTransactionsSub}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenAddModal('expense')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
              >
                + {t.addTransaction}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {displayTransactions.map((tx) => {
              const badge = getTypeBadge(tx.type, tx.isPaid);
              const categoryInfo = CATEGORY_MAP[tx.category] || CATEGORY_MAP.other;

              return (
                <div
                  key={tx.id}
                  id={`transaction-item-${tx.id}`}
                  onClick={() => onSelectTransaction && onSelectTransaction(tx)}
                  className="bg-white p-3 rounded-2xl border border-slate-200/70 hover:border-slate-300 shadow-xs hover:shadow-sm transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  {/* Left: Icon & Description */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${badge.bgColor}`}>
                      {badge.icon}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {tx.title}
                        </h4>
                        {tx.isPaid && (
                          <span className="text-[9px] bg-emerald-100 text-emerald-700 font-semibold px-1.5 py-0.2 rounded-md">
                            {t.paid}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span>{formatDate(tx.date, settings.language)}</span>
                        {tx.personName && (
                          <>
                            <span>•</span>
                            <span className="text-slate-700 font-medium truncate max-w-[100px]">
                              {tx.personName}
                            </span>
                          </>
                        )}
                        {tx.category && (tx.type === 'expense' || tx.type === 'income') && (
                          <>
                            <span>•</span>
                            <span className="text-slate-500 truncate">
                              {settings.language === 'bn' ? categoryInfo.labelBn : categoryInfo.labelEn}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Type Tag */}
                  <div className="text-right shrink-0">
                    <div className={`text-sm font-extrabold tracking-tight ${badge.amountColor}`}>
                      {badge.amountPrefix}{' '}
                      {formatCurrency(
                        tx.amount,
                        settings.currency,
                        settings.useBengaliDigits,
                        settings.language
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium">
                      {badge.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
