import React, { useEffect, useRef, useState } from 'react';

export type OdometerMotion = 'spring' | 'clock';

interface Props {
  /** Formatted text, e.g. "$2,250", "+$134.16", "Cross 60th St ($7.50)". Digits roll; everything else stays put. */
  value: string;
  /** 'spring' = discrete changes with a slight physical settle; 'clock' = crisp 160ms roll for fast updates. */
  motion?: OdometerMotion;
  className?: string;
  style?: React.CSSProperties;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const isDigit = (c: string) => c >= '0' && c <= '9';
const ROLL_MS: Record<OdometerMotion, number> = { spring: 560, clock: 160 };

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * One digit: a vertical reel of 0–9 (plus a trailing 0) inside a 1em-tall, 1ch-wide mask.
 * Rolls forward through 9 → 0 like a physical meter; otherwise rolls the shortest way.
 */
const Reel: React.FC<{ digit: number; motion: OdometerMotion }> = ({ digit, motion }) => {
  const [pos, setPos] = useState(digit);
  const [snap, setSnap] = useState(false);
  const prev = useRef(digit);

  useEffect(() => {
    const from = prev.current;
    if (from === digit) return;
    prev.current = digit;
    if (prefersReducedMotion()) {
      setSnap(true);
      setPos(digit);
      return;
    }
    setSnap(false);
    if (motion === 'clock' && from === 9 && digit === 0) {
      // e.g. 9 → 0, 8 → 1: continue forward onto the trailing 0, then reset silently.
      setPos(digit + 10);
      const t = window.setTimeout(() => {
        setSnap(true);
        setPos(digit);
      }, ROLL_MS[motion] + 40);
      return () => window.clearTimeout(t);
    }
    setPos(digit);
  }, [digit, motion]);

  // Re-enable transitions on the frame after a silent reset.
  useEffect(() => {
    if (!snap) return;
    const r = requestAnimationFrame(() => setSnap(false));
    return () => cancelAnimationFrame(r);
  }, [snap]);

  return (
    <span className="odo-slot" aria-hidden="true">
      <span className="odo-sizer">0</span>
      <span
        className={`odo-reel odo-${motion}${snap ? ' odo-snap' : ''}`}
        style={{ transform: `translate3d(0, ${-pos}em, 0)` }}
      >
        {DIGITS.map((d, i) => (
          <span key={i} className="odo-cell">{d}</span>
        ))}
      </span>
    </span>
  );
};

export const OdometerNumber: React.FC<Props> = ({ value, motion = 'spring', className, style }) => {
  const chars = Array.from(value);
  const n = chars.length;
  return (
    <span className={`odo${className ? ' ' + className : ''}`} style={style}>
      <span className="odo-sr">{value}</span>
      {chars.map((c, i) => {
        // Key from the right so place values (ones, tens, cents) keep their identity as length changes.
        const k = n - 1 - i;
        return isDigit(c) ? (
          <Reel key={`d${k}`} digit={Number(c)} motion={motion} />
        ) : (
          <span key={`s${k}${c}`} className="odo-static" aria-hidden="true">{c}</span>
        );
      })}
    </span>
  );
};
