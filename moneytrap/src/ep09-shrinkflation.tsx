import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt09_scenes.json';

// الفخ المالي — EP09 «لماذا يصغر المنتج ويبقى سعره؟» (shrinkflation, unit price).
// Base helpers (Bg, Tag, Sami, Head, Captions, Vignette, Grain, Lens, Coin) from the approved pilot / EP08; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep09Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- shrinkflation object family ---------- */
/** Chip bag (fictional brand «مقرمش»). sy = height scale (shrink), fill = chips level seen through the window. */
const ChipBag: React.FC<{w?: number; sy?: number; fill?: number; weight?: string; back?: boolean; wGlow?: number; style?: React.CSSProperties; dim?: number}> = ({w = 300, sy = 1, fill = 0.9, weight = '250g', back = false, wGlow = 0, style, dim = 0}) => {
  const h = w * 1.4 * sy;
  const k = w / 300;
  return (
    <div style={{position: 'absolute', width: w, height: h, filter: dim ? `brightness(${1 - dim * 0.55})` : undefined, ...style}}>
      <svg width={w} height={h} viewBox={`0 0 300 ${420 * sy}`} preserveAspectRatio="none" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <linearGradient id={`bg${back ? 'b' : 'f'}`} x1="0" x2="1">
            <stop offset="0" stopColor={back ? '#d9d9d9' : '#b8323a'} /><stop offset="0.45" stopColor={back ? '#ffffff' : C.red} /><stop offset="1" stopColor={back ? '#c9c9c9' : '#9c2830'} />
          </linearGradient>
        </defs>
        <path d={`M 12 22 L 20 34 Q 2 ${210 * sy} 14 ${420 * sy - 34} L 22 ${420 * sy - 22} L 278 ${420 * sy - 22} L 286 ${420 * sy - 34} Q 298 ${210 * sy} 280 34 L 288 22 Z`} transform="translate(10 12)" fill="#000" opacity={0.35} />
        <path d={`M 12 22 L 20 34 Q 2 ${210 * sy} 14 ${420 * sy - 34} L 22 ${420 * sy - 22} L 278 ${420 * sy - 22} L 286 ${420 * sy - 34} Q 298 ${210 * sy} 280 34 L 288 22 Z`} fill={`url(#bg${back ? 'b' : 'f'})`} />
        <path d={`M 12 22 ${Array.from({length: 14}).map((_, i) => `L ${12 + (i + 0.5) * 19.7} ${i % 2 ? 22 : 4} `).join('')} L 288 22 Z`} fill={back ? '#bdbdbd' : C.gold} />
        <path d={`M 22 ${420 * sy - 22} ${Array.from({length: 13}).map((_, i) => `L ${22 + (i + 0.5) * 19.7} ${420 * sy - (i % 2 ? 22 : 4)} `).join('')} L 278 ${420 * sy - 22} Z`} fill={back ? '#bdbdbd' : C.gold} />
        {!back && <>
          <rect x={26} y={62} width={248} height={70} rx={14} fill={C.gold} />
          <rect x={70} y={150} width={160} height={150 * sy + 40 * (sy - 1)} rx={22} fill="#3a0f14" stroke={C.white} strokeWidth={5} />
          {/* chips pile inside the window */}
          <path d={`M 74 ${150 + (150 * sy + 40 * (sy - 1)) - 4} L 74 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) + 10} Q 100 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) - 6} 120 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) + 8} Q 150 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) - 8} 180 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) + 6} Q 205 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) - 4} 226 ${150 + (150 * sy + 40 * (sy - 1)) * (1 - fill) + 10} L 226 ${150 + (150 * sy + 40 * (sy - 1)) - 4} Z`} fill={C.gold} opacity={fill > 0.02 ? 1 : 0} />
        </>}
        {back && Array.from({length: 6}).map((_, i) => <rect key={i} x={40} y={70 + i * 34 * sy} width={i % 2 ? 160 : 220} height={14} rx={7} fill="#b9c0c7" />)}
      </svg>
      {!back && <div style={{position: 'absolute', left: 26 * k, width: 248 * k, top: 62 * k, height: 70 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50 * k, color: C.red, lineHeight: 1}}>مقرمش</div>}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: (back ? 46 : 34) * k * Math.max(0.8, sy), display: 'flex', justifyContent: 'center'}}>
        <span style={{display: 'inline-block', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: (back ? 52 : 34) * k, color: C.navy, background: C.white, padding: `0 ${14 * k}px`, borderRadius: 12 * k, lineHeight: 1.3,
          boxShadow: wGlow ? `0 0 ${30 * wGlow}px ${C.gold}, 0 0 0 ${6 * wGlow}px ${C.gold}` : '0 4px 10px rgba(0,0,0,0.3)'}}>{weight}</span>
      </div>
    </div>
  );
};

