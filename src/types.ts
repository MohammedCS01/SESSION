export interface TradingSession {
  id: string;
  name: string;
  nameEn: string;
  flag: string;
  code: string;
  tz: string;
  open: number; // local hour
  close: number; // local hour
  defaultColor: string;
  ring: number; // radius in SVG
  rw: number; // ring width in SVG
}

export interface SessionState {
  id: string;
  isOpen: boolean;
  localTimeStr: string;
  openBasraHour: number;
  closeBasraHour: number;
  openBasraStr: string;
  closeBasraStr: string;
  secondsRemaining: number;
}

export interface IctKillZone {
  id: string;
  name: string;
  nameAr: string;
  utcOpen: number;
  utcClose: number;
  defaultColor: string;
}

export type ThemeMode = 'dark' | 'light' | 'auto';

export interface ColorPalette {
  id: string;
  name: string;
  nameAr: string;
  syd: string;
  tky: string;
  lon: string;
  nyc: string;
  goldAccent: string;
}
