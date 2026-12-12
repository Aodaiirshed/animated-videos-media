import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt13s_scenes.json';

// الفخ المالي — EP13 «بطاقة هدية بمئة… فلماذا دفع سامي أربعين من جيبه؟» (gift cards & mental accounting).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Coin, Lens, Label, Shelf) from the approved pilot; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep13Frames = Math.ceil(timing.duration * FPS);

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


/* ---------- gift-card object family: card, wallet, banknotes, charger, headphones, jars ---------- */
const roll = (f: number, at: number, a: number, b: number, len = 14) => Math.round(lerp(f, [at, at + len], [a, b], inOut));

/** 2.5D gift card with thickness, ribbon and bow. Value digits LTR. */
const GiftCard: React.FC<{v?: string | number; x: number; y: number; w?: number; rot?: number; s?: number; tilt?: number; glow?: number; glowColor?: string; o?: number; color?: string; shop?: boolean}> = ({v = 100, x, y, w = 620, rot = 0, s = 1, tilt = 0, glow = 0, glowColor = C.gold, o = 1, color = C.gold, shop = true}) => {
  const h = w * 0.62;
  const edge = color === C.gold ? C.goldD : '#9aa6b2';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transform: `perspective(1400px) rotateY(${tilt}deg)`,
      filter: glow ? `drop-shadow(0 0 ${40 * glow}px ${glowColor})` : 'drop-shadow(0 26px 30px rgba(0,0,0,0.5))'}}>
      <div style={{position: 'absolute', left: 14, top: 16, width: w, height: h, borderRadius: w * 0.06, background: edge}} />
      <div style={{position: 'absolute', left: 7, top: 8, width: w, height: h, borderRadius: w * 0.06, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: w * 0.06, background: `linear-gradient(135deg, ${color} 0%, ${color} 55%, ${color === C.gold ? '#ffe08a' : '#ffffff'} 75%, ${color} 100%)`, overflow: 'hidden'}}>
        {/* ribbon */}
        <div style={{position: 'absolute', left: w * 0.16, top: 0, width: w * 0.09, height: h, background: C.red}} />
        <div style={{position: 'absolute', left: 0, top: h * 0.2, width: w, height: h * 0.11, background: C.red}} />
        {/* shop glyph (store-only card) */}
        {shop && (
          <svg width={w * 0.2} height={w * 0.16} viewBox="0 0 50 40" style={{position: 'absolute', right: w * 0.05, top: h * 0.05, width: w * 0.12, height: w * 0.1, opacity: 0.55}}>
            <path d="M 4 14 L 10 3 L 40 3 L 46 14 Z" fill={C.navy} />
            <rect x={7} y={16} width={36} height={22} fill={C.navy} />
            <rect x={20} y={24} width={10} height={14} fill={color} />
          </svg>
        )}
        <div style={{position: 'absolute', left: w * 0.3, right: w * 0.04, top: h * 0.33, height: h * 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.48, color: C.navy, lineHeight: 1}}>{v}</div>
      </div>
      {/* bow */}
      <svg width={w * 0.34} height={w * 0.22} viewBox="-50 -30 100 60" style={{position: 'absolute', left: w * 0.205 - w * 0.17, top: h * 0.255 - w * 0.11, overflow: 'visible'}}>
        <path d="M 0 0 C -30 -34 -52 -10 -34 6 C -24 14 -10 8 0 0 Z" fill={C.red} stroke={C.redD} strokeWidth={3} />
        <path d="M 0 0 C 30 -34 52 -10 34 6 C 24 14 10 8 0 0 Z" fill={C.red} stroke={C.redD} strokeWidth={3} />
        <path d="M 0 0 L -14 28 M 0 0 L 14 28" stroke={C.red} strokeWidth={8} />
        <circle r={9} fill={C.redD} />
      </svg>
    </div>
  );
};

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
const Charger: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <svg width={160} height={220} viewBox="-80 -110 160 220" style={{position: 'absolute', left: x - 80 * s, top: y - 110 * s, width: 160 * s, height: 220 * s, rotate: `${rot}deg`, opacity: o, overflow: 'visible'}}>
    <rect x={-46} y={-80} width={92} height={96} rx={18} fill="#e9edf1" stroke="#9aa6b2" strokeWidth={5} />
    <rect x={-22} y={-106} width={10} height={28} rx={3} fill="#9aa6b2" />
    <rect x={12} y={-106} width={10} height={28} rx={3} fill="#9aa6b2" />
    <path d="M 0 16 C 0 60 -50 50 -40 90 C -34 108 10 104 20 96" stroke="#e9edf1" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -6 -50 L 8 -50 L -2 -26 L 10 -26 L -10 6 L -4 -18 L -14 -18 Z" fill={C.gold} />
  </svg>
);