const Shelf: React.FC<{y: number; x?: number; w?: number}> = ({y, x = 30, w = 1020}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 60}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, borderRadius: 6, background: 'linear-gradient(#8a96a3, #56626e)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, height: 34, background: '#2b3846', borderBottom: `4px solid ${C.goldD}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 60, height: 70, background: 'linear-gradient(rgba(0,0,0,0.45), transparent)'}} />
  </div>
);

/** Shelf-edge unit-price label: price + per-100g, LTR. */
const UnitLabel: React.FC<{price: string; unit: string; s?: number; good?: number; style?: React.CSSProperties}> = ({price, unit, s = 1, good = 0, style}) => (
  <div style={{position: 'absolute', width: 300, height: 120, borderRadius: 14, background: C.white, border: `5px solid ${good > 0.5 ? C.green : C.gold}`, scale: String(s), opacity: Math.min(1, s * 1.5), direction: 'ltr', unicodeBidi: 'isolate',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: good ? `0 0 ${50 * good}px ${C.green}` : '0 12px 30px rgba(0,0,0,0.45)', ...style}}>
    <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 62, color: C.navy, lineHeight: 1}}>{price}</span>
    <span style={{fontFamily: AR, fontWeight: 800, fontSize: 36, color: '#55606b', lineHeight: 1}}>/ {unit}</span>
  </div>
);

/** Big stylized eye (the shopper's attention). */
const Eye: React.FC<{x: number; y: number; s: number; look?: [number, number]; lid?: number}> = ({x, y, s, look = [0, 0], lid = 0}) => (
  <svg width={260} height={160} viewBox="-130 -80 260 160" style={{position: 'absolute', left: x - 130, top: y - 80, scale: String(s), opacity: Math.min(1, s * 1.5), overflow: 'visible'}}>
    <path d="M -120 0 Q 0 -110 120 0 Q 0 110 -120 0 Z" fill={C.white} stroke={C.gold} strokeWidth={8} />
    <circle cx={look[0] * 40} cy={look[1] * 22} r={42} fill="#2a6fb0" />
    <circle cx={look[0] * 40} cy={look[1] * 22} r={20} fill={C.navy} />
    <circle cx={look[0] * 40 + 12} cy={look[1] * 22 - 12} r={8} fill={C.white} />
    <path d={`M -124 0 Q 0 -110 124 0 L 124 ${-90} L -124 -90 Z`} fill={C.navy} transform={`translate(0 ${lid * 70})`} opacity={lid > 0 ? 1 : 0} />
  </svg>
);

const Chips: React.FC<{f: number; at: number; x: number; y: number; n?: number; floor?: number}> = ({f, at, x, y, n = 3, floor = 1180}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const t = Math.max(0, f - at - i * 4) / FPS;
      if (f < at + i * 4) return null;
      const yy = Math.min(floor, y + 900 * t * t);
      const xx = x + (i - 1) * 70 * Math.min(1, t * 3);
      return <svg key={i} width={70} height={44} viewBox="0 0 70 44" style={{position: 'absolute', left: xx, top: yy, rotate: `${t * 300 + i * 50}deg`}}><path d="M 4 22 Q 10 2 36 4 Q 66 6 66 24 Q 60 42 34 40 Q 6 40 4 22 Z" fill={C.gold} stroke={C.goldD} strokeWidth={4} /></svg>;
    })}
  </>
);

