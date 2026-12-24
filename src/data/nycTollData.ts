export type BucketId = 'sgr' | 'sas2' | 'cbtc' | 'ada' | 'rolling';

export interface TimelineYearData {
  year: number;
  label: string;
  tollRate: number;
  tollBadge: string;
  grossM: number;
  opexM: number;
  opexMonthlyM: number;
  opexPct: number;
  netM: number;
  cumulativeNetB: number;
  isActual: boolean;
  dataNote: string;
  headline: string;
  milestones: string[];
  bondCoverageNote: string;
}

export interface VendorInfo {
  id: 'transcore' | 'conduent';
  name: string;
  contractValue: string;
  role: string;
  shareOfOpex: number; // proportion of annual opex
  detail: string;
}

export interface CapitalBucket {
  id: BucketId;
  name: string;
  shortName: string;
  plainName: string;
  plainFlag: string;
  plainWhen: string;
  crzAllocationB: number;
  cashYr1AllocatedM: number; // illustrative early borrowed spend share (~$496M total)
  agency: 'NYCT (80%)' | 'NYCT / Commuter Rail' | 'LIRR (10%) & Metro-North (10%)';
  lockboxShare: string;
  color: string;
  rgb: [number, number, number];
  totalProjectBudget: string;
  timeline: string;
  verifiedFigures: string[];
  procurementRedFlags: string[];
  noLedgerNote: string;
  camera: {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
  };
  nodes: {
    name: string;
    borough: string;
    coordinates: [number, number];
    weight: number;
    detail: string;
  }[];
  corridors: {
    name: string;
    path: [number, number][];
  }[];
}

export interface InternationalPeer {
  id: string;
  name: string;
  country: string;
  costPerMileM: number;
  costPerKmM: number;
  milesFor15B: number;
  extraNote?: string;
  displayName?: string;
  shortLabel?: string;
  costLabel?: string;
  milesLabel?: string;
  color: string;
  rgb: [number, number, number];
}

export interface GantryPoint {
  id: string;
  name: string;
  type: 'Bridge' | 'Tunnel' | 'Avenue';
  coordinates: [number, number];
  dailyShare: string;
  entry: EntryPointId;
}

export interface RiskItem {
  id: string;
  category: 'LEGAL' | 'FISCAL' | 'TRAFFIC' | 'TRANSIT';
  title: string;
  metric: string;
  detail: string;
  severity: 'danger' | 'warn' | 'positive';
}

export const VENDORS: VendorInfo[] = [
  {
    id: 'transcore',
    name: 'TransCore LP',
    contractValue: '$507.24M',
    role: 'Roadside Detection & Gantries',
    shareOfOpex: 0.51,
    detail: 'Design, build, operate & maintain 60th St CBD tolling gantries, RFID readers, and camera infrastructure.',
  },
  {
    id: 'conduent',
    name: 'Conduent Transportation',
    contractValue: '~$488M',
    role: 'E-ZPass / Tolls by Mail CSC',
    shareOfOpex: 0.49,
    detail: 'Customer Service Center, billing, collections, and Tolls by Mail back-office processing.',
  },
];

export const DEBT_STACK = {
  totalPromiseB: 15.0,
  plannedLongTermBondsB: 13.1,
  paygoAndOtherB: 1.9,
  baseTollCapRange: '$7B–$8B',
  yr1NetM: 562.03,
  earlyBorrowedSpendM: 496,
  cpocSecuredDec2026M: 1799,
  bridgeTotalB: 1.75,
  bridgeNotes: [
    { name: 'PMT Bond Anticipation Notes (BANs)', amountM: 750, note: 'Short-term bridge financing backed by Payroll Mobility Tax' },
    { name: 'TBTA Subordinate BANs', amountM: 500, note: 'Triborough Bridge & Tunnel Authority subordinate bridge notes' },
    { name: 'CRZ Term Loan', amountM: 500, note: 'Matures Oct 1, 2027 — bridged before long-term CRZ bonds' },
  ],
  longTermNote: '$13.1B planned long-term CRZ bonds (3-year principal deferral; added to 2027 bond authorization Dec 14, 2026) + PAYGO = $15B.',
};

