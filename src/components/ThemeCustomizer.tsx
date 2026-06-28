import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Palette, Sun, Moon, Eye, RotateCcw } from 'lucide-react';
import { ThemeMode, ColorPalette } from '../types';
import { COLOR_PRESETS } from '../utils';

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  sessionColors: Record<string, string>;
  setSessionColors: (colors: Record<string, string>) => void;
  goldAccent: string;
  setGoldAccent: (color: string) => void;
  isDarkMode: boolean; // active mode currently
}

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  isOpen,
  onClose,
  themeMode,
  setThemeMode,
  sessionColors,
  setSessionColors,
  goldAccent,
  setGoldAccent,
  isDarkMode,
}) => {
  // Reset all colors to a specific preset
  const applyPreset = (preset: ColorPalette) => {
    setSessionColors({
      syd: preset.syd,
      tky: preset.tky,
      lon: preset.lon,
      nyc: preset.nyc,
    });
    setGoldAccent(preset.goldAccent);
  };

  // Reset to default Classic Gold
  const handleResetToDefaults = () => {
    const classic = COLOR_PRESETS[0];
    applyPreset(classic);
    setThemeMode('auto');
  };

  // Modify individual session color
  const updateSessionColor = (id: string, color: string) => {
    setSessionColors({
      ...sessionColors,
      [id]: color,
    });
  };

  const drawerBg = isDarkMode ? 'bg-[#0A0A0C] text-slate-100' : 'bg-white text-slate-800';
  const headerBorder = isDarkMode ? 'border-white/10' : 'border-slate-100';
  const pillBg = isDarkMode ? 'bg-[#1C1C22]' : 'bg-slate-50';
  const activePillBg = isDarkMode ? 'bg-amber-500/15 border-amber-500' : 'bg-amber-50 border-amber-400';
  const labelColor = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const optionBg = isDarkMode ? 'bg-[#121216]' : 'bg-slate-50';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
          />

          {/* Settings Side Drawer (RTL - enters from right) */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className={`fixed right-0 top-0 bottom-0 w-full max-w-[380px] shadow-2xl z-50 flex flex-col ${drawerBg} border-l ${
              isDarkMode ? 'border-white/10' : 'border-slate-200'
            } overflow-hidden`}
            dir="rtl"
          >
            {/* Drawer Header */}
            <div className={`p-5 border-b flex justify-between items-center ${headerBorder}`}>
              <div className="flex items-center gap-2.5">
                <Palette className="w-5 h-5 text-amber-500" />
                <h2 className="text-md font-bold font-sans">تخصيص المظهر والألوان</h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
                aria-label="إغلاق التخصيص"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {/* Theme Settings (Light, Dark, Auto) */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-amber-500 tracking-wider">مظهر المنصة</h3>
                <div className="grid grid-cols-3 gap-2">
                  
                  {/* Light Mode Button */}
                  <button
                    onClick={() => setThemeMode('light')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all ${
                      themeMode === 'light'
                        ? `${activePillBg} text-amber-500 border-2`
                        : `${optionBg} border-transparent text-slate-400 hover:text-slate-600`
                    }`}
                  >
                    <Sun className="w-5 h-5 mb-1.5" />
                    <span className="text-xs font-bold">نهاري</span>
                  </button>

                  {/* Dark Mode Button */}
                  <button
                    onClick={() => setThemeMode('dark')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all ${
                      themeMode === 'dark'
                        ? `${activePillBg} text-amber-500 border-2`
                        : `${optionBg} border-transparent text-slate-400 hover:text-slate-200`
                    }`}
                  >
                    <Moon className="w-5 h-5 mb-1.5" />
                    <span className="text-xs font-bold">ليلي</span>
                  </button>

                  {/* Auto Mode Button */}
                  <button
                    onClick={() => setThemeMode('auto')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all ${
                      themeMode === 'auto'
                        ? `${activePillBg} text-amber-500 border-2`
                        : `${optionBg} border-transparent text-slate-400 hover:text-slate-600`
                    }`}
                  >
                    <Eye className="w-5 h-5 mb-1.5" />
                    <span className="text-xs font-bold">تلقائي</span>
                  </button>

                </div>
                <p className={`text-[10px] leading-relaxed ${labelColor}`}>
                  * <strong>الوضع التلقائي:</strong> يقوم بالتبديل تلقائياً بين المظهرين النهاري والليلي بناءً على التوقيت المحلي لراحة عينيك أثناء فترات التداول (ليلي من 6 مساءً حتى 6 صباحاً).
                </p>
              </div>

              {/* Preset Palettes */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-amber-500 tracking-wider">قوالب ألوان جاهزة</h3>
                <div className="space-y-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all ${optionBg} border-transparent hover:border-slate-300 dark:hover:border-slate-700`}
                    >
                      <span className="text-xs font-semibold">{preset.nameAr}</span>
                      <div className="flex gap-1" dir="ltr">
                        <span style={{ backgroundColor: preset.syd }} className="w-3.5 h-3.5 rounded-full border border-black/10" />
                        <span style={{ backgroundColor: preset.tky }} className="w-3.5 h-3.5 rounded-full border border-black/10" />
                        <span style={{ backgroundColor: preset.lon }} className="w-3.5 h-3.5 rounded-full border border-black/10" />
                        <span style={{ backgroundColor: preset.nyc }} className="w-3.5 h-3.5 rounded-full border border-black/10" />
                        <span style={{ backgroundColor: preset.goldAccent }} className="w-3.5 h-3.5 rounded-full border border-black/10" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Color Customization */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-amber-500 tracking-wider">تخصيص الألوان يدوياً</h3>
                <div className="space-y-2">
                  
                  {/* Accent Color Picker */}
                  <div className={`flex items-center justify-between p-3 rounded-xl ${pillBg}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-md">✨</span>
                      <div>
                        <div className="text-xs font-bold">مؤشر الساعة الرئيسي</div>
                        <div className="text-[9px] text-slate-400 font-mono">{goldAccent}</div>
                      </div>
                    </div>
                    <input
                      type="color"
                      value={goldAccent}
                      onChange={(e) => setGoldAccent(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>

                  {/* Sydney Picker */}
                  <div className={`flex items-center justify-between p-3 rounded-xl ${pillBg}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-md">🇦🇺</span>
                      <div>
                        <div className="text-xs font-bold">سيدني (SYD)</div>
                        <div className="text-[9px] text-slate-400 font-mono">{sessionColors.syd}</div>
                      </div>
                    </div>
                    <input
                      type="color"
                      value={sessionColors.syd || '#00D4A0'}
                      onChange={(e) => updateSessionColor('syd', e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>

                  {/* Tokyo Picker */}
                  <div className={`flex items-center justify-between p-3 rounded-xl ${pillBg}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-md">🇯🇵</span>
                      <div>
                        <div className="text-xs font-bold">طوكيو (TKY)</div>
                        <div className="text-[9px] text-slate-400 font-mono">{sessionColors.tky}</div>
                      </div>
                    </div>
                    <input
                      type="color"
                      value={sessionColors.tky || '#9B7FE8'}
                      onChange={(e) => updateSessionColor('tky', e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>

                  {/* London Picker */}
                  <div className={`flex items-center justify-between p-3 rounded-xl ${pillBg}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-md">🇬🇧</span>
                      <div>
                        <div className="text-xs font-bold">لندن (LON)</div>
                        <div className="text-[9px] text-slate-400 font-mono">{sessionColors.lon}</div>
                      </div>
                    </div>
                    <input
                      type="color"
                      value={sessionColors.lon || '#4DAAFF'}
                      onChange={(e) => updateSessionColor('lon', e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>

                  {/* New York Picker */}
                  <div className={`flex items-center justify-between p-3 rounded-xl ${pillBg}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-md">🇺🇸</span>
                      <div>
                        <div className="text-xs font-bold">نيويورك (NYC)</div>
                        <div className="text-[9px] text-slate-400 font-mono">{sessionColors.nyc}</div>
                      </div>
                    </div>
                    <input
                      type="color"
                      value={sessionColors.nyc || '#FF7B45'}
                      onChange={(e) => updateSessionColor('nyc', e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                    />
                  </div>

                </div>
              </div>

            </div>

            {/* Drawer Footer Settings Actions */}
            <div className={`p-4 border-t flex gap-2 ${headerBorder}`}>
              <button
                onClick={handleResetToDefaults}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-dashed border-rose-400/50 hover:bg-rose-500/10 hover:border-rose-500 text-rose-500 transition-all text-xs font-bold"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة ضبط المصنع</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
