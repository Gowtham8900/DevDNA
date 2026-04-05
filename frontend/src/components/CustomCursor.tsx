import { useEffect, useRef } from 'react';

const TRAIL_LENGTH = 8;

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const positions: { x: number; y: number }[] = Array.from({ length: TRAIL_LENGTH }, () => ({ x: -100, y: -100 }));
    let mouseX = -100, mouseY = -100;
    let rafId: number;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, input, [role="button"]')) {
        cursorRef.current?.classList.add('hovering');
      } else {
        cursorRef.current?.classList.remove('hovering');
      }
    };

    const animate = () => {
      // Update cursor directly
      if (cursorRef.current) {
        cursorRef.current.style.left = `${mouseX}px`;
        cursorRef.current.style.top = `${mouseY}px`;
      }

      // Update trail — each dot follows previous with lag
      positions.unshift({ x: mouseX, y: mouseY });
      positions.length = TRAIL_LENGTH;

      trailRefs.current.forEach((dot, i) => {
        if (dot) {
          const pos = positions[i];
          dot.style.left = `${pos.x}px`;
          dot.style.top = `${pos.y}px`;
          const scale = 1 - (i / TRAIL_LENGTH) * 0.8;
          const opacity = (1 - i / TRAIL_LENGTH) * 0.6;
          dot.style.transform = `translate(-50%, -50%) scale(${scale})`;
          dot.style.opacity = String(opacity);
        }
      });

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onMouseOver);
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onMouseOver);
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="custom-cursor" />
      {Array.from({ length: TRAIL_LENGTH }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { trailRefs.current[i] = el; }}
          className="cursor-trail-dot"
        />
      ))}
    </>
  );
}