export const TIMELINE_YEARS: TimelineYearData[] = [
  {
    year: 2025,
    label: '2025 Actuals',
    tollRate: 9,
    tollBadge: '$9 Base Phase',
    grossM: 701.24,
    opexM: 139.21,
    opexMonthlyM: 11.60,
    opexPct: 19.9,
    netM: 562.03,
    cumulativeNetB: 0.562,
    isActual: true,
    dataNote: 'Jan 5 – Dec 31, 2025 Actuals',
    headline: 'Year 1 beats $500M net target (+12.4%), but net cash backs bridge notes while ~$496M early spend is borrowed.',
    milestones: [
      '$701.24M gross revenue · $139.21M opex ($11.60M/mo, 19.9%) · $562.03M net (+12.4% vs $500M target)',
      '-11% (-27M) vehicle entries into CBD; CBD bus reliability improved +9.2%',
      '~$350M systemwide unpaid MTA tolls across bridges, tunnels & cordon',
      'Year 1 net backs $1.75B bridge stack (PMT BANs, TBTA Sub BANs, CRZ Term Loan)',
    ],
    bondCoverageNote: '$9 toll alone only backs ~$7B–$8B in long-term debt; requires 2028 ($12) & 2031 ($15) hikes.',
  },
  {
    year: 2026,
    label: '2026 YTD',
    tollRate: 9,
    tollBadge: '$9 Base Phase',
    grossM: 665.66,
    opexM: 100.06,
    opexMonthlyM: 9.10,
    opexPct: 15.0,
    netM: 565.60,
    cumulativeNetB: 1.128,
    isActual: true,
    dataNote: 'YTD Jan–Nov 2026 (11 mos)',
    headline: 'Opex drops to 15.0%; Judge Liman vacates USDOT termination (Mar 3); $13.1B CRZ bonds authorized (Dec 14).',
    milestones: [
      'Jan–Nov YTD (11 mos): $665.66M gross · $100.06M opex ($9.10M/mo, 15.0%) · $565.60M net (+12.7% vs forecast; Jan–Apr $205.3M net)',
      'Cumulative net revenue hits $1.128B; $1,799M secured in Dec 2026 CPOC',
      'Mar 3: Judge Liman vacated USDOT termination of congestion pricing',
      'Dec 14: $13.1B CRZ bonds added to 2027 auth · Dec 16: $581M ADA & $1.75B/$2.4B 6 Av CBTC awards',
    ],
    bondCoverageNote: 'Operating efficiency improved ($9.10M/mo), yet $15B bond math still depends on future toll hikes.',
  },
  {
    year: 2027,
    label: '2027 Appeal & Bonds',
    tollRate: 9,
    tollBadge: '$9 Base Phase',
    grossM: 725.0,
    opexM: 108.0,
    opexMonthlyM: 9.0,
    opexPct: 14.9,
    netM: 617.0,
    cumulativeNetB: 1.745,
    isActual: false,
    dataNote: 'Projected · Legal & Debt Inflection',
    headline: 'Second Circuit appeal (No. 26-1213) oral argument proposed week of Mar 15; $500M Term Loan matures Oct 1.',
    milestones: [
      'Week of Mar 15, 2027 (proposed): Second Circuit oral argument in appeal No. 26-1213',
      'Oct 1, 2027: $500M CRZ Term Loan matures; refinanced into long-term debt',
      'Long-term CRZ bond issuance ($13.1B program) begins with 3-year principal deferral',
    ],
    bondCoverageNote: '3-year principal deferral eases near-term debt service before 2028 toll hike kicks in.',
  },
  {
    year: 2028,
    label: '2028 Hike ($12)',
    tollRate: 12,
    tollBadge: '$12 Hike (+33%)',
    grossM: 825.0,
    opexM: 115.0,
    opexMonthlyM: 9.58,
    opexPct: 13.9,
    netM: 710.0,
    cumulativeNetB: 2.455,
    isActual: false,
    dataNote: 'Scheduled Toll Step-Up #1',
    headline: 'Toll steps up to $12 to hit ~$700M/yr net revenue required for TBTA bond coverage ratios.',
    milestones: [
      'Scheduled toll hike from $9 → $12 (+33%) takes effect',
      '~$700M/yr net revenue threshold required to support long-term CRZ bond covenants',
      'Heavy civil & station excavation active on SAS Phase 2 and 6 Av CBTC',
    ],
    bondCoverageNote: 'Step-up #1 unlocks ~75% of the $15B bonding capacity; $15 hike still baked into full debt curve.',
  },
  {
    year: 2029,
    label: '2029 M9A Start',
    tollRate: 12,
    tollBadge: '$12 Phase',
    grossM: 838.0,
    opexM: 118.0,
    opexMonthlyM: 9.83,
    opexPct: 14.1,
    netM: 720.0,
    cumulativeNetB: 3.175,
    isActual: false,
    dataNote: 'Projected · Fleet & Debt Ramp',
    headline: 'First Alstom M9A commuter railcars begin delivery (2029–2032); principal deferral window nears end.',
    milestones: [
      'Alstom M9A railcar deliveries begin (316 cars, $2.3B contract, 2029–2032)',
      'Debt service obligations climb as 3-year principal deferral period winds down',
      'ADA elevator clusters & Fulton-Liberty CBTC phases enter commissioning',
    ],
    bondCoverageNote: 'Bondholders price in the statutory 2031 hike to $15 as principal amortization approaches.',
  },
  {
    year: 2030,
    label: '2030 Deferral End',
    tollRate: 12,
    tollBadge: '$12 Phase',
    grossM: 850.0,
    opexM: 120.0,
    opexMonthlyM: 10.0,
    opexPct: 14.1,
    netM: 730.0,
    cumulativeNetB: 3.905,
    isActual: false,
    dataNote: 'Projected · Principal Repayment Begins',
    headline: '3-year bond principal deferral ends; full principal + interest pressure hits the Lockbox Chamber.',
    milestones: [
      '3-year principal deferral on initial CRZ long-term bonds expires',
      'M9A commuter railcar deliveries continue across LIRR & Metro-North',
      'Countdown to final scheduled $15 toll step-up baked into bond covenants',
    ],
    bondCoverageNote: 'Full principal + interest amortization requires the 2031 $15 rate to maintain coverage.',
  },
  {
    year: 2031,
    label: '2031 Hike ($15)',
    tollRate: 15,
    tollBadge: '$15 Hike (+67% vs 2025)',
    grossM: 985.0,
    opexM: 125.0,
    opexMonthlyM: 10.42,
    opexPct: 12.7,
    netM: 860.0,
    cumulativeNetB: 4.765,
    isActual: false,
    dataNote: 'Scheduled Toll Step-Up #2',
    headline: 'Scheduled hike to $15 baked into TBTA bond math — +67% above the 2025 launch toll.',
    milestones: [
      'Scheduled toll hike from $12 → $15 (+67% vs original $9 toll)',
      '~$860M/yr net revenue sustains full $15B long-term debt-service profile',
      'Most toll dollars now service 30-year TBTA bondholders rather than new cash PAYGO',
    ],
    bondCoverageNote: 'Full $15B debt stack now serviced by $15 peak tolls for decades to come.',
  },
  {
    year: 2032,
    label: '2032 SAS Ph2 Target',
    tollRate: 15,
    tollBadge: '$15 Full Phase',
    grossM: 1005.0,
    opexM: 128.0,
    opexMonthlyM: 10.67,
    opexPct: 12.7,
    netM: 877.0,
    cumulativeNetB: 5.642,
    isActual: false,
    dataNote: 'Target Completion Horizon',
    headline: 'Second Avenue Subway Phase 2 target completion (Fall 2032) & M9A railcar deliveries finish — 7+ years after toll launch.',
    milestones: [
      'Second Avenue Subway Phase 2 (96th St → 125th St) target completion: Fall 2032',
      'Final batch of 316 Alstom M9A commuter railcars delivered (2029–2032)',
      'New Yorkers have paid $5.6B+ in net tolls while TBTA bondholders collect decades of debt service',
    ],
    bondCoverageNote: 'Projects finish years after drivers begin paying; $15B debt remains on books for ~30 years.',
  },
];

