import React from 'react';
import { Zap, Layers, Map as MapIcon, ShieldAlert } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { getYearData, netCongestionToll, fmtMoney } from '../data/nycTollData';
import { OdometerNumber } from './OdometerNumber';

export const HeaderBar: React.FC = () => {
  const {
    selectedYear,
    triggerTollPulse,
    mobileTab,
    setMobileTab,
    riskStripOpen,
    setRiskStripOpen,
    selectedEntryPoint,
  } = useTollStore();

  const yearData = getYearData(selectedYear);
  const netToll = netCongestionToll(selectedEntryPoint, yearData.tollRate);
  const ctaLabel =
    selectedEntryPoint === 'cordon'
      ? `Cross 60th St (${fmtMoney(yearData.tollRate)})`
      : selectedEntryPoint === 'mta-tunnel'
      ? `Enter MTA Tunnel (${fmtMoney(netToll)})`
      : `Enter NJ Tunnel (${fmtMoney(netToll)})`;

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '8px 14px',
        background: 'linear-gradient(180deg, #0d1424 0%, #080d17 100%)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
        zIndex: 30,
        flexShrink: 0,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', minWidth: 0, flexWrap: 'wrap' }}>
        <h1
          style={{
            margin: 0,
            fontSize: '15px',
            fontWeight: 800,
            letterSpacing: '0.02em',
            color: '#f8fafc',
            whiteSpace: 'nowrap',
          }}
        >
          MTA RECEIPTS
        </h1>
        <span className="header-subtitle" style={{ fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
          Where your <strong style={{ color: '#fbbf24' }}>${yearData.tollRate}</strong> NYC toll actually goes
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <button
          onClick={triggerTollPulse}
          className="toll-cta-pulse pressable"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 13px',
            borderRadius: 8,
            border: '1px solid rgba(251, 191, 36, 0.75)',
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: '#070b12',
            fontWeight: 800,
            fontSize: '12.5px',
            cursor: 'pointer',
          }}
          title="Send a toll payment through the map and the money diagram"
        >
          <Zap size={14} fill="#070b12" />
          <OdometerNumber value={ctaLabel} />
        </button>

        <button
          onClick={() => setRiskStripOpen(!riskStripOpen)}
          className="pressable"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 10px',
            borderRadius: 8,
            border: riskStripOpen ? '1px solid rgba(239, 68, 68, 0.55)' : '1px solid rgba(148, 163, 184, 0.22)',
            background: riskStripOpen ? 'rgba(239, 68, 68, 0.16)' : '#0f172a',
            color: riskStripOpen ? '#fca5a5' : '#cbd5e1',
            fontSize: '11.5px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <ShieldAlert size={13} color={riskStripOpen ? '#f87171' : '#f59e0b'} />
          <span>Risks &amp; Sources</span>
        </button>

        <div
          className="mobile-tab-switcher"
          style={{
            display: 'none',
            alignItems: 'center',
            background: '#0a101d',
            border: '1px solid rgba(148, 163, 184, 0.24)',
            borderRadius: 8,
            padding: '2px',
          }}
        >
          <button onClick={() => setMobileTab('plumbing')} style={mTab(mobileTab === 'plumbing', '#fde68a', 'rgba(245,158,11,0.22)')}>
            <Layers size={13} />
            <span>Plumbing</span>
          </button>
          <button onClick={() => setMobileTab('map')} style={mTab(mobileTab === 'map', '#67e8f9', 'rgba(6,182,212,0.22)')}>
            <MapIcon size={13} />
            <span>3D Map</span>
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 959px) {
          .mobile-tab-switcher { display: inline-flex !important; }
          .header-subtitle { display: none; }
        }
      `}</style>
    </header>
  );
};

function mTab(active: boolean, color: string, bg: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 10px',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    fontSize: '11.5px',
    fontWeight: 700,
    background: active ? bg : 'transparent',
    color: active ? color : '#94a3b8',
  };
}
