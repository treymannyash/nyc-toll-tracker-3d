import React, { useEffect, useRef, useState } from 'react';

interface Layer {
  key: string;
  node: React.ReactNode;
  state: 'in' | 'out';
}

/**
 * Layered opacity crossfade (~180ms). When swapKey changes, the previous content fades out
 * while the new content fades in, stacked in the same grid cell. No translation, no bounce.
 * Content updates that keep the same swapKey render in place (so live counters keep rolling).
 */
export const Crossfade: React.FC<{ swapKey: string; children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({
  swapKey,
  children,
  className,
  style,
}) => {
  const [layers, setLayers] = useState<Layer[]>([{ key: swapKey, node: children, state: 'in' }]);
  const currentKey = useRef(swapKey);
  const mounted = useRef(false);

  useEffect(() => {
    if (swapKey === currentKey.current) {
      setLayers((ls) => ls.map((l) => (l.key === swapKey ? { ...l, node: children } : l)));
      return;
    }
    currentKey.current = swapKey;
    setLayers((ls) => [...ls.filter((l) => l.key !== swapKey).map((l) => ({ ...l, state: 'out' as const })), { key: swapKey, node: children, state: 'in' }]);
    const t = window.setTimeout(() => setLayers((ls) => ls.filter((l) => l.state === 'in')), 220);
    return () => window.clearTimeout(t);
  }, [swapKey, children]);

  useEffect(() => {
    mounted.current = true;
  }, []);

  return (
    <div className={`crossfade${className ? ' ' + className : ''}`} style={style}>
      {layers.map((l) => {
        const animate = mounted.current || l.state === 'out';
        return (
        <div key={l.key} className={`crossfade-layer ${l.state === 'out' ? 'is-out' : animate ? 'is-in' : ''}`} aria-hidden={l.state === 'out' ? true : undefined}>
          {l.node}
        </div>
        );
      })}
    </div>
  );
};
