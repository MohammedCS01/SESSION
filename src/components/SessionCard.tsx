import React, { KeyboardEvent, useMemo } from 'react';
import { TradingSession, SessionState } from '../types';
import { formatCountdown } from '../utils';

interface SessionCardProps {
  session: TradingSession;
  state: SessionState;
  isSelected: boolean;
  isDimmed: boolean;
  customColor: string;
  isDarkMode: boolean;
  onSelect: () => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  session,
  state,
  isSelected,
  isDimmed,
  customColor,
  isDarkMode,
  onSelect,
}) => {
  const { isOpen, localTimeStr, openBasraStr, closeBasraStr, secondsRemaining } = state;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  };

  // Format countdown string
  const countdownString = useMemo(() => formatCountdown(secondsRemaining), [secondsRemaining]);

  // Card Theme Classes
  const cardBg = isDarkMode ? 'bg-[#121216]' : 'bg-white';
  const cardBorder = isDarkMode ? 'border-white/10' : 'border-slate-200';
  const textPrimary = isDarkMode ? 'text-slate-100' : 'text-slate-800';
  const textSecondary = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const textMuted = isDarkMode ? 'text-[#3A5068]' : 'text-slate-400';
  const countdownBg = isDarkMode ? 'bg-[#1C1C22]' : 'bg-slate-50';

  // Selected style configuration
  const selectedStyle = isSelected
    ? {
        borderColor: `${customColor}88`,
        boxShadow: `0 0 25px ${customColor}${isDarkMode ? '22' : '15'}`,
      }
    : {};

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      style={selectedStyle}
      className={`relative overflow-hidden rounded-2xl border p-4 cursor-pointer transition-all duration-300 select-none ${cardBg} ${cardBorder} ${
        isDimmed ? 'opacity-35 hover:opacity-50' : 'opacity-100 shadow-sm'
      } hover:translate-y-[-2px]`}
    >
      {/* 1. Header Colored Strip (Fades on the sides, visible when open or selected) */}
      <div
        style={{
          background: `linear-gradient(90deg, transparent, ${customColor}, transparent)`,
        }}
        className={`absolute top-0 left-0 right-0 h-[3px] transition-all duration-300 ${
          isOpen && !isDimmed ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* 2. Flag, Name, and Status Header */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl" role="img" aria-label={session.nameEn}>
            {session.flag}
          </span>
          <div className="text-right">
            <h3 className={`text-[14px] font-bold ${textPrimary}`}>{session.name}</h3>
            <span className={`text-[10px] font-mono tracking-widest block -mt-0.5 ${textSecondary}`}>
              {session.code}
            </span>
          </div>
        </div>
        
        {/* Status indicator dot */}
        <div
          className={`w-2 h-2 rounded-full mt-2.5 transition-all duration-500 ${
            isOpen
              ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)] animate-pulse'
              : 'bg-rose-500'
          }`}
        />
      </div>

      {/* 3. Text Status */}
      <p
        className={`text-[10px] font-bold mb-2 transition-colors duration-300 ${
          isOpen ? 'text-emerald-500' : textMuted
        }`}
      >
        {isOpen ? '● مفتوحة الآن' : '○ مغلقة الآن'}
      </p>

      {/* 4. Large Live Local City Time */}
      <div
        style={{
          color: customColor,
          textShadow: isOpen && !isDimmed ? `0 0 12px ${customColor}35` : 'none',
        }}
        className="font-mono text-lg font-bold text-center mb-3 tracking-wide select-text selection:bg-slate-200"
      >
        {localTimeStr}
      </div>

      {/* 5. Basra Hours Table */}
      <div className={`text-[11px] border-t pt-2.5 mb-2.5 space-y-1 ${cardBorder} ${textSecondary}`}>
        <div className="flex justify-between items-center">
          <span>افتتاح (بصرة)</span>
          <span className={`font-mono text-[10px] font-semibold ${textPrimary}`}>{openBasraStr}</span>
        </div>
        <div className="flex justify-between items-center">
          <span>إغلاق (بصرة)</span>
          <span className={`font-mono text-[10px] font-semibold ${textPrimary}`}>{closeBasraStr}</span>
        </div>
      </div>

      {/* 6. Dynamic Countdown Box */}
      <div className={`rounded-xl px-2 py-1.5 text-center ${countdownBg} transition-colors duration-300`}>
        <div className={`text-[8.5px] mb-0.5 tracking-wide ${textSecondary}`}>
          {isOpen ? 'تنتهي الجلسة خلال' : 'تفتح الجلسة خلال'}
        </div>
        <div
          style={{
            color: customColor,
            textShadow: isOpen && !isDimmed ? `0 0 8px ${customColor}25` : 'none',
          }}
          className="font-mono text-[14px] font-bold"
        >
          {countdownString}
        </div>
      </div>
    </div>
  );
};
