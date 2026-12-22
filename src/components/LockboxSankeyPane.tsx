import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sankey, sankeyLinkHorizontal, SankeyGraph } from 'd3-sankey';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Gauge,
  Globe,
  Lock,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import {
  BucketId,
  CAPITAL_BUCKETS,
  DEBT_STACK,
  INTERNATIONAL_PEERS,
  NYU_TCP_MULTIPLIERS,
  VENDORS,
  getYearData,
} from '../data/nycTollData';

interface SNodeExtra {
  id: string;
  label: string;
  sublabel: string;
  color: string;
  bucketId?: BucketId;
  stage: number;
}

interface SLinkExtra {
  id: string;
  color: string;
  bucketId?: BucketId;
  isOpex?: boolean;
}

interface ActiveParticle {
  id: number;
  linkIndex: number;
  progress: number;
  speed: number;
  color: string;
  radius: number;
}

export const LockboxSankeyPane: React.FC = () => {
  const {
    selectedYear,
    viewMode,
    selectedBucketId,
    hoveredBucketId,
    selectBucket,
    setHoveredBucket,
    peerIndex,
    setPeerIndex,
    showReachRing,
    setShowReachRing,
    lastPulseAt,
    setMobileTab,
  } = useTollStore();

  const yearData = getYearData(selectedYear);
  const selectedPeer = INTERNATIONAL_PEERS[peerIndex] ?? INTERNATIONAL_PEERS[1];
  const nycPeer = INTERNATIONAL_PEERS[0];

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [svgWidth, setSvgWidth] = useState(540);
  const svgHeight = 355;

  // Track SVG link path elements so animated particles follow exact cubic curves
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [particles, setParticles] = useState<
    { x: number; y: number; color: string; r: number }[]
  >([]);
  const activeParticlesRef = useRef<ActiveParticle[]>([]);
  const particleIdRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(320, Math.floor(entry.contentRect.width));
        setSvgWidth(w);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build D3-Sankey layout dynamically reacting to selectedYear and viewMode
  const graph = useMemo(() => {
    const gross = yearData.grossM;
    const transcoreVal = +(yearData.opexM * VENDORS[0].shareOfOpex).toFixed(1);
    const conduentVal = +(yearData.opexM * VENDORS[1].shareOfOpex).toFixed(1);
    const net = yearData.netM;

    // Scale output flows smoothly so Sankey proportions stay readable in both Cash and Debt modes
    const lockboxOutTotal = net;
    const nyctOut = +(lockboxOutTotal * 0.8).toFixed(1);
    const lirrOut = +(lockboxOutTotal * 0.1).toFixed(1);
    const mnrOut = +(lockboxOutTotal * 0.1).toFixed(1);

    // Split into 5 capital buckets (proportional to $15B CRZ program: 5, 3, 3, 2, 2)
    // NYCT (80%) feeds SGR (3.5/15), SAS Ph2 (3/15), CBTC (3/15), ADA (2/15), Buses (0.5/15)
    // LIRR (10%) feeds SGR (0.75/15) + Railcars (0.75/15)
    // MNR (10%) feeds SGR (0.75/15) + Railcars (0.75/15)
    const unit = lockboxOutTotal / 15;

    const nodes: SNodeExtra[] = [
      {
        id: 'gross',
        label: `60th St Tolls ($${yearData.tollRate})`,
        sublabel: `$${gross.toFixed(1)}M gross`,
        color: '#f59e0b',
        stage: 0,
      },
      {
        id: 'transcore',
        label: 'TransCore LP',
        sublabel: '$507.24M roadside',
        color: '#f97316',
        stage: 1,
      },
      {
        id: 'conduent',
        label: 'Conduent CSC',
        sublabel: '~$488M E-ZPass/TBM',
        color: '#fb923c',
        stage: 1,
      },
      {
        id: 'tank',
        label: viewMode === 'debt' ? 'TBTA Debt Tank' : 'Bridge Collateral',
        sublabel:
          viewMode === 'debt'
            ? `$${net.toFixed(0)}M → $15B Bonds`
            : `$${net.toFixed(0)}M → $1.75B Notes`,
        color: viewMode === 'debt' ? '#ef4444' : '#10b981',
        stage: 1,
      },
      {
        id: 'nyct',
        label: 'NYCT (80%)',
        sublabel: 'NY PAL § 553-j',
        color: '#06b6d4',
        stage: 2,
      },
      {
        id: 'lirr',
        label: 'LIRR (10%)',
        sublabel: 'Commuter Rail',
        color: '#38bdf8',
        stage: 2,
      },
      {
        id: 'mnr',
        label: 'Metro-North (10%)',
        sublabel: 'Commuter Rail',
        color: '#60a5fa',
        stage: 2,
      },
      ...CAPITAL_BUCKETS.map((b) => ({
        id: b.id,
        label: b.shortName,
        sublabel:
          viewMode === 'debt'
            ? `$${b.crzAllocationB.toFixed(0)}B Bonded`
            : `~$${b.cashYr1AllocatedM}M Borrowed`,
        color: b.color,
        bucketId: b.id,
        stage: 3,
      })),
    ];

    const idx = (id: string) => nodes.findIndex((n) => n.id === id);

    const links = [
      { source: idx('gross'), target: idx('transcore'), value: transcoreVal, id: 'g-tc', color: '#f97316', isOpex: true },
      { source: idx('gross'), target: idx('conduent'), value: conduentVal, id: 'g-cd', color: '#fb923c', isOpex: true },
      { source: idx('gross'), target: idx('tank'), value: net, id: 'g-tank', color: '#f59e0b' },

      { source: idx('tank'), target: idx('nyct'), value: nyctOut, id: 't-nyct', color: '#06b6d4' },
      { source: idx('tank'), target: idx('lirr'), value: lirrOut, id: 't-lirr', color: '#38bdf8' },
      { source: idx('tank'), target: idx('mnr'), value: mnrOut, id: 't-mnr', color: '#60a5fa' },

      // NYCT -> 5 buckets
      { source: idx('nyct'), target: idx('sgr'), value: +(unit * 3.5).toFixed(1), id: 'nyct-sgr', color: '#38bdf8', bucketId: 'sgr' as BucketId },
      { source: idx('nyct'), target: idx('sas2'), value: +(unit * 3.0).toFixed(1), id: 'nyct-sas2', color: '#ef4444', bucketId: 'sas2' as BucketId },
      { source: idx('nyct'), target: idx('cbtc'), value: +(unit * 3.0).toFixed(1), id: 'nyct-cbtc', color: '#10b981', bucketId: 'cbtc' as BucketId },
      { source: idx('nyct'), target: idx('ada'), value: +(unit * 2.0).toFixed(1), id: 'nyct-ada', color: '#a855f7', bucketId: 'ada' as BucketId },
      { source: idx('nyct'), target: idx('rolling'), value: +(unit * 0.5).toFixed(1), id: 'nyct-roll', color: '#f59e0b', bucketId: 'rolling' as BucketId },

      // LIRR -> SGR & Railcars
      { source: idx('lirr'), target: idx('sgr'), value: +(unit * 0.75).toFixed(1), id: 'lirr-sgr', color: '#38bdf8', bucketId: 'sgr' as BucketId },
      { source: idx('lirr'), target: idx('rolling'), value: +(unit * 0.75).toFixed(1), id: 'lirr-roll', color: '#f59e0b', bucketId: 'rolling' as BucketId },

      // Metro-North -> SGR & Railcars
      { source: idx('mnr'), target: idx('sgr'), value: +(unit * 0.75).toFixed(1), id: 'mnr-sgr', color: '#38bdf8', bucketId: 'sgr' as BucketId },
      { source: idx('mnr'), target: idx('rolling'), value: +(unit * 0.75).toFixed(1), id: 'mnr-roll', color: '#f59e0b', bucketId: 'rolling' as BucketId },
    ];

    const generator = sankey<SNodeExtra, SLinkExtra>()
      .nodeWidth(12)
      .nodePadding(13)
      .extent([
        [8, 16],
        [Math.max(300, svgWidth - 115), svgHeight - 16],
      ]);

    return generator({
      nodes: nodes.map((n) => ({ ...n })),
      links: links.map((l) => ({ ...l })),
    }) as SankeyGraph<SNodeExtra, SLinkExtra>;
  }, [svgWidth, yearData, viewMode]);

  // Spawn burst of particles whenever user clicks "Cross 60th St ($9)"
  useEffect(() => {
    if (!lastPulseAt) return;
    const burst: ActiveParticle[] = [];
    // Wave 1: Gross -> Vendors & Debt Tank
    [0, 1, 2, 2, 2].forEach((linkIndex, i) => {
      burst.push({
        id: ++particleIdRef.current,
        linkIndex,
        progress: -i * 0.08,
        speed: 0.022 + Math.random() * 0.008,
        color: linkIndex < 2 ? '#fb923c' : '#fbbf24',
        radius: linkIndex === 2 ? 5.5 : 4,
      });
    });
    // Wave 2: Tank -> NYCT / LIRR / MNR
    [3, 3, 4, 5].forEach((linkIndex, i) => {
      burst.push({
        id: ++particleIdRef.current,
        linkIndex,
        progress: -0.45 - i * 0.07,
        speed: 0.022,
        color: '#34d399',
        radius: 4.5,
      });
    });
    // Wave 3: Lockbox -> 5 Capital Buckets
    [6, 7, 8, 9, 10, 11, 12, 13, 14].forEach((linkIndex, i) => {
      const link = graph.links[linkIndex];
      burst.push({
        id: ++particleIdRef.current,
        linkIndex,
        progress: -0.92 - (i % 5) * 0.06,
        speed: 0.021,
        color: link?.color ?? '#38bdf8',
        radius: 4.2,
      });
    });
    activeParticlesRef.current = [...activeParticlesRef.current.slice(-40), ...burst];
  }, [lastPulseAt, graph.links]);

  // Ambient + triggered particle animation loop
  useEffect(() => {
    let rafId = 0;
    let frame = 0;

    const tick = () => {
      frame++;
      // Spawn subtle ambient particle every ~28 frames
      if (frame % 28 === 0 && activeParticlesRef.current.length < 24) {
        const linkIndex = Math.floor(Math.random() * graph.links.length);
        const link = graph.links[linkIndex];
        activeParticlesRef.current.push({
          id: ++particleIdRef.current,
          linkIndex,
          progress: 0,
          speed: 0.009 + Math.random() * 0.006,
          color: link?.color ?? '#fbbf24',
          radius: 3,
        });
      }

      const nextList: ActiveParticle[] = [];
      const rendered: { x: number; y: number; color: string; r: number }[] = [];

      for (const p of activeParticlesRef.current) {
        p.progress += p.speed;
        if (p.progress > 1) continue;
        nextList.push(p);
        if (p.progress < 0) continue;
        const pathEl = pathRefs.current[p.linkIndex];
        if (!pathEl) continue;
        const len = pathEl.getTotalLength();
        const pt = pathEl.getPointAtLength(len * p.progress);
        rendered.push({ x: pt.x, y: pt.y, color: p.color, r: p.radius });
      }

      activeParticlesRef.current = nextList;
      setParticles(rendered);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [graph.links]);

  const linkPathGen = useMemo(() => sankeyLinkHorizontal(), []);

  const leverageRatio = (15000 / yearData.netM).toFixed(1);
  const ratioVsNyc = (selectedPeer.milesFor15B / nycPeer.milesFor15B).toFixed(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Live KPI Telemetry Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '8px',
        }}
      >
        <div className="kpi-box" style={kpiBoxStyle}>
          <span style={kpiLabelStyle}>GROSS ({yearData.year})</span>
          <span className="font-mono-num" style={{ fontSize: '15px', fontWeight: 800, color: '#fbbf24' }}>
            ${yearData.grossM.toFixed(1)}M
          </span>
          <span style={kpiSubStyle}>{yearData.isActual ? 'Verified' : 'Projected'}</span>
        </div>
        <div className="kpi-box" style={kpiBoxStyle}>
          <span style={kpiLabelStyle}>VENDOR OPEX</span>
          <span className="font-mono-num" style={{ fontSize: '15px', fontWeight: 800, color: '#fb923c' }}>
            {yearData.opexPct.toFixed(1)}%
          </span>
          <span style={kpiSubStyle}>${yearData.opexMonthlyM.toFixed(1)}M/mo</span>
        </div>
        <div className="kpi-box" style={kpiBoxStyle}>
          <span style={kpiLabelStyle}>NET LOCKBOX</span>
          <span className="font-mono-num" style={{ fontSize: '15px', fontWeight: 800, color: '#34d399' }}>
            ${yearData.netM.toFixed(1)}M
          </span>
          <span style={kpiSubStyle}>Cum. ${yearData.cumulativeNetB.toFixed(2)}B</span>
        </div>
        <div className="kpi-box" style={kpiBoxStyle}>
          <span style={kpiLabelStyle}>{viewMode === 'debt' ? 'DEBT LEVERAGE' : 'BRIDGE STACK'}</span>
          <span
            className="font-mono-num"
            style={{
              fontSize: '15px',
              fontWeight: 800,
              color: viewMode === 'debt' ? '#f87171' : '#38bdf8',
            }}
          >
            {viewMode === 'debt' ? `${leverageRatio}×` : '$1.75B'}
          </span>
          <span style={kpiSubStyle}>
            {viewMode === 'debt' ? 'Backs $15B' : '~$496M spent'}
          </span>
        </div>
      </div>

      {/* Concept B: D3-Sankey Hydraulic Plumbing Card */}
      <section style={cardStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '6px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Lock size={14} color="#10b981" />
            <h2 style={cardTitleStyle}>LOCKBOX PRESSURE CHAMBER · D3-SANKEY</h2>
          </div>
          <span
            style={{
              fontSize: '10.5px',
              color: '#94a3b8',
              background: 'rgba(15, 23, 42, 0.8)',
              padding: '2px 8px',
              borderRadius: 999,
              border: '1px solid rgba(148,163,184,0.18)',
            }}
          >
            Click any capital bucket to audit &amp; fly 3D map
          </span>
        </div>

        {/* Stage Column Headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.15fr 1fr 1.15fr',
            fontSize: '9.5px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: '#64748b',
            textTransform: 'uppercase',
            padding: '0 6px 2px',
          }}
        >
          <span>1. Toll Intake</span>
          <span>2. Opex &amp; Debt Tank</span>
          <span>3. § 553-j Split</span>
          <span style={{ textAlign: 'right' }}>4. 5 Capital Buckets</span>
        </div>

        <div ref={containerRef} style={{ width: '100%', position: 'relative' }}>
          <svg
            width={svgWidth}
            height={svgHeight}
            style={{ display: 'block', overflow: 'visible' }}
          >
            <defs>
              <filter id="glow-particle" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Sankey Links */}
            <g fill="none">
              {graph.links.map((link, i) => {
                const d = linkPathGen(link) ?? '';
                const isSelected =
                  selectedBucketId !== null && link.bucketId === selectedBucketId;
                const isHovered =
                  hoveredBucketId !== null && link.bucketId === hoveredBucketId;
                const isDimmed =
                  selectedBucketId !== null &&
                  link.bucketId !== undefined &&
                  link.bucketId !== selectedBucketId;

                return (
                  <path
                    key={link.id}
                    ref={(el) => {
                      pathRefs.current[i] = el;
                    }}
                    d={d}
                    stroke={link.color}
                    strokeWidth={Math.max(2, link.width ?? 2)}
                    strokeOpacity={
                      isSelected || isHovered ? 0.72 : isDimmed ? 0.1 : 0.28
                    }
                    style={{
                      cursor: link.bucketId ? 'pointer' : 'default',
                      transition: 'stroke-opacity 0.2s ease',
                    }}
                    onMouseEnter={() => {
                      if (link.bucketId) setHoveredBucket(link.bucketId);
                    }}
                    onMouseLeave={() => setHoveredBucket(null)}
                    onClick={() => {
                      if (link.bucketId) {
                        selectBucket(link.bucketId, true);
                      }
                    }}
                  />
                );
              })}
            </g>

            {/* Animated Toll Particles along exact SVG paths */}
            <g pointerEvents="none" filter="url(#glow-particle)">
              {particles.map((p, idx) => (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r={p.r}
                  fill={p.color}
                  fillOpacity={0.95}
                />
              ))}
            </g>

            {/* Sankey Nodes */}
            <g>
              {graph.nodes.map((node) => {
                const x0 = node.x0 ?? 0;
                const x1 = node.x1 ?? 0;
                const y0 = node.y0 ?? 0;
                const y1 = node.y1 ?? 0;
                const h = Math.max(10, y1 - y0);
                const isBucket = Boolean(node.bucketId);
                const isActive =
                  isBucket &&
                  (selectedBucketId === node.bucketId ||
                    hoveredBucketId === node.bucketId);
                const labelOnLeft = node.stage === 3 ? false : x0 > svgWidth * 0.55;

                return (
                  <g
                    key={node.id}
                    style={{ cursor: isBucket ? 'pointer' : 'default' }}
                    onMouseEnter={() => {
                      if (node.bucketId) setHoveredBucket(node.bucketId);
                    }}
                    onMouseLeave={() => setHoveredBucket(null)}
                    onClick={() => {
                      if (node.bucketId) {
                        selectBucket(node.bucketId, true);
                      }
                    }}
                  >
                    <rect
                      x={x0}
                      y={y0}
                      width={Math.max(10, x1 - x0)}
                      height={h}
                      rx={3}
                      fill={node.color}
                      fillOpacity={isActive ? 1 : 0.88}
                      stroke={isActive ? '#ffffff' : 'rgba(255,255,255,0.18)'}
                      strokeWidth={isActive ? 1.8 : 0.8}
                    />
                    <text
                      x={labelOnLeft ? x0 - 6 : x1 + 6}
                      y={y0 + h / 2 - 4}
                      textAnchor={labelOnLeft ? 'end' : 'start'}
                      fill="#f1f5f9"
                      fontSize="11"
                      fontWeight={isActive || isBucket ? '700' : '600'}
                    >
                      {node.label}
                    </text>
                    <text
                      x={labelOnLeft ? x0 - 6 : x1 + 6}
                      y={y0 + h / 2 + 9}
                      textAnchor={labelOnLeft ? 'end' : 'start'}
                      fill={isBucket ? '#cbd5e1' : '#94a3b8'}
                      fontSize="9.5"
                      className="font-mono-num"
                    >
                      {node.sublabel}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Quick Bucket Audit Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            marginTop: '6px',
            paddingTop: '8px',
            borderTop: '1px solid rgba(148,163,184,0.12)',
          }}
        >
          {CAPITAL_BUCKETS.map((b) => {
            const active = selectedBucketId === b.id;
            return (
              <button
                key={b.id}
                onClick={() => selectBucket(b.id, true)}
                onMouseEnter={() => setHoveredBucket(b.id)}
                onMouseLeave={() => setHoveredBucket(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 8px',
                  borderRadius: 6,
                  border: active
                    ? `1px solid ${b.color}`
                    : '1px solid rgba(148,163,184,0.18)',
                  background: active ? `${b.color}22` : '#0a101d',
                  color: active ? '#f8fafc' : '#cbd5e1',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: b.color,
                  }}
                />
                <span>{b.shortName}</span>
                <span className="font-mono-num" style={{ color: '#94a3b8', fontSize: '10px' }}>
                  ${b.crzAllocationB}B
                </span>
                <Receipt size={11} color="#94a3b8" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Reality Check #1: TBTA Debt-Leverage Tank vs Cash Reality Breakdown */}
      <section
        style={{
          ...cardStyle,
          borderColor:
            viewMode === 'debt'
              ? 'rgba(239, 68, 68, 0.35)'
              : 'rgba(16, 185, 129, 0.35)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Gauge size={14} color={viewMode === 'debt' ? '#f87171' : '#34d399'} />
            <h2 style={cardTitleStyle}>
              {viewMode === 'debt'
                ? 'REALITY CHECK #1 · DEBT-LEVERAGE MORTGAGE CHAMBER ($15B)'
                : 'REALITY CHECK #1 · CASH REALITY (YEAR 1 ACTUALS)'}
            </h2>
          </div>
          <span
            className="font-mono-num"
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 6px',
              borderRadius: 4,
              background:
                viewMode === 'debt'
                  ? 'rgba(239,68,68,0.16)'
                  : 'rgba(16,185,129,0.16)',
              color: viewMode === 'debt' ? '#fca5a5' : '#6ee7b7',
            }}
          >
            {viewMode === 'debt' ? 'BOND MATH' : 'CASH FLOW'}
          </span>
        </div>

        {viewMode === 'debt' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#cbd5e1', lineHeight: 1.48 }}>
              Tolls aren&apos;t paying for projects in cash — they are the <strong style={{ color: '#fca5a5' }}>mortgage payment</strong> backing{' '}
              <strong style={{ color: '#f8fafc' }}>$15.0B</strong> in capital borrowing:{' '}
              <strong style={{ color: '#fbbf24' }}>$13.1B</strong> planned long-term CRZ bonds (3-yr principal deferral; added to 2027 bond auth Dec 14, 2026) + PAYGO.
            </p>

            {/* Visual Leverage Bar: $9 cap vs $12/$15 requirement */}
            <div
              style={{
                background: '#080d17',
                borderRadius: 8,
                padding: '9px 10px',
                border: '1px solid rgba(148,163,184,0.14)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '10.5px',
                  marginBottom: '5px',
                }}
              >
                <span style={{ color: '#fbbf24', fontWeight: 700 }}>
                  $9 Base Toll Alone Backs: ~$7B–$8B
                </span>
                <span style={{ color: '#f87171', fontWeight: 700 }}>
                  Full $15B Requires 2028 ($12) &amp; 2031 ($15) Hikes
                </span>
              </div>
              <div
                style={{
                  height: 12,
                  borderRadius: 999,
                  background: 'rgba(148,163,184,0.14)',
                  overflow: 'hidden',
                  display: 'flex',
                }}
              >
                <div
                  style={{
                    width: '50%',
                    background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                  }}
                  title="$9 base toll backs ~$7B–$8B"
                />
                <div
                  style={{
                    width: '25%',
                    background: 'linear-gradient(90deg, #f97316, #ea580c)',
                  }}
                  title="2028 $12 step-up"
                />
                <div
                  style={{
                    width: '25%',
                    background: 'linear-gradient(90deg, #ef4444, #b91c1c)',
                  }}
                  title="2031 $15 step-up"
                />
              </div>
              <div
                className="font-mono-num"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '10px',
                  color: '#94a3b8',
                  marginTop: '4px',
                }}
              >
                <span>$0</span>
                <span>$7.5B ($9 cap)</span>
                <span>$11.3B (2028 $12)</span>
                <span>$15.0B (2031 $15)</span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#cbd5e1', lineHeight: 1.48 }}>
              In Year 1 (2025), <strong style={{ color: '#34d399' }}>$562.03M</strong> net cash went into <strong style={{ color: '#f8fafc' }}>bridge collateral &amp; notes</strong> backing a{' '}
              <strong style={{ color: '#38bdf8' }}>$1.75B bridge stack</strong>, while{' '}
              <strong style={{ color: '#fbbf24' }}>~$496M</strong> in early project spend came from borrowed money.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px' }}>
              {DEBT_STACK.bridgeNotes.map((n) => (
                <div
                  key={n.name}
                  style={{
                    background: '#080d17',
                    border: '1px solid rgba(56, 189, 248, 0.22)',
                    borderRadius: 7,
                    padding: '7px 8px',
                  }}
                >
                  <div className="font-mono-num" style={{ fontSize: '13px', fontWeight: 800, color: '#38bdf8' }}>
                    ${n.amountM}M
                  </div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#e2e8f0', marginTop: 2 }}>
                    {n.name}
                  </div>
                  <div style={{ fontSize: '9.5px', color: '#94a3b8', marginTop: 2, lineHeight: 1.3 }}>
                    {n.note}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                color: '#fde68a',
                background: 'rgba(245,158,11,0.1)',
                border: '1px solid rgba(245,158,11,0.28)',
                borderRadius: 6,
                padding: '6px 8px',
              }}
            >
              <AlertTriangle size={13} color="#fbbf24" style={{ flexShrink: 0 }} />
              <span>
                Firewall Note: NY PAL § 553-j legally locks net revenue out of MTA&apos;s operating budget (80% NYCT / 10% LIRR / 10% Metro-North).
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Reality Check #2: International Cost-Multiplier Slider (NYU TCP 2025 PPP) */}
      <section style={cardStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '8px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Globe size={14} color="#06b6d4" />
            <h2 style={cardTitleStyle}>REALITY CHECK #2 · WHAT $15B BUYS (NYU TCP 2025 PPP)</h2>
          </div>
          <button
            onClick={() => {
              setShowReachRing(!showReachRing);
              if (!showReachRing) setMobileTab('map');
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 8px',
              borderRadius: 6,
              border: showReachRing
                ? '1px solid rgba(16, 185, 129, 0.55)'
                : '1px solid rgba(148,163,184,0.22)',
              background: showReachRing ? 'rgba(16, 185, 129, 0.16)' : '#0a101d',
              color: showReachRing ? '#6ee7b7' : '#cbd5e1',
              fontSize: '10.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Compass size={12} />
            <span>{showReachRing ? 'Reach Ring ON (3D Map)' : 'Show Reach Ring on Map'}</span>
          </button>
        </div>

        {/* Peer Slider */}
        <div style={{ marginBottom: '8px' }}>
          <input
            type="range"
            min={0}
            max={INTERNATIONAL_PEERS.length - 1}
            step={1}
            value={peerIndex}
            onChange={(e) => setPeerIndex(Number(e.target.value))}
            className="civic-slider"
            aria-label="International Subway Cost Peer Benchmark"
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '4px',
              marginTop: '6px',
              flexWrap: 'wrap',
            }}
          >
            {INTERNATIONAL_PEERS.map((peer, idx) => {
              const isSelected = idx === peerIndex;
              return (
                <button
                  key={peer.id}
                  onClick={() => setPeerIndex(idx)}
                  style={{
                    padding: '3px 6px',
                    borderRadius: 5,
                    border: isSelected
                      ? `1px solid ${peer.color}`
                      : '1px solid rgba(148,163,184,0.14)',
                    background: isSelected ? `${peer.color}22` : '#080d17',
                    color: isSelected ? '#f8fafc' : '#94a3b8',
                    fontSize: '10px',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {peer.id === 'nyc-sas2'
                    ? 'NYC'
                    : peer.id === 'paris'
                    ? 'Paris'
                    : peer.id === 'global'
                    ? 'Global'
                    : peer.id === 'milan'
                    ? 'Milan'
                    : peer.country}
                </button>
              );
            })}
          </div>
        </div>

        {/* Distance Comparison Bar */}
        <div
          style={{
            background: '#080d17',
            border: '1px solid rgba(148,163,184,0.14)',
            borderRadius: 8,
            padding: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {/* NYC Baseline */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 3 }}>
              <span style={{ color: '#fca5a5', fontWeight: 700 }}>
                NYC SAS Ph 2 ($4.31B/mi · $2,680M/km)
              </span>
              <span className="font-mono-num" style={{ color: '#f87171', fontWeight: 800 }}>
                3.5 mi
              </span>
            </div>
            <div style={{ height: 8, background: 'rgba(148,163,184,0.12)', borderRadius: 999, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${(nycPeer.milesFor15B / 68) * 100}%`,
                  minWidth: '5%',
                  height: '100%',
                  background: '#ef4444',
                  borderRadius: 999,
                }}
              />
            </div>
            <div style={{ fontSize: '9.5px', color: '#64748b', marginTop: 2 }}>
              SAS Ph 1 benchmark: $3.93B/mi ($2,440M/km)
            </div>
          </div>

          {/* Selected International Peer */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 3 }}>
              <span style={{ color: '#f1f5f9', fontWeight: 700 }}>
                {selectedPeer.name} (${selectedPeer.costPerMileM >= 1000 ? `${(selectedPeer.costPerMileM / 1000).toFixed(2)}B` : `${selectedPeer.costPerMileM}M`}/mi · ${selectedPeer.costPerKmM}M/km)
              </span>
              <span className="font-mono-num" style={{ color: selectedPeer.color, fontWeight: 800 }}>
                {selectedPeer.milesFor15B.toFixed(1)} mi ({ratioVsNyc}× NYC)
              </span>
            </div>
            <div style={{ height: 10, background: 'rgba(148,163,184,0.12)', borderRadius: 999, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.min(100, (selectedPeer.milesFor15B / 68) * 100)}%`,
                  height: '100%',
                  background: selectedPeer.color,
                  borderRadius: 999,
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
            {selectedPeer.extraNote && (
              <div style={{ fontSize: '9.5px', color: '#94a3b8', marginTop: 2 }}>
                {selectedPeer.extraNote}
              </div>
            )}
          </div>
        </div>

        {/* NYU TCP Root-Cause Cost Multipliers */}
        <div style={{ marginTop: '8px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#94a3b8',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '5px',
            }}
          >
            <TrendingUp size={11} color="#f59e0b" />
            <span>NYU TCP Root-Cause Multipliers (Why NYC Costs 8×–19× More)</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {NYU_TCP_MULTIPLIERS.map((m) => (
              <div
                key={m.label}
                title={m.detail}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 7px',
                  borderRadius: 5,
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.28)',
                  fontSize: '10.5px',
                }}
              >
                <span style={{ color: '#cbd5e1', fontWeight: 600 }}>{m.label}</span>
                <span className="font-mono-num" style={{ color: '#fca5a5', fontWeight: 800 }}>
                  {m.factor}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor Opex Footnote */}
        <div
          style={{
            marginTop: '8px',
            paddingTop: '8px',
            borderTop: '1px solid rgba(148,163,184,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '6px',
            fontSize: '10.5px',
            color: '#94a3b8',
          }}
        >
          <span>
            Opex Vendors: <strong style={{ color: '#fdba74' }}>TransCore LP</strong> ($507.24M) &amp;{' '}
            <strong style={{ color: '#fdba74' }}>Conduent</strong> (~$488M CSC)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#38bdf8' }}>
            <span>Dec 2026 CPOC: $1,799M secured</span>
            <ArrowRight size={11} />
          </span>
        </div>
      </section>
    </div>
  );
};

const kpiBoxStyle: React.CSSProperties = {
  background: '#111927',
  border: '1px solid rgba(148, 163, 184, 0.15)',
  borderRadius: 8,
  padding: '8px 9px',
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
};

const kpiLabelStyle: React.CSSProperties = {
  fontSize: '9.5px',
  fontWeight: 700,
  letterSpacing: '0.05em',
  color: '#64748b',
  textTransform: 'uppercase',
};

const kpiSubStyle: React.CSSProperties = {
  fontSize: '10px',
  color: '#94a3b8',
};

const cardStyle: React.CSSProperties = {
  background: '#111927',
  border: '1px solid rgba(148, 163, 184, 0.16)',
  borderRadius: 10,
  padding: '11px 12px',
};

const cardTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '11px',
  fontWeight: 800,
  letterSpacing: '0.06em',
  color: '#e2e8f0',
  textTransform: 'uppercase',
};
