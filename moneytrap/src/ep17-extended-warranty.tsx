import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep17_scenes.json';

// الفخ المالي — EP17 «دفعَ ثمنَ سنتين… واشترى سنةً واحدة» (extended warranty overlapping the maker's warranty).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Coin, Label, Chip, Lens) from the pilot/EP16; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep17Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- object family: wallet, chips, banknotes, charger, headphones ---------- */
const roll = (f: number, at: number, a: number, b: number, len = 14) => Math.round(lerp(f, [at, at + len], [a, b], inOut));

/** Red minus chip (LTR digits), e.g. «−40». */
const Chip: React.FC<{x: number; y: number; s: number; v: string; size?: number; rot?: number; o?: number; bg?: string}> = ({x, y, s, v, size = 80, rot = 8, o = 1, bg = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`}}>
    <div style={{fontFamily: AR, fontWeight: 1000, fontSize: size, color: C.white, background: bg, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 34px', lineHeight: 1.25, direction: 'ltr', boxShadow: `0 16px 30px rgba(0,0,0,0.5), 0 0 30px ${bg}88`, whiteSpace: 'nowrap'}}>{v}</div>
  </div>
);

/** Banknote (no currency): green-grey paper with a gold medallion. */
const Bill: React.FC<{x: number; y: number; w?: number; rot?: number; o?: number; s?: number}> = ({x, y, w = 200, rot = 0, o = 1, s = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.25, width: w, height: w * 0.5, rotate: `${rot}deg`, opacity: o, scale: String(s), borderRadius: 10, background: 'linear-gradient(135deg,#5fae7f,#3d8a5d)', border: '4px solid #2c6b47', boxShadow: '0 10px 18px rgba(0,0,0,0.4)'}}>
    <div style={{position: 'absolute', left: w * 0.38, top: w * 0.08, width: w * 0.24, height: w * 0.34, borderRadius: '50%', background: C.gold, opacity: 0.85}} />
    <div style={{position: 'absolute', inset: 8, borderRadius: 6, border: '2px dashed rgba(255,255,255,0.35)'}} />
  </div>
);

/* ---------- EP17 objects: washing machine, shields, year strips, POS terminal, wrench ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);

/** 2.5D front-loading washing machine. x,y = bottom-centre. spin drives the drum. */
const Washer: React.FC<{x: number; y: number; s?: number; f: number; spin?: number; glow?: number; glowColor?: string; o?: number; rot?: number}> = ({x, y, s = 1, f, spin = 1, glow = 0, glowColor = C.gold, o = 1, rot = 0}) => {
  const w = 300, h = 360, d = 46;
  const a = f * 9 * spin;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transformOrigin: '50% 100%', rotate: `${rot}deg`,
      filter: glow > 0.02 ? `drop-shadow(0 0 ${40 * glow}px ${glowColor})` : 'drop-shadow(0 26px 24px rgba(0,0,0,0.55))'}}>
      <svg width={w + d} height={h + d} viewBox={`0 ${-d} ${w + d} ${h + d}`} style={{position: 'absolute', left: 0, top: -d, overflow: 'visible'}}>
        <polygon points={`0,0 ${d},${-d} ${w + d},${-d} ${w},0`} fill="#ffffff" />
        <polygon points={`${w},0 ${w + d},${-d} ${w + d},${h - d} ${w},${h}`} fill="#aeb8c2" />
        <rect x={0} y={0} width={w} height={h} rx={14} fill="#e9eef2" stroke="#9aa6b2" strokeWidth={4} />
        <rect x={0} y={0} width={w} height={64} rx={14} fill="#d3dbe2" />
        <rect x={22} y={18} width={92} height={28} rx={6} fill={C.navy} />
        <rect x={30} y={25} width={40} height={14} rx={3} fill="#7dffa8" opacity={0.8 + 0.2 * Math.sin(f / 4)} />
        <circle cx={w - 50} cy={32} r={17} fill="#b8c2cc" stroke="#7b8794" strokeWidth={4} />
        <line x1={w - 50} y1={32} x2={w - 50 + 12 * Math.cos(a / 40)} y2={32 + 12 * Math.sin(a / 40)} stroke={C.navy} strokeWidth={4} />
        <circle cx={w / 2} cy={210} r={112} fill="#9aa6b2" />
        <circle cx={w / 2} cy={210} r={96} fill="#1d3a55" stroke="#cfd6dd" strokeWidth={10} />
        <g transform={`rotate(${a} ${w / 2} 210)`}>
          <path d={`M ${w / 2 - 70} 210 Q ${w / 2} 150 ${w / 2 + 70} 210`} stroke="#8fd3ff" strokeWidth={9} fill="none" opacity={0.75} />
          <path d={`M ${w / 2 - 50} 236 Q ${w / 2} 276 ${w / 2 + 56} 228`} stroke="#5fb6e8" strokeWidth={7} fill="none" opacity={0.6} />
          <circle cx={w / 2 + 40} cy={180} r={12} fill={C.red} opacity={0.8} />
          <circle cx={w / 2 - 34} cy={246} r={10} fill={C.gold} opacity={0.8} />
        </g>
        <ellipse cx={w / 2 - 34} cy={172} rx={34} ry={18} fill="#fff" opacity={0.22} transform={`rotate(-30 ${w / 2 - 34} 172)`} />
      </svg>
    </div>
  );
};

/** Shield badge. kind 'maker' = steel blue with a check; 'plan' = gold with a plus. Label below (Arabic, no digits). */
const Shield: React.FC<{x: number; y: number; size?: number; s?: number; kind?: 'maker' | 'plan'; label?: string; o?: number; glow?: number; glowColor?: string; rot?: number; labelSize?: number}> = ({x, y, size = 200, s = 1, kind = 'maker', label, o = 1, glow = 0, glowColor, rot = 0, labelSize}) => {
  const fill = kind === 'maker' ? '#7fa6c9' : C.gold;
  const edge = kind === 'maker' ? '#3d6283' : C.goldD;
  const gc = glowColor ?? fill;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`, filter: glow > 0.02 ? `drop-shadow(0 0 ${30 * glow}px ${gc})` : 'drop-shadow(0 14px 18px rgba(0,0,0,0.5))'}}>
      <svg width={size} height={size} viewBox="-60 -66 120 132" style={{overflow: 'visible'}}>
        <path d="M 4 -58 L 56 -40 L 56 4 Q 56 44 4 64 Z" fill={edge} transform="translate(5 4)" />
        <path d="M 0 -60 L 52 -42 L 52 2 Q 52 42 0 62 Q -52 42 -52 2 L -52 -42 Z" fill={fill} stroke={C.white} strokeWidth={5} />
        <path d="M 0 -60 L 0 62 Q -52 42 -52 2 L -52 -42 Z" fill="#ffffff" opacity={0.14} />
        {kind === 'maker'
          ? <path d="M -22 2 L -6 18 L 24 -16" stroke={C.white} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M 0 -22 L 0 26 M -24 2 L 24 2" stroke={C.navy} strokeWidth={13} strokeLinecap="round" />}
      </svg>
      {label && <div style={{position: 'absolute', left: -160, right: -160, top: size * 0.98, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: labelSize ?? size * 0.2, color: kind === 'maker' ? '#cfe3f5' : C.gold, textShadow: '0 4px 14px rgba(0,0,0,0.8)', whiteSpace: 'nowrap'}}>{label}</div>}
    </div>
  );
};

