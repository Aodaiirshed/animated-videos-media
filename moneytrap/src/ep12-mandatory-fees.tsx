import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt12s_scenes.json';

// الفخ المالي — EP12 «تذكرة بثمانين… فلماذا دفع مئة وعشرة؟» (drip pricing: mandatory fees revealed at checkout).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Coin, Lens, Label, Shelf) from the approved pilot; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep12Frames = Math.ceil(timing.duration * FPS);

const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const pop = (f: number, at: number, damping = 11) => spring({frame: f - at, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});
const fadeIn = (f: number, at: number, len = 10) => interpolate(f, [at, at + len], [0, 1], clamp);
const AR = 'Cairo';

const Fonts: React.FC = () => (
  <style>{`@font-face{font-family:'Cairo';src:url(${staticFile('fonts/Cairo-VF.ttf')});font-weight:200 1000;}`}</style>
);

/** Store-floor background: navy gradient, perspective grid floor, gold dust. */
const Bg: React.FC<{f: number; floor?: number; tint?: string; spot?: [number, number]}> = ({f, floor = 1180, tint = C.navy2, spot = [540, 700]}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at ${spot[0]}px ${spot[1]}px, ${tint} 0%, ${C.navy} 70%)`}} />
    <div style={{position: 'absolute', left: -700, right: -700, top: floor, height: 1500, transformOrigin: '50% 0', transform: 'perspective(800px) rotateX(72deg)',
      backgroundImage: 'linear-gradient(rgba(245,200,66,0.22) 3px, transparent 3px), linear-gradient(90deg, rgba(245,200,66,0.22) 3px, transparent 3px)',
      backgroundSize: '130px 130px', backgroundPosition: `0px ${f * 1.6}px`, WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.0), rgba(0,0,0,1) 25%, rgba(0,0,0,0) 85%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: floor - 2, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}55, transparent)`}} />
    <Particles n={34} color={C.gold} seed="dust" speed={0.35} size={[2, 5]} opacity={0.35} />
  </AbsoluteFill>
);

/** 2.5D price tag with thickness, hole and string. Digits always LTR. */
const Tag: React.FC<{v: string; w?: number; color?: string; ink?: string; rot?: number; style?: React.CSSProperties; edge?: string; font?: number; rtl?: boolean}> = ({v, w = 460, color = C.gold, ink = C.navy, rot = 0, style, edge = C.goldD, font, rtl}) => {
  const h = w * 0.52;
  const path = `M ${w * 0.2} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.2} ${h} L 0 ${h / 2} Z`;
  return (
    <div style={{position: 'absolute', width: w, height: h, transform: `rotate(${rot}deg)`, ...style}}>
      <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(14,16)" fill={edge} />
        <path d={path} transform="translate(7,8)" fill={edge} />
        <path d={path} fill={color} />
        <circle cx={w * 0.13} cy={h / 2} r={w * 0.035} fill={C.navy} />
        <path d={`M ${w * 0.13} ${h / 2} C ${-w * 0.1} ${h * 0.2}, ${-w * 0.2} ${-h * 0.3}, ${-w * 0.05} ${-h * 0.6}`} stroke={C.white} strokeWidth={5} fill="none" opacity={0.8} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.2, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: rtl ? 'rtl' : 'ltr', fontFamily: AR, fontWeight: 900, fontSize: font ?? h * 0.62, color: ink, whiteSpace: 'nowrap'}}>{v}</div>
    </div>
  );
};

