import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const LAMP_COLORS = [
  { id: 'auto', label: 'Auto', hex: '#d946ef', hex2: '#6366f1' },
  { id: 'cyan', label: 'Cyan', hex: '#22d3ee', hex2: '#0284c7' },
  { id: 'violet', label: 'Violet', hex: '#a855f7', hex2: '#6366f1' },
  { id: 'magenta', label: 'Magenta', hex: '#ec4899', hex2: '#f43f5e' },
  { id: 'amber', label: 'Amber', hex: '#f59e0b', hex2: '#ea580c' },
  { id: 'lime', label: 'Lime', hex: '#84cc16', hex2: '#10b981' },
  { id: 'original', label: 'Original', hex: '#6366f1', hex2: '#4f46e5' }
];

export { LAMP_COLORS };

const WIRE_START = { x: 266, y: 146 };
const WIRE_END = { x: -35, y: 194 };
const SLACK_Y = 226;
const TAUT_Y = 194;

function wirePath(cx, cy) {
  return `M ${WIRE_START.x} ${WIRE_START.y} Q ${cx} ${cy} ${WIRE_END.x} ${WIRE_END.y}`;
}

export default function LampWidget({
  isOn,
  onToggle,
  activeColorId,
  onSelectColor,
  resolvedColor
}) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const wireRef = useRef(null);
  const pulseRef = useRef(null);
  const bulbRef = useRef(null);
  const wireState = useRef({ cx: 180, cy: SLACK_Y });
  const firstRun = useRef(true);

  // Drop-in on mount
  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .from(rootRef.current.querySelector('.lamp-trigger'), {
          y: -280,
          opacity: 0,
          duration: 2.0,
          ease: 'bounce.out'
        })
        .fromTo(
          bodyRef.current,
          { rotation: 7 },
          { rotation: 0, duration: 2.4, ease: 'elastic.out(1, 0.25)', clearProps: 'transform' },
          0.95
        );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  // Power on / off animation (skips the initial render)
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      if (isOn) {
        wireState.current.cx = 170;
        wireState.current.cy = TAUT_Y;
        wireRef.current?.setAttribute('d', wirePath(170, TAUT_Y));
      }
      return undefined;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const draw = () =>
      wireRef.current?.setAttribute('d', wirePath(wireState.current.cx, wireState.current.cy));

    const ctx = gsap.context(() => {
      const w = wireState.current;
      if (reduced) {
        w.cx = isOn ? 170 : 180;
        w.cy = isOn ? TAUT_Y : SLACK_Y;
        draw();
        return;
      }
      // pull-cord yank: lamp sways
      gsap.fromTo(
        bodyRef.current,
        { rotation: isOn ? -3.5 : 2.5 },
        { rotation: 0, duration: 2.2, ease: 'elastic.out(1, 0.28)', clearProps: 'transform' }
      );

      if (isOn) {
        const pulse = { t: 0 };
        gsap
          .timeline()
          // wire snaps tight with an elastic overshoot
          .to(w, { cy: TAUT_Y - 14, cx: 190, duration: 0.28, ease: 'power2.in', onUpdate: draw })
          .to(w, { cy: TAUT_Y, cx: 170, duration: 1.45, ease: 'elastic.out(1.1, 0.22)', onUpdate: draw })
          // bulb flicker
          .fromTo(
            bulbRef.current,
            { opacity: 0.1 },
            {
              keyframes: { opacity: [0.1, 1, 0.25, 0.9, 0.35, 1, 0.7, 1] },
              duration: 1.25,
              ease: 'none'
            },
            0
          )
          // light runs down the wire to the panel
          .set(pulseRef.current, { opacity: 1 }, 0.55)
          .to(
            pulse,
            {
              t: 1,
              duration: 1.35,
              ease: 'power2.inOut',
              onUpdate: () => {
                const path = wireRef.current;
                if (!path || !pulseRef.current) return;
                const pt = path.getPointAtLength(path.getTotalLength() * pulse.t);
                pulseRef.current.setAttribute('cx', pt.x);
                pulseRef.current.setAttribute('cy', pt.y);
              }
            },
            0.55
          )
          .to(pulseRef.current, { opacity: 0, duration: 0.25 }, '>-0.08');
      } else {
        gsap.set(pulseRef.current, { opacity: 0 });
        gsap.to(w, {
          cx: 180,
          cy: SLACK_Y,
          duration: 1.35,
          ease: 'bounce.out',
          onUpdate: draw
        });
        gsap.fromTo(bulbRef.current, { opacity: 1 }, { opacity: 0.4, duration: 0.38, yoyo: true, repeat: 1 });
      }
    }, rootRef);
    return () => ctx.revert();
  }, [isOn]);

  return (
    <div ref={rootRef} className={`lamp-panel ${isOn ? 'is-on' : 'is-off'}`}>
      {isOn && (
        <div
          className="lamp-beam"
          style={{
            '--beam-color': resolvedColor.hex
          }}
          aria-hidden="true"
        >
          <span className="dust-dot d1" />
          <span className="dust-dot d2" />
          <span className="dust-dot d3" />
          <span className="dust-dot d4" />
          <span className="dust-dot d5" />
          <span className="dust-dot d6" />
          <span className="dust-dot d7" />
          <span className="dust-dot d8" />
        </div>
      )}

      <button
        type="button"
        className="lamp-trigger"
        onClick={onToggle}
        aria-label={isOn ? 'Switch off lamp' : 'Switch on lamp'}
        title={isOn ? 'Click to switch off lamp' : 'Click to switch on lamp'}
      >
        <svg viewBox="0 0 360 245" className="lamp-svg">
          <defs>
            <linearGradient
              id="lampCeilingWireGrad"
              x1="0"
              y1="-140"
              x2="0"
              y2="74"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#64748b" stopOpacity="0" />
              <stop offset="45%" stopColor="#64748b" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="lampShadeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e364a" />
              <stop offset="55%" stopColor="#1b202e" />
              <stop offset="100%" stopColor="#111520" />
            </linearGradient>
            <linearGradient id="lampShadeSheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="lampBulbGrad" cx="50%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="55%" stopColor={resolvedColor.hex} stopOpacity="0.96" />
              <stop offset="100%" stopColor={resolvedColor.hex} stopOpacity="0.78" />
            </radialGradient>
            <linearGradient id="lampBeamGrad" x1="0" y1="152" x2="0" y2="455" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={resolvedColor.hex} stopOpacity="0.58" />
              <stop offset="45%" stopColor={resolvedColor.hex} stopOpacity="0.24" />
              <stop offset="92%" stopColor={resolvedColor.hex} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Elastic power wire running smoothly to the auth panel edge */}
          <path
            ref={wireRef}
            d={wirePath(180, SLACK_Y)}
            fill="none"
            stroke={isOn ? resolvedColor.hex : '#334155'}
            strokeWidth={isOn ? '3.2' : '2.4'}
            strokeLinecap="round"
            className="lamp-wire"
            style={
              isOn
                ? { filter: `drop-shadow(0 0 9px ${resolvedColor.hex})` }
                : undefined
            }
          />
          {isOn && (
            <>
              <circle
                cx="-35"
                cy="194"
                r="5"
                fill={resolvedColor.hex}
                style={{ filter: `drop-shadow(0 0 9px ${resolvedColor.hex})` }}
              />
              <circle
                r="4.2"
                fill="#ffffff"
                style={{ filter: `drop-shadow(0 0 8px ${resolvedColor.hex})` }}
              >
                <animateMotion
                  dur="2.6s"
                  repeatCount="indefinite"
                  path="M 266 146 Q 170 194 -35 194"
                />
              </circle>
              <circle
                r="3.2"
                fill="#ffffff"
                opacity="0.88"
                style={{ filter: `drop-shadow(0 0 6px ${resolvedColor.hex})` }}
              >
                <animateMotion
                  dur="2.6s"
                  begin="1.3s"
                  repeatCount="indefinite"
                  path="M 266 146 Q 170 194 -35 194"
                />
              </circle>
            </>
          )}

          <circle
            ref={pulseRef}
            r="6"
            cx="266"
            cy="146"
            opacity="0"
            fill="#ffffff"
            style={{ filter: `drop-shadow(0 0 12px ${resolvedColor.hex})` }}
          />

          <g ref={bodyRef} style={{ transformOrigin: '200px 0px' }}>
          {/* Volumetric light cone locked to bulb center (200, 152) */}
          {isOn && (
            <polygon
              points="182,152 218,152 355,455 45,455"
              fill="url(#lampBeamGrad)"
              style={{ pointerEvents: 'none' }}
            />
          )}

          {/* Ceiling suspension wire (locked to cap center) */}
          <line
            x1="200"
            y1="-140"
            x2="200"
            y2="74"
            stroke="url(#lampCeilingWireGrad)"
            strokeWidth="2.4"
          />

          {/* Left pull cord */}
          <line
            x1="154"
            y1="147"
            x2="154"
            y2={isOn ? '186' : '172'}
            stroke="#64748b"
            strokeWidth="2.2"
            className="lamp-pull-line"
          />
          <circle
            cx="154"
            cy={isOn ? '191' : '177'}
            r="4.8"
            fill={isOn ? resolvedColor.hex : '#94a3b8'}
            className="lamp-pull-knob"
          />

          {/* Lamp shade */}
          <rect x="187" y="70" width="26" height="14" rx="4" fill="#2c3347" />
          <polygon
            points="164,82 236,82 272,148 128,148"
            fill="url(#lampShadeGrad)"
            stroke={isOn ? 'rgba(255,255,255,0.2)' : '#334155'}
            strokeWidth="1.6"
          />
          <line x1="172" y1="88" x2="228" y2="88" stroke="url(#lampShadeSheen)" strokeWidth="2" />
          <ellipse
            cx="200"
            cy="148"
            rx="72"
            ry="10"
            fill={isOn ? resolvedColor.hex : '#0f172a'}
            fillOpacity={isOn ? '0.45' : '0.92'}
            stroke={isOn ? resolvedColor.hex : '#334155'}
            strokeWidth="1.6"
          />

          {/* Bulb glow + sine-wave filament */}
          <circle
            cx="200"
            cy="153"
            r="20"
            fill={isOn ? 'url(#lampBulbGrad)' : '#1e293b'}
            ref={bulbRef}
            className="lamp-bulb"
            style={
              isOn
                ? { filter: `drop-shadow(0 0 26px ${resolvedColor.hex})` }
                : undefined
            }
          />
          <path
            d="M 190 153 Q 195 143 200 153 T 210 153"
            fill="none"
            stroke={isOn ? '#ffffff' : '#64748b'}
            strokeWidth="2"
            strokeLinecap="round"
            opacity={isOn ? '0.96' : '0.65'}
          />

          {/* Front indicator ring */}
          <circle
            cx="200"
            cy="115"
            r="8.5"
            fill="#1e293b"
            stroke="#e2e8f0"
            strokeWidth="2.4"
          />
          </g>
        </svg>
      </button>

      <div className="lamp-status-pill">
        <span
          className="lamp-status-dot"
          style={{
            background: isOn ? resolvedColor.hex : '#64748b',
            boxShadow: isOn ? `0 0 10px ${resolvedColor.hex}` : 'none'
          }}
        />
        {isOn ? 'Lamp on. Click it again to switch off' : 'Click the lamp to power the panel'}
      </div>

      <div className="lamp-color-bar" role="group" aria-label="Lamp glow color">
        {LAMP_COLORS.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`lamp-color-chip ${activeColorId === c.id ? 'active' : ''}`}
            style={{ '--chip-color': c.hex }}
            onClick={() => onSelectColor(c.id)}
          >
            <span className="lamp-chip-dot" style={{ background: c.hex }} />
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
