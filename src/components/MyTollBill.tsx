import React, { useMemo, useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';
import { useTollStore } from '../store/useTollStore';
import { OdometerNumber } from './OdometerNumber';
import {
  ENTRY_POINTS,
  EntryPointId,
  fmtMoney,
  getEntryPoint,
} from '../data/nycTollData';

type PayMethod = 'peak' | 'overnight' | 'tbm';

const PAY_METHODS: { id: PayMethod; label: string }[] = [
  { id: 'peak', label: 'Peak E-ZPass' },
  { id: 'overnight', label: 'Overnight E-ZPass' },
  { id: 'tbm', label: 'Peak Tolls by Mail' },
];

const SITE = 'https://mtareceipts.com';
const VENDOR_RATIO = 0.15; // 2026 YTD operating cost ratio
const YEARS = [
  { year: 2026, base: 9 },
  { year: 2028, base: 12 },
  { year: 2031, base: 15 },
];

function congestionCharge(entry: EntryPointId, base: number, pay: PayMethod): number {
  if (pay === 'overnight') return 2.25;
  if (pay === 'tbm') return 13.5;
  return +(base - getEntryPoint(entry).credit).toFixed(2);
}

function tunnelToll(entry: EntryPointId, year: number): number {
  if (entry === 'mta-tunnel') return 7.46;
  if (entry === 'pa-tunnel') return year >= 2027 ? 17.67 : 16.79;
  return 0;
}

const money = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });

interface BillModel {
  entry: EntryPointId;
  entryName: string;
  pay: PayMethod;
  payLabel: string;
  days: number;
  trips: number;
  mtaRoundTrip: boolean;
  rows: { year: number; base: number; congestion: number; tunnel: number; daily: number; annual: number }[];
  annualCongestion2026: number;
  vendorCut: number;
  engineCut: number;
}

function buildModel(entry: EntryPointId, pay: PayMethod, days: number, mtaRoundTrip: boolean): BillModel {
  const trips = days * 50;
  const rows = YEARS.map(({ year, base }) => {
    const congestion = congestionCharge(entry, base, pay);
    let tunnel = tunnelToll(entry, year);
    if (entry === 'mta-tunnel' && mtaRoundTrip) tunnel = +(tunnel * 2).toFixed(2);
    const daily = +(congestion + tunnel).toFixed(2);
    return { year, base, congestion, tunnel, daily, annual: +(daily * trips).toFixed(2) };
  });
  const annualCongestion2026 = +(rows[0].congestion * trips).toFixed(2);
  const vendorCut = +(annualCongestion2026 * VENDOR_RATIO).toFixed(2);
  return {
    entry,
    entryName: getEntryPoint(entry).name,
    pay,
    payLabel: PAY_METHODS.find((p) => p.id === pay)!.label,
    days,
    trips,
    mtaRoundTrip,
    rows,
    annualCongestion2026,
    vendorCut,
    engineCut: +(annualCongestion2026 - vendorCut).toFixed(2),
  };
}

function summaryText(m: BillModel): string {
  const tunnelLine =
    m.entry === 'cordon'
      ? ''
      : m.entry === 'mta-tunnel'
      ? ` + MTA tunnel toll ${m.mtaRoundTrip ? '$14.92 round trip' : '$7.46 inbound'}`
      : ' + Port Authority tunnel toll $16.79 (2026) / $17.67 (2027+)';
  return [
    'NYC DRIVER TOLL RECEIPT',
    `Crossing: ${m.entryName} · ${m.payLabel}`,
    `${m.days} days/week (${m.trips} trips/yr)`,
    `Daily total (2026): ${money(m.rows[0].daily)} = ${fmtMoney(m.rows[0].congestion)} congestion${tunnelLine}`,
    `Annual bill: 2026 ${money(m.rows[0].annual)} → 2028 ${money(m.rows[1].annual)} → 2031 ${money(m.rows[2].annual)}`,
    `Of my 2026 congestion dollars: ~15% (${money(m.vendorCut)}) to toll vendors, ~85% (${money(m.engineCut)}) to the MTA Borrowing Engine ($15B debt).`,
    'What $15B builds: NYC 3.5 mi vs Paris 28.3 mi, Milan 51 mi, Spain 67 mi.',
    'NO PROJECT-LEVEL TOLL LEDGER.',
    SITE,
  ].join('\n');
}

