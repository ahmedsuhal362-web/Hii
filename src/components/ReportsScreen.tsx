import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  HandCoins, 
  CircleDollarSign, 
  Scale, 
  Calendar, 
  PieChart, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { Transaction, CashSummary, AppSettings } from '../types';
import { 
  formatCurrency, 
  translations, 
  CATEGORY_MAP, 
  toBengaliNumber 
} from '../utils/formatters';

interface ReportsScreenProps {
  transactions: Transaction[];
  summary: CashSummary;
  settings: AppSettings;
  onOpenAddModal: () => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  transactions,
  summary,
  settings,
}) => {
  const t = translations[settings.language];

  // Month navigation
  const [selectedMonthOffset, setSelectedMonthOffset] = useState<number>(0);

  const selectedDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + selectedMonthOffset);
    return d;
  }, [selectedMonthOffset]);

  const selectedYearMonthStr = useMemo(() => {
    const y = selectedDate.getFullYear();
    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }, [selectedDate]);

  const monthNameDisplay = useMemo(() => {
    const bnMonths = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const enMonths = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const monthIdx = selectedDate.getMonth();
    const year = selectedDate.getFullYear();

    if (settings.language === 'bn') {
      return `${bnMonths[monthIdx]} ${toBengaliNumber(year)}`;
    }
    return `${enMonths[monthIdx]} ${year}`;
  }, [selectedDate, settings.language]);

  // Transactions in selected month
  const monthTransactions = useMemo(() => {
    return transactions.filter(t => t.date?.startsWith(selectedYearMonthStr));
  }, [transactions, selectedYearMonthStr]);

  // Calculate monthly stats
  const monthStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const categoryTotals: Record<string, number> = {};

    for (const tx of monthTransactions) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        income += amt;
      } else if (tx.type === 'expense') {
        expense += amt;
        const cat = tx.category || 'other';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
      }
    }

    const net = income - expense;
    const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;

    return {
      income,
      expense,
      net,
      savingsRate,
      categoryTotals,
    };
  }, [monthTransactions]);

  // Last 6 months bar chart data
  const monthlyChartData = useMemo(() => {
    const monthsData = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const ymStr = `${y}-${m}`;

      let inc = 0;
      let exp = 0;
      for (const tx of transactions) {
        if (tx.date?.startsWith(ymStr)) {
          if (tx.type === 'income') inc += Number(tx.amount) || 0;
          if (tx.type === 'expense') exp += Number(tx.amount) || 0;
        }
      }

      const bnShortMonths = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
      const enShortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const label = settings.language === 'bn' ? bnShortMonths[d.getMonth()] : enShortMonths[d.getMonth()];

      monthsData.push({
        key: ymStr,
        label,
        income: inc,
        expense: exp,
      });
    }
    return monthsData;
  }, [transactions, settings.language]);

  const maxChartValue = useMemo(() => {
    let max = 1000;
    for (const item of monthlyChartData) {
      if (item.income > max) max = item.income;
      if (item.expense > max) max = item.expense;
    }
    return max * 1.15;
  }, [monthlyChartData]);

  // Sort categories by expense descending
  const sortedCategories = useMemo(() => {
    return (Object.entries(monthStats.categoryTotals) as [string, number][]).sort((a, b) => b[1] - a[1]);
  }, [monthStats.categoryTotals]);

  return (
    <div id="reports-screen" className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-1 pt-1">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-emerald-600" />
            <span>{t.reports}</span>
          </h1>
          <p className="text-xs text-slate-500">
            {settings.language === 'bn' ? 'আয়, খরচ ও পাওনা-দেনার হিসাব বিশ্লেষণ' : 'Comprehensive financial summaries'}
          </p>
        </div>

        {/* Month Switcher Controls */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
          <button
            id="prev-month-btn"
            type="button"
            onClick={() => setSelectedMonthOffset(prev => prev - 1)}
            className="p-1 rounded-lg text-slate-600 hover:bg-slate-100 transition"
            aria-label="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-slate-800 px-2 min-w-[105px] text-center">
            {monthNameDisplay}
          </span>
          <button
            id="next-month-btn"
            type="button"
            onClick={() => setSelectedMonthOffset(prev => prev + 1)}
            disabled={selectedMonthOffset >= 0}
            className="p-1 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
            aria-label="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 7 Required Core Summary Stat Cards */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
          {settings.language === 'bn' ? 'প্রধান সূচকসমূহ' : 'Key Metrics'}
        </h2>

        {/* Net Balance Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-950 text-white shadow-md flex items-center justify-between">
          <div>
            <div className="text-[11px] text-emerald-300 font-medium flex items-center gap-1">
              <Scale className="w-3.5 h-3.5" />
              {t.netBalance} (ব্যালেন্স + পাওনা - দেনা)
            </div>
            <div className="text-2xl font-extrabold tracking-tight mt-0.5">
              {formatCurrency(
                summary.netBalance,
                settings.currency,
                settings.useBengaliDigits,
                settings.language
              )}
            </div>
          </div>
          <div className="text-right">
            <span className={`text-xs px-2.5 py-1 rounded-full font-bold inline-block ${
              summary.netBalance >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
            }`}>
              {summary.netBalance >= 0 ? t.statusCashPositive : t.statusCashNegative}
            </span>
          </div>
        </div>

        {/* 6 Key Grid Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* 1. আজকের আয় */}
          <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
              <div className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ArrowDownLeft className="w-3 h-3" />
              </div>
              <span className="truncate">{t.todayIncome}</span>
            </div>
            <div className="text-sm font-extrabold text-emerald-700 mt-1 truncate">
              {formatCurrency(summary.todayIncome, settings.currency, settings.useBengaliDigits, settings.language)}
            </div>
          </div>

          {/* 2. আজকের খরচ */}
          <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
              <div className="w-5 h-5 rounded-md bg-rose-50 text-rose-600 flex items-center justify-center">
                <ArrowUpRight className="w-3 h-3" />
              </div>
              <span className="truncate">{t.todayExpense}</span>
            </div>
            <div className="text-sm font-extrabold text-rose-700 mt-1 truncate">
              {formatCurrency(summary.todayExpense, settings.currency, settings.useBengaliDigits, settings.language)}
            </div>
          </div>

          {/* 3. এই মাসের মোট আয় */}
          <div className="p-3 bg-white rounded-2xl border border-emerald-100 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
              <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <TrendingUp className="w-3 h-3" />
              </div>
              <span className="truncate">{t.monthIncome}</span>
            </div>
            <div className="text-sm font-extrabold text-emerald-700 mt-1 truncate">
              {formatCurrency(monthStats.income, settings.currency, settings.useBengaliDigits, settings.language)}
            </div>
          </div>

          {/* 4. এই মাসের মোট খরচ */}
          <div className="p-3 bg-white rounded-2xl border border-rose-100 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
              <div className="w-5 h-5 rounded-md bg-rose-100 text-rose-700 flex items-center justify-center">
                <TrendingDown className="w-3 h-3" />
              </div>
              <span className="truncate">{t.monthExpense}</span>
            </div>
            <div className="text-sm font-extrabold text-rose-700 mt-1 truncate">
              {formatCurrency(monthStats.expense, settings.currency, settings.useBengaliDigits, settings.language)}
            </div>
          </div>

          {/* 5. মোট পাওনা */}
          <div className="p-3 bg-white rounded-2xl border border-sky-100 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
              <div className="w-5 h-5 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center">
                <HandCoins className="w-3 h-3" />
              </div>
              <span className="truncate">{t.totalReceivable}</span>
            </div>
            <div className="text-sm font-extrabold text-sky-700 mt-1 truncate">
              {formatCurrency(summary.totalReceivable, settings.currency, settings.useBengaliDigits, settings.language)}
            </div>
          </div>

          {/* 6. মোট দেনা */}
          <div className="p-3 bg-white rounded-2xl border border-amber-100 shadow-xs">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
              <div className="w-5 h-5 rounded-md bg-amber-100 text-amber-700 flex items-center justify-center">
                <CircleDollarSign className="w-3 h-3" />
              </div>
              <span className="truncate">{t.totalPayable}</span>
            </div>
            <div className="text-sm font-extrabold text-amber-700 mt-1 truncate">
              {formatCurrency(summary.totalPayable, settings.currency, settings.useBengaliDigits, settings.language)}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Interactive Comparison Chart */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>{t.monthlyOverview}</span>
          </h3>
          <div className="flex items-center gap-3 text-[10px]">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-600">{t.income}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="text-slate-600">{t.expense}</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Chart for last 5 months */}
        <div className="pt-4 pb-2">
          <div className="h-36 flex items-end justify-between gap-3 px-2 border-b border-slate-100">
            {monthlyChartData.map((item) => {
              const incomeHeight = Math.max(4, Math.round((item.income / maxChartValue) * 120));
              const expenseHeight = Math.max(4, Math.round((item.expense / maxChartValue) * 120));
              const isCurrent = item.key === selectedYearMonthStr;

              return (
                <div key={item.key} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full flex items-end justify-center gap-1 h-30">
                    {/* Income Bar */}
                    <div 
                      style={{ height: `${incomeHeight}px` }}
                      className={`w-3 sm:w-4 rounded-t-md transition-all ${
                        isCurrent ? 'bg-emerald-600' : 'bg-emerald-400/80 group-hover:bg-emerald-500'
                      }`}
                      title={`${t.income}: ${formatCurrency(item.income, settings.currency, settings.useBengaliDigits, settings.language)}`}
                    />
                    {/* Expense Bar */}
                    <div 
                      style={{ height: `${expenseHeight}px` }}
                      className={`w-3 sm:w-4 rounded-t-md transition-all ${
                        isCurrent ? 'bg-rose-600' : 'bg-rose-400/80 group-hover:bg-rose-500'
                      }`}
                      title={`${t.expense}: ${formatCurrency(item.expense, settings.currency, settings.useBengaliDigits, settings.language)}`}
                    />
                  </div>
                  <span className={`text-[11px] font-medium ${isCurrent ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category-wise Expense Breakdown */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800">
          {t.expenseBreakdown} ({monthNameDisplay})
        </h3>

        {sortedCategories.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">
            {settings.language === 'bn' ? 'এই মাসে কোনো খরচের রেকর্ড নেই' : 'No expense recorded for this month'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {sortedCategories.map(([catKey, total]) => {
              const catInfo = CATEGORY_MAP[catKey] || CATEGORY_MAP.other;
              const percent = monthStats.expense > 0 ? Math.round((total / monthStats.expense) * 100) : 0;

              return (
                <div key={catKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                      <span className="text-sm">
                        {catKey === 'food' && '🍲'}
                        {catKey === 'bazaar' && '🛒'}
                        {catKey === 'transport' && '🚗'}
                        {catKey === 'bills' && '📄'}
                        {catKey === 'shopping' && '🛍️'}
                        {catKey === 'health' && '💊'}
                        {catKey === 'education' && '📚'}
                        {catKey === 'other' && '🏷️'}
                      </span>
                      {settings.language === 'bn' ? catInfo.labelBn : catInfo.labelEn}
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(total, settings.currency, settings.useBengaliDigits, settings.language)}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({settings.language === 'bn' ? toBengaliNumber(percent) : percent}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-rose-500 rounded-full transition-all duration-500" 
                      style={{ width: `${percent}%` }}
                    />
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
