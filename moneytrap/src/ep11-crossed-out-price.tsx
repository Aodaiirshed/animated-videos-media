import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt11_scenes.json';

// الفخ المالي — EP11 «لماذا يُشطب السعر القديم؟» (crossed-out «was» prices / reference-price anchoring).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Coin, Lens, Label, Shelf) from the approved pilot; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep11Frames = Math.ceil(timing.duration * FPS);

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

/** A small «quarter» tag: what the shopper sees (one payment). */
const Slice: React.FC<{v: string; x: number; y: number; s?: number; rot?: number; w?: number; color?: string; ink?: string; glow?: number; o?: number}> = ({v, x, y, s = 1, rot = 0, w = 150, color = C.gold, ink = C.navy, glow = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.3, width: w, height: w * 0.6, borderRadius: 14, background: color, border: `4px solid ${C.goldD}`, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`,
    boxShadow: glow ? `0 0 ${40 * glow}px ${C.gold}, 0 10px 20px rgba(0,0,0,0.4)` : '0 10px 20px rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.4, color: ink, lineHeight: 1}}>{v}</div>
);

/* ---------- crossed-out price object family ---------- */
/** Jacket on a hanger (the product). */
const Jacket: React.FC<{w?: number; style?: React.CSSProperties; glow?: number; hue?: string; sway?: number}> = ({w = 440, style, glow = 0, hue = C.red, sway = 0}) => (
  <svg width={w} height={w * 1.15} viewBox="0 0 200 230" style={{position: 'absolute', overflow: 'visible', transformOrigin: '50% 0', rotate: `${sway}deg`, filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${C.gold})` : 'drop-shadow(0 24px 30px rgba(0,0,0,0.55))', ...style}}>
    <path d="M 100 4 Q 112 4 112 14 Q 112 22 100 26" stroke="#c9d1d9" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M 100 26 L 30 50 L 170 50 Z" stroke="#c9d1d9" strokeWidth={5} fill="none" strokeLinejoin="round" />
    <path d="M 72 44 L 128 44 L 168 62 L 196 170 L 172 178 L 156 108 L 156 222 L 44 222 L 44 108 L 28 178 L 4 170 L 32 62 Z" fill={hue} />
    <path d="M 100 44 L 100 222" stroke="rgba(0,0,0,0.3)" strokeWidth={4} />
    <path d="M 72 44 L 100 96 L 128 44" fill={C.navy3} />
    <path d="M 72 44 L 92 120 L 100 96 Z M 128 44 L 108 120 L 100 96 Z" fill="rgba(0,0,0,0.22)" />
    {[0, 1, 2].map((i) => <circle key={i} cx={108} cy={130 + i * 28} r={4} fill={C.gold} />)}
    <rect x={52} y={150} width={36} height={6} rx={3} fill="rgba(0,0,0,0.3)" /><rect x={112} y={150} width={36} height={6} rx={3} fill="rgba(0,0,0,0.3)" />
  </svg>
);

/** Hanging swing-tag: old price (strikable) above, current price below, optional extra row. Digits LTR. */
const PriceCard: React.FC<{x: number; y: number; w?: number; old?: string; now?: string; strike?: number; oldO?: number; nowS?: number; rot?: number; extra?: React.ReactNode; glow?: number; oldX?: number}> = ({x, y, w = 380, old = '400', now = '200', strike = 0, oldO = 1, nowS = 1, rot = 0, extra, glow = 0, oldX = 0}) => {
  const h = w * (extra ? 1.38 : 1.08);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, rotate: `${rot}deg`, transformOrigin: '50% 0'}}>
      <div style={{position: 'absolute', left: w / 2 - 3, top: -120, width: 6, height: 140, background: C.white, opacity: 0.7}} />
      <div style={{position: 'absolute', left: 14, top: 16, width: w, height: h, borderRadius: 30, background: C.goldD}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: C.white, border: `6px solid ${C.gold}`, boxShadow: `0 30px 60px rgba(0,0,0,0.5)${glow ? `, 0 0 ${50 * glow}px ${C.gold}` : ''}`}} />
      <div style={{position: 'absolute', left: w / 2 - 18, top: 18, width: 36, height: 36, borderRadius: 18, background: C.navy}} />
      {/* old price */}
      <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.17, height: w * 0.32, opacity: oldO, translate: `${oldX}px 0px`}}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.26, color: '#7d8a98', lineHeight: 1}}>{old}</div>
        <div style={{position: 'absolute', left: w * 0.2, top: w * 0.19, width: w * 0.6 * strike, height: w * 0.045, background: C.red, borderRadius: 8, rotate: '-8deg', transformOrigin: '0 50%', boxShadow: strike > 0.95 ? `0 0 18px ${C.red}` : 'none'}} />
      </div>
      {/* current price */}
      <div style={{position: 'absolute', left: w * 0.08, right: w * 0.08, top: w * 0.53, height: w * 0.42, borderRadius: 22, background: C.gold, scale: String(nowS), opacity: Math.min(1, nowS * 1.6), display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.32, color: C.navy, lineHeight: 1}}>{now}</div>
      {extra && <div style={{position: 'absolute', left: w * 0.06, right: w * 0.06, top: w * 1.02, height: w * 0.3}}>{extra}</div>}
    </div>
  );
};

