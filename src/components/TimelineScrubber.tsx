import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { TIMELINE_YEARS, PLAIN_MILESTONES, getYearData } from '../data/nycTollData';

export const TimelineScrubber: React.FC = () => {
  const { selectedYear, setSelectedYear } = useTollStore();
  const yearData = getYearData(selectedYear);

  const step = (d: number) => setSelectedYear(Math.min(2032, Math.max(2025, selectedYear + d)));

  return (
    <footer
      style={{
        background: '#0a0f1a',
        borderTop: '1px solid rgba(148, 163, 184, 0.18)',
        padding: '6px 14px 7px',
        zIndex: 30,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.04em' }}>2025–2032</span>
          <button onClick={() => step(-1)} disabled={selectedYear <= 2025} style={btn(selectedYear <= 2025)} aria-label="Previous year">
            <ChevronLeft size={13} />
          </button>
          <span className="font-mono-num" style={{ fontSize: '13px', fontWeight: 800, color: '#f8fafc', minWidth: 36, textAlign: 'center' }}>
            {selectedYear}
          </span>
          <button onClick={() => step(1)} disabled={selectedYear >= 2032} style={btn(selectedYear >= 2032)} aria-label="Next year">
            <ChevronRight size={13} />
          </button>
          <span
            className="font-mono-num"
            style={{
              fontSize: '11px',
              fontWeight: 800,
              padding: '2px 7px',
              borderRadius: 999,
              background: 'rgba(245, 158, 11, 0.16)',
              color: '#fde68a',
              border: '1px solid rgba(251, 191, 36, 0.35)',
            }}
          >
            ${yearData.tollRate} toll
          </span>
        </div>

        <div style={{ flex: '1 1 240px', maxWidth: 420, minWidth: 180 }}>
          <input
            type="range"
            min={2025}
            max={2032}
            step={1}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="timeline-slider"
            aria-label="Timeline year"
          />
          <div className="font-mono-num" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2, fontSize: '10px' }}>
            {TIMELINE_YEARS.map((y) => {
              const active = y.year === selectedYear;
              const hike = y.year === 2028 || y.year === 2031;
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
                    color: active ? '#fbbf24' : hike ? '#f87171' : '#64748b',
                  }}
                >
                  {y.year}
                  {hike ? ` ($${y.tollRate})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            flex: '1 1 260px',
            fontSize: '11.5px',
            color: '#e2e8f0',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          title={yearData.headline}
        >
          {PLAIN_MILESTONES[selectedYear]}
          {!yearData.isActual && <span style={{ color: '#64748b' }}> · projected</span>}
        </div>
      </div>
    </footer>
  );
};

function btn(disabled: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
    borderRadius: 6,
    border: '1px solid rgba(148, 163, 184, 0.22)',
    background: disabled ? 'rgba(15,23,42,0.3)' : '#111927',
    color: disabled ? '#475569' : '#e2e8f0',
    cursor: disabled ? 'not-allowed' : 'pointer',
  };
}
