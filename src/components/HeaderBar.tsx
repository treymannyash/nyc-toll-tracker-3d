import React from 'react';
import { Zap, Layers, Map as MapIcon, ShieldAlert, DollarSign, Scale } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { getYearData } from '../data/nycTollData';

export const HeaderBar: React.FC = () => {
  const {
    selectedYear,
    viewMode,
    setViewMode,
    triggerTollPulse,
    pulseCount,
    mobileTab,
    setMobileTab,
    riskStripOpen,
    setRiskStripOpen,
  } = useTollStore();

  const yearData = getYearData(selectedYear);

  return (
    <header
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '10px 14px',
        background: 'linear-gradient(180deg, #0d1424 0%, #080d17 100%)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
        zIndex: 30,
        flexShrink: 0,
      }}
    >
      {/* Brand + Thesis */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(239,68,68,0.18))',
            border: '1px solid rgba(245,158,11,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fbbf24',
            flexShrink: 0,
          }}
        >
          <DollarSign size={18} strokeWidth={2.5} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1
              style={{
                margin: 0,
                fontSize: '15px',
                fontWeight: 800,
                letterSpacing: '0.03em',
                color: '#f8fafc',
                whiteSpace: 'nowrap',
              }}
            >
              NYC TOLL TRACKER 3D
            </h1>
            <span
              className="font-mono-num"
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 4,
                background: 'rgba(16, 185, 129, 0.14)',
                color: '#34d399',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                letterSpacing: '0.04em',
              }}
            >
              NY PAL § 553-j
            </span>
          </div>
          <p
            style={{
              margin: '1px 0 0',
              fontSize: '11px',
              color: '#94a3b8',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '420px',
            }}
          >
            How your <strong style={{ color: '#fbbf24' }}>${yearData.tollRate}</strong> toll backs <strong style={{ color: '#f87171' }}>$15B</strong> in TBTA debt across 5 boroughs
          </p>
        </div>
      </div>

      {/* Primary Action + Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {/* Opening Hook CTA: Cross 60th St ($9/$12/$15) */}
        <button
          onClick={triggerTollPulse}
          className="toll-cta-pulse"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '8px 14px',
            borderRadius: 8,
            border: '1px solid rgba(251, 191, 36, 0.75)',
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: '#070b12',
            fontWeight: 800,
            fontSize: '12.5px',
            cursor: 'pointer',
            letterSpacing: '0.01em',
            boxShadow: '0 4px 16px rgba(245, 158, 11, 0.32)',
            transition: 'transform 0.12s ease',
          }}
          title="Fire an animated toll payment through the 60th St Cordon and TBTA Lockbox plumbing"
        >
          <Zap size={15} fill="#070b12" />
          <span>Cross 60th St (${yearData.tollRate})</span>
          {pulseCount > 0 && (
            <span
              className="font-mono-num"
              style={{
                fontSize: '10px',
                padding: '1px 5px',
                borderRadius: 999,
                background: 'rgba(7, 11, 18, 0.25)',
                color: '#070b12',
                fontWeight: 700,
              }}
            >
              ×{pulseCount}
            </span>
          )}
        </button>

        {/* Reality Check #1: Cash vs Debt Segmented Toggle */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#0a101d',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: 8,
            padding: '2px',
          }}
        >
          <button
            onClick={() => setViewMode('debt')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: '11.5px',
              fontWeight: 700,
              background: viewMode === 'debt' ? 'rgba(239, 68, 68, 0.22)' : 'transparent',
              color: viewMode === 'debt' ? '#fca5a5' : '#94a3b8',
              boxShadow: viewMode === 'debt' ? 'inset 0 0 0 1px rgba(239, 68, 68, 0.45)' : 'none',
            }}
          >
            <Scale size={13} />
            <span>Debt-Leverage ($15B)</span>
          </button>
          <button
            onClick={() => setViewMode('cash')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: '11.5px',
              fontWeight: 700,
              background: viewMode === 'cash' ? 'rgba(16, 185, 129, 0.22)' : 'transparent',
              color: viewMode === 'cash' ? '#6ee7b7' : '#94a3b8',
              boxShadow: viewMode === 'cash' ? 'inset 0 0 0 1px rgba(16, 185, 129, 0.45)' : 'none',
            }}
          >
            <DollarSign size={13} />
            <span>Cash Reality (Yr 1)</span>
          </button>
        </div>

        {/* Legal & Fiscal Risk Drawer Button */}
        <button
          onClick={() => setRiskStripOpen(!riskStripOpen)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 10px',
            borderRadius: 8,
            border: riskStripOpen
              ? '1px solid rgba(239, 68, 68, 0.55)'
              : '1px solid rgba(148, 163, 184, 0.22)',
            background: riskStripOpen ? 'rgba(239, 68, 68, 0.16)' : '#0f172a',
            color: riskStripOpen ? '#fca5a5' : '#cbd5e1',
            fontSize: '11.5px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <ShieldAlert size={13} color={riskStripOpen ? '#f87171' : '#f59e0b'} />
          <span>Risks & Impact</span>
        </button>

        {/* Mobile Tab Switcher (hidden on desktop via inline media style helper) */}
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
          <button
            onClick={() => setMobileTab('plumbing')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: '11.5px',
              fontWeight: 700,
              background: mobileTab === 'plumbing' ? 'rgba(245, 158, 11, 0.22)' : 'transparent',
              color: mobileTab === 'plumbing' ? '#fde68a' : '#94a3b8',
            }}
          >
            <Layers size={13} />
            <span>Money Plumbing</span>
          </button>
          <button
            onClick={() => setMobileTab('map')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: '11.5px',
              fontWeight: 700,
              background: mobileTab === 'map' ? 'rgba(6, 182, 212, 0.22)' : 'transparent',
              color: mobileTab === 'map' ? '#67e8f9' : '#94a3b8',
            }}
          >
            <MapIcon size={13} />
            <span>3D Map</span>
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 959px) {
          .mobile-tab-switcher {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
};