function drawReceipt(m: BillModel): HTMLCanvasElement {
  const W = 1200, H = 1560;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0A0A0B';
  g.fillRect(0, 0, W, H);
  // receipt paper
  g.fillStyle = '#121214';
  g.fillRect(60, 50, W - 120, H - 100);
  g.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  g.lineWidth = 2;
  g.strokeRect(60, 50, W - 120, H - 100);
  // Vignelli signature top rule
  g.fillStyle = '#FFFFFF';
  g.fillRect(60, 50, W - 120, 6);

  const mono = (size: number, weight = 500) => `${weight} ${size}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
  const dash = (y: number) => {
    g.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    g.lineWidth = 2;
    g.setLineDash([10, 10]);
    g.beginPath();
    g.moveTo(110, y);
    g.lineTo(W - 110, y);
    g.stroke();
    g.setLineDash([]);
  };
  const row = (label: string, value: string, y: number, color = '#FFFFFF', size = 30) => {
    g.font = mono(size);
    g.fillStyle = '#A1A1AA';
    g.textAlign = 'left';
    g.fillText(label, 110, y);
    g.fillStyle = color;
    g.textAlign = 'right';
    g.fillText(value, W - 110, y);
  };

  g.textAlign = 'center';
  g.fillStyle = '#FCCC0A';
  g.font = mono(26, 700);
  g.fillText('NYC CONGESTION PRICING', W / 2, 125);
  g.fillStyle = '#FFFFFF';
  g.font = mono(52, 800);
  g.fillText('NYC DRIVER TOLL RECEIPT', W / 2, 190);
  dash(225);

  g.textAlign = 'left';
  g.font = mono(28);
  g.fillStyle = '#D4D4D8';
  g.fillText(`Crossing:  ${m.entryName}`, 110, 280);
  g.fillText(`Payment:   ${m.payLabel}`, 110, 322);
  g.fillText(`Commute:   ${m.days} days/week · ${m.trips} trips/yr`, 110, 364);
  dash(400);

  row('Daily total (2026)', money(m.rows[0].daily), 455, '#FCCC0A', 34);
  row('  Congestion charge', fmtMoney(m.rows[0].congestion), 500, '#FCCC0A', 28);
  if (m.entry !== 'cordon') {
    row(
      m.entry === 'mta-tunnel' ? `  MTA tunnel toll${m.mtaRoundTrip ? ' (round trip)' : ' (inbound)'}` : '  Port Authority tunnel toll',
      fmtMoney(m.rows[0].tunnel),
      540,
      '#FF6319',
      28
    );
  }
  dash(575);

  g.textAlign = 'left';
  g.fillStyle = '#A1A1AA';
  g.font = mono(26, 700);
  g.fillText('ANNUAL BILL', 110, 625);
  row('2026  ($9 base)', money(m.rows[0].annual), 680, '#FFFFFF', 36);
  row('2028  ($12 base)', money(m.rows[1].annual), 735, '#FF6319', 36);
  row('2031  ($15 base)', money(m.rows[2].annual), 790, '#EE352E', 36);
  dash(825);

  g.textAlign = 'left';
  g.fillStyle = '#A1A1AA';
  g.font = mono(26, 700);
  g.fillText('WHERE MY 2026 CONGESTION DOLLARS GO', 110, 875);
  row('Toll vendors (~15%)', money(m.vendorCut), 925, '#FF6319', 32);
  row('MTA Borrowing Engine (~85%)', money(m.engineCut), 975, '#6CBE45', 32);
  g.font = mono(22);
  g.fillStyle = '#A1A1AA';
  g.textAlign = 'left';
  g.fillText('21% of capital project spend goes to consulting/soft costs', 110, 1020);
  g.fillText('(vs. 5–10% for global peers).', 110, 1050);
  dash(1085);

  g.fillStyle = '#A1A1AA';
  g.font = mono(26, 700);
  g.fillText('WHAT $15B OF SUBWAY MONEY BUILDS', 110, 1135);
  const bench: [string, string, string][] = [
    ['NYC', '$4.31B/mi', '3.5 mi'],
    ['Paris', '$530M/mi', '28.3 mi'],
    ['Milan', '$294M/mi', '51 mi'],
    ['Spain', '$224M/mi', '67 mi'],
  ];
  bench.forEach(([n, cost, mi], i) => {
    const y = 1185 + i * 42;
    g.font = mono(28, i === 0 ? 800 : 500);
    g.fillStyle = i === 0 ? '#EE352E' : '#FFFFFF';
    g.textAlign = 'left';
    g.fillText(n, 110, y);
    g.fillStyle = '#A1A1AA';
    g.fillText(cost, 300, y);
    g.textAlign = 'right';
    g.fillStyle = i === 0 ? '#EE352E' : '#6CBE45';
    g.fillText(mi, W - 110, y);
  });

  // stamp
  g.save();
  g.translate(W / 2, 1392);
  g.rotate(-0.06);
  g.strokeStyle = 'rgba(238, 53, 46, 0.85)';
  g.lineWidth = 5;
  g.strokeRect(-330, -38, 660, 76);
  g.fillStyle = 'rgba(238, 53, 46, 0.95)';
  g.font = mono(34, 800);
  g.textAlign = 'center';
  g.fillText('NO PROJECT-LEVEL TOLL LEDGER', 0, 12);
  g.restore();

  g.fillStyle = '#8E8E93';
  g.font = mono(24, 600);
  g.textAlign = 'center';
  g.fillText('mtareceipts.com', W / 2, 1490);
  return c;
}

export const MyTollBill: React.FC = () => {
  const { selectedEntryPoint, setEntryPoint } = useTollStore();
  const [days, setDays] = useState(5);
  const [pay, setPay] = useState<PayMethod>('peak');
  const [mtaRoundTrip, setMtaRoundTrip] = useState(false);
  const [copied, setCopied] = useState(false);

  const m = useMemo(
    () => buildModel(selectedEntryPoint, pay, days, mtaRoundTrip),
    [selectedEntryPoint, pay, days, mtaRoundTrip]
  );

  const download = () => {
    const canvas = drawReceipt(m);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nyc-driver-toll-receipt.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, 'image/png');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(m));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const tweet =
    'https://twitter.com/intent/tweet?text=' +
    encodeURIComponent(
      `My NYC toll bill: ${money(m.rows[0].annual)}/yr in 2026 → ${money(m.rows[1].annual)} in 2028 → ${money(m.rows[2].annual)} in 2031 (${m.entryName}, ${m.days} days/wk). ~85% of my congestion dollars back $15B in MTA debt. No project-level toll ledger.`
    ) +
    '&url=' +
    encodeURIComponent(SITE);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <section style={card}>
        <div style={lbl}>Where you enter</div>
        <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
          {ENTRY_POINTS.map((e) => (
            <button className="pressable" key={e.id} onClick={() => setEntryPoint(e.id, false)} style={pill(selectedEntryPoint === e.id)}>
              {e.pillLabel}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <span style={lbl}>Days per week</span>
          <span className="font-mono-num" style={{ fontSize: 11, color: '#A1A1AA' }}>{m.trips} trips/yr</span>
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <button className="pressable" key={d} onClick={() => setDays(d)} style={{ ...pill(days === d), padding: '6px 0' }}>{d}</button>
          ))}
        </div>

        <div style={{ ...lbl, marginTop: 12 }}>Payment method</div>
        <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
          {PAY_METHODS.map((p) => (
            <button className="pressable" key={p.id} onClick={() => setPay(p.id)} style={pill(pay === p.id)}>{p.label}</button>
          ))}
        </div>
        {pay !== 'peak' && selectedEntryPoint !== 'cordon' && (
          <p style={note}>Overnight and Tolls by Mail get no tunnel crossing credit.</p>
        )}

        {selectedEntryPoint === 'mta-tunnel' && (
          <>
            <div style={{ ...lbl, marginTop: 12 }}>MTA tunnel toll ($7.46 each way)</div>
            <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
              <button className="pressable" onClick={() => setMtaRoundTrip(false)} style={pill(!mtaRoundTrip)}>Inbound only · $7.46/day</button>
              <button className="pressable" onClick={() => setMtaRoundTrip(true)} style={pill(mtaRoundTrip)}>Round trip · $14.92/day</button>
            </div>
          </>
        )}
        {selectedEntryPoint === 'pa-tunnel' && (
          <p style={note}>Port Authority tunnels charge only into NYC: $16.79 peak E-ZPass in 2026, $17.67 from Jan 3, 2027.</p>
        )}
      </section>

      {/* Screenshot-ready receipt */}
      <section
        aria-label="NYC Driver Toll Receipt"
        className="font-mono-num"
        style={{
          background: '#121214',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          borderTop: '2px solid #FFFFFF',
          borderRadius: 4,
          padding: '14px 16px',
          fontSize: 12,
          color: '#FFFFFF',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#FCCC0A', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em' }}>NYC CONGESTION PRICING</div>
          <div style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 800, marginTop: 2 }}>NYC DRIVER TOLL RECEIPT</div>
        </div>
        <hr style={hr} />
        <div style={{ color: '#D4D4D8', lineHeight: 1.6 }}>
          <div>Crossing: {m.entryName}</div>
          <div>Payment: {m.payLabel}</div>
          <div>Commute: {m.days} days/week · {m.trips} trips/yr</div>
        </div>
        <hr style={hr} />
        <Line l="Daily total (2026)" v={money(m.rows[0].daily)} c="#FCCC0A" big roll />
        <Line l="  Congestion charge" v={fmtMoney(m.rows[0].congestion)} c="#FCCC0A" roll />
        {m.entry !== 'cordon' && (
          <Line
            l={m.entry === 'mta-tunnel' ? `  MTA tunnel toll${m.mtaRoundTrip ? ' (round trip)' : ' (inbound)'}` : '  Port Authority tunnel toll'}
            v={fmtMoney(m.rows[0].tunnel)}
            c="#FF6319"
            roll
          />
        )}
        <hr style={hr} />
        <div style={{ color: '#A1A1AA', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.08em', marginBottom: 4 }}>ANNUAL BILL</div>
        <Line l="2026  ($9 base)" v={money(m.rows[0].annual)} c="#FFFFFF" big roll />
        <Line l="2028  ($12 base)" v={money(m.rows[1].annual)} c="#FF6319" big roll />
        <Line l="2031  ($15 base)" v={money(m.rows[2].annual)} c="#EE352E" big roll />
        <hr style={hr} />
        <div style={{ color: '#A1A1AA', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.08em', marginBottom: 4 }}>WHERE MY 2026 CONGESTION DOLLARS GO</div>
        <Line l="Toll vendors (~15%)" v={money(m.vendorCut)} c="#FF6319" roll />
        <Line l="MTA Borrowing Engine (~85%)" v={money(m.engineCut)} c="#6CBE45" roll />
        <p style={{ margin: '6px 0 0', fontSize: 10.5, color: '#A1A1AA', lineHeight: 1.45 }}>
          Vendors: TransCore LP &amp; Conduent (2026 YTD ratio). Separately, 21% of capital project spend goes to consulting/soft-cost overhead, vs. 5–10% for global peers.
        </p>
        <hr style={hr} />
        <div style={{ color: '#A1A1AA', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.08em', marginBottom: 4 }}>WHAT $15B OF SUBWAY MONEY BUILDS</div>
        {[
          ['NYC', '$4.31B/mi', '3.5 mi'],
          ['Paris', '$530M/mi', '28.3 mi'],
          ['Milan', '$294M/mi', '51 mi'],
          ['Spain', '$224M/mi', '67 mi'],
        ].map(([n, cost, mi], i) => (
          <div key={n} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', color: i === 0 ? '#EE352E' : '#FFFFFF', fontWeight: i === 0 ? 800 : 500 }}>
            <span style={{ width: 60 }}>{n}</span>
            <span style={{ flex: 1, color: '#A1A1AA' }}>{cost}</span>
            <span style={{ color: i === 0 ? '#EE352E' : '#6CBE45' }}>{mi}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0 8px' }}>
          <span style={{ border: '2px solid rgba(238, 53, 46, 0.85)', color: '#EE352E', fontWeight: 800, padding: '4px 10px', transform: 'rotate(-3deg)', letterSpacing: '0.06em', fontSize: 11.5 }}>
            NO PROJECT-LEVEL TOLL LEDGER
          </span>
        </div>
        <div style={{ textAlign: 'center', color: '#8E8E93', fontSize: 10.5 }}>mtareceipts.com</div>
      </section>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button className="pressable" onClick={download} style={{ ...action('#FFFFFF', '#0A0A0B'), border: '1px solid #FFFFFF' }}>
          <Download size={13} /> Download PNG
        </button>
        <button className="pressable" onClick={copy} style={action('#18181B', '#FFFFFF')}>
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy Summary'}
        </button>
        <a href={tweet} target="_blank" rel="noopener noreferrer" style={{ ...action('#18181B', '#FFFFFF'), textDecoration: 'none' }}>
          <span style={{ fontWeight: 800 }}>𝕏</span> Share on X
        </a>
      </div>
    </div>
  );
};

const Line: React.FC<{ l: string; v: string; c: string; big?: boolean; roll?: boolean }> = ({ l, v, c, big, roll }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', fontSize: big ? 13.5 : 12 }}>
    <span style={{ color: '#A1A1AA', whiteSpace: 'pre' }}>{l}</span>
    <span style={{ color: c, fontWeight: 700 }}>{roll ? <OdometerNumber value={v} /> : v}</span>
  </div>
);

const card: React.CSSProperties = { background: '#121214', border: '1px solid rgba(255, 255, 255, 0.16)', borderTop: '2px solid #FFFFFF', borderRadius: 4, padding: '12px 14px' };
const lbl: React.CSSProperties = { fontSize: 10.5, fontWeight: 700, color: '#A1A1AA', letterSpacing: '0.04em', textTransform: 'uppercase' };
const note: React.CSSProperties = { margin: '6px 0 0', fontSize: 10.5, color: '#A1A1AA', lineHeight: 1.4 };
const hr: React.CSSProperties = { border: 'none', borderTop: '1px dashed rgba(255, 255, 255, 0.35)', margin: '9px 0' };

function pill(active: boolean): React.CSSProperties {
  return {
    flex: 1,
    padding: '6px 6px',
    borderRadius: 2,
    border: active ? '1px solid #FCCC0A' : '1px solid rgba(255, 255, 255, 0.18)',
    background: active ? '#FCCC0A' : '#0A0A0B',
    color: active ? '#0A0A0B' : '#A1A1AA',
    fontSize: 11,
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  };
}

function action(bg: string, color: string): React.CSSProperties {
  return {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: '8px 10px',
    borderRadius: 4,
    border: '1px solid rgba(255, 255, 255, 0.25)',
    background: bg,
    color,
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
  };
}
