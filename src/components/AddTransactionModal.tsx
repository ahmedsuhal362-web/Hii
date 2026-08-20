import React, { useState, useEffect } from 'react';
import { 
  X, 
  TrendingUp, 
  TrendingDown, 
  HandCoins, 
  CircleDollarSign, 
  Calendar, 
  Tag, 
  User, 
  FileText, 
  Check, 
  Loader2 
} from 'lucide-react';
import { TransactionType, ExpenseCategory } from '../types';
import { 
  CATEGORY_MAP, 
  translations, 
  getTodayDateString 
} from '../utils/formatters';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TransactionType;
  onSave: (data: {
    type: TransactionType;
    title: string;
    amount: number;
    date: string;
    category: ExpenseCategory | string;
    note?: string;
    personName?: string;
  }) => Promise<void>;
  language: 'bn' | 'en';
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  initialType = 'expense',
  onSave,
  language,
}) => {
  const t = translations[language];

  const [type, setType] = useState<TransactionType>(initialType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [category, setCategory] = useState<string>('food');
  const [personName, setPersonName] = useState('');
  const [note, setNote] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      setTitle('');
      setAmount('');
      setDate(getTodayDateString());
      setCategory(initialType === 'income' ? 'salary' : 'food');
      setPersonName('');
      setNote('');
      setErrorMessage('');
      setShowSuccessToast(false);
      setIsSubmitting(false);
    }
  }, [isOpen, initialType]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMessage(language === 'bn' ? 'সঠিক টাকার পরিমাণ দিন' : 'Please enter a valid amount');
      return;
    }

    if (!title.trim() && (type === 'income' || type === 'expense')) {
      setErrorMessage(language === 'bn' ? 'বিবরণ বা নাম লিখুন' : 'Please enter a title');
      return;
    }

    if (!personName.trim() && (type === 'receivable' || type === 'payable')) {
      setErrorMessage(language === 'bn' ? 'ব্যক্তির নাম লিখুন' : 'Please enter the person\'s name');
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate smooth native saving state as requested
      await new Promise(resolve => setTimeout(resolve, 380));

      await onSave({
        type,
        title: title.trim() || (type === 'receivable' ? `${personName} এর পাওনা` : `${personName} এর দেনা`),
        amount: numericAmount,
        date,
        category: (type === 'expense' || type === 'income') ? category : 'other',
        note: note.trim(),
        personName: (type === 'receivable' || type === 'payable') ? personName.trim() : undefined,
      });

      setIsSubmitting(false);
      setShowSuccessToast(true);

      // Close modal smoothly after brief success confirmation
      setTimeout(() => {
        setShowSuccessToast(false);
        onClose();
      }, 700);
    } catch (err) {
      setIsSubmitting(false);
      setErrorMessage(language === 'bn' ? 'সংরক্ষণ ব্যর্থ হয়েছে' : 'Failed to save');
    }
  };

  const getTabLabel = (tabType: TransactionType) => {
    switch (tabType) {
      case 'income': return t.todayIncome;
      case 'expense': return t.todayExpense;
      case 'receivable': return t.iWillGet;
      case 'payable': return t.iWillGive;
    }
  };

  return (
    <div 
      id="add-transaction-modal-overlay"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in"
    >
      <div 
        id="add-transaction-modal-container"
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300 border border-slate-100"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span>{t.addTransaction}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'bn' ? 'আয়, খরচ, পাওনা বা দেনার হিসাব রাখুন' : 'Record your financial transactions'}
            </p>
          </div>
          <button
            id="close-add-modal-btn"
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Transaction Type Segment Tabs */}
        <div className="px-4 pt-3 pb-1 bg-slate-50 border-b border-slate-100">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/70 rounded-2xl">
            {/* Income */}
            <button
              id="type-tab-income"
              type="button"
              onClick={() => {
                setType('income');
                setCategory('salary');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                type === 'income'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>{getTabLabel('income')}</span>
            </button>

            {/* Expense */}
            <button
              id="type-tab-expense"
              type="button"
              onClick={() => {
                setType('expense');
                setCategory('food');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              <span>{getTabLabel('expense')}</span>
            </button>

            {/* Receivable (আমি পাবো) */}
            <button
              id="type-tab-receivable"
              type="button"
              onClick={() => setType('receivable')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                type === 'receivable'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HandCoins className="w-4 h-4" />
              <span>{getTabLabel('receivable')}</span>
            </button>

            {/* Payable (আমি দিবো) */}
            <button
              id="type-tab-payable"
              type="button"
              onClick={() => setType('payable')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                type === 'payable'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CircleDollarSign className="w-4 h-4" />
              <span>{getTabLabel('payable')}</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Amount Input */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition">
            <label htmlFor="tx-amount-input" className="block text-xs font-semibold text-slate-500 mb-1">
              {t.amount} *
            </label>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-slate-700">৳</span>
              <input
                id="tx-amount-input"
                type="number"
                step="any"
                inputMode="decimal"
                required
                autoFocus
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-2xl font-bold text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-300"
              />
            </div>
          </div>

          {/* Person Name (for Receivable/Payable) */}
          {(type === 'receivable' || type === 'payable') && (
            <div>
              <label htmlFor="tx-person-input" className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {t.personName} *
              </label>
              <input
                id="tx-person-input"
                type="text"
                required
                placeholder={language === 'bn' ? 'উদা: কালাম ভাই, রনি স্টোর' : 'e.g. Rahim, Store Name'}
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          )}

          {/* Title / Description */}
          <div>
            <label htmlFor="tx-title-input" className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              {t.title} {(type === 'income' || type === 'expense') && '*'}
            </label>
            <input
              id="tx-title-input"
              type="text"
              required={type === 'income' || type === 'expense'}
              placeholder={
                type === 'income'
                  ? (language === 'bn' ? 'উদা: বেতন, ফ্রিল্যান্সিং, বোনাস' : 'e.g. Salary, Freelance')
                  : type === 'expense'
                  ? (language === 'bn' ? 'উদা: বাজার খরচ, চা-নাস্তা, কারেন্ট বিল' : 'e.g. Grocery, Lunch, Electric bill')
                  : (language === 'bn' ? 'ধার/লেনদেনের কারণ' : 'Reason for lending/borrowing')
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Category Selector (for Expense and Income) */}
          {(type === 'expense' || type === 'income') && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.category}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {Object.entries(CATEGORY_MAP)
                  .filter(([key]) => {
                    if (type === 'income') {
                      return ['salary', 'business', 'gift', 'other'].includes(key);
                    }
                    return ['food', 'bazaar', 'transport', 'bills', 'shopping', 'health', 'education', 'other'].includes(key);
                  })
                  .map(([key, info]) => {
                    const isSelected = category === key;
                    return (
                      <button
                        key={key}
                        id={`category-btn-${key}`}
                        type="button"
                        onClick={() => setCategory(key)}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20 font-semibold'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        <span className="text-sm mb-0.5">
                          {key === 'food' && '🍲'}
                          {key === 'bazaar' && '🛒'}
                          {key === 'transport' && '🚗'}
                          {key === 'bills' && '📄'}
                          {key === 'shopping' && '🛍️'}
                          {key === 'health' && '💊'}
                          {key === 'education' && '📚'}
                          {key === 'salary' && '💼'}
                          {key === 'business' && '📈'}
                          {key === 'gift' && '🎁'}
                          {key === 'other' && '🏷️'}
                        </span>
                        <span className="truncate w-full text-center">
                          {language === 'bn' ? info.labelBn : info.labelEn}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Date Picker */}
          <div>
            <label htmlFor="tx-date-input" className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {t.date}
            </label>
            <input
              id="tx-date-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
            />
          </div>

          {/* Note / Description */}
          <div>
            <label htmlFor="tx-note-input" className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              {t.note}
            </label>
            <textarea
              id="tx-note-input"
              rows={2}
              placeholder={language === 'bn' ? 'অতিরিক্ত কোনো বিবরণ থাকলে লিখুন...' : 'Add any additional notes here...'}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
            />
          </div>

          {errorMessage && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
              {errorMessage}
            </div>
          )}

          {/* Success Toast Banner */}
          {showSuccessToast && (
            <div 
              id="save-success-toast"
              className="p-3.5 bg-emerald-600 text-white rounded-xl flex items-center justify-center gap-2 font-semibold text-sm shadow-md animate-bounce"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>{t.savedSuccess}</span>
            </div>
          )}

          {/* Save Button */}
          <div className="pt-2">
            <button
              id="save-transaction-submit-btn"
              type="submit"
              disabled={isSubmitting || showSuccessToast}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-white text-base shadow-lg transition-all flex items-center justify-center gap-2 ${
                type === 'income'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25'
                  : type === 'expense'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/25'
                  : type === 'receivable'
                  ? 'bg-sky-600 hover:bg-sky-700 shadow-sky-500/25'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/25'
              } disabled:opacity-75`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t.saving}</span>
                </>
              ) : showSuccessToast ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>{t.savedSuccess}</span>
                </>
              ) : (
                <span>{t.saveTransaction}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
