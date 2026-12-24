import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SubwayBullet, SubwayBullets } from './SubwayBullet';

/* ---------------- Track Record tab ---------------- */

interface ProjectRecord {
  id: string;
  name: string;
  scope: string;
  planLabel: string;
  planText: string;
  actualLabel: string;
  actualText: string;
  /** Cost bars in $B; omitted for schedule-only cards. */
  planCostB?: number;
  actualCostB?: number;
  badge: string;
  lines?: string[];
  note: React.ReactNode;
}

const PROJECTS: ProjectRecord[] = [
  {
    id: 'esa',
    name: 'East Side Access',
    scope: 'Grand Central Madison',
    planLabel: 'Original Plan (1999)',
    planText: '$4.3B · Nov 2009',
    actualLabel: 'Actual Delivery',
    actualText: '$11.1B · Jan 2023',
    planCostB: 4.3,
    actualCostB: 11.1,
    badge: '+$6.8B (+158%) · 13+ yrs late',
    note: <>Took 20+ years and 2.5× the promised budget to bring LIRR trains into Grand Central.</>,
  },
  {
    id: 'sas1',
    lines: ['Q'],
    name: 'Second Ave Subway — Phase 1',
    scope: '1.68 mi, 3 stations',
    planLabel: 'Original Plan (2004)',
    planText: '$3.8B · 2011',
    actualLabel: 'Actual Delivery',
    actualText: '$4.5B ($3.93B/mi in 2025 $) · Jan 2017',
    planCostB: 3.8,
    actualCostB: 4.5,
    badge: '+$700M (+18%) · 5+ yrs late',
    note: <>Most expensive subway stretch ever completed at the time; 77% of hard construction went to oversized stations.</>,
  },
  {
    id: 'sas2',
    lines: ['Q'],
    name: 'Second Ave Subway — Phase 2',
    scope: '1.7 mi, 96th–125th St',
    planLabel: 'Earlier Estimate (2016)',
    planText: '$6.0B · 2027–29',
    actualLabel: 'Current Status (Dec 2026)',
    actualText: '$6.97B capital / $7.70B w/ financing ($4.31B/mi) · Fall 2032',
    planCostB: 6.0,
    actualCostB: 7.7,
    badge: '+$1.7B · Still 6 yrs out',
    note: <>Backed by <strong style={{ color: '#FCCC0A' }}>$3B</strong> from your congestion tolls; federal oversight warned in Aug 2026 of early utility-relocation delays.</>,
  },
  {
    id: 'fulton',
    lines: ['A', 'C'],
    name: 'Fulton Center',
    scope: '1 Lower Manhattan station hub',
    planLabel: 'Original Plan',
    planText: '$750M · 2007',
    actualLabel: 'Actual Delivery',
    actualText: '$1.4B · Nov 2014',
    planCostB: 0.75,
    actualCostB: 1.4,
    badge: '+$650M (+87%) · 7 yrs late',
    note: <>Nearly doubled its budget and opened seven years late for a single station complex.</>,
  },
  {
    id: 'cbtc',
    lines: ['A', 'C', 'E', 'F'],
    name: 'CBTC Subway Signals',
    scope: '8th Ave A/C/E & Queens Blvd E/F',
    planLabel: 'Original Contract Targets',
    planText: '8th Ave Jan 2025 · Queens Blvd Jul 2026',
    actualLabel: 'Current IEC Forecast (Nov 2026)',
    actualText: 'Both Jan 2029 (G Line +14 mos, TBD)',
    badge: '2.5–4 yrs late · Systemwide: 2050',
    note: <>Replacing 1930s signals is running years behind; the Dec 2026 $2.4B 6th Ave contract isn't expected to turn on until ~2034.</>,
  },
];

const SOURCES: { title: string; detail: string }[] = [
  {
    title: 'NYS Comptroller (2013), East Side Access',
    detail: 'Audit of East Side Access cost growth and schedule slips against the original 1999 plan ($4.3B, Nov 2009).',
  },
  {
    title: 'MTA / FTA disclosures (Aug–Dec 2026)',
    detail: 'Second Ave Subway Phase 2 revised cost ($6.97B capital, $7.70B with $731M financing), Fall 2032 target, and federal oversight notes on utility-relocation delays.',
  },
  {
    title: 'Independent Engineering Consultant (IEC) report, Nov 2026',
    detail: 'CBTC forecasts for 8th Ave and Queens Blvd (both Jan 2029) and the G Line (+14 months, TBD).',
  },
  {
    title: 'MTA future needs assessment, Nov 2026',
    detail: 'Plan to extend CBTC across the subway network by 2050; only the L (2009) and 7 (2019) lines have full CBTC today.',
  },
  {
    title: 'Gothamist / US DOT reporting on MTA operating budget',
    detail: 'About $3.2B, or 14%, of the $22.8B 2026 operating budget goes to debt service.',
  },
];

const card: React.CSSProperties = {
  background: '#121214',
  borderTop: '2px solid #FFFFFF',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  borderRadius: 4,
  padding: '13px 14px',
};

