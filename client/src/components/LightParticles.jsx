import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const COUNT = 26;

/** Soft glowing motes that drift upward while the lamp is on. */
export function LightParticles() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.light-particle').forEach((el) => {
        const drift = () => {
          gsap.set(el, {
            x: gsap.utils.random(0, window.innerWidth),
            y: gsap.utils.random(window.innerHeight * 0.4, window.innerHeight),
            scale: gsap.utils.random(0.5, 1.6),
            opacity: 0
          });
          gsap
            .timeline({ onComplete: drift })
            .to(el, { opacity: gsap.utils.random(0.25, 0.8), duration: 1.5, ease: 'sine.in' })
            .to(el, { y: '-=' + gsap.utils.random(180, 420), x: '+=' + gsap.utils.random(-60, 60), duration: gsap.utils.random(5, 9), ease: 'none' }, 0)
            .to(el, { opacity: 0, duration: 1.5, ease: 'sine.out' }, '-=1.5');
        };
        gsap.delayedCall(Math.random() * 3, drift);
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="light-particles" aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <span key={i} className="light-particle" />
      ))}
    </div>
  );
}

/** Radial burst played behind the success checkmark. */
export function SuccessBurst() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      const rays = gsap.utils.toArray('.burst-ray');
      rays.forEach((el, i) => {
        const angle = (i / rays.length) * Math.PI * 2 + gsap.utils.random(-0.15, 0.15);
        const dist = gsap.utils.random(110, 220);
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            scale: 0,
            opacity: 0,
            duration: gsap.utils.random(0.9, 1.4),
            ease: 'power3.out',
            delay: 0.15
          }
        );
      });
      gsap.fromTo('.burst-ring', { scale: 0.2, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 1.1, ease: 'power2.out' });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="success-burst" aria-hidden="true">
      <span className="burst-ring" />
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} className="burst-ray" />
      ))}
    </div>
  );
}
