import React, { useState } from 'react';
import { Lock, KeyRound, Delete, Sparkles } from 'lucide-react';
import { translations, toBengaliNumber } from '../utils/formatters';

interface PinLockModalProps {
  correctPin: string;
  onSuccess: () => void;
  language: 'bn' | 'en';
}

export const PinLockModal: React.FC<PinLockModalProps> = ({
  correctPin,
  onSuccess,
  language,
}) => {
  const t = translations[language];
  const [enteredPin, setEnteredPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (enteredPin.length >= 4) return;
    const next = enteredPin + digit;
    setEnteredPin(next);
    setError(false);

    if (next.length === 4) {
      if (next === correctPin) {
        setTimeout(() => {
          onSuccess();
        }, 150);
      } else {
        setTimeout(() => {
          setError(true);
          setEnteredPin('');
        }, 200);
      }
    }
  };

  const handleDelete = () => {
    setEnteredPin(prev => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div 
      id="pin-lock-overlay"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 text-white p-6"
    >
      <div className="w-full max-w-xs flex flex-col items-center text-center space-y-6">
        {/* App Logo & Icon */}
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shadow-lg shadow-emerald-900/40">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            MY Money (আমার মানি)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {t.enterPin}
          </p>
        </div>

        {/* 4 PIN Dots */}
        <div className={`flex items-center gap-4 py-2 ${error ? 'animate-shake' : ''}`}>
          {[0, 1, 2, 3].map((i) => {
            const isFilled = i < enteredPin.length;
            return (
              <div
                key={i}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                  isFilled
                    ? 'bg-emerald-500 border-emerald-400 scale-110 shadow-sm shadow-emerald-400'
                    : 'border-slate-600 bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-medium">
            {t.wrongPin}
          </p>
        )}

        {/* Number Keypad */}
        <div className="grid grid-cols-3 gap-4 w-full pt-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-xl font-bold text-white flex flex-col items-center justify-center transition border border-white/5"
            >
              <span>{num}</span>
              {language === 'bn' && (
                <span className="text-[10px] text-slate-400 -mt-1">{toBengaliNumber(num)}</span>
              )}
            </button>
          ))}

          <div />

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-xl font-bold text-white flex flex-col items-center justify-center transition border border-white/5"
          >
            <span>0</span>
            {language === 'bn' && (
              <span className="text-[10px] text-slate-400 -mt-1">০</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center transition border border-white/5"
            aria-label="Delete"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
