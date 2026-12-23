import React, { useState } from 'react';
import { AlertOctagon, ChevronDown, ChevronUp, FileWarning, MapPin, X } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { DEBT_STACK, getBucketById } from '../data/nycTollData';

export const AuditReceiptCard: React.FC = () => {
  const { selectedBucketId, receiptOpen, setReceiptOpen, flyToCamera, setMobileTab } = useTollStore();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const bucket = getBucketById(selectedBucketId);
  if (!receiptOpen || !bucket) return null;

  return (
    <aside
      aria-label="Project receipt"
      style={{
        position: 'fixed',
        right: 16,
        bottom: 84,
        width: 'min(390px, calc(100vw - 24px))',
        maxHeight: 'calc(100dvh - 160px)',
        overflowY: 'auto',
        background: 'rgba(11, 17, 30, 0.96)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${bucket.color}88`,
        borderRadius: 12,
        boxShadow: '0 16px 48px rgba(0, 0, 0, 0.72)',
        zIndex: 45,
        padding: '13px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: bucket.color }} />
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>{bucket.plainName}</h3>
        </div>
        <button
          onClick={() => setReceiptOpen(false)}
          aria-label="Close receipt"
          style={{ background: 'rgba(148,163,184,0.12)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 6, color: '#cbd5e1', padding: 5, cursor: 'pointer', display: 'flex' }}
        >
          <X size={14} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
        <div style={tile}>
          <div style={tileLabel}>Share of $15B</div>
          <div className="font-mono-num" style={{ fontSize: '20px', fontWeight: 800, color: bucket.color }}>
            ${bucket.crzAllocationB.toFixed(0)}B
          </div>
        </div>
        <div style={tile}>
          <div style={tileLabel}>When it's done</div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#f1f5f9', marginTop: 4 }}>{bucket.plainWhen}</div>
        </div>
      </div>

      <div style={{ background: 'rgba(245, 158, 11, 0.11)', border: '1px solid rgba(245, 158, 11, 0.38)', borderRadius: 8, padding: '8px 10px', display: 'flex', gap: '8px' }}>
        <FileWarning size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#fde68a' }}>No Toll Receipt Ledger</div>
          <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: '#e2e8f0', lineHeight: 1.42 }}>
            The MTA marks projects "Enabled by Congestion Pricing," but toll money is pooled to pay back borrowing. No public record ties your toll to this project.
          </p>
        </div>
      </div>

      <div style={{ background: 'rgba(239, 68, 68, 0.09)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 8, padding: '8px 10px', display: 'flex', gap: '8px' }}>
        <AlertOctagon size={16} color="#f87171" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#fca5a5' }}>Red flag</div>
          <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: '#fecaca', lineHeight: 1.42 }}>{bucket.plainFlag}</p>
        </div>
      </div>

      <button
        onClick={() => setDetailsOpen(!detailsOpen)}
        aria-expanded={detailsOpen}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '7px 10px',
          borderRadius: 7,
          border: '1px solid rgba(148,163,184,0.22)',
          background: '#0a101d',
          color: '#cbd5e1',
          fontSize: '11.5px',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        <span>{detailsOpen ? 'Hide' : 'Show'} Audit &amp; Bond Details</span>
        {detailsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {detailsOpen && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', color: '#cbd5e1', lineHeight: 1.45 }}>
          <div>
            <strong style={{ color: '#f8fafc' }}>{bucket.name}</strong> · {bucket.totalProjectBudget}
            <div style={{ color: '#94a3b8' }}>{bucket.lockboxShare} · Agency: {bucket.agency}</div>
          </div>
          <ul style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {bucket.verifiedFigures.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
            {bucket.procurementRedFlags.map((f, i) => (
              <li key={'r' + i} style={{ color: '#fecaca' }}>{f}</li>
            ))}
          </ul>
          <p style={{ margin: 0, color: '#94a3b8' }}>{bucket.noLedgerNote}</p>
          <div style={{ borderTop: '1px solid rgba(148,163,184,0.14)', paddingTop: 7, color: '#94a3b8' }}>
            <div><strong style={{ color: '#cbd5e1' }}>Law:</strong> NY PAL § 553-j locks net toll revenue for capital (80% NYCT / 10% LIRR / 10% Metro-North).</div>
            <div style={{ marginTop: 3 }}>
              <strong style={{ color: '#cbd5e1' }}>Short-term bridge loans ($1.75B):</strong>{' '}
              {DEBT_STACK.bridgeNotes.map((n) => `$${n.amountM}M ${n.name}`).join(' · ')}.
            </div>
            <div style={{ marginTop: 3 }}><strong style={{ color: '#cbd5e1' }}>Long-term:</strong> {DEBT_STACK.longTermNote}</div>
            <div style={{ marginTop: 3 }}>
              <strong style={{ color: '#cbd5e1' }}>Dec 2026 CPOC:</strong> ${DEBT_STACK.cpocSecuredDec2026M.toLocaleString()}M secured.
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <button
          onClick={() => {
            flyToCamera(bucket.camera);
            setMobileTab('map');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 10px',
            borderRadius: 7,
            border: `1px solid ${bucket.color}88`,
            background: `${bucket.color}22`,
            color: '#f8fafc',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <MapPin size={12} />
          <span>Show on 3D Map</span>
        </button>
      </div>
    </aside>
  );
};

const tile: React.CSSProperties = {
  background: '#080d17',
  border: '1px solid rgba(148,163,184,0.14)',
  borderRadius: 8,
  padding: '7px 9px',
};
const tileLabel: React.CSSProperties = {
  fontSize: '10px',
  color: '#94a3b8',
  fontWeight: 600,
};
