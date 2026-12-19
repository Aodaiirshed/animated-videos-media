import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep20_scenes.json';

// الفخ المالي — EP20 «الغرفةُ بمئة… فلماذا نقصَ رصيدُ سامي مئةً وخمسين؟» (hotel incidental hold / pre-authorisation).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Check, Coin, Label, Chip, Bill) from the pilot/EP19; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep20Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- EP20 objects: balance app rows, keycard, desk, bell, glass hold-box, lock, hourglass, cloche, calendar, door, debit card, clock ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const WINE = '#6b2a4a';
const AMBER = '#e89a2c';
const PAPER = '#f3efe6';

/** Padlock icon. open 0..1 lifts the shackle. */
const Lock: React.FC<{x: number; y: number; size?: number; open?: number; color?: string; s?: number}> = ({x, y, size = 80, open = 0, color = C.gold, s = 1}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{position: 'absolute', left: x - size / 2, top: y - size * 0.6, overflow: 'visible', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <g transform={`translate(${open * 22} ${-open * 22}) rotate(${open * 25} 78 50)`}>
      <path d="M 24 54 L 24 34 Q 24 6 50 6 Q 76 6 76 34 L 76 54" stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" />
    </g>
    <rect x={8} y={50} width={84} height={66} rx={14} fill={color} />
    <circle cx={50} cy={78} r={9} fill={C.navy} /><rect x={46} y={80} width={8} height={20} rx={3} fill={C.navy} />
  </svg>
);

/** Hourglass icon (pending). */
const Hourglass: React.FC<{x: number; y: number; size?: number; a?: number; color?: string}> = ({x, y, size = 70, a = 0, color = AMBER}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 100 130" style={{position: 'absolute', left: x - size / 2, top: y - size * 0.65, overflow: 'visible', rotate: `${a}deg`}}>
    <rect x={10} y={0} width={80} height={12} rx={6} fill={color} /><rect x={10} y={118} width={80} height={12} rx={6} fill={color} />
    <path d="M 20 12 L 80 12 Q 80 50 52 65 Q 80 80 80 118 L 20 118 Q 20 80 48 65 Q 20 50 20 12 Z" fill="none" stroke={color} strokeWidth={8} />
    <path d="M 30 22 L 70 22 Q 66 46 50 58 Q 34 46 30 22 Z" fill={color} opacity={0.8} />
    <path d="M 32 112 Q 50 90 68 112 Z" fill={color} opacity={0.8} />
  </svg>
);

/** Bed icon (the room). */
const Bed: React.FC<{x: number; y: number; size?: number; color?: string}> = ({x, y, size = 90, color = C.white}) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 120 84" style={{position: 'absolute', left: x - size / 2, top: y - size * 0.35, overflow: 'visible'}}>
    <rect x={4} y={8} width={12} height={72} rx={5} fill={color} /><rect x={104} y={40} width={12} height={40} rx={5} fill={color} />
    <rect x={10} y={46} width={104} height={20} rx={6} fill={color} />
    <rect x={20} y={30} width={30} height={18} rx={8} fill={color} /><rect x={50} y={34} width={60} height={14} rx={6} fill={color} opacity={0.75} />
  </svg>
);

