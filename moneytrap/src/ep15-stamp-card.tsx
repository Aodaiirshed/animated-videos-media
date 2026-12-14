import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep15_scenes.json';

// الفخ المالي — EP15 «ختمانِ هديّة… وما زالت أمامَه عشرُ قهوات» (head-start stamp cards / goal-gradient).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Coin, Label, Chip, Bill, Wallet) from the pilot/EP14; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep15Frames = Math.ceil(timing.duration * FPS);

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

/** Wallet, opens with `open` (0..1). */
const Wallet: React.FC<{x: number; y: number; w?: number; open?: number; s?: number; rot?: number}> = ({x, y, w = 260, open = 0, s = 1, rot = 0}) => {
  const h = w * 0.7;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
      {/* bills peeking */}
      {[0, 1].map((i) => <Bill key={i} x={w / 2 + (i - 0.5) * 30} y={h * 0.2 - open * 40 - i * 10} w={w * 0.8} rot={(i - 0.5) * 10} />)}
      <div style={{position: 'absolute', left: 10, top: 14, width: w, height: h, borderRadius: 26, background: '#3a2416'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(160deg,#8a5a3a,#5e3a24)', border: '4px solid #2e1c10'}} />
      <div style={{position: 'absolute', left: -6, right: -6, top: -4, height: h * 0.42, borderRadius: '26px 26px 12px 12px', background: 'linear-gradient(#9b6a47,#6e4529)', border: '4px solid #2e1c10', transformOrigin: '50% 0', transform: `perspective(600px) rotateX(${open * 120}deg)`}} />
      <div style={{position: 'absolute', right: 26, top: h * 0.3, width: 46, height: 34, borderRadius: 10, background: C.gold, border: `3px solid ${C.goldD}`}} />
    </div>
  );
};

/** Phone charger: brick + cable. */

/* ---------- EP15 objects: cup glyph, stamp card, stamper, café, lane ---------- */
const CupIcon: React.FC<{x: number; y: number; size?: number; color?: string; o?: number; s?: number; steam?: number; f?: number; outline?: boolean}> = ({x, y, size = 80, color = C.gold, o = 1, s = 1, steam = 0, f = 0, outline = false}) => (
  <svg width={size} height={size} viewBox="-50 -60 100 110" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, overflow: 'visible', opacity: o, scale: String(s)}}>
    {steam > 0 && [-14, 6].map((k, i) => {
      const p = ((f + i * 11) % 30) / 30;
      return <path key={i} d={`M ${k} ${-22 - p * 26} q 8 -8 0 -16 q -8 -8 0 -16`} stroke={C.white} strokeWidth={5} fill="none" opacity={(1 - p) * steam * 0.8} strokeLinecap="round" />;
    })}
    <path d="M -30 -18 L 30 -18 L 24 34 Q 22 42 14 42 L -14 42 Q -22 42 -24 34 Z" fill={outline ? 'none' : color} stroke={outline ? color : 'rgba(0,0,0,0.25)'} strokeWidth={outline ? 6 : 3} strokeDasharray={outline ? '8 6' : undefined} />
    <path d="M 29 -6 Q 46 -6 44 10 Q 42 24 25 22" stroke={color} strokeWidth={7} fill="none" opacity={outline ? 0.8 : 1} />
    {!outline && <rect x={-30} y={-22} width={60} height={8} rx={4} fill={C.white} opacity={0.55} />}
  </svg>
);

const GiftGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: 0, top: 0}}>
    <rect x={-26} y={-8} width={52} height={36} rx={4} fill={C.white} />
    <rect x={-30} y={-20} width={60} height={14} rx={4} fill={C.white} />
    <rect x={-5} y={-20} width={10} height={48} fill={C.red} />
    <path d="M 0 -20 Q -22 -40 -20 -24 Q -18 -16 0 -20 Q 18 -16 20 -24 Q 22 -40 0 -20" fill="none" stroke={C.white} strokeWidth={6} />
  </svg>
);

type SlotKind = 'gift' | 'cup' | 'empty';
/**
 * 2.5D loyalty stamp card. Slots are ordered right-to-left (slot 0 = top-right).
 * stamp[i] 0..1 = stamp landing on slot i (scale-in); kind[i] what is stamped; hl[i] 0..1 gold highlight on an empty slot;
 * ghost[i] 0..1 dashed cup inside an empty slot; num[i] 0..1 shows the remaining-count digit.
 */
