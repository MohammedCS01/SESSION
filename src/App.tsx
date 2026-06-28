import { useState, useEffect, useMemo } from 'react';
import { SlidersHorizontal, Sparkles, TrendingUp, Info } from 'lucide-react';
import { ThemeMode, SessionState } from './types';
import {
  DEFAULT_SESSIONS,
  getTimezoneOffset,
  getLocalDecimalHour,
  formatDecimalHourTo12h,
  formatLocalTime,
} from './utils';
import { ClockSvg } from './components/ClockSvg';
import { SessionCard } from './components/SessionCard';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import { IctKillZones } from './components/IctKillZones';

export default function App() {
  const [date, setDate] = useState(() => new Date());
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // 1. Theme Configuration & LocalStorage Persistence
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    return (localStorage.getItem('gclock_theme_mode') as ThemeMode) || 'auto';
  });

  const [sessionColors, setSessionColors] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem('gclock_session_colors');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (_) {}
    }
    return {
      syd: '#00D4A0',
      tky: '#9B7FE8',
      lon: '#4DAAFF',
      nyc: '#FF7B45',
    };
  });

  const [goldAccent, setGoldAccent] = useState<string>(() => {
    return localStorage.getItem('gclock_gold_accent') || '#FFB800';
  });

  // Sync to localstorage
  useEffect(() => {
    localStorage.setItem('gclock_theme_mode', themeMode);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem('gclock_session_colors', JSON.stringify(sessionColors));
  }, [sessionColors]);

  useEffect(() => {
    localStorage.setItem('gclock_gold_accent', goldAccent);
  }, [goldAccent]);

  // 2. Realtime ticking loop
  useEffect(() => {
    const interval = setInterval(() => {
      setDate(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 3. Dynamic Dark/Light state based on mode or hour
  const isDarkMode = useMemo(() => {
    if (themeMode === 'light') return false;
    if (themeMode === 'dark') return true;
    
    // Auto Mode: Night mode between 18:00 (6 PM) and 06:00 (6 AM) Basra time
    const basraHour = getLocalDecimalHour('Asia/Baghdad', date);
    return basraHour >= 18 || basraHour < 6;
  }, [themeMode, date]);

  // 4. Calculate exact Arabic Gregorian date
  const arabicDateStr = useMemo(() => {
    return new Intl.DateTimeFormat('ar-IQ', {
      timeZone: 'Asia/Baghdad',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }, [date]);

  // 5. Calculate Digital Clock display relative to Baghdad/Basra
  const digitalTimeStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Baghdad',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(date);
    } catch (_) {
      return date.toTimeString().split(' ')[0];
    }
  }, [date]);

  // 6. Map Trading Sessions to current active times, offsets, and countdowns
  const sessionStates = useMemo(() => {
    const bOff = getTimezoneOffset('Asia/Baghdad', date);
    return DEFAULT_SESSIONS.map((s): SessionState & { id: string } => {
      const sHour = getLocalDecimalHour(s.tz, date);
      const isOpen = sHour >= s.open && sHour < s.close;

      const sOff = getTimezoneOffset(s.tz, date);
      const ob = ((s.open - sOff + bOff) % 24 + 24) % 24;
      const cb = ((s.close - sOff + bOff) % 24 + 24) % 24;

      // Countdown in seconds
      let secondsRemaining = 0;
      if (isOpen) {
        // Countdown until session closes
        secondsRemaining = (s.close - sHour) * 3600;
      } else {
        // Countdown until session opens
        let diff = s.open - sHour;
        if (diff < 0) diff += 24;
        secondsRemaining = diff * 3600;
      }

      return {
        id: s.id,
        isOpen,
        localTimeStr: formatLocalTime(s.tz, date),
        openBasraHour: ob,
        closeBasraHour: cb,
        openBasraStr: formatDecimalHourTo12h(ob),
        closeBasraStr: formatDecimalHourTo12h(cb),
        secondsRemaining,
      };
    });
  }, [date]);

  // Theme-specific styles
  const appBg = isDarkMode
    ? 'bg-[#0A0A0C] text-slate-100 selection:bg-amber-500/25'
    : 'bg-[#F8FAFC] text-slate-800 selection:bg-amber-200';
  const borderCol = isDarkMode ? 'border-white/10' : 'border-slate-200';
  const headerBadgeBg = isDarkMode ? 'bg-[#121216]/80' : 'bg-white shadow-xs';
  const cardSectionHeader = isDarkMode ? 'text-slate-400' : 'text-slate-500';

  return (
    <div
      dir="rtl"
      className={`min-h-screen pb-16 transition-colors duration-500 ease-out font-sans relative ${appBg}`}
      style={
        isDarkMode
          ? {
              backgroundImage: `radial-gradient(rgba(245, 158, 11, 0.015) 1px, transparent 1px)`,
              backgroundSize: '24px 24px',
            }
          : undefined
      }
    >
      {/* Settings Side Drawer */}
      <ThemeCustomizer
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        sessionColors={sessionColors}
        setSessionColors={setSessionColors}
        goldAccent={goldAccent}
        setGoldAccent={setGoldAccent}
        isDarkMode={isDarkMode}
      />

      {/* Floating Control Hub */}
      <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-2.5">
        <button
          onClick={() => setIsCustomizerOpen(true)}
          className="flex items-center gap-2 p-3.5 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-xl shadow-amber-500/20 active:scale-95 transition-all"
          title="تخصيص الألوان"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="text-xs font-bold pl-1 hidden sm:inline">لوحة التحكم والألوان</span>
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* HEADER SECTION */}
        <header className="pt-8 pb-6 text-center space-y-2">
          <div className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[10px] font-bold tracking-widest uppercase font-mono ${borderCol} ${headerBadgeBg}`}>
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span style={{ color: goldAccent }}>XAUUSD · GOLD SESSIONS CLOCK</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            ساعة الجلسات العالمية لتداول الذهب
          </h1>
          
          <div className="text-xs text-slate-400 font-mono select-none">
            {arabicDateStr}
          </div>
        </header>

        {/* TIME / MAIN HUD SECTION */}
        <section className="pb-8 text-center" aria-label="التوقيت الرئيسي">
          <div
            style={{
              color: goldAccent,
              textShadow: isDarkMode
                ? `0 0 25px ${goldAccent}60, 0 0 50px ${goldAccent}20`
                : 'none',
            }}
            className="text-4xl sm:text-5xl font-extrabold font-mono tracking-widest select-all leading-none"
          >
            {digitalTimeStr}
          </div>
          <p className="text-[11px] text-slate-400 mt-3 flex items-center justify-center gap-1.5">
            <span>🕌 العراق ، البصرة (GMT +3)</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
          </p>
        </section>

        {/* CIRCULAR CLOCK DISK */}
        <section className="flex flex-col items-center justify-center pb-8" aria-label="قرص الساعة">
          <div className="relative p-2 rounded-full">
            <ClockSvg
              date={date}
              sessions={DEFAULT_SESSIONS}
              selectedSessionId={selectedSessionId}
              onSelectSession={setSelectedSessionId}
              sessionColors={sessionColors}
              goldAccent={goldAccent}
              isDarkMode={isDarkMode}
            />
          </div>
        </section>

        {/* LEGEND / STATUS FILTER BUTTONS */}
        <section className="pb-8 flex justify-center flex-wrap gap-2.5" aria-label="تصفية الجلسات">
          {DEFAULT_SESSIONS.map((s) => {
            const sState = sessionStates.find((state) => state.id === s.id);
            const isOpen = sState?.isOpen || false;
            const color = sessionColors[s.id] || s.defaultColor;
            const isSelected = selectedSessionId === s.id;

            return (
              <button
                key={`leg-btn-${s.id}`}
                onClick={() => setSelectedSessionId(isSelected ? null : s.id)}
                style={
                  isSelected
                    ? {
                        borderColor: color,
                        backgroundColor: `${color}18`,
                      }
                    : undefined
                }
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold cursor-pointer transition-all duration-300 ${
                  isDarkMode
                    ? isSelected
                      ? 'text-slate-100'
                      : 'bg-[#121216]/40 border-white/10 text-slate-400 hover:text-slate-200'
                    : isSelected
                    ? 'text-slate-900 border-slate-400 bg-slate-100'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                <span
                  style={{
                    backgroundColor: color,
                    opacity: isOpen ? 1 : 0.4,
                  }}
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${isOpen ? 'animate-pulse' : ''}`}
                />
                <span>{s.flag}</span>
                <span>{s.name}</span>
                <span className="text-[10px] font-normal text-slate-400 font-sans">
                  ({isOpen ? 'مفتوحة' : 'مغلقة'})
                </span>
              </button>
            );
          })}

          {selectedSessionId !== null && (
            <button
              onClick={() => setSelectedSessionId(null)}
              className={`px-3 py-1.5 rounded-full border border-dashed border-rose-400/40 text-rose-400 text-xs font-semibold hover:bg-rose-500/10 transition-colors cursor-pointer`}
            >
              عرض الكل
            </button>
          )}
        </section>

        {/* CARDS SECTION */}
        <section className="pb-10" aria-label="تفاصيل الجلسات">
          <div className="flex justify-between items-center mb-4">
            <h2 className={`text-xs font-bold tracking-wider uppercase ${cardSectionHeader}`}>
              مراقبة السيولة والجلسات الأربع في الوقت الفعلي
            </h2>
            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
              <Info className="w-3.5 h-3.5 text-slate-500 animate-bounce" />
              <span>اضغط على أي جلسة لعزلها على القرص</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DEFAULT_SESSIONS.map((s) => {
              const state = sessionStates.find((state) => state.id === s.id)!;
              const isSelected = selectedSessionId === s.id;
              const isDimmed = selectedSessionId !== null && selectedSessionId !== s.id;
              const color = sessionColors[s.id] || s.defaultColor;

              return (
                <SessionCard
                  key={`card-${s.id}`}
                  session={s}
                  state={state}
                  isSelected={isSelected}
                  isDimmed={isDimmed}
                  customColor={color}
                  isDarkMode={isDarkMode}
                  onSelect={() => setSelectedSessionId(isSelected ? null : s.id)}
                />
              );
            })}
          </div>
        </section>

        {/* ICT KILL ZONES PANEL */}
        <section className="pb-10" aria-label="أوقات الـ ICT والمستويات السعرية">
          <IctKillZones date={date} isDarkMode={isDarkMode} />
        </section>

        {/* OPTIONAL EDUCATIONAL METRIC SECTION */}
        <section className={`border rounded-[32px] p-5 ${borderCol} ${isDarkMode ? 'bg-[#121216]/60' : 'bg-white'}`}>
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs font-bold">لماذا تختلف حركة الذهب XAUUSD حسب الجلسات؟</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                الذهب هو أصل الملاذ الآمن والسيولة العالمي الأكبر. تشهد <strong>جلسة طوكيو وسيدني (الآسيوية)</strong> عادةً تحركات هادئة وعرضية وتجميعاً للسيولة. بينما تبدأ الانفجارات السعرية الحقيقية مع افتتاح <strong>جلسة لندن</strong> وتتضاعف مع دخول <strong>جلسة نيويورك</strong>، حيث تتداخل الجلستان لتوليد زخم استثنائي يكسر مناطق التجميع السابقة ويعيد اختبار أهداف المستويات السعرية اليومية.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-10 text-center space-y-1">
          <p className="text-[10px] text-slate-400">
            تمت المزامنة والتوطين بالكامل لصالح المتداولين العرب والمضاربين في منطقة الشرق الأوسط.
          </p>
          <p className="text-[9px] text-slate-500 font-mono">
            XAUUSD Live Tracker · Version 2.0 (Basra Localized Clock)
          </p>
        </footer>

      </div>
    </div>
  );
}
