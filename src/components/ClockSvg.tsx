import React, { useMemo } from 'react';
import { TradingSession } from '../types';
import {
  h2r,
  pt,
  makeSvgArcPath,
  getLocalDecimalHour,
  getTimezoneOffset
} from '../utils';

interface ClockSvgProps {
  date: Date;
  sessions: TradingSession[];
  selectedSessionId: string | null;
  onSelectSession: (id: string | null) => void;
  sessionColors: Record<string, string>;
  goldAccent: string;
  isDarkMode: boolean;
}

export const ClockSvg: React.FC<ClockSvgProps> = ({
  date,
  sessions,
  selectedSessionId,
  onSelectSession,
  sessionColors,
  goldAccent,
  isDarkMode,
}) => {
  const CX = 200;
  const CY = 200;

  // 1. Calculate Basra Time Offset and Hour
  const basraOffset = useMemo(() => getTimezoneOffset('Asia/Baghdad', date), [date]);
  const basraDecimalHour = useMemo(() => getLocalDecimalHour('Asia/Baghdad', date), [date]);

  // 2. Map Sessions to Local Open/Close Equivalents in Basra Time
  const sessionAnglesAndStates = useMemo(() => {
    return sessions.map((s) => {
      const localDecimalHour = getLocalDecimalHour(s.tz, date);
      const isOpen = localDecimalHour >= s.open && localDecimalHour < s.close;
      
      const sessionOffset = getTimezoneOffset(s.tz, date);
      const ob = ((s.open - sessionOffset + basraOffset) % 24 + 24) % 24;
      const cb = ((s.close - sessionOffset + basraOffset) % 24 + 24) % 24;
      
      return {
        ...s,
        isOpen,
        ob,
        cb,
        color: sessionColors[s.id] || s.defaultColor,
      };
    });
  }, [date, sessions, sessionColors, basraOffset]);

  const openCount = useMemo(() => {
    return sessionAnglesAndStates.filter(s => s.isOpen).length;
  }, [sessionAnglesAndStates]);

  // Center time string (HH:MM)
  const centerTimeString = useMemo(() => {
    const hours = Math.floor(basraDecimalHour);
    const minutes = Math.floor((basraDecimalHour - hours) * 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }, [basraDecimalHour]);

  // 3. Hands angles and layout calculations
  const handAngle = h2r(basraDecimalHour);
  const handTip = pt(CX, CY, 82, handAngle);
  const handTail = pt(CX, CY, -20, handAngle);
  const extensionLineStart = pt(CX, CY, 111, handAngle);
  const extensionLineEnd = pt(CX, CY, 182, handAngle);
  const outerTimeDot = pt(CX, CY, 182, handAngle);

  // Dynamic Theme Colors
  const faceBg = isDarkMode ? 'url(#face-grad-dark)' : 'url(#face-grad-light)';
  const tickColorMajor = isDarkMode ? '#4B5563' : '#CBD5E1';
  const tickColorMinor = isDarkMode ? '#1F2937' : '#F1F5F9';
  const innerFaceBg = isDarkMode ? '#121216' : '#FFFFFF';
  const innerFaceStroke = isDarkMode ? 'rgba(255,184,0,0.18)' : 'rgba(245,158,11,0.2)';
  const labelTextColor = isDarkMode ? '#4B5563' : '#94A3B8';
  const innerSubtitleColor = isDarkMode ? '#6B7280' : '#64748B';
  const outerCircleStroke = isDarkMode ? 'rgba(255,184,0,0.06)' : 'rgba(245,158,11,0.08)';

  return (
    <svg
      id="clk"
      viewBox="0 0 400 400"
      className="w-full max-w-[400px] aspect-square transition-all duration-300 drop-shadow-xl select-none"
      role="img"
      aria-label="ساعة دائرية لتداول الذهب"
    >
      <defs>
        {/* Radial Background Gradients */}
        <radialGradient id="face-grad-dark" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1C1C22" />
          <stop offset="55%" stopColor="#121216" />
          <stop offset="100%" stopColor="#0A0A0C" />
        </radialGradient>
        <radialGradient id="face-grad-light" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </radialGradient>

        {/* Golden Glow Filter */}
        <filter id="gold-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0 0 0 0 1   0 0 0 0 0.72   0 0 0 0 0   0 0 0 1.2 0"
            result="coloredBlur"
          />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Custom Glow Filters for each Session */}
        {sessions.map((s) => {
          const color = sessionColors[s.id] || s.defaultColor;
          return (
            <filter id={`glow-${s.id}`} key={`glow-${s.id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          );
        })}
      </defs>

      {/* 1. Outer Decorative Circle */}
      <circle cx={CX} cy={CY} r={196} fill="none" stroke={outerCircleStroke} strokeWidth="1.5" />

      {/* 2. Main Clock Face */}
      <circle cx={CX} cy={CY} r={190} fill={faceBg} className="transition-all duration-300" />

      {/* 3. Subtle Session Ring Guides */}
      {sessionAnglesAndStates.map((s) => (
        <circle
          key={`guide-${s.id}`}
          cx={CX}
          cy={CY}
          r={s.ring}
          fill="none"
          stroke={s.color}
          strokeWidth={s.rw}
          strokeOpacity={isDarkMode ? 0.04 : 0.06}
        />
      ))}

      {/* 4. Semi-transparent Full-Arc Backgrounds */}
      {sessionAnglesAndStates.map((s) => {
        const pathData = makeSvgArcPath(CX, CY, s.ring, s.ob, s.cb);
        if (!pathData) return null;
        const isSelected = selectedSessionId === null || selectedSessionId === s.id;
        return (
          <path
            key={`arc-bg-${s.id}`}
            d={pathData}
            fill="none"
            stroke={s.color}
            strokeWidth={s.rw}
            strokeLinecap="round"
            strokeOpacity={isSelected ? 0.15 : 0.04}
            className="cursor-pointer transition-all duration-300 hover:stroke-opacity-25"
            onClick={() => onSelectSession(selectedSessionId === s.id ? null : s.id)}
          />
        );
      })}

      {/* 5. Live Glowing Active/Closed Session Arcs */}
      {sessionAnglesAndStates.map((s) => {
        const pathData = makeSvgArcPath(CX, CY, s.ring, s.ob, s.cb);
        if (!pathData) return null;
        
        const isSelected = selectedSessionId === null || selectedSessionId === s.id;
        
        // Arc visibility states based on status and selection
        let opacity = 0.08;
        if (s.isOpen) {
          opacity = isSelected ? 1.0 : 0.22;
        } else {
          opacity = isSelected ? 0.35 : 0.08;
        }

        return (
          <path
            key={`arc-active-${s.id}`}
            d={pathData}
            fill="none"
            stroke={s.color}
            strokeWidth={s.rw}
            strokeLinecap="round"
            strokeOpacity={opacity}
            filter={s.isOpen && isSelected ? `url(#glow-${s.id})` : undefined}
            className={`cursor-pointer transition-all duration-300 ${
              s.isOpen && isSelected ? 'animate-pulse' : ''
            }`}
            onClick={() => onSelectSession(selectedSessionId === s.id ? null : s.id)}
          />
        );
      })}

      {/* 6. Hourly Tick Marks (24 Hours) */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = h2r(i);
        const isMajor = i % 6 === 0;
        const isMedium = i % 3 === 0 && !isMajor;
        
        const p1 = pt(CX, CY, isMajor ? 172 : isMedium ? 175 : 179, angle);
        const p2 = pt(CX, CY, 184, angle);

        return (
          <line
            key={`tick-${i}`}
            x1={p1.x.toFixed(2)}
            y1={p1.y.toFixed(2)}
            x2={p2.x.toFixed(2)}
            y2={p2.y.toFixed(2)}
            stroke={isMajor ? tickColorMajor : tickColorMinor}
            strokeWidth={isMajor ? 2.5 : 1}
            className="transition-all duration-300"
          />
        );
      })}

      {/* 7. Cardinal Hour Text Labels: 00, 06, 12, 18 */}
      {[0, 6, 12, 18].map((h) => {
        const p = pt(CX, CY, 194, h2r(h));
        return (
          <text
            key={`hour-label-${h}`}
            x={p.x.toFixed(2)}
            y={p.y.toFixed(2)}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10"
            fontWeight="bold"
            fill={labelTextColor}
            className="font-mono transition-all duration-300"
          >
            {String(h).padStart(2, '0')}
          </text>
        );
      })}

      {/* 8. Flag Emojis at Session Arcs Midpoints */}
      {sessionAnglesAndStates.map((s) => {
        const span = ((s.cb - s.ob) + 24) % 24;
        if (!span) return null;
        
        const mid = (s.ob + span / 2) % 24;
        const p = pt(CX, CY, s.ring, h2r(mid));
        const isSelected = selectedSessionId === null || selectedSessionId === s.id;
        
        // Define flag opacity
        let opacity = 0.2;
        if (isSelected) {
          opacity = s.isOpen ? 1.0 : 0.45;
        } else {
          opacity = 0.1;
        }

        return (
          <text
            key={`flag-mid-${s.id}`}
            x={p.x.toFixed(2)}
            y={p.y.toFixed(2) + 1} // tiny vertical offset for perfect centering
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="12"
            opacity={opacity}
            className="cursor-pointer transition-all duration-300"
            onClick={() => onSelectSession(selectedSessionId === s.id ? null : s.id)}
          >
            {s.flag}
          </text>
        );
      })}

      {/* 9. Inner Clock Face Overlay */}
      <circle
        cx={CX}
        cy={CY}
        r={108}
        fill={innerFaceBg}
        stroke={innerFaceStroke}
        strokeWidth="1.2"
        className="transition-all duration-300"
      />

      {/* 10. Dashed Hand Extension Line to Target Hour */}
      <line
        x1={extensionLineStart.x.toFixed(2)}
        y1={extensionLineStart.y.toFixed(2)}
        x2={extensionLineEnd.x.toFixed(2)}
        y2={extensionLineEnd.y.toFixed(2)}
        stroke={goldAccent}
        strokeWidth="1.5"
        strokeDasharray="4,4"
        opacity="0.65"
      />

      {/* 11. Rotating Clock Hands */}
      <line
        x1={CX}
        y1={CY}
        x2={handTail.x.toFixed(2)}
        y2={handTail.y.toFixed(2)}
        stroke={goldAccent}
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      <line
        x1={CX}
        y1={CY}
        x2={handTip.x.toFixed(2)}
        y2={handTip.y.toFixed(2)}
        stroke={goldAccent}
        strokeWidth="3"
        strokeLinecap="round"
        filter={isDarkMode ? 'url(#gold-glow)' : undefined}
      />

      {/* 12. Outer Golden Time Dot */}
      <circle
        cx={outerTimeDot.x.toFixed(2)}
        cy={outerTimeDot.y.toFixed(2)}
        r="6.5"
        fill={goldAccent}
        filter={isDarkMode ? 'url(#gold-glow)' : undefined}
      />
      <circle
        cx={outerTimeDot.x.toFixed(2)}
        cy={outerTimeDot.y.toFixed(2)}
        r="2.5"
        fill={isDarkMode ? '#0A0A0C' : '#FFFFFF'}
      />

      {/* 13. Solid Center Hub */}
      <circle
        cx={CX}
        cy={CY}
        r="7.5"
        fill={goldAccent}
        filter={isDarkMode ? 'url(#gold-glow)' : undefined}
      />
      <circle cx={CX} cy={CY} r="3" fill={isDarkMode ? '#0A0A0C' : '#FFFFFF'} />

      {/* 14. Real-time Center Text Overlay */}
      <text
        x={CX}
        y={CY - 28}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10.5"
        fontWeight="500"
        fill={innerSubtitleColor}
        className="font-sans tracking-wide transition-all duration-300"
      >
        بتوقيت البصرة
      </text>

      <text
        x={CX}
        y={CY - 4}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="24"
        fontWeight="bold"
        fill={goldAccent}
        filter={isDarkMode ? 'url(#gold-glow)' : undefined}
        className="font-mono"
      >
        {centerTimeString}
      </text>

      <text
        x={CX}
        y={CY + 22}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fontWeight="500"
        fill={innerSubtitleColor}
        className="font-sans transition-all duration-300"
      >
        {openCount === 0
          ? 'لا جلسات مفتوحة'
          : openCount === 1
          ? 'جلسة واحدة مفتوحة'
          : `${openCount} جلسات مفتوحة`}
      </text>
    </svg>
  );
};