const StampCard: React.FC<{x: number; y: number; w: number; cols: number; rows?: number; kind: SlotKind[]; stamp?: number[]; hl?: number[]; ghost?: number[]; num?: number[]; s?: number; rot?: number; o?: number; glow?: number; glowColor?: string; giftDim?: number; strike?: number; title?: string; numFrom?: number; bySlot?: boolean}> = ({x, y, w, cols, rows = 2, kind, stamp, hl, ghost, num, s = 1, rot = 0, o = 1, glow = 0, glowColor = C.gold, giftDim = 0, strike = 0, title = 'بطاقة القهوة', numFrom = 0, bySlot = false}) => {
  const header = w * 0.12;
  const area = w * 0.8;
  const cell = area / cols;
  const h = header + rows * cell + w * 0.05;
  const d = Math.max(8, w * 0.018);
  const n = cols * rows;
  let emptyIdx = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`,
      filter: glow ? `drop-shadow(0 0 ${40 * glow}px ${glowColor})` : 'drop-shadow(0 26px 30px rgba(0,0,0,0.55))'}}>
      <div style={{position: 'absolute', left: d, top: d, width: w, height: h, borderRadius: 26, background: '#7a5a2e'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(150deg,#fbf3e2 0%,#efe0c0 100%)', border: `5px solid ${C.goldD}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: header, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: header * 0.56, color: C.gold}}>{title}</div>
        {/* reward zone on the left */}
        <div style={{position: 'absolute', left: w * 0.02, top: header + 8, width: w * 0.16, bottom: 10, borderRadius: 18, background: 'rgba(245,200,66,0.25)', border: `3px dashed ${C.goldD}`}} />
        <CupIcon x={w * 0.1} y={header + (rows * cell) / 2 + 4} size={w * 0.12} color={C.goldD} />
      </div>
      {Array.from({length: n}).map((_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const cx = w - w * 0.02 - cell * (c + 0.5);
        const cy = header + cell * (r + 0.5) + w * 0.015;
        const rr = cell * 0.4;
        const k = kind[i];
        const st = stamp ? stamp[i] ?? 1 : 1;
        const isEmpty = k === 'empty' || st < 0.02;
        const myEmpty = isEmpty ? emptyIdx++ : -1;
        const hv = hl ? hl[i] ?? 0 : 0;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: cx - rr, top: cy - rr, width: rr * 2, height: rr * 2, borderRadius: rr, border: `${Math.max(3, rr * 0.08)}px dashed ${hv > 0.05 ? C.gold : '#b9a888'}`, background: hv > 0.05 ? `rgba(245,200,66,${0.35 * hv})` : 'transparent', boxShadow: hv > 0.05 ? `0 0 ${24 * hv}px ${C.gold}` : undefined}} />
            {ghost && (ghost[i] ?? 0) > 0.01 && k === 'empty' && <CupIcon x={cx} y={cy + 2} size={rr * 1.35} color={C.goldD} outline s={ghost[i]} o={Math.min(1, ghost[i] * 1.5)} />}
            {num && (num[i] ?? 0) > 0.01 && isEmpty && (
              <div style={{position: 'absolute', left: cx - rr, top: cy - rr, width: rr * 2, height: rr * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: rr * 1.05, color: C.navy, direction: 'ltr', scale: String(num[i]), opacity: Math.min(1, num[i] * 1.5)}}>{bySlot ? i + 1 : numFrom + myEmpty + 1}</div>
            )}
            {k !== 'empty' && st > 0.02 && (
              <div style={{position: 'absolute', left: cx - rr * 1.05, top: cy - rr * 1.05, width: rr * 2.1, height: rr * 2.1, borderRadius: rr * 1.05, background: k === 'gift' ? C.red : C.navy3, border: `${rr * 0.1}px solid ${k === 'gift' ? C.redD : C.goldD}`,
                scale: String(st > 0.01 ? 1.6 - 0.6 * st : 0), opacity: Math.min(1, st * 1.8) * (k === 'gift' ? 1 - giftDim * 0.7 : 1), rotate: `${(i % 3 - 1) * 9}deg`, boxShadow: '0 6px 10px rgba(0,0,0,0.35)', overflow: 'hidden'}}>
                {k === 'gift' ? <GiftGlyph size={rr * 2.1} /> : <CupIcon x={rr * 1.05} y={rr * 1.05} size={rr * 1.4} color={C.gold} />}
              </div>
            )}
            {k === 'gift' && strike > 0.01 && (
              <div style={{position: 'absolute', left: cx - rr * 1.2, top: cy - 6, width: rr * 2.4 * strike, height: 12, borderRadius: 6, background: C.white, rotate: '-35deg', transformOrigin: '0 50%', boxShadow: '0 0 0 3px rgba(16,24,32,0.6)'}} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
const cardH = (w: number, cols: number, rows = 2) => w * 0.12 + rows * (w * 0.8 / cols) + w * 0.05;
const slotXY = (w: number, cols: number, i: number) => {
  const cell = (w * 0.8) / cols, c = i % cols, r = Math.floor(i / cols);
  return [w - w * 0.02 - cell * (c + 0.5), w * 0.12 + cell * (r + 0.5) + w * 0.015] as const;
};
const kindsA = (): SlotKind[] => Array(10).fill('empty');
const kindsB = (): SlotKind[] => ['gift', 'gift', ...Array(10).fill('empty')];

/** Rubber stamper: handle + base; p 0 = up, 1 = pressed. */
const Stamper: React.FC<{x: number; y: number; p: number; o?: number; size?: number}> = ({x, y, p, o = 1, size = 120}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size * 1.3 - (1 - p) * size * 0.9, width: size, height: size * 1.3, opacity: o}}>
    <div style={{position: 'absolute', left: size * 0.3, width: size * 0.4, top: 0, height: size * 0.5, borderRadius: size * 0.2, background: '#7a4a2a', border: '4px solid #3e2414'}} />
    <div style={{position: 'absolute', left: size * 0.4, width: size * 0.2, top: size * 0.46, height: size * 0.3, background: '#5e3a24'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: size * 0.74, height: size * 0.34, borderRadius: 12, background: C.navy3, border: `4px solid ${C.goldD}`}} />
    <div style={{position: 'absolute', left: 8, right: 8, top: size * 1.06, height: size * 0.12, borderRadius: 6, background: C.red}} />
  </div>
);

/** Café backdrop: hanging lamps, menu board, counter with an espresso machine. */
const Cafe: React.FC<{f: number; o?: number; counter?: number}> = ({f, o = 1, counter = 1220}) => (
  <AbsoluteFill style={{opacity: o}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 35%, #3a2a1c 0%, #1a1410 55%, #101820 100%)'}} />
    {[200, 540, 880].map((x, i) => {
      const sw = Math.sin(f / 22 + i) * 3;
      return (
        <div key={i} style={{position: 'absolute', left: x - 50, top: -20, width: 100, height: 260, rotate: `${sw}deg`, transformOrigin: '50% 0'}}>
          <div style={{position: 'absolute', left: 48, width: 4, top: 0, height: 170, background: '#6b5a48'}} />
          <div style={{position: 'absolute', left: 10, width: 80, top: 160, height: 46, borderRadius: '40px 40px 6px 6px', background: C.goldD}} />
          <div style={{position: 'absolute', left: -60, width: 220, top: 190, height: 260, background: 'radial-gradient(ellipse at 50% 0%, rgba(245,200,66,0.22), transparent 70%)'}} />
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 0, right: 0, top: counter, height: 30, background: 'linear-gradient(#a0703f,#6b4626)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: counter + 30, bottom: 0, background: 'linear-gradient(#3b2617,#1a120c)'}} />
    <Particles n={22} color={C.gold} seed="cafe" speed={0.3} size={[2, 4]} opacity={0.3} />
  </AbsoluteFill>
);

/** Horizontal race lane: track from right (start) to left (finish cup), runner = card icon. */
const Lane: React.FC<{y: number; p: number; gift?: boolean; o?: number; win?: number; s?: number}> = ({y, p, gift, o = 1, win = 0, s = 1}) => {
  const x0 = 930, x1 = 190;
  const xr = lerp(p, [0, 1], [x0, x1]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o * Math.min(1, s * 1.6)}}>
      <div style={{position: 'absolute', left: x1, width: x0 - x1, top: y - 8, height: 16, borderRadius: 8, background: C.navy3}} />
      <div style={{position: 'absolute', left: xr, width: x0 - xr, top: y - 8, height: 16, borderRadius: 8, background: gift ? C.red : C.gold}} />
      {Array.from({length: 10}).map((_, i) => {
        const cx = lerp(i + 1, [0, 10], [x0, x1]);
        const done = xr <= cx + 2;
        return <div key={i} style={{position: 'absolute', left: cx - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: done ? (gift ? C.red : C.gold) : '#3a4d61', border: `3px solid ${C.navy}`}} />;
      })}
      <CupIcon x={x1 - 70} y={y - 6} size={96} color={C.gold} s={1 + win * 0.25} />
      <div style={{position: 'absolute', left: xr - 50, top: y - 92, width: 100, height: 66, borderRadius: 12, background: '#f3e8cf', border: `4px solid ${C.goldD}`, boxShadow: '0 10px 18px rgba(0,0,0,0.45)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 16, background: C.navy}} />
        {gift && [0, 1].map((k) => <div key={k} style={{position: 'absolute', right: 10 + k * 26, top: 26, width: 22, height: 22, borderRadius: 11, background: C.red}} />)}
      </div>
    </div>
  );
};

/* ---------------- scenes ---------------- */
const ONE = (n: number, v: number) => Array(n).fill(v);
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGift = wf('hook', 'هدية');
  const tStill = wf('hook', 'زالت');
  const tAhead = wf('hook', 'أمامه');
  const tTen = wf('hook', 'عشر');
  const tCups = wf('hook', 'قهوات');
  const s1 = pop(f, -7, 9);
  const s2 = pop(f, tGift - 3, 9);
  const press = f < tGift - 3 ? lerp(f, [-8, -1, 6, tGift - 9], [1, 1, 0, 0]) : lerp(f, [tGift - 9, tGift - 3, tGift + 6], [0, 1, 0]);
  const stx = f < tGift - 6 ? 0 : 1;
  const wB = 860, wA = 860;
  const [sx0, sy0] = slotXY(wB, 6, 0), [sx1, sy1] = slotXY(wB, 6, 1);
  const shake = Math.max(0, 1 - Math.abs(f - tGift) / 5) * Math.sin(f * 2.6) * 7 + Math.max(0, 1 - Math.abs(f) / 5) * Math.sin(f * 2.6) * 7;
  const cardA = lerp(f, [tStill - 6, tStill + 8], [0, 1], inOut);
  const hlB = Array.from({length: 12}, (_, i) => (i < 2 ? 0 : pop(f, tAhead - 2 + (i - 2) * 1.2, 12)));
  const hlA = Array.from({length: 10}, (_, i) => pop(f, tTen - 2 + i * 1.2, 12));
  const ghostB = Array.from({length: 12}, (_, i) => (i < 2 ? 0 : pop(f, tCups - 4 + (i - 2) * 0.8, 12)));
  const ghostA = Array.from({length: 10}, (_, i) => pop(f, tCups - 4 + i * 0.8, 12));
  const chipB = pop(f, tAhead + 2, 8), chipA = pop(f, tTen + 2, 8);
  const yB = 300, yA = 300 + cardH(wB, 6) + 70;
  return (
    <AbsoluteFill>
      <Cafe f={f} counter={1250} />
      <Cam d={d} from={1.08} to={1.0} y={[20, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px ${shake * 0.5}px`}}>
          <StampCard x={110} y={yB} w={wB} cols={6} kind={kindsB()} stamp={[s1, s2, ...ONE(10, 1)]} hl={hlB} ghost={ghostB} glow={0.35 + 0.15 * Math.sin(f / 5)} rot={-2} />
          <Stamper x={110 + (stx ? sx1 : sx0)} y={yB + (stx ? sy1 : sy0) - 10} p={press} size={130} o={1 - lerp(f, [tGift + 8, tGift + 16], [0, 1])} />
          <StampCard x={110} y={lerp(cardA, [0, 1], [yA + 160, yA])} w={wA} cols={5} kind={kindsA()} hl={hlA} ghost={ghostA} o={0.35 + 0.65 * cardA} rot={1.5} />
          <Chip x={140} y={yB + 20} s={chipB} v="10" size={84} rot={-8} bg={C.navy3} />
          <Chip x={140} y={yA + 20} s={chipA} v="10" size={84} rot={-8} bg={C.navy3} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCafe = wf('situation', 'المقهى');
  const tTwo = wf('situation', 'بطاقتين');
  const tFirst = wf('situation', 'الأولى');
  const tTen = wf('situation', 'عشر');
  const tAll = wf('situation', 'كلها');
  const tEmpty = wf('situation', 'فارغة');
  const tSecond = wf('situation', 'الثانية');
  const t12 = wf('situation', 'اثنتا');
  const tIn = wf('situation', 'وفيها');
  const tG1 = wf('situation', 'ختمان');
  const tG2 = wf('situation', 'هدية');
  const w = 620;
  const cA = pop(f, tTwo - 4, 11), cB = pop(f, tTwo + 2, 11);
  const focusA = lerp(f, [tFirst - 4, tFirst + 6], [0, 1], inOut) * (1 - lerp(f, [tSecond - 4, tSecond + 6], [0, 1], inOut));
  const focusB = lerp(f, [tSecond - 4, tSecond + 6], [0, 1], inOut);
  const cntA = Array.from({length: 10}, (_, i) => pop(f, tTen - 3 + i * 1.6, 12) * (1 - lerp(f, [tAll, tEmpty + 6], [0, 0.6])));
  const emptyFlash = lerp(f, [tAll, tEmpty, tEmpty + 14], [0, 1, 0.3]);
  const cntB = Array.from({length: 12}, (_, i) => pop(f, t12 - 3 + i * 1.3, 12) * (1 - lerp(f, [tIn - 6, tIn + 4], [0, 0.7])));
  const g1 = pop(f, tG1 - 1, 9), g2 = pop(f, tG2 - 1, 9);
  const press = Math.max(lerp(f, [tG1 - 8, tG1 - 1, tG1 + 5], [0, 1, 0]), lerp(f, [tG2 - 8, tG2 - 1, tG2 + 5], [0, 1, 0]));
  const stampOn = f > tIn - 10 && f < tG2 + 14;
  const atSecond = f > (tG1 + tG2) / 2 - 5;
  const yA = 360, yB = 760;
  const xA = 360, xB = 360;
  const [sx, sy] = slotXY(w, 6, atSecond ? 1 : 0);
  const shake = Math.max(0, 1 - Math.abs(f - tG1) / 5, 1 - Math.abs(f - tG2) / 5) * Math.sin(f * 2.6) * 6;
  return (
    <AbsoluteFill>
      <Cafe f={f} o={fadeIn(f, Math.min(tCafe, 4) - 6, 8) * 0.6 + 0.4} counter={1180} />
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* espresso machine on the counter */}
          <div style={{position: 'absolute', left: 820, top: 1040, width: 200, height: 150, borderRadius: 18, background: 'linear-gradient(#9aa6b2,#5d6873)', border: '4px solid #39424b'}}>
            <div style={{position: 'absolute', left: 30, top: 26, width: 140, height: 30, borderRadius: 8, background: C.navy}} />
            <div style={{position: 'absolute', left: 84, top: 70, width: 32, height: 40, background: '#39424b'}} />
          </div>
          <CupIcon x={720} y={1150} size={90} color={C.white} steam={1} f={f} />
          <Sami f={f} x={170} y={760} s={0.56} surprise={focusB * 0.5} nod={cA * 0.2} arm={lerp(focusB, [0, 1], [0.1, 0.4])} />
          <StampCard x={xA} y={yA} w={w} cols={5} kind={kindsA()} hl={cntA.map((v) => v * 0.8 + emptyFlash * 0.4)} num={cntA} s={cA} o={1 - focusB * 0.45} glow={focusA * 0.6} rot={-2 + Math.sin(f / 20)} />
          <StampCard x={xB} y={yB} w={w} cols={6} kind={kindsB()} stamp={[g1, g2, ...ONE(10, 1)]} hl={cntB.map((v) => v * 0.8)} num={cntB} s={cB * (1 + 0.1 * bump(f, tIn) + 0.06 * bump(f, tG1, 6) + 0.06 * bump(f, tG2, 6))} o={1 - focusA * 0.45} glow={focusB * 0.6} rot={2 + Math.sin(f / 22)} bySlot />
          {stampOn && <Stamper x={xB + sx} y={yB + sy - 6} p={press} size={110} />}
          <Chip x={xA + 40} y={yA - 10} s={pop(f, tTen + 14, 9)} v="10" size={66} rot={-8} bg={C.navy3} />
          <Chip x={xB + 40} y={yB - 10} s={pop(f, t12 + 18, 9)} v="12" size={66} rot={-8} bg={C.navy3} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPick = wf('choice', 'اختار');
  const tNow = wf('choice', 'فورا');
  const tFelt = wf('choice', 'وشعر');
  const tCut = wf('choice', 'قطع');
  const tRoad = wf('choice', 'الطريق');
  const grab = lerp(f, [tPick - 4, tNow + 4], [0, 1], inOut);
  const wB = lerp(grab, [0, 1], [620, 820]);
  const road = pop(f, tFelt - 4, 11);
  const prog = lerp(f, [tCut - 4, tCut + 10], [0, 2 / 12], inOut);
  const flag = pop(f, tRoad - 2, 9);
  const x0 = 880, x1 = 200;
  const xr = lerp(prog, [0, 1], [x0, x1]);
  const happy = pop(f, tFelt, 10);
  return (
    <AbsoluteFill>
      <Cafe f={f} o={0.55} counter={1240} />
      <Cam d={d} from={1.0} to={1.05} origin="55% 40%">
        <StampCard x={lerp(grab, [0, 1], [360, 160])} y={lerp(grab, [0, 1], [760, 330])} w={wB} cols={6} kind={kindsB()} glow={0.4 + grab * 0.4} rot={lerp(grab, [0, 1], [2, -1])} />
        <StampCard x={lerp(grab, [0, 1], [360, 640])} y={lerp(grab, [0, 1], [360, 1000])} w={lerp(grab, [0, 1], [620, 330])} cols={5} kind={kindsA()} o={lerp(grab, [0, 1], [1, 0.45])} rot={4} />
        {/* the road: 12 steps, 2 already "done" */}
        <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, road * 1.6)}}>
          <div style={{position: 'absolute', left: x1, width: x0 - x1, top: 860, height: 22, borderRadius: 11, background: C.navy3}} />
          <div style={{position: 'absolute', left: xr, width: x0 - xr, top: 860, height: 22, borderRadius: 11, background: C.red, boxShadow: `0 0 20px ${C.red}`}} />
          {Array.from({length: 12}).map((_, i) => {
            const cx = lerp(i + 1, [0, 12], [x0, x1]);
            return <div key={i} style={{position: 'absolute', left: cx - 13, top: 858, width: 26, height: 26, borderRadius: 13, background: xr <= cx + 2 ? C.red : '#3a4d61', border: `3px solid ${C.navy}`}} />;
          })}
          <CupIcon x={x1 - 70} y={866} size={100} color={C.gold} s={0.6 + 0.4 * flag} steam={flag} f={f} />
          {/* Sami's head marker on the road */}
          <svg width={90} height={90} viewBox="-50 -50 100 100" style={{position: 'absolute', left: xr - 45, top: 760}}>
            <circle cx={0} cy={0} r={40} fill={C.skin} stroke={C.navy} strokeWidth={4} />
            <path d="M -40 -6 Q -36 -46 0 -42 Q 38 -44 40 -8 Q 24 -22 0 -20 Q -22 -22 -40 -6 Z" fill="#2a1d14" />
            <ellipse cx={-13} cy={2} rx={5} ry={6} fill={C.navy} /><ellipse cx={13} cy={2} rx={5} ry={6} fill={C.navy} />
            <path d="M -12 18 Q 0 28 12 18" stroke={C.navy} strokeWidth={4} fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <Sami f={f} x={170} y={970} s={0.46} nod={happy * 0.35} arm={0.2 + grab * 0.5} />
        {[0, 1, 2].map((i) => {
          const p = lerp(f, [tFelt + i * 4, tFelt + 16 + i * 4], [0, 1]);
          return <div key={i} style={{position: 'absolute', left: 230 + i * 50, top: 930 - p * 60, fontSize: 40, color: C.gold, opacity: Math.sin(p * Math.PI), fontFamily: AR}}>✦</div>;
        })}
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBut = wf('reveal', 'لكن');
  const tGame = wf('reveal', 'اللعبة');
  const tSlots = wf('reveal', 'الخانات');
  const tEmpty = wf('reveal', 'الفارغة');
  const tTen = wf('reveal', 'عشر');
  const tBoth = wf('reveal', 'البطاقتين');
  const tGift = wf('reveal', 'الهدية');
  const tSave = wf('reveal', 'توفر');
  const tCup = wf('reveal', 'قهوة');
  const tOne = wf('reveal', 'واحدة');
  const w = 470;
  const xB = 30, xA = 580, yC = 380;
  const flash = Math.max(0, 1 - Math.abs(f - tBut) / 7);
  const cards = pop(f, 0, 12);
  const hl = lerp(f, [tSlots - 4, tSlots + 6], [0, 1]);
  // empty slots fly down into two cup grids (5 x 2)
  const fly = (i: number) => lerp(f, [tEmpty - 4 + i * 1.3, tEmpty + 10 + i * 1.3], [0, 1], inOut);
  const gx = (base: number, i: number) => base + 55 + (4 - (i % 5)) * 90;
  const gy = (i: number) => 840 + Math.floor(i / 5) * 105;
  const eq = pop(f, tBoth - 4, 9);
  const chips = pop(f, tTen - 2, 9);
  const giftHi = pop(f, tGift - 3, 10) * (1 - lerp(f, [tOne + 6, tOne + 20], [0, 0.6]));
  const tryOut = lerp(f, [tSave - 4, tSave + 6, tCup + 2, tCup + 10], [0, 1, 1, 0], inOut);
  const nope = pop(f, tOne - 3, 8);
  const shake = Math.max(0, 1 - Math.abs(f - tOne) / 6) * Math.sin(f * 2.6) * 8;
  const cups = (base: number, card: number, cols: number, startIdx: number) => Array.from({length: 10}, (_, i) => {
    const p = fly(i);
    const [sx, sy] = slotXY(w, cols, startIdx + i);
    const x = lerp(p, [0, 1], [base + sx, gx(base, i)]);
    const y = lerp(p, [0, 1], [yC + sy, gy(i)]) - Math.sin(p * Math.PI) * 80;
    const lift = card === 1 && i === 9 ? tryOut : 0;
    return <CupIcon key={`${card}-${i}`} x={x + lift * 160} y={y - lift * 200} size={lerp(p, [0, 1], [50, 78]) * (1 + lift * 0.8)} color={card === 1 ? '#f0c9a0' : C.gold} o={p > 0.02 ? 1 : 0} />;
  });
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[540, 640]} tint="#2b2a1a" />
      <AbsoluteFill style={{background: C.red, opacity: flash * 0.18}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Head text="هذه هي اللعبة" f={f} at={tGame - 4} y={252} size={76} color={C.gold} />
          <StampCard x={xA} y={yC} w={w} cols={5} kind={kindsA()} s={cards} hl={ONE(10, hl * (1 - fly(9)))} rot={1} />
          <StampCard x={xB} y={yC} w={w} cols={6} kind={kindsB()} hl={[0, 0, ...ONE(10, hl * (1 - fly(9)))]} glow={giftHi} glowColor={C.red} rot={-1 + 4 * giftHi} s={cards * (1 + 0.08 * giftHi)} />
          {cups(xA, 0, 5, 0)}
          {cups(xB, 1, 6, 2)}
          <div style={{position: 'absolute', left: 500, top: 860, width: 80, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 130, lineHeight: 1, color: C.white, scale: String(eq), opacity: Math.min(1, eq * 1.6), textShadow: `0 0 30px ${C.gold}`}}>=</div>
          <Chip x={xB + 235} y={1110} s={chips} v="10" size={78} rot={-4} bg={C.navy3} />
          <Chip x={xA + 235} y={1110} s={chips} v="10" size={78} rot={4} bg={C.navy3} />
          <Check x={xB + 360} y={yC + 40} s={nope} size={100} color={C.red} mark="✕" />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('evidence', 'تجربة');
  const tCafe = wf('evidence', 'مقهى');
  const tFinish = wf('evidence', 'أنهى');
  const tFast = wf('evidence', 'أسرع', 0);
  const tWhenever = wf('evidence', 'وكلما');
  const tNear = wf('evidence', 'اقترب');
  const tFree = wf('evidence', 'المجانية');
  const tBought = wf('evidence', 'اشتروا');
  const tFast2 = wf('evidence', 'أسرع', 1);
  const doc = pop(f, Math.min(tExp, 4) - 4, 10);
  const uni = pop(f, tCafe - 2, 10);
  const lanes = pop(f, tFinish - 8, 10);
  const pB = lerp(f, [tFinish - 2, tFast + 2], [0.2, 1], inOut);
  const pA = lerp(f, [tFinish - 2, tFast + 2], [0, 0.7], inOut);
  const win = pop(f, tFast - 2, 8);
  const part2 = lerp(f, [tWhenever - 6, tWhenever + 8], [0, 1], inOut);
  // purchase timeline: gaps shrink toward the reward
  const gaps = [118, 104, 92, 82, 73, 65, 58, 52, 47];
  const xs: number[] = [];
  gaps.reduce((x, g) => { xs.push(x); return x - g; }, 930);
  xs.push(xs[xs.length - 1] - gaps[gaps.length - 1]);
  const dotAt = (i: number) => lerp(i, [0, 9], [tNear - 2, tBought + 2]);
  const freeCup = pop(f, tFree - 2, 9);
  const fast2 = pop(f, tFast2 - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint="#1f2c22" />
      <Cam d={d} from={1.02} to={1.06}>
        {/* study card */}
        <div style={{position: 'absolute', left: 130, top: 262, width: 820, scale: String(doc), opacity: Math.min(1, doc * 1.6)}}>
          <div style={{background: '#f3efe6', borderRadius: 16, padding: '18px 26px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 20, direction: 'rtl'}}>
            <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy, flex: 1, textAlign: 'center', whiteSpace: 'nowrap'}}>تجربة في مقهى جامعي</div>
            <svg width={80} height={70} viewBox="-40 -35 80 70" style={{scale: String(uni), flex: 'none'}}>
              <path d="M -36 -6 L 0 -30 L 36 -6 Z" fill={C.navy} /><rect x={-30} y={-4} width={60} height={6} fill={C.navy} />
              {[-22, -8, 6, 20].map((x) => <rect key={x} x={x - 3} y={4} width={7} height={22} fill={C.navy} />)}<rect x={-34} y={26} width={68} height={7} fill={C.navy} />
            </svg>
          </div>
        </div>
        {/* race */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part2 * 0.88, translate: `0px ${-part2 * 40}px`}}>
          <Lane y={600} p={pB} gift s={lanes} win={win} />
          <Lane y={790} p={pA} s={lanes} />
          <Label text="أسرع" x={560} w={420} y={470} size={60} color={C.green} s={win} />
          <Check x={60} y={470} s={win} size={84} />
        </div>
        {/* acceleration timeline */}
        <div style={{position: 'absolute', inset: 0, opacity: part2}}>
          <div style={{position: 'absolute', left: 150, width: 800, top: 1040, height: 8, borderRadius: 4, background: '#3a4d61'}} />
          {xs.map((x, i) => {
            const s = pop(f, dotAt(i), 9);
            return <React.Fragment key={i}>
              <div style={{position: 'absolute', left: x - 22, top: 1022, width: 44, height: 44, borderRadius: 22, background: C.gold, border: `4px solid ${C.navy}`, scale: String(s), boxShadow: `0 0 ${14 * s}px ${C.gold}`}} />
              {i > 0 && <div style={{position: 'absolute', left: x + 22, width: Math.max(0, xs[i - 1] - x - 44), top: 1000, height: 6, borderRadius: 3, background: C.white, opacity: 0.5 * s}} />}
            </React.Fragment>;
          })}
          <CupIcon x={110} y={1040} size={110} color={C.gold} s={freeCup} steam={freeCup} f={f} />
          <svg width={W} height={200} style={{position: 'absolute', left: 0, top: 1090, overflow: 'visible', opacity: fast2}}>
            <path d={`M 900 40 L ${lerp(fast2, [0, 1], [900, 260])} 40`} stroke={C.green} strokeWidth={12} strokeLinecap="round" />
            <path d={`M ${lerp(fast2, [0, 1], [900, 260]) + 30} 14 L ${lerp(fast2, [0, 1], [900, 260])} 40 L ${lerp(fast2, [0, 1], [900, 260]) + 30} 66`} stroke={C.green} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <Source text="Kivetz, Urminsky & Zheng · Journal of Marketing Research · 2006" f={f} at={tCafe} y={1290} />
      </Cam>
    </AbsoluteFill>
  );
};

const Fair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tReward = wf('fair', 'المكافأة');
  const tNot = wf('fair', 'ليست');
  const tTrick = wf('fair', 'خدعة');
  const tUseful = wf('fair', 'مفيدة');
  const tIf = wf('fair', 'إذا');
  const tBuy = wf('fair', 'ستشتري');
  const tAny = wf('fair', 'أصلا');
  const cup = pop(f, Math.min(tReward, 3) - 3, 10);
  const ok = pop(f, tTrick - 2, 8);
  const useful = pop(f, tUseful - 2, 9);
  const week = pop(f, tIf - 4, 10);
  const days = 6;
  const dayX = (i: number) => 870 - i * 140;
  return (
    <AbsoluteFill>
      <Cafe f={f} o={0.6} counter={1240} />
      <Cam d={d} from={1.0} to={1.05}>
        <Label text="ليست خدعة" y={280} size={72} color={C.green} s={pop(f, tNot - 2, 10)} />
        <CupIcon x={540} y={590} size={lerp(week, [0, 1], [330, 240])} color={C.gold} s={cup} steam={1} f={f} />
        <div style={{position: 'absolute', left: 540 - 220, top: 590 - 220, width: 440, height: 440, borderRadius: 220, background: `radial-gradient(circle, ${C.gold}44, transparent 70%)`, opacity: useful, scale: String(0.8 + useful * 0.3)}} />
        <Check x={660} y={420} s={ok} size={100} />
        {/* Sami's planned week: coffees he buys anyway get stamped */}
        <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, week * 1.6)}}>
          {Array.from({length: days}).map((_, i) => {
            const st = pop(f, lerp(i, [0, days - 1], [tBuy - 2, tAny + 4]), 9);
            return (
              <div key={i} style={{position: 'absolute', left: dayX(i) - 56, top: 940, width: 112, height: 140, borderRadius: 18, background: '#f3e8cf', border: `4px solid ${C.goldD}`, scale: String(pop(f, tIf - 4 + i * 2, 10)), overflow: 'hidden'}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, background: C.red}} />
                <CupIcon x={56} y={84} size={62} color={C.navy3} />
                <div style={{position: 'absolute', right: -6, top: 30, width: 56, height: 56, borderRadius: 28, background: C.navy3, border: `4px solid ${C.goldD}`, scale: String(st > 0.01 ? 1.6 - 0.6 * st : 0), opacity: Math.min(1, st * 1.8), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <CupIcon x={24} y={24} size={34} color={C.gold} />
                </div>
              </div>
            );
          })}
        </div>
        <Sami f={f} x={880} y={600} s={0.45} flip nod={ok * 0.3} arm={week * 0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDont = wf('payoff', 'تعد');
  const tFull = wf('payoff', 'الممتلئة');
  const tBut = wf('payoff', 'بل');
  const tCount = wf('payoff', 'عد');
  const tLeft = wf('payoff', 'بقي');
  const tYou = wf('payoff', 'عليك');
  const tPay = wf('payoff', 'تدفعه');
  const w = 860;
  const card = pop(f, 0, 12);
  const giftDim = lerp(f, [tFull - 4, tFull + 8], [0, 1], inOut);
  const strike = lerp(f, [tDont, tFull + 4], [0, 1], inOut);
  const nums = Array.from({length: 12}, (_, i) => (i < 2 ? 0 : pop(f, lerp(i, [2, 11], [tCount - 2, tLeft + 6]), 10)));
  const chip = pop(f, tYou - 3, 8);
  const open = lerp(f, [tPay - 6, tPay + 4], [0, 1], inOut);
  const coins = (i: number) => lerp(f, [tPay - 2 + i * 3, tPay + 14 + i * 3], [0, 1], inOut);
  const y = 380;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint="#2a2b1a" />
      <Cam d={d} from={1.02} to={1.07}>
        <StampCard x={110} y={y} w={w} cols={6} kind={kindsB()} giftDim={giftDim} strike={strike} hl={[0, 0, ...ONE(10, lerp(f, [tBut - 2, tCount + 6], [0, 1]))]} num={nums} numFrom={0} s={card * (1 + 0.07 * bump(f, tBut) + 0.05 * bump(f, tDont, 8))} glow={lerp(f, [tBut - 2, tCount + 6], [0, 0.6])} />
        <Chip x={420} y={960} s={chip} v="10" size={130} rot={-4} bg={C.navy3} />
        <Label text="ما بقي" x={540} w={420} y={905} size={68} color={C.gold} s={pop(f, tLeft - 2, 10)} />
        <Wallet x={820} y={1150} w={200} s={pop(f, tYou - 6, 10)} open={open} rot={-6} />
        {[0, 1, 2].map((i) => {
          const p = coins(i);
          return <Coin key={i} x={lerp(p, [0, 1], [820, 330 + i * 90])} y={lerp(p, [0, 1], [1110, 760]) - Math.sin(p * Math.PI) * 140} r={26} o={p > 0.02 && p < 0.98 ? 1 : 0} />;
        })}
        <Sami f={f} x={170} y={980} s={0.42} nod={chip * 0.3} arm={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const w = 600;
  return (
    <AbsoluteFill>
      <Cafe f={f} o={0.7} counter={1180} />
      <Cam d={d} from={1.06} to={1.0}>
        <StampCard x={420} y={600} w={w} cols={6} kind={kindsB()} num={[0, 0, ...ONE(10, 1)]} hl={[0, 0, ...ONE(10, 0.6)]} giftDim={0.6} s={pop(f, 2, 10)} rot={-3} />
        <Wallet x={720} y={1050} w={190} s={pop(f, 6, 10)} />
        <Check x={850} y={960} s={pop(f, tPrice - 4, 9)} size={80} />
        <Sami f={f} x={230} y={800} s={0.58} arm={0.5} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, choice: Choice, reveal: Reveal, evidence: Evidence, fair: Fair, payoff: Payoff, outro: Outro};

export const Ep15Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['ختمان', 'هدية', 'عشر', 'قهوات', 'فارغة', 'اثنتا', 'عشرة', 'اللعبة', 'البطاقتين', 'واحدة', 'أسرع', 'خدعة', 'أصلا', 'الممتلئة', 'بقي']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
