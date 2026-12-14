import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useResponsiveMotion } from '../hooks/useResponsiveMotion';

interface ScrollMaskTextProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Progressive Apple-style mask + subtle upward glide reveal for headings and editorial copy.
 */
export const ScrollMaskText: React.FC<ScrollMaskTextProps> = ({
  children,
  delay = 0,
  className = '',
  immediate = false,
}) => {
  const { prefersReducedMotion } = useResponsiveMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18, clipPath: 'inset(0 0 18% 0)' }}
        animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
        transition={{
          duration: 0.65,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, clipPath: 'inset(0 0 18% 0)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ImageClipRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Smooth clip-path & scale reveal for logos and showcase visual containers.
 */
export const ImageClipReveal: React.FC<ImageClipRevealProps> = ({
  children,
  delay = 0,
  className = '',
  immediate = false,
}) => {
  const { prefersReducedMotion } = useResponsiveMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92, clipPath: 'circle(38% at 50% 50%)' }}
        animate={{ opacity: 1, scale: 1, clipPath: 'circle(75% at 50% 50%)' }}
        transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, clipPath: 'inset(10% 6% 10% 6% round 1rem)' }}
      whileInView={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 1rem)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface CountUpMetricProps {
  target: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  formatIndian?: boolean;
}

/**
 * Animates numerical statistics once when scrolled into view using IntersectionObserver.
 */
export const CountUpMetric: React.FC<CountUpMetricProps> = ({
  target,
  prefix = '',
  suffix = '',
  durationMs = 1100,
  formatIndian = true,
}) => {
  const { prefersReducedMotion } = useResponsiveMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState<number>(prefersReducedMotion ? target : 0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setValue(target);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setValue(target);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || startedRef.current) return;
        startedRef.current = true;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(target * eased));
          if (progress < 1) {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, prefersReducedMotion]);

  const formatted = formatIndian
    ? value.toLocaleString('en-IN')
    : String(value);

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/**
 * Smooth back-to-top floating control styled in existing dark-navy + cyan accent palette.
 */
export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setVisible(window.scrollY > 460);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Back to top"
          className="no-print glass-card fixed bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-cyan-400/40 text-cyan-300 shadow-[0_0_24px_rgba(37,99,235,0.35)] transition-colors hover:border-cyan-300 hover:bg-blue-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 sm:bottom-7 sm:right-7"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
