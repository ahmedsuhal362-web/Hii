import React from 'react';
import { 
  X, 
  Calendar, 
  Tag, 
  User, 
  FileText, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  ArrowDownLeft, 
  ArrowUpRight, 
  HandCoins, 
  CircleDollarSign 
} from 'lucide-react';
import { Transaction, AppSettings } from '../types';
import { formatCurrency, formatDate, translations, CATEGORY_MAP } from '../utils/formatters';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onTogglePaid?: (id: string) => void;
  settings: AppSettings;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onDelete,
  onTogglePaid,
  settings,
}) => {
  if (!transaction) return null;
  const t = translations[settings.language];
  const catInfo = CATEGORY_MAP[transaction.category] || CATEGORY_MAP.other;

  const getTypeColor = () => {
    switch (transaction.type) {
      case 'income': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'expense': return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'receivable': return 'text-sky-700 bg-sky-50 border-sky-200';
      case 'payable': return 'text-amber-700 bg-amber-50 border-amber-200';
    }
  };

  const getTypeLabel = () => {
    switch (transaction.type) {
      case 'income': return t.income;
      case 'expense': return t.expense;
      case 'receivable': return t.iWillGet;
      case 'payable': return t.iWillGive;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-slate-100 space-y-4 animate-in slide-in-from-bottom duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getTypeColor()}`}>
            {getTypeLabel()}
          </span>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Amount & Title */}
        <div className="text-center py-2">
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {formatCurrency(
              transaction.amount,
              settings.currency,
              settings.useBengaliDigits,
              settings.language
            )}
          </div>
          <h3 className="text-sm font-bold text-slate-700 mt-1">
            {transaction.title}
          </h3>
        </div>

        {/* Info Rows */}
        <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2.5 text-xs text-slate-700 border border-slate-100">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              {t.date}
            </span>
            <span className="font-semibold">{formatDate(transaction.date, settings.language)}</span>
          </div>

          {transaction.personName && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-500">
                <User className="w-3.5 h-3.5" />
                {t.personName}
              </span>
              <span className="font-semibold text-slate-900">{transaction.personName}</span>
            </div>
          )}

          {(transaction.type === 'expense' || transaction.type === 'income') && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Tag className="w-3.5 h-3.5" />
                {t.category}
              </span>
              <span className="font-semibold">
                {settings.language === 'bn' ? catInfo.labelBn : catInfo.labelEn}
              </span>
            </div>
          )}

          {(transaction.type === 'receivable' || transaction.type === 'payable') && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                {settings.language === 'bn' ? 'অবস্থা' : 'Status'}
              </span>
              <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                transaction.isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {transaction.isPaid ? t.paid : t.unpaid}
              </span>
            </div>
          )}

          {transaction.note && (
            <div className="pt-2 border-t border-slate-200/60">
              <span className="flex items-center gap-1.5 text-slate-500 mb-1">
                <FileText className="w-3.5 h-3.5" />
                {t.note}
              </span>
              <p className="text-slate-800 italic bg-white p-2 rounded-xl border border-slate-200/60">
                {transaction.note}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          {(transaction.type === 'receivable' || transaction.type === 'payable') && onTogglePaid && (
            <button
              type="button"
              onClick={() => {
                onTogglePaid(transaction.id);
                onClose();
              }}
              className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{transaction.isPaid ? (settings.language === 'bn' ? 'বকেয়া করুন' : 'Mark Pending') : t.markAsPaid}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (window.confirm(settings.language === 'bn' ? 'এই লেনদেনটি মুছে ফেলতে চান?' : 'Delete this transaction?')) {
                onDelete(transaction.id);
                onClose();
              }
            }}
            className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border border-rose-200"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.delete}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