export const INTERNATIONAL_PEERS: InternationalPeer[] = [
  {
    id: 'nyc-sas2',
    name: 'NYC SAS Phase 2',
    country: 'United States (NYC)',
    costPerMileM: 4310,
    costPerKmM: 2680,
    milesFor15B: 3.5,
    extraNote: 'SAS Ph1 was $3.93B/mi ($2,440M/km)',
    displayName: 'NYC (2nd Ave Subway Ph. 2)',
    shortLabel: 'NYC',
    costLabel: '$4.31B/mi',
    milesLabel: '3.5 mi',
    color: '#ef4444',
    rgb: [239, 68, 68],
  },
  {
    id: 'singapore',
    name: 'Singapore MRT',
    country: 'Singapore',
    costPerMileM: 1000,
    costPerKmM: 621,
    milesFor15B: 15.0,
    extraNote: 'Downtown / Thomson-East Coast lines, $952M–$1.06B/mi; 100% underground, driverless, platform screen doors',
    displayName: 'Singapore MRT (Downtown / Thomson-East Coast)',
    shortLabel: 'Singapore',
    costLabel: '~$1.00B/mi',
    milesLabel: '~15.0 mi',
    color: '#a78bfa',
    rgb: [167, 139, 250],
  },
  {
    id: 'tokyo',
    name: 'Tokyo Metro Fukutoshin Line',
    country: 'Japan',
    costPerMileM: 571,
    costPerKmM: 355,
    milesFor15B: 26.3,
    extraNote: 'Fukutoshin Line, 2025 $',
    displayName: 'Tokyo Metro (Fukutoshin Line)',
    shortLabel: 'Tokyo',
    costLabel: '$571M/mi',
    milesLabel: '~26.3 mi',
    color: '#f472b6',
    rgb: [244, 114, 182],
  },
  {
    id: 'paris',
    name: 'Grand Paris Express',
    country: 'France',
    costPerMileM: 530,
    costPerKmM: 329,
    milesFor15B: 28.3,
    extraNote: 'France national avg: $255M/km',
    displayName: 'Grand Paris Express',
    shortLabel: 'Paris',
    costLabel: '$530M/mi',
    milesLabel: '28.3 mi',
    color: '#f59e0b',
    rgb: [245, 158, 11],
  },
  {
    id: 'china',
    name: 'China Typical Underground',
    country: 'China',
    costPerMileM: 360,
    costPerKmM: 224,
    milesFor15B: 41.7,
    extraNote: '$305M–$420M/mi range, purchasing-power adjusted',
    displayName: 'China (Typical Underground)',
    shortLabel: 'China',
    costLabel: '~$360M/mi',
    milesLabel: '~41.7 mi',
    color: '#fb7185',
    rgb: [251, 113, 133],
  },
  {
    id: 'milan',
    name: 'Milan M4',
    country: 'Italy',
    costPerMileM: 294,
    costPerKmM: 183,
    milesFor15B: 51.0,
    extraNote: 'Italy national avg: $168M/km',
    displayName: 'Milan M4',
    shortLabel: 'Milan',
    costLabel: '$294M/mi',
    milesLabel: '51.0 mi',
    color: '#10b981',
    rgb: [16, 185, 129],
  },
  {
    id: 'spain',
    name: 'Spain (Madrid)',
    country: 'Spain',
    costPerMileM: 224,
    costPerKmM: 139,
    milesFor15B: 67.0,
    displayName: 'Spain (Madrid)',
    shortLabel: 'Spain',
    costLabel: '$224M/mi',
    milesLabel: '67.0 mi',
    color: '#22c55e',
    rgb: [34, 197, 94],
  },
  {
    id: 'sweden',
    name: 'Sweden Peer Avg',
    country: 'Sweden',
    costPerMileM: 417,
    costPerKmM: 259,
    milesFor15B: 36.0,
    displayName: 'Sweden (peer avg)',
    shortLabel: 'Sweden',
    costLabel: '$417M/mi',
    milesLabel: '36.0 mi',
    color: '#eab308',
    rgb: [234, 179, 8],
  },
  {
    id: 'turkey',
    name: 'Turkey Peer Avg',
    country: 'Turkey',
    costPerMileM: 220,
    costPerKmM: 137,
    milesFor15B: 68.0,
    displayName: 'Turkey (peer avg)',
    shortLabel: 'Turkey',
    costLabel: '$220M/mi',
    milesLabel: '68.0 mi',
    color: '#34d399',
    rgb: [52, 211, 153],
  },
];