/** Discount burst, e.g. −50% (LTR). */
const Burst: React.FC<{v: string; x: number; y: number; s: number; r?: number; color?: string; rot?: number}> = ({v, x, y, s, r = 110, color = C.red, rot = -12}) => {
  const pts = Array.from({length: 24}).map((_, i) => {
    const a = (i / 24) * Math.PI * 2, rr = i % 2 ? r : r * 0.8;
    return `${r + rr * Math.cos(a)},${r + rr * Math.sin(a)}`;
  }).join(' ');
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
      <svg width={r * 2} height={r * 2} style={{position: 'absolute', overflow: 'visible'}}><polygon points={pts} fill={color} stroke={C.white} strokeWidth={5} /></svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: r * 0.56, color: C.white, lineHeight: 1}}>{v}</div>
    </div>
  );
};

/** Ship anchor (the reference-price metaphor). */
const Anchor: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg width={200} height={220} viewBox="0 0 100 110" style={{position: 'absolute', left: x - 100 * s, top: y, width: 200 * s, height: 220 * s, overflow: 'visible', opacity: o, filter: 'drop-shadow(0 16px 20px rgba(0,0,0,0.5))'}}>
    <circle cx={50} cy={10} r={8} fill="none" stroke={C.grey} strokeWidth={5} />
    <rect x={46} y={18} width={8} height={72} rx={3} fill="#8b98a6" />
    <rect x={30} y={28} width={40} height={8} rx={4} fill="#8b98a6" />
    <path d="M 10 62 Q 14 100 50 100 Q 86 100 90 62" stroke="#8b98a6" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M 4 70 L 10 56 L 18 68 Z M 96 70 L 90 56 L 82 68 Z" fill="#8b98a6" />
  </svg>
);