const Label: React.FC<{text: string; x?: number; y: number; w?: number; s?: number; color?: string; size?: number}> = ({text, x, y, w, s = 1, color = C.white, size = 52}) => (
  <div style={{position: 'absolute', left: x ?? 0, width: w, right: x === undefined ? 0 : undefined, top: y, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: size, color, opacity: Math.min(1, s * 1.5), scale: String(0.8 + 0.2 * Math.min(1, s)), textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>{text}</div>
);

/* ---------------- scenes ---------------- */
// Reading order is RTL: «قبل» (before) sits on the right, «الآن» (now) on the left.

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPrice = wf('hook', 'السعر');
  const tIn = wf('hook', 'داخل');
  const tLess = wf('hook', 'أقل');
  const shrink = lerp(f, [0, tLess + 4], [0.25, 1], inOut);
  const eq = pop(f, tPrice - 2, 9);
  const win = lerp(f, [tIn - 4, tIn + 6], [0, 1]);
  const less = pop(f, tLess - 2, 9);
  const sy = 1 - 0.16 * shrink;
  const fill = 0.85 - 0.42 * shrink;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 700]} tint="#2b3550" />
      <Cam d={d} from={1.1} to={1.0} y={[20, 0]}>
        <Label text="قبل" x={590} w={380} y={330} />
        <Label text="الآن" x={110} w={380} y={330} color={C.gold} />
        {/* before (right) */}
        <ChipBag w={330} sy={1} fill={0.85} style={{left: 615, top: 452}} />
        {/* now (left): shrinking on frame 0 */}
        <ChipBag w={330} sy={sy} fill={fill} weight="200g" style={{left: 135, top: 452 + 462 * (1 - sy)}} />
        <Shelf y={918} />
        <Tag v="10" w={230} rot={-4 + Math.sin(f / 9) * 2} style={{left: 700, top: 1000, scale: String(1 + 0.12 * eq * Math.max(0, 1 - (f - tPrice) / 14))}} />
        <Tag v="10" w={230} rot={4 - Math.sin(f / 9) * 2} style={{left: 220, top: 1000, scale: String(1 + 0.12 * eq * Math.max(0, 1 - (f - tPrice) / 14))}} />
        <div style={{position: 'absolute', left: 490, top: 1010, width: 100, height: 100, borderRadius: 50, background: C.gold, color: C.navy, fontFamily: AR, fontWeight: 1000, fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(eq), lineHeight: 1}}>=</div>
        {/* window glow on «داخل» */}
        <div style={{position: 'absolute', left: 135 + 77, top: 452 + 462 * (1 - sy) + 165 * sy, width: 176, height: 160 * sy, borderRadius: 24, boxShadow: `0 0 ${50 * win}px ${C.gold}, inset 0 0 0 ${6 * win}px ${C.gold}`}} />
        <div style={{position: 'absolute', left: 615 + 77, top: 452 + 165, width: 176, height: 160, borderRadius: 24, boxShadow: `0 0 ${40 * win}px ${C.gold}88`}} />
        {/* red drop arrow on «أقل» */}
        <svg width={140} height={220} viewBox="0 0 140 220" style={{position: 'absolute', left: 485, top: 520, scale: String(less), opacity: Math.min(1, less * 1.5), translate: `0px ${Math.sin(f / 5) * 8}px`}}>
          <path d="M 45 10 L 95 10 L 95 130 L 130 130 L 70 210 L 10 130 L 45 130 Z" fill={C.red} stroke={C.white} strokeWidth={6} />
        </svg>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBag = wf('situation', 'كيس');
  const tUsual = wf('situation', 'المعتاد');
  const tPrice = wf('situation', 'السعر');
  const tShape = wf('situation', 'الشكل');
  const tBut = wf('situation', 'لكنه');
  const tEmpty = wf('situation', 'فرغ');
  const tFast = wf('situation', 'أسرع');
  const walk = f < tBag;
  const sx = lerp(f, [0, tBag], [1000, 300], inOut);
  const grab = lerp(f, [tBag - 4, tBag + 10], [0, 1], inOut);
  const usual = pop(f, tUsual - 2, 10);
  const price = pop(f, tPrice - 3, 9);
  const shape = lerp(f, [tShape - 6, tShape + 6], [0, 1], inOut);
  const shapeOk = pop(f, tShape + 2, 9);
  const tilt = lerp(f, [tBut - 4, tEmpty + 2], [0, 1], inOut);
  const surprise = lerp(f, [tFast - 4, tFast + 4], [0, 1]);
  const bx = lerp(grab, [0, 1], [480, 600]);
  const by = lerp(grab, [0, 1], [330, 560]);
  const bw = lerp(grab, [0, 1], [170, 300]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 700]} tint="#1f3044" />
      <Cam d={d} from={1.0} to={1.06}>
        {/* aisle shelf with the usual bags */}
        {[0, 1, 2, 3, 4].map((i) => i === 2 ? null : <ChipBag key={i} w={170} fill={0.7} weight="200g" style={{left: 60 + i * 200, top: 330}} dim={0.25} />)}
        <Shelf y={580} />
        {/* the bag Sami takes */}
        <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bw * 1.4, rotate: `${tilt * -100}deg`, transformOrigin: '50% 20%'}}>
          <ChipBag w={bw} fill={lerp(tilt, [0, 1], [0.7, 0.05])} weight="200g" style={{left: 0, top: 0}} />
          {/* the old outline snaps on «الشكل» */}
          <div style={{position: 'absolute', left: -10 + (1 - shape) * 120, top: -10 - (1 - shape) * 60, width: bw + 20, height: bw * 1.4 + 20, borderRadius: 30, border: `6px dashed ${C.white}`, opacity: shape * (1 - tilt)}} />
        </div>
        <Chips f={f} at={tEmpty - 2} x={600} y={720} n={3} floor={1150} />
        {/* usual: a "every week" calendar stack */}
        <div style={{position: 'absolute', left: 820, top: 660, scale: String(usual * (1 - tilt)), opacity: Math.min(1, usual * 1.5) * (1 - tilt)}}>
          {[2, 1, 0].map((i) => <div key={i} style={{position: 'absolute', left: i * 14, top: i * -14, width: 170, height: 150, borderRadius: 18, background: C.white, border: `4px solid ${C.goldD}`, overflow: 'hidden'}}>
            <div style={{height: 46, background: C.red}} />
            <div style={{display: 'flex', justifyContent: 'center', paddingTop: 14}}><ChipBag w={52} fill={0.8} weight="" style={{position: 'relative'}} /></div>
          </div>)}
        </div>
        <Tag v="10" w={250} rot={-6} style={{left: 640, top: 1030, scale: String(price), opacity: Math.min(1, price * 1.5) * (1 - tilt)}} />
        <Check x={890} y={1020} s={price * (1 - tilt)} size={100} />
        <Check x={890} y={540} s={shapeOk * (1 - tilt)} size={100} />
        <Sami f={f} x={sx} y={700} s={0.72} walk={walk} flip={f < tBag} arm={grab * 0.9 * (1 - tilt * 0.4)} surprise={surprise} />
        {/* «أسرع» : empty bag stamp */}
        <Stamp text="فرغ!" s={pop(f, tFast - 2, 9)} x={110} y={420} rot={-10} size={80} />
      </Cam>
    </AbsoluteFill>
  );
};

