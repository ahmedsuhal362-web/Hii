import React, { useState } from 'react';
import { 
  HandCoins, 
  CircleDollarSign, 
  CheckCircle2, 
  Clock, 
  User, 
  Calendar, 
  FileText, 
  Plus, 
  Search, 
  Check, 
  Trash2, 
  RotateCcw,
  Sparkles,
  PhoneCall
} from 'lucide-react';
import { Transaction, AppSettings, CashSummary } from '../types';
import { 
  formatCurrency, 
  formatDate, 
  translations 
} from '../utils/formatters';

interface PaonaScreenProps {
  transactions: Transaction[];
  summary: CashSummary;
  settings: AppSettings;
  onOpenAddModal: (defaultType?: 'receivable' | 'payable') => void;
  onTogglePaid: (id: string) => void;
  onDelete: (id: string) => void;
}

export const PaonaScreen: React.FC<PaonaScreenProps> = ({
  transactions,
  summary,
  settings,
  onOpenAddModal,
  onTogglePaid,
  onDelete,
}) => {
  const t = translations[settings.language];
  const [activeTab, setActiveTab] = useState<'all' | 'receivable' | 'payable' | 'unpaid' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTxForDetail, setSelectedTxForDetail] = useState<Transaction | null>(null);

  // Filter only receivable and payable
  const paonaTransactions = transactions.filter(
    (tx) => tx.type === 'receivable' || tx.type === 'payable'
  );

  const filteredList = paonaTransactions.filter((tx) => {
    // Tab filter
    if (activeTab === 'receivable' && tx.type !== 'receivable') return false;
    if (activeTab === 'payable' && tx.type !== 'payable') return false;
    if (activeTab === 'unpaid' && tx.isPaid) return false;
    if (activeTab === 'paid' && !tx.isPaid) return false;

    // Search
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchPerson = tx.personName?.toLowerCase().includes(q);
    const matchTitle = tx.title?.toLowerCase().includes(q);
    const matchNote = tx.note?.toLowerCase().includes(q);
    const matchAmount = tx.amount.toString().includes(q);
    return matchPerson || matchTitle || matchNote || matchAmount;
  });

  return (
    <div id="paona-screen" className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-1 pt-1">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <HandCoins className="w-5 h-5 text-sky-600" />
            <span>{settings.language === 'bn' ? 'পাওনা ও দেনা খাতা' : 'Receivables & Payables'}</span>
          </h1>
          <p className="text-xs text-slate-500">
            {settings.language === 'bn' ? 'কে কত টাকা পাবে বা দিবে তার পরিষ্কার হিসাব' : 'Track who owes you and who you owe'}
          </p>
        </div>

        <button
          id="add-paona-header-btn"
          type="button"
          onClick={() => onOpenAddModal('receivable')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>{settings.language === 'bn' ? 'নতুন হিসাব' : 'New Entry'}</span>
        </button>
      </div>

      {/* Summary Dual Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Total Receivable */}
        <div 
          onClick={() => setActiveTab('receivable')}
          className="bg-white p-3.5 rounded-2xl border border-sky-100 shadow-xs cursor-pointer hover:border-sky-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 truncate">{t.iWillGet}</span>
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <HandCoins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg font-extrabold text-sky-700 mt-2 truncate">
            {formatCurrency(
              summary.totalReceivable,
              settings.currency,
              settings.useBengaliDigits,
              settings.language
            )}
          </div>
          <div className="text-[10px] text-sky-600 mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
            <span>{settings.language === 'bn' ? 'মোট বকেয়া পাওনা' : 'Pending Receivables'}</span>
          </div>
        </div>

        {/* Total Payable */}
        <div 
          onClick={() => setActiveTab('payable')}
          className="bg-white p-3.5 rounded-2xl border border-amber-100 shadow-xs cursor-pointer hover:border-amber-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 truncate">{t.iWillGive}</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <CircleDollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg font-extrabold text-amber-700 mt-2 truncate">
            {formatCurrency(
              summary.totalPayable,
              settings.currency,
              settings.useBengaliDigits,
              settings.language
            )}
          </div>
          <div className="text-[10px] text-amber-600 mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>{settings.language === 'bn' ? 'মোট বকেয়া দেনা' : 'Pending Payables'}</span>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2">
        <Search className="w-4 h-4 text-slate-400 ml-1 shrink-0" />
        <input
          id="paona-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={settings.language === 'bn' ? 'ব্যক্তির নাম বা বিবরণ দিয়ে খুঁজুন...' : 'Search by name or note...'}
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

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-xl font-medium transition whitespace-nowrap ${
            activeTab === 'all'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          {t.all} ({paonaTransactions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('unpaid')}
          className={`px-3 py-1.5 rounded-xl font-medium transition whitespace-nowrap ${
            activeTab === 'unpaid'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-rose-50'
          }`}
        >
          {t.unpaid} ({paonaTransactions.filter(t => !t.isPaid).length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('receivable')}
          className={`px-3 py-1.5 rounded-xl font-medium transition whitespace-nowrap ${
            activeTab === 'receivable'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-sky-50'
          }`}
        >
          {t.iWillGet}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payable')}
          className={`px-3 py-1.5 rounded-xl font-medium transition whitespace-nowrap ${
            activeTab === 'payable'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50'
          }`}
        >
          {t.iWillGive}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('paid')}
          className={`px-3 py-1.5 rounded-xl font-medium transition whitespace-nowrap ${
            activeTab === 'paid'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50'
          }`}
        >
          {t.paid} ({paonaTransactions.filter(t => t.isPaid).length})
        </button>
      </div>

      {/* Paona List */}
      {filteredList.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/80 shadow-xs space-y-2">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <HandCoins className="w-6 h-6" />
          </div>
          <div className="font-bold text-slate-700 text-sm">
            {settings.language === 'bn' ? 'কোনো পাওনা বা দেনার হিসাব নেই' : 'No receivables or payables found'}
          </div>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            {settings.language === 'bn' 
              ? 'কাউকে ধার দিলে বা কারো থেকে ধার নিলে এখানে লিখে রাখুন'
              : 'Keep track of money lent or borrowed easily'}
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAddModal('receivable')}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              + {t.iWillGet}
            </button>
            <button
              type="button"
              onClick={() => onOpenAddModal('payable')}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              + {t.iWillGive}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredList.map((tx) => {
            const isReceivable = tx.type === 'receivable';

            return (
              <div
                key={tx.id}
                id={`paona-card-${tx.id}`}
                className={`bg-white rounded-2xl p-3.5 border transition-all shadow-xs ${
                  tx.isPaid 
                    ? 'border-emerald-200/80 bg-emerald-50/20 opacity-85' 
                    : isReceivable 
                    ? 'border-sky-100 hover:border-sky-300' 
                    : 'border-amber-100 hover:border-amber-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        isReceivable 
                          ? 'bg-sky-100 text-sky-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {isReceivable ? <HandCoins className="w-3 h-3" /> : <CircleDollarSign className="w-3 h-3" />}
                        {isReceivable ? t.iWillGet : t.iWillGive}
                      </span>

                      {tx.isPaid ? (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {t.paid}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Clock className="w-3 h-3 text-rose-600" />
                          {t.unpaid}
                        </span>
                      )}
                    </div>

                    {/* Person Name & Title */}
                    <div className="mt-2">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{tx.personName || tx.title}</span>
                      </h3>
                      {tx.title && tx.personName && tx.title !== tx.personName && (
                        <p className="text-xs text-slate-600 mt-0.5 truncate">{tx.title}</p>
                      )}
                    </div>

                    {/* Note / Details */}
                    {tx.note && (
                      <p className="text-xs text-slate-500 mt-1 italic line-clamp-2 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        {tx.note}
                      </p>
                    )}

                    {/* Date */}
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(tx.date, settings.language)}</span>
                      {tx.isPaid && tx.paidDate && (
                        <span className="text-emerald-600 font-medium ml-1">
                          ({settings.language === 'bn' ? 'পরিশোধ:' : 'Paid on:'} {formatDate(tx.paidDate, settings.language)})
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Amount */}
                  <div className="text-right shrink-0">
                    <div className={`text-base font-extrabold ${
                      isReceivable ? 'text-sky-700' : 'text-amber-700'
                    }`}>
                      {formatCurrency(
                        tx.amount,
                        settings.currency,
                        settings.useBengaliDigits,
                        settings.language
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  {/* Mark as Paid / Unpaid Button */}
                  <button
                    id={`toggle-paid-btn-${tx.id}`}
                    type="button"
                    onClick={() => onTogglePaid(tx.id)}
                    className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      tx.isPaid
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    {tx.isPaid ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{settings.language === 'bn' ? 'বকেয়া হিসেবে চিহ্নিত করুন' : 'Mark as Pending'}</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>{t.markAsPaid}</span>
                      </>
                    )}
                  </button>

                  {/* Delete Button */}
                  <button
                    id={`delete-paona-btn-${tx.id}`}
                    type="button"
                    onClick={() => {
                      if (window.confirm(settings.language === 'bn' ? 'এই হিসাবটি মুছে ফেলতে চান?' : 'Delete this record?')) {
                        onDelete(tx.id);
                      }
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title={t.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
