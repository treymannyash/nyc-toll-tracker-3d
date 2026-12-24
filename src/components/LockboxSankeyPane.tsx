import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sankey, sankeyLeft, sankeyLinkHorizontal, SankeyGraph } from 'd3-sankey';
import { ChevronDown, ChevronUp, Compass, Receipt } from 'lucide-react';
import { useTollStore, LeftTab } from '../store/useTollStore';
import { TollClock } from './TollClock';
import { SlidingGroup } from './SlidingGroup';
import { Crossfade } from './Crossfade';
import { MyTollBill } from './MyTollBill';
import { SubwayBullet } from './SubwayBullet';
import { TrackRecordPanel } from './TrackRecordPanel';
import {
  CAPITAL_BUCKETS,
  INTERNATIONAL_PEERS,
  NYU_TCP_MULTIPLIERS,
  VENDORS,
  getYearData,
  ENTRY_POINTS,
  ENTRY_FOOTNOTE,
  getEntryPoint,
  netCongestionToll,
  separateTunnelToll,
  entryNote,
  fmtMoney,
} from '../data/nycTollData';

interface SNodeExtra {
  id: string;
  label: string;
  sublabel: string;
  tip: string;
  color: string;
  bucketId?: string;
  stage: number;
}
interface SLinkExtra {
  id: string;
  color: string;
  bucketId?: string;
}
interface ActiveParticle {
  linkIndex: number;
  progress: number;
  speed: number;
  color: string;
  radius: number;
}

const TABS: { id: LeftTab; label: string; compact?: string }[] = [
  { id: 'follow', label: 'Follow Your $9', compact: 'Follow $9' },
  { id: 'cashdebt', label: 'Cash vs. Debt' },
  { id: 'track', label: 'Track Record' },
  { id: 'global', label: 'Global Cost Check', compact: 'Global' },
  { id: 'bill', label: 'My Bill' },
];

export const LockboxSankeyPane: React.FC = () => {
  const { leftTab, setLeftTab, selectedYear } = useTollStore();
  const yearData = getYearData(selectedYear);

  return (
    <>
      <TollClock />
      <SlidingGroup
        role="tablist"
        aria-label="Money plumbing views"
        activeKey={leftTab}
        indicatorStyle={{ background: '#FCCC0A' }}
        className="left-tabbar"
        style={{ display: 'flex', gap: 4, padding: 3, background: '#0A0A0B', border: '1px solid rgba(255, 255, 255, 0.16)', borderRadius: 4 }}
      >
        {TABS.map((t) => {
          const active = leftTab === t.id;
          const label = t.id === 'follow' ? `Follow Your ${yearData.tollRate}` : t.label;
          const compact = t.compact ? (t.id === 'follow' ? `Follow ${yearData.tollRate}` : t.compact) : label;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              data-slide-key={t.id}
              className="pressable slide-btn"
              onClick={() => setLeftTab(t.id)}
              style={{
                flex: '1 1 auto',
                padding: '7px 6px',
                borderRadius: 2,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                minWidth: 0,
                color: active ? '#0A0A0B' : '#A1A1AA',
              }}
            >
              <span className="tab-label-full">{label}</span>
              <span className="tab-label-compact">{compact}</span>
            </button>
          );
        })}
      </SlidingGroup>
      <Crossfade swapKey={leftTab} style={{ gap: 12 }}>
        {leftTab === 'follow' && <FollowTab />}
        {leftTab === 'cashdebt' && <CashDebtTab />}
        {leftTab === 'track' && <TrackRecordPanel />}
        {leftTab === 'global' && <GlobalTab />}
        {leftTab === 'bill' && <MyTollBill />}
      </Crossfade>
    </>
  );
};

const Takeaway: React.FC<{ accent: string; children: React.ReactNode }> = ({ accent, children }) => (
  <p
    style={{
      margin: 0,
      padding: '11px 13px',
      borderRadius: 4,
      background: '#121214',
      borderLeft: `3px solid ${accent}`,
      border: '1px solid rgba(255, 255, 255, 0.14)',
      borderLeftWidth: 3,
      borderLeftColor: accent,
      fontSize: '13.5px',
      lineHeight: 1.5,
      color: '#FFFFFF',
      fontWeight: 500,
    }}
  >
    {children}
  </p>
);