const Weight: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFlip = wf('weight', 'قلب');
  const tFound = wf('weight', 'فوجد');
  const tW = wf('weight', 'الوزن');
  const t200 = wf('weight', 'مئتي');
  const tInst = wf('weight', 'بدل');
  const t250 = wf('weight', 'مئتين');
  const t50 = wf('weight', 'وخمسين');
  const flip = lerp(f, [tFlip - 6, tFlip + 10], [0, 1], inOut);
  const back = flip > 0.5;
  const rotY = back ? (1 - flip) * -180 : flip * 180;
  const lens = lerp(f, [tFound - 4, tW + 6], [0, 1], inOut);
  const num = pop(f, t200 - 3, 9);
  const ghost = pop(f, tInst - 2, 10);
  const strike = lerp(f, [t250, t50 + 6], [0, 1], inOut);
  const seg = lerp(f, [t50 - 2, t50 + 12], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 760]} tint="#233046" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* big readout at the top */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', gap: 50, direction: 'ltr', alignItems: 'center'}}>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 130, color: C.gold, lineHeight: 1.1, scale: String(num), opacity: Math.min(1, num * 1.5), display: 'inline-block', textShadow: `0 0 30px ${C.gold}66`}}>200 g</span>
          <span style={{position: 'relative', fontFamily: AR, fontWeight: 1000, fontSize: 96, color: '#8b98a6', lineHeight: 1.1, scale: String(ghost), opacity: Math.min(1, ghost * 1.5), display: 'inline-block'}}>
            250 g
            <span style={{position: 'absolute', left: -10, top: '48%', height: 14, width: `${strike * 110}%`, background: C.red, borderRadius: 7, rotate: '-8deg'}} />
          </span>
        </div>
        {/* the bag flips to its back */}
        <div style={{position: 'absolute', left: 340, top: 470, width: 400, height: 560, transform: `perspective(1200px) rotateY(${rotY}deg)`}}>
          <ChipBag w={400} fill={0.45} back={back} weight="200g" wGlow={back ? lens : 0} style={{left: 0, top: 0}} />
        </div>
        {/* magnifier slides onto the weight box */}
        <Lens x={lerp(lens, [0, 1], [880, 540])} y={lerp(lens, [0, 1], [1150, 960])} r={125} o={lens}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.navy, direction: 'ltr', background: C.white}}>200g</div>
        </Lens>
        {/* 5 portions → 4 portions */}
        <div style={{position: 'absolute', left: 190, top: 1110, width: 700, height: 120, display: 'flex', gap: 16, direction: 'ltr', opacity: Math.min(1, ghost * 1.5)}}>
          {[0, 1, 2, 3, 4].map((i) => {
            const gone = i === 4 ? seg : 0;
            return <div key={i} style={{width: 124, height: 100, borderRadius: 20, background: gone > 0.3 ? C.red : C.gold, opacity: 1 - gone * 0.75, translate: `0px ${gone * 60}px`, rotate: `${gone * 25}deg`, border: `4px solid ${C.goldD}`, boxShadow: 'inset 0 -10px 0 rgba(0,0,0,0.2)'}} />;
          })}
        </div>
        <Sami f={f} x={170} y={760} s={0.5} surprise={num * 0.8} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTrick = wf('reveal', 'حيلة');
  const tShrink = wf('reveal', 'تصغير');
  const tRaise = wf('reveal', 'رفع');
  const tWe = wf('reveal', 'لأننا');
  const tPrice = wf('reveal', 'للسعر');
  const tMore = wf('reveal', 'أكثر');
  const tW = wf('reveal', 'الوزن');
  const trick = pop(f, tTrick - 3, 9);
  const left = pop(f, 2, 11);
  const shrink = lerp(f, [tShrink - 2, tShrink + 16], [0, 1], inOut);
  const right = pop(f, 7, 11);
  const raise = lerp(f, [tRaise - 2, tRaise + 10], [0, 1], inOut);
  const eye = pop(f, tWe - 3, 10);
  const beamP = lerp(f, [tPrice - 4, tPrice + 6], [0, 1], inOut);
  const beamW = lerp(f, [tW - 4, tW + 6], [0, 1], inOut);
  const alarm = pop(f, tMore - 4, 8);
  const lookX = beamW > 0.3 ? lerp(beamW, [0.3, 1], [1, -1]) : lerp(beamP, [0, 1], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 760]} tint="#3a2a20" />
      <Cam d={d} from={1.05} to={1.0}>
        <Badge text="حيلةٌ معروفة" s={trick} y={265} size={66} bg={C.gold} fg={C.navy} rot={-3} />
        {/* RIGHT card: raise the price (what shoppers notice) */}
        <div style={{position: 'absolute', left: 560, top: 400, width: 460, height: 520, borderRadius: 34, background: C.navy3, border: `5px solid ${raise > 0.5 ? C.red : C.navy2}`, scale: String(right), opacity: Math.min(1, right * 1.5),
          boxShadow: `0 0 ${70 * beamP}px ${C.gold}aa, 0 30px 60px rgba(0,0,0,0.5)`}}>
          <Label text="رفع السعر" y={24} size={50} />
          <Tag v={raise > 0.5 ? '12' : '10'} w={260} rot={-6} style={{left: 120, top: lerp(raise, [0, 1], [300, 200]), scale: String(1 + 0.15 * Math.sin(raise * Math.PI))}} />
          <svg width={80} height={120} viewBox="0 0 80 120" style={{position: 'absolute', left: 40, top: 230, opacity: raise}}><path d="M 40 4 L 76 50 L 54 50 L 54 116 L 26 116 L 26 50 L 4 50 Z" fill={C.red} /></svg>
          {/* alarm mark: noticed */}
          <div style={{position: 'absolute', right: 30, top: 380, width: 100, height: 100, borderRadius: 50, background: C.red, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(alarm), lineHeight: 1}}>!</div>
        </div>
        {/* LEFT card: shrink the quantity (what the company picks) */}
        <div style={{position: 'absolute', left: 60, top: 400, width: 460, height: 520, borderRadius: 34, background: C.navy3, border: `5px solid ${shrink > 0.3 ? C.gold : C.navy2}`, scale: String(left), opacity: Math.min(1, left * 1.5),
          boxShadow: `0 0 ${50 * beamW}px ${C.gold}44, 0 30px 60px rgba(0,0,0,0.5)`}}>
          <Label text="تصغير الكمية" y={24} size={50} color={C.gold} />
          <ChipBag w={210} sy={1 - 0.18 * shrink} fill={0.8 - 0.35 * shrink} weight={shrink > 0.5 ? '200g' : '250g'} wGlow={0} dim={beamW * 0.5} style={{left: 125, top: 125 + 294 * 0.18 * shrink}} />
          <div style={{position: 'absolute', right: 30, top: 380, width: 100, height: 100, borderRadius: 50, background: '#56626e', color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(pop(f, tW - 2, 9)), lineHeight: 1}}>؟</div>
        </div>
        {/* attention beams from the shopper's eye */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs><linearGradient id="beamP" x1="0" y1="1" x2="0.4" y2="0"><stop offset="0" stopColor={C.gold} stopOpacity={0.85} /><stop offset="1" stopColor={C.gold} stopOpacity={0.25} /></linearGradient></defs>
          <path d={`M 560 1080 L ${lerp(beamP, [0, 1], [560, 700])} ${lerp(beamP, [0, 1], [1080, 700])} L ${lerp(beamP, [0, 1], [560, 920])} ${lerp(beamP, [0, 1], [1080, 760])} Z`} fill="url(#beamP)" opacity={beamP} />
          <path d={`M 520 1080 L ${lerp(beamW, [0, 1], [520, 290])} ${lerp(beamW, [0, 1], [1080, 830])}`} stroke="#8b98a6" strokeWidth={6} strokeDasharray="10 16" opacity={beamW * 0.8} fill="none" />
        </svg>
        <Eye x={540} y={1110} s={eye} look={[lookX, -0.6]} lid={beamW * 0.25} />
      </Cam>
      <Source text="BLS (2023) · GAO (2025) · Çakır & Balagtas, Journal of Retailing (2014)" f={f} at={tWe} y={1272} />
    </AbsoluteFill>
  );
};

