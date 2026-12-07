import { useEffect } from 'react';

const BUBBLE_SELECTOR =
  '.btn-glass-lime, .btn-glass-lime-active, .btn-glass-lime-subtle, .btn-glass-dark-on-lime, .nav-glass';

/**
 * Delegated pointer tracker driving sticky magnetic displacement, specular
 * caustic reflection coordinates (--mx/--my), and liquid squash-and-stretch on
 * every Apple Liquid Glass button and navbar surface.
 */
export function useLiquidBubbleEffects(): void {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let activeEl: HTMLElement | null = null;
    let pressedEl: HTMLElement | null = null;

    const resetElement = (el: HTMLElement) => {
      el.style.setProperty('--bx', '0px');
      el.style.setProperty('--by', '0px');
      el.style.setProperty('--bsx', '1');
      el.style.setProperty('--bsy', '1');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '12%');
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced || !finePointer) return;
      const target = (e.target as HTMLElement | null)?.closest(
        BUBBLE_SELECTOR
      ) as HTMLElement | null;

      if (activeEl && activeEl !== target) {
        resetElement(activeEl);
        activeEl = null;
      }

      if (!target) return;
      activeEl = target;

      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = (e.clientX - rect.left) / rect.width; // 0..1
      const ny = (e.clientY - rect.top) / rect.height; // 0..1
      const cx = (nx - 0.5) * 2; // -1..1
      const cy = (ny - 0.5) * 2; // -1..1

      target.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      target.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

      // Nav bar stays anchored horizontally with subtle surface light tracking only
      if (target.classList.contains('nav-glass')) {
        return;
      }

      // Magnetic sticky pull scales inversely for wider buttons so motion stays natural
      const pullX = rect.width > 220 ? 3.5 : 6;
      const pullY = rect.height > 64 ? 2.5 : 5;
      target.style.setProperty('--bx', `${(cx * pullX).toFixed(2)}px`);
      target.style.setProperty('--by', `${(cy * pullY).toFixed(2)}px`);

      if (pressedEl !== target) {
        // Subtle surface tension bulge toward the pointer
        const stretchX = 1.028 - Math.abs(cy) * 0.012;
        const stretchY = 1.028 - Math.abs(cx) * 0.012;
        target.style.setProperty('--bsx', stretchX.toFixed(3));
        target.style.setProperty('--bsy', stretchY.toFixed(3));
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        BUBBLE_SELECTOR
      ) as HTMLElement | null;
      if (!target || target.classList.contains('nav-glass')) return;

      pressedEl = target;
      if (!prefersReduced) {
        // Incompressible water-droplet squash: expands laterally as it compresses vertically
        target.style.setProperty('--bsx', '1.055');
        target.style.setProperty('--bsy', '0.90');
      }
    };

    const releasePressed = () => {
      if (!pressedEl) return;
      const el = pressedEl;
      pressedEl = null;
      if (!prefersReduced) {
        el.style.setProperty('--bsx', activeEl === el ? '1.025' : '1');
        el.style.setProperty('--bsy', activeEl === el ? '1.025' : '1');
      }
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!activeEl) return;
      const related = e.relatedTarget as HTMLElement | null;
      if (!related || !activeEl.contains(related)) {
        resetElement(activeEl);
        activeEl = null;
      }
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerup', releasePressed, { passive: true });
    document.addEventListener('pointercancel', releasePressed, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerup', releasePressed);
      document.removeEventListener('pointercancel', releasePressed);
      document.removeEventListener('pointerout', handlePointerOut);
    };
  }, []);
}