export const NYU_TCP_MULTIPLIERS = [
  { label: 'Stations', factor: '×2.06', detail: 'Cavernous deep-bore mezzanine footprints' },
  { label: 'Procurement', factor: '×1.85', detail: 'Thin 1–2 bidder pools & risk transfer premiums' },
  { label: 'Labor', factor: '×1.50', detail: 'Overstaffing & restrictive work rules' },
  { label: 'Systems', factor: '×1.35', detail: 'Bespoke specs instead of off-the-shelf standards' },
  { label: 'Soft Costs', factor: '×1.20', detail: '~21% consulting/design overhead vs. 5–10% peers' },
];

// 60th Street CBD Cordon Polygon (Manhattan south of 60th St)
export const CBD_CORDON_POLYGON: [number, number][] = [
  [-73.9935, 40.7728], // West 60th St & Hudson River
  [-73.9818, 40.7681], // Columbus Circle / 59th
  [-73.9635, 40.7604], // East 60th St & East River
  [-73.9675, 40.7485], // UN / Midtown East
  [-73.9725, 40.7335], // Stuyvesant Cove
  [-73.9742, 40.7135], // Lower East Side / Williamsburg Br
  [-73.9895, 40.7082], // Two Bridges / Manhattan Br
  [-74.0055, 40.7032], // Seaport / FiDi East
  [-74.0155, 40.7005], // Battery Park
  [-74.0185, 40.7130], // Battery Park City / WTC
  [-74.0128, 40.7325], // West Village / Hudson River Park
  [-74.0092, 40.7515], // Chelsea Piers / Hudson Yards
  [-73.9998, 40.7652], // Hell's Kitchen / W 50s
  [-73.9935, 40.7728],
];

// 60th Street Northern Gantry Line
export const SIXTIETH_ST_LINE: [number, number][] = [
  [-73.9935, 40.7728],
  [-73.9818, 40.7681],
  [-73.9635, 40.7604],
];

export const ENTRY_GANTRIES: GantryPoint[] = [
  { id: 'queensboro', name: 'Queensboro Bridge', type: 'Bridge', coordinates: [-73.9585, 40.7570], dailyShare: 'East River · Queens → Midtown', entry: 'cordon' },
  { id: 'midtown-tunnel', name: 'Queens-Midtown Tunnel', type: 'Tunnel', coordinates: [-73.9655, 40.7445], dailyShare: 'East River · MTA Bridges & Tunnels', entry: 'mta-tunnel' },
  { id: 'lincoln-tunnel', name: 'Lincoln Tunnel', type: 'Tunnel', coordinates: [-74.0020, 40.7605], dailyShare: 'Hudson River · NJ → Midtown', entry: 'pa-tunnel' },
  { id: 'holland-tunnel', name: 'Holland Tunnel', type: 'Tunnel', coordinates: [-74.0110, 40.7275], dailyShare: 'Hudson River · NJ → Lower Manhattan', entry: 'pa-tunnel' },
  { id: 'brooklyn-bridge', name: 'Brooklyn Bridge', type: 'Bridge', coordinates: [-73.9968, 40.7061], dailyShare: 'East River · Brooklyn → Civic Center', entry: 'cordon' },
  { id: 'manhattan-bridge', name: 'Manhattan Bridge', type: 'Bridge', coordinates: [-73.9908, 40.7075], dailyShare: 'East River · Brooklyn → Chinatown', entry: 'cordon' },
  { id: 'williamsburg-bridge', name: 'Williamsburg Bridge', type: 'Bridge', coordinates: [-73.9722, 40.7135], dailyShare: 'East River · Brooklyn → LES', entry: 'cordon' },
  { id: 'hugh-carey', name: 'Hugh L. Carey Tunnel', type: 'Tunnel', coordinates: [-74.0135, 40.7015], dailyShare: 'Brooklyn → Battery · MTA Bridges & Tunnels', entry: 'mta-tunnel' },
  { id: '60th-avenues', name: '60th St Avenues Gantries', type: 'Avenue', coordinates: [-73.9735, 40.7646], dailyShare: 'Lexington · Park · 5th · Broadway · WSH', entry: 'cordon' },
];

export const CBD_HUB_COORDS: [number, number] = [-73.9815, 40.7485]; // Midtown Lockbox Hub