/** One row of the balance app: Arabic label + icon on the right, LTR amount on the left (never mixed). */
const Row: React.FC<{y: number; w: number; label: string; amt: string; s: number; icon: 'bed' | 'hour' | 'lock'; pending?: number; ink?: string; glow?: number; hourA?: number; o?: number; amtS?: number}> = ({y, w, label, amt, s, icon, pending = 0, ink = C.navy, glow = 0, hourA = 0, o = 1, amtS = 1}) => (
  <div style={{position: 'absolute', left: 24, width: w - 48, top: y, height: 150, scale: String(0.6 + 0.4 * Math.min(1, s)), opacity: Math.min(1, s * 1.6) * o, transformOrigin: '50% 50%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: pending > 0.5 ? '#fff4df' : '#ffffff', border: pending > 0.5 ? `6px dashed ${AMBER}` : '6px solid #e2e6ea', boxShadow: `0 12px 26px rgba(0,0,0,0.25)${glow > 0.02 ? `, 0 0 ${60 * glow}px ${pending > 0.5 ? AMBER : C.gold}` : ''}`}} />
    <div style={{position: 'absolute', right: 30, top: 0, height: 150, display: 'flex', alignItems: 'center', gap: 18, direction: 'rtl'}}>
      <div style={{position: 'relative', width: 84, height: 84, borderRadius: 42, background: pending > 0.5 ? AMBER : WINE}}>
        {icon === 'bed' && <Bed x={42} y={44} size={62} />}
        {icon === 'hour' && <Hourglass x={42} y={42} size={42} a={hourA} color={C.white} />}
        {icon === 'lock' && <Lock x={42} y={46} size={44} color={C.white} />}
      </div>
      <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.navy, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
    <div style={{position: 'absolute', left: 30, top: 0, height: 150, display: 'flex', alignItems: 'center', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 86, color: ink, opacity: Math.min(1, amtS * 1.6), scale: String(0.5 + 0.5 * Math.min(1.2, amtS))}}>{amt}</div>
  </div>
);

/** The balance app panel (white card, wine header). x,y = top-left. */
const App: React.FC<{x: number; y: number; w?: number; h?: number; s?: number; rot?: number; title?: string; children?: React.ReactNode; glow?: number}> = ({x, y, w = 820, h = 560, s = 1, rot = 0, title = 'رصيدك', children, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
    <div style={{position: 'absolute', left: 14, top: 18, width: w, height: h, borderRadius: 44, background: '#05080c', opacity: 0.5}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: '#eef1f4', overflow: 'hidden', boxShadow: glow > 0.02 ? `0 0 ${80 * glow}px ${C.gold}` : '0 40px 80px rgba(0,0,0,0.55)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: `linear-gradient(90deg, ${WINE}, #4a1d34)`}}>
        <div style={{position: 'absolute', right: 40, top: 16, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.white}}>{title}</div>
        <div style={{position: 'absolute', left: 40, top: 22, direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.gold}}>€</div>
      </div>
      {children}
    </div>
  </div>
);

/** Hotel keycard with the room price. */
const KeyCard: React.FC<{x: number; y: number; w?: number; s?: number; rot?: number; amt?: string; pulse?: number}> = ({x, y, w = 400, s = 1, rot = 0, amt = '€100', pulse = 0}) => {
  const h = w * 0.64;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s * (1 + 0.12 * pulse)), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
      <div style={{position: 'absolute', left: 12, top: 14, width: w, height: h, borderRadius: 30, background: '#3a1325'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: `linear-gradient(135deg, ${WINE}, #8d3a62)`, border: `5px solid ${C.gold}`, boxShadow: pulse > 0.02 ? `0 0 ${60 * pulse}px ${C.gold}` : '0 24px 50px rgba(0,0,0,0.5)'}}>
        <Bed x={w * 0.78} y={h * 0.3} size={w * 0.28} color={C.gold} />
        <div style={{position: 'absolute', left: w * 0.08, top: h * 0.12, width: w * 0.14, height: h * 0.2, borderRadius: 8, background: C.gold, opacity: 0.8}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: h * 0.06, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.46, color: C.white, lineHeight: 1.1}}>{amt}</div>
      </div>
    </div>
  );
};

/** Bank card (debit), no brand. */
const DebitCard: React.FC<{x: number; y: number; w?: number; s?: number; rot?: number; label?: string; color?: string}> = ({x, y, w = 420, s = 1, rot = 0, label, color = '#2d6fa3'}) => {
  const h = w * 0.63;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
      <div style={{position: 'absolute', left: 10, top: 12, width: w, height: h, borderRadius: 26, background: '#05080c', opacity: 0.45}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: `linear-gradient(135deg, ${color}, #173f61)`, border: '4px solid rgba(255,255,255,0.4)'}}>
        <div style={{position: 'absolute', right: w * 0.1, top: h * 0.3, width: w * 0.17, height: h * 0.22, borderRadius: 10, background: C.gold}} />
        {!label && [0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: w * 0.08 + i * w * 0.2, top: h * 0.62, width: w * 0.15, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.55)'}} />)}
        {label && <div style={{position: 'absolute', left: w * 0.06, top: h * 0.56, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.2, color: C.white, whiteSpace: 'nowrap'}}>{label}</div>}
      </div>
    </div>
  );
};

/** Reception desk with a bell and a key rack behind (no hotel name). */
const Lobby: React.FC<{f: number; deskY?: number; ding?: number; rack?: boolean}> = ({f, deskY = 1020, ding = 0, rack = true}) => (
  <>
    {/* back wall: key rack */}
    {rack && <div style={{position: 'absolute', left: 120, top: 380, width: 840, height: 330, borderRadius: 26, background: '#3a1f2e', border: `6px solid ${C.goldD}`, boxShadow: 'inset 0 0 40px rgba(0,0,0,0.5)'}}>
      {Array.from({length: 12}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: 50 + (i % 6) * 128, top: 40 + Math.floor(i / 6) * 145, width: 70, height: 110}}>
          <div style={{position: 'absolute', left: 30, top: 0, width: 10, height: 26, borderRadius: 5, background: C.gold}} />
          <div style={{position: 'absolute', left: 14, top: 22, width: 42, height: 64, borderRadius: 10, background: i === 7 ? '#3a1f2e' : C.gold, opacity: i === 7 ? 0.2 : 0.85, rotate: `${Math.sin(f / 20 + i) * 4}deg`, transformOrigin: '50% 0'}} />
        </div>
      ))}
    </div>}
    {/* warm lamps */}
    {[220, 860].map((x) => <div key={x} style={{position: 'absolute', left: x - 120, top: 640, width: 240, height: 240, borderRadius: 120, background: `radial-gradient(circle, ${AMBER}55, transparent 70%)`}} />)}
    {/* desk */}
    <div style={{position: 'absolute', left: 40, right: 40, top: deskY, height: 260}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 44, borderRadius: 14, background: 'linear-gradient(#a0764a, #6e4b2c)'}} />
      <div style={{position: 'absolute', left: 20, right: 20, top: 44, bottom: 0, background: 'linear-gradient(#5a2a40, #3a1828)', borderBottom: `6px solid ${C.goldD}`}} />
      {/* bell */}
      <svg width={120} height={90} viewBox="0 0 120 90" style={{position: 'absolute', left: 120, top: -78, overflow: 'visible', translate: `0px ${-8 * ding}px`}}>
        <rect x={54} y={0} width={12} height={14} rx={4} fill={C.gold} />
        <path d="M 14 74 Q 14 16 60 14 Q 106 16 106 74 Z" fill={C.gold} />
        <rect x={0} y={72} width={120} height={14} rx={7} fill={C.goldD} />
      </svg>
    </div>
  </>
);