const CostRow: React.FC<{ label: string; text: string; value?: number; max?: number; color: string }> = ({ label, text, value, max, color }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', fontSize: '11px', marginBottom: 3 }}>
      <span style={{ color: '#A1A1AA', fontWeight: 600, whiteSpace: 'nowrap' }}>{label}</span>
      <span className="font-mono-num" style={{ color: '#FFFFFF', fontWeight: 700, textAlign: 'right' }}>{text}</span>
    </div>
    {value !== undefined && max !== undefined && (
      <div style={{ height: 8, background: 'rgba(255, 255, 255, 0.12)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${Math.max(3, (value / max) * 100)}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
    )}
  </div>
);

const ProjectCard: React.FC<{ p: ProjectRecord }> = ({ p }) => {
  const max = p.planCostB !== undefined && p.actualCostB !== undefined ? Math.max(p.planCostB, p.actualCostB) : undefined;
  return (
    <article style={{ ...card, padding: '12px 13px', display: 'flex', flexDirection: 'column', gap: 9 }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            {p.lines && <SubwayBullets lines={p.lines} />}
            <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 800, color: '#FFFFFF' }}>{p.name}</h3>
          </span>
          <span style={{ fontSize: '10.5px', color: '#A1A1AA' }}>{p.scope}</span>
        </div>
        <span
          className="font-mono-num"
          style={{
            alignSelf: 'flex-start',
            padding: '3px 8px',
            borderRadius: 2,
            background: 'rgba(238, 53, 46, 0.14)',
            border: '1px solid rgba(238, 53, 46, 0.35)',
            color: '#EE352E',
            fontSize: '11px',
            fontWeight: 800,
          }}
        >
          {p.badge}
        </span>
      </header>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <CostRow label={p.planLabel} text={p.planText} value={p.planCostB} max={max} color="#A7A9AC" />
        <CostRow label={p.actualLabel} text={p.actualText} value={p.actualCostB} max={max} color="#EE352E" />
      </div>
      <p style={{ margin: 0, fontSize: '11.5px', lineHeight: 1.5, color: '#D4D4D8' }}>{p.note}</p>
    </article>
  );
};

export const TrackRecordPanel: React.FC = () => {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  return (
    <>
      <p
        style={{
          margin: 0,
          padding: '11px 13px',
          borderRadius: 4,
          background: '#121214',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderLeft: '3px solid #EE352E',
          fontSize: '13.5px',
          lineHeight: 1.5,
          color: '#FFFFFF',
          fontWeight: 500,
        }}
      >
        History shows where big MTA promises land: years behind schedule, billions over budget, and{' '}
        <strong style={{ color: '#EE352E' }}>14% of the operating budget ($3.2B/yr)</strong> already eaten by debt payments—before the new{' '}
        <strong style={{ color: '#FCCC0A' }}>$15B</strong> toll bonds even ramp up.
      </p>

      <section style={card} aria-label="Operating debt drag and signal rollout">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          <div style={{ background: '#18181B', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 2, padding: '9px 10px' }}>
            <div className="font-mono-num" style={{ fontSize: '18px', fontWeight: 800, color: '#EE352E' }}>$3.2B/yr</div>
            <div style={{ fontSize: '11px', color: '#D4D4D8', lineHeight: 1.45, marginTop: 2 }}>
              <strong>14%</strong> of the <strong>$22.8B</strong> 2026 operating budget already goes to debt payments.
            </div>
          </div>
          <div style={{ background: '#18181B', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 2, padding: '9px 10px' }}>
            <div className="font-mono-num" style={{ fontSize: '18px', fontWeight: 800, color: '#FCCC0A' }}>2 lines</div>
            <div style={{ fontSize: '11px', color: '#D4D4D8', lineHeight: 1.45, marginTop: 2 }}>
              Only the <SubwayBullet line="L" size={15} /> (2009) and <SubwayBullet line="7" size={15} /> (2019) have full modern signals after 20+ years. The MTA's Nov 2026 plan runs to <strong>2050</strong>.
            </div>
          </div>
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '2px 2px -4px' }}>
        <h3 style={{ margin: 0, fontSize: '12.5px', fontWeight: 800, color: '#FFFFFF' }}>Projected vs. Reality</h3>
        <span style={{ display: 'inline-flex', gap: 10, fontSize: '10.5px', color: '#A1A1AA' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#A7A9AC' }} />Plan</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#EE352E' }} />Actual / current</span>
        </span>
      </div>

      {PROJECTS.map((p) => <ProjectCard key={p.id} p={p} />)}

      <section style={card}>
        <button
          onClick={() => setSourcesOpen(!sourcesOpen)}
          aria-expanded={sourcesOpen}
          className="pressable"
          style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
        >
          <span>Audit Details &amp; Sources</span>
          {sourcesOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {sourcesOpen && (
          <ul style={{ margin: '10px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SOURCES.map((s) => (
              <li key={s.title} style={{ fontSize: '11.5px', lineHeight: 1.5 }}>
                <div style={{ color: '#FFFFFF', fontWeight: 700 }}>{s.title}</div>
                <div style={{ color: '#A1A1AA' }}>{s.detail}</div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};