export const CAPITAL_BUCKETS: CapitalBucket[] = [
  {
    id: 'sgr',
    plainName: "Basic Repairs",
    plainFlag: "Big bundled repair contracts often draw only 1–2 bidders, and about 21% of costs go to consultants vs. 5–10% abroad.",
    plainWhen: "Rolling repairs, 2025–2032",
    name: 'State of Good Repair',
    shortName: 'SGR',
    crzAllocationB: 5.0,
    cashYr1AllocatedM: 165,
    agency: 'NYCT / Commuter Rail',
    lockboxShare: '80% NYCT · 10% LIRR · 10% MNR pool',
    color: '#38bdf8',
    rgb: [56, 189, 248],
    totalProjectBudget: '$5.0B CRZ allocation (systemwide capital core)',
    timeline: 'Multi-year 2025–2032 rolling deployments',
    verifiedFigures: [
      '$5.0B largest share (33.3%) of the $15B CRZ capital program',
      'Covers track, power substations, depots, line structures & switches across all 5 boroughs',
      'Part of $1,799M total CRZ-backed capital commitments secured in Dec 2026 CPOC',
    ],
    procurementRedFlags: [
      '21% consulting & soft-cost overhead vs. 5–10% international peer benchmark',
      'Bundled multi-year rehab contracts frequently draw only 1–2 qualified bidders',
      'Pooled with general capital funds — impossible for riders to verify which repairs tolls paid for',
    ],
    noLedgerNote: 'MTA labels projects "Enabled by Congestion Pricing" — there is NO project-level toll ledger. Tolls are pooled into fungible TBTA debt service.',
    camera: { longitude: -73.955, latitude: 40.728, zoom: 11.2, pitch: 52, bearing: -15 },
    nodes: [
      { name: '207th St Yard & Tracks', borough: 'Manhattan', coordinates: [-73.916, 40.867], weight: 1.0, detail: 'Subway overhaul shop & track infrastructure' },
      { name: 'Coney Island Complex', borough: 'Brooklyn', coordinates: [-73.979, 40.586], weight: 1.15, detail: 'Major rail yard & power substation SGR' },
      { name: 'Corona Yard & Flushing Line', borough: 'Queens', coordinates: [-73.848, 40.753], weight: 1.0, detail: '7 Line viaduct & depot rehabilitation' },
      { name: 'Westchester Yard / Pelham', borough: 'Bronx', coordinates: [-73.842, 40.838], weight: 0.9, detail: 'Elevated structure & substation renewal' },
      { name: 'St. George / SIR Power', borough: 'Staten Island', coordinates: [-74.074, 40.643], weight: 0.75, detail: 'Staten Island Railway SGR & substations' },
    ],
    corridors: [],
  },
  {
    id: 'sas2',
    plainName: "2nd Ave Subway",
    plainFlag: "About $4.3B per mile — among the most expensive subway miles in the world, and not due until Fall 2032.",
    plainWhen: "Opens Fall 2032",
    name: 'Second Avenue Subway Ph 2',
    shortName: 'SAS Ph 2',
    crzAllocationB: 3.0,
    cashYr1AllocatedM: 110,
    agency: 'NYCT (80%)',
    lockboxShare: 'NYCT 80% Lockbox · East Harlem Extension',
    color: '#ef4444',
    rgb: [239, 68, 68],
    totalProjectBudget: '$6.968B budget / $7.70B w/ financing ($3.0B CRZ share)',
    timeline: 'Target completion: Fall 2032',
    verifiedFigures: [
      '$3.0B CRZ contribution toward $6.968B budget ($7.70B including financing)',
      '1.75 miles (96th St → 125th St, East Harlem): $4.31B/mi ($2,680M/km)',
      'By comparison, $15B buys 3.5 mi at NYC SAS Ph2 rates vs. 28.3 mi in Paris or 51.0 mi in Milan',
    ],
    procurementRedFlags: [
      'NYU TCP multipliers: Stations ×2.06, Procurement ×1.85, Labor ×1.50, Systems ×1.35, Soft Costs ×1.20',
      '21% consulting & soft-cost overhead vs. 5–10% in Spain, Italy, and France',
      'Massive deep-cavern station boxes at 106th, 116th & 125th St drive world-record per-mile costs',
    ],
    noLedgerNote: 'Tagged "Enabled by Congestion Pricing" — funds flow via fungible TBTA bond proceeds alongside federal FFGA grants, with no dedicated toll ledger.',
    camera: { longitude: -73.944, latitude: 40.796, zoom: 13.4, pitch: 58, bearing: -25 },
    nodes: [
      { name: 'SAS Ph2 · 106th St Station', borough: 'Manhattan', coordinates: [-73.9432, 40.7907], weight: 1.1, detail: 'New East Harlem deep cavern station' },
      { name: 'SAS Ph2 · 116th St Station', borough: 'Manhattan', coordinates: [-73.9388, 40.7972], weight: 1.25, detail: 'Reuses 1970s tunnel shell + mega mezzanine' },
      { name: 'SAS Ph2 · 125th St Terminal', borough: 'Manhattan', coordinates: [-73.9375, 40.8042], weight: 1.5, detail: '125th St Lexington / Metro-North transfer · Fall 2032' },
    ],
    corridors: [
      {
        name: 'Second Avenue Subway Phase 2 (96th → 125th St)',
        path: [
          [-73.9472, 40.7843], // 96th St
          [-73.9432, 40.7907], // 106th St
          [-73.9388, 40.7972], // 116th St
          [-73.9345, 40.8035], // 125th & 2nd
          [-73.9375, 40.8042], // 125th & Lex
        ],
      },
    ],
  },
  {
    id: 'cbtc',
    plainName: "Subway Signals",
    plainFlag: "Only 1–2 companies bid on NYC's custom signal systems, which keeps prices high.",
    plainWhen: "Multi-year rollout",
    name: 'CBTC Signal Modernization',
    shortName: 'CBTC',
    crzAllocationB: 3.0,
    cashYr1AllocatedM: 96,
    agency: 'NYCT (80%)',
    lockboxShare: 'NYCT 80% Lockbox · 6 Av & Fulton-Liberty',
    color: '#10b981',
    rgb: [16, 185, 129],
    totalProjectBudget: '$3.0B CRZ · Fulton-Liberty $1.9B + 6 Av $1.75B/$2.4B',
    timeline: 'Dec 16, 2026 6 Av award · Multi-year rollout',
    verifiedFigures: [
      '$3.0B CRZ allocation for Communications-Based Train Control (CBTC)',
      'Fulton-Liberty Line CBTC: $1.9B corridor modernization (Brooklyn/Queens)',
      'Dec 16, 2026: $1.75B contract ($2.4B total project) awarded for 6th Ave CBTC',
    ],
    procurementRedFlags: [
      'Thin 1–2 bidder vendor pool for NYC-customized wayside & carborne CBTC signaling',
      'NYU TCP Systems cost multiplier ×1.35 + 21% soft-cost/consulting overhead',
      'Bespoke MTA signaling specs prevent off-the-shelf European/Asian turnkey pricing',
    ],
    noLedgerNote: 'No project-level toll ledger: CBTC contracts are funded out of pooled TBTA bond proceeds and capital plan commitments ($1,799M secured in Dec 2026 CPOC).',
    camera: { longitude: -73.965, latitude: 40.715, zoom: 11.8, pitch: 52, bearing: -18 },
    nodes: [
      { name: '6 Av CBTC · Herald Sq / Midtown', borough: 'Manhattan', coordinates: [-73.9878, 40.7498], weight: 1.35, detail: 'Dec 16, 2026 award: $1.75B contract / $2.4B total' },
      { name: 'Fulton-Liberty CBTC · Broadway Jct', borough: 'Brooklyn', coordinates: [-73.9045, 40.6788], weight: 1.25, detail: '$1.9B A/C Fulton-Liberty signal modernization' },
      { name: 'Fulton-Liberty CBTC · Euclid Ave', borough: 'Brooklyn', coordinates: [-73.8722, 40.6754], weight: 1.0, detail: 'Pitkin Yard & Liberty Ave corridor signals' },
    ],
    corridors: [
      {
        name: '6th Avenue CBTC Corridor (B/D/F/M)',
        path: [
          [-73.9776, 40.7648], // 57th / 6 Av
          [-73.9813, 40.7587], // Rock Ctr
          [-73.9845, 40.7542], // Bryant Park
          [-73.9878, 40.7498], // Herald Sq
          [-73.9962, 40.7378], // 14th St
          [-74.0005, 40.7322], // W 4th St
          [-73.9958, 40.7255], // Bway-Lafayette
        ],
      },
      {
        name: 'Fulton-Liberty CBTC Corridor (A/C)',
        path: [
          [-73.9872, 40.6923], // Jay St-MetroTech
          [-73.9752, 40.6881], // Lafayette
          [-73.9502, 40.6805], // Nostrand
          [-73.9306, 40.6793], // Utica
          [-73.9045, 40.6788], // Broadway Jct
          [-73.8722, 40.6754], // Euclid
          [-73.8285, 40.6859], // Lefferts Blvd
        ],
      },
    ],
  },
  {
    id: 'ada',
    plainName: "Elevators & Ramps",
    plainFlag: "$66M–$110M per elevator station, vs. about $1.5M in Milan.",
    plainWhen: "25+ stations, ongoing",
    name: 'ADA Accessibility',
    shortName: 'ADA',
    crzAllocationB: 2.0,
    cashYr1AllocatedM: 65,
    agency: 'NYCT (80%)',
    lockboxShare: 'NYCT 80% Lockbox · 25+ Stations',
    color: '#a855f7',
    rgb: [168, 85, 247],
    totalProjectBudget: '$2.0B CRZ · $581M awarded Dec 16, 2026',
    timeline: '25+ stations across 4 boroughs · Ongoing',
    verifiedFigures: [
      '$2.0B CRZ allocation targeting 25+ subway stations across Manhattan, Brooklyn, Queens & Bronx',
      '$581M ADA package awarded Dec 16, 2026',
      'Unit cost shock: $66M–$110M per station in NYC vs. ~$1.5M per station in Milan',
    ],
    procurementRedFlags: [
      'Extreme unit cost: $66M–$110M per accessible station vs. Milan $1.5M (44×–73× higher)',
      'Utility relocation, custom hydraulic/traction elevator specs & 21% consulting overhead',
      'Thin bidder pools on bundled design-build station accessibility packages',
    ],
    noLedgerNote: 'No project-level toll ledger: ADA bundles are funded from pooled TBTA bond proceeds with "Enabled by Congestion Pricing" signage.',
    camera: { longitude: -73.935, latitude: 40.755, zoom: 11.4, pitch: 50, bearing: -14 },
    nodes: [
      { name: 'ADA Cluster · Midtown / Uptown', borough: 'Manhattan', coordinates: [-73.9685, 40.7615], weight: 1.0, detail: 'Manhattan ADA elevator retrofits ($66M–$110M/station)' },
      { name: 'ADA Cluster · Downtown Brooklyn', borough: 'Brooklyn', coordinates: [-73.9815, 40.6885], weight: 1.1, detail: 'Brooklyn hub station accessibility upgrades' },
      { name: 'ADA Cluster · Queens Blvd / Astoria', borough: 'Queens', coordinates: [-73.8915, 40.7465], weight: 1.05, detail: 'Queens elevated & underground ADA retrofits' },
      { name: 'ADA Cluster · South & Central Bronx', borough: 'Bronx', coordinates: [-73.9185, 40.8245], weight: 1.0, detail: 'Bronx ADA station cluster ($581M Dec 16, 2026 award)' },
    ],
    corridors: [],
  },
  {
    id: 'rolling',
    plainName: "New Trains & Buses",
    plainFlag: "For context, a no-bid subway car order cost $3.97M per car; new trains arrive 2029–2032, years after tolls began.",
    plainWhen: "New trains 2029–2032",
    name: 'Railcars & Buses',
    shortName: 'Railcars',
    crzAllocationB: 2.0,
    cashYr1AllocatedM: 60,
    agency: 'LIRR (10%) & Metro-North (10%)',
    lockboxShare: '10% LIRR · 10% Metro-North + NYCT Buses',
    color: '#f59e0b',
    rgb: [245, 158, 11],
    totalProjectBudget: '$2.0B CRZ · 316 Alstom M9A ($2.3B)',
    timeline: 'M9A deliveries: 2029–2032',
    verifiedFigures: [
      '$2.0B CRZ allocation supporting commuter railcars & zero-emission buses',
      '316 Alstom M9A commuter railcars ($2.3B contract) delivering 2029–2032 for LIRR & Metro-North',
      'Procurement benchmark: no-bid R268 subway car order priced at $3.97M per car',
    ],
    procurementRedFlags: [
      'No-bid / single-source rolling stock context: R268 subway cars awarded without competitive bidding at $3.97M/car',
      'Thin 1–2 manufacturer bidder pools (Alstom / Kawasaki) for NYC-bespoke railcar dimensions',
      'Years-long delivery lag: drivers pay tolls in 2025–2028 before M9A trains arrive in 2029–2032',
    ],
    noLedgerNote: 'Statutory NY PAL § 553-j reserves 10% for LIRR and 10% for Metro-North, yet pooled bond financing means no individual toll dollar maps to a specific train car.',
    camera: { longitude: -73.895, latitude: 40.768, zoom: 11.1, pitch: 50, bearing: -16 },
    nodes: [
      { name: 'LIRR · Penn Station Hub', borough: 'Manhattan', coordinates: [-73.9935, 40.7505], weight: 1.1, detail: 'LIRR 10% lockbox share · M9A commuter fleet' },
      { name: 'LIRR · Jamaica Hub → Long Island', borough: 'Queens', coordinates: [-73.8085, 40.7005], weight: 1.25, detail: '316 Alstom M9A ($2.3B) serving Long Island (2029–2032)' },
      { name: 'Metro-North · Grand Central', borough: 'Manhattan', coordinates: [-73.9772, 40.7527], weight: 1.1, detail: 'Metro-North 10% lockbox share · M9A fleet' },
      { name: 'Metro-North · Fordham / Bronx → North', borough: 'Bronx', coordinates: [-73.8902, 40.8615], weight: 1.15, detail: 'Harlem & New Haven Lines commuter fleet upgrades' },
    ],
    corridors: [
      {
        name: 'LIRR Main Line (Penn → Jamaica → Long Island)',
        path: [
          [-73.9935, 40.7505], // Penn
          [-73.9520, 40.7445], // Sunnyside
          [-73.9025, 40.7455], // Woodside
          [-73.8445, 40.7195], // Forest Hills
          [-73.8085, 40.7005], // Jamaica
          [-73.7350, 40.7120], // Queens Village / LI border
        ],
      },
      {
        name: 'Metro-North (Grand Central → 125th St → Bronx/North)',
        path: [
          [-73.9772, 40.7527], // Grand Central
          [-73.9385, 40.8052], // Harlem-125th
          [-73.9205, 40.8285], // Melrose
          [-73.8902, 40.8615], // Fordham
          [-73.8785, 40.8895], // Woodlawn / North
        ],
      },
    ],
  },
];

