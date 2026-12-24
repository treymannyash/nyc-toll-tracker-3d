import React from 'react';

/** Official MTA subway trunk-line colors. */
export const LINE_COLORS: Record<string, { bg: string; fg: string }> = {
  A: { bg: '#0039A6', fg: '#FFFFFF' },
  C: { bg: '#0039A6', fg: '#FFFFFF' },
  E: { bg: '#0039A6', fg: '#FFFFFF' },
  B: { bg: '#FF6319', fg: '#FFFFFF' },
  D: { bg: '#FF6319', fg: '#FFFFFF' },
  F: { bg: '#FF6319', fg: '#FFFFFF' },
  M: { bg: '#FF6319', fg: '#FFFFFF' },
  G: { bg: '#6CBE45', fg: '#FFFFFF' },
  L: { bg: '#A7A9AC', fg: '#FFFFFF' },
  '7': { bg: '#B933AD', fg: '#FFFFFF' },
  N: { bg: '#FCCC0A', fg: '#000000' },
  Q: { bg: '#FCCC0A', fg: '#000000' },
  R: { bg: '#FCCC0A', fg: '#000000' },
  W: { bg: '#FCCC0A', fg: '#000000' },
  J: { bg: '#996633', fg: '#FFFFFF' },
  Z: { bg: '#996633', fg: '#FFFFFF' },
  '1': { bg: '#EE352E', fg: '#FFFFFF' },
  '2': { bg: '#EE352E', fg: '#FFFFFF' },
  '3': { bg: '#EE352E', fg: '#FFFFFF' },
  '4': { bg: '#00933C', fg: '#FFFFFF' },
  '5': { bg: '#00933C', fg: '#FFFFFF' },
  '6': { bg: '#00933C', fg: '#FFFFFF' },
};

/** Small circular NYC subway line bullet (18px). */
export const SubwayBullet: React.FC<{ line: string; size?: number; title?: string }> = ({ line, size = 18, title }) => {
  const c = LINE_COLORS[line] ?? { bg: '#A7A9AC', fg: '#FFFFFF' };
  return (
    <span
      className="subway-bullet"
      role="img"
      aria-label={(title ?? line + ' train')}
      title={title ?? line + ' train'}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.64), background: c.bg, color: c.fg }}
    >
      {line}
    </span>
  );
};

/** Inline row of bullets for a set of lines. */
export const SubwayBullets: React.FC<{ lines: string[]; size?: number }> = ({ lines, size = 18 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, flexShrink: 0 }} aria-label={lines.join(', ') + ' trains'}>
    {lines.map((l) => (
      <SubwayBullet key={l} line={l} size={size} />
    ))}
  </span>
);
