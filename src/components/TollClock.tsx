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
        borderRadius: 8,
        background: 'rgba(16,185,129,0.07)',
        border: '1px solid rgba(16,185,129,0.22)',
        fontSize: 11.5,
        color: '#cbd5e1',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span className="toll-clock-dot" />
        <OdometerNumber value={`+${fmt}`} motion="clock" className="font-mono-num" style={{ color: '#34d399', fontWeight: 800, fontSize: 13 }} />
        <span>net collected since you opened this page</span>
      </span>
      <span style={{ color: '#475569' }}>·</span>
      <span className="font-mono-num" style={{ color: '#94a3b8' }}>
        <strong style={{ color: '#e2e8f0' }}>$1.128B</strong> net since Jan 2025 (~$19.57/sec 2026 pace)
      </span>
      <style>{`
        .toll-clock-dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 2px rgba(52,211,153,.16);animation:tollClockPulse 1.8s ease-in-out infinite}
        @keyframes tollClockPulse{0%,100%{opacity:1}50%{opacity:.45}}
      `}</style>
    </div>
  );
};