/** Glass hold-box: the hotel keeps the amount behind glass with a padlock. */
const HoldBox: React.FC<{x: number; y: number; s?: number; open?: number; bill?: number; glow?: number}> = ({x, y, s = 1, open = 0, bill = 1, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 360, height: 360, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 40, borderRadius: 12, background: '#4b5d70'}} />
    <div style={{position: 'absolute', left: 20, right: 20, top: 40 - open * 60, bottom: 40, borderRadius: 18, background: 'rgba(180,220,255,0.12)', border: '5px solid rgba(200,230,255,0.7)', boxShadow: `inset 0 0 40px rgba(200,230,255,0.25)${glow > 0.02 ? `, 0 0 ${60 * glow}px ${AMBER}` : ''}`}} />
    <div style={{position: 'absolute', left: 60, top: 150, opacity: bill}}>
      <div style={{width: 240, height: 120, borderRadius: 14, background: 'linear-gradient(135deg,#5fae7f,#3d8a5d)', border: '5px solid #2c6b47', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.white}}>€50</div>
    </div>
    <Lock x={180} y={30 - open * 40} size={90} open={open} color={C.gold} />
  </div>
);

/** Room-service cloche on a tray. */
const Cloche: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg width={240} height={170} viewBox="0 0 240 170" style={{position: 'absolute', left: x - 120, top: y - 85, scale: String(s), opacity: Math.min(1, s * 1.6) * o, overflow: 'visible'}}>
    <ellipse cx={120} cy={150} rx={118} ry={18} fill="#9aa6b2" />
    <path d="M 24 140 Q 24 40 120 36 Q 216 40 216 140 Z" fill="#dfe5ea" />
    <path d="M 50 120 Q 56 70 100 56" stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
    <circle cx={120} cy={28} r={14} fill="#b8c2cc" />
  </svg>
);

/** Calendar block; flip 0..n pages. */
const Calendar: React.FC<{x: number; y: number; w?: number; s?: number; flip: number; lock?: number}> = ({x, y, w = 300, s = 1, flip, lock = 1}) => {
  const k = Math.floor(flip);
  const p = flip - k;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.05, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
      <div style={{position: 'absolute', inset: 0, top: 40, borderRadius: 26, background: PAPER, boxShadow: '0 24px 40px rgba(0,0,0,0.5)'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 70, borderRadius: '26px 26px 0 0', background: C.red}} />
        {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 30 + (i % 3) * (w - 60) / 3, top: 100 + Math.floor(i / 3) * 60, width: (w - 60) / 3 - 16, height: 40, borderRadius: 10, background: i <= k ? '#d9cfbb' : '#ebe5d8'}} />)}
      </div>
      {/* page flipping over */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: w * 1.05 - 40, borderRadius: 26, background: '#fbf8f1', transformOrigin: '50% 0', transform: `perspective(900px) rotateX(${p * 170}deg)`, opacity: p > 0.02 && p < 0.98 ? 1 : 0}} />
      {[0.3, 0.7].map((q) => <div key={q} style={{position: 'absolute', left: w * q - 10, top: 20, width: 20, height: 50, borderRadius: 10, background: '#4b5d70'}} />)}
      <Lock x={w - 20} y={w * 1.0} size={90} color={C.gold} s={lock} />
    </div>
  );
};

/** Door frame (departure). */
const Door: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 300, height: 560, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: '20px 20px 0 0', background: `linear-gradient(${AMBER}, #f7d27a)`, border: '10px solid #5a2a40'}} />
    <div style={{position: 'absolute', left: 10, top: 10, width: 280, bottom: 0, background: '#6e3a55', transformOrigin: '0% 50%', transform: `perspective(900px) rotateY(${-70 * open}deg)`, border: '4px solid #3a1828'}}>
      <div style={{position: 'absolute', right: 26, top: 270, width: 22, height: 22, borderRadius: 11, background: C.gold}} />
    </div>
  </div>
);