/* ---------------- Tab 1: Follow Your $9 ---------------- */
const FollowTab: React.FC = () => {
  const {
    selectedYear,
    selectedBucketId,
    hoveredBucketId,
    selectBucket,
    setHoveredBucket,
    lastPulseAt,
    viewMode,
    selectedEntryPoint,
    setEntryPoint,
  } = useTollStore();
  const yearData = getYearData(selectedYear);
  const entryNet = netCongestionToll(selectedEntryPoint, yearData.tollRate);
  const entryDef = getEntryPoint(selectedEntryPoint);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [svgWidth, setSvgWidth] = useState(480);
  const svgHeight = 440;
  const narrow = svgWidth < 420;
  const labelReserve = narrow ? Math.max(118, svgWidth * 0.36) : Math.max(150, svgWidth * 0.29);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const activeRef = useRef<ActiveParticle[]>([]);
  const [particles, setParticles] = useState<{ x: number; y: number; color: string; r: number }[]>([]);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setSvgWidth(Math.max(300, Math.floor(e.contentRect.width)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const graph = useMemo(() => {
    const opex = yearData.opexM;
    const net = yearData.netM;
    const unit = net / 15;

    const nodes: SNodeExtra[] = [
      { id: 'gross', label: `Your ${fmtMoney(entryNet)} toll`, sublabel: `$${yearData.grossM.toFixed(0)}M collected`, tip: `${yearData.dataNote}: $${yearData.grossM.toFixed(2)}M gross`, color: '#FCCC0A', stage: 0 },
      { id: 'cameras', label: narrow ? 'Cameras' : 'Toll Cameras', sublabel: 'Roadside readers', tip: `${VENDORS[0].name} — ${VENDORS[0].contractValue} roadside. ${VENDORS[0].detail}`, color: '#FF6319', stage: 1 },
      { id: 'billing', label: narrow ? 'Billing' : 'Toll Billing', sublabel: 'E-ZPass & by mail', tip: `${VENDORS[1].name} — ${VENDORS[1].contractValue} E-ZPass/Tolls by Mail CSC. ${VENDORS[1].detail}`, color: '#FF6319', stage: 1 },
      { id: 'tank', label: 'Borrowing Engine', sublabel: viewMode === 'cash' ? 'Backs bridge loans' : 'Backs $15B borrowed', tip: viewMode === 'cash' ? 'Year 1 net cash backed $1.75B in short-term bridge loans.' : 'Net toll revenue backs $15B in MTA borrowing.', color: viewMode === 'cash' ? '#6CBE45' : '#EE352E', stage: 1 },
      { id: 'nyct', label: 'Subways & Buses', sublabel: '80%', tip: 'NY PAL § 553-j: 80% to NYCT (subways & buses)', color: '#D4D4D8', stage: 2 },
      { id: 'lirr', label: 'LIRR', sublabel: '10%', tip: 'NY PAL § 553-j: 10% to LIRR', color: '#A7A9AC', stage: 2 },
      { id: 'mnr', label: 'Metro-North', sublabel: '10%', tip: 'NY PAL § 553-j: 10% to Metro-North', color: '#4F7BD9', stage: 2 },
      ...CAPITAL_BUCKETS.map((b) => ({
        id: b.id,
        label: b.plainName,
        sublabel: `$${b.crzAllocationB.toFixed(0)}B`,
        tip: `${b.name} — click for the receipt`,
        color: b.color,
        bucketId: b.id,
        stage: 3,
      })),
    ];
      const idx = (id: string) => nodes.findIndex((n) => n.id === id);
    const links = [
      { source: idx('gross'), target: idx('cameras'), value: +(opex * VENDORS[0].shareOfOpex).toFixed(1), id: 'a', color: '#FF6319' },
      { source: idx('gross'), target: idx('billing'), value: +(opex * VENDORS[1].shareOfOpex).toFixed(1), id: 'b', color: '#FF6319' },
      { source: idx('gross'), target: idx('tank'), value: net, id: 'c', color: '#FCCC0A' },
      { source: idx('tank'), target: idx('nyct'), value: +(net * 0.8).toFixed(1), id: 'd', color: '#D4D4D8' },
      { source: idx('tank'), target: idx('lirr'), value: +(net * 0.1).toFixed(1), id: 'e', color: '#A7A9AC' },
      { source: idx('tank'), target: idx('mnr'), value: +(net * 0.1).toFixed(1), id: 'f', color: '#4F7BD9' },
      { source: idx('nyct'), target: idx('sgr'), value: +(unit * 3.5).toFixed(1), id: 'g', color: '#A7A9AC', bucketId: 'sgr' },
      { source: idx('nyct'), target: idx('sas2'), value: +(unit * 3.0).toFixed(1), id: 'h', color: '#EE352E', bucketId: 'sas2' },
      { source: idx('nyct'), target: idx('cbtc'), value: +(unit * 3.0).toFixed(1), id: 'i', color: '#6CBE45', bucketId: 'cbtc' },
      { source: idx('nyct'), target: idx('ada'), value: +(unit * 2.0).toFixed(1), id: 'j', color: '#B933AD', bucketId: 'ada' },
      { source: idx('nyct'), target: idx('rolling'), value: +(unit * 0.5).toFixed(1), id: 'k', color: '#FCCC0A', bucketId: 'rolling' },
      { source: idx('lirr'), target: idx('sgr'), value: +(unit * 0.75).toFixed(1), id: 'l', color: '#A7A9AC', bucketId: 'sgr' },
      { source: idx('lirr'), target: idx('rolling'), value: +(unit * 0.75).toFixed(1), id: 'm', color: '#FCCC0A', bucketId: 'rolling' },
      { source: idx('mnr'), target: idx('sgr'), value: +(unit * 0.75).toFixed(1), id: 'n', color: '#A7A9AC', bucketId: 'sgr' },
      { source: idx('mnr'), target: idx('rolling'), value: +(unit * 0.75).toFixed(1), id: 'o', color: '#FCCC0A', bucketId: 'rolling' },
    ];
    const gen = sankey<SNodeExtra, SLinkExtra>()
      .nodeWidth(11)
      .nodePadding(18)
      .nodeAlign(sankeyLeft)
      .extent([[6, 64], [Math.max(200, svgWidth - labelReserve), svgHeight - 26]]);
    return gen({ nodes: nodes.map((n) => ({ ...n })), links: links.map((l) => ({ ...l })) }) as SankeyGraph<SNodeExtra, SLinkExtra>;
  }, [svgWidth, yearData, viewMode, narrow, entryNet]);

  useEffect(() => {
    if (!lastPulseAt) return;
    const burst: ActiveParticle[] = [];
    [0, 1, 2, 2, 2].forEach((li, i) => burst.push({ linkIndex: li, progress: -i * 0.08, speed: 0.02, color: li < 2 ? '#FF6319' : '#FCCC0A', radius: li === 2 ? 5.5 : 4 }));
    [3, 3, 4, 5].forEach((li, i) => burst.push({ linkIndex: li, progress: -0.45 - i * 0.07, speed: 0.02, color: '#6CBE45', radius: 4.5 }));
    [6, 7, 8, 9, 10, 11, 12, 13, 14].forEach((li, i) => burst.push({ linkIndex: li, progress: -0.92 - (i % 5) * 0.06, speed: 0.019, color: graph.links[li]?.color ?? '#A7A9AC', radius: 4.2 }));
    activeRef.current = [...activeRef.current.slice(-30), ...burst];
  }, [lastPulseAt, graph.links]);

  useEffect(() => {
    let raf = 0;
    let frame = 0;
    const tick = () => {
      frame++;
      if (frame % 30 === 0 && activeRef.current.length < 18) {
        const li = Math.floor(Math.random() * graph.links.length);
        activeRef.current.push({ linkIndex: li, progress: 0, speed: 0.008, color: graph.links[li]?.color ?? '#FCCC0A', radius: 3 });
      }
      const keep: ActiveParticle[] = [];
      const out: { x: number; y: number; color: string; r: number }[] = [];
      for (const p of activeRef.current) {
        p.progress += p.speed;
        if (p.progress > 1) continue;
        keep.push(p);
        if (p.progress < 0) continue;
        const el = pathRefs.current[p.linkIndex];
        if (!el) continue;
        const pt = el.getPointAtLength(el.getTotalLength() * p.progress);
        out.push({ x: pt.x, y: pt.y, color: p.color, r: p.radius });
      }
      activeRef.current = keep;
      setParticles(out);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [graph.links]);

  const linkGen = useMemo(() => sankeyLinkHorizontal(), []);
  const vendorShare = (entryNet * yearData.opexPct) / 100;
  const netShare = entryNet - vendorShare;
  const sepToll = separateTunnelToll(selectedEntryPoint, selectedYear);
  const note = entryNote(selectedEntryPoint, selectedYear);

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <SlidingGroup
          role="radiogroup"
          aria-label="Where you enter the toll zone"
          activeKey={selectedEntryPoint}
          indicatorStyle={{ background: '#FCCC0A' }}
          style={{ display: 'flex', gap: 4, padding: 3, background: '#0A0A0B', border: '1px solid rgba(255, 255, 255, 0.16)', borderRadius: 4 }}
        >
          {ENTRY_POINTS.map((e) => {
            const active = selectedEntryPoint === e.id;
            const net = netCongestionToll(e.id, yearData.tollRate);
            return (
              <button
                key={e.id}
                role="radio"
                aria-checked={active}
                data-slide-key={e.id}
                className="pressable slide-btn"
                onClick={() => setEntryPoint(e.id, true)}
                title={e.name}
                style={{
                  flex: 1,
                  padding: '6px 4px',
                  borderRadius: 2,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  color: active ? '#0A0A0B' : '#A1A1AA',
                }}
              >
                {e.pillLabel} · <span className="font-mono-num">{fmtMoney(net)}</span>
              </button>
            );
          })}
        </SlidingGroup>
        <p style={{ margin: '0 2px', fontSize: '10px', color: '#8E8E93', lineHeight: 1.4 }} title={ENTRY_FOOTNOTE}>
          {ENTRY_FOOTNOTE}
        </p>
      </div>

      <Crossfade swapKey={`${selectedEntryPoint}-${selectedYear}`}>
        <Takeaway accent="#FCCC0A">
          {selectedEntryPoint === 'cordon' ? (
            <>
              Out of every <strong style={{ color: '#FCCC0A' }}>{fmtMoney(yearData.tollRate)}</strong> toll in {selectedYear}, about{' '}
            </>
          ) : (
            <>
              Entering via {selectedEntryPoint === 'mta-tunnel' ? 'an MTA tunnel' : 'the Lincoln or Holland Tunnel'} in {selectedYear}, your{' '}
              <strong style={{ color: '#FCCC0A' }}>{fmtMoney(yearData.tollRate)}</strong> congestion toll drops to{' '}
              <strong style={{ color: '#FCCC0A' }}>{fmtMoney(entryNet)}</strong> after a {fmtMoney(entryDef.credit)} crossing credit. Of that {fmtMoney(entryNet)}, about{' '}
            </>
          )}
          <strong style={{ color: '#FF6319' }}>${vendorShare.toFixed(2)}</strong> goes to toll vendors and about{' '}
          <strong style={{ color: '#6CBE45' }}>${netShare.toFixed(2)}</strong> pays down <strong>$15B</strong> in borrowed transit money.
          {!yearData.isActual && <span style={{ color: '#A1A1AA' }}> (projected)</span>}
          {note && (
            <span style={{ display: 'block', marginTop: 6, fontSize: '12px', color: '#D4D4D8' }}>
              {note}
              {sepToll && selectedEntryPoint === 'mta-tunnel' && (
                <> Together that's <strong className="font-mono-num">{fmtMoney(sepToll.amount + entryNet)}</strong> inbound.</>
              )}
              {sepToll && selectedEntryPoint === 'pa-tunnel' && (
                <> Together that's <strong className="font-mono-num">{fmtMoney(sepToll.amount + entryNet)}</strong> inbound{selectedYear >= 2027 ? ' in 2027' : selectedYear === 2026 ? ' in 2026' : ''}.</>
              )}
            </span>
          )}
          {selectedEntryPoint !== 'cordon' && selectedYear >= 2028 && (
            <span style={{ display: 'block', marginTop: 4, fontSize: '11px', color: '#A1A1AA' }}>
              The verified {fmtMoney(entryDef.credit)} credit is shown against the scheduled {fmtMoney(yearData.tollRate)} base toll.
            </span>
          )}
        </Takeaway>
      </Crossfade>

      <section style={card}>
        <div ref={containerRef} style={{ width: '100%', position: 'relative' }}>
          <svg width={svgWidth} height={svgHeight} style={{ display: 'block', overflow: 'visible' }}>
            <defs>
              <filter id="glow-particle" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g fill="none">
              {graph.links.map((link, i) => {
                const sel = selectedBucketId !== null && link.bucketId === selectedBucketId;
                const hov = hoveredBucketId !== null && link.bucketId === hoveredBucketId;
                const dim = selectedBucketId !== null && link.bucketId !== undefined && link.bucketId !== selectedBucketId;
                return (
                  <path
                    key={link.id}
                    ref={(el) => { pathRefs.current[i] = el; }}
                    d={linkGen(link) ?? ''}
                    stroke={link.color}
                    strokeWidth={Math.max(2, link.width ?? 2)}
                    strokeOpacity={sel || hov ? 0.72 : dim ? 0.1 : 0.28}
                    style={{ cursor: link.bucketId ? 'pointer' : 'default', transition: 'stroke-opacity 0.2s' }}
                    onMouseEnter={() => link.bucketId && setHoveredBucket(link.bucketId as never)}
                    onMouseLeave={() => setHoveredBucket(null)}
                    onClick={() => link.bucketId && selectBucket(link.bucketId as never, true)}
                  />
                );
              })}
            </g>
            <g pointerEvents="none" filter="url(#glow-particle)">
              {particles.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.color} fillOpacity={0.95} />
              ))}
            </g>
            <g>
              {graph.nodes.map((node) => {
                const x0 = node.x0 ?? 0, x1 = node.x1 ?? 0, y0 = node.y0 ?? 0, y1 = node.y1 ?? 0;
                const h = Math.max(10, y1 - y0);
                const isBucket = Boolean(node.bucketId);
                const active = isBucket && (selectedBucketId === node.bucketId || hoveredBucketId === node.bucketId);
                const fs = narrow ? 9.5 : 11;
                return (
                  <g
                    key={node.id}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={(e) => {
                      if (node.bucketId) setHoveredBucket(node.bucketId as never);
                      const box = containerRef.current?.getBoundingClientRect();
                      if (box) setTip({ x: e.clientX - box.left, y: e.clientY - box.top, text: node.tip });
                    }}
                    onMouseLeave={() => { setHoveredBucket(null); setTip(null); }}
                    onClick={() => { if (node.bucketId) selectBucket(node.bucketId as never, true); }}
                  >
                    <rect x={x0} y={y0} width={Math.max(9, x1 - x0)} height={h} rx={2} fill={node.color} fillOpacity={active ? 1 : 0.88} stroke={active ? '#fff' : 'rgba(255,255,255,0.18)'} strokeWidth={active ? 1.8 : 0.8} />
                    {node.stage === 3 && (
                      <>
                        <text x={x1 + 6} y={y0 + h / 2 - 3} fill="#FFFFFF" fontSize={fs} fontWeight={700}>{node.label}</text>
                        <text x={x1 + 6} y={y0 + h / 2 + 10} fill="#A1A1AA" fontSize={fs - 1.5} className="font-mono-num">{node.sublabel}</text>
                      </>
                    )}
                    <title>{node.tip}</title>
                  </g>
                );
              })}
            </g>
            {/* Column headers in the top margin, above the bars (collision-resolved left to right) */}
            {(() => {
              const colX = (stage: number) => {
                const n = graph.nodes.find((nd) => nd.stage === stage);
                return n ? { x0: n.x0 ?? 0, x1: n.x1 ?? 0 } : { x0: 0, x1: 0 };
              };
              const gross = graph.nodes.find((n) => n.id === 'gross');
              const tank = graph.nodes.find((n) => n.id === 'tank');
              const split = colX(2);
              const proj = colX(3);
              const fs = narrow ? 9 : 10.5;
              const grossTxt = narrow ? (gross?.label ?? '').replace(' toll', '') : gross?.label ?? '';
              const items = [
                { want: gross?.x0 ?? 6, anchor: 'start' as const, text: grossTxt, color: '#FCCC0A' },
                { want: ((tank?.x0 ?? 0) + (tank?.x1 ?? 0)) / 2, anchor: 'middle' as const, text: narrow ? 'Borrowing Engine' : tank?.label ?? '', color: tank?.color ?? '#EE352E' },
                { want: (split.x0 + split.x1) / 2, anchor: 'middle' as const, text: narrow ? 'Split' : '80 / 10 / 10 Split', color: '#D4D4D8' },
                { want: proj.x1 + 6, anchor: 'start' as const, text: 'Projects', color: '#A1A1AA' },
              ].map((it) => {
                const w = it.text.length * fs * 0.58 + 14;
                let left = it.anchor === 'start' ? it.want : it.want - w / 2;
                return { ...it, w, left };
              });
              const gap = 4;
              // forward pass
              for (let i = 0; i < items.length; i++) {
                if (items[i].left < 2) items[i].left = 2;
                if (i > 0 && items[i].left < items[i - 1].left + items[i - 1].w + gap) items[i].left = items[i - 1].left + items[i - 1].w + gap;
              }
              // backward pass if overflow
              const last = items[items.length - 1];
              if (last.left + last.w > svgWidth - 2) {
                last.left = svgWidth - 2 - last.w;
                for (let i = items.length - 2; i >= 0; i--) {
                  if (items[i].left + items[i].w + gap > items[i + 1].left) items[i].left = items[i + 1].left - gap - items[i].w;
                }
              }
              return items.map((it, i) => (
                <g key={i} pointerEvents="none">
                  <rect x={it.left} y={8} width={it.w} height={22} rx={2} fill="#121214" stroke={`${it.color}99`} strokeWidth={1} />
                  <text x={it.left + it.w / 2} y={23} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#FFFFFF">{it.text}</text>
                </g>
              ));
            })()}
            {/* Agency split labels: opaque pills right of each split bar so text never sits on a flow band */}
            {!narrow && graph.nodes
              .filter((n) => n.stage === 2)
              .map((n) => {
                const x1 = n.x1 ?? 0;
                const cy = ((n.y0 ?? 0) + (n.y1 ?? 0)) / 2;
                const fs = narrow ? 8.5 : 10.5;
                const name = narrow && n.id === 'nyct' ? 'Subways' : narrow && n.id === 'mnr' ? 'Metro-N.' : n.label;
                const pct = n.sublabel ?? '';
                const pw = Math.max(name.length, pct.length) * fs * 0.62 + 10;
                const ph = narrow ? 24 : 28;
                const px = x1 + 4;
                const py = cy - ph / 2;
                return (
                  <g key={n.id} pointerEvents="none">
                    <rect x={px} y={py} width={pw} height={ph} rx={2} fill="#121214" stroke="rgba(255, 255, 255, 0.35)" strokeWidth={0.8} />
                    <text x={px + 5} y={py + (narrow ? 10 : 12)} fill="#FFFFFF" fontSize={fs} fontWeight={700}>{name}</text>
                    <text x={px + 5} y={py + (narrow ? 20 : 23)} fill="#D4D4D8" fontSize={fs - 1.5} className="font-mono-num">{pct}</text>
                    <title>{n.tip}</title>
                  </g>
                );
              })}
            {/* Vendor labels in the bottom margin, both kept inside the SVG */}
            {(() => {
              const vs = graph.nodes
                .filter((n) => n.stage === 1 && n.id !== 'tank')
                .sort((a, b) => (a.y0 ?? 0) - (b.y0 ?? 0));
              const fs = narrow ? 8.5 : 10;
              const ly = svgHeight - 8;
              const texts = vs.map((n) => (narrow ? n.label : `${n.label} · ${n.sublabel}`));
              const widths = texts.map((t) => t.length * fs * 0.56);
              // place left label from x=2, right label after it
              let leftX = 2;
              let rightX = leftX + widths[0] + 12;
              if (rightX + (widths[1] ?? 0) > svgWidth - 2) rightX = svgWidth - 2 - (widths[1] ?? 0);
              return vs.map((n, i) => {
                const cx = ((n.x0 ?? 0) + (n.x1 ?? 0)) / 2;
                const yb = n.y1 ?? 0;
                const tx = i === 0 ? leftX : rightX;
                const anchorX = i === 0 ? tx + widths[i] : tx;
                return (
                  <g key={n.id} pointerEvents="none">
                    <text x={tx} y={ly} textAnchor="start" fill="#FF6319" fontSize={fs} fontWeight={700}>{texts[i]}</text>
                    <path d={`M${cx} ${yb + 2} L${cx} ${ly - 4} L${i === 0 ? Math.min(cx, anchorX) : Math.max(cx, anchorX)} ${ly - 4}`} stroke={n.color} strokeWidth={1} fill="none" opacity={0.85} />
                    <title>{n.tip}</title>
                  </g>
                );
              });
            })()}
          </svg>
          {narrow && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', margin: '2px 2px 0', fontSize: 10.5, color: '#FFFFFF', fontWeight: 600 }}>
              {graph.nodes.filter((n) => n.stage === 2).map((n) => (
                <span key={n.id} title={n.tip} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: n.color, display: 'inline-block' }} />
                  {n.label} <span className="font-mono-num" style={{ color: '#A1A1AA', fontWeight: 500 }}>{n.sublabel}</span>
                </span>
              ))}
            </div>
          )}
          {tip && (
            <div style={{ position: 'absolute', left: Math.min(tip.x + 12, Math.max(0, svgWidth - 230)), top: tip.y + 14, pointerEvents: 'none', background: 'rgba(10, 10, 11, 0.95)', border: '1px solid rgba(255, 255, 255, 0.3)', borderRadius: 2, padding: '6px 8px', fontSize: '10.5px', color: '#FFFFFF', maxWidth: 220, zIndex: 5 }}>
              {tip.text}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}>
          {CAPITAL_BUCKETS.map((b) => {
            const active = selectedBucketId === b.id;
            return (
              <button
                key={b.id}
                onClick={() => selectBucket(b.id, true)}
                onMouseEnter={() => setHoveredBucket(b.id)}
                onMouseLeave={() => setHoveredBucket(null)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 8px', borderRadius: 2, border: active ? `1px solid ${b.color}` : '1px solid rgba(255, 255, 255, 0.18)', background: active ? `${b.color}22` : '#18181B', color: active ? '#FFFFFF' : '#D4D4D8', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: b.color }} />
                {b.id === 'sas2' && <SubwayBullet line="Q" size={15} />}
                <span>{b.plainName} (${b.crzAllocationB.toFixed(0)}B)</span>
                <Receipt size={11} color="#A1A1AA" />
              </button>
            );
          })}
        </div>
        <p style={{ margin: '8px 0 0', fontSize: '10.5px', color: '#8E8E93' }}>
          Tap any project to see it on the 3D map and open its receipt. Hover a box for vendor and legal details.
        </p>
      </section>
    </>
  );
};

