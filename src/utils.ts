import { TradingSession, IctKillZone, ColorPalette } from './types';

export const DEFAULT_SESSIONS: TradingSession[] = [
  { id: 'syd', name: 'سيدني', nameEn: 'Sydney', flag: '🇦🇺', code: 'SYD', tz: 'Australia/Sydney', open: 8, close: 17, defaultColor: '#00D4A0', ring: 172, rw: 13 },
  { id: 'tky', name: 'طوكيو', nameEn: 'Tokyo', flag: '🇯🇵', code: 'TKY', tz: 'Asia/Tokyo', open: 9, close: 18, defaultColor: '#9B7FE8', ring: 156, rw: 13 },
  { id: 'lon', name: 'لندن', nameEn: 'London', flag: '🇬🇧', code: 'LON', tz: 'Europe/London', open: 8, close: 17, defaultColor: '#4DAAFF', ring: 140, rw: 13 },
  { id: 'nyc', name: 'نيويورك', nameEn: 'New York', flag: '🇺🇸', code: 'NYC', tz: 'America/New_York', open: 8, close: 17, defaultColor: '#FF7B45', ring: 124, rw: 13 },
];

export const DEFAULT_KILL_ZONES: IctKillZone[] = [
  { id: 'asia', name: 'Asian Kill Zone', nameAr: 'منطقة آسيا (أوساط)', utcOpen: 20, utcClose: 22, defaultColor: '#9B7FE8' },
  { id: 'london', name: 'London Kill Zone', nameAr: 'منطقة لندن (الصباحية)', utcOpen: 6, utcClose: 9, defaultColor: '#4DAAFF' },
  { id: 'ny_am', name: 'New York AM Kill Zone', nameAr: 'نيويورك (الفترة الصباحية)', utcOpen: 12, utcClose: 15, defaultColor: '#FF9E00' },
  { id: 'ny_pm', name: 'New York PM Kill Zone', nameAr: 'نيويورك (الفترة المسائية)', utcOpen: 18, utcClose: 20, defaultColor: '#FF5555' },
];

export const COLOR_PRESETS: ColorPalette[] = [
  {
    id: 'classic',
    name: 'Classic Gold',
    nameAr: 'الذهبي الكلاسيكي المضيء',
    syd: '#00D4A0',
    tky: '#9B7FE8',
    lon: '#4DAAFF',
    nyc: '#FF7B45',
    goldAccent: '#FFB800',
  },
  {
    id: 'neon',
    name: 'Cyber Neon',
    nameAr: 'أضواء النيون المستقبلية',
    syd: '#00FFCC',
    tky: '#FF00FF',
    lon: '#0099FF',
    nyc: '#FF3300',
    goldAccent: '#FFFF00',
  },
  {
    id: 'emerald',
    name: 'Royal Emerald',
    nameAr: 'الزمرد الملكي الفخم',
    syd: '#10B981',
    tky: '#8B5CF6',
    lon: '#06B6D4',
    nyc: '#F97316',
    goldAccent: '#FBBF24',
  },
  {
    id: 'retro',
    name: 'Retro Pastel',
    nameAr: 'ألوان الباستيل الكلاسيكية',
    syd: '#A7F3D0',
    tky: '#C7D2FE',
    lon: '#BAE6FD',
    nyc: '#FFEDD5',
    goldAccent: '#FDE68A',
  },
  {
    id: 'ocean',
    name: 'Ocean breeze',
    nameAr: 'نسيم المحيط الهادئ',
    syd: '#34D399',
    tky: '#60A5FA',
    lon: '#38BDF8',
    nyc: '#FB7185',
    goldAccent: '#FBBF24',
  },
];

export function getTimezoneOffset(tz: string, date: Date = new Date()): number {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
      hour12: false
    });
    const parts = formatter.formatToParts(date);
    
    const partVal = (type: string) => {
      const found = parts.find(p => p.type === type);
      return found ? parseInt(found.value, 10) : 0;
    };
    
    const year = partVal('year');
    const month = partVal('month') - 1;
    const day = partVal('day');
    let hour = partVal('hour');
    if (hour === 24) hour = 0;
    const minute = partVal('minute');
    const second = partVal('second');
    
    const targetUtc = Date.UTC(year, month, day, hour, minute, second);
    const originalUtc = date.getTime();
    
    return (targetUtc - originalUtc) / 3600000;
  } catch (e) {
    // Fallback if offset calculation fails
    return 0;
  }
}

export function getLocalDecimalHour(tz: string, date: Date = new Date()): number {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric', minute: 'numeric', second: 'numeric',
      hour12: false
    });
    const parts = formatter.formatToParts(date);
    const partVal = (type: string) => {
      const found = parts.find(p => p.type === type);
      return found ? parseInt(found.value, 10) : 0;
    };
    
    let hour = partVal('hour');
    if (hour === 24) hour = 0;
    const minute = partVal('minute');
    const second = partVal('second');
    
    return hour + minute / 60 + second / 3600;
  } catch (e) {
    return date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  }
}

export function formatLocalTime(tz: string, date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    }).format(date);
  } catch (e) {
    return date.toTimeString().split(' ')[0];
  }
}

export function formatDecimalHourTo12h(h: number): string {
  const r = ((h % 24) + 24) % 24;
  let hh = Math.floor(r);
  let mm = Math.round((r - hh) * 60);
  if (mm >= 60) {
    hh = (hh + 1) % 24;
    mm = 0;
  }
  const period = hh < 12 ? 'ص' : 'م';
  const displayH = hh % 12 || 12;
  return `${String(displayH).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

export function formatCountdown(totalSeconds: number): string {
  totalSeconds = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map(n => String(n).padStart(2, '0')).join(':');
}

export function h2r(h: number): number {
  return (h / 24) * 2 * Math.PI - Math.PI / 2;
}

export function pt(cx: number, cy: number, r: number, a: number) {
  return {
    x: cx + r * Math.cos(a),
    y: cy + r * Math.sin(a)
  };
}

export function makeSvgArcPath(cx: number, cy: number, r: number, sh: number, eh: number): string {
  const sp = ((eh - sh) + 24) % 24;
  if (Math.abs(sp) < 0.001) return '';
  const s = pt(cx, cy, r, h2r(sh));
  const e = pt(cx, cy, r, h2r(eh));
  return `M${s.x.toFixed(2)} ${s.y.toFixed(2)} A${r} ${r} 0 ${sp > 12 ? 1 : 0} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}
