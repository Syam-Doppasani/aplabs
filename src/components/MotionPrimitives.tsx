import React, { useEffect, useRef, useState } from 'react';

interface RevealSectionProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  id,
  className = '',
  children,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      className={`reveal-section ${className}`}
    >
      {children}
    </section>
  );
};

export const GridBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const hasFinePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;

    const spacing = 28;
    const influenceRadius = 210;
    const meshRadius = 118;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      activeTarget: 0,
      active: 0,
    };

    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft brushed-gray radial spotlight around cursor
      if (pointer.active > 0.01) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          influenceRadius
        );
        aura.addColorStop(0, `rgba(180, 188, 198, ${0.075 * pointer.active})`);
        aura.addColorStop(0.55, `rgba(92, 100, 112, ${0.03 * pointer.active})`);
        aura.addColorStop(1, 'rgba(5, 6, 7, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(
          pointer.x - influenceRadius,
          pointer.y - influenceRadius,
          influenceRadius * 2,
          influenceRadius * 2
        );
      }

      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const startX = ((width % spacing) * 0.5) | 0;
      const startY = ((height % spacing) * 0.5) | 0;

      // Batch base micro-dots in crisp dark charcoal gray
      ctx.fillStyle = '#242932';
      for (let r = 0; r < rows; r++) {
        const py = startY + r * spacing;
        for (let c = 0; c < cols; c++) {
          const px = startX + c * spacing;
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (
            pointer.active > 0.01 &&
            distSq < influenceRadius * influenceRadius
          ) {
            continue;
          }

          // Subtle macro-crosshair tick every 4th intersection for CAD scale
          if (r % 4 === 0 && c % 4 === 0) {
            ctx.fillStyle = '#363D48';
            ctx.fillRect(px - 2.5, py - 0.5, 5, 1);
            ctx.fillRect(px - 0.5, py - 2.5, 1, 5);
            ctx.fillStyle = '#242932';
          } else {
            ctx.fillRect(px - 0.75, py - 0.75, 1.5, 1.5);
          }
        }
      }

      // Draw cursor-responsive illuminated gray crosshairs + localized CAD mesh
      if (pointer.active > 0.01) {
        const minC = Math.max(0, Math.floor((pointer.x - influenceRadius - startX) / spacing));
        const maxC = Math.min(cols - 1, Math.ceil((pointer.x + influenceRadius - startX) / spacing));
        const minR = Math.max(0, Math.floor((pointer.y - influenceRadius - startY) / spacing));
        const maxR = Math.min(rows - 1, Math.ceil((pointer.y + influenceRadius - startY) / spacing));

        for (let r = minR; r <= maxR; r++) {
          const baseY = startY + r * spacing;
          for (let c = minC; c <= maxC; c++) {
            const baseX = startX + c * spacing;
            const dx = baseX - pointer.x;
            const dy = baseY - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist >= influenceRadius) continue;

            const norm = 1 - dist / influenceRadius;
            const falloff = norm * norm * pointer.active;

            // Gentle magnetic displacement away from pointer for lens depth
            const invDist = dist > 0.001 ? 1 / dist : 0;
            const push = falloff * 5.2;
            const x = baseX + dx * invDist * push;
            const y = baseY + dy * invDist * push;

            // Localized hairline grid lines near cursor
            if (dist < meshRadius) {
              const lineAlpha = (1 - dist / meshRadius) * 0.2 * pointer.active;
              ctx.strokeStyle = `rgba(196, 201, 206, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.75;
              ctx.beginPath();
              if (c < maxC) {
                ctx.moveTo(x, y);
                ctx.lineTo(x + spacing * 0.55, y);
              }
              if (r < maxR) {
                ctx.moveTo(x, y);
                ctx.lineTo(x, y + spacing * 0.55);
              }
              ctx.stroke();
            }

            // Morph micro-dot into luminous gray precision crosshair
            const grayVal = Math.round(52 + falloff * 165);
            const alpha = 0.48 + falloff * 0.52;
            ctx.fillStyle = `rgba(${grayVal}, ${grayVal + 3}, ${grayVal + 7}, ${alpha.toFixed(3)})`;

            const arm = 1.6 + falloff * 3.4;
            const thickness = falloff > 0.45 ? 1.2 : 1;
            ctx.fillRect(x - arm, y - thickness * 0.5, arm * 2, thickness);
            ctx.fillRect(x - thickness * 0.5, y - arm, thickness, arm * 2);
          }
        }
      }
    };

    const tick = () => {
      rafId = 0;
      const dx = pointer.targetX - pointer.x;
      const dy = pointer.targetY - pointer.y;
      const da = pointer.activeTarget - pointer.active;

      pointer.x += dx * 0.16;
      pointer.y += dy * 0.16;
      pointer.active += da * 0.12;

      draw();

      const stillMoving =
        Math.abs(dx) > 0.15 ||
        Math.abs(dy) > 0.15 ||
        Math.abs(da) > 0.005;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced || !hasFinePointer) return;
      if (pointer.activeTarget === 0) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.activeTarget = 1;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      pointer.activeTarget = 0;
      scheduleTick();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (!prefersReduced && hasFinePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('mouseleave', handlePointerLeave);
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Subtle Dual Rim Atmospheric Pools preserved cleanly over pattern */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="rim-platinum-key" cx="10%" cy="8%" r="55%">
            <stop offset="0%" stopColor="#D2D6DC" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050607" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rim-neon-counter" cx="90%" cy="90%" r="58%">
            <stop offset="0%" stopColor="#39FF14" stopOpacity="0.055" />
            <stop offset="100%" stopColor="#050607" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#rim-platinum-key)" />
        <rect width="100%" height="100%" fill="url(#rim-neon-counter)" />
      </svg>
    </div>
  );
};