/* ---------------- Tab 2: Cash vs. Debt ---------------- */
const CashDebtTab: React.FC = () => {
  const { viewMode, setViewMode } = useTollStore();
  const debt = viewMode === 'debt';

  return (
    <>
      <div style={{ display: 'flex', gap: 4, padding: 3, background: '#0A0A0B', border: '1px solid rgba(255, 255, 255, 0.16)', borderRadius: 4 }}>
        {(['debt', 'cash'] as const).map((m) => {
          const active = viewMode === m;
          const accent = m === 'debt' ? '#EE352E' : '#6CBE45';
          return (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className="pressable"
              style={{ flex: 1, padding: '7px 8px', borderRadius: 2, border: 'none', cursor: 'pointer', fontSize: '11.5px', fontWeight: 700, background: active ? (m === 'debt' ? 'rgba(238, 53, 46, 0.2)' : 'rgba(108, 190, 69, 0.2)') : 'transparent', color: active ? accent : '#A1A1AA' }}
            >
              {m === 'debt' ? 'The $15B Borrowed Promise' : 'Year 1 Cash Reality'}
            </button>
          );
        })}
      </div>

      {debt ? (
        <>
          <Takeaway accent="#EE352E">
            The <strong style={{ color: '#FCCC0A' }}>$9</strong> toll alone only covers about <strong>$7B–$8B</strong> of the{' '}
            <strong style={{ color: '#EE352E' }}>$15B</strong> borrowed. Paying back the rest depends on raising the toll to{' '}
            <strong>$12 in 2028</strong> and <strong>$15 in 2031</strong>.
          </Takeaway>
          <section style={card}>
            <h3 style={h3}>How much each toll covers</h3>
            <div style={{ height: 16, borderRadius: 2, overflow: 'hidden', display: 'flex', background: 'rgba(255, 255, 255, 0.14)', marginTop: 10 }}>
              <div style={{ width: '50%', background: '#FCCC0A' }} />
              <div style={{ width: '25%', background: '#FF6319' }} />
              <div style={{ width: '25%', background: '#EE352E' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10, fontSize: '12px' }}>
              <Legend color="#FCCC0A" text="$9 toll (today)" value="~$7B–$8B" />
              <Legend color="#FF6319" text="$12 toll (2028)" value="more of the $15B" />
              <Legend color="#EE352E" text="$15 toll (2031)" value="full $15B" />
            </div>
            <p style={{ margin: '12px 0 0', fontSize: '12px', color: '#D4D4D8', lineHeight: 1.5 }}>
              The $15B is made up of <strong>$13.1B in long-term bonds</strong> plus <strong>pay-as-you-go cash</strong>. Bond payments are paused for the first 3 years, then the toll money services decades of debt.
            </p>
          </section>
        </>
      ) : (
        <>
          <Takeaway accent="#6CBE45">
            In year one, <strong style={{ color: '#6CBE45' }}>$562M</strong> in net toll cash went to back{' '}
            <strong>$1.75B in short-term bridge loans</strong> — while about <strong style={{ color: '#FCCC0A' }}>$496M</strong> of early project spending came from borrowed money.
          </Takeaway>
          <section style={card}>
            <h3 style={h3}>The $1.75B in short-term bridge loans</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>
              {[
                { amt: 750, label: 'Short-term bridge loan (payroll tax backed)' },
                { amt: 500, label: 'Short-term bridge loan (toll authority backed)' },
                { amt: 500, label: 'Short-term bridge loan, due Oct 1, 2027' },
              ].map((n, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: 3 }}>
                    <span style={{ color: '#D4D4D8' }}>{n.label}</span>
                    <span className="font-mono-num" style={{ color: '#A7A9AC', fontWeight: 800 }}>${n.amt}M</span>
                  </div>
                  <div style={{ height: 8, background: 'rgba(255, 255, 255, 0.12)', borderRadius: 2 }}>
                    <div style={{ width: `${(n.amt / 750) * 100}%`, height: '100%', background: '#A7A9AC', borderRadius: 2 }} />
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: '12px 0 0', fontSize: '11.5px', color: '#A1A1AA', lineHeight: 1.5 }}>
              By law, net toll money is kept out of the MTA's day-to-day operating budget and split 80% subways &amp; buses / 10% LIRR / 10% Metro-North. Exact loan names are in Risks &amp; Sources.
            </p>
          </section>
        </>
      )}

      {/* Mortgage Multiplier tank */}
      <section style={card}>
        <h3 style={h3}>The Mortgage Multiplier</h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, marginTop: 12, justifyContent: 'center' }}>
          <Tank label="Year 1 net toll cash" value="$0.56B" fill={0.56 / 15} color="#FCCC0A" />
          <div style={{ fontSize: '20px', color: '#8E8E93', paddingBottom: 40 }}>→</div>
          <Tank label="Borrowed for transit" value="$15B" fill={1} color="#EE352E" />
        </div>
        <p style={{ margin: '12px 0 0', fontSize: '12px', color: '#D4D4D8', textAlign: 'center', lineHeight: 1.5 }}>
          About <strong className="font-mono-num" style={{ color: '#EE352E' }}>27×</strong> year one's net toll cash is being borrowed against future tolls.
        </p>
        <p style={{ margin: '6px 0 0', fontSize: '10.5px', color: '#8E8E93', textAlign: 'center' }}>
          The 3D map columns show {debt ? 'each project’s share of the $15B borrowed promise' : 'each project’s share of early borrowed spending'}.
        </p>
      </section>
    </>
  );
};

