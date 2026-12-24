import React, { useEffect, useRef, useState } from 'react';
import { OdometerNumber } from './OdometerNumber';

// Verified: 2026 YTD (Jan–Nov, 11 months) net revenue $565.60M
// → annualized $565.60M × 12/11 = $617.02M → $617.02M / 31,536,000 s ≈ $19.57/sec.
const NET_PER_SEC = (565.6e6 * 12) / 11 / (365 * 24 * 3600);

export const TollClock: React.FC = () => {
  const startRef = useRef<number>(performance.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      if (t - last >= 180) {
        last = t;
        setElapsed((t - startRef.current) / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const gained = elapsed * NET_PER_SEC;
  const fmt = gained >= 1e6 ? `$${(gained / 1e6).toFixed(2)}M` : `$${gained.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div
      aria-live="off"
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '4px 10px',
        padding: '6px 10px',
        borderRadius: 4,
        background: '#121214',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        fontSize: 11.5,
        color: '#D4D4D8',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span className="toll-clock-dot" />
        <OdometerNumber value={`+${fmt}`} motion="clock" className="font-mono-num" style={{ color: '#FCCC0A', fontWeight: 800, fontSize: 13 }} />
        <span>net collected since you opened this page</span>
      </span>
      <span style={{ color: '#8E8E93' }}>·</span>
      <span className="font-mono-num" style={{ color: '#A1A1AA' }}>
        <strong style={{ color: '#FFFFFF' }}>$1.128B</strong> net since Jan 2025 (~$19.57/sec 2026 pace)
      </span>
      <style>{`
        .toll-clock-dot{width:7px;height:7px;border-radius:50%;background:#FCCC0A;animation:tollClockPulse 1.8s ease-in-out infinite}
        @keyframes tollClockPulse{0%,100%{opacity:1}50%{opacity:.45}}
      `}</style>
    </div>
  );
};
