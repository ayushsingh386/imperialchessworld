import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

export const SmoothScroll = () => {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
      // Prevent Lenis from intercepting scroll on horizontally-scrollable elements
      prevent: (node: HTMLElement) => {
        // Skip any element that can scroll horizontally
        return node.scrollWidth > node.clientWidth + 1;
      },
    });

    (window as any).lenis = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      delete (window as any).lenis;
    };
  }, []);

  useEffect(() => {
    // Ignore the very first render on mount
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Instantly scroll to top on subsequent route changes
    try {
      const lenisInstance = (window as any).lenis;
      if (lenisInstance) {
        lenisInstance.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    } catch (error) {
      console.warn("SmoothScroll scroll restoration warning:", error);
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
};