const Tank: React.FC<{ label: string; value: string; fill: number; color: string }> = ({ label, value, fill, color }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
    <div style={{ width: 64, height: 120, borderRadius: 4, border: `1.5px solid ${color}aa`, background: '#0A0A0B', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.max(4, fill * 100)}%`, background: color }} />
    </div>
    <span className="font-mono-num" style={{ fontSize: '14px', fontWeight: 800, color }}>{value}</span>
    <span style={{ fontSize: '10.5px', color: '#A1A1AA', textAlign: 'center', maxWidth: 100 }}>{label}</span>
  </div>
);

const Legend: React.FC<{ color: string; text: string; value: string }> = ({ color, text, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <span style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
    <span style={{ color: '#D4D4D8', flex: 1 }}>{text}</span>
    <span className="font-mono-num" style={{ color: '#FFFFFF', fontWeight: 700 }}>{value}</span>
  </div>
);

/* ---------------- Tab 3: Global Cost Check ---------------- */
const GlobalTab: React.FC = () => {
  const { peerIndex, setPeerIndex, showReachRing, setShowReachRing, setMobileTab } = useTollStore();
  const [whyOpen, setWhyOpen] = useState(false);
  const peer = INTERNATIONAL_PEERS[peerIndex] ?? INTERNATIONAL_PEERS[1];
  const nyc = INTERNATIONAL_PEERS[0];
  const ratio = (peer.milesFor15B / nyc.milesFor15B);
  const ratioText = ratio >= 10 ? Math.round(ratio).toString() : ratio.toFixed(1);
  const maxMi = 68;

  return (
    <>
      <Takeaway accent={peer.color}>
        For <strong>$15B</strong>, New York builds about <strong style={{ color: '#EE352E' }}>3.5 miles</strong> of subway.{' '}
        {peer.id === 'nyc-sas2' ? (
          <>Pick another city below to compare.</>
        ) : (
          <>At {peer.name} prices, the same money builds about <strong style={{ color: peer.color }}>{peer.milesFor15B.toFixed(1)} miles</strong> — {ratioText}× more.</>
        )}
      </Takeaway>

      <section style={card}>
        <input
          type="range"
          min={0}
          max={INTERNATIONAL_PEERS.length - 1}
          step={1}
          value={peerIndex}
          onChange={(e) => setPeerIndex(Number(e.target.value))}
          className="civic-slider"
          aria-label="Compare subway cost by country"
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
          {INTERNATIONAL_PEERS.map((p, i) => {
            const sel = i === peerIndex;
            const short = p.shortLabel ?? p.country;
            return (
              <button key={p.id} onClick={() => setPeerIndex(i)} style={{ padding: '4px 8px', borderRadius: 2, border: sel ? `1px solid ${p.color}` : '1px solid rgba(255, 255, 255, 0.16)', background: sel ? `${p.color}22` : '#0A0A0B', color: sel ? '#FFFFFF' : '#A1A1AA', fontSize: '11px', fontWeight: sel ? 700 : 500, cursor: 'pointer' }}>
                {short}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: '10px', color: '#8E8E93', fontWeight: 600, letterSpacing: '0.02em' }}>
          <span>Cost per mile (PPP)</span>
          <span>What $15B builds</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 8 }}>
          {INTERNATIONAL_PEERS.map((p, i) => {
            const sel = i === peerIndex || i === 0;
            return (
              <div key={p.id} style={{ opacity: sel ? 1 : 0.55 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: 4 }}>
                  <span style={{ color: '#FFFFFF', fontWeight: sel ? 700 : 500 }}>{p.displayName ?? p.name}</span>
                  <span className="font-mono-num" style={{ fontWeight: 800, whiteSpace: 'nowrap', marginLeft: 8 }}>
                    <span style={{ color: '#D4D4D8', fontWeight: 600 }}>{p.costLabel}</span>
                    <span style={{ color: '#8E8E93' }}> · </span>
                    <span style={{ color: p.color }}>{p.milesLabel ?? p.milesFor15B.toFixed(1) + ' mi'}</span>
                  </span>
                </div>
                <div style={{ height: i === 0 ? 9 : 11, background: 'rgba(255, 255, 255, 0.12)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${Math.max(3, (p.milesFor15B / maxMi) * 100)}%`, height: '100%', background: p.color, borderRadius: 2, transition: 'width 0.25s' }} />
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => { setShowReachRing(!showReachRing); if (!showReachRing) setMobileTab('map'); }}
          style={{ marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 2, border: showReachRing ? `1px solid ${peer.color}` : '1px solid rgba(255, 255, 255, 0.22)', background: showReachRing ? `${peer.color}22` : '#18181B', color: '#FFFFFF', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
        >
          <Compass size={13} />
          <span>{showReachRing ? 'Comparison circles shown on 3D map' : 'Show comparison circles on 3D map'}</span>
        </button>
      </section>

      <section style={card} aria-label="Elite systems vs. NYC">
        <h3 style={h3}>Elite Systems vs. NYC</h3>
        <div className="elite-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginTop: 10 }}>
          {ELITE_CARDS.map((c) => (
            <div key={c.title} style={{ background: '#18181B', border: '1px solid rgba(255, 255, 255, 0.12)', borderTop: '2px solid ' + c.color, borderRadius: 2, padding: '9px 10px', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#FFFFFF' }}>{c.title}</div>
              <div className="font-mono-num" style={{ fontSize: '16px', fontWeight: 800, color: c.color, lineHeight: 1.15 }}>{c.stat}</div>
              <div style={{ fontSize: '11px', color: '#D4D4D8', lineHeight: 1.45 }}>{c.body}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={card}>
        <button
          onClick={() => setWhyOpen(!whyOpen)}
          aria-expanded={whyOpen}
          style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', color: '#FFFFFF', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
        >
          <span>Why NYC costs more</span>
          {whyOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {whyOpen && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 10 }}>
            {NYU_TCP_MULTIPLIERS.map((m) => (
              <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '11.5px' }}>
                <span className="font-mono-num" style={{ color: '#EE352E', fontWeight: 800, minWidth: 42 }}>{m.factor}</span>
                <span style={{ color: '#FFFFFF', fontWeight: 600, minWidth: 84 }}>{m.label}</span>
                <span style={{ color: '#A1A1AA' }}>{m.detail}</span>
              </div>
            ))}
            <p style={{ margin: '4px 0 0', fontSize: '10.5px', color: '#8E8E93' }}>Source: NYU Transit Costs Project, 2025 (purchasing-power adjusted).</p>
          </div>
        )}
      </section>
    </>
  );
};

const ELITE_CARDS: { title: string; stat: string; body: React.ReactNode; color: string }[] = [
  {
    title: 'NYC (MTA)',
    stat: '83.7% on time',
    color: '#EE352E',
    body: <>Weekday on-time performance in 2025, its best non-pandemic year — about 1 in 6 trains still late. <strong>14%</strong> of the operating budget goes to debt payments.</>,
  },
  {
    title: 'Tokyo Metro (Japan)',
    stat: '¥89.6B profit',
    color: '#FF6319',
    body: <>Profitable: <strong>¥422.4B</strong> revenue and <strong>¥89.6B (~$600M)</strong> operating profit, a 21% margin (FY ended Mar 2026). It funds upgrades without drowning in bond debt.</>,
  },
  {
    title: 'Singapore MRT',
    stat: '3.15M train-km',
    color: '#B933AD',
    body: <>Between delays over 5 minutes (LTA, Nov 2026 data); peaked at <strong>3.38M</strong> in Sept 2026. <strong>99.84%</strong> punctuality on its newest driverless line.</>,
  },
  {
    title: 'China (Shanghai / Mainland)',
    stat: '10,000+ km built',
    color: '#FF6319',
    body: <><strong>6,200+ mi</strong> of metro nationwide by end of 2025. <strong>Shanghai alone built ~900 km (~560 mi)</strong> in 30 years, with driverless trains and platform screen doors.</>,
  },
];

const card: React.CSSProperties = {
  background: '#121214',
  borderTop: '2px solid #FFFFFF',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  borderRadius: 4,
  padding: '13px 14px',
};
const h3: React.CSSProperties = { margin: 0, fontSize: '12.5px', fontWeight: 800, color: '#FFFFFF' };



