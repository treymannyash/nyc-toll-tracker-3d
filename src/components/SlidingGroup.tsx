import React, { useLayoutEffect, useRef, useState } from 'react';

interface Props {
  /** Value of the active option; must match a child button's data-slide-key. */
  activeKey: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Indicator look. */
  indicatorStyle?: React.CSSProperties;
  role?: string;
  'aria-label'?: string;
}

/**
 * Segmented control shell with one sliding active-pill indicator.
 * Measures the active button's offsetLeft/offsetWidth and tracks size changes with a ResizeObserver.
 */
export const SlidingGroup: React.FC<Props> = ({ activeKey, children, className, style, indicatorStyle, role, 'aria-label': ariaLabel }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [animate, setAnimate] = useState(false);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const btn = root.querySelector<HTMLElement>(`[data-slide-key="${activeKey}"]`);
      if (!btn) return;
      setBox({ left: btn.offsetLeft, top: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    root.querySelectorAll<HTMLElement>('[data-slide-key]').forEach((b) => ro.observe(b));
    // Skip the slide-in on first paint; animate from the next change onward.
    const raf = requestAnimationFrame(() => setAnimate(true));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [activeKey]);

  return (
    <div ref={ref} role={role} aria-label={ariaLabel} className={className} style={{ position: 'relative', ...style }}>
      {box && (
        <span
          aria-hidden="true"
          className={`slide-indicator${animate ? ' is-animated' : ''}`}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: box.width,
            height: box.height,
            transform: `translate3d(${box.left}px, ${box.top}px, 0)`,
            borderRadius: 2,
            pointerEvents: 'none',
            ...indicatorStyle,
          }}
        />
      )}
      {children}
    </div>
  );
};