/** Recurring character "سامي": stylized shopper, no realistic face. */
const Sami: React.FC<{f: number; x: number; y: number; s?: number; walk?: boolean; flip?: boolean; surprise?: number; bag?: boolean; nod?: number; tired?: number; arm?: number; children?: React.ReactNode}> = ({f, x, y, s = 1, walk = false, flip = false, surprise = 0, bag = false, nod = 0, tired = 0, arm = 0, children}) => {
  const step = walk ? Math.sin(f / 3.2) : 0;
  const bob = walk ? Math.abs(Math.sin(f / 3.2)) * -10 : Math.sin(f / 18) * 3 + tired * 26;
  const blink = (f % 95) < 4 ? 0.15 : 1;
  const eye = 7 + surprise * 6;
  const headTilt = Math.sin(nod * Math.PI * 2) * 8 + tired * 14;
  return (
    <svg width={340} height={600} viewBox="-170 -80 340 600" style={{position: 'absolute', left: x - 170 * s, top: y - 80 * s, width: 340 * s, height: 600 * s, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <ellipse cx={0} cy={505} rx={95} ry={16} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${bob})`}>
        <rect x={-42} y={330} width={34} height={150 - tired * 26} rx={16} fill="#1c2a39" transform={`rotate(${step * 16} -25 330)`} />
        <rect x={8} y={330} width={34} height={150 - tired * 26} rx={16} fill="#22344a" transform={`rotate(${-step * 16} 25 330)`} />
        <ellipse cx={-25 + step * 20} cy={482 - tired * 26} rx={30} ry={13} fill={C.white} />
        <ellipse cx={25 - step * 20} cy={482 - tired * 26} rx={30} ry={13} fill="#d9d9d9" />
        <path d="M -80 180 Q -85 120 -40 110 L 40 110 Q 85 120 80 180 L 72 345 Q 0 365 -72 345 Z" fill={C.navy3} />
        <path d="M -80 180 Q -85 120 -40 110 L 0 110 L 0 352 Q -40 352 -72 345 Z" fill="#2d4258" />
        <path d="M -48 112 Q 0 150 48 112 L 40 136 Q 0 166 -40 136 Z" fill={C.gold} />
        <rect x={-104} y={128} width={30} height={160} rx={15} fill="#2d4258" transform={`rotate(${8 - step * 12 + tired * 10} -90 135)`} />
        <g transform={`rotate(${-8 + step * 12 - arm * 70 - tired * 6} 90 135)`}>
          <rect x={74} y={128} width={30} height={160} rx={15} fill={C.navy3} />
          {bag && (
            <g transform="translate(89 290)">
              <path d="M -16 0 Q 0 -34 16 0" stroke={C.white} strokeWidth={5} fill="none" />
              <rect x={-38} y={0} width={76} height={86} rx={8} fill={C.red} />
            </g>
          )}
          {children}
        </g>
        <g transform={`rotate(${headTilt} 0 70)`}>
          <rect x={-14} y={88} width={28} height={26} fill={C.skin} />
          <circle cx={0} cy={40} r={64} fill={C.skin} />
          <path d="M -64 34 Q -60 -30 0 -26 Q 62 -28 66 30 Q 40 6 0 8 Q -36 6 -64 34 Z" fill="#2a1d14" />
          {tired > 0.4 ? (
            <>
              <path d="M -32 50 L -12 50" stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
              <path d="M 12 50 L 32 50" stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
              <path d="M -14 86 Q 0 76 14 86" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx={-22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
              <ellipse cx={22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
              {surprise > 0.3 ? <ellipse cx={0} cy={80} rx={9} ry={12 * surprise} fill={C.navy} /> : <path d="M -14 78 Q 0 88 14 78" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />}
            </>
          )}
          {tired > 0.2 && [0, 1].map((i) => {
            const p = ((f + i * 14) % 28) / 28;
            return <path key={i} d={`M ${58 + i * 10} ${10 + p * 50} q 8 14 0 22 q -8 -8 0 -22 Z`} fill="#8fd3ff" opacity={(1 - p) * tired} />;
          })}
        </g>
      </g>
    </svg>
  );
};

const Head: React.FC<{text: React.ReactNode; f: number; at?: number; y?: number; size?: number; color?: string}> = ({text, f, at = 0, y = 250, size = 84, color = C.white}) => (
  <div style={{position: 'absolute', top: y, left: 50, right: 50, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: size, color, lineHeight: 1.25,
    opacity: at <= 0 ? 1 : fadeIn(f, at, 8), translate: `0px ${at <= 0 ? 0 : lerp(f, [at, at + 12], [30, 0])}px`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
    {text}
  </div>
);

const Ltr: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>;

const Badge: React.FC<{text: string; s: number; x?: number; y: number; bg?: string; fg?: string; size?: number; rot?: number; ltr?: boolean}> = ({text, s, x, y, bg = C.gold, fg = C.navy, size = 56, rot = -4, ltr}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: 'center', direction: ltr ? 'ltr' : 'rtl', scale: String(s), opacity: Math.min(1, s * 1.5)}}>
    <span style={{display: 'inline-block', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: '4px 30px', borderRadius: 18, rotate: `${rot}deg`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

const Source: React.FC<{text: string; f: number; at?: number; y?: number}> = ({text, f, at = 0, y = 1290}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 600, fontSize: 28, color: C.white, opacity: 0.55 * fadeIn(f, at, 12), direction: 'ltr'}}>{text}</div>
);

const Stamp: React.FC<{text: string; s: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, s, x, y, rot = -12, size = 72, color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s > 0.01 ? 2 - s : 0), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
    <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 22, padding: '0 30px', lineHeight: 1.35, background: 'rgba(16,24,32,0.82)', direction: 'rtl', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

const Phone: React.FC<{x: number; y: number; w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties; screen?: string}> = ({x, y, w = 480, h = 860, children, style, screen = '#0b1118'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>
    <div style={{position: 'absolute', left: 12, top: 14, width: w, height: h, borderRadius: 64, background: '#0a0f15'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 64, background: '#2d4258', boxShadow: '0 40px 90px rgba(0,0,0,0.6)'}} />
    <div style={{position: 'absolute', inset: 14, borderRadius: 52, background: screen, overflow: 'hidden'}}>
      {children}
    </div>
    <div style={{position: 'absolute', left: w / 2 - 60, top: 26, width: 120, height: 26, borderRadius: 13, background: '#05080c'}} />
  </div>
);

const Check: React.FC<{x: number; y: number; s: number; size?: number; color?: string; mark?: string}> = ({x, y, s, size = 110, color = C.green, mark = '✓'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: color, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: size * 0.68, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(s), boxShadow: `0 0 ${40 * s}px ${color}`}}>{mark}</div>
);

const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 30, o = 1}) => (
  <svg width={r * 2 + 8} height={r * 2 + 12} style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible', opacity: o}}>
    <ellipse cx={r + 2} cy={r + 7} rx={r} ry={r} fill={C.goldD} />
    <ellipse cx={r} cy={r} rx={r} ry={r} fill={C.gold} />
    <ellipse cx={r} cy={r} rx={r * 0.62} ry={r * 0.62} fill="none" stroke={C.goldD} strokeWidth={4} />
  </svg>
);

/** Magnifying glass; lens content optional. */
const Lens: React.FC<{x: number; y: number; r?: number; rot?: number; children?: React.ReactNode; o?: number}> = ({x, y, r = 110, rot = 40, children, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: o}}>
    <div style={{position: 'absolute', left: r * 1.55, top: r * 1.55, width: r * 0.34, height: r * 1.3, borderRadius: r * 0.17, background: C.goldD, rotate: `${-rot}deg`, transformOrigin: '50% 0'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: r, border: `${r * 0.14}px solid ${C.gold}`, background: 'rgba(245,245,245,0.12)', overflow: 'hidden', boxShadow: `0 0 40px ${C.gold}55, inset 0 0 30px rgba(255,255,255,0.15)`}}>
      {children}
    </div>
  </div>
);
const Shelf: React.FC<{y: number; x?: number; w?: number}> = ({y, x = 30, w = 1020}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 60}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, borderRadius: 6, background: 'linear-gradient(#8a96a3, #56626e)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, height: 34, background: '#2b3846', borderBottom: `4px solid ${C.goldD}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 60, height: 70, background: 'linear-gradient(rgba(0,0,0,0.45), transparent)'}} />
  </div>
);
const Label: React.FC<{text: string; x?: number; y: number; w?: number; s?: number; color?: string; size?: number}> = ({text, x, y, w, s = 1, color = C.white, size = 52}) => (
  <div style={{position: 'absolute', left: x ?? 0, width: w, right: x === undefined ? 0 : undefined, top: y, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: size, color, opacity: Math.min(1, s * 1.5), scale: String(0.8 + 0.2 * Math.min(1, s)), textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>{text}</div>
);


/* ---------- drip-pricing object family: concert tickets, checkout screen ---------- */
const roll = (f: number, at: number, a: number, b: number, len = 14) => Math.round(lerp(f, [at, at + len], [a, b], inOut));

/** 2.5D concert ticket with thickness, notches, perforated stub. Digits LTR. */
const Ticket: React.FC<{v: string | number; x: number; y: number; w?: number; color?: string; ink?: string; rot?: number; s?: number; glow?: number; glowColor?: string; o?: number; dim?: number; tilt?: number; children?: React.ReactNode}> = ({v, x, y, w = 520, color = C.gold, ink = C.navy, rot = 0, s = 1, glow = 0, glowColor = C.gold, o = 1, dim = 0, tilt = 0, children}) => {
  const h = w * 0.46, r = h * 0.12, stub = w * 0.26;
  const path = `M 0 ${r} Q 0 0 ${r} 0 L ${stub - r} 0 A ${r} ${r} 0 0 0 ${stub + r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h * 0.38} A ${h * 0.12} ${h * 0.12} 0 0 0 ${w} ${h * 0.62} L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h} L ${stub + r} ${h} A ${r} ${r} 0 0 0 ${stub - r} ${h} L ${r} ${h} Q 0 ${h} 0 ${h - r} L 0 ${h * 0.62} A ${h * 0.12} ${h * 0.12} 0 0 0 0 ${h * 0.38} Z`;
  const edge = color === C.gold ? C.goldD : color === C.white ? '#9aa6b2' : 'rgba(0,0,0,0.35)';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transform: `perspective(1200px) rotateY(${tilt}deg)`, filter: glow ? `drop-shadow(0 0 ${36 * glow}px ${glowColor})` : 'drop-shadow(0 26px 30px rgba(0,0,0,0.5))'}}>
      <svg width={w + 30} height={h + 30} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(12,14)" fill={edge} />
        <path d={path} transform="translate(6,7)" fill={edge} />
        <path d={path} fill={color} />
        <line x1={stub} y1={r * 1.4} x2={stub} y2={h - r * 1.4} stroke={ink} strokeWidth={5} strokeDasharray="10 12" opacity={0.45} />
        {/* stub: music note + seat bars */}
        <polygon transform={`translate(${stub * 0.5} ${h * 0.5})`} opacity={0.7} fill={ink} points={Array.from({length: 10}).map((_, j) => { const b = -Math.PI / 2 + (j / 10) * Math.PI * 2, rr = (j % 2 ? 0.42 : 1) * stub * 0.3; return `${rr * Math.cos(b)},${rr * Math.sin(b)}`; }).join(' ')} />
        <rect x={stub + w * 0.06} y={h * 0.16} width={w * 0.24} height={h * 0.07} rx={h * 0.035} fill={ink} opacity={0.35} />
        <rect x={stub + w * 0.06} y={h * 0.77} width={w * 0.36} height={h * 0.07} rx={h * 0.035} fill={ink} opacity={0.25} />
      </svg>
      <div style={{position: 'absolute', left: stub, right: 0, top: h * 0.2, height: h * 0.6, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.5, color: ink, lineHeight: 1, whiteSpace: 'nowrap'}}>{v}</div>
      {dim > 0 && <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, opacity: dim}}><path d={path} fill={C.navy} opacity={0.7} /></svg>}
      {children}
    </div>
  );
};

