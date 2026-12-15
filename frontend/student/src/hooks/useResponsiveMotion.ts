import { useEffect, useState } from 'react';

export interface ResponsiveMotionState {
  isDesktop: boolean;
  supportsHoverTilt: boolean;
  prefersReducedMotion: boolean;
}

export function useResponsiveMotion(): ResponsiveMotionState {
  const [state, setState] = useState<ResponsiveMotionState>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return { isDesktop: true, supportsHoverTilt: false, prefersReducedMotion: false };
    }
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    return {
      isDesktop,
      supportsHoverTilt: isDesktop && finePointer && !prefersReducedMotion,
      prefersReducedMotion,
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      const isDesktop = mqDesktop.matches;
      const prefersReducedMotion = mqReduced.matches;
      setState({
        isDesktop,
        supportsHoverTilt: isDesktop && mqFine.matches && !prefersReducedMotion,
        prefersReducedMotion,
      });
    };

    update();
    mqDesktop.addEventListener('change', update);
    mqFine.addEventListener('change', update);
    mqReduced.addEventListener('change', update);

    return () => {
      mqDesktop.removeEventListener('change', update);
      mqFine.removeEventListener('change', update);
      mqReduced.removeEventListener('change', update);
    };
  }, []);

  return state;
}