/** Over-ear headphones (the treat). */
const Headphones: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number}> = ({x, y, s = 1, rot = 0, o = 1, glow = 0}) => (
  <svg width={300} height={280} viewBox="-150 -140 300 280" style={{position: 'absolute', left: x - 150 * s, top: y - 140 * s, width: 300 * s, height: 280 * s, rotate: `${rot}deg`, opacity: o, overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${C.gold})` : 'drop-shadow(0 18px 18px rgba(0,0,0,0.5))'}}>
    <path d="M -104 40 C -110 -120 110 -120 104 40" stroke="#1d2530" strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d="M -104 40 C -110 -120 110 -120 104 40" stroke={C.red} strokeWidth={12} fill="none" strokeLinecap="round" />
    {[-1, 1].map((k) => (
      <g key={k} transform={`translate(${k * 104} 60)`}>
        <rect x={-38} y={-62} width={76} height={124} rx={34} fill="#1d2530" />
        <rect x={-28} y={-52} width={56} height={104} rx={26} fill={C.red} />
        <ellipse cx={0} cy={0} rx={14} ry={30} fill={C.gold} opacity={0.9} />
      </g>
    ))}
  </svg>
);

/** Glass jar = a mental account; fill 0..1 with coins. Label is Arabic only (no digits). */
const Jar: React.FC<{x: number; y: number; fill: number; label: string; color?: string; s?: number; hi?: number}> = ({x, y, fill, label, color = C.gold, s = 1, hi = 0}) => {
  const w = 260, h = 330;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
      <div style={{position: 'absolute', left: 30, right: 30, top: 0, height: 34, borderRadius: 10, background: '#8a96a3', border: '4px solid #56626e'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, bottom: 0, borderRadius: '40px 40px 50px 50px', background: 'rgba(245,245,245,0.10)', border: `5px solid ${hi > 0.5 ? color : 'rgba(245,245,245,0.55)'}`, overflow: 'hidden', boxShadow: hi ? `0 0 ${40 * hi}px ${color}` : 'none'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: `repeating-linear-gradient(0deg, ${C.gold} 0 22px, ${C.goldD} 22px 28px)`}} />
        <div style={{position: 'absolute', left: 22, top: 20, width: 18, height: 200, borderRadius: 9, background: 'rgba(255,255,255,0.25)'}} />
      </div>
      <div style={{position: 'absolute', left: -60, right: -60, top: h + 14, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: hi > 0.5 ? color : C.white, textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>{label}</div>
    </div>
  );
};

/** Shopping cart outline; children float inside. */
const Cart: React.FC<{x: number; y: number; s?: number; color?: string; children?: React.ReactNode}> = ({x, y, s = 1, color = C.white, children}) => (
  <div style={{position: 'absolute', left: x - 170, top: y - 150, width: 340, height: 300, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
    <svg width={340} height={300} viewBox="0 0 340 300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d="M 10 40 L 60 40 L 90 220 L 290 220 L 320 90 L 70 90" stroke={color} strokeWidth={12} fill="rgba(245,245,245,0.06)" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={115} cy={262} r={20} fill={color} />
      <circle cx={265} cy={262} r={20} fill={color} />
    </svg>
  </div>
);

/** Small treat icons for the evidence carts. */
const Gamepad: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={150} height={100} viewBox="-75 -50 150 100" style={{position: 'absolute', left: x - 75 * s, top: y - 50 * s, width: 150 * s, height: 100 * s, overflow: 'visible'}}>
    <path d="M -60 -20 Q -70 40 -45 42 Q -30 44 -20 20 L 20 20 Q 30 44 45 42 Q 70 40 60 -20 Q 55 -38 30 -36 L -30 -36 Q -55 -38 -60 -20 Z" fill="#6a5acd" stroke="#2b2466" strokeWidth={4} />
    <rect x={-44} y={-14} width={26} height={8} fill={C.white} /><rect x={-35} y={-23} width={8} height={26} fill={C.white} />
    <circle cx={32} cy={-16} r={7} fill={C.gold} /><circle cx={44} cy={-4} r={7} fill={C.red} />
  </svg>
);
const Cake: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={130} height={120} viewBox="-65 -60 130 120" style={{position: 'absolute', left: x - 65 * s, top: y - 60 * s, width: 130 * s, height: 120 * s, overflow: 'visible'}}>
    <rect x={-50} y={-6} width={100} height={56} rx={10} fill="#f2a7c3" stroke="#a24d72" strokeWidth={4} />
    <path d="M -50 4 Q -38 18 -26 4 Q -14 18 -2 4 Q 10 18 22 4 Q 34 18 50 4 L 50 -6 L -50 -6 Z" fill={C.white} />
    <rect x={-4} y={-40} width={8} height={34} fill={C.gold} /><path d="M 0 -58 Q 9 -46 0 -40 Q -9 -46 0 -58 Z" fill={C.red} />
  </svg>
);
const Bread: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={140} height={90} viewBox="-70 -45 140 90" style={{position: 'absolute', left: x - 70 * s, top: y - 45 * s, width: 140 * s, height: 90 * s, overflow: 'visible'}}>
    <path d="M -60 30 L -60 -6 Q -60 -40 0 -40 Q 60 -40 60 -6 L 60 30 Z" fill="#d79a52" stroke="#8a5a26" strokeWidth={4} />
    {[-30, 0, 30].map((k) => <path key={k} d={`M ${k - 10} -22 L ${k + 10} -6`} stroke="#8a5a26" strokeWidth={5} strokeLinecap="round" />)}
  </svg>
);
const Soap: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={90} height={140} viewBox="-45 -70 90 140" style={{position: 'absolute', left: x - 45 * s, top: y - 70 * s, width: 90 * s, height: 140 * s, overflow: 'visible'}}>
    <rect x={-32} y={-30} width={64} height={96} rx={16} fill="#7fc8e8" stroke="#3b7d9b" strokeWidth={4} />
    <rect x={-10} y={-58} width={20} height={30} fill="#3b7d9b" /><rect x={-10} y={-66} width={34} height={12} rx={4} fill="#3b7d9b" />
  </svg>
);

/** Store front glyph with a sign (Arabic word only). */
const ShopFront: React.FC<{x: number; y: number; w?: number; s?: number; sign?: string; glow?: number}> = ({x, y, w = 560, s = 1, sign = 'إلكترونيات', glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 0.62, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: -20, right: -20, top: 0, height: w * 0.13, borderRadius: 14, background: C.navy3, border: `4px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.075, color: C.gold, textShadow: `0 0 ${10 + glow * 30}px ${C.gold}`}}>{sign}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.13, height: w * 0.08, background: `repeating-linear-gradient(90deg, ${C.red} 0 ${w / 10}px, ${C.white} ${w / 10}px ${w / 5}px)`, clipPath: 'polygon(0 0,100% 0,100% 60%,95% 100%,90% 60%,85% 100%,80% 60%,75% 100%,70% 60%,65% 100%,60% 60%,55% 100%,50% 60%,45% 100%,40% 60%,35% 100%,30% 60%,25% 100%,20% 60%,15% 100%,10% 60%,5% 100%,0 60%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.21, bottom: 0, background: 'rgba(27,40,54,0.92)', border: `4px solid ${C.navy3}`}} />
  </div>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWhy = wf('hook', 'فلماذا');
  const tPaid = wf('hook', 'دفع');
  const t40 = wf('hook', 'أربعين');
  const tPocket = wf('hook', 'جيبه');
  const wal = pop(f, tWhy - 2, 10);
  const open = lerp(f, [tPaid - 2, tPaid + 8], [0, 1], inOut);
  const chip = pop(f, t40 - 3, 7);
  const shake = Math.max(0, 1 - Math.abs(f - t40) / 6) * Math.sin(f * 2.4) * 10;
  const fly = lerp(f, [t40 - 2, tPocket + 14], [0, 1]);
  const q = pop(f, tPocket - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 620]} tint="#2b2540" />
      <Cam d={d} from={1.16} to={1.02} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px ${shake * 0.4}px`}}>
          <GiftCard x={540} y={600} w={720} rot={-6 + Math.sin(f / 11) * 1.5} tilt={Math.sin(f / 16) * 12} glow={0.7} s={1 - wal * 0.1} />
          {/* bills leave the wallet, toward the card */}
          {[0, 1, 2, 3].map((i) => {
            const p = Math.max(0, Math.min(1, fly * 1.6 - i * 0.18));
            return <Bill key={i} x={lerp(p, [0, 1], [760, 520 - i * 60])} y={lerp(p, [0, 1], [1010, 820 - i * 26])} w={170} rot={p * (40 - i * 25)} o={p > 0.02 ? 1 - Math.max(0, p - 0.85) * 6 : 0} />;
          })}
          <Wallet x={760} y={1030} w={270} s={wal} open={open} rot={-6} />
          <Chip x={790} y={880} s={chip} v="−40" size={96} rot={-8} />
          <Sami f={f} x={260} y={900} s={0.6} surprise={0.2 + chip * 0.8} arm={wal * 0.25} />
          <div style={{position: 'absolute', left: 430, top: 930, fontFamily: AR, fontWeight: 1000, fontSize: 200, color: C.gold, scale: String(q), opacity: Math.min(1, q * 1.5), textShadow: `0 0 40px ${C.gold}`, lineHeight: 1, rotate: '-10deg'}}>؟</div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNeed = wf('situation', 'يحتاج');
  const t30 = wf('situation', 'بثلاثين');
  const tOnly = wf('situation', 'فقط');
  const tBut = wf('situation', 'لكن');
  const tShop = wf('situation', 'محل');
  const tOut = wf('situation', 'خرج');
  const tHp = wf('situation', 'بسماعات');
  const t140 = wf('situation', 'بمئة');
  const bubble = pop(f, tNeed - 4, 10);
  const tag30 = pop(f, t30 - 3, 9);
  const only = pop(f, tOnly - 2, 9);
  const pan = lerp(f, [0, tShop + 6], [0.45, 1], inOut);
  const shop = Math.max(0.85, pop(f, tShop - 4, 11));
  const grab = pop(f, tHp - 4, 9);
  const tag140 = pop(f, t140 - 4, 8);
  const walkOut = lerp(f, [tOut - 4, tHp + 4], [0, 1], inOut);
  const fadeNeed = lerp(f, [tHp, tHp + 10], [1, 0.25]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1210} spot={[540, 640]} tint="#1d2c3e" />
      <Cam d={d} from={1.0} to={1.06}>
        {/* the store slides in from the left as the camera pans */}
        <div style={{position: 'absolute', inset: 0, translate: `${(1 - pan) * -300}px 0px`, opacity: 0.4 + pan * 0.6}}>
          <ShopFront x={420} y={300} w={640} s={shop} glow={shop} />
          <Shelf y={620} x={130} w={590} />
          <Shelf y={860} x={130} w={590} />
          <Headphones x={260} y={560} s={0.5 * (1 - grab)} />
          <Gamepad x={430} y={575} s={0.8} />
          <Headphones x={600} y={560} s={0.5} />
          <Charger x={250} y={790} s={0.55} />
          <Gamepad x={430} y={815} s={0.8} />
          <Charger x={600} y={790} s={0.55} />
        </div>
        {/* thought bubble: what he needs */}
        <div style={{position: 'absolute', left: 560, top: 300, width: 440, height: 380, scale: String(bubble), opacity: Math.min(1, bubble * 1.6) * fadeNeed, translate: `${pan * 40}px ${pan * -10}px`}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 200, background: C.white, boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}} />
          <div style={{position: 'absolute', left: 120, top: 390, width: 50, height: 50, borderRadius: 25, background: C.white}} />
          <div style={{position: 'absolute', left: 90, top: 450, width: 26, height: 26, borderRadius: 13, background: C.white}} />
          <Charger x={150} y={190} s={0.95} />
          <Tag v="30" w={190} style={{left: 220, top: 130, scale: String(tag30), opacity: Math.min(1, tag30 * 1.6)}} rot={-8} />
          <Check x={300} y={260} s={only} size={90} />
        </div>
        {/* Sami with the treat */}
        <Headphones x={lerp(walkOut, [0, 1], [260, 830])} y={lerp(walkOut, [0, 1], [560, 870])} s={0.5 + grab * 0.35} rot={walkOut * -12} glow={tag140} o={grab} />
        <Tag v="140" w={280} style={{left: 770, top: 1060, scale: String(tag140), opacity: Math.min(1, tag140 * 1.6)}} rot={6} color={C.red} edge={C.redD} ink={C.white} />
        <Sami f={f} x={lerp(walkOut, [0, 1], [870, 700])} y={830} s={0.62} walk={walkOut > 0.02 && walkOut < 0.98} flip={walkOut < 0.5} arm={grab * 0.6} surprise={only * 0.2} nod={bubble * 0.25} />
      </Cam>
    </AbsoluteFill>
  );
};

const Checkout: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCard = wf('checkout', 'البطاقة');
  const tPaid = wf('checkout', 'دفعت');
  const t100 = wf('checkout', 'المئة');
  const tRest = wf('checkout', 'والباقي');
  const tPocket = wf('checkout', 'جيبه');
  const term = pop(f, Math.min(tCard, 4) - 4, 12);
  const insert = lerp(f, [tPaid - 6, t100 + 2], [0, 1], inOut);
  const row1 = pop(f, 2, 10);
  const row2 = pop(f, t100 - 2, 9);
  const rest = pop(f, tRest - 2, 8);
  const open = lerp(f, [tPocket - 6, tPocket + 4], [0, 1], inOut);
  const coins = lerp(f, [tPocket - 2, d], [0, 1]);
  const shake = Math.max(0, 1 - Math.abs(f - tRest) / 7) * Math.sin(f * 2.2) * 10;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2a2030" />
      <Cam d={d} from={1.02} to={1.1} origin="50% 55%">
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* receipt (rows: label right, LTR number left) */}
          <div style={{position: 'absolute', left: 120, top: lerp(term, [0, 1], [500, 270]), width: 560, height: 470, background: '#f3efe6', borderRadius: '10px 10px 0 0', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', opacity: Math.min(1, term * 1.6),
            clipPath: 'polygon(0 0,100% 0,100% 96%,95% 100%,90% 96%,85% 100%,80% 96%,75% 100%,70% 96%,65% 100%,60% 96%,55% 100%,50% 96%,45% 100%,40% 96%,35% 100%,30% 96%,25% 100%,20% 96%,15% 100%,10% 96%,5% 100%,0 96%)'}}>
            <Headphones x={280} y={80} s={0.42} />
            <div style={{position: 'absolute', left: 30, right: 30, top: 160, height: 4, background: '#c9c2b2'}} />
            <Row label="السماعات" v={140} y={180} w={560} color={C.navy} s={row1} />
            <Row label="البطاقة" v="−100" y={260} w={560} color="#2e7d4f" s={row2} />
            <div style={{position: 'absolute', left: 30, right: 30, top: 345, height: 4, background: '#c9c2b2', opacity: rest}} />
            <Row label="الباقي" v={40} y={365} w={560} size={58} bold color={C.red} s={rest} />
          </div>
          {/* card terminal */}
          <div style={{position: 'absolute', left: 700, top: lerp(term, [0, 1], [900, 560]), width: 260, height: 420, borderRadius: 34, background: '#1d2530', border: `5px solid ${C.navy3}`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)', opacity: Math.min(1, term * 1.6)}}>
            <div style={{position: 'absolute', left: 24, right: 24, top: 24, height: 120, borderRadius: 14, background: row2 > 0.5 ? '#2e9e5b' : '#2b4157', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 70}}>{row2 > 0.5 ? '✓' : ''}</div>
            {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 34 + (i % 3) * 66, top: 172 + Math.floor(i / 3) * 62, width: 52, height: 44, borderRadius: 10, background: '#2d3a48'}} />)}
            <div style={{position: 'absolute', left: 40, right: 40, top: -14, height: 18, borderRadius: 9, background: '#05080c'}} />
          </div>
          <GiftCard x={830} y={lerp(insert, [0, 1], [380, 520])} w={250} rot={lerp(insert, [0, 1], [-14, 0])} s={term} o={1 - lerp(insert, [0.85, 1], [0, 1])} />
          {/* wallet pays the rest */}
          <Wallet x={330} y={1060} w={230} s={pop(f, tRest - 6, 10)} open={open} />
          {[0, 1, 2, 3, 4].map((i) => {
            const p = Math.max(0, Math.min(1, coins * 2 - i * 0.2));
            return <Coin key={i} x={lerp(p, [0, 1], [330, 520 + i * 22])} y={lerp(p, [0, 0.5, 1], [1020, 860 - i * 10, 720 + i * 18])} r={26} o={p > 0.02 ? 1 - Math.max(0, p - 0.85) * 6 : 0} />;
          })}
          <Sami f={f} x={140} y={860} s={0.55} surprise={rest} />
        </div>
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 40%, ${C.red}55)`, opacity: rest * 0.6 * Math.max(0.35, 1 - (f - tRest) / 30)}} />
    </AbsoluteFill>
  );
};