/** Red mandatory-fee chip «+30» (LTR digits). */
const Fee: React.FC<{x: number; y: number; s: number; v?: string; size?: number; rot?: number; o?: number}> = ({x, y, s, v = '+30', size = 80, rot = 8, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`}}>
    <div style={{fontFamily: AR, fontWeight: 1000, fontSize: size, color: C.white, background: C.red, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 34px', lineHeight: 1.25, direction: 'ltr', boxShadow: `0 16px 30px rgba(0,0,0,0.5), 0 0 30px ${C.red}88`, whiteSpace: 'nowrap'}}>{v}</div>
  </div>
);

/** Stage backdrop: arch of lights + beams (the concert). */
const Stage: React.FC<{f: number; o?: number; y?: number}> = ({f, o = 1, y = 0}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o, translate: `0px ${y}px`}}>
    {[-1, 0, 1].map((i) => (
      <div key={i} style={{position: 'absolute', left: 540 + i * 300 - 160, top: 0, width: 320, height: 1100, background: `linear-gradient(${i === 0 ? C.gold : '#7aa7ff'}33, transparent 75%)`, clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', rotate: `${Math.sin(f / 22 + i * 2) * 10 + i * 8}deg`, transformOrigin: '50% 0'}} />
    ))}
    <div style={{position: 'absolute', left: 90, right: 90, top: 150, height: 40, borderRadius: 20, background: '#1d2a38', border: `3px solid ${C.goldD}`}} />
    {Array.from({length: 13}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 110 + i * 66, top: 160, width: 20, height: 20, borderRadius: 10, background: i % 2 ? C.gold : C.white, boxShadow: `0 0 18px ${i % 2 ? C.gold : '#fff'}`, opacity: 0.5 + 0.5 * Math.abs(Math.sin(f / 7 + i))}} />
    ))}
  </div>
);

/** Small cursor hand (pointer). */
const Cursor: React.FC<{x: number; y: number; s?: number; press?: number}> = ({x, y, s = 1, press = 0}) => (
  <svg width={90} height={110} viewBox="0 0 30 36" style={{position: 'absolute', left: x, top: y, width: 90 * s * (1 - press * 0.12), height: 110 * s * (1 - press * 0.12), overflow: 'visible', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.5))'}}>
    <path d="M 2 2 L 2 28 L 9 22 L 14 33 L 19 31 L 14 20 L 24 20 Z" fill={C.white} stroke={C.navy} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** Clock face whose hand spins (time invested). */
const Clock: React.FC<{x: number; y: number; r?: number; a: number; s?: number; color?: string}> = ({x, y, r = 70, a, s = 1, color = C.gold}) => (
  <svg width={r * 2} height={r * 2} style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <circle cx={r} cy={r} r={r - 4} fill={C.navy2} stroke={color} strokeWidth={8} />
    {Array.from({length: 12}).map((_, i) => <circle key={i} cx={r + (r - 18) * Math.cos(i * Math.PI / 6)} cy={r + (r - 18) * Math.sin(i * Math.PI / 6)} r={3.5} fill={C.white} opacity={0.7} />)}
    <line x1={r} y1={r} x2={r + (r * 0.55) * Math.sin(a / 12)} y2={r - (r * 0.55) * Math.cos(a / 12)} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
    <line x1={r} y1={r} x2={r + (r * 0.75) * Math.sin(a)} y2={r - (r * 0.75) * Math.cos(a)} stroke={color} strokeWidth={6} strokeLinecap="round" />
    <circle cx={r} cy={r} r={8} fill={color} />
  </svg>
);

/** Checkout row: Arabic label on the right, LTR number on the left (separate elements, no bidi mixing). */
const Row: React.FC<{label: string; v: string | number; y: number; s?: number; color?: string; size?: number; bold?: boolean; w?: number}> = ({label, v, y, s = 1, color = C.white, size = 46, bold, w = 520}) => (
  <div style={{position: 'absolute', left: 30, width: w - 60, top: y, height: size * 1.5, opacity: Math.min(1, s * 1.6), translate: `${(1 - Math.min(1, s)) * 80}px 0px`}}>
    <div style={{position: 'absolute', right: 0, top: 0, direction: 'rtl', fontFamily: AR, fontWeight: bold ? 1000 : 800, fontSize: size, color, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{label}</div>
    <div style={{position: 'absolute', left: 0, top: 0, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: size * (bold ? 1.2 : 1), color, lineHeight: 1.3}}>{v}</div>
  </div>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWhy = wf('hook', 'فلماذا');
  const tPaid = wf('hook', 'دفع');
  const t100 = wf('hook', 'مئة');
  const slam = pop(f, tPaid - 4, 8);
  const shake = Math.max(0, 1 - Math.abs(f - tPaid) / 6) * Math.sin(f * 2.4) * 10;
  const val = roll(f, t100 - 4, 80, 110, 12);
  const red = lerp(f, [t100 - 4, t100 + 6], [0, 1]);
  const q = pop(f, tWhy - 3, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 640]} tint="#2b2540" />
      <Stage f={f} o={0.8} />
      <Cam d={d} from={1.18} to={1.02} y={[40, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px ${shake * 0.4}px`}}>
          <Ticket v={val} x={540} y={760} w={780} rot={-5 + Math.sin(f / 10) * 1.5} color={red > 0.5 ? C.red : C.gold} ink={red > 0.5 ? C.white : C.navy} glow={0.6 + red * 0.4} glowColor={red > 0.5 ? C.red : C.gold} />
          <Fee x={830} y={540} s={slam} size={100} rot={10} o={1 - lerp(f, [t100 + 4, t100 + 14], [0, 1])} />
          <div style={{position: 'absolute', left: 140, top: 1000, fontFamily: AR, fontWeight: 1000, fontSize: 220, color: C.gold, scale: String(q), opacity: Math.min(1, q * 1.5) * (1 - red * 0.3), textShadow: `0 0 40px ${C.gold}`, lineHeight: 1, rotate: '-10deg'}}>؟</div>
          <Sami f={f} x={800} y={950} s={0.56} surprise={0.3 + red * 0.7} arm={slam * 0.3} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTwo = wf('situation', 'تذكرتان');
  const tSame = wf('situation', 'الحفلة');
  const t80 = wf('situation', 'بثمانين');
  const t100 = wf('situation', 'بمئة');
  const tPick = wf('situation', 'الأرخص');
  const tSeat = wf('situation', 'مقعده');
  const tData = wf('situation', 'وكتب');
  const two = pop(f, tTwo - 6, 11);
  const same = pop(f, tSame - 3, 9);
  const a = pop(f, t80 - 3, 9);
  const b = pop(f, t100 - 3, 9);
  const pick = lerp(f, [tPick - 4, tPick + 8], [0, 1], inOut);
  const toPanel = lerp(f, [tSeat - 10, tSeat + 2], [0, 1], inOut);
  const seat = pop(f, tSeat - 1, 9);
  const data = lerp(f, [tData - 4, d - 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 640]} tint="#232a44" />
      <Stage f={f} o={0.55 + same * 0.35} />
      <Cam d={d} from={1.0} to={1.05}>
        {/* «same concert»: both tickets under one stage, = sign */}
        <div style={{position: 'absolute', inset: 0, translate: `0px ${-toPanel * 200}px`, scale: String(1 - toPanel * 0.3), transformOrigin: '540px 300px'}}>
          <Ticket v={a > 0.05 ? 80 : ''} x={lerp(two, [0, 1], [1300, 815])} y={720} w={420} rot={4} glow={pick} s={1 + pick * 0.08 * (1 - toPanel)} />
          <Ticket v={b > 0.05 ? 100 : ''} x={lerp(two, [0, 1], [-220, 265])} y={720} w={420} rot={-4} color={C.white} dim={pick * 0.6} />
          <div style={{position: 'absolute', left: 505, top: 660, fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.white, scale: String(same), lineHeight: 1, opacity: 1 - pick * 0.7}}>=</div>
          <Label text="الأولى" x={600} w={380} y={520} s={a} color={C.gold} size={50} />
          <Label text="الثانية" x={100} w={380} y={520} s={b} size={50} />
          <Check x={920} y={570} s={pop(f, tPick - 2, 9)} size={100} />
        </div>
        {/* seat map + data form: the time Sami invests */}
        <div style={{position: 'absolute', left: 90, top: 620, width: 900, height: 600, opacity: toPanel, translate: `0px ${(1 - toPanel) * 120}px`}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: 'rgba(27,40,54,0.92)', border: `4px solid ${C.navy3}`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}} />
          {/* seat grid (right half) */}
          {Array.from({length: 20}).map((_, i) => {
            const cx = 500 + (i % 5) * 72, cy = 70 + Math.floor(i / 5) * 72;
            const me = i === 7;
            return <div key={i} style={{position: 'absolute', left: cx, top: cy, width: 54, height: 50, borderRadius: '14px 14px 6px 6px', background: me && seat > 0.5 ? C.gold : '#3b5068', scale: String(me ? 1 + 0.25 * Math.max(0, Math.sin(Math.min(1, seat) * Math.PI)) : 1), boxShadow: me && seat > 0.5 ? `0 0 24px ${C.gold}` : 'none'}} />;
          })}
          {/* form (left half): lines type in */}
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{position: 'absolute', left: 50, top: 70 + i * 90, width: 380, height: 58, borderRadius: 14, background: '#0f1822', border: `3px solid ${C.navy3}`}}>
              <div style={{position: 'absolute', right: 14, top: 20, height: 16, borderRadius: 8, background: C.white, opacity: 0.8, width: 330 * Math.max(0, Math.min(1, data * 4 - i))}} />
            </div>
          ))}
          <Clock x={640} y={470} r={80} a={f / 3} s={pop(f, tData - 2, 10)} />
          <Cursor x={lerp(data, [0, 0.5, 1], [560, 300, 230])} y={lerp(data, [0, 0.5, 1], [170, 260, 400])} s={0.9} press={Math.abs(Math.sin(f / 4)) * (data > 0 ? 1 : 0)} />
        </div>
        <Sami f={f} x={lerp(toPanel, [0, 1], [540, 975])} y={lerp(toPanel, [0, 1], [930, 960])} s={0.6} arm={pick * 0.7 * (1 - toPanel)} nod={same * 0.2} surprise={a * 0.3 * (1 - pick)} />
      </Cam>
    </AbsoluteFill>
  );
};