const STACK = (n: number, x: number, bottom: number, f: number, t0: number, gap: number, hot?: boolean) => Array.from({length: n}).map((_, i) => {
  const s = pop(f, t0 + i * gap, 10);
  return <div key={i} style={{opacity: Math.min(1, s * 1.6), translate: `0px ${(1 - Math.min(1, s)) * -60}px`, filter: hot && i === n - 1 ? `drop-shadow(0 0 18px ${C.red})` : undefined}}>
    <Coin x={x} y={bottom - i * 30} r={34} />
  </div>;
});

const MathScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCalc = wf('math', 'والحساب');
  const tEach = wf('math', 'كل');
  const t4 = wf('math', 'بأربعة');
  const t5 = wf('math', 'بخمسة');
  const tUp = wf('math', 'زيادة');
  const tQ = wf('math', 'بالربع');
  const tSame = wf('math', 'والرقم');
  const calc = pop(f, tCalc - 6, 10);
  const cube = lerp(f, [tEach - 4, tEach + 12], [0, 1], inOut);
  const up = pop(f, tUp - 3, 9);
  const q = pop(f, tQ - 2, 8);
  const same = pop(f, tSame - 3, 10);
  const shift = lerp(f, [tUp - 6, tUp + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1280} spot={[540, 700]} tint="#2a2a3c" />
      <Cam d={d} from={1.0} to={1.04}>
        <Badge text="الحساب" s={calc} y={262} size={62} bg={C.white} fg={C.navy} rot={2} />
        {/* columns: right = before, left = now */}
        {[{x: 600, w: '250g', fill: 0.85, sy: 1, lab: 'قبل', coins: 4, t: t4, hot: false}, {x: 120, w: '200g', fill: 0.5, sy: 0.84, lab: 'الآن', coins: 5, t: t5, hot: true}].map((c, i) => (
          <div key={i} style={{position: 'absolute', left: 0, top: -shift * 30, width: W, height: H}}>
            <Label text={c.lab} x={c.x} w={360} y={370} size={48} color={i ? C.gold : C.white} />
            <ChipBag w={200} sy={c.sy} fill={c.fill} weight={c.w} style={{left: c.x + 20, top: 450 + 280 * (1 - c.sy)}} />
            {/* a 100 g cube slides out of each bag */}
            <div style={{position: 'absolute', left: c.x + 40 + cube * 0, top: lerp(cube, [0, 1], [600, 780]), width: 160, height: 130, borderRadius: 18, background: `linear-gradient(160deg, ${C.gold}, ${C.goldD})`, opacity: cube, boxShadow: '0 16px 30px rgba(0,0,0,0.45)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy}}>100g</div>
            {/* coin stack = price of 100 g */}
            {STACK(c.coins, c.x + 270, 880, f, c.t - 8, 3, c.hot)}
            <div style={{position: 'absolute', left: c.x + 238, top: 900, width: 70, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: c.hot ? C.red : C.white, opacity: fadeIn(f, c.t + 4, 6)}}>{c.coins}</div>
          </div>
        ))}
        {/* +25% */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', scale: String(up * (1 + 0.15 * q * Math.max(0, 1 - (f - tQ) / 12))), opacity: Math.min(1, up * 1.5)}}>
          <span style={{display: 'inline-block', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.white, background: C.red, padding: '0 40px', borderRadius: 26, lineHeight: 1.25, rotate: '-3deg', boxShadow: `0 0 ${50 * q}px ${C.red}`}}>+25%</span>
        </div>
        {/* same price on the shelf */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: Math.min(1, same * 1.5)}}>
          <Tag v="10" w={210} rot={-4} style={{left: 640, top: 1150, scale: String(same)}} />
          <Tag v="10" w={210} rot={4} style={{left: 230, top: 1150, scale: String(same)}} />
          <div style={{position: 'absolute', left: 490, top: 1160, width: 90, height: 90, borderRadius: 45, background: C.gold, color: C.navy, fontFamily: AR, fontWeight: 1000, fontSize: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(same), lineHeight: 1}}>=</div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Rule: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFr = wf('rule', 'فرنسا');
  const tStores = wf('rule', 'المتاجر');
  const tBig = wf('rule', 'الكبيرة');
  const tMust = wf('rule', 'ملزمة');
  const tSign = wf('rule', 'بلافتة');
  const tWarn = wf('rule', 'تنبه');
  const tShrink = wf('rule', 'تصغير');
  const pin = pop(f, tFr - 4, 9);
  const store = pop(f, 0, 12);
  const big = lerp(f, [tBig - 4, tBig + 10], [0, 1], inOut);
  const area = pop(f, tBig, 9);
  const must = pop(f, tMust - 2, 9);
  const inside = lerp(f, [tSign - 8, tSign + 4], [0, 1], inOut);
  const sign = pop(f, tSign - 2, 10);
  const warn = Math.max(0, Math.sin((f - tWarn) / 3)) * (f > tWarn - 2 ? 1 : 0);
  const shrink = lerp(f, [tShrink - 2, tShrink + 14], [0, 1], inOut);
  const flagW = 900;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#1f2c48" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* exterior: a big supermarket in France */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - inside, scale: String(1 + inside * 0.25)}}>
          <div style={{position: 'absolute', left: 540 - (flagW / 2) * (0.7 + 0.3 * big), top: 520, width: flagW * (0.7 + 0.3 * big), height: 560, scale: String(store), transformOrigin: '50% 100%'}}>
            <div style={{position: 'absolute', inset: 0, top: 110, background: '#2d4258', borderRadius: '0 0 16px 16px', border: `5px solid ${C.navy3}`}} />
            <div style={{position: 'absolute', left: -20, right: -20, top: 40, height: 110, borderRadius: 14, background: 'linear-gradient(90deg, #1f4fa8 0 33.3%, #f5f5f5 33.3% 66.6%, #d8303a 66.6%)', boxShadow: '0 16px 30px rgba(0,0,0,0.4)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: -40, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.white, letterSpacing: 2}}>SUPERMARCHÉ</div>
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: `${10 + i * 30}%`, width: '20%', top: 200, height: 220, background: '#fff4c8', opacity: 0.85, borderRadius: 8}} />)}
            <div style={{position: 'absolute', left: '40%', width: '20%', top: 380, bottom: 0, background: '#0b1118', borderRadius: '8px 8px 0 0'}} />
          </div>
          {/* pin + flag on «فرنسا» */}
          <div style={{position: 'absolute', left: 120, top: 300, scale: String(pin), opacity: Math.min(1, pin * 1.5), translate: `0px ${(1 - Math.min(1, pin)) * -80}px`}}>
            <div style={{width: 12, height: 170, background: '#cfd6dd', borderRadius: 6}} />
            <div style={{position: 'absolute', left: 12, top: 0, width: 150, height: 96, background: 'linear-gradient(90deg, #1f4fa8 0 33.3%, #f5f5f5 33.3% 66.6%, #d8303a 66.6%)', borderRadius: 6, transform: `skewY(${Math.sin(f / 6) * 4}deg)`}} />
            <div style={{position: 'absolute', left: 180, top: 14, width: 300, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 58, color: C.white, textAlign: 'right', whiteSpace: 'nowrap'}}>فرنسا</div>
          </div>
          <Badge text="> 400 m²" ltr s={area} x={640} y={330} size={54} bg={C.gold} fg={C.navy} rot={3} />
          <Stamp text="إلزامي" s={must} x={330} y={1100} rot={-8} size={84} />
        </div>
        {/* interior: the notice next to the shrunk product */}
        <div style={{position: 'absolute', inset: 0, opacity: inside}}>
          <ChipBag w={300} sy={1 - 0.16 * shrink} fill={0.8 - 0.35 * shrink} weight="200g" style={{left: 640, top: 500 + 420 * 0.16 * shrink}} />
          <Shelf y={930} />
          <div style={{position: 'absolute', left: 70, top: 470, width: 500, height: 420, borderRadius: 24, background: '#ffe14d', border: `8px solid ${C.red}`, rotate: '-3deg', scale: String(sign * (1 + 0.05 * warn)), opacity: Math.min(1, sign * 1.5),
            boxShadow: `0 0 ${60 * warn}px ${C.gold}, 0 24px 50px rgba(0,0,0,0.5)`, direction: 'ltr', fontFamily: AR, color: C.navy, padding: '26px 30px'}}>
            <div style={{fontWeight: 1000, fontSize: 44, lineHeight: 1.15}}>Quantité</div>
            <div style={{fontWeight: 1000, fontSize: 64, lineHeight: 1.2}}>250 g → 200 g</div>
            <div style={{fontWeight: 1000, fontSize: 44, lineHeight: 1.15, marginTop: 18}}>Prix au kg</div>
            <div style={{fontWeight: 1000, fontSize: 72, lineHeight: 1.2, color: C.red}}>+25 %</div>
          </div>
          {/* bell on «تنبه» */}
          <svg width={140} height={140} viewBox="0 0 100 100" style={{position: 'absolute', left: 470, top: 380, rotate: `${Math.sin(f / 2) * 18 * Math.min(1, warn + (f > tWarn ? 0.3 : 0))}deg`, opacity: f > tWarn - 4 ? 1 : 0}}>
            <path d="M 50 10 Q 76 14 78 50 L 84 72 L 16 72 L 22 50 Q 24 14 50 10 Z" fill={C.gold} stroke={C.goldD} strokeWidth={4} /><circle cx={50} cy={82} r={9} fill={C.goldD} />
          </svg>
          <Sami f={f} x={170} y={1000} s={0.36} surprise={warn * 0.6} />
        </div>
      </Cam>
      <Source text="service-public.gouv.fr · Bird & Bird — France, since 1 Jul 2024" f={f} at={tStores} y={1272} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLegal = wf('payoff', 'قانونية');
  const tW = wf('payoff', 'الوزن');
  const tWritten = wf('payoff', 'مكتوبا');
  const tDont = wf('payoff', 'فلا');
  const tAlone = wf('payoff', 'وحده');
  const tCmp = wf('payoff', 'قارن');
  const tUnit = wf('payoff', 'الوحدة');
  const legal = pop(f, tLegal - 3, 10);
  const wg = lerp(f, [tW - 3, tWritten + 4], [0, 1], inOut);
  const ok = pop(f, tWritten - 1, 9);
  const out = lerp(f, [tDont - 10, tDont + 2], [0, 1], inOut);
  const tags = pop(f, tDont - 2, 10);
  const cross = lerp(f, [tAlone - 3, tAlone + 6], [0, 1], inOut);
  const labels = [pop(f, tCmp - 2, 10), pop(f, tCmp + 3, 10)];
  const good = lerp(f, [tUnit - 2, tUnit + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 700]} tint="#24382a" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* part 1: legal as long as the weight is printed */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - out, scale: String(1 - out * 0.08)}}>
          <Badge text="قانونيّة غالباً" s={legal} y={290} size={64} bg={C.green} fg={C.white} rot={-3} />
          <svg width={240} height={200} viewBox="0 0 120 100" style={{position: 'absolute', left: 120, top: 520, scale: String(legal), rotate: `${Math.sin(f / 14) * 5}deg`}}>
            <rect x={57} y={10} width={6} height={80} fill={C.gold} /><rect x={30} y={88} width={60} height={8} rx={3} fill={C.gold} />
            <path d="M 10 24 L 110 24" stroke={C.gold} strokeWidth={5} /><path d="M 10 24 L 0 56 L 20 56 Z M 110 24 L 100 56 L 120 56 Z" fill="none" stroke={C.gold} strokeWidth={4} />
            <path d="M -2 56 Q 10 70 22 56 Z M 98 56 Q 110 70 122 56 Z" fill={C.gold} />
          </svg>
          <ChipBag w={360} fill={0.5} weight="200g" back wGlow={wg} style={{left: 480, top: 440}} />
          <Check x={830} y={880} s={ok} size={110} />
        </div>
        {/* part 2: compare the unit price, not the price */}
        <div style={{position: 'absolute', inset: 0, opacity: out}}>
          <ChipBag w={270} sy={0.86} fill={0.5} weight="200g" style={{left: 650, top: 410 + 378 * 0.14}} />
          <ChipBag w={270} sy={1.12} fill={0.85} weight="300g" style={{left: 160, top: 410 - 378 * 0.12}} />
          <Shelf y={830} />
          <Tag v="10" w={200} rot={-5} style={{left: 690, top: 700, scale: String(tags)}} />
          <Tag v="12" w={200} rot={5} style={{left: 210, top: 700, scale: String(tags)}} />
          {/* red X over "price alone" */}
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: cross * (1 - good * 0.7)}}>
            <path d={`M 200 680 L ${200 + 720 * cross} ${680 + 150 * cross}`} stroke={C.red} strokeWidth={18} strokeLinecap="round" />
          </svg>
          <UnitLabel price="5.00" unit="100g" s={labels[0]} style={{left: 640, top: 960}} />
          <UnitLabel price="4.00" unit="100g" s={labels[1]} good={good} style={{left: 140, top: 960}} />
          <Check x={445} y={1080} s={pop(f, tUnit + 2, 9)} size={100} />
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
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* callback to the hook: now Sami reads the unit label */}
        <ChipBag w={270} sy={0.86} fill={0.5} weight="200g" dim={0.3} style={{left: 660, top: 470 + 378 * 0.14}} />
        <Shelf y={900} />
        <UnitLabel price="5.00" unit="100g" s={1} style={{left: 640, top: 1000}} />
        <UnitLabel price="4.00" unit="100g" s={1} good={1} style={{left: 140, top: 1000}} />
        <Sami f={f} x={300} y={560} s={0.58} arm={0.8} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])}>
          <g transform="translate(60 250) scale(0.42)"><rect x={0} y={0} width={300} height={440} rx={30} fill={C.red} /><rect x={20} y={50} width={260} height={70} rx={14} fill={C.gold} /><rect x={70} y={160} width={160} height={180} rx={20} fill="#3a0f14" stroke={C.white} strokeWidth={6} /><rect x={74} y={200} width={152} height={136} fill={C.gold} /></g>
        </Sami>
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, weight: Weight, reveal: Reveal, math: MathScene, rule: Rule, payoff: Payoff, outro: Outro};

export const Ep09Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['السعر', 'أقل', 'فرغ', 'أسرع', 'مئتي', 'غرام', 'حيلة', 'تصغير', 'للسعر', 'الوزن', 'بأربعة', 'بخمسة', 'بالربع', 'نفسه', 'فرنسا', 'ملزمة', 'بلافتة', 'قانونية', 'مكتوبا', 'وحده', 'الوحدة']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