export const LEGAL_FISCAL_RISKS: RiskItem[] = [
  {
    id: 'liman',
    category: 'LEGAL',
    title: 'Judge Liman Vacatur',
    metric: 'Mar 3, 2026',
    detail: 'Federal Judge Lewis Liman vacated USDOT’s attempt to terminate NYC congestion pricing, keeping tolling active.',
    severity: 'warn',
  },
  {
    id: 'second-circuit',
    category: 'LEGAL',
    title: '2nd Circuit Appeal',
    metric: 'No. 26-1213',
    detail: 'Federal appeal ongoing; oral argument proposed for the week of Mar 15, 2027 — clouding long-term bond certainty.',
    severity: 'danger',
  },
  {
    id: 'unpaid-tolls',
    category: 'FISCAL',
    title: 'Unpaid MTA Tolls',
    metric: '~$350M (2025)',
    detail: 'Systemwide unpaid MTA tolls totaled ~$350M in 2025 (ghost plates, obscured tags, and uncollected Tolls by Mail).',
    severity: 'danger',
  },
  {
    id: 'vehicle-entries',
    category: 'TRAFFIC',
    title: 'CBD Vehicle Entries',
    metric: '-11% (-27M)',
    detail: '27 million fewer vehicle entries into the 60th St CBD cordon in 2025 compared to baseline traffic.',
    severity: 'positive',
  },
  {
    id: 'bus-reliability',
    category: 'TRANSIT',
    title: 'CBD Bus Reliability',
    metric: '+9.2%',
    detail: 'Measured improvement in CBD bus service reliability in 2025 following cordon launch.',
    severity: 'positive',
  },
];