const Checkout: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPage = wf('checkout', 'صفحة');
  const tShow = wf('checkout', 'ظهرت');
  const tFee = wf('checkout', 'رسوم');
  const t30 = wf('checkout', 'بثلاثين');
  const tSum = wf('checkout', 'المجموع');
  const t110 = wf('checkout', 'مئة');
  const phone = pop(f, Math.min(tPage, 4) - 4, 12);
  const fee = pop(f, tShow - 2, 8);
  const lbl = pop(f, tFee - 2, 9);
  const thirty = pop(f, t30 - 3, 7);
  const sum = pop(f, tSum - 3, 9);
  const total = roll(f, t110 - 6, 80, 110, 14);
  const shock = lerp(f, [t110 - 2, t110 + 8], [0, 1]);
  const shake = Math.max(0, 1 - Math.abs(f - t30) / 7) * Math.sin(f * 2.2) * 12;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2a2030" />
      <Cam d={d} from={1.0} to={1.1} origin="50% 55%">
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Phone x={300} y={lerp(phone, [0, 1], [700, 300])} w={600} h={960}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.gold}}>صفحة الدفع</div>
            <div style={{position: 'absolute', left: 30, right: 30, top: 130, height: 4, background: C.navy3}} />
            <Row label="التذكرة" v={80} y={170} w={572} />
            <Row label="المقعد" v="✓" y={260} w={572} color="#9fb0c2" />
            <div style={{position: 'absolute', left: 16, right: 16, top: 340, height: 100, borderRadius: 20, background: `${C.red}33`, border: `4px solid ${C.red}`, opacity: Math.min(1, fee * 1.6), scale: String(0.9 + 0.1 * fee)}}>
              <Row label="رسوم إلزامية" v="+30" y={16} w={540} color={C.white} s={lbl} />
            </div>
            <div style={{position: 'absolute', left: 30, right: 30, top: 480, height: 4, background: C.navy3, opacity: sum}} />
            <Row label="المجموع" v={total} y={510} w={572} size={60} bold s={sum} color={shock > 0.5 ? C.red : C.white} />
            <div style={{position: 'absolute', left: 50, right: 50, top: 720, height: 110, borderRadius: 30, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.navy, direction: 'rtl', opacity: sum, boxShadow: `0 0 30px ${C.gold}66`}}>ادفع الآن</div>
          </Phone>
          <Fee x={230} y={680} s={thirty * (1 - lerp(f, [t30 + 8, t30 + 18], [0, 1]))} size={96} rot={-10} />
          <Sami f={f} x={160} y={900} s={0.62} surprise={Math.max(fee * 0.6, shock)} />
        </div>
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 40%, ${C.red}55)`, opacity: shock * 0.7 * Math.max(0.4, 1 - (f - t110) / 30)}} />
    </AbsoluteFill>
  );
};

/** The funnel of steps (RTL: right → left): price → seat → data → pay. */
const STEPS = ['السعر', 'المقعد', 'البيانات', 'الدفع'];
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tLow = wf('reveal', 'منخفض');
  const tLure = wf('reveal', 'يجذبك');
  const tFees = wf('reveal', 'والرسوم');
  const tLast = wf('reveal', 'خطوة');
  const tTime = wf('reveal', 'الوقت');
  const tHard = wf('reveal', 'يصعب');
  const tBack = wf('reveal', 'ترجع');
  const tCmp = wf('reveal', 'وتقارن');
  const title = pop(f, tGame - 4, 10);
  const lure = lerp(f, [tLure - 6, tLast + 4], [0, 1], inOut);
  const fee = pop(f, tLast - 6, 7);
  const time = lerp(f, [tTime - 14, tHard], [0, 1], inOut);
  const back = lerp(f, [tBack - 6, tCmp + 6], [0, 1], inOut);
  const block = pop(f, tCmp - 2, 8);
  const xs = [880, 640, 400, 160];
  const samiX = lerp(lure, [0, 1], [930, 300]);
  const stepOn = (i: number) => samiX < xs[i] + 150;
  const bait = Math.max(pop(f, 2, 12) * 0.85, pop(f, tLow - 4, 9));
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 640]} tint="#2b2a1a" />
      <Cam d={d} from={1.04} to={1.0}>
        <Head text="هذه هي اللعبة" f={f} at={tGame - 4} y={260} size={80} color={C.gold} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, scale: String(title * 0.0 + 1)}} />
        {/* path */}
        <div style={{position: 'absolute', left: 120, right: 120, top: 1138, height: 12, borderRadius: 6, background: C.navy3}} />
        <div style={{position: 'absolute', right: 120, top: 1138, height: 12, borderRadius: 6, background: C.gold, width: Math.max(0, 960 - samiX) * 0.98}} />
        {STEPS.map((s, i) => (
          <div key={i}>
            <div style={{position: 'absolute', left: xs[i] - 42, top: 1102, width: 84, height: 84, borderRadius: 42, background: stepOn(i) ? (i === 3 ? C.red : C.gold) : C.navy3, border: `5px solid ${C.navy}`, boxShadow: stepOn(i) ? `0 0 26px ${i === 3 ? C.red : C.gold}` : 'none'}} />
            <Label text={s} x={xs[i] - 120} w={240} y={1205} size={44} s={1} color={stepOn(i) ? C.white : '#7d8a98'} />
          </div>
        ))}
        {/* the lure: low price hanging from a hook, pulling Sami along */}
        <div style={{position: 'absolute', left: samiX - 120, top: 300, width: 4, height: 110, background: C.white, opacity: 0.7 * bait}} />
        <svg width={80} height={80} style={{position: 'absolute', left: samiX - 150, top: 390, overflow: 'visible', opacity: bait}}>
          <path d="M 32 0 L 32 40 Q 32 66 12 62 Q -4 58 4 40" stroke="#c9d1d9" strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>
        <Ticket v={80} x={samiX - 120} y={500} w={300} rot={Math.sin(f / 8) * 6} s={bait} glow={0.5} />
        <Sami f={f} x={samiX} y={650} s={0.68} walk={lure > 0.02 && lure < 0.98} flip arm={0.5 * bait} surprise={fee * 0.9} />
        {/* fee drops at the last step */}
        <Fee x={xs[3]} y={lerp(fee, [0, 1], [480, 1040])} s={Math.min(1, fee * 2)} size={84} rot={-6} />
        {/* time invested */}
        <Clock x={560} y={520} r={95} a={time * 18} s={pop(f, tTime - 12, 10) * (1 - back * 0.5)} />
        {/* going back to compare: long dashed arrow, then blocked */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: back}}>
          <path d={`M 230 1020 Q 540 900 ${lerp(back, [0, 1], [300, 820])} 1000`} stroke={C.white} strokeWidth={8} strokeDasharray="20 16" fill="none" />
        </svg>
        <Ticket v={100} x={900} y={960} w={230} color={C.white} s={back} rot={6} />
        <div style={{position: 'absolute', left: 500, top: 860, fontFamily: AR, fontWeight: 1000, fontSize: 140, color: C.red, scale: String(block), opacity: Math.min(1, block * 1.6), lineHeight: 1, textShadow: `0 0 30px ${C.red}`}}>✕</div>
      </Cam>
    </AbsoluteFill>
  );
};

/** Coin stack (no numbers): height = relative spending. */
const Stack: React.FC<{x: number; base: number; n: number; f: number; o?: number}> = ({x, base, n, o = 1}) => (
  <>
    {Array.from({length: Math.floor(n)}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: x - 70, top: base - i * 26, width: 140, height: 34, borderRadius: '50%', background: `linear-gradient(${C.gold}, ${C.goldD})`, border: `3px solid ${C.goldD}`, opacity: o}} />
    ))}
  </>
);

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('evidence', 'تجربة');
  const tSite = wf('evidence', 'تذاكر');
  const tSpent = wf('evidence', 'أنفق');
  const tLate = wf('evidence', 'متأخرة');
  const tMore = wf('evidence', 'أكثر');
  const tFull = wf('evidence', 'الكامل');
  const site = pop(f, tExp - 4, 11);
  const split = lerp(f, [tExp, tSite + 6], [0, 1], inOut);
  const late = pop(f, tLate - 4, 9);
  const full = pop(f, tFull - 4, 9);
  const nR = lerp(f, [tSpent, tMore + 10], [0, 11], inOut);
  const nL = lerp(f, [tSpent, tMore], [0, 8], inOut);
  const more = pop(f, tMore - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 620]} tint="#1d2c3e" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* the ticket site (browser window) */}
        <div style={{position: 'absolute', left: 200, top: lerp(split, [0, 1], [520, 270]), width: 680, height: 190, borderRadius: 26, background: C.navy2, border: `4px solid ${C.navy3}`, scale: String(site * (1.25 - split * 0.5)), opacity: Math.min(1, site * 1.6), boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 24 + i * 34, top: 20, width: 20, height: 20, borderRadius: 10, background: [C.red, C.gold, C.green][i]}} />)}
          {[0, 1, 2, 3].map((i) => <Ticket key={i} v="" x={110 + i * 155} y={118} w={130} rot={0} />)}
        </div>
        {/* two groups of shoppers */}
        {[0, 1].map((g) => {
          const cx = g === 0 ? 780 : 300;
          return (
            <div key={g} style={{position: 'absolute', inset: 0, opacity: split, translate: `${(1 - split) * (g === 0 ? -240 : 240)}px 0px`}}>
              {[0, 1, 2].map((i) => <Sami key={i} f={f + i * 9 + g * 20} x={cx - 110 + i * 110} y={700} s={0.32} surprise={g === 0 ? late * 0.6 : 0} />)}
            </div>
          );
        })}
        {/* what each group saw */}
        <div style={{position: 'absolute', left: 660, top: 470, width: 240, scale: String(late), opacity: Math.min(1, late * 1.6)}}>
          <Ticket v={80} x={110} y={60} w={220} rot={-4} />
          <Fee x={210} y={20} s={late} size={44} />
        </div>
        <Label text="الرسوم متأخرة" x={580} w={420} y={610} s={late} color={C.red} size={46} />
        <div style={{position: 'absolute', left: 190, top: 470, width: 240, scale: String(full), opacity: Math.min(1, full * 1.6)}}>
          <Ticket v={110} x={110} y={60} w={220} rot={4} color={C.white} />
        </div>
        <Label text="السعر كاملاً" x={80} w={420} y={610} s={full} color={C.white} size={46} />
        {/* spending stacks (relative, no numbers) */}
        <Stack x={780} base={1230} n={nR} f={f} />
        <Stack x={300} base={1230} n={nL} f={f} o={0.85} />
        <div style={{position: 'absolute', left: 890, top: lerp(more, [0, 1], [1150, 860]), fontFamily: AR, fontWeight: 1000, fontSize: 120, color: C.gold, opacity: Math.min(1, more * 1.6), lineHeight: 1}}>▲</div>
        <Source text="Blake et al., Marketing Science 2021 · field experiment" f={f} at={tSpent} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

/** Optional add-on toggle (popcorn / parking) vs mandatory fee folded into the price. */
const Toggle: React.FC<{on: number; x: number; y: number; label: string; s?: number}> = ({on, x, y, label, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 420, height: 100, opacity: Math.min(1, s * 1.6), scale: String(0.85 + 0.15 * Math.min(1, s))}}>
    <div style={{position: 'absolute', right: 0, top: 10, direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 48, color: C.white}}>{label}</div>
    <div style={{position: 'absolute', left: 0, top: 18, width: 130, height: 66, borderRadius: 33, background: on > 0.5 ? C.green : '#3b5068'}}>
      <div style={{position: 'absolute', top: 6, left: 6 + on * 64, width: 54, height: 54, borderRadius: 27, background: C.white}} />
    </div>
  </div>
);

const Legit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAdd = wf('legit', 'الإضافات');
  const tYou = wf('legit', 'تختارها');
  const tOk = wf('legit', 'طبيعي');
  const tBut = wf('legit', 'أما');
  const tPart = wf('legit', 'جزء');
  const tPrice = wf('legit', 'السعر');
  const panel = pop(f, tAdd - 6, 11);
  const on = lerp(f, [tYou, tYou + 8], [0, 1], inOut);
  const ok = pop(f, tOk - 3, 9);
  const shift = lerp(f, [tBut - 6, tBut + 6], [0, 1], inOut);
  const merge = lerp(f, [tPart - 10, tPart + 4], [0, 1], inOut);
  const val = roll(f, tPart - 2, 80, 110, 10);
  const final = pop(f, tPrice - 3, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 620]} tint="#1c2f2a" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* optional add-ons (top) */}
        <div style={{position: 'absolute', left: 80, top: 300, width: 920, height: 420, borderRadius: 40, background: 'rgba(27,40,54,0.9)', border: `4px solid ${C.green}`, scale: String(panel), opacity: Math.min(1, panel * 1.6) * (1 - shift * 0.55)}}>
          <Label text="إضافات اختيارية" y={30} size={52} color={C.green} />
          <Toggle on={on} x={420} y={140} label="فشار" s={panel} />
          <Toggle on={0} x={420} y={260} label="موقف سيارة" s={panel} />
          <Check x={90} y={170} s={ok} size={130} />
          <Cursor x={lerp(on, [0, 1], [650, 470])} y={lerp(on, [0, 1], [330, 190])} s={0.9} press={on > 0.2 && on < 0.8 ? 1 : 0} />
        </div>
        {/* mandatory fee folds into the ticket price (bottom) */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: shift}}>
          <Label text="رسوم إلزامية" x={540} w={480} y={790} size={52} color={C.red} s={shift} />
          <Fee x={lerp(merge, [0, 1], [640, 420])} y={lerp(merge, [0, 1], [920, 1030])} s={shift * (1 - Math.max(0, merge - 0.85) * 6)} size={80} />
          <Ticket v={val} x={400} y={1060} w={500} rot={-3} glow={final} color={C.gold} s={shift} />
          <Label text="جزءٌ من السعر" x={60} w={680} y={1210} size={50} color={C.gold} s={final} />
        </div>
        <Sami f={f} x={lerp(shift, [0, 1], [900, 900])} y={lerp(shift, [0, 1], [800, 960])} s={0.55} nod={ok * 0.3} arm={on * 0.4 * (1 - shift)} surprise={merge * 0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAsk = wf('payoff', 'اسأل');
  const tTotal = wf('payoff', 'المجموع');
  const tSami = wf('payoff', 'سامي');
  const t110 = wf('payoff', 'بمئة');
  const tOther = wf('payoff', 'والثانية');
  const t100 = wf('payoff', 'بمئة', 1);
  const appear = pop(f, 0, 12);
  const lens = lerp(f, [tAsk - 6, tTotal + 4], [0, 1], inOut);
  const flip = lerp(f, [tTotal - 2, tTotal + 10], [0, 1], inOut);
  const mine = pop(f, t110 - 4, 8);
  const other = pop(f, t100 - 4, 8);
  const lensX = lerp(f, [tTotal + 4, tSami, tOther, t100], [540, 760, 760, 300], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 640]} tint="#2a2b1a" />
      <Stage f={f} o={0.5} />
      <Cam d={d} from={1.02} to={1.08}>
        <Label text="المجموع النهائي؟" y={330} size={76} color={C.gold} s={pop(f, tTotal - 4, 10)} />
        {/* the same two tickets, now all-in */}
        <Ticket v={flip < 0.5 ? 80 : 110} x={780} y={760} w={440} rot={4} s={appear} tilt={Math.sin(flip * Math.PI) * 80} color={flip > 0.5 ? C.red : C.gold} ink={flip > 0.5 ? C.white : C.navy} glow={mine} glowColor={C.red} />
        <Ticket v={100} x={300} y={760} w={440} rot={-4} s={appear} color={C.white} tilt={Math.sin(lerp(f, [tTotal, tTotal + 12], [0, 1], inOut) * Math.PI) * 80} glow={other} glowColor={C.green} />
        <Label text="تذكرة سامي" x={580} w={400} y={920} size={46} s={mine} color={C.red} />
        <Label text="الثانية" x={100} w={400} y={920} size={46} s={other} color={C.green} />
        <Check x={250} y={540} s={other} size={110} />
        <Lens x={lensX} y={800} r={150} o={lens * (1 - other * 0.8)} />
        <Sami f={f} x={540} y={1000} s={0.55} surprise={mine * 0.7 * (1 - other)} nod={other * 0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 700]} tint="#2a2416" />
      <Stage f={f} o={0.5} />
      <Cam d={d} from={1.06} to={1.0}>
        {/* callback: Sami now holds the cheaper all-in ticket */}
        <Ticket v={110} x={770} y={880} w={330} rot={8} color={C.red} ink={C.white} o={0.55} s={1 - lerp(f, [0, 14], [0, 0.15])} />
        <Ticket v={100} x={560} y={740} w={460} rot={-4} color={C.white} s={pop(f, 4, 10)} glow={lerp(f, [tPrice - 6, tPrice + 4], [0, 1])} glowColor={C.green} />
        <Sami f={f} x={240} y={820} s={0.6} arm={0.4} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${C.gold}, transparent 60%)`, opacity: 0.35 * Math.max(0, 1 - Math.abs(f - tPrice - 2) / 8)}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', direction: 'rtl', scale: String(logo), opacity: Math.min(1, logo * 1.4), fontFamily: AR, fontWeight: 1000, fontSize: 96, color: C.gold, textShadow: `0 0 40px ${C.gold}55, 0 8px 30px rgba(0,0,0,0.7)`}}>الفخ المالي</div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 1330, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 64, color: C.white, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}}>
        {SLOGAN.map((w, i) => {
          const p = pop(f, wf('outro', w) - 2, 10);
          return <span key={i} style={{display: 'inline-block', margin: '0 8px', opacity: 0.25 + 0.75 * Math.min(1, p), scale: String(0.85 + 0.15 * p), color: i === 5 ? C.gold : C.white}}>{w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, checkout: Checkout, reveal: Reveal, evidence: Evidence, legit: Legit, payoff: Payoff, outro: Outro};

export const Ep12Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['بثمانين', 'وعشرة', 'الأرخص', 'إلزامية', 'بثلاثين', 'اللعبة', 'يجذبك', 'آخر', 'الوقت', 'وتقارن', 'أنفق', 'متأخرة', 'أكثر', 'تختارها', 'طبيعي', 'جزء', 'النهائي', 'بمئة']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
