export type TransactionType = 'income' | 'expense' | 'receivable' | 'payable';

export type ExpenseCategory = 
  | 'food'        // খাবার
  | 'bazaar'      // বাজার
  | 'transport'   // যাতায়াত
  | 'bills'       // বিল
  | 'shopping'    // কেনাকাটা
  | 'health'      // চিকিৎসা
  | 'education'   // শিক্ষা
  | 'entertainment' // বিনোদন
  | 'salary'      // বেতন
  | 'business'    // ব্যবসা
  | 'gift'        // উপহার
  | 'other';      // অন্যান্য

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: ExpenseCategory | string;
  note?: string;
  personName?: string; // For receivable / payable
  isPaid?: boolean;    // For receivable / payable (পাওনা/দেনা পরিশোধিত কি না)
  paidDate?: string;
  createdAt: number;
}

export interface AppSettings {
  language: 'bn' | 'en';
  currency: string;
  useBengaliDigits: boolean;
  pinLockEnabled: boolean;
  pinCode: string;
  biometricEnabled: boolean;
  lastBackupDate?: string;
}

export interface CashSummary {
  totalBalance: number;
  todayIncome: number;
  todayExpense: number;
  monthIncome: number;
  monthExpense: number;
  totalReceivable: number;      // মোট আমি পাবো (unpaid)
  totalPayable: number;         // মোট আমি দিবো (unpaid)
  netBalance: number;           // Total Balance + Receivable - Payable
}
