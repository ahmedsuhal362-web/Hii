export const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumber(num: number | string): string {
  const str = num.toString();
  return str.replace(/\d/g, (d) => bengaliDigits[parseInt(d, 10)]);
}

export function formatCurrency(
  amount: number,
  currency: string = '৳',
  useBengaliDigits: boolean = true,
  language: 'bn' | 'en' = 'bn'
): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  // Format with commas: e.g. 12,500
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(absAmount);

  const displayNum = (useBengaliDigits && language === 'bn') 
    ? toBengaliNumber(formattedNumber)
    : formattedNumber;

  const sign = isNegative ? '-' : '';
  return `${sign}${currency} ${displayNum}`;
}

export function formatDate(dateString: string, language: 'bn' | 'en' = 'bn'): string {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  if (isNaN(date.getTime())) return dateString;

  const day = date.getDate();
  const year = date.getFullYear();

  const bnMonths = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];
  
  const enMonths = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  if (language === 'bn') {
    const month = bnMonths[date.getMonth()];
    return `${toBengaliNumber(day)} ${month}, ${toBengaliNumber(year)}`;
  } else {
    const month = enMonths[date.getMonth()];
    return `${day} ${month}, ${year}`;
  }
}

export function getTodayDateString(): string {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const CATEGORY_MAP: Record<
  string, 
  { labelBn: string; labelEn: string; icon: string; color: string; bg: string }
> = {
  food: { labelBn: 'খাবার', labelEn: 'Food & Dining', icon: 'Utensils', color: 'text-amber-600', bg: 'bg-amber-100' },
  bazaar: { labelBn: 'বাজার', labelEn: 'Grocery / Bazaar', icon: 'ShoppingBag', color: 'text-emerald-600', bg: 'bg-emerald-100' },
  transport: { labelBn: 'যাতায়াত', labelEn: 'Transport', icon: 'Car', color: 'text-blue-600', bg: 'bg-blue-100' },
  bills: { labelBn: 'বিল', labelEn: 'Utility Bills', icon: 'Receipt', color: 'text-purple-600', bg: 'bg-purple-100' },
  shopping: { labelBn: 'কেনাকাটা', labelEn: 'Shopping', icon: 'Shirt', color: 'text-pink-600', bg: 'bg-pink-100' },
  health: { labelBn: 'চিকিৎসা', labelEn: 'Healthcare', icon: 'HeartPulse', color: 'text-rose-600', bg: 'bg-rose-100' },
  education: { labelBn: 'শিক্ষা', labelEn: 'Education', icon: 'GraduationCap', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  entertainment: { labelBn: 'বিনোদন', labelEn: 'Entertainment', icon: 'Film', color: 'text-violet-600', bg: 'bg-violet-100' },
  salary: { labelBn: 'বেতন', labelEn: 'Salary', icon: 'Briefcase', color: 'text-teal-600', bg: 'bg-teal-100' },
  business: { labelBn: 'ব্যবসা', labelEn: 'Business Profit', icon: 'TrendingUp', color: 'text-green-600', bg: 'bg-green-100' },
  gift: { labelBn: 'উপহার', labelEn: 'Gift', icon: 'Gift', color: 'text-orange-600', bg: 'bg-orange-100' },
  other: { labelBn: 'অন্যান্য', labelEn: 'Others', icon: 'MoreHorizontal', color: 'text-slate-600', bg: 'bg-slate-100' },
};

export const translations = {
  bn: {
    appName: 'MY Money',
    appSub: 'সহজ হিসাব খাতা',
    totalBalance: 'মোট ব্যালেন্স',
    todayIncome: 'আজকের আয়',
    todayExpense: 'আজকের খরচ',
    monthIncome: 'এই মাসের মোট আয়',
    monthExpense: 'এই মাসের মোট খরচ',
    iWillGet: 'আমি পাবো',
    iWillGive: 'আমি দিবো',
    totalReceivable: 'মোট পাওনা',
    totalPayable: 'মোট দেনা',
    netBalance: 'নেট ব্যালেন্স',
    recentTransactions: 'সাম্প্রতিক লেনদেন',
    viewAll: 'সব দেখুন',
    noTransactions: 'কোনো লেনদেন পাওয়া যায়নি',
    noTransactionsSub: 'নতুন হিসাব যোগ করতে নিচে (+) বাটনে চাপুন',
    income: 'আয়',
    expense: 'খরচ',
    receivable: 'পাওনা (পাবো)',
    payable: 'দেনা (দিবো)',
    addTransaction: 'নতুন হিসাব যোগ করুন',
    saveTransaction: 'সেভ করুন',
    saving: 'সেভ হচ্ছে...',
    savedSuccess: '✓ সফলভাবে সেভ হয়েছে',
    date: 'তারিখ',
    title: 'বিবরণ / নাম',
    amount: 'পরিমাণ (টাকা)',
    category: 'ক্যাটাগরি',
    personName: 'ব্যক্তির নাম',
    note: 'মন্তব্য / নোট (ঐচ্ছিক)',
    selectCategory: 'ক্যাটাগরি নির্বাচন করুন',
    home: 'হোম',
    reports: 'রিপোর্ট',
    add: 'নতুন হিসাব',
    paona: 'পাওনা',
    profile: 'প্রোফাইল',
    paid: 'পরিশোধিত',
    unpaid: 'বাকি / বকেয়া',
    markAsPaid: 'পরিশোধ চিহ্নিত করুন',
    settled: 'পরিশোধ হয়েছে',
    searchPlaceholder: 'নাম, বিবরণ বা টাকা দিয়ে খুঁজুন...',
    all: 'সব',
    settings: 'সেটিংস ও নিরাপত্তা',
    language: 'ভাষা',
    bangla: 'বাংলা',
    english: 'English',
    pinLock: 'পিন লক (PIN Lock)',
    pinLockSub: 'অ্যাপ খোলার জন্য ৪-সংখ্যার পাসওয়ার্ড দিন',
    biometricLock: 'বায়োমেট্রিক / ফিঙ্গারপ্রিন্ট',
    biometricLockSub: 'দ্রুত আনলক করতে ফিঙ্গারপ্রিন্ট ব্যবহার করুন',
    backupRestore: 'গুগল ব্যাকআপ ও রিস্টোর',
    backupRestoreSub: 'আপনার সব হিসাব নিরাপদে সেভ রাখুন বা ফিরিয়ে আনুন',
    exportBackup: 'ডাটা ব্যাকআপ ডাউনলোড',
    importBackup: 'ব্যাকআপ ফাইল রিস্টোর',
    appInfo: 'অ্যাপ তথ্য',
    version: 'ভার্সন ১.০.০ (অফলাইন ফাস্ট)',
    clearData: 'সব তথ্য মুছে ফেলুন',
    clearDataConfirm: 'আপনি কি নিশ্চিত যে সমস্ত লেনদেনের হিসাব মুছে ফেলতে চান?',
    delete: 'মুছুন',
    edit: 'সম্পাদনা',
    filterBy: 'ফিল্টার করুন',
    monthlyOverview: 'মাসিক আয়-ব্যয় তুলনামূলক চিত্র',
    expenseBreakdown: 'ক্যাটাগরি অনুযায়ী খরচ',
    statusCashPositive: 'উদ্বৃত্ত তহবিল',
    statusCashNegative: 'ঘাটতি চলছে',
    enterPin: '৪-সংখ্যার গোপন পিন দিন',
    setNewPin: 'নতুন পিন সেট করুন',
    confirmPin: 'পিন নিশ্চিত করুন',
    wrongPin: 'ভুল পিন কোড! আবার চেষ্টা করুন',
    pinEnabledToast: 'পিন লক সফলভাবে চালু হয়েছে',
    pinDisabledToast: 'পিন লক বন্ধ করা হয়েছে',
    offlineBadge: '১০০% অফলাইন নিরাপদ',
    quickFilters: 'সহজ ফিল্টার',
  },
  en: {
    appName: 'MY Money',
    appSub: 'Personal Ledger & Expense',
    totalBalance: 'Total Balance',
    todayIncome: "Today's Income",
    todayExpense: "Today's Expense",
    monthIncome: "This Month's Income",
    monthExpense: "This Month's Expense",
    iWillGet: 'I Will Get (Receivable)',
    iWillGive: 'I Will Give (Payable)',
    totalReceivable: 'Total Receivable',
    totalPayable: 'Total Payable',
    netBalance: 'Net Balance',
    recentTransactions: 'Recent Transactions',
    viewAll: 'View All',
    noTransactions: 'No transactions recorded yet',
    noTransactionsSub: 'Tap the (+) button below to add your first entry',
    income: 'Income',
    expense: 'Expense',
    receivable: 'Receivable (Lent)',
    payable: 'Payable (Borrowed)',
    addTransaction: 'Add New Record',
    saveTransaction: 'Save Record',
    saving: 'Saving...',
    savedSuccess: '✓ Saved Successfully',
    date: 'Date',
    title: 'Title / Description',
    amount: 'Amount (BDT)',
    category: 'Category',
    personName: 'Person Name',
    note: 'Note / Details (Optional)',
    selectCategory: 'Select Category',
    home: 'Home',
    reports: 'Reports',
    add: 'New Entry',
    paona: 'Receivables',
    profile: 'Profile',
    paid: 'Settled',
    unpaid: 'Pending',
    markAsPaid: 'Mark as Settled',
    settled: 'Settled',
    searchPlaceholder: 'Search by title, note, or amount...',
    all: 'All',
    settings: 'Settings & Security',
    language: 'Language',
    bangla: 'বাংলা',
    english: 'English',
    pinLock: 'PIN Lock',
    pinLockSub: 'Protect app with 4-digit security code',
    biometricLock: 'Biometric / Fingerprint',
    biometricLockSub: 'Unlock quickly using biometric credentials',
    backupRestore: 'Google Backup & Restore',
    backupRestoreSub: 'Save your records safely offline or cloud export',
    exportBackup: 'Download JSON Backup',
    importBackup: 'Restore Backup File',
    appInfo: 'App Information',
    version: 'Version 1.0.0 (Offline-First)',
    clearData: 'Reset All Data',
    clearDataConfirm: 'Are you sure you want to erase all transactions and reset data?',
    delete: 'Delete',
    edit: 'Edit',
    filterBy: 'Filter by',
    monthlyOverview: 'Monthly Income vs Expense',
    expenseBreakdown: 'Expense Breakdown by Category',
    statusCashPositive: 'Positive Surplus',
    statusCashNegative: 'Deficit',
    enterPin: 'Enter 4-Digit Security PIN',
    setNewPin: 'Set New PIN',
    confirmPin: 'Confirm PIN',
    wrongPin: 'Incorrect PIN! Please try again',
    pinEnabledToast: 'PIN Lock enabled successfully',
    pinDisabledToast: 'PIN Lock disabled',
    offlineBadge: '100% Secure Offline',
    quickFilters: 'Quick Filters',
  }
};
