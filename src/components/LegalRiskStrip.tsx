import React from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { LEGAL_FISCAL_RISKS, DEBT_STACK, VENDORS } from '../data/nycTollData';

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
        maxHeight: '45dvh',
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <ShieldAlert size={14} color="#f87171" />
          <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.06em', color: '#fca5a5', textTransform: 'uppercase' }}>
            Risks, Court Cases &amp; Sources
          </span>
        </div>
        <button
          onClick={() => setRiskStripOpen(false)}
          style={{ background: 'rgba(148,163,184,0.12)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 6, color: '#cbd5e1', padding: 4, cursor: 'pointer', display: 'flex' }}
          aria-label="Close Risks & Sources"
        >
          <X size={13} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '8px' }}>
        {LEGAL_FISCAL_RISKS.map((item) => {
          const accent = item.severity === 'danger' ? '#f87171' : item.severity === 'warn' ? '#fbbf24' : '#34d399';
          return (
            <div key={item.id} style={{ background: '#080d17', border: `1px solid ${accent}55`, borderRadius: 8, padding: '8px 10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#cbd5e1' }}>{item.title}</span>
                <span className="font-mono-num" style={{ fontSize: '11px', fontWeight: 800, color: accent }}>{item.metric}</span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '10.5px', color: '#94a3b8', lineHeight: 1.38 }}>{item.detail}</p>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 8, fontSize: '10.5px', color: '#94a3b8', lineHeight: 1.5, borderTop: '1px solid rgba(148,163,184,0.14)', paddingTop: 7 }}>
        <strong style={{ color: '#cbd5e1' }}>Sources &amp; fine print:</strong> The lockbox law, <strong>NY PAL § 553-j</strong>, splits net toll revenue 80% subways &amp; buses / 10% LIRR / 10% Metro-North and keeps it out of the operating budget.
        Toll vendors: {VENDORS[0].name} ({VENDORS[0].contractValue} roadside) and {VENDORS[1].name} ({VENDORS[1].contractValue} E-ZPass/Tolls by Mail CSC).
        Bridge loans: {DEBT_STACK.bridgeNotes.map((n) => `$${n.amountM}M ${n.name}`).join(', ')}. {DEBT_STACK.longTermNote} Cost benchmarks: NYU Transit Costs Project, 2025 PPP.
      </div>
    </div>
  );
};
