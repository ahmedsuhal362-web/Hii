import React, { useState, useRef } from 'react';
import { 
  User, 
  Globe, 
  Lock, 
  Fingerprint, 
  Cloud, 
  Download, 
  Upload, 
  Trash2, 
  ShieldCheck, 
  Info, 
  Check, 
  Sparkles,
  Smartphone,
  KeyRound,
  FileCheck
} from 'lucide-react';
import { AppSettings, Transaction } from '../types';
import { translations, toBengaliNumber } from '../utils/formatters';
import { StorageService } from '../services/storage';

interface ProfileScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  transactionsCount: number;
  onResetData: () => void;
  onRestoreData: (importedCount: number) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  settings,
  onUpdateSettings,
  transactionsCount,
  onResetData,
  onRestoreData,
}) => {
  const t = translations[settings.language];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [showApkModal, setShowApkModal] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleLanguageChange = (lang: 'bn' | 'en') => {
    onUpdateSettings({ language: lang });
    showToast(lang === 'bn' ? 'ভাষা বাংলা করা হয়েছে' : 'Language set to English');
  };

  const handleBengaliDigitsToggle = () => {
    onUpdateSettings({ useBengaliDigits: !settings.useBengaliDigits });
  };

  const handlePinToggle = () => {
    if (settings.pinLockEnabled) {
      // Disable PIN
      onUpdateSettings({ pinLockEnabled: false, pinCode: '' });
      showToast(t.pinDisabledToast);
    } else {
      // Open PIN Setup Dialog
      setNewPin('');
      setConfirmPin('');
      setPinError('');
      setPinModalOpen(true);
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setPinError(settings.language === 'bn' ? 'ঠিক ৪ টি সংখ্যা লিখুন' : 'PIN must be 4 digits');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError(settings.language === 'bn' ? 'উভয় পিন কোড একই হতে হবে' : 'PINs do not match');
      return;
    }

    onUpdateSettings({ pinLockEnabled: true, pinCode: newPin });
    setPinModalOpen(false);
    showToast(t.pinEnabledToast);
  };

  const handleBiometricToggle = () => {
    const nextState = !settings.biometricEnabled;
    onUpdateSettings({ biometricEnabled: nextState });
    showToast(
      nextState 
        ? (settings.language === 'bn' ? 'বায়োমেট্রিক নিরাপত্তা সক্রিয়' : 'Biometrics enabled') 
        : (settings.language === 'bn' ? 'বায়োমেট্রিক নিরাপত্তা বন্ধ' : 'Biometrics disabled')
    );
  };

  // Export JSON Backup
  const handleExportBackup = () => {
    const jsonStr = StorageService.exportBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const today = new Date().toISOString().split('T')[0];
    a.href = url;
    a.download = `MY_Money_Backup_${today}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    onUpdateSettings({ lastBackupDate: today });
    showToast(settings.language === 'bn' ? 'ব্যাকআপ ফাইল সফলভাবে ডাউনলোড হয়েছে' : 'Backup downloaded successfully');
  };

  // Import JSON Backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const result = StorageService.importBackupJSON(content);
        if (result.success) {
          onRestoreData(result.count);
          showToast(
            settings.language === 'bn' 
              ? `✓ ${result.count} টি হিসাব সফলভাবে পুনরুদ্ধার হয়েছে` 
              : `✓ Restored ${result.count} records successfully`
          );
        } else {
          showToast(settings.language === 'bn' ? 'ভুল ব্যাকআপ ফাইল!' : 'Invalid backup file');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="profile-screen" className="space-y-4 pb-24 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Profile Card */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-5 text-white shadow-md flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shrink-0">
          <User className="w-7 h-7" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <span>{settings.language === 'bn' ? 'আমার মানি ব্যবহারকারী' : 'MY Money User'}</span>
          </h2>
          <p className="text-xs text-emerald-200/90 flex items-center gap-1.5 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>{settings.language === 'bn' ? 'অফলাইন সুরক্ষিত হিসাব খাতা' : 'Offline Secure Ledger'}</span>
          </p>
          <div className="text-[11px] text-emerald-300/80 mt-1">
            {settings.language === 'bn' ? 'মোট সংরক্ষিত লেনদেন:' : 'Total recorded transactions:'}{' '}
            <span className="font-bold text-white">
              {settings.language === 'bn' ? toBengaliNumber(transactionsCount) : transactionsCount}
            </span>
          </div>
        </div>
      </div>

      {/* 1. LANGUAGE & DISPLAY SECTION */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-600" />
          <span>{t.language} & {settings.language === 'bn' ? 'প্রদর্শন' : 'Display'}</span>
        </h3>

        {/* Bengali vs English Language Switch */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
          <span className="text-xs font-semibold text-slate-700">
            {settings.language === 'bn' ? 'অ্যাপের ভাষা' : 'App Language'}
          </span>
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
            <button
              id="lang-btn-bn"
              type="button"
              onClick={() => handleLanguageChange('bn')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                settings.language === 'bn'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
            <button
              id="lang-btn-en"
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                settings.language === 'en'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Bengali Digits (১, ২, ৩) Toggle */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
          <div>
            <div className="text-xs font-semibold text-slate-700">
              {settings.language === 'bn' ? 'বাংলা সংখ্যা (১, ২, ৩)' : 'Bengali Digits (১, ২, ৩)'}
            </div>
            <div className="text-[10px] text-slate-500">
              {settings.language === 'bn' ? 'টাকার অংক বাংলায় দেখানো হবে' : 'Show amounts in Bengali numerals'}
            </div>
          </div>
          <button
            id="toggle-bengali-digits-btn"
            type="button"
            onClick={handleBengaliDigitsToggle}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${
              settings.useBengaliDigits ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md" />
          </button>
        </div>
      </div>

      {/* 2. SECURITY (PIN & BIOMETRIC) SECTION */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{settings.language === 'bn' ? 'নিরাপত্তা ও গোপনীয়তা' : 'Security & Privacy'}</span>
        </h3>

        {/* PIN Lock */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-800">{t.pinLock}</div>
              <div className="text-[10px] text-slate-500">{t.pinLockSub}</div>
            </div>
          </div>
          <button
            id="toggle-pin-lock-btn"
            type="button"
            onClick={handlePinToggle}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${
              settings.pinLockEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md" />
          </button>
        </div>

        {/* Biometric / Fingerprint Option */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Fingerprint className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-800">{t.biometricLock}</div>
              <div className="text-[10px] text-slate-500">{t.biometricLockSub}</div>
            </div>
          </div>
          <button
            id="toggle-biometric-btn"
            type="button"
            onClick={handleBiometricToggle}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${
              settings.biometricEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md" />
          </button>
        </div>
      </div>

      {/* 3. GOOGLE BACKUP & RESTORE SECTION */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <Cloud className="w-4 h-4 text-emerald-600" />
          <span>{t.backupRestore}</span>
        </h3>
        <p className="text-xs text-slate-500">
          {t.backupRestoreSub}
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          {/* Download JSON Backup */}
          <button
            id="export-backup-btn"
            type="button"
            onClick={handleExportBackup}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 transition text-center"
          >
            <Download className="w-5 h-5 text-emerald-600 mb-1" />
            <span className="text-xs font-bold">{t.exportBackup}</span>
            <span className="text-[9px] text-slate-400 mt-0.5">JSON ফাইল সংরক্ষণ</span>
          </button>

          {/* Restore JSON Backup */}
          <button
            id="import-backup-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 hover:border-sky-500 bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-sky-800 transition text-center"
          >
            <Upload className="w-5 h-5 text-sky-600 mb-1" />
            <span className="text-xs font-bold">{t.importBackup}</span>
            <span className="text-[9px] text-slate-400 mt-0.5">ফাইল থেকে লোড করুন</span>
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />
        </div>

        {settings.lastBackupDate && (
          <div className="text-[11px] text-emerald-700 bg-emerald-50 p-2 rounded-xl flex items-center gap-1.5 border border-emerald-100">
            <FileCheck className="w-3.5 h-3.5" />
            <span>
              {settings.language === 'bn' ? 'সর্বশেষ ব্যাকআপের তারিখ:' : 'Last backup on:'} {settings.lastBackupDate}
            </span>
          </div>
        )}
      </div>

      {/* 4. APP INFO & DATA RESET */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-600" />
          <span>{t.appInfo}</span>
        </h3>

        <div className="space-y-1.5 text-xs text-slate-600">
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span>{settings.language === 'bn' ? 'অ্যাপের নাম' : 'App Name'}</span>
            <span className="font-bold text-slate-800">MY Money (আমার মানি)</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span>{settings.language === 'bn' ? 'ভার্সন' : 'Version'}</span>
            <span className="font-bold text-slate-800">{t.version}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span>{settings.language === 'bn' ? 'ডাটা স্টোরেজ' : 'Storage Engine'}</span>
            <span className="font-semibold text-emerald-700">Offline Local Database (No Internet Needed)</span>
          </div>
        </div>

        {/* APK & Mobile Installation Guide Button */}
        <button
          id="apk-guide-btn"
          type="button"
          onClick={() => setShowApkModal(true)}
          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-slate-900 to-emerald-950 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs hover:shadow-md transition"
        >
          <Smartphone className="w-4 h-4 text-emerald-400" />
          <span>{settings.language === 'bn' ? 'মোবাইলে APK ও ইন্সটল করার নিয়ম' : 'APK & Mobile Installation Guide'}</span>
        </button>

        <div className="pt-2">
          <button
            id="reset-all-data-btn"
            type="button"
            onClick={() => {
              if (window.confirm(t.clearDataConfirm)) {
                onResetData();
                showToast(settings.language === 'bn' ? 'সব ডাটা রিসেট করা হয়েছে' : 'All data cleared');
              }
            }}
            className="w-full py-2.5 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.clearData}</span>
          </button>
        </div>
      </div>

      {/* APK & Android Installation Modal */}
      {showApkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 border border-slate-100 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {settings.language === 'bn' ? 'মোবাইলে APK ও ইন্সটল নির্দেশিকা' : 'APK & Android Installation'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {settings.language === 'bn' ? 'আপনার ফোনে অ্যাপটি চালানোর ২টি সহজ পদ্ধতি' : '2 easy ways to use this app on your phone'}
              </p>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              {/* Method 1 */}
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200/80 space-y-1.5">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5 text-xs">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">১</span>
                  <span>{settings.language === 'bn' ? 'সরাসরি ফোনে ইনস্টল (তাত্ক্ষণিক WebAPK)' : 'Direct Install (Instant WebAPK)'}</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  {settings.language === 'bn' 
                    ? 'আপনার মোবাইল Chrome ব্রাউজারে অ্যাপটির লিঙ্ক ওপেন করুন। এরপর ডানদিকের ৩টি ডটে (Menu) ট্যাপ করে "Add to Home screen" বা "Install app" চাপুন। এতে কোনো APK ডাউনলোড ছাড়াই আসল অ্যাপের মতো কাজ করবে এবং ১০০% অফলাইনে হিসাব রাখবে।'
                    : 'Open the app URL in Google Chrome on your Android device. Tap the 3 dots menu and select "Install app" or "Add to Home screen". It runs fullscreen and works offline like a native app.'}
                </p>
              </div>

              {/* Method 2 */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center text-[10px]">২</span>
                  <span>{settings.language === 'bn' ? 'আসল .APK ফাইল তৈরি ও ডাউনলোড' : 'Generate Standalone .APK File'}</span>
                </div>
                <div className="text-slate-600 text-[11px] space-y-1 leading-relaxed">
                  <p>
                    {settings.language === 'bn'
                      ? '১. AI Studio এর উপরের ডানদিকের মেনু থেকে "Export to ZIP" বা "Export to GitHub" এ ক্লিক করে কোড ডাউনলোড করুন।'
                      : '1. Click "Export to ZIP" or "Export to GitHub" from the top-right settings menu in AI Studio.'}
                  </p>
                  <p>
                    {settings.language === 'bn'
                      ? '২. pwabuilder.com ওয়েবসাইটে অ্যাপের লিঙ্ক দিন অথবা Capacitor/Android Studio দিয়ে এক ক্লিকে "Build APK" তৈরি করে নিন।'
                      : '2. Use pwabuilder.com or Capacitor / Android Studio to compile the codebase into an Android .apk package.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowApkModal(false)}
              className="w-full py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition"
            >
              {settings.language === 'bn' ? 'ঠিক আছে, বুঝেছি' : 'Got it'}
            </button>
          </div>
        </div>
      )}

      {/* PIN Setup Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-2xl space-y-4 border border-slate-100 animate-in zoom-in-95">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">{t.setNewPin}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{t.enterPin}</p>
            </div>

            <form onSubmit={handleSavePin} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.enterPin} (৪ ডিজিট)
                </label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  required
                  autoFocus
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-widest text-xl font-bold py-2 px-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="••••"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.confirmPin}
                </label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  required
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-widest text-xl font-bold py-2 px-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="••••"
                />
              </div>

              {pinError && (
                <div className="text-xs text-rose-600 text-center font-medium">
                  {pinError}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  সেভ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