export const OVERVIEW_CAMERA = {
  longitude: -73.975,
  latitude: 40.748,
  zoom: 11.5,
  pitch: 52,
  bearing: -18,
};

export function getBucketById(id: BucketId | null): CapitalBucket | undefined {
  return CAPITAL_BUCKETS.find((b) => b.id === id);
}

export function getYearData(year: number): TimelineYearData {
  return TIMELINE_YEARS.find((y) => y.year === year) ?? TIMELINE_YEARS[0];
}

// Generate geodesic circle polygon around a center point for international reach comparison
export function createCirclePolygon(
  centerLng: number,
  centerLat: number,
  radiusMiles: number,
  steps = 72
): [number, number][] {
  const earthRadiusMiles = 3958.8;
  const latRad = (centerLat * Math.PI) / 180;
  const lngRad = (centerLng * Math.PI) / 180;
  const angularDist = radiusMiles / earthRadiusMiles;
  const coords: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const bearing = (i / steps) * 2 * Math.PI;
    const sinLat =
      Math.sin(latRad) * Math.cos(angularDist) +
      Math.cos(latRad) * Math.sin(angularDist) * Math.cos(bearing);
    const ptLat = Math.asin(sinLat);
    const ptLng =
      lngRad +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angularDist) * Math.cos(latRad),
        Math.cos(angularDist) - Math.sin(latRad) * Math.sin(ptLat)
      );
    coords.push([(ptLng * 180) / Math.PI, (ptLat * 180) / Math.PI]);
  }
  return coords;
}