/** Year strip: n month cells laid out RIGHT→LEFT from `right` (purchase day on the right). color(i) picks each cell. */
const CELL = 36;
const Strip: React.FC<{right?: number; y: number; n: number; fill?: number; color: (i: number) => string; glow?: (i: number) => number; o?: number; h?: number; drop?: number}> = ({right = 980, y, n, fill = 1, color, glow, o = 1, h = 70, drop = 0}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    {Array.from({length: n}).map((_, i) => {
      const vis = interpolate(fill * n - i, [0, 1], [0, 1], clamp);
      const g = glow ? glow(i) : 0;
      return <div key={i} style={{position: 'absolute', left: right - (i + 1) * CELL + 2, top: y + drop - (1 - vis) * 30, width: CELL - 4, height: h, borderRadius: 7, background: color(i), opacity: vis,
        boxShadow: g > 0.02 ? `0 0 ${24 * g}px ${color(i)}` : '0 6px 10px rgba(0,0,0,0.35)', borderTop: '5px solid rgba(255,255,255,0.35)'}} />;
    })}
  </div>
);

/** Bracket with an Arabic caption centred over a span [x0,x1] (x1 > x0). */
const Span: React.FC<{x0: number; x1: number; y: number; text: string; color: string; s: number; size?: number; below?: boolean}> = ({x0, x1, y, text, color, s, size = 44, below}) => (
  <div style={{position: 'absolute', left: x0, width: x1 - x0, top: y, opacity: Math.min(1, s * 1.6), scale: String(0.85 + 0.15 * Math.min(1, s))}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: below ? 0 : 56, height: 16, borderLeft: `5px solid ${color}`, borderRight: `5px solid ${color}`, [below ? 'borderBottom' : 'borderTop']: `5px solid ${color}`, borderRadius: 6} as React.CSSProperties} />
    <div style={{position: 'absolute', left: -60, right: -60, top: below ? 22 : 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1.2, textShadow: '0 4px 14px rgba(0,0,0,0.8)', whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);

/** Card-payment terminal; screen shows an LTR amount and a check when `ok`. */
const Terminal: React.FC<{x: number; y: number; s?: number; amount: string; ok?: number; rot?: number}> = ({x, y, s = 1, amount, ok = 0, rot = 0}) => (
  <div style={{position: 'absolute', left: x - 130, top: y - 200, width: 260, height: 400, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
    <div style={{position: 'absolute', left: 10, top: 12, width: 260, height: 400, borderRadius: 34, background: '#0a0f15'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: 'linear-gradient(#3a4d61,#26384a)', border: `4px solid ${C.navy}`}} />
    <div style={{position: 'absolute', left: 24, right: 24, top: 24, height: 150, borderRadius: 14, background: ok > 0.5 ? '#123d27' : '#0c1a12', border: `4px solid ${ok > 0.5 ? C.green : '#55606b'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 70, color: ok > 0.5 ? '#7dffa8' : C.white, direction: 'ltr'}}>
      <Ltr>{ok > 0.5 ? '✓' : amount}</Ltr>
    </div>
    {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 40 + (i % 3) * 66, top: 200 + Math.floor(i / 3) * 56, width: 48, height: 40, borderRadius: 10, background: i === 8 ? C.green : '#5a6d80'}} />)}
  </div>
);

/** Wrench glyph (repair). */
const Wrench: React.FC<{x: number; y: number; size?: number; s?: number; rot?: number; color?: string}> = ({x, y, size = 120, s = 1, rot = -40, color = '#cfd6dd'}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, overflow: 'visible', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.5))'}}>
    <rect x={-9} y={-20} width={18} height={76} rx={9} fill={color} />
    <path d="M -30 -40 A 30 30 0 1 0 30 -40 L 14 -40 L 14 -18 L -14 -18 L -14 -40 Z" fill={color} />
  </svg>
);

/** Inflating balloon holding a glyph: the "overestimate" visual (no numbers). */
const Balloon: React.FC<{x: number; y: number; r: number; s: number; color: string; children?: React.ReactNode; f: number}> = ({x, y, r, s, color, children, f}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r + Math.sin(f / 12) * 8, width: r * 2, height: r * 2.4, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: r - 2, top: r * 2, width: 4, height: r * 0.5, background: C.white, opacity: 0.6}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ffffffaa, ${color} 45%, ${color})`, boxShadow: `0 20px 40px rgba(0,0,0,0.45), 0 0 40px ${color}66`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
  </div>
);

/** Appliance-store background: shelves of small appliance silhouettes over the store floor. */
const StoreBg: React.FC<{f: number; o?: number}> = ({f, o = 1}) => (
  <AbsoluteFill>
    <Bg f={f} floor={1240} spot={[540, 620]} tint="#22324a" />
    <AbsoluteFill style={{opacity: 0.5 * o}}>
      {Array.from({length: 6}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: 20 + i * 180, top: 560, width: 150, height: 180, borderRadius: 12, background: i % 2 ? '#2d4258' : '#3a4d61', border: `3px solid ${C.navy}`}}>
          <div style={{position: 'absolute', left: 35, top: 55, width: 80, height: 80, borderRadius: 40, border: '8px solid #55606b'}} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 740, height: 20, background: '#2b3846', borderBottom: `4px solid ${C.goldD}`}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(16,24,32,0.6), rgba(16,24,32,0.15) 40%, rgba(16,24,32,0.65))'}} />
  </AbsoluteFill>
);

const Y1 = '#7fa6c9';             // maker's warranty year (steel blue)
const OVER = C.red;               // overlap
const NEW = C.gold;               // genuinely new coverage
const R = 980, MID = R - 12 * CELL, L = R - 24 * CELL; // strip x-coords (RTL: purchase day at R)

/* ---------------- scenes ---------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPaid = wf('hook', 'دفع');
  const tTwo = wf('hook', 'سنتين');
  const tBought = wf('hook', 'واشترى');
  const tOne = wf('hook', 'سنة');
  const tOnly = wf('hook', 'واحدة');
  const tag = pop(f, -8, 9);
  const coins = (i: number) => lerp(f, [Math.max(0, tPaid) + i * 4, tPaid + 16 + i * 4], [0, 1], inOut);
  const two = lerp(f, [-4, tTwo + 4], [0.35, 1], inOut);
  const cover = lerp(f, [tBought - 2, tOne], [0, 1], inOut);
  const only = pop(f, tOnly - 3, 8);
  const shake = bump(f, tOne, 5) * Math.sin(f * 2.6) * 7;
  return (
    <AbsoluteFill>
      <StoreBg f={f} />
      <Cam d={d} from={1.08} to={1.0} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Washer x={540} y={1270} s={pop(f, -10, 10) * 1.0} f={f} glow={0.3 + 0.2 * Math.sin(f / 5)} />
          {/* two years of "protection" sold together */}
          <Strip y={620} h={100} n={24} fill={two} color={(i) => (i < 12 ? (cover > 0.5 ? OVER : NEW) : NEW)} glow={(i) => (i >= 12 ? 0.5 + 0.5 * only : 0.3 * (1 - cover))} />
          <Span x0={L} x1={R} y={540} text="حماية لسنتين" color={C.gold} s={pop(f, -6, 10) * (1 - cover)} size={50} />
          {/* the maker's shield slides over year one */}
          <Shield x={lerp(cover, [0, 1], [1200, (R + MID) / 2])} y={670} size={170} kind="maker" s={cover > 0.01 ? 1 : 0} glow={cover} />
          <Span x0={MID} x1={R} y={740} text="مغطّاة أصلًا" color={OVER} s={only} size={48} below />
          <Span x0={L} x1={MID} y={540} text="الجديد فعلًا" color={C.gold} s={only} size={50} />
          <Tag v="150" w={250} rot={lerp(f, [0, 18], [-14, -4], ease) + Math.sin(f / 9) * 2} style={{left: 90, top: 300, scale: String(tag)}} />
          {[0, 1, 2].map((i) => {
            const p = coins(i);
            return <Coin key={i} x={lerp(p, [0, 1], [240, 420 + i * 160])} y={lerp(p, [0, 1], [430, 680]) - Math.sin(p * Math.PI) * 120} r={28} o={p > 0.02 && p < 0.97 ? 1 : 0} />;
          })}
        </div>
      </Cam>
      <AbsoluteFill style={{background: C.red, opacity: bump(f, tOne, 6) * 0.12}} />
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSami = wf('situation', 'سامي');
  const tWasher = wf('situation', 'غسالة');
  const tWith = wf('situation', 'ومعها');
  const tYear = wf('situation', 'لسنة');
  const tFull = wf('situation', 'كاملة');
  const tPay = wf('situation', 'الدفع');
  const tOffer = wf('situation', 'عرض');
  const tProt = wf('situation', 'حماية');
  const tTwo = wf('situation', 'لسنتين');
  const t100 = wf('situation', 'بمئة');
  const tAgree = wf('situation', 'فوافق');
  const tNow = wf('situation', 'فورا');
  const walk = lerp(f, [0, tWasher], [0, 1], inOut);
  const washer = pop(f, tWasher - 4, 10);
  const shield = pop(f, tWith, 9);
  const year = lerp(f, [tYear - 4, tFull + 6], [0, 1], inOut);
  const pay = lerp(f, [tPay - 8, tPay + 6], [0, 1], inOut);   // camera slides to the till
  const offer = pop(f, tOffer - 2, 10);
  const plan = pop(f, tProt - 2, 9);
  const two = lerp(f, [tTwo - 2, tTwo + 14], [0, 1], inOut);
  const tag = pop(f, t100 - 3, 9);
  const ok = pop(f, tNow - 2, 8);
  const coins = (i: number) => lerp(f, [tAgree + i * 3, tAgree + 14 + i * 3], [0, 1], inOut);
  const panX = lerp(pay, [0, 1], [0, -40]);
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.85} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${panX}px 0px`}}>
          {/* part 1: buying the washer with its maker's warranty */}
          <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.55 * pay, scale: String(1 - 0.18 * pay), transformOrigin: '75% 60%'}}>
            <Washer x={720} y={1150} s={washer} f={f} spin={0.6} />
            <Shield x={720} y={lerp(shield, [0, 1], [440, 560])} size={160} kind="maker" s={shield} glow={bump(f, tWith + 6, 12)} label="ضمان المصنع" labelSize={40} />
            <Strip right={720 + 6 * CELL} y={420} n={12} fill={year} color={() => Y1} glow={() => bump(f, tFull + 4, 12)} o={1 - pay} />
            <Span x0={720 - 6 * CELL} x1={720 + 6 * CELL} y={320} text="سنة كاملة" color="#cfe3f5" s={pop(f, tYear, 10) * (1 - pay)} size={46} />
          </div>
          <Sami f={f} x={lerp(walk, [0, 1], [1180, 330])} y={780} s={0.62} walk={walk < 0.98} flip={walk < 0.98} arm={0.2 + 0.4 * ok} nod={ok * 0.4} surprise={offer * 0.2} />
          {/* part 2: at the till, the extra plan is offered */}
          <div style={{position: 'absolute', inset: 0, opacity: pay}}>
            <div style={{position: 'absolute', left: 520, top: 1080, width: 600, height: 200, borderRadius: 20, background: 'linear-gradient(#3a4d61,#1b2836)', border: `4px solid ${C.navy}`, boxShadow: '0 -10px 40px rgba(0,0,0,0.5)'}} />
            <Terminal x={880} y={960} s={pop(f, tPay - 2, 10) * 0.8} amount="150" ok={ok} rot={-4} />
            <div style={{position: 'absolute', left: 420, top: 300, width: 620, height: 420, borderRadius: 34, background: '#f3efe6', scale: String(offer), opacity: Math.min(1, offer * 1.6), boxShadow: '0 24px 50px rgba(0,0,0,0.5)', transformOrigin: '80% 100%'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.navy}}>حماية إضافية؟</div>
              <Shield x={310} y={190} size={130} kind="plan" s={plan} glow={0.4} />
              <Label text="لسنتين" y={290} size={72} color={C.goldD} s={pop(f, tTwo - 2, 9) * (1 + 0.06 * two * bump(f, tTwo + 8, 8))} />
            </div>
            <Tag v="150" w={230} rot={-8} style={{left: 500, top: 760, scale: String(tag * (1 + 0.08 * bump(f, t100 + 10, 8)))}} />
            <Check x={940} y={560} s={ok} size={110} />
          </div>
          {[0, 1, 2].map((i) => {
            const p = coins(i);
            return <Coin key={i} x={lerp(p, [0, 1], [380, 860])} y={lerp(p, [0, 1], [900, 840]) - Math.sin(p * Math.PI) * 160} r={26} o={p > 0.02 && p < 0.97 ? 1 : 0} />;
          })}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBut = wf('reveal', 'لكن');
  const tGame = wf('reveal', 'اللعبة');
  const tPlan = wf('reveal', 'الخطة');
  const tDay = wf('reveal', 'يوم');
  const tFirst = wf('reveal', 'الأولى');
  const tCovers = wf('reveal', 'يغطيها');
  const tMaker = wf('reveal', 'المصنع');
  const tAlready = wf('reveal', 'أصلا');
  const tNew = wf('reveal', 'والجديد');
  const tOne = wf('reveal', 'سنة');
  const flash = bump(f, tBut, 7);
  const pin = pop(f, tDay - 4, 9);
  const grow = lerp(f, [tPlan, tDay + 14], [0, 1], inOut);
  const first = lerp(f, [tFirst - 4, tFirst + 6], [0, 1]);
  const makerIn = pop(f, tCovers - 4, 10);
  const drop = lerp(f, [tMaker - 4, tMaker + 10], [0, 1], inOut);    // maker strip lands exactly on year one
  const over = lerp(f, [tMaker + 6, tAlready], [0, 1]);
  const already = pop(f, tAlready - 2, 9);
  const neu = pop(f, tNew - 2, 9);
  const one = pop(f, tOne - 3, 8);
  const shake = bump(f, tMaker + 10, 5) * Math.sin(f * 2.6) * 7;
  const PY = 860, MY0 = 560;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 700]} tint="#2b2a1a" />
      <AbsoluteFill style={{background: C.red, opacity: flash * 0.2}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Head text="هذه هي اللعبة" f={f} at={Math.max(1, tGame - 6)} y={252} size={76} color={C.gold} />
          {/* purchase-day pin on the right */}
          <div style={{position: 'absolute', left: R - 6, top: 690, width: 10, height: 300, borderRadius: 5, background: C.white, scale: `1 ${pin}`, transformOrigin: '50% 100%', boxShadow: `0 0 20px ${C.white}`}} />
          <Label text="يوم الشراء" x={R - 300} w={320} y={622} size={42} color={C.white} s={pin} />
          {/* the plan: 24 months from purchase day */}
          <Strip y={PY} n={24} fill={grow} color={(i) => (i < 12 ? (over > 0.5 ? OVER : NEW) : NEW)} glow={(i) => (i < 12 ? first * (1 - over) + over : neu)} />
          <Shield x={L - 2} y={PY + 35} size={96} kind="plan" s={pop(f, tPlan, 10)} />
          {/* the maker's warranty: 12 months from the same day, dropping onto year one */}
          <Strip y={MY0} n={12} fill={makerIn} color={() => Y1} drop={drop * (PY - MY0)} o={1 - 0.65 * over} />
          <Shield x={lerp(drop, [0, 1], [MID - 70, (R + MID) / 2])} y={lerp(drop, [0, 1], [MY0 + 35, PY - 80])} size={100} kind="maker" s={makerIn} o={1 - 0.3 * over} />
          <Span x0={MID} x1={R} y={PY + 90} text="مغطّاة أصلًا" color={OVER} s={already} size={46} below />
          <Span x0={L} x1={MID} y={PY - 96} text="الجديد فعلًا" color={C.gold} s={neu} size={46} />
          <Badge text="سنةٌ واحدة" s={one} x={L - 20} y={PY + 120} size={56} rot={-3} />
          <Tag v="150" w={200} rot={-6} style={{left: 90, top: 400, scale: String(pop(f, 4, 10)), opacity: 0.9}} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAgency = wf('evidence', 'هيئة');
  const tMay = wf('evidence', 'قد');
  const tYours = wf('evidence', 'ضمانك');
  const tRepairs = wf('evidence', 'الإصلاحات');
  const tSame1 = wf('evidence', 'نفسها');
  const tPeriod = wf('evidence', 'المدة');
  const tSame2 = wf('evidence', 'نفسها', 1);
  const tStudy = wf('evidence', 'دراسة');
  const tOver = wf('evidence', 'بالغ');
  const tEst = wf('evidence', 'تقدير');
  const tProb = wf('evidence', 'العطل');
  const tCost = wf('evidence', 'وكلفته');
  const doc = pop(f, -4, 10);
  const study = lerp(f, [tStudy - 6, tStudy + 6], [0, 1], inOut);
  const sh = [pop(f, tAgency + 4, 9), pop(f, tAgency + 10, 9)];
  const wr = pop(f, tRepairs - 2, 9);
  const eq1 = pop(f, tSame1 - 2, 9);
  const st = lerp(f, [tPeriod - 4, tPeriod + 8], [0, 1], inOut);
  const eq2 = pop(f, tSame2 - 2, 9);
  const b1 = lerp(f, [tProb - 10, tProb + 8], [0.75, 1.15], inOut) * pop(f, tOver - 4, 9);
  const b2 = lerp(f, [tCost - 8, tCost + 10], [0.75, 1.1], inOut) * pop(f, tStudy + 10, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint="#1f2c22" />
      <Cam d={d} from={1.02} to={1.05}>
        {/* part 1: FTC guidance — same repairs, same period */}
        <div style={{position: 'absolute', inset: 0, opacity: lerp(study, [0, 0.5], [1, 0]), translate: `${-300 * study}px 0px`}}>
          <div style={{position: 'absolute', left: 90, top: 262, width: 900, scale: String(doc), opacity: Math.min(1, doc * 1.6)}}>
            <div style={{background: '#f3efe6', borderRadius: 16, padding: '14px 24px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', direction: 'rtl', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy, whiteSpace: 'nowrap'}}>هيئة التجارة الفيدرالية الأمريكية</div>
          </div>
          <Shield x={760} y={560} size={170} kind="maker" s={sh[0]} label="ضمانك" labelSize={42} glow={bump(f, tYours + 4, 10)} />
          <Shield x={320} y={560} size={170} kind="plan" s={sh[1]} label="الخطة الإضافية" labelSize={42} />
          <Wrench x={760} y={830} s={wr} rot={-40 + 10 * Math.sin(f / 6)} />
          <Wrench x={320} y={830} s={wr} rot={-40 + 10 * Math.sin(f / 6 + 1)} />
          <div style={{position: 'absolute', left: 500, top: 760, width: 80, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 120, lineHeight: 1, color: C.white, scale: String(eq1), opacity: Math.min(1, eq1 * 1.6), textShadow: `0 0 30px ${C.gold}`, direction: 'ltr'}}>=</div>
          <Strip right={760 + 6 * 24} y={980} n={8} fill={st} color={() => Y1} h={56} />
          <Strip right={320 + 6 * 24} y={980} n={8} fill={st} color={() => C.gold} h={56} />
          <div style={{position: 'absolute', left: 500, top: 960, width: 80, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 120, lineHeight: 1, color: C.white, scale: String(eq2), opacity: Math.min(1, eq2 * 1.6), textShadow: `0 0 30px ${C.gold}`, direction: 'ltr'}}>=</div>
          <Label text="الإصلاحات نفسها" x={0} w={1080} y={1090} size={46} color={C.gold} s={eq1 * (1 - eq2)} />
          <Label text="في المدة نفسها" x={0} w={1080} y={1090} size={46} color={C.gold} s={eq2} />
          <Source text="FTC · consumer.ftc.gov/articles/warranties" f={f} at={4} y={1200} />
        </div>
        {/* part 2: field study — buyers overestimate breakdown odds and cost */}
        <div style={{position: 'absolute', inset: 0, opacity: lerp(study, [0.5, 1], [0, 1]), translate: `${300 * (1 - study)}px 0px`}}>
          <div style={{position: 'absolute', left: 190, top: 262, width: 700}}>
            <div style={{background: '#f3efe6', borderRadius: 16, padding: '14px 24px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', direction: 'rtl', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.navy}}>دراسة ميدانية</div>
          </div>
          <Label text="ما يتوقّعه المشترون" y={392} size={46} color={C.white} s={pop(f, tOver - 2, 10)} />
          <Balloon x={760} y={800} r={150} s={b1} color={C.red} f={f}>
            <svg width={170} height={170} viewBox="-60 -60 120 120"><path d="M 10 -50 L -20 6 L 4 6 L -12 52 L 30 -10 L 6 -10 L 22 -50 Z" fill={C.gold} stroke={C.navy} strokeWidth={5} /></svg>
          </Balloon>
          <Label text="احتمال العطل" x={560} w={400} y={1150} size={44} color={C.red} s={pop(f, tProb - 8, 10)} />
          <Balloon x={320} y={800} r={140} s={b2} color="#c0392b" f={f + 20}>
            <div style={{position: 'relative', width: 200, height: 120}}><Bill x={100} y={60} w={180} rot={-10} /><Bill x={110} y={40} w={180} rot={6} /></div>
          </Balloon>
          <Label text="كلفة الإصلاح" x={120} w={400} y={1150} size={44} color={C.red} s={pop(f, tCost - 6, 10)} />
          <Label text="أكبر من الواقع" y={470} size={56} color={C.gold} s={pop(f, tEst, 10)} />
          <Source text="Huysentruyt & Read · J. Risk & Uncertainty · 2010" f={f} at={tStudy} y={1230} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Fair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tProt = wf('fair', 'والحماية');
  const tWorth = wf('fair', 'تستحق');
  const tIf = wf('fair', 'إن');
  const tAdds = wf('fair', 'أضافت');
  const tOwn = wf('fair', 'تملكه');
  const sh = pop(f, -4, 10);
  const worth = pop(f, tWorth - 2, 9);
  const cond = pop(f, tIf - 2, 9);
  const piece = lerp(f, [tAdds - 4, tOwn + 2], [0, 1], inOut);
  const click = bump(f, tOwn + 4, 10);
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.6} />
      <Cam d={d} from={1.0} to={1.05}>
        <Label text="قد تستحق ثمنها" y={262} size={70} color={C.green} s={worth} />
        <Label text="إن أضافت ما لا تملكه" y={360} size={54} color={C.gold} s={cond} />
        {/* what he already has (year one, blue) and the gap the plan could fill (year two) */}
        <Strip right={R} y={700} n={12} color={() => Y1} />
        <div style={{position: 'absolute', left: L + 2, top: 700, width: 12 * CELL - 4, height: 70, borderRadius: 8, border: `5px dashed ${C.gold}`, opacity: 0.8 * (1 - piece)}} />
        <Strip right={MID} y={lerp(piece, [0, 1], [420, 700])} n={12} color={() => NEW} glow={() => 0.4 + click} o={piece > 0.01 ? 1 : 0} />
        <Shield x={(R + MID) / 2} y={580} size={110} kind="maker" s={sh} />
        <Shield x={(L + MID) / 2} y={lerp(piece, [0, 1], [300, 580])} size={110} kind="plan" s={piece > 0.01 ? 1 : 0} glow={click} glowColor={C.green} />
        <Check x={(L + MID) / 2 - 55} y={830} s={pop(f, tOwn + 2, 8)} size={110} />
        <Sami f={f} x={540} y={940} s={0.45} nod={worth * 0.3} arm={0.3 * cond} surprise={bump(f, tProt, 10) * 0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAsk = wf('payoff', 'فاسأل');
  const tWhen = wf('payoff', 'متى');
  const tStart = wf('payoff', 'تبدأ');
  const tWhat = wf('payoff', 'وماذا');
  const tAdd = wf('payoff', 'تضيف');
  const tAfter = wf('payoff', 'بعد');
  const tMaker = wf('payoff', 'المصنع');
  const card = pop(f, -4, 10);
  const q1 = pop(f, tWhen - 3, 9);
  const q2 = pop(f, tWhat - 3, 9);
  const pinX = lerp(f, [tWhen - 2, tStart + 8], [L, R], inOut);
  const after = lerp(f, [tAfter - 4, tMaker + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.55} />
      <Cam d={d} from={1.0} to={1.04}>
        <Head text="قبل أن تدفع" f={f} at={Math.max(1, tAsk - 4)} y={262} size={72} color={C.gold} />
        <div style={{position: 'absolute', left: 80, top: 390, width: 920, height: 300, borderRadius: 26, background: '#f3efe6', scale: String(card), opacity: Math.min(1, card * 1.6), boxShadow: '0 24px 50px rgba(0,0,0,0.5)'}}>
          <Label text="متى تبدأ الحماية؟" x={120} w={760} y={40} size={60} color={C.navy} s={q1} />
          <Label text="وماذا تضيف بعد ضمان المصنع؟" x={120} w={760} y={166} size={46} color={C.navy} s={q2} />
          <Check x={30} y={40} s={q1} size={74} color={C.gold} mark="١" />
          <Check x={30} y={160} s={q2} size={74} color={C.gold} mark="٢" />
        </div>
        {/* timeline: purchase-day pin travels to the start; then the part after the maker's year lights up */}
        <Strip right={R} y={880} n={24} color={(i) => (i < 12 ? (after > 0.5 ? '#3a4d61' : Y1) : NEW)} glow={(i) => (i >= 12 ? after : 0)} />
        <div style={{position: 'absolute', left: pinX - 5, top: 800, width: 10, height: 190, borderRadius: 5, background: C.white, opacity: Math.min(1, q1 * 1.6), boxShadow: `0 0 20px ${C.white}`}} />
        <Shield x={(R + MID) / 2} y={1060} size={90} kind="maker" s={card} o={1 - 0.5 * after} />
        <Span x0={L} x1={MID} y={980} text="الإضافة الحقيقية" color={C.gold} s={pop(f, tAdd, 10) * after} size={44} below />
        <Sami f={f} x={170} y={1000} s={0.32} arm={0.4} nod={q2 * 0.3} />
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
      <StoreBg f={f} o={0.7} />
      <Cam d={d} from={1.06} to={1.0}>
        <Washer x={720} y={1180} s={pop(f, 2, 10) * 0.8} f={f} spin={0.5} />
        <Strip right={R} y={620} n={24} fill={lerp(f, [0, 18], [0, 1], inOut)} color={(i) => (i < 12 ? OVER : NEW)} glow={(i) => (i >= 12 ? 0.6 : 0)} />
        <Shield x={(R + MID) / 2} y={800} size={110} kind="maker" s={pop(f, 8, 10)} />
        <Shield x={(L + MID) / 2} y={800} size={110} kind="plan" s={pop(f, 10, 10)} glow={0.5} />
        <Sami f={f} x={270} y={900} s={0.4} arm={0.4} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, reveal: Reveal, evidence: Evidence, fair: Fair, payoff: Payoff, outro: Outro};

export const Ep17Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['سنتين', 'واحدة', 'المصنع', 'بمئة', 'وخمسين', 'فورا', 'اللعبة', 'الشراء', 'أصلا', 'نفسها', 'بالغ', 'تملكه', 'متى', 'بعد']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