/** Clock face. */
const Clock: React.FC<{x: number; y: number; r?: number; a: number; s?: number}> = ({x, y, r = 120, a, s = 1}) => (
  <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} style={{position: 'absolute', left: x - r, top: y - r, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <circle r={r} fill={PAPER} stroke={C.gold} strokeWidth={14} />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-4} y={-r + 16} width={8} height={20} rx={3} fill={C.navy} transform={`rotate(${i * 30})`} />)}
    <rect x={-6} y={-r * 0.5} width={12} height={r * 0.55} rx={6} fill={C.navy} transform={`rotate(${a / 12})`} />
    <rect x={-4} y={-r * 0.78} width={8} height={r * 0.83} rx={4} fill={C.red} transform={`rotate(${a})`} />
    <circle r={12} fill={C.navy} />
  </svg>
);

/** Available-balance bar: free part (green) + locked part (amber stripes with a padlock). */
const AvailBar: React.FC<{x: number; y: number; w?: number; locked: number; s?: number; pulse?: number}> = ({x, y, w = 860, locked, s = 1, pulse = 0}) => {
  const lw = w * 0.32 * locked;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 130, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: '#26384a', border: '5px solid #4b5d70'}} />
      <div style={{position: 'absolute', right: 10, top: 10, bottom: 10, width: w - 20 - lw, borderRadius: 22, background: `linear-gradient(90deg, #3fb877, ${C.green})`}} />
      <div style={{position: 'absolute', left: 10, top: 10, bottom: 10, width: Math.max(0, lw - 6), borderRadius: 22, background: `repeating-linear-gradient(45deg, ${AMBER}, ${AMBER} 18px, #b9741a 18px, #b9741a 36px)`, boxShadow: pulse > 0.02 ? `0 0 ${50 * pulse}px ${AMBER}` : undefined}} />
      <Lock x={10 + Math.max(0, lw - 6) / 2} y={68} size={64} color={C.white} s={locked > 0.2 ? 1 + 0.25 * pulse : 0} />
    </div>
  );
};