// ---- v2 plain-English helpers ----
export const PLAIN_MILESTONES: Record<number, string> = {
  2025: 'Toll launches Jan 5 · $562M net in year one, beating the $500M target',
  2026: 'Court keeps tolling alive (Mar 3) · $13.1B in long-term bonds approved (Dec 14)',
  2027: 'Appeals court hearing (March) · $500M bridge loan due Oct 1 · long-term bonds begin',
  2028: 'Toll rises to $12 so borrowing can be repaid',
  2029: 'New M9A trains start arriving · loan payments on principal begin soon',
  2030: 'Payments on the borrowed principal begin in full',
  2031: 'Toll rises to $15 — already assumed in the bond math',
  2032: '2nd Ave Subway Phase 2 target opening (Fall) · last new trains delivered',
};

// ---- Entry points & tunnel crossing credits ----
export type EntryPointId = 'cordon' | 'mta-tunnel' | 'pa-tunnel';

export interface EntryPointDef {
  id: EntryPointId;
  name: string;
  pillLabel: string;
  credit: number; // peak E-ZPass crossing credit
}

export const ENTRY_POINTS: EntryPointDef[] = [
  { id: 'cordon', name: '60th St & Free Bridges', pillLabel: '60th St / Bridges', credit: 0 },
  { id: 'mta-tunnel', name: 'Queens-Midtown / Hugh L. Carey Tunnel', pillLabel: 'MTA Tunnels', credit: 1.5 },
  { id: 'pa-tunnel', name: 'Lincoln / Holland Tunnel', pillLabel: 'NJ Tunnels', credit: 3.0 },
];

export const ENTRY_FOOTNOTE =
  'Peak E-ZPass car, once/day. Overnight (9pm–5am wkdays / 9pm–9am wkends): $2.25 (no credit). Tolls by Mail: $13.50 (no credit). FDR Dr / West Side Hwy (9A) bypass: $0. Trucks pay $14.40–$21.60 every entry.';

export function getEntryPoint(id: EntryPointId): EntryPointDef {
  return ENTRY_POINTS.find((e) => e.id === id) ?? ENTRY_POINTS[0];
}

export function netCongestionToll(id: EntryPointId, baseRate: number): number {
  return +(baseRate - getEntryPoint(id).credit).toFixed(2);
}

export function fmtMoney(n: number): string {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

// Separate tunnel toll (not congestion pricing), peak E-ZPass
export function separateTunnelToll(id: EntryPointId, year: number): { amount: number; label: string } | null {
  if (id === 'mta-tunnel') {
    return { amount: 7.46, label: year >= 2026 ? '$7.46 MTA tunnel toll (NY E-ZPass, since Jan 4, 2026)' : '$7.46 MTA tunnel toll (NY E-ZPass rate from Jan 4, 2026)' };
  }
  if (id === 'pa-tunnel') {
    return year >= 2027
      ? { amount: 17.67, label: '$17.67 Port Authority tunnel toll (peak E-ZPass, from Jan 3, 2027)' }
      : { amount: 16.79, label: '$16.79 Port Authority tunnel toll (peak E-ZPass, 2026)' };
  }
  return null;
}

export function entryNote(id: EntryPointId, year: number): string | null {
  if (id === 'mta-tunnel') {
    const net = netCongestionToll(id, year >= 2031 ? 15 : year >= 2028 ? 12 : 9);
    return `Your $7.46 tunnel toll goes to MTA Bridges & Tunnels operations/surplus—only the ${fmtMoney(net)} net congestion charge enters this $15B lockbox.`;
  }
  if (id === 'pa-tunnel') {
    const net = netCongestionToll(id, year >= 2031 ? 15 : year >= 2028 ? 12 : 9);
    const pa = year >= 2027 ? '$16.79 ($17.67 in 2027)' : '$16.79';
    return `Your ${pa} tunnel toll goes to the Port Authority (PATH, bus terminal, bridges)—$0 goes to the MTA. Only the ${fmtMoney(net)} net congestion charge enters this lockbox.`;
  }
  return null;
}
