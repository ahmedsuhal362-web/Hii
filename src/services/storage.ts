import { Transaction, AppSettings, CashSummary } from '../types';
import { getTodayDateString } from '../utils/formatters';

const TRANSACTIONS_KEY = 'my_money_transactions_v1';
const SETTINGS_KEY = 'my_money_settings_v1';

const defaultSettings: AppSettings = {
  language: 'bn',
  currency: '৳',
  useBengaliDigits: true,
  pinLockEnabled: false,
  pinCode: '',
  biometricEnabled: false,
};

const initialSampleTransactions: Transaction[] = [
  {
    id: 'tx_sample_1',
    type: 'income',
    title: 'মাসিক বেতন',
    amount: 45000,
    date: getTodayDateString(),
    category: 'salary',
    note: 'অফিসের জুলাই মাসের বেতন',
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
  },
  {
    id: 'tx_sample_2',
    type: 'expense',
    title: 'দৈনিক কাঁচাবাজার',
    amount: 1450,
    date: getTodayDateString(),
    category: 'bazaar',
    note: 'মাছ, সবজি ও চাল',
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
  },
  {
    id: 'tx_sample_3',
    type: 'expense',
    title: 'বিদ্যুৎ বিল পরিশোধ',
    amount: 2100,
    date: getTodayDateString(),
    category: 'bills',
    note: 'ডেসকো পোস্টপেইড মিটার',
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: 'tx_sample_4',
    type: 'receivable',
    title: 'রহিম ভাই কে ধার',
    personName: 'রহিম চৌধুরী',
    amount: 5000,
    date: getTodayDateString(),
    category: 'other',
    note: 'জরুরি প্রয়োজনে দিয়েছিলাম, আগামী সপ্তাহে দেবে',
    isPaid: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: 'tx_sample_5',
    type: 'payable',
    title: 'মুদি দোকানের বাকি',
    personName: 'মতিন স্টোর',
    amount: 1850,
    date: getTodayDateString(),
    category: 'food',
    note: 'গত সপ্তাহের তেলের বাকি',
    isPaid: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 36,
  },
  {
    id: 'tx_sample_6',
    type: 'expense',
    title: 'সিএনজি ও যাতায়াত',
    amount: 320,
    date: getTodayDateString(),
    category: 'transport',
    note: 'অফিসে আসা যাওয়া',
    createdAt: Date.now() - 1000 * 60 * 30,
  }
];

export class StorageService {
  static getTransactions(): Transaction[] {
    try {
      const data = localStorage.getItem(TRANSACTIONS_KEY);
      if (!data) {
        // Seed initial friendly data on first launch
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(initialSampleTransactions));
        return initialSampleTransactions;
      }
      return JSON.parse(data) as Transaction[];
    } catch (e) {
      console.error('Failed to load transactions:', e);
      return initialSampleTransactions;
    }
  }

  static saveTransactions(transactions: Transaction[]): void {
    try {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed to save transactions:', e);
    }
  }

  static addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Transaction {
    const transactions = this.getTransactions();
    const newTx: Transaction = {
      ...transaction,
      id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      createdAt: Date.now(),
    };
    transactions.unshift(newTx);
    this.saveTransactions(transactions);
    return newTx;
  }

  static updateTransaction(id: string, updates: Partial<Transaction>): Transaction | null {
    const transactions = this.getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    transactions[index] = { ...transactions[index], ...updates };
    this.saveTransactions(transactions);
    return transactions[index];
  }

  static deleteTransaction(id: string): boolean {
    const transactions = this.getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    if (filtered.length === transactions.length) return false;
    this.saveTransactions(filtered);
    return true;
  }

  static togglePaonaPaid(id: string): Transaction | null {
    const transactions = this.getTransactions();
    const tx = transactions.find(t => t.id === id);
    if (!tx) return null;
    
    const newStatus = !tx.isPaid;
    tx.isPaid = newStatus;
    tx.paidDate = newStatus ? getTodayDateString() : undefined;
    this.saveTransactions(transactions);
    return tx;
  }

  static getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
        return defaultSettings;
      }
      return { ...defaultSettings, ...JSON.parse(data) };
    } catch (e) {
      return defaultSettings;
    }
  }

  static saveSettings(settings: Partial<AppSettings>): AppSettings {
    try {
      const current = this.getSettings();
      const updated = { ...current, ...settings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      return defaultSettings;
    }
  }

  static clearAllData(): void {
    localStorage.removeItem(TRANSACTIONS_KEY);
    // Keep settings or reset
    this.saveTransactions([]);
  }

  static exportBackupJSON(): string {
    const transactions = this.getTransactions();
    const settings = this.getSettings();
    const payload = {
      app: 'MY_Money_App',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      transactions,
      settings,
    };
    return JSON.stringify(payload, null, 2);
  }

  static importBackupJSON(jsonStr: string): { success: boolean; count: number; error?: string } {
    try {
      const data = JSON.parse(jsonStr);
      if (!data || !Array.isArray(data.transactions)) {
        return { success: false, count: 0, error: 'Invalid backup file structure' };
      }
      this.saveTransactions(data.transactions);
      if (data.settings) {
        this.saveSettings(data.settings);
      }
      return { success: true, count: data.transactions.length };
    } catch (err: any) {
      return { success: false, count: 0, error: err.message || 'Failed to parse JSON' };
    }
  }

  static calculateSummary(transactions: Transaction[]): CashSummary {
    const today = getTodayDateString();
    const currentYearMonth = today.substring(0, 7); // e.g. 2026-08

    let totalIncome = 0;
    let totalExpense = 0;
    let todayIncome = 0;
    let todayExpense = 0;
    let monthIncome = 0;
    let monthExpense = 0;
    let totalReceivable = 0;
    let totalPayable = 0;

    for (const t of transactions) {
      const amt = Number(t.amount) || 0;
      const isToday = t.date === today;
      const isThisMonth = t.date?.startsWith(currentYearMonth);

      if (t.type === 'income') {
        totalIncome += amt;
        if (isToday) todayIncome += amt;
        if (isThisMonth) monthIncome += amt;
      } else if (t.type === 'expense') {
        totalExpense += amt;
        if (isToday) todayExpense += amt;
        if (isThisMonth) monthExpense += amt;
      } else if (t.type === 'receivable') {
        if (!t.isPaid) {
          totalReceivable += amt;
        }
      } else if (t.type === 'payable') {
        if (!t.isPaid) {
          totalPayable += amt;
        }
      }
    }

    const totalBalance = totalIncome - totalExpense;
    const netBalance = totalBalance + totalReceivable - totalPayable;

    return {
      totalBalance,
      todayIncome,
      todayExpense,
      monthIncome,
      monthExpense,
      totalReceivable,
      totalPayable,
      netBalance,
    };
  }
}
