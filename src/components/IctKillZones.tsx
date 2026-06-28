import React, { useMemo } from 'react';
import { IctKillZone } from '../types';
import { DEFAULT_KILL_ZONES } from '../utils';
import { Flame, Clock, Award, TrendingUp } from 'lucide-react';

interface IctKillZonesProps {
  date: Date;
  isDarkMode: boolean;
}

export const IctKillZones: React.FC<IctKillZonesProps> = ({ date, isDarkMode }) => {
  // Current UTC Hour
  const utcDecimalHour = useMemo(() => {
    return date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  }, [date]);

  // Check if each Kill Zone is active
  const killZonesState = useMemo(() => {
    return DEFAULT_KILL_ZONES.map((kz) => {
      // Handle overnight ranges if any (none in default list but safe practice)
      let isActive = false;
      if (kz.utcOpen <= kz.utcClose) {
        isActive = utcDecimalHour >= kz.utcOpen && utcDecimalHour < kz.utcClose;
      } else {
        isActive = utcDecimalHour >= kz.utcOpen || utcDecimalHour < kz.utcClose;
      }

      // Convert UTC times to Basra (UTC+3)
      const basraOpenHour = (kz.utcOpen + 3) % 24;
      const basraCloseHour = (kz.utcClose + 3) % 24;

      const formatHourMin = (h: number) => {
        const hh = Math.floor(h);
        return `${String(hh).padStart(2, '0')}:00`;
      };

      return {
        ...kz,
        isActive,
        basraOpenStr: formatHourMin(basraOpenHour),
        basraCloseStr: formatHourMin(basraCloseHour),
      };
    });
  }, [utcDecimalHour]);

  const blockBg = isDarkMode ? 'bg-[#121216]/60 border-white/10' : 'bg-slate-50/75 border-slate-200';
  const headerText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
  const subtitleText = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDarkMode ? 'bg-[#1C1C22]/60 hover:bg-[#1C1C22]/90' : 'bg-white hover:shadow-xs';
  const cardBorder = isDarkMode ? 'border-white/10' : 'border-slate-200/60';

  return (
    <div className={`border rounded-[32px] p-5 md:p-6 transition-all duration-300 ${blockBg}`}>
      {/* Block Header */}
      <div className="flex items-center gap-2 mb-4">
        <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
        <div>
          <h2 className={`text-[15px] font-bold ${headerText}`}>فترات الحصار الخانق (ICT Kill Zones)</h2>
          <p className={`text-[10px] ${subtitleText}`}>الأوقات والمستويات الذهبية لصناع السوق وتمركزات عقود الذهب</p>
        </div>
      </div>

      {/* Grid of Kill Zones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {killZonesState.map((kz) => (
          <div
            key={kz.id}
            className={`border rounded-xl p-3.5 flex flex-col justify-between transition-all duration-300 ${cardBg} ${cardBorder} ${
              kz.isActive
                ? 'ring-1 ring-amber-500/40 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.05)]'
                : 'opacity-75'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold leading-tight dark:text-slate-200 text-slate-800">{kz.nameAr}</span>
              <span
                style={{ backgroundColor: kz.isActive ? '#D97706' : '#64748B' }}
                className={`text-[8.5px] font-semibold text-white px-2 py-0.5 rounded-full`}
              >
                {kz.isActive ? 'نشطة الآن' : 'غير نشطة'}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10.5px] text-slate-400 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>
                  {kz.basraOpenStr} — {kz.basraCloseStr} بتوقيت البصرة
                </span>
              </div>
              <span className="text-[9px] text-slate-400 block font-mono">
                UTC: {String(kz.utcOpen).padStart(2, '0')}:00 - {String(kz.utcClose).padStart(2, '0')}:00
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Recommended Gold Trading Hours */}
      <div className={`border-t pt-4 ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
        <div className="flex items-center gap-1.5 mb-2.5">
          <Award className="w-4 h-4 text-amber-500" />
          <h3 className={`text-xs font-bold ${headerText}`}>أفضل أوقات تداول الذهب XAUUSD (بتوقيت البصرة)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          <div className="flex items-start gap-2">
            <span className="text-amber-500 font-bold mt-0.5">◆</span>
            <div>
              <div className="text-[11px] font-bold dark:text-slate-200 text-slate-700">10:00 — 13:00 بصرة</div>
              <div className="text-[9.5px] text-slate-400">افتتاح بورصة لندن مع ارتفاع حاد في السيولة وعقود التحوط.</div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span className="text-amber-500 font-bold mt-0.5">◆</span>
            <div>
              <div className="text-[11px] font-bold dark:text-slate-200 text-slate-700">15:00 — 18:00 بصرة</div>
              <div className="text-[9.5px] text-slate-400">تقاطع فترات لندن ونيويورك؛ حركة سعرية ضخمة وفرص تداول استثنائية.</div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <span className="text-amber-500 font-bold mt-0.5">◆</span>
            <div>
              <div className="text-[11px] font-bold dark:text-slate-200 text-slate-700 font-mono">09:00 — 10:00 بصرة</div>
              <div className="text-[9.5px] text-slate-400">فترة ICT London Kill Zone؛ اللحظة المثالية لاصطياد الارتدادات والتمركز.</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
