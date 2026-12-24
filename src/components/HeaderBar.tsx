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
        background: '#0A0A0B',
        borderBottom: '1px solid rgba(255, 255, 255, 0.16)',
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
            letterSpacing: '-0.025em',
            color: '#FFFFFF',
            whiteSpace: 'nowrap',
          }}
        >
          MTA RECEIPTS
        </h1>
        <span className="header-subtitle" style={{ fontSize: '12px', color: '#A1A1AA', whiteSpace: 'nowrap' }}>
          Where your <strong style={{ color: '#FCCC0A' }}>${yearData.tollRate}</strong> NYC toll actually goes
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <button
          onClick={triggerTollPulse}
          className="pressable"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 13px',
            borderRadius: 4,
            border: '1px solid #FCCC0A',
            background: '#FCCC0A',
            color: '#0A0A0B',
            fontWeight: 800,
            fontSize: '12.5px',
            cursor: 'pointer',
          }}
          title="Send a toll payment through the map and the money diagram"
        >
          <Zap size={14} fill="#0A0A0B" />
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
            borderRadius: 4,
            border: riskStripOpen ? '1px solid rgba(238, 53, 46, 0.55)' : '1px solid rgba(255, 255, 255, 0.22)',
            background: riskStripOpen ? 'rgba(238, 53, 46, 0.16)' : 'transparent',
            color: riskStripOpen ? '#EE352E' : '#D4D4D8',
            fontSize: '11.5px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <ShieldAlert size={13} color={riskStripOpen ? '#EE352E' : '#FCCC0A'} />
          <span>Risks &amp; Sources</span>
        </button>

        <div
          className="mobile-tab-switcher"
          style={{
            display: 'none',
            alignItems: 'center',
            background: '#18181B',
            border: '1px solid rgba(255, 255, 255, 0.24)',
            borderRadius: 4,
            padding: '2px',
          }}
        >
          <button onClick={() => setMobileTab('plumbing')} style={mTab(mobileTab === 'plumbing', '#0A0A0B', '#FCCC0A')}>
            <Layers size={13} />
            <span>Plumbing</span>
          </button>
          <button onClick={() => setMobileTab('map')} style={mTab(mobileTab === 'map', '#0A0A0B', '#FCCC0A')}>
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
    borderRadius: 2,
    border: 'none',
    cursor: 'pointer',
    fontSize: '11.5px',
    fontWeight: 700,
    background: active ? bg : 'transparent',
    color: active ? color : '#A1A1AA',
  };
}
