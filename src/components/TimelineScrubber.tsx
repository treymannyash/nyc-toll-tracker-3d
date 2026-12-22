import React from 'react';
import { CalendarClock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { TIMELINE_YEARS, getYearData } from '../data/nycTollData';

export const TimelineScrubber: React.FC = () => {
  const { selectedYear, setSelectedYear } = useTollStore();
  const yearData = getYearData(selectedYear);

  const stepYear = (delta: number) => {
    const next = Math.min(2032, Math.max(2025, selectedYear + delta));
    setSelectedYear(next);
  };

  return (
    <footer
      style={{
        background: 'linear-gradient(180deg, #0b111e 0%, #070b12 100%)',
        borderTop: '1px solid rgba(148, 163, 184, 0.18)',
        padding: '8px 14px 10px',
        zIndex: 30,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Year badge + Step controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <CalendarClock size={15} color="#fbbf24" />
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: '#94a3b8',
              textTransform: 'uppercase',
            }}
          >
            2025–2032 TIMELINE
          </span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <button
              onClick={() => stepYear(-1)}
              disabled={selectedYear <= 2025}
              style={stepBtnStyle(selectedYear <= 2025)}
              aria-label="Previous year"
            >
              <ChevronLeft size={13} />
            </button>
            <span
              className="font-mono-num"
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#f8fafc',
                minWidth: 42,
                textAlign: 'center',
              }}
            >
              {selectedYear}
            </span>
            <button
              onClick={() => stepYear(1)}
              disabled={selectedYear >= 2032}
              style={stepBtnStyle(selectedYear >= 2032)}
              aria-label="Next year"
            >
              <ChevronRight size={13} />
            </button>
          </div>
          <span
            className="font-mono-num"
            style={{
              fontSize: '10.5px',
              fontWeight: 800,
              padding: '2px 7px',
              borderRadius: 999,
              background:
                yearData.tollRate >= 15
                  ? 'rgba(239, 68, 68, 0.2)'
                  : yearData.tollRate >= 12
                  ? 'rgba(249, 115, 22, 0.2)'
                  : 'rgba(245, 158, 11, 0.18)',
              color:
                yearData.tollRate >= 15
                  ? '#fca5a5'
                  : yearData.tollRate >= 12
                  ? '#fdba74'
                  : '#fde68a',
              border: '1px solid rgba(251, 191, 36, 0.35)',
            }}
          >
            ${yearData.tollRate} Toll · {yearData.dataNote}
          </span>
        </div>

        {/* Middle: Scrubber Slider + Year Ticks */}
        <div style={{ flex: '1 1 280px', maxWidth: 460, minWidth: 200 }}>
          <input
            type="range"
            min={2025}
            max={2032}
            step={1}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="timeline-slider"
            aria-label="Congestion Pricing Timeline Year Scrubber"
          />
          <div
            className="font-mono-num"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 3,
              fontSize: '10px',
            }}
          >
            {TIMELINE_YEARS.map((y) => {
              const active = y.year === selectedYear;
              const isHike = y.year === 2028 || y.year === 2031;
              return (
                <button
                  key={y.year}
                  onClick={() => setSelectedYear(y.year)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '0 2px',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: '10px',
                    fontWeight: active ? 800 : 600,
                    color: active
                      ? '#fbbf24'
                      : isHike
                      ? '#f87171'
                      : '#64748b',
                  }}
                  title={y.headline}
                >
                  {y.year}
                  {y.year === 2028 ? '($12)' : y.year === 2031 ? '($15)' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Year Headline */}
        <div
          style={{
            flex: '1 1 280px',
            fontSize: '11.5px',
            color: '#cbd5e1',
            lineHeight: 1.38,
            background: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(148, 163, 184, 0.14)',
            borderRadius: 7,
            padding: '5px 9px',
          }}
        >
          <span style={{ color: '#f8fafc', fontWeight: 700 }}>{yearData.headline}</span>
          <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: 2 }}>
            {yearData.milestones[0]}
          </div>
        </div>
      </div>
    </footer>
  );
};

function stepBtnStyle(disabled: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    borderRadius: 6,
    border: '1px solid rgba(148, 163, 184, 0.22)',
    background: disabled ? 'rgba(15,23,42,0.3)' : '#111927',
    color: disabled ? '#475569' : '#e2e8f0',
    cursor: disabled ? 'not-allowed' : 'pointer',
  };
}
