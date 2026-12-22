import React from 'react';
import { AlertOctagon, Building2, Calendar, FileWarning, MapPin, X } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { DEBT_STACK, getBucketById } from '../data/nycTollData';

export const AuditReceiptCard: React.FC = () => {
  const { selectedBucketId, receiptOpen, setReceiptOpen, flyToCamera, setMobileTab } =
    useTollStore();

  const bucket = getBucketById(selectedBucketId);
  if (!receiptOpen || !bucket) return null;

  return (
    <aside
      aria-label="Project Audit Receipt Card"
      style={{
        position: 'fixed',
        right: 16,
        bottom: 92,
        width: 'min(410px, calc(100vw - 24px))',
        maxHeight: 'calc(100dvh - 170px)',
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
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: 3 }}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: bucket.color,
              }}
            />
            <span
              className="font-mono-num"
              style={{
                fontSize: '10px',
                fontWeight: 800,
                color: bucket.color,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              AUDIT RECEIPT · REALITY CHECK #3
            </span>
          </div>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
            {bucket.name}
          </h3>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: 2 }}>
            {bucket.lockboxShare}
          </div>
        </div>
        <button
          onClick={() => setReceiptOpen(false)}
          aria-label="Close Audit Receipt"
          style={{
            background: 'rgba(148,163,184,0.12)',
            border: '1px solid rgba(148,163,184,0.2)',
            borderRadius: 6,
            color: '#cbd5e1',
            padding: 5,
            cursor: 'pointer',
            display: 'flex',
          }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Key Figures Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
        <div
          style={{
            background: '#080d17',
            border: '1px solid rgba(148,163,184,0.14)',
            borderRadius: 8,
            padding: '7px 9px',
          }}
        >
          <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
            CRZ Bond Allocation
          </div>
          <div className="font-mono-num" style={{ fontSize: '16px', fontWeight: 800, color: bucket.color }}>
            ${bucket.crzAllocationB.toFixed(1)}B
          </div>
          <div style={{ fontSize: '10px', color: '#94a3b8' }}>
            of $15.0B TBTA promise
          </div>
        </div>
        <div
          style={{
            background: '#080d17',
            border: '1px solid rgba(148,163,184,0.14)',
            borderRadius: 8,
            padding: '7px 9px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '9.5px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
            <Calendar size={10} />
            <span>Target Timeline</span>
          </div>
          <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#f1f5f9', marginTop: 3 }}>
            {bucket.timeline}
          </div>
          <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: 1 }}>
            {bucket.totalProjectBudget}
          </div>
        </div>
      </div>

      {/* Warning Banner: "Enabled by" Tag / No Project-Level Toll Ledger */}
      <div
        style={{
          background: 'rgba(245, 158, 11, 0.11)',
          border: '1px solid rgba(245, 158, 11, 0.38)',
          borderRadius: 8,
          padding: '8px 10px',
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-start',
        }}
      >
        <FileWarning size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#fde68a', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            &ldquo;Enabled by&rdquo; Tag · No Project-Level Toll Ledger
          </div>
          <p style={{ margin: '3px 0 0', fontSize: '11px', color: '#e2e8f0', lineHeight: 1.42 }}>
            {bucket.noLedgerNote}
          </p>
        </div>
      </div>

      {/* Verified Figures */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '10px', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
          <Building2 size={12} />
          <span>Verified Figures &amp; CPOC Context</span>
        </div>
        <ul style={{ margin: 0, paddingLeft: 16, fontSize: '11.5px', color: '#cbd5e1', lineHeight: 1.45, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {bucket.verifiedFigures.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
          <li style={{ color: '#94a3b8' }}>
            Systemwide milestone: <strong style={{ color: '#e2e8f0' }}>${DEBT_STACK.cpocSecuredDec2026M.toLocaleString()}M</strong> secured in Dec 2026 CPOC.
          </li>
        </ul>
      </div>

      {/* Procurement & Overhead Red Flags */}
      <div
        style={{
          background: 'rgba(239, 68, 68, 0.09)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 8,
          padding: '8px 10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '10px', fontWeight: 800, color: '#fca5a5', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
          <AlertOctagon size={12} />
          <span>Procurement &amp; Overhead Red Flags</span>
        </div>
        <ul style={{ margin: 0, paddingLeft: 16, fontSize: '11px', color: '#fecaca', lineHeight: 1.42, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {bucket.procurementRedFlags.map((flag, i) => (
            <li key={i}>{flag}</li>
          ))}
        </ul>
      </div>

      {/* Footer Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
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
          <span>Fly 3D Map Here</span>
        </button>
        <span className="font-mono-num" style={{ fontSize: '10px', color: '#64748b' }}>
          Agency: {bucket.agency}
        </span>
      </div>
    </aside>
  );
};