/** Row for the receipt: Arabic label right, LTR number left. */
const Row: React.FC<{label: string; v: string | number; y: number; s?: number; color?: string; size?: number; bold?: boolean; w?: number}> = ({label, v, y, s = 1, color = C.white, size = 46, bold, w = 520}) => (
  <div style={{position: 'absolute', left: 40, width: w - 80, top: y, height: size * 1.5, opacity: Math.min(1, s * 1.6), translate: `${(1 - Math.min(1, s)) * 80}px 0px`}}>
    <div style={{position: 'absolute', right: 0, top: 0, direction: 'rtl', fontFamily: AR, fontWeight: bold ? 1000 : 800, fontSize: size, color, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{label}</div>
    <div style={{position: 'absolute', left: 0, top: 0, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: size * (bold ? 1.15 : 1), color, lineHeight: 1.3}}>{v}</div>
  </div>
);

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tGift = wf('reveal', 'هدية');
  const tReal = wf('reveal', 'حقيقية');
  const tBut = wf('reveal', 'لكننا');
  const tMoney = wf('reveal', 'مالها');
  const tSep = wf('reveal', 'منفصل');
  const tMind = wf('reveal', 'عقولنا');
  const tFun = wf('reveal', 'للمتعة');
  const card = pop(f, 0, 12);
  const real = pop(f, tReal - 3, 9);
  const shrink = lerp(f, [tBut - 4, tMoney + 2], [0, 1], inOut);
  const jars = pop(f, tMoney - 6, 11);
  const flow = lerp(f, [tMoney, tSep + 10], [0, 1], inOut);
  const wall = pop(f, tSep - 2, 7);
  const mind = lerp(f, [tMind - 8, tMind + 10], [0, 1], inOut);
  const fun = pop(f, tFun - 3, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 640]} tint="#2b2a1a" />
      <Cam d={d} from={1.04} to={1.0}>
        <Head text="هذه هي اللعبة" f={f} at={tGame - 4} y={255} size={78} color={C.gold} />
        {/* the card: a real gift (check), then moves above the jars */}
        <GiftCard x={lerp(shrink, [0, 1], [540, 760])} y={lerp(shrink, [0, 1], [640, 470])} w={lerp(shrink, [0, 1], [600, 280])} s={card} glow={real * 0.8} glowColor={C.green} tilt={Math.sin(f / 15) * 10} />
        <Check x={lerp(shrink, [0, 1], [760, 860])} y={lerp(shrink, [0, 1], [420, 360])} s={real * (1 - shrink * 0.4)} size={110} />
        <Label text="هديةٌ حقيقية" y={900} s={pop(f, tGift - 3, 10) * (1 - shrink)} color={C.green} size={64} />
        {/* the mind: head outline drawn around two jars */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, mind * 1.5)}}>
          <path d="M 540 560 C 260 560 150 760 170 940 C 180 1040 230 1090 250 1150 L 250 1290 L 820 1290 L 820 1180 C 900 1170 920 1120 900 1060 L 940 1010 C 950 990 930 970 910 960 C 930 780 820 560 540 560 Z"
            stroke={C.gold} strokeWidth={8} fill="rgba(245,200,66,0.05)" strokeDasharray="3200" strokeDashoffset={3200 * (1 - mind)} strokeLinejoin="round" />
        </svg>
        <Jar x={390} y={880} fill={0.55} label="مالي" s={jars} color={C.white} />
        <Jar x={690} y={880} fill={flow * 0.8} label="للمتعة" s={jars} hi={fun} />
        {/* the separating wall */}
        <div style={{position: 'absolute', left: 532, top: lerp(wall, [0, 1], [640, 700]), width: 16, height: 400, borderRadius: 8, background: C.red, opacity: Math.min(1, wall * 1.6), boxShadow: `0 0 24px ${C.red}`}} />
        {/* coins from the card into the fun jar */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = Math.max(0, Math.min(1, flow * 1.8 - i * 0.15));
          return <Coin key={i} x={lerp(p, [0, 1], [760, 690 + (i % 3 - 1) * 40])} y={lerp(p, [0, 1], [520, 900])} r={22} o={p > 0.02 && p < 0.98 ? 1 : 0} />;
        })}
        <Headphones x={690} y={700} s={0.45 * fun} glow={fun} o={Math.min(1, fun * 1.6)} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2, r = 60 + Math.max(0, f - tFun) * 6;
          return <div key={i} style={{position: 'absolute', left: 690 + Math.cos(a) * r, top: 880 + Math.sin(a) * r, width: 14, height: 14, borderRadius: 7, background: C.gold, opacity: fun * Math.max(0, 1 - Math.max(0, f - tFun) / 20)}} />;
        })}
        <Sami f={f} x={140} y={1000} s={0.42} nod={real * 0.3} surprise={wall * 0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStud = wf('evidence', 'دراسات');
  const tSpent = wf('evidence', 'صرف');
  const tCards = wf('evidence', 'بطاقات');
  const tLux = wf('evidence', 'الكماليات');
  const tMore = wf('evidence', 'أكثر');
  const tCash = wf('evidence', 'النقد');
  const tWho = wf('evidence', 'ومن');
  const tOne = wf('evidence', 'محل');
  const tLean = wf('evidence', 'مال');
  const tLike = wf('evidence', 'يشبه');
  const tShop = wf('evidence', 'المحل');
  const part2 = lerp(f, [tWho - 8, tWho + 6], [0, 1], inOut);
  const carts = pop(f, Math.min(tStud, 14) - 4, 11);
  const fillCard = lerp(f, [tLux - 6, tMore + 6], [0, 1], inOut);
  const fillCash = lerp(f, [tCash - 8, tCash + 6], [0, 1], inOut);
  const more = pop(f, tMore - 2, 8);
  const cardIn = pop(f, 2, 10);
  const cashIn = pop(f, 6, 10);
  const one = pop(f, tOne - 4, 10);
  const lean = lerp(f, [tLean - 4, tShop + 4], [0, 1], inOut);
  const like = pop(f, tLike - 3, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 620]} tint="#1d2c3e" />
      <Cam d={d} from={1.05} to={1.0}>
        {/* part 1: gift card cart vs cash cart */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part2, translate: `0px ${-part2 * 80}px`}}>
          <GiftCard x={780} y={400} w={300} s={cardIn} rot={-6} />
          <div style={{position: 'absolute', left: 140, top: 340, scale: String(cashIn), opacity: Math.min(1, cashIn * 1.6)}}>
            {[0, 1, 2].map((i) => <Bill key={i} x={160} y={60 - i * 16} w={260} rot={-4 + i * 4} />)}
          </div>
          <Label text="بطاقة هدية" x={600} w={360} y={520} s={cardIn} color={C.gold} size={46} />
          <Label text="نقد" x={120} w={360} y={520} s={cashIn} size={46} />
          <Cart x={780} y={840} s={carts} color={C.gold}><div style={{position: 'absolute', inset: 0, opacity: fillCard > 0.03 ? 1 : 0}}>
            <Headphones x={130} y={130 - (1 - fillCard) * 180} s={0.42} o={fillCard > 0.05 ? 1 : 0} />
            <Gamepad x={230} y={150 - Math.max(0, 1 - fillCard * 1.4) * 180} s={0.8} />
            <Cake x={180} y={70 - Math.max(0, 1 - fillCard * 1.2) * 180} s={0.8} />
          </div></Cart>
          <Cart x={300} y={840} s={carts} color={C.white}><div style={{position: 'absolute', inset: 0, opacity: fillCash > 0.03 ? 1 : 0}}>
            <Bread x={140} y={160 - (1 - fillCash) * 180} s={0.85} />
            <Soap x={230} y={140 - Math.max(0, 1 - fillCash * 1.3) * 180} s={0.85} />
            <Charger x={190} y={110 - Math.max(0, 1 - fillCash * 1.15) * 180} s={0.45} />
          </div></Cart>
          <Label text="كماليات" x={600} w={360} y={1060} s={pop(f, tLux - 2, 9)} color={C.gold} size={50} />
          <Label text="ضروريات" x={120} w={360} y={1060} s={pop(f, tCash - 2, 9)} size={50} />
          <div style={{position: 'absolute', left: 950, top: lerp(more, [0, 1], [900, 660]), fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.gold, opacity: Math.min(1, more * 1.6), lineHeight: 1}}>▲</div>
          <Source text="Helion & Gilovich, J. Behavioral Decision Making 2014" f={f} at={tSpent} y={1170} />
        </div>
        {/* part 2: one-store card pulls toward that store's typical items */}
        <div style={{position: 'absolute', inset: 0, opacity: part2, translate: `0px ${(1 - part2) * 80}px`}}>
          <ShopFront x={540} y={290} w={600} s={one} glow={like} />
          <Shelf y={590} x={270} w={540} />
          <Headphones x={400} y={lerp(lean, [0, 1], [530, 640])} s={0.42 + like * 0.12} glow={like} />
          <Headphones x={680} y={lerp(lean, [0, 1], [530, 640])} s={0.42 + like * 0.12} glow={like} />
          <Bread x={330} y={555} s={0.6 * (1 - lean * 0.6)} />
          <Soap x={770} y={530} s={0.6 * (1 - lean * 0.6)} />
          <GiftCard x={540} y={lerp(one, [0, 1], [1200, 1000])} w={300} s={one} glow={lean * 0.8} />
          {/* magnet pull lines from card to the typical items */}
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lean}}>
            {[400, 680].map((x, i) => <path key={i} d={`M 540 930 Q ${(540 + x) / 2} 860 ${x} ${720}`} stroke={C.gold} strokeWidth={7} strokeDasharray="16 14" strokeDashoffset={-f * 3} fill="none" />)}
          </svg>
          <Source text="Reinholtz, Bartels & Parker, J. Consumer Research 2015" f={f} at={tWho} y={1170} />
          <Sami f={f} x={160} y={900} s={0.45} nod={like * 0.3} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tAsk = wf('payoff', 'اسأل');
  const tIf = wf('payoff', 'لو');
  const tPocket = wf('payoff', 'جيبي');
  const tWould = wf('payoff', 'هل');
  const tBuy = wf('payoff', 'سأشتري');
  const tThis = wf('payoff', 'هذا');
  const appear = pop(f, 0, 12);
  const flip = lerp(f, [tIf - 2, tPocket + 2], [0, 1], inOut);
  const ask = pop(f, tAsk - 3, 9);
  const lens = lerp(f, [tWould - 6, tBuy], [0, 1], inOut);
  const q = pop(f, tThis - 3, 8);
  const wal = pop(f, tPocket - 6, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 640]} tint="#2a2b1a" />
      <Cam d={d} from={1.02} to={1.08}>
        <Label text="اسأل نفسك" y={290} size={76} color={C.gold} s={ask} />
        {/* card turns into his own money */}
        <GiftCard x={300} y={620} w={420} s={appear * (flip < 0.5 ? 1 : 0)} tilt={flip * 180} />
        <div style={{position: 'absolute', left: 90, top: 470, width: 420, height: 300, opacity: flip > 0.5 ? 1 : 0, transform: `perspective(1400px) rotateY(${(flip - 1) * 180}deg)`}}>
          {[0, 1, 2, 3, 4].map((i) => <Bill key={i} x={210 + (i - 2) * 22} y={150 - i * 12} w={330} rot={-8 + i * 4} />)}
          <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 120, color: C.white, textShadow: '0 6px 0 #1d4d33, 0 0 20px rgba(0,0,0,0.6)'}}>100</div>
        </div>
        <Wallet x={300} y={950} w={220} s={wal} open={1 - flip * 0.6} />
        {/* the item, under the lens */}
        <Headphones x={770} y={680} s={0.9} rot={Math.sin(f / 14) * 4} />
        <Tag v="140" w={260} style={{left: 700, top: 860}} rot={6} color={C.red} edge={C.redD} ink={C.white} />
        <Lens x={lerp(lens, [0, 1], [540, 770])} y={680} r={170} o={lens * (1 - q * 0.6)} />
        <div style={{position: 'absolute', left: 820, top: 380, fontFamily: AR, fontWeight: 1000, fontSize: 200, color: C.gold, scale: String(q), opacity: Math.min(1, q * 1.5), textShadow: `0 0 40px ${C.gold}`, lineHeight: 1, rotate: '10deg'}}>؟</div>
        <Sami f={f} x={560} y={960} s={0.5} nod={ask * 0.25} surprise={q * 0.5} arm={appear * 0.3} />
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
        {/* callback: the card + wallet, and Sami leaves with what he needed */}
        <GiftCard x={700} y={720} w={420} rot={-6} s={pop(f, 2, 10)} glow={lerp(f, [tPrice - 6, tPrice + 4], [0, 1])} tilt={Math.sin(f / 15) * 10} />
        <Wallet x={720} y={1010} w={210} s={pop(f, 6, 10)} />
        <Sami f={f} x={260} y={820} s={0.6} arm={0.5} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])}>
          <g transform="translate(90 300) scale(0.6)"><rect x={-46} y={-80} width={92} height={96} rx={18} fill="#e9edf1" stroke="#9aa6b2" strokeWidth={5} /><path d="M -6 -50 L 8 -50 L -2 -26 L 10 -26 L -10 6 L -4 -18 L -14 -18 Z" fill={C.gold} /></g>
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, checkout: Checkout, reveal: Reveal, evidence: Evidence, payoff: Payoff, outro: Outro};

export const Ep13Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['بمئة', 'أربعين', 'جيبه', 'بثلاثين', 'فقط', 'بسماعات', 'وأربعين', 'والباقي', 'اللعبة', 'حقيقية', 'منفصل', 'للمتعة', 'الكماليات', 'أكثر', 'يشبه', 'جيبي', 'سأشتري']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
