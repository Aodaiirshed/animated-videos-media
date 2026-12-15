import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep16_scenes.json';

// الفخ المالي — EP16 «حجمٌ عائليّ… ومع ذلك دفعَ سامي أكثر» (family size vs unit price / quantity surcharge).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Coin, Label, Chip, Bill, Wallet, Lens, Shelf) from the pilot/EP15; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep16Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- EP16 objects: cheese pack, kitchen scale, shelf label, cart, mini bar chart ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const DEP = 22;

/** Cheese wedge glyph. */
const Wedge: React.FC<{x: number; y: number; size: number; o?: number; s?: number}> = ({x, y, size, o = 1, s = 1}) => (
  <svg width={size} height={size} viewBox="-50 -40 100 80" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size * 0.8, overflow: 'visible', opacity: o, scale: String(s)}}>
    <path d="M -44 30 L 44 30 L 44 -6 Z" fill="#e0a81e" />
    <path d="M -44 30 L 44 -6 L 30 -30 Z" fill={C.gold} />
    <path d="M 44 -6 L 44 30 L 30 6 Z" fill="#c8901a" opacity={0.7} />
    {[[-10, 18, 6], [14, 12, 8], [28, 24, 4], [-28, 24, 4]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#b57d12" />)}
    <circle cx={8} cy={-8} r={5} fill="#d39a1a" />
  </svg>
);

/** One 2.5D cheese box (front + top + side). x,y = bottom-left of the front face. */
const Box: React.FC<{x: number; y: number; w: number; h: number; cut?: 'l' | 'r'}> = ({x, y, w, h, cut}) => (
  <div style={{position: 'absolute', left: x, top: y - h, width: w, height: h}}>
    <svg width={w + DEP} height={h + DEP} style={{position: 'absolute', left: 0, top: -DEP, overflow: 'visible'}}>
      <polygon points={`0,${DEP} ${DEP},0 ${w + DEP},0 ${w},${DEP}`} fill="#fff6e0" />
      <polygon points={`${w},${DEP} ${w + DEP},0 ${w + DEP},${h} ${w},${h + DEP}`} fill={cut === 'l' ? C.gold : '#c9b48a'} />
      <rect x={0} y={DEP} width={w} height={h} rx={6} fill="#f3e8cf" stroke={C.goldD} strokeWidth={4} />
      <rect x={0} y={DEP} width={w} height={h * 0.26} rx={6} fill={C.navy} />
      {cut === 'r' && <rect x={-4} y={DEP} width={10} height={h} fill={C.gold} />}
    </svg>
    <div style={{position: 'absolute', left: 0, width: w, top: 0, height: h * 0.26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.17, color: C.gold, direction: 'rtl'}}>جُبنة</div>
    <Wedge x={w / 2} y={h * 0.62} size={Math.min(w * 0.6, h * 0.62)} />
  </div>
);

/**
 * Cheese pack, positioned by bottom-centre (x,y). Family packs are twice as wide as a small one (same height),
 * so splitting one (split 0..1) shows two halves that each match a small pack.
 */
const Pack: React.FC<{x: number; y: number; unit?: number; h?: number; fam?: boolean; s?: number; o?: number; rot?: number; glow?: number; glowColor?: string; badge?: number; split?: number; lift?: number}> = ({x, y, unit = 180, h = 160, fam = false, s = 1, o = 1, rot = 0, glow = 0, glowColor = C.gold, badge, split = 0, lift = 0}) => {
  const w = fam ? unit * 2 : unit;
  const gap = split * 44;
  const b = badge ?? (fam ? 1 : 0);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h - lift, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`, transformOrigin: '50% 100%',
      filter: glow > 0.02 ? `drop-shadow(0 0 ${36 * glow}px ${glowColor})` : 'drop-shadow(0 22px 22px rgba(0,0,0,0.5))'}}>
      {fam && split > 0.01 ? (
        <>
          <Box x={-gap / 2} y={h} w={unit} h={h} cut="l" />
          <Box x={unit + gap / 2} y={h} w={unit} h={h} cut="r" />
        </>
      ) : (
        <Box x={0} y={h} w={w} h={h} />
      )}
      {fam && b > 0.01 && (
        <div style={{position: 'absolute', left: w * 0.62, top: -h * 0.32, scale: String(b * (1 - split)), opacity: Math.min(1, b * 1.6) * (1 - split), rotate: '8deg'}}>
          <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.26, color: C.navy, background: C.gold, border: `5px solid ${C.white}`, borderRadius: 999, padding: '0 22px', lineHeight: 1.3, direction: 'rtl', boxShadow: '0 10px 20px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>عائليّ</span>
        </div>
      )}
    </div>
  );
};

/** Kitchen scale: platform top at y, LCD shows grams (LTR). */
const Scale: React.FC<{x: number; y: number; w?: number; val: number; s?: number; o?: number; glow?: number; good?: boolean}> = ({x, y, w = 380, val, s = 1, o = 1, glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 150, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transformOrigin: '50% 0'}}>
    <div style={{position: 'absolute', left: -10, right: -10, top: 0, height: 18, borderRadius: 9, background: 'linear-gradient(#cfd6dd,#8a96a3)', boxShadow: '0 6px 10px rgba(0,0,0,0.4)'}} />
    <div style={{position: 'absolute', left: 20, right: 20, top: 18, height: 118, borderRadius: '0 0 30px 30px', background: 'linear-gradient(#3a4d61,#26384a)', border: `4px solid ${C.navy}`}} />
    <div style={{position: 'absolute', left: w / 2 - 110, top: 40, width: 220, height: 74, borderRadius: 12, background: '#0c1a12', border: `4px solid ${glow > 0.05 ? C.gold : '#55606b'}`, boxShadow: glow > 0.05 ? `0 0 ${30 * glow}px ${C.gold}` : undefined,
      display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 900, fontSize: 52, color: '#7dffa8', letterSpacing: 2}}>
      <Ltr>{Math.round(val)} g</Ltr>
    </div>
  </div>
);

/** Shelf-edge price label: big price, small unit-price line (LTR). */
const ShelfLabel: React.FC<{x: number; y: number; w?: number; price: string; unit: string; unitHi?: number; s?: number; o?: number; mark?: number; good?: boolean; rot?: number}> = ({x, y, w = 300, price, unit, unitHi = 0, s = 1, o = 1, mark = 0, good, rot = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 0.62, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`}}>
    <div style={{position: 'absolute', left: 8, top: 10, width: w, height: w * 0.62, borderRadius: 14, background: '#9aa3ad'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: C.white, border: `4px solid ${mark > 0.05 ? (good ? C.green : C.red) : '#c9ced3'}`, overflow: 'hidden', boxShadow: mark > 0.05 ? `0 0 ${30 * mark}px ${good ? C.green : C.red}` : '0 14px 24px rgba(0,0,0,0.45)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: w * 0.42, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.3, color: C.navy}}><Ltr>{price}</Ltr></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: w * 0.2, background: `rgba(245,200,66,${0.15 + 0.85 * unitHi})`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 800, fontSize: w * (0.075 + 0.04 * unitHi), color: C.navy}}><Ltr>{unit}</Ltr></div>
    </div>
  </div>
);

/** Shopping cart (side view), x,y = bottom-centre. */
const Cart: React.FC<{x: number; y: number; s?: number; f: number; roll?: number}> = ({x, y, s = 1, f, roll = 0}) => (
  <svg width={300} height={240} viewBox="-150 -200 300 240" style={{position: 'absolute', left: x - 150 * s, top: y - 200 * s, width: 300 * s, height: 240 * s, overflow: 'visible'}}>
    <path d="M -150 -190 L -110 -190 L -80 -40 L 110 -40" stroke="#b8c2cc" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -118 -160 L 140 -160 L 116 -60 L -92 -60 Z" fill="rgba(184,194,204,0.18)" stroke="#b8c2cc" strokeWidth={8} strokeLinejoin="round" />
    {[-60, -10, 40, 90].map((k) => <line key={k} x1={k} y1={-160} x2={k - 6} y2={-60} stroke="#b8c2cc" strokeWidth={4} />)}
    {[-70, 90].map((k) => <g key={k} transform={`translate(${k} -10) rotate(${roll * 40})`}><circle r={22} fill={C.navy} stroke="#b8c2cc" strokeWidth={6} /><line x1={-14} y1={0} x2={14} y2={0} stroke="#b8c2cc" strokeWidth={4} /></g>)}
  </svg>
);

/** Thought bubble. */
const Bubble: React.FC<{x: number; y: number; w: number; h: number; s: number; children?: React.ReactNode; wob?: number}> = ({x, y, w, h, s, children, wob = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${Math.sin(wob * Math.PI * 4) * 4}deg`, transformOrigin: '30% 100%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: h / 2.2, background: C.white, boxShadow: '0 18px 36px rgba(0,0,0,0.45)'}} />
    <div style={{position: 'absolute', left: w * 0.2, top: h + 8, width: 40, height: 40, borderRadius: 20, background: C.white}} />
    <div style={{position: 'absolute', left: w * 0.12, top: h + 56, width: 22, height: 22, borderRadius: 11, background: C.white}} />
    {children}
  </div>
);

/** Little product glyphs for the evidence chart. */
const Bottle: React.FC<{x: number; y: number; size: number}> = ({x, y, size}) => (
  <svg width={size} height={size} viewBox="-30 -50 60 100" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size}}>
    <rect x={-10} y={-48} width={20} height={12} rx={3} fill={C.red} />
    <path d="M -10 -36 L 10 -36 L 22 -14 L 22 44 Q 22 50 16 50 L -16 50 Q -22 50 -22 44 L -22 -14 Z" fill={C.white} />
    <rect x={-22} y={2} width={44} height={22} fill="#8fd3ff" />
  </svg>
);
const Can: React.FC<{x: number; y: number; size: number}> = ({x, y, size}) => (
  <svg width={size} height={size} viewBox="-30 -50 60 100" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size}}>
    <rect x={-24} y={-36} width={48} height={80} rx={6} fill="#c9d1d9" />
    <rect x={-24} y={-20} width={48} height={46} fill={C.red} />
    <ellipse cx={0} cy={-36} rx={24} ry={7} fill="#e6ebef" />
  </svg>
);

/** One product's three pack sizes with unit-price bars. heights 0..1. */
const BarSet: React.FC<{cx: number; base: number; hs: number[]; grow: number[]; colors: string[]; s: number; icon: React.ReactNode; maxH?: number}> = ({cx, base, hs, grow, colors, s, icon, maxH = 380}) => (
  <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, s * 1.6)}}>
    {hs.map((h, i) => {
      const bx = cx + (1 - i) * 82; // RTL: small on the right, large on the left
      const bh = h * maxH * grow[i];
      return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: bx - 30, width: 60, top: base - bh, height: bh, borderRadius: '12px 12px 0 0', background: colors[i], boxShadow: `0 0 18px ${colors[i]}66`}} />
          <div style={{position: 'absolute', left: bx - (12 + i * 8), top: base + 16, width: 24 + i * 16, height: 18 + i * 12, borderRadius: 5, background: '#f3e8cf', border: `3px solid ${C.goldD}`, scale: String(s)}} />
        </React.Fragment>
      );
    })}
    <div style={{position: 'absolute', left: cx - 130, width: 260, top: base, height: 6, background: '#55606b'}} />
    <div style={{position: 'absolute', left: cx - 50, top: base + 70, width: 100, height: 100, scale: String(s)}}>{icon}</div>
  </div>
);

/* ---------------- scenes ---------------- */
const SHELF_Y = 1000; // scale platform line in the store scenes

const StoreBg: React.FC<{f: number; o?: number}> = ({f, o = 1}) => (
  <AbsoluteFill>
    <Bg f={f} floor={1240} spot={[540, 620]} tint="#22324a" />
    <AbsoluteFill style={{opacity: 0.55 * o}}>
      {[420, 760].map((y, r) => (
        <React.Fragment key={y}>
          {Array.from({length: 7}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: 30 + i * 150 + (r % 2) * 40, top: y - 96, width: 112, height: 96, borderRadius: 8, background: i % 3 === 0 ? '#3a4d61' : i % 3 === 1 ? '#2d4258' : '#45586b', border: `3px solid ${C.navy}`, opacity: 0.6}} />
          ))}
          <Shelf y={y} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(16,24,32,0.55), rgba(16,24,32,0.1) 40%, rgba(16,24,32,0.6))'}} />
  </AbsoluteFill>
);

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFam = wf('hook', 'عائلي');
  const tPaid = wf('hook', 'دفع');
  const tSami = wf('hook', 'سامي');
  const tMore = wf('hook', 'أكثر');
  const famIn = pop(f, -6, 9);
  const badge = pop(f, tFam - 3, 8);
  const shake = bump(f, tFam, 5) * Math.sin(f * 2.6) * 8 + bump(f, 0, 5) * Math.sin(f * 2.6) * 8;
  const sami = pop(f, tPaid - 8, 10);
  const coins = (i: number) => lerp(f, [tPaid - 2 + i * 3, tPaid + 14 + i * 3], [0, 1], inOut);
  const more = pop(f, tMore - 3, 8);
  return (
    <AbsoluteFill>
      <StoreBg f={f} />
      <Cam d={d} from={1.1} to={1.0} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Pack x={330} y={SHELF_Y - 120} unit={200} h={190} fam s={famIn * (1 + 0.08 * bump(f, tFam, 8))} badge={badge} glow={0.35 + 0.35 * badge + 0.1 * Math.sin(f / 5)} rot={lerp(f, [0, 12], [-6, 0], ease)} />
          <Pack x={820} y={SHELF_Y - 120} unit={200} h={190} s={pop(f, -12, 10)} o={0.95} />
          <Sami f={f} x={820} y={SHELF_Y - 40} s={0.5 * sami} surprise={more * 0.8} arm={0.3} />
          {[0, 1, 2, 3].map((i) => {
            const p = coins(i);
            return <Coin key={i} x={lerp(p, [0, 1], [870, 300 + i * 40])} y={lerp(p, [0, 1], [1080, 840 - i * 6]) - Math.sin(p * Math.PI) * 180} r={30} o={p > 0.02 ? 1 : 0} />;
          })}
          {/* red up-arrow: he paid more */}
          <svg width={200} height={260} viewBox="-100 -130 200 260" style={{position: 'absolute', left: 330 - 100, top: 360, scale: String(more), opacity: Math.min(1, more * 1.6), overflow: 'visible', filter: `drop-shadow(0 0 24px ${C.red})`}}>
            <path d="M 0 -120 L 80 -20 L 34 -20 L 34 110 L -34 110 L -34 -20 L -80 -20 Z" fill={C.red} stroke={C.white} strokeWidth={8} strokeLinejoin="round" />
          </svg>
        </div>
      </Cam>
      <AbsoluteFill style={{background: C.red, opacity: bump(f, tMore, 6) * 0.12}} />
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTwo = wf('situation', 'علبتان');
  const tCheese = wf('situation', 'الجبنة');
  const tSmall = wf('situation', 'الصغيرة');
  const tQ = wf('situation', 'ربع');
  const tFive = wf('situation', 'بخمسة');
  const tFam = wf('situation', 'والعائلية');
  const tHalf = wf('situation', 'نصف');
  const t12 = wf('situation', 'باثني');
  const t12b = wf('situation', 'عشر');
  const both = pop(f, tTwo - 4, 10);
  const wedge = bump(f, tCheese + 2, 8);
  const dropS = lerp(f, [tSmall - 4, tSmall + 8], [0, 1], inOut);
  const dropF = lerp(f, [tFam - 4, tFam + 8], [0, 1], inOut);
  const gS = lerp(f, [tQ - 2, tQ + 12], [0, 250], inOut) * (dropS > 0.95 ? 1 : 0);
  const gF = lerp(f, [tHalf - 2, tHalf + 12], [0, 500], inOut) * (dropF > 0.95 ? 1 : 0);
  const focusS = lerp(f, [tSmall - 4, tSmall + 6], [0, 1]) * (1 - lerp(f, [tFam - 4, tFam + 6], [0, 1]));
  const focusF = lerp(f, [tFam - 4, tFam + 6], [0, 1]);
  const xF = 300, xS = 800;
  const top = 640;
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.8} />
      <Cam d={d} from={1.0} to={1.04} y={[0, -10]}>
        <Scale x={xF} y={SHELF_Y} val={gF} s={pop(f, tFam - 8, 10)} glow={bump(f, tHalf + 12, 14)} />
        <Scale x={xS} y={SHELF_Y} val={gS} s={pop(f, tSmall - 8, 10)} glow={bump(f, tQ + 12, 14)} />
        <Pack x={xF} y={lerp(dropF, [0, 1], [top, SHELF_Y])} unit={170} h={170} fam s={both * (1 + 0.05 * wedge)} o={1 - focusS * 0.45} glow={focusF * 0.6} rot={Math.sin(f / 14) * 1.5 * (1 - dropF)} />
        <Pack x={xS} y={lerp(dropS, [0, 1], [top, SHELF_Y])} unit={170} h={170} s={pop(f, tTwo, 10) * (1 + 0.05 * wedge)} o={1 - focusF * 0.45} glow={focusS * 0.6} />
        <Tag v="12" w={250} rot={-6} style={{left: xF - 110, top: 330, scale: String(pop(f, t12 - 2, 9) * (1 + 0.08 * bump(f, t12b, 8)))}} />
        <Tag v="5" w={220} rot={5} style={{left: xS - 95, top: 345, scale: String(pop(f, tFive - 2, 9))}} />
        <Sami f={f} x={555} y={840} s={0.42} nod={wedge * 0.4} surprise={focusF * 0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTake = wf('choice', 'أخذ');
  const tNow = wf('choice', 'فورا');
  const tBig = wf('choice', 'فالأكبر');
  const tAlways = wf('choice', 'دائما');
  const tRight = wf('choice', 'أليس');
  const tSo = wf('choice', 'كذلك');
  const grab = lerp(f, [tTake - 2, tNow + 4], [0, 1], inOut);
  const roll = lerp(f, [tNow, d], [0, 1]);
  const cartX = lerp(roll, [0, 1], [700, 640]);
  const bub = pop(f, tBig - 4, 10);
  const ok = pop(f, tAlways - 2, 8);
  const q = pop(f, tSo - 2, 8);
  const wob = lerp(f, [tRight - 2, tSo + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.7} />
      <Cam d={d} from={1.03} to={1.0}>
        {/* the small pack stays behind on the shelf */}
        <Pack x={250} y={760} unit={150} h={150} o={lerp(grab, [0, 1], [1, 0.5])} />
        <Tag v="5" w={170} rot={5} style={{left: 310, top: 640, opacity: lerp(grab, [0, 1], [1, 0.5])}} />
        <Cart x={cartX} y={1250} s={1.3} f={f} roll={roll * 6} />
        <Pack x={lerp(grab, [0, 1], [430, cartX + 20])} y={lerp(grab, [0, 1], [760, 1100]) - Math.sin(grab * Math.PI) * 160} unit={130} h={130} fam glow={0.4} rot={lerp(grab, [0, 1], [0, -8])} />
        <Sami f={f} x={cartX + 250} y={900} s={0.5} walk={roll > 0.02} flip arm={0.5} nod={ok * 0.3} surprise={q * 0.5} />
        <Bubble x={560} y={300} w={640} h={300} s={bub} wob={wob}>
          <Pack x={200} y={210} unit={95} h={110} fam badge={0} />
          <div style={{position: 'absolute', left: 372, top: 92, fontFamily: AR, fontWeight: 1000, fontSize: 96, color: C.navy, direction: 'ltr'}}><Ltr>{'>'}</Ltr></div>
          <Pack x={480} y={210} unit={95} h={110} />
          <Label text="الأكبر أوفر" x={0} w={640} y={218} size={50} color={C.navy} s={pop(f, tBig + 6, 10)} />
          <div style={{position: 'absolute', left: 520, top: 20}}><Check x={0} y={0} s={ok * (1 - q)} size={90} /></div>
          <div style={{position: 'absolute', left: 520, top: 20}}><Check x={0} y={0} s={q} size={90} color={C.red} mark="؟" /></div>
        </Bubble>
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBut = wf('reveal', 'لكن');
  const tGame = wf('reveal', 'اللعبة');
  const tTwo = wf('reveal', 'علبتان');
  const tSmall = wf('reveal', 'صغيرتان');
  const tHalf = wf('reveal', 'نصف');
  const tKilo = wf('reveal', 'الكيلو');
  const tSame = wf('reveal', 'نفسه');
  const tTen = wf('reveal', 'بعشرة');
  const tPaid = wf('reveal', 'فدفع');
  const tTwo2 = wf('reveal', 'اثنين');
  const tExtra = wf('reveal', 'زيادة');
  const tQty = wf('reveal', 'الكمية');
  const flash = bump(f, tBut, 7);
  const xL = 290, xR = 790, unit = 165, h = 150;
  const scales = pop(f, Math.min(tBut, 6) - 6, 11);
  const big = pop(f, Math.min(tBut, 6) - 2, 11);
  const p1 = lerp(f, [tTwo - 4, tTwo + 8], [0, 1], inOut);
  const p2 = lerp(f, [tSmall - 4, tSmall + 8], [0, 1], inOut);
  const gR = (p1 > 0.95 ? 250 : 0) + (p2 > 0.95 ? 250 : 0);
  const split = lerp(f, [tSame - 6, tSame + 8], [0, 1], inOut);
  const eq = pop(f, tSame - 2, 9);
  const tags5 = [pop(f, tTen - 8, 9), pop(f, tTen - 4, 9)];
  const ten = pop(f, tTen + 4, 9);
  const plus = pop(f, tTwo2 - 3, 8);
  const coin = (i: number) => lerp(f, [tExtra - 2 + i * 4, tExtra + 16 + i * 4], [0, 1], inOut);
  const same = bump(f, tQty + 6, 14);
  const shake = bump(f, tTwo2, 6) * Math.sin(f * 2.6) * 8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 640]} tint="#2b2a1a" />
      <AbsoluteFill style={{background: C.red, opacity: flash * 0.2}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Head text="هذه هي اللعبة" f={f} at={Math.max(1, tGame - 6)} y={252} size={76} color={C.gold} />
          <Scale x={xL} y={SHELF_Y} val={500} s={scales} glow={Math.max(bump(f, tKilo + 4, 14), same)} o={0.85 + 0.15 * eq} />
          <Scale x={xR} y={SHELF_Y} val={gR} s={scales} glow={Math.max(bump(f, tKilo + 4, 14), same)} />
          <Pack x={xL} y={SHELF_Y} unit={unit} h={h} fam s={big} split={split} glow={lerp(f, [tPaid - 4, tPaid + 6], [0, 0.7])} glowColor={C.red} badge={1} />
          <Pack x={xR + unit / 2 + 6} y={lerp(p1, [0, 1], [640, SHELF_Y])} unit={unit} h={h} s={p1 > 0 ? 1 : 0} />
          <Pack x={xR - unit / 2 - 6} y={lerp(p2, [0, 1], [640, SHELF_Y])} unit={unit} h={h} s={p2 > 0 ? 1 : 0} />
          {/* big «=» between the two scales once the halves line up */}
          <div style={{position: 'absolute', left: 500, top: 860, width: 80, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 130, lineHeight: 1, color: C.white, scale: String(eq), opacity: Math.min(1, eq * 1.6), textShadow: `0 0 30px ${C.gold}`, direction: 'ltr'}}>=</div>
          {/* prices: baseline 12 stays visible; 5 + 5 on the small pair */}
          <Tag v="12" w={230} rot={-5} style={{left: xL - 100, top: 470, scale: String(big)}} />
          <Tag v="5" w={170} rot={6} style={{left: xR + 8, top: 560, scale: String(tags5[0])}} />
          <Tag v="5" w={170} rot={-4} style={{left: xR - 190, top: 560, scale: String(tags5[1])}} />
          <Chip x={xR} y={1215} s={ten} v="10" size={78} rot={3} bg={C.green} />
          <Chip x={xL} y={1215} s={big * lerp(f, [0, 10], [0, 1])} v="12" size={78} rot={-3} bg={C.navy3} o={0.6 + 0.4 * plus} />
          <Chip x={xL + 250} y={540} s={plus} v="+2" size={84} rot={10} />
          {[0, 1].map((i) => {
            const p = coin(i);
            return <Coin key={i} x={lerp(p, [0, 1], [xL - 20 + i * 50, xL - 120 + i * 220])} y={lerp(p, [0, 1], [560, 1300]) - Math.sin(p * Math.PI) * 120} r={28} o={p > 0.02 && p < 0.97 ? 1 : 0} />;
          })}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWere = wf('evidence', 'كانت');
  const tPacks = wf('evidence', 'العبوات');
  const tCheap = wf('evidence', 'أرخص');
  const tUsual = wf('evidence', 'عادة');
  const tBut = wf('evidence', 'لكن');
  const tNot = wf('evidence', 'ليس');
  const tAlways = wf('evidence', 'دائما');
  const tEx = wf('evidence', 'الأمثلة');
  const tCheese = wf('evidence', 'الجبن');
  const doc = pop(f, -4, 10);
  const c1 = pop(f, 2, 10), c2 = pop(f, tWere - 2, 10);
  const g1 = [lerp(f, [4, 14], [0, 1], inOut), lerp(f, [8, 18], [0, 1], inOut), lerp(f, [tCheap - 6, tCheap + 4], [0, 1], inOut)];
  const g2 = [lerp(f, [tWere - 2, tWere + 8], [0, 1], inOut), lerp(f, [tPacks - 2, tPacks + 8], [0, 1], inOut), lerp(f, [tCheap - 2, tCheap + 8], [0, 1], inOut)];
  const ok = pop(f, tUsual - 2, 8);
  const c3 = pop(f, tBut - 4, 10);
  const g3 = [lerp(f, [tBut - 2, tBut + 8], [0, 1], inOut), lerp(f, [tNot - 4, tNot + 6], [0, 1], inOut), 1];
  const jump = lerp(f, [tAlways - 6, tAlways + 6], [0.45, 1.05], inOut);
  const bad = pop(f, tAlways + 2, 8);
  const cheese = pop(f, tCheese - 4, 9);
  const exS = pop(f, tEx - 2, 10);
  const base = 1050;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint="#1f2c22" />
      <Cam d={d} from={1.02} to={1.05}>
        {/* heading arrives together with its first chart */}
        <div style={{position: 'absolute', left: 90, top: 262, width: 900, scale: String(doc), opacity: Math.min(1, doc * 1.6)}}>
          <div style={{background: '#f3efe6', borderRadius: 16, padding: '14px 24px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', direction: 'rtl', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy, whiteSpace: 'nowrap'}}>مراجعة هيئة المنافسة البريطانية</div>
        </div>
        <Label text="سعر الغرام حسب حجم العبوة · رسم توضيحي" y={380} size={42} color={C.gold} s={doc} />
        <BarSet cx={850} base={base} hs={[0.75, 0.6, 0.45]} grow={g1} colors={[C.grey, C.grey, C.green]} s={c1} icon={<Bottle x={50} y={50} size={100} />} />
        <BarSet cx={540} base={base} hs={[0.8, 0.62, 0.5]} grow={g2} colors={[C.grey, C.grey, C.green]} s={c2} icon={<Can x={50} y={50} size={100} />} />
        <BarSet cx={230} base={base} hs={[0.6, 0.55, jump]} grow={g3} colors={[C.grey, C.grey, bad > 0.05 ? C.red : C.grey]} s={c3} icon={<Wedge x={50} y={50} size={110} s={0.6 + 0.4 * cheese + 0.2 * bump(f, tCheese + 4, 8)} />} />
        <Check x={790} y={base - 520} s={ok} size={84} />
        <Check x={480} y={base - 560} s={ok} size={84} />
        <Check x={276} y={base - 455} s={bad} size={80} color={C.red} mark="✕" />
        <div style={{position: 'absolute', left: 80, top: base - 470, width: 300, height: 660, borderRadius: 24, border: `5px solid ${C.gold}`, opacity: Math.min(1, cheese * 1.6), scale: String(0.9 + 0.1 * cheese), boxShadow: `0 0 ${30 * cheese}px ${C.gold}`}} />
        <Label text="مثال: الجبن" x={50} w={360} y={base - 540} size={44} color={C.gold} s={exS} />
        <Source text="CMA (UK) · Unit pricing analysis · Jan 2024" f={f} at={4} y={1290} />
      </Cam>
    </AbsoluteFill>
  );
};

const Fair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBig = wf('fair', 'الكبير');
  const tOften = wf('fair', 'غالبا');
  const tDeal = wf('fair', 'صفقة');
  const tBut = wf('fair', 'لكن');
  const tSize = wf('fair', 'الحجم');
  const tAlone = wf('fair', 'وحده');
  const tNot = wf('fair', 'ليس');
  const tProof = wf('fair', 'دليلا');
  const pack = pop(f, -4, 10);
  const ok = pop(f, tDeal - 2, 8);
  const often = pop(f, tOften - 2, 9);
  const turn = lerp(f, [tBut - 4, tBut + 6], [0, 1], inOut);
  const tape = lerp(f, [tSize - 4, tAlone + 4], [0, 1], inOut);
  const q = pop(f, tNot - 2, 8);
  const proof = pop(f, tProof - 2, 9);
  const shrink = 1 - 0.25 * turn;
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.6} />
      <Cam d={d} from={1.0} to={1.05}>
        <Label text="صفقة جيّدة" y={262} size={70} color={C.green} s={ok * (1 - turn)} />
        <Label text="غالبًا" y={350} size={50} color={C.white} s={often * (1 - turn)} />
        <Label text="الحجم وحده" y={262} size={70} color={C.gold} s={turn} />
        <Label text="ليس دليلًا" y={350} size={62} color={C.red} s={proof} />
        <Pack x={540} y={lerp(turn, [0, 1], [980, 900])} unit={230} h={220} fam s={pack * shrink * (1 + 0.05 * bump(f, tBig, 8))} glow={ok * (1 - turn) * 0.8 + q * 0.6} glowColor={q > 0.1 ? C.red : C.green} />
        <Check x={790} y={560} s={ok * (1 - turn)} size={100} />
        {/* measuring tape across the pack: it shows size, not price */}
        <div style={{position: 'absolute', left: 540 - 300, top: 940, width: 600 * tape, height: 54, borderRadius: 8, background: C.gold, border: `4px solid ${C.goldD}`, overflow: 'hidden', boxShadow: '0 10px 20px rgba(0,0,0,0.4)'}}>
          {Array.from({length: 30}).map((_, i) => <div key={i} style={{position: 'absolute', left: i * 20 + 6, top: 0, width: 3, height: i % 5 === 0 ? 30 : 16, background: C.navy}} />)}
        </div>
        <div style={{position: 'absolute', left: 740, top: 580}}><Check x={0} y={0} s={q} size={110} color={C.red} mark="؟" /></div>
        <Sami f={f} x={170} y={880} s={0.45} nod={ok * 0.3} surprise={q * 0.6} arm={turn * 0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLook = wf('payoff', 'انظر');
  const tPrice = wf('payoff', 'السعر');
  const tSmall = wf('payoff', 'الصغير');
  const tLabel = wf('payoff', 'ملصق');
  const tShelf = wf('payoff', 'الرف');
  const tEach = wf('payoff', 'كل');
  const tGram = wf('payoff', 'غرام');
  const tCmp = wf('payoff', 'وقارن');
  const tUnit = wf('payoff', 'بالوحدة');
  const tSame = wf('payoff', 'نفسها');
  const lab = pop(f, -4, 10);
  const lens = lerp(f, [tLook - 4, tSmall + 4], [0, 1], inOut) * (1 - lerp(f, [tCmp - 6, tCmp + 6], [0, 1], inOut));
  const uHiF = lerp(f, [tSmall - 4, tSmall + 6], [0, 1]);
  const shelfGlow = bump(f, tShelf + 2, 10);
  const uHiS = lerp(f, [tEach - 6, tGram], [0, 1]);
  const cmp = lerp(f, [tCmp - 4, tCmp + 10], [0, 1], inOut);
  const good = pop(f, tUnit + 2, 8), bad = pop(f, tSame - 2, 8);
  const xF = lerp(cmp, [0, 1], [320, 300]), xS = lerp(cmp, [0, 1], [790, 780]);
  const yL = lerp(cmp, [0, 1], [860, 700]);
  const wL = lerp(cmp, [0, 1], [380, 420]);
  return (
    <AbsoluteFill>
      <StoreBg f={f} o={0.6} />
      <Cam d={d} from={1.0} to={1.04}>
        <Head text="سعر الوحدة" f={f} at={Math.max(1, tPrice - 4)} y={262} size={72} color={C.gold} />
        <Pack x={xF} y={yL - 60} unit={110} h={110} fam s={lab} badge={0.8} />
        <Pack x={xS} y={yL - 60} unit={110} h={110} s={lab} />
        {/* shelf edge */}
        <div style={{position: 'absolute', left: 20, right: 20, top: yL - 50, height: 30, borderRadius: 6, background: 'linear-gradient(#8a96a3,#56626e)', boxShadow: shelfGlow > 0.05 ? `0 0 ${30 * shelfGlow}px ${C.gold}` : undefined}} />
        <ShelfLabel x={xF} y={yL} w={wL} price="12" unit="2.40 / 100 g" unitHi={Math.max(uHiF, uHiS)} s={lab} mark={bad} good={false} />
        <ShelfLabel x={xS} y={yL} w={wL} price="5" unit="2.00 / 100 g" unitHi={uHiS} s={lab} mark={good} good />
        <Lens x={lerp(lens, [0, 1], [900, xF + 60])} y={lerp(lens, [0, 1], [1250, yL + wL * 0.52])} r={120} o={Math.min(1, lens * 2)}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 38, color: C.navy, background: C.white}}><div style={{position: 'absolute', inset: 0, background: `rgba(245,200,66,${0.7 * uHiF})`}} /><Ltr style={{position: 'relative'}}>2.40/100g</Ltr></div>
        </Lens>
        <Check x={xS + wL / 2 - 40} y={yL - 40} s={good} size={90} />
        <Check x={xF + wL / 2 - 40} y={yL - 40} s={bad} size={90} color={C.red} mark="✕" />
        <Label text="الوحدة نفسها" y={yL + wL * 0.62 + 50} size={54} color={C.gold} s={pop(f, tUnit - 2, 10)} />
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
        <Pack x={350} y={900} unit={130} h={130} fam s={pop(f, 2, 10)} badge={0.8} />
        <Pack x={780} y={900} unit={130} h={130} s={pop(f, 4, 10)} />
        <ShelfLabel x={350} y={950} w={300} price="12" unit="2.40 / 100 g" unitHi={1} s={pop(f, 6, 10)} mark={0.6} good={false} />
        <ShelfLabel x={780} y={950} w={300} price="5" unit="2.00 / 100 g" unitHi={1} s={pop(f, 8, 10)} mark={0.6} good />
        <Sami f={f} x={565} y={930} s={0.36} arm={0.4} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
        <Check x={890} y={860} s={pop(f, tPrice - 4, 9)} size={80} />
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

export const Ep16Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['عائلي', 'أكثر', 'بخمسة', 'عشر', 'دائما', 'اللعبة', 'بعشرة', 'اثنين', 'زيادة', 'نفسها', 'الجبن', 'دليلا', 'الصغير', 'مئة', 'بالوحدة']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