const EUFlag: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 95}) => (
  <svg width={r * 2} height={r * 2} style={{position: 'absolute', left: x - r, top: y - r, scale: String(s), opacity: Math.min(1, s * 1.5), overflow: 'visible', filter: 'drop-shadow(0 16px 30px rgba(0,0,0,0.5))'}}>
    <circle cx={r} cy={r} r={r} fill="#003399" stroke={C.white} strokeWidth={5} />
    {Array.from({length: 12}).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const cx = r + r * 0.62 * Math.cos(a), cy = r + r * 0.62 * Math.sin(a), k = r * 0.11;
      const star = Array.from({length: 10}).map((__, j) => {
        const b = -Math.PI / 2 + (j / 10) * Math.PI * 2, rr = j % 2 ? k * 0.42 : k;
        return `${cx + rr * Math.cos(b)},${cy + rr * Math.sin(b)}`;
      }).join(' ');
      return <polygon key={i} points={star} fill="#FFCC00" />;
    })}
  </svg>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNum = wf('hook', 'الرقم');
  const tCross = wf('hook', 'المشطوب');
  const tConv = wf('hook', 'أقنعك');
  const tBuy = wf('hook', 'بالشراء');
  const strike = lerp(f, [0, 9], [0.55, 1]);
  const pulse = pop(f, tCross - 2, 7);
  const big = 1 + 0.08 * Math.max(0, Math.sin(Math.min(1, (f - tCross + 2) / 10) * Math.PI));
  const conv = lerp(f, [tConv - 6, tConv + 6], [0, 1], inOut);
  const buy = pop(f, tBuy - 3, 9);
  const sway = Math.sin(f / 9) * 3;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[620, 620]} tint="#3a2430" />
      {/* store spotlight cone */}
      <div style={{position: 'absolute', left: 260, top: 0, width: 640, height: 1200, background: `linear-gradient(${C.gold}26, transparent 80%)`, clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', opacity: 0.8}} />
      <Cam d={d} from={1.1} to={1.0} y={[20, 0]}>
        {/* rail */}
        <div style={{position: 'absolute', left: 120, top: 560, width: 840, height: 16, borderRadius: 8, background: 'linear-gradient(#c9d1d9, #6c7a89)'}} />
        <Jacket w={430} style={{left: 360, top: 530}} sway={sway * 0.5} glow={buy * 0.6} />
        {/* the crossed-out number, big, on frame 0 */}
        <PriceCard x={560} y={300} w={390} strike={strike} rot={-6 + sway} glow={conv} oldO={1} nowS={1} />
        <div style={{position: 'absolute', left: 560 + 195 - 160, top: 300 + 70, width: 320, height: 140, borderRadius: 30, border: `7px solid ${C.red}`, opacity: pulse * Math.max(0, 1 - (f - tCross) / 26), scale: String(1 + 0.3 * pulse), rotate: '-6deg'}} />
        <Burst v="-50%" x={560} y={330} s={Math.min(1, f / 6 + 0.6) * big} r={105} />
        {/* gold thread from the crossed number into Sami's head: «persuaded you» */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: conv}}>
          <path d={`M 700 420 Q 480 380 ${lerp(conv, [0, 1], [700, 250])} ${lerp(conv, [0, 1], [420, 760])}`} stroke={C.gold} strokeWidth={8} strokeDasharray="22 14" strokeDashoffset={-f * 3} fill="none" />
        </svg>
        <Sami f={f} x={230} y={800} s={0.6} surprise={lerp(f, [tNum, tNum + 8], [0.2, 0.9]) * (1 - buy)} arm={buy * 0.85} bag={buy > 0.6} nod={conv * 0.15} />
        <Badge text="اشترى!" s={buy} x={70} y={1190} size={64} bg={C.green} fg={C.white} rot={-6} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSaw = wf('situation', 'رأى');
  const tJacket = wf('situation', 'سترة');
  const t400 = wf('situation', 'أربعمئة');
  const tCross = wf('situation', 'مشطوبة');
  const t200 = wf('situation', 'مئتان');
  const tOnly = wf('situation', 'فقط');
  const tSaved = wf('situation', 'وفرت');
  const tHalf = wf('situation', 'النصف');
  const tBought = wf('situation', 'واشتراها');
  const walk = lerp(f, [0, Math.max(6, tJacket)], [0, 1], inOut);
  const jacket = lerp(f, [tJacket - 4, tJacket + 8], [0, 1], inOut);
  const card = pop(f, t400 - 4, 11);
  const strike = lerp(f, [tCross - 2, tCross + 10], [0, 1], inOut);
  const now = pop(f, t200 - 3, 9);
  const only = pop(f, tOnly - 2, 8);
  const coins = pop(f, tSaved - 4, 10);
  const half = lerp(f, [tHalf - 2, tHalf + 12], [0, 1], inOut);
  const bought = pop(f, tBought - 3, 9);
  const rackX = lerp(f, [0, d], [20, -30]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1220} spot={[600, 680]} tint="#22304a" />
      <Cam d={d} from={1.0} to={1.06}>
       <div style={{position: 'absolute', inset: 0, transformOrigin: '780px 720px', scale: String(lerp(f, [t400 - 4, t400 + 8, tCross + 14, t200 - 2, tSaved - 6, tSaved + 6], [1, 1.16, 1.16, 1.22, 1.22, 1], inOut))}}>
        {/* rack of jackets (parallax) */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `${rackX}px 0px`}}>
          <div style={{position: 'absolute', left: 40, top: 420, width: 1000, height: 14, borderRadius: 7, background: 'linear-gradient(#c9d1d9, #6c7a89)'}} />
          {[{x: 60, h: '#2d4258'}, {x: 690, h: '#3b5a3f'}].map((j, i) => <Jacket key={i} w={300} hue={j.h} style={{left: j.x, top: 390, opacity: 0.6}} sway={Math.sin(f / 14 + i) * 1.5} />)}
          <Jacket w={360} style={{left: 360, top: 380}} glow={jacket * (1 - bought)} sway={Math.sin(f / 11) * 2} />
        </div>
        <PriceCard x={620} y={530} w={330} strike={strike} oldO={card} nowS={now * (1 + 0.1 * only * Math.max(0, 1 - (f - tOnly) / 10))} rot={4 + Math.sin(f / 12) * 2} glow={only} />
        {/* «saved half»: four coins, two fly back to Sami */}
        {[0, 1, 2, 3].map((i) => {
          const back = i >= 2 ? half : 0;
          return <Coin key={i} x={lerp(back, [0, 1], [90 + i * 100, 250 + (i - 2) * 30])} y={lerp(back, [0, 1], [330, 960]) - Math.sin(back * Math.PI) * 120} r={44} o={coins * (1 - Math.max(0, back - 0.85) * 6)} />;
        })}
        <Badge text="وفّرتُ النصف!" s={half} x={50} y={1190} size={56} bg={C.green} fg={C.white} rot={-4} />
        {/* receipt on «واشتراها» */}
        <div style={{position: 'absolute', left: 700, top: lerp(bought, [0, 1], [1300, 1000]), width: 240, height: 230, background: C.white, borderRadius: '8px 8px 0 0', opacity: Math.min(1, bought * 2), boxShadow: '0 20px 40px rgba(0,0,0,0.5)', padding: 24}}>
          {[70, 90, 55].map((w, i) => <div key={i} style={{height: 12, width: `${w}%`, background: '#c9d1d9', borderRadius: 6, marginTop: 14}} />)}
          <div style={{marginTop: 20, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.navy, lineHeight: 1}}>200</div>
        </div>
        <Sami f={f} x={lerp(walk, [0, 1], [-60, 210])} y={760} s={0.6} walk={walk < 0.98} surprise={only * 0.8 * (1 - bought)} arm={bought * 0.8} bag={bought > 0.6} nod={half * 0.3} />
       </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBut = wf('question', 'لكن');
  const tSold = wf('question', 'بيعت');
  const tDay = wf('question', 'يوما');
  const t400 = wf('question', 'بأربعمئة');
  const tNot = wf('question', 'لم');
  const q = pop(f, tBut - 2, 9);
  const zoom = lerp(f, [0, tSold + 6], [0, 1], inOut);
  const days = lerp(f, [tDay - 6, tDay + 10], [0, 1], inOut);
  const scan = lerp(f, [t400 - 4, tNot], [0, 1]);
  const leave = lerp(f, [tNot - 2, d], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 560]} tint="#2a2236" />
      <Cam d={d} from={1.0} to={1.04}>
        {/* zoom into the crossed number */}
        <PriceCard x={lerp(zoom, [0, 1], [380, 270])} y={lerp(zoom, [0, 1], [380, 330])} w={lerp(zoom, [0, 1], [330, 540])} strike={1} rot={Math.sin(f / 12) * 1.5} />
        {/* glowing question mark over the old price */}
        <div style={{position: 'absolute', left: 760, top: 250, fontFamily: AR, fontWeight: 1000, fontSize: 210, color: C.gold, scale: String(q), opacity: Math.min(1, q * 1.5), rotate: `${Math.sin(f / 8) * 6}deg`, textShadow: `0 0 40px ${C.gold}`, lineHeight: 1}}>؟</div>
        {/* past days: was it ever sold at 400? */}
        <div style={{position: 'absolute', left: 90, top: 1000, width: 900, height: 160, display: 'flex', gap: 14, direction: 'ltr', opacity: Math.min(1, days * 1.5), translate: `${(1 - days) * 120}px 0px`}}>
          {Array.from({length: 7}).map((_, i) => {
            const hit = Math.abs(scan * 7 - (i + 0.5)) < 0.6;
            return (
              <div key={i} style={{flex: 1, borderRadius: 18, background: hit ? '#3a3248' : C.navy3, border: `4px solid ${hit ? C.gold : '#3d4f63'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
                <div style={{width: 70, height: 14, borderRadius: 7, background: '#56626e'}} />
                <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 54, color: hit ? C.gold : '#8b98a6', lineHeight: 1}}>؟</div>
              </div>
            );
          })}
        </div>
        <Lens x={90 + scan * 900} y={1080} r={70} rot={40} o={scan > 0 && scan < 1 ? 0.95 : 0} />
        {/* Sami leaves happy, without asking */}
        <Sami f={f} x={lerp(leave, [0, 1], [880, 1180])} y={620} s={0.5} flip walk={leave > 0} bag />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tCross = wf('reveal', 'المشطوب');
  const tPoint = wf('reveal', 'نقطة');
  const tSeems = wf('reveal', 'فيبدو');
  const tDeal = wf('reveal', 'صفقة');
  const tWant = wf('reveal', 'ونرغب');
  const tMore = wf('reveal', 'أكثر');
  const game = pop(f, tGame - 3, 9);
  const bar2 = pop(f, 2, 12);
  const drop = lerp(f, [tCross - 6, tCross + 6], [0, 1], (t) => t * t);
  const land = pop(f, tCross + 6, 6);
  const line = lerp(f, [tPoint - 4, tPoint + 14], [0, 1], inOut);
  const gap = lerp(f, [tSeems - 2, tSeems + 12], [0, 1], inOut);
  const deal = pop(f, tDeal - 3, 8);
  const want = lerp(f, [tWant - 4, tMore + 6], [0, 1], inOut);
  const base = 1150, top4 = 560, top2 = 855;
  const shake = land > 0.05 && f < tCross + 16 ? Math.sin(f * 2.2) * 6 * (1 - (f - tCross - 6) / 10) : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={base} spot={[540, 700]} tint="#2a2a3c" />
      <Cam d={d} from={1.04} to={1.0} y={[shake, 0]}>
        <Badge text="هذه هي اللعبة" s={game} y={262} size={66} bg={C.gold} fg={C.navy} rot={-3} />
        {/* the new price alone at first */}
        <div style={{position: 'absolute', left: 560, top: top2, width: 200, height: base - top2, borderRadius: '20px 20px 0 0', background: C.gold, border: `5px solid ${C.goldD}`, scale: String(bar2), transformOrigin: '50% 100%', boxShadow: deal ? `0 0 ${50 * deal}px ${C.gold}` : 'none'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 76, color: C.navy, lineHeight: 1}}>200</div>
        </div>
        {/* the crossed-out number drops in like an anchor */}
        <div style={{position: 'absolute', left: 290, top: lerp(drop, [0, 1], [-700, top4]), width: 200, height: base - top4, opacity: Math.min(1, drop * 3)}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '20px 20px 0 0', background: 'repeating-linear-gradient(135deg, #56626e 0 22px, #4a5561 22px 44px)', border: '5px solid #8b98a6'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 76, color: C.white, lineHeight: 1}}>400</div>
          <div style={{position: 'absolute', left: 25, top: 56, width: 150, height: 12, background: C.red, borderRadius: 6, rotate: '-14deg'}} />
          <Anchor x={100} y={160} s={0.85} />
        </div>
        {/* reference line from the anchor's top across to the new price */}
        <div style={{position: 'absolute', left: 290, top: top4 - 4, width: 520 * line, height: 8, background: `repeating-linear-gradient(90deg, ${C.gold} 0 26px, transparent 26px 42px)`, opacity: line}} />
        <Label text="نقطة مقارنة" x={690} w={330} y={top4 - 80} size={44} color={C.gold} s={line} />
        {/* the gap = feels like a bargain */}
        <div style={{position: 'absolute', left: 585, top: top4 + 8, width: 150, height: (top2 - top4 - 16) * gap, background: `linear-gradient(${C.green}cc, ${C.green}44)`, borderRadius: 14, opacity: gap}} />
        <svg width={120} height={120} viewBox="0 0 100 100" style={{position: 'absolute', left: 600, top: top4 + 70, opacity: gap, translate: `0px ${Math.sin(f / 5) * 8}px`}}>
          <path d="M 35 10 L 65 10 L 65 55 L 88 55 L 50 92 L 12 55 L 35 55 Z" fill={C.white} />
        </svg>
        <Stamp text="صفقة!" s={deal} x={760} y={720} rot={10} size={74} color={C.green} />
        {/* want to buy more: Sami reaches, the buy button grows */}
        <div style={{position: 'absolute', left: 560, top: 1185, width: 330, height: 100, borderRadius: 50, background: C.green, scale: String(0.6 + 0.5 * want + 0.04 * want * Math.sin(f / 3)), opacity: Math.min(1, want * 2), display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.white, boxShadow: `0 0 ${40 * want}px ${C.green}`}}>اشترِ الآن</div>
        <Sami f={f} x={150} y={820} s={0.48} surprise={land * (1 - gap)} arm={want * 0.9} nod={deal * 0.3} />
      </Cam>
      <Source text="CMA (2024) · Kan et al., Journal of Consumer Research (2014)" f={f} at={tPoint} y={1300} />
    </AbsoluteFill>
  );
};

const Fake: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFake = wf('fake', 'مزيفا');
  const tWhen = wf('fake', 'حين');
  const tRaise = wf('fake', 'يرفع');
  const tShort = wf('fake', 'مدة');
  const tThen = wf('fake', 'ثم');
  const tAnn = wf('fake', 'يعلن');
  const tBig = wf('fake', 'كبيرا');
  const panel = pop(f, 1, 12);
  const fake = pop(f, tFake - 2, 8);
  // chart geometry (x: time →, y: price)
  const L = 150, R = 930, yLo = 980, yHi = 640, xUp = 560, xDown = 700;
  const p1 = lerp(f, [2, tRaise], [0, 1]);
  const p2 = lerp(f, [tRaise - 2, tShort + 6], [0, 1], inOut);
  const p3 = lerp(f, [tThen - 2, tAnn], [0, 1], inOut);
  const ann = pop(f, tAnn - 2, 7);
  const big = lerp(f, [tBig - 4, tBig + 6], [0, 1], inOut);
  const hand = lerp(f, [tRaise - 6, tRaise + 6, tShort + 6, tShort + 14], [0, 1, 1, 0]);
  const seg1 = `M ${L} ${yLo} L ${L + (xUp - 40 - L) * p1} ${yLo}`;
  const seg2 = p2 > 0 ? ` L ${lerp(p2, [0, 0.3, 1], [xUp - 40, xUp, xDown - 40])} ${lerp(p2, [0, 0.3, 1], [yLo, yHi, yHi])}` : '';
  const seg3 = p3 > 0 ? ` L ${lerp(p3, [0, 0.3, 1], [xDown - 40, xDown, R])} ${lerp(p3, [0, 0.3, 1], [yHi, yLo, yLo])}` : '';
  const bracket = lerp(f, [tShort - 4, tShort + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 760]} tint="#3a2026" />
      <Cam d={d} from={1.0} to={1.05}>
        <Stamp text="خصم مزيّف" s={fake} x={300} y={270} rot={-6} size={80} />
        <div style={{position: 'absolute', left: 80, top: 470, width: 920, height: 640, borderRadius: 34, background: 'rgba(27,40,54,0.92)', border: `4px solid ${C.navy3}`, scale: String(panel), boxShadow: '0 30px 70px rgba(0,0,0,0.5)'}} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: panel}}>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${L} ${560 + i * 140} L ${R} ${560 + i * 140}`} stroke="#2f4256" strokeWidth={3} />)}
          <path d={`M ${L} 1060 L ${R} 1060`} stroke="#8b98a6" strokeWidth={5} />
          <path d={`M ${R - 20} 1048 L ${R} 1060 L ${R - 20} 1072`} stroke="#8b98a6" strokeWidth={5} fill="none" />
          <path d={seg1 + seg2 + seg3} stroke={p2 > 0.3 && p3 < 0.3 ? C.red : C.gold} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {/* short-period bracket */}
          <path d={`M ${xUp} ${yHi - 40} L ${xUp} ${yHi - 60} L ${xDown - 40} ${yHi - 60} L ${xDown - 40} ${yHi - 40}`} stroke={C.red} strokeWidth={6} fill="none" opacity={bracket} />
        </svg>
        {/* small price chips on the line */}
        <Slice v="200" x={300} y={yLo - 70} w={130} s={pop(f, 6, 10)} />
        <Slice v="400" x={(xUp + xDown - 40) / 2} y={yHi - 130} w={130} s={pop(f, tShort - 4, 10)} color={C.red} ink={C.white} />
        <Slice v="200" x={820} y={yLo - 70} w={130} s={pop(f, tAnn - 6, 10)} />
        <Label text="مدّة قصيرة" x={160} w={380} y={yHi - 50} size={44} color={C.red} s={bracket} />
        {/* the seller's hand lifting the price */}
        <svg width={120} height={170} viewBox="0 0 60 85" style={{position: 'absolute', left: xUp - 70, top: lerp(hand, [0, 1], [yLo + 10, yHi + 10]), opacity: Math.min(1, hand * 2)}}>
          <path d="M 30 0 L 55 28 L 40 28 L 40 85 L 20 85 L 20 28 L 5 28 Z" fill={C.white} stroke={C.red} strokeWidth={3} />
        </svg>
        <Burst v="-50%" x={800} y={lerp(big, [0, 1], [760, 700])} s={ann * (1 + 0.35 * big)} r={100} />
        <Sami f={f} x={140} y={300} s={0.3} surprise={ann} />
      </Cam>
      <Source text="FTC 16 CFR 233.1 · European Commission guidance on Art. 6a" f={f} at={tWhen} y={1300} />
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEU = wf('evidence', 'الاتحاد');
  const tMust = wf('evidence', 'يلزم');
  const tState = wf('evidence', 'يذكر');
  const tLow = wf('evidence', 'أقل');
  const t30 = wf('evidence', 'الثلاثين');
  const tBefore = wf('evidence', 'قبل');
  const card = pop(f, 1, 12);
  const eu = pop(f, tEU - 3, 9);
  const must = pop(f, tMust - 2, 10);
  const row = pop(f, tState - 2, 10);
  const low = lerp(f, [tLow - 2, tLow + 8], [0, 1], inOut);
  const cells = lerp(f, [Math.min(t30 - 14, tLow), t30 + 8], [0, 1]);
  const flip = lerp(f, [tBefore - 2, tBefore + 10], [0, 1], inOut);
  // 30 cells in a 5×6 grid; the lowest is the last one before the sale
  const lowIdx = 22;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#1f2c48" />
      <Cam d={d} from={1.0} to={1.05}>
       <div style={{position: 'absolute', inset: 0, transformOrigin: '560px 760px', scale: String(lerp(f, [t30 - 16, t30 - 4, tBefore - 6, tBefore + 4], [1, 1.1, 1.1, 1], inOut))}}>
        <EUFlag x={540} y={360} s={eu} r={92} />
        {/* law stamp under the flag */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', scale: String(must), opacity: Math.min(1, must * 1.5)}}>
          <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.white, background: '#003399', borderRadius: 14, padding: '2px 26px', direction: 'rtl'}}>إلزامي</span>
        </div>
        {/* 30 days grid */}
        <div style={{position: 'absolute', left: 70, top: 620, width: 400, opacity: Math.min(1, cells * 4)}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, direction: 'ltr'}}>
            {Array.from({length: 30}).map((_, i) => {
              const on = cells * 30 > i;
              const isLow = i === lowIdx && low > 0.5;
              return <div key={i} style={{height: 62, borderRadius: 10, background: isLow ? C.gold : on ? C.navy3 : '#17222e', border: `3px solid ${isLow ? C.white : on ? '#4b6077' : '#1f2c3a'}`, boxShadow: isLow ? `0 0 30px ${C.gold}` : 'none'}} />;
            })}
          </div>
          <Label text="ثلاثون يوماً" y={460} size={44} s={cells} color={C.gold} />
        </div>
        {/* the price tag gains a third row: lowest price in 30 days */}
        <PriceCard x={540} y={640} w={420} strike={1} nowS={card} rot={2 + Math.sin(f / 14) * 1.2} glow={row * (1 - flip) * 0.6}
          extra={(
            <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: C.navy3, border: `4px solid ${C.gold}`, scale: String(row), opacity: Math.min(1, row * 1.5), display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '0 10px'}}>
              <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 38, color: C.white, direction: 'rtl', whiteSpace: 'nowrap'}}>أقل سعر</span>
              <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.gold, direction: 'ltr', unicodeBidi: 'isolate', boxShadow: low > 0.5 ? `0 0 0 4px ${C.gold}` : 'none', borderRadius: 10, padding: '0 10px'}}>200</span>
            </div>
          )} />
        {/* the advertised −50% collapses to 0% once compared with the 30-day low */}
        <Burst v="-50%" x={920} y={660} s={card * (1 - flip)} r={95} />
        <Burst v="0%" x={920} y={660} s={flip} r={95} color={C.grey} rot={8} />
        {/* line from the low cell to the row */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: low * row}}>
          <path d={`M 340 ${620 + 4 * 72 + 30} Q 470 1100 ${590} ${640 + 420 * 1.17}`} stroke={C.gold} strokeWidth={6} strokeDasharray="16 12" strokeDashoffset={-f * 2} fill="none" />
        </svg>
       </div>
      </Cam>
      <Source text="EU Directive 2019/2161 · Art. 6a, Price Indication Directive" f={f} at={tEU} y={1300} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tReal = wf('payoff', 'الحقيقي');
  const tExists = wf('payoff', 'موجود');
  const tBut = wf('payoff', 'لكن');
  const tForget = wf('payoff', 'انس');
  const tAsk = wf('payoff', 'واسأل');
  const tWorth = wf('payoff', 'يستحق');
  const tReally = wf('payoff', 'فعلا');
  const chart = lerp(f, [0, tExists + 4], [0, 1]);
  const ok = pop(f, tExists - 2, 9);
  const out = lerp(f, [tBut - 6, tBut + 6], [0, 1], inOut);
  const card = pop(f, tBut, 11);
  const forget = lerp(f, [tForget - 2, tForget + 14], [0, 1], inOut);
  const ask = pop(f, tAsk - 2, 10);
  const worth = lerp(f, [tWorth - 4, tReally + 8], [0, 1]);
  const really = pop(f, tReally - 2, 9);
  const tilt = Math.sin(worth * Math.PI * 3) * 10 * (1 - worth);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 700]} tint="#24382a" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* part 1: a genuine discount — a long-standing price, then a real cut */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - out, scale: String(1 - out * 0.08)}}>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M 140 1060 L 940 1060`} stroke="#8b98a6" strokeWidth={5} />
            <path d={`M 140 640 L ${140 + 620 * Math.min(1, chart / 0.8)} 640` + (chart > 0.8 ? ` L ${760 + 40 * Math.min(1, (chart - 0.8) * 5)} ${640 + 200 * Math.min(1, (chart - 0.8) * 5)} L ${800 + 140 * Math.min(1, (chart - 0.8) * 5)} 840` : '')} stroke={C.green} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M 140 600 L 140 580 L 760 580 L 760 600" stroke={C.green} strokeWidth={6} fill="none" opacity={Math.min(1, chart * 2)} />
          </svg>
          <Label text="سعرٌ ثابت مدّةً طويلة" x={140} w={620} y={500} size={44} color={C.green} s={Math.min(1, chart * 2)} />
          <Slice v="400" x={300} y={700} w={130} s={pop(f, 4, 10)} />
          <Slice v="300" x={870} y={910} w={130} s={ok} color={C.green} ink={C.white} />
          <Check x={810} y={680} s={ok} size={110} />
          <Badge text="خصم حقيقي" s={ok} y={290} size={64} bg={C.green} fg={C.white} rot={-3} />
        </div>
        {/* part 2: forget the crossed number; judge only what you pay */}
        <div style={{position: 'absolute', inset: 0, opacity: out}}>
          <PriceCard x={560} y={420} w={380} strike={1} nowS={card} oldO={1 - forget} oldX={forget * 420} rot={-2 + tilt * 0.2} glow={really} />
          {/* brush wipe over the old price */}
          <div style={{position: 'absolute', left: 560 + 380 * forget - 60, top: 470, width: 90, height: 150, borderRadius: 20, background: `linear-gradient(90deg, transparent, ${C.white}cc, transparent)`, opacity: forget > 0.02 && forget < 0.98 ? 1 : 0}} />
          {/* balance: jacket vs what you pay */}
          <div style={{position: 'absolute', left: 140, top: 900, width: 800, height: 330, opacity: Math.min(1, ask * 1.5), scale: String(0.85 + 0.15 * ask)}}>
            <div style={{position: 'absolute', left: 390, top: 40, width: 20, height: 280, background: C.goldD, borderRadius: 10}} />
            <div style={{position: 'absolute', left: 300, top: 300, width: 200, height: 30, background: C.goldD, borderRadius: 12}} />
            <div style={{position: 'absolute', left: 60, top: 30, width: 680, height: 14, background: C.gold, borderRadius: 7, rotate: `${tilt}deg`}}>
              <div style={{position: 'absolute', left: 10, top: 14, width: 4, height: 90, background: C.white, opacity: 0.6}} />
              <div style={{position: 'absolute', right: 10, top: 14, width: 4, height: 90, background: C.white, opacity: 0.6}} />
              <Jacket w={170} style={{left: -60, top: 60}} />
              <Slice v="200" x={630} y={140} w={150} s={1} glow={really} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 470, top: 760, fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.gold, scale: String(pop(f, tWorth - 2, 9)), opacity: 1 - really * 0.7, textShadow: `0 0 30px ${C.gold}`, lineHeight: 1}}>؟</div>
          <Sami f={f} x={170} y={520} s={0.48} nod={really * 0.4} surprise={ask * 0.3} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const fall = lerp(f, [0, 20], [0, 1], (t) => t * t);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.06} to={1.0}>
        <div style={{position: 'absolute', left: 120, top: 500, width: 840, height: 16, borderRadius: 8, background: 'linear-gradient(#c9d1d9, #6c7a89)'}} />
        <Jacket w={380} style={{left: 380, top: 470}} sway={Math.sin(f / 12) * 2} />
        {/* callback: the crossed-out number falls away; only the real price stays */}
        <div style={{position: 'absolute', left: 610, top: 600 + fall * 700, opacity: 1 - fall, rotate: `${fall * 40}deg`, fontFamily: AR, fontWeight: 1000, fontSize: 90, color: '#7d8a98', direction: 'ltr'}}>
          400<div style={{position: 'absolute', left: -6, top: 48, width: 180, height: 12, background: C.red, borderRadius: 6, rotate: '-10deg'}} />
        </div>
        <Tag v="200" w={330} rot={-4} style={{left: 620, top: 760, scale: String(pop(f, 6, 10))}} />
        <Sami f={f} x={200} y={700} s={0.55} bag nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, question: Question, reveal: Reveal, fake: Fake, evidence: Evidence, payoff: Payoff, outro: Outro};

export const Ep11Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['المشطوب', 'مشطوبة', 'أقنعك', 'مئتان', 'فقط', 'النصف', 'بأربعمئة', 'يسأل', 'اللعبة', 'مقارنة', 'صفقة', 'مزيفا', 'قصيرة', 'كبيرا', 'أقل', 'الثلاثين', 'الحقيقي', 'انس', 'فعلا']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