/* ---------------- scenes ---------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t100 = wf('hook', 'بمئة');
  const tWhy = wf('hook', 'فلماذا');
  const tDrop = wf('hook', 'نقص');
  const tBal = wf('hook', 'رصيد');
  const tSami = wf('hook', 'سامي');
  const t150 = wf('hook', 'مئة', 0);
  const t50 = wf('hook', 'وخمسين');
  // balance counter: already falling on frame 0, one unit at a time with the spoken amount: lands on −100 at «مئةً», −150 at «وخمسين»
  const v = f < t150 ? roll(f, -6, 20, 100, Math.max(8, t150 + 4)) : roll(f, t50 - 2, 100, 150, 8);
  const hit = bump(f, 0, 6);
  const land = bump(f, t50 + 6, 6);
  const shake = land * Math.sin(f * 2.6) * 9;
  const surprise = 0.55 + 0.45 * lerp(f, [tDrop, t50 + 6], [0, 1]);
  const ask = pop(f, t50 + 10, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[540, 560]} tint={WINE} />
      <AbsoluteFill style={{background: C.white, opacity: hit * 0.18}} />
      <Cam d={d} from={1.08} to={1.0} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* right: the room price (keycard) */}
          <KeyCard x={580} y={300} w={440} rot={4 + Math.sin(f / 14) * 2} pulse={bump(f, t100 + 3, 8)} />
          {/* left: the balance that fell */}
          <div style={{position: 'absolute', left: 50, top: 290, width: 470, height: 300, rotate: `${-4 + Math.sin(f / 16) * 1.5}deg`}}>
            <div style={{position: 'absolute', left: 12, top: 14, width: 470, height: 300, borderRadius: 36, background: '#05080c', opacity: 0.5}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 36, background: '#eef1f4', overflow: 'hidden', boxShadow: land > 0.02 ? `0 0 ${80 * land}px ${C.red}` : '0 30px 60px rgba(0,0,0,0.5)'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 92, background: `linear-gradient(90deg, ${WINE}, #4a1d34)`}}>
                <div style={{position: 'absolute', right: 34, top: 10, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.white}}>رصيده</div>
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.red, lineHeight: 1.2}}>−{v}</div>
            </div>
          </div>
          {/* the gap between the two: a red question */}
          <div style={{position: 'absolute', left: 470, top: 470, width: 140, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.red, scale: String(ask), opacity: Math.min(1, ask * 1.6), textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>؟</div>
          {/* Sami, big, looking up at the numbers */}
          <Sami f={f + 40} x={540} y={790} s={1.42} surprise={surprise} nod={0.06 * bump(f, tBal, 10)} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tArr = wf('situation', 'الوصول');
  const tGave = wf('situation', 'أعطى');
  const tCard = wf('situation', 'بطاقته');
  const tApp = wf('situation', 'التطبيق');
  const tLines = wf('situation', 'سطران');
  const t100 = wf('situation', 'مئة');
  const t50 = wf('situation', 'وخمسون');
  const tHang = wf('situation', 'معلقة');
  const tQ = wf('situation', 'فهل');
  const tPaid = wf('situation', 'دفع');
  const t50b = wf('situation', 'خمسين');
  const tMore = wf('situation', 'زيادة');
  const walk = lerp(f, [-4, tGave], [0, 1], inOut);
  const give = lerp(f, [tGave, tCard + 6], [0, 1], inOut);
  const p2 = lerp(f, [tApp - 10, tApp + 2], [0, 1], inOut);
  const r1 = pop(f, t100 - 3, 9);
  const r2 = pop(f, t50 - 3, 9);
  const hourA = lerp(f, [tHang, tHang + 14], [0, 180], inOut);
  const q = pop(f, tPaid - 2, 9);
  const chip = pop(f, t50b - 2, 8);
  const qmark = pop(f, tMore, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint="#5a2a40" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* phase 1: wide — arrival at the reception desk, Sami hands over his card */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2, scale: String(1 + 0.25 * p2)}}>
          <Lobby f={f} deskY={1000} ding={bump(f, tCard + 4, 6)} />
          <Label text="عند الوصول" y={262} size={64} color={C.gold} s={pop(f, tArr - 3, 9)} />
          <Sami f={f} x={lerp(walk, [0, 1], [1250, 720])} y={870} s={0.78} walk={walk < 0.98} flip={walk < 0.98} arm={0.9 * give}>
            <g transform="translate(89 300) rotate(20)"><rect x={-50} y={0} width={100} height={64} rx={10} fill="#2d6fa3" stroke={C.white} strokeWidth={4} /><rect x={12} y={16} width={24} height={18} rx={4} fill={C.gold} /></g>
          </Sami>
          <Coin x={330} y={980} r={0} o={0} />
          {/* small card terminal on the desk */}
          <div style={{position: 'absolute', left: 380, top: 860, width: 150, height: 170, borderRadius: 24, background: 'linear-gradient(160deg,#3a4b5c,#1a232c)', border: '4px solid #4b5d70', boxShadow: `0 0 ${60 * bump(f, tCard + 6, 10)}px ${C.gold}`}}>
            <div style={{position: 'absolute', left: 14, right: 14, top: 14, height: 70, borderRadius: 12, background: bump(f, tCard + 6, 10) > 0.1 ? C.green : '#0e2a2f'}} />
          </div>
        </div>
        {/* phase 2: extreme close-up — the app, two lines in one unit, side by side */}
        <div style={{position: 'absolute', inset: 0, opacity: p2, scale: String(0.85 + 0.15 * p2)}}>
          <App x={130} y={300} w={820} h={600} s={pop(f, tApp - 8, 10)} rot={-1.5 + Math.sin(f / 18)}>
            <Row y={150} w={820} label="الغرفة" amt="€100" s={Math.max(0.75, r1)} amtS={r1} icon="bed" glow={bump(f, t100 + 3, 8)} />
            <Row y={330} w={820} label="معلّق" amt="€50" s={Math.max(0.75, r2)} amtS={r2} icon="hour" pending={r2 > 0.3 ? 1 : 0} hourA={hourA} glow={bump(f, t50 + 3, 8) + 0.8 * bump(f, t50b + 3, 10)} />
          </App>
          <Badge text="مثال" s={pop(f, tLines - 2, 9)} x={720} y={940} size={46} rot={-3} />
          {/* the question: did he pay 50 extra? */}
          <Sami f={f} x={250} y={960} s={0.58} surprise={0.4 + 0.5 * q} nod={0.2 * q} />
          <Chip x={700} y={1130} s={chip} v="+€50" size={96} rot={-4} bg={AMBER} />
          <div style={{position: 'absolute', left: 860, top: 1040, fontFamily: AR, fontWeight: 1000, fontSize: 140, color: C.red, scale: String(qmark), opacity: Math.min(1, qmark * 1.6), textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>؟</div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNo = wf('reveal', 'لا');
  const tGame = wf('reveal', 'اللعبة');
  const tFifty = wf('reveal', 'الخمسون');
  const tHold = wf('reveal', 'حجز');
  const tNot = wf('reveal', 'وليست');
  const tHolds = wf('reveal', 'يحجزها');
  const tHotel = wf('reveal', 'الفندق');
  const tAsk = wf('reveal', 'تطلبه');
  const tRS = wf('reveal', 'كخدمة');
  const tIf = wf('reveal', 'فإن');
  const tNothing = wf('reveal', 'شيئا');
  const tLift = wf('reveal', 'يرفع');
  const tStays = wf('reveal', 'ويبقى');
  const t100 = wf('reveal', 'المئة');
  const tOnly = wf('reveal', 'فقط');
  const flash = bump(f, tNo, 7);
  const no = pop(f, tNo - 2, 8);
  const toHold = lerp(f, [tHold - 4, tHold + 6], [0, 1], inOut);
  const notPay = pop(f, tNot - 2, 8);
  const pB = lerp(f, [tHolds - 8, tHolds + 4], [0, 1], inOut);          // phone slides left, hotel box appears
  const box = pop(f, tHotel - 4, 9);
  const billIn = lerp(f, [tHolds - 4, tHotel + 6], [0, 1], inOut);    // the 50 travels from the app into the box
  const cl = pop(f, tRS - 3, 9);
  const nothing = lerp(f, [tIf, tNothing + 6], [0, 1], inOut);        // the tray slides away: nothing ordered
  const open = lerp(f, [tLift - 2, tLift + 8], [0, 1], inOut);
  const back = lerp(f, [tLift + 4, tStays + 2], [0, 1], inOut);        // the hold disappears
  const pC = lerp(f, [tStays - 6, tStays + 6], [0, 1], inOut);        // result alone
  const res = pop(f, t100 - 3, 9);
  const only = pop(f, tOnly - 2, 8);
  const shake = bump(f, tNo + 2, 5) * Math.sin(f * 2.6) * 8;
  const appX = lerp(pB, [0, 1], [130, 40]) + lerp(pC, [0, 1], [0, 90]);
  const appS = lerp(pB, [0, 1], [1, 0.62]) * lerp(pC, [0, 1], [1, 1.45]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 660]} tint="#3a2a1a" />
      <AbsoluteFill style={{background: C.red, opacity: flash * 0.2}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{opacity: 1 - pB}}><Head text="هذه هي اللعبة" f={f} at={Math.max(1, tGame - 6)} y={252} size={76} color={C.gold} /></div>
          {/* the app (same two lines as before) */}
          <div style={{position: 'absolute', left: appX, top: lerp(pB, [0, 1], [380, 330]) + lerp(pC, [0, 1], [0, 120]), width: 820, height: 600, scale: String(appS), transformOrigin: '0% 0%'}}>
            <App x={0} y={0} w={820} h={600 - 170 * back} s={1} glow={0.8 * res}>
              <Row y={150} w={820} label="الغرفة" amt="€100" s={1} icon="bed" glow={bump(f, t100 + 4, 10)} />
              <Row y={330} w={820} label={toHold > 0.5 ? 'حجز مؤقّت' : 'معلّق'} amt="€50" s={1} icon={toHold > 0.5 ? 'lock' : 'hour'} pending={1} glow={bump(f, tHold + 4, 10)} o={(1 - back) * (1 - 0.6 * billIn * (1 - back))} />
            </App>
          </div>
          {/* «لا»: the +50 assumption is crossed out */}
          <div style={{opacity: 1 - pB}}>
            <Chip x={700} y={1090} s={pop(f, -6, 9) * (1 - toHold * 0.3)} v="+€50" size={90} rot={-4} bg={AMBER} />
            <Check x={840} y={1030} s={no} size={120} color={C.red} mark="✗" />
            <Stamp text="ليست دفعة" s={notPay} x={210} y={1110} rot={-8} size={66} color={C.red} />
          </div>
          {/* part B: the hotel keeps the 50 behind glass */}
          <div style={{position: 'absolute', inset: 0, opacity: pB * (1 - pC)}}>
            <Label text="الفندق" x={560} w={480} y={262} size={64} color={C.gold} s={box} />
            <HoldBox x={620} y={450} s={box} open={open} bill={billIn * (1 - back)} glow={bump(f, tHotel + 4, 10)} />
            {/* the bill flying from the app into the box */}
            {billIn > 0.02 && billIn < 0.98 && <Bill x={lerp(billIn, [0, 1], [380, 800])} y={lerp(billIn, [0, 1], [620, 660]) - Math.sin(billIn * Math.PI) * 120} w={180} rot={billIn * 360} />}
            {back > 0.02 && back < 0.98 && <Bill x={lerp(back, [0, 1], [800, 300])} y={lerp(back, [0, 1], [660, 900]) - Math.sin(back * Math.PI) * 140} w={180} rot={-back * 300} o={1 - back * 0.5} />}
            {/* what it is for: room service — then nothing ordered */}
            <div style={{position: 'absolute', left: 0, top: 0, translate: `${nothing * 500}px 0px`, opacity: 1 - nothing}}>
              <Cloche x={800} y={900} s={cl} />
              <Label text="خدمة الغرف" x={560} w={480} y={1000} size={50} color={C.white} s={cl} />
            </div>
            <Sami f={f} x={300} y={830} s={0.62} nod={0.3 * bump(f, tIf, 12)} arm={0.5 * bump(f, tNothing, 14)} surprise={0.2} />
            <Label text="لم يطلب شيئًا" x={500} w={560} y={1000} size={52} color={C.white} s={pop(f, tNothing - 2, 9) * (1 - back)} />
          </div>
          {/* part C: the result alone */}
          <div style={{position: 'absolute', inset: 0, opacity: pC}}>
            <Stamp text="فقط" s={only} x={720} y={1100} rot={-8} size={84} color={C.gold} />
            <Lock x={250} y={1170} size={100} open={1} color={C.green} s={pC} />
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWhen = wf('evidence', 'متى');
  const tSay = wf('evidence', 'تقول');
  const tReg = wf('evidence', 'رقابية');
  const tUS = wf('evidence', 'أمريكية');
  const tHold = wf('evidence', 'الحجز');
  const tReduce = wf('evidence', 'ينقص');
  const tAvail = wf('evidence', 'المتاح');
  const tStay = wf('evidence', 'يبقى');
  const tDays = wf('evidence', 'أياما');
  const tLeave = wf('evidence', 'المغادرة');
  const clock = pop(f, tWhen - 6, 9);
  const p2 = lerp(f, [tSay - 6, tSay + 4], [0, 1], inOut);
  const p3 = lerp(f, [tStay - 8, tStay + 2], [0, 1], inOut);
  const shield = pop(f, tReg - 3, 9);
  const bar = pop(f, tReg + 2, 9);
  const locked = lerp(f, [tReduce - 2, tAvail + 4], [0, 1], inOut);
  const walk = lerp(f, [tStay - 4, tLeave + 6], [0, 1], inOut);
  const flip = lerp(f, [tDays - 4, tLeave + 14], [0, 3.99]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 620]} tint="#2a1f3a" />
      <Cam d={d} from={1.02} to={1.05}>
        {/* part 1: «when?» */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2, scale: String(1 + 0.3 * p2)}}>
          <Clock x={540} y={720} r={230} a={f * 24} s={clock} />
          <Label text="متى؟" y={262} size={96} color={C.gold} s={clock} />
        </div>
        {/* part 2: US regulators: a hold reduces the available balance */}
        <div style={{position: 'absolute', inset: 0, opacity: p2 * (1 - p3), translate: `${-260 * p3}px 0px`}}>
          <Shield x={110} y={290} w={190} s={shield} />
          <Label text="جهات رقابية أمريكية" x={320} w={700} y={330} size={58} color={C.white} s={pop(f, tUS - 3, 9)} />
          <Label text="الرصيد المتاح" x={0} w={1080} y={620} size={60} color={C.white} s={bar} />
          <AvailBar x={160} y={740} w={760} locked={locked} s={bar} pulse={bump(f, tAvail + 4, 10)} />
          <div style={{position: 'absolute', left: 160, top: 900, width: 760, height: 120, opacity: locked}}>
            <div style={{position: 'absolute', left: 0, top: 0, direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 80, color: AMBER}}>−€50</div>
            <Chip x={700} y={60} s={pop(f, tAvail - 2, 8)} v="▼" size={70} rot={0} />
          </div>
          <Source text="FTC · Nebraska Dept. of Banking & Finance" f={f} at={tReg} y={1290} />
        </div>
        {/* part 3: it can stay days after checkout */}
        <div style={{position: 'absolute', inset: 0, opacity: p3}}>
          <Door x={660} y={480} s={pop(f, tStay - 6, 9)} open={lerp(f, [tStay, tStay + 10], [0, 1], inOut)} />
          <Sami f={f} x={lerp(walk, [0, 1], [880, 1220])} y={620} s={0.7} walk={walk > 0.02 && walk < 0.98} />
          <Suitcase x={lerp(walk, [0, 1], [1000, 1340])} y={1080} s={0.7} rot={walk < 0.98 ? Math.sin(f / 3.2) * 3 : 0} />
          <Calendar x={110} y={440} w={380} flip={flip} s={pop(f, tStay - 4, 9)} lock={pop(f, tDays, 9)} />
          <Label text="أيامًا" x={60} w={480} y={262} size={80} color={C.gold} s={pop(f, tDays - 2, 9)} />
          <Label text="بعد المغادرة" x={520} w={540} y={262} size={60} color={C.white} s={pop(f, tLeave - 3, 9)} />
          <Source text="FTC · Nebraska Dept. of Banking & Finance · Chase" f={f} at={tStay} y={1290} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Debit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCard = wf('debit', 'بطاقة');
  const tDirect = wf('debit', 'المباشر');
  const tRej = wf('debit', 'ترفض');
  const tPays = wf('debit', 'مدفوعاتك');
  const tHang = wf('debit', 'معلق');
  const card = pop(f, tCard - 6, 9);
  const rej = pop(f, tRej - 2, 8);
  const shake = bump(f, tRej + 2, 5) * Math.sin(f * 2.6) * 10;
  const sad = lerp(f, [tRej, tPays + 6], [0, 0.7], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 620]} tint="#1f2c3a" />
      <AbsoluteFill style={{background: C.red, opacity: bump(f, tRej + 2, 6) * 0.15}} />
      <Cam d={d} from={1.06} to={1.0}>
        <DebitCard x={110} y={300} w={460} s={card} rot={-8 + Math.sin(f / 12) * 2} label="خصم مباشر" />
        <AvailBar x={600} y={360} w={400} locked={1} s={pop(f, tDirect - 3, 9)} pulse={bump(f, tHang + 3, 10)} />
        {/* another payment: a café terminal declines */}
        <div style={{position: 'absolute', left: 560, top: 640, width: 400, height: 470, translate: `${shake}px 0px`, scale: String(pop(f, tCard + 4, 9))}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: 'linear-gradient(160deg,#3a4b5c,#1a232c)', border: '4px solid #4b5d70'}} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 30, height: 250, borderRadius: 24, background: rej > 0.3 ? C.red : '#0e2a2f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 170, color: C.white}}>{rej > 0.3 ? '✗' : ''}</div>
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 50 + i * 110, top: 320, width: 80, height: 50, borderRadius: 12, background: '#5a6d80'}} />)}
        </div>
        <Label text="مرفوضة" x={560} w={400} y={1130} size={60} color={C.red} s={rej} />
        <Sami f={f} x={300} y={760} s={0.85} tired={sad} surprise={0.5 * rej * (1 - sad)} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tArr = wf('payoff', 'الوصول');
  const tAsk = wf('payoff', 'اسأل');
  const tHow = wf('payoff', 'كم');
  const tAmt = wf('payoff', 'مبلغ');
  const tWhen = wf('payoff', 'ومتى');
  const tLift = wf('payoff', 'يرفع');
  const q1 = pop(f, tHow - 3, 9);
  const q2 = pop(f, tWhen - 3, 9);
  const arm = lerp(f, [tAsk - 4, tAsk + 6], [0, 0.6], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={WINE} />
      <Cam d={d} from={1.0} to={1.05}>
        <Lobby f={f} deskY={1080} ding={bump(f, tArr, 6)} rack={false} />
        <Sami f={f} x={250} y={850} s={0.95} arm={arm} nod={0.2 * bump(f, tLift, 12)} />
        {/* two questions, aligned, each on its word */}
        {[{s: q1, y: 360, txt: 'كم الحجز؟', icon: 'lock'}, {s: q2, y: 620, txt: 'متى يُرفع؟', icon: 'cal'}].map((r, i) => (
          <div key={i} style={{position: 'absolute', left: 480, top: r.y, width: 560, height: 200, scale: String(0.7 + 0.3 * r.s), opacity: Math.min(1, r.s * 1.6)}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: PAPER, boxShadow: `0 20px 40px rgba(0,0,0,0.5)${i === 0 ? `, 0 0 ${40 * bump(f, tAmt + 4, 10)}px ${C.gold}` : `, 0 0 ${40 * bump(f, tLift + 4, 10)}px ${C.gold}`}`}} />
            {i === 0 && <div style={{position: 'absolute', left: -30, top: 140, width: 60, height: 60, background: PAPER, rotate: '45deg'}} />}
            <div style={{position: 'absolute', right: 40, top: 0, height: 200, display: 'flex', alignItems: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.navy, whiteSpace: 'nowrap'}}>{r.txt}</div>
            {r.icon === 'lock' ? <Lock x={80} y={104} size={80} color={AMBER} /> : <Clock x={80} y={100} r={52} a={f * 12} />}
          </div>
        ))}
        <Label text="اسأل" y={262} size={72} color={C.gold} s={pop(f, tAsk - 3, 9)} />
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
      <Bg f={f} floor={1260} spot={[540, 640]} tint={WINE} />
      <Cam d={d} from={1.06} to={1.0}>
        <App x={380} y={470} w={660} h={320} s={pop(f, 2, 10)} rot={3 + Math.sin(f / 12) * 1.5} glow={0.4}>
          <Row y={130} w={660} label="الغرفة" amt="€100" s={1} icon="bed" />
        </App>
        <Check x={930} y={400} s={pop(f, 8, 9)} size={100} />
        <Sami f={f} x={240} y={700} s={0.8} arm={0.3} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

