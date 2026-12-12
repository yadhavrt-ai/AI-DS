import React, { useEffect, useRef, useState } from 'react';

export type ZigZagDirection = 'left' | 'right';

interface ZigZagRevealProps {
  children: React.ReactNode;
  direction?: ZigZagDirection;
  index?: number;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
  innerClassName?: string;
}

export const ZigZagReveal: React.FC<ZigZagRevealProps> = ({
  children,
  direction,
  index = 0,
  delayMs = 0,
  immediate = false,
  className = '',
  innerClassName = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  const resolvedDirection: ZigZagDirection =
    direction ?? (index % 2 === 0 ? 'left' : 'right');

  useEffect(() => {
    if (immediate) {
      const raf = requestAnimationFrame(() => {
        setVisible(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div ref={ref} className={`zigzag-perspective min-w-0 ${className}`}>
      <div
        style={{ transitionDelay: `${delayMs}ms` }}
        className={`zigzag-reveal ${
          resolvedDirection === 'left' ? 'zigzag-left' : 'zigzag-right'
        } ${visible ? 'is-visible' : ''} ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
};
