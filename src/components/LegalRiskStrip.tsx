import React from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { LEGAL_FISCAL_RISKS } from '../data/nycTollData';

export const LegalRiskStrip: React.FC = () => {
  const { riskStripOpen, setRiskStripOpen } = useTollStore();

  if (!riskStripOpen) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #131b2e 0%, #0b111e 100%)',
        borderBottom: '1px solid rgba(239, 68, 68, 0.35)',
        padding: '10px 14px',
        zIndex: 28,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <ShieldAlert size={14} color="#f87171" />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: '#fca5a5',
              textTransform: 'uppercase',
            }}
          >
            LEGAL, FISCAL &amp; PERFORMANCE RISK STRIP (VERIFIED 2025–2027)
          </span>
        </div>
        <button
          onClick={() => setRiskStripOpen(false)}
          style={{
            background: 'rgba(148,163,184,0.12)',
            border: '1px solid rgba(148,163,184,0.2)',
            borderRadius: 6,
            color: '#cbd5e1',
            padding: 4,
            cursor: 'pointer',
            display: 'flex',
          }}
          aria-label="Close Legal & Fiscal Risk Strip"
        >
          <X size={13} />
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
          gap: '8px',
        }}
      >
        {LEGAL_FISCAL_RISKS.map((item) => {
          const borderColor =
            item.severity === 'danger'
              ? 'rgba(239, 68, 68, 0.35)'
              : item.severity === 'warn'
              ? 'rgba(245, 158, 11, 0.35)'
              : 'rgba(16, 185, 129, 0.35)';
          const accentColor =
            item.severity === 'danger'
              ? '#f87171'
              : item.severity === 'warn'
              ? '#fbbf24'
              : '#34d399';

          return (
            <div
              key={item.id}
              style={{
                background: '#080d17',
                border: `1px solid ${borderColor}`,
                borderRadius: 8,
                padding: '8px 10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    fontSize: '9.5px',
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    color: '#94a3b8',
                  }}
                >
                  {item.category} · {item.title}
                </span>
                <span className="font-mono-num" style={{ fontSize: '11px', fontWeight: 800, color: accentColor }}>
                  {item.metric}
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '10.5px', color: '#cbd5e1', lineHeight: 1.38 }}>
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