/** Suitcase (wine). x,y = bottom-centre. */
const Suitcase: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <div style={{position: 'absolute', left: x - 110, top: y - 300, width: 220, height: 300, scale: String(s), rotate: `${rot}deg`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: 70, top: 0, width: 80, height: 60, border: '10px solid #9aa6b2', borderBottom: 'none', borderRadius: '20px 20px 0 0'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 50, bottom: 24, borderRadius: 26, background: `linear-gradient(135deg, ${WINE}, #3a1828)`, border: '5px solid #2a0f1d'}}>
      {[0.25, 0.5, 0.75].map((p) => <div key={p} style={{position: 'absolute', top: 10, bottom: 10, left: `${p * 100}%`, width: 6, background: 'rgba(0,0,0,0.25)'}} />)}
    </div>
    {[40, 180].map((xx) => <div key={xx} style={{position: 'absolute', left: xx - 14, bottom: 0, width: 28, height: 28, borderRadius: 14, background: '#0a0f15'}} />)}
  </div>
);

/** Shield (regulator). */
const Shield: React.FC<{x: number; y: number; w?: number; s?: number}> = ({x, y, w = 200, s = 1}) => (
  <svg width={w} height={w * 1.15} viewBox="0 0 200 230" style={{position: 'absolute', left: x, top: y, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <path d="M 100 6 L 190 40 Q 190 160 100 224 Q 10 160 10 40 Z" fill={C.green} stroke={C.white} strokeWidth={8} />
    <path d="M 60 110 L 90 140 L 145 80" stroke={C.white} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, reveal: Reveal, evidence: Evidence, debit: Debit, payoff: Payoff, outro: Outro};

export const Ep20Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={3} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['بمئة', 'وخمسين', 'معلقة', 'زيادة', 'لا', 'اللعبة', 'مؤقت', 'دفعة', 'فقط', 'متى', 'المتاح', 'أياما', 'ترفض', 'مبلغ', 'يرفع']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
