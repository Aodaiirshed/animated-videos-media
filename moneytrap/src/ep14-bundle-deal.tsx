import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep14_scenes.json';

// الفخ المالي — EP14 «وفّرَ سامي ثلاثين… فلماذا دفعَ خمسينَ زيادة؟» (bundles: savings vs your plan).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Coin, Lens, Label, Shelf, Wallet, Chip, Charger, Headphones, Row) from the pilot/EP13; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep14Frames = Math.ceil(timing.duration * FPS);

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
const Charger: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number}> = ({x, y, s = 1, rot = 0, o = 1, glow = 0}) => (
  <svg width={160} height={220} viewBox="-80 -110 160 220" style={{position: 'absolute', left: x - 80 * s, top: y - 110 * s, width: 160 * s, height: 220 * s, rotate: `${rot}deg`, opacity: o, overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${C.gold})` : 'drop-shadow(0 14px 14px rgba(0,0,0,0.45))'}}>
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
/** Store front glyph with a sign (Arabic word only). */
const ShopFront: React.FC<{x: number; y: number; w?: number; s?: number; sign?: string; glow?: number}> = ({x, y, w = 560, s = 1, sign = 'إلكترونيات', glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 0.62, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: -20, right: -20, top: 0, height: w * 0.13, borderRadius: 14, background: C.navy3, border: `4px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.075, color: C.gold, textShadow: `0 0 ${10 + glow * 30}px ${C.gold}`}}>{sign}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.13, height: w * 0.08, background: `repeating-linear-gradient(90deg, ${C.red} 0 ${w / 10}px, ${C.white} ${w / 10}px ${w / 5}px)`, clipPath: 'polygon(0 0,100% 0,100% 60%,95% 100%,90% 60%,85% 100%,80% 60%,75% 100%,70% 60%,65% 100%,60% 60%,55% 100%,50% 60%,45% 100%,40% 60%,35% 100%,30% 60%,25% 100%,20% 60%,15% 100%,10% 60%,5% 100%,0 60%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.21, bottom: 0, background: 'rgba(27,40,54,0.92)', border: `4px solid ${C.navy3}`}} />
  </div>
);
/** Row for the receipt: Arabic label right, LTR number left. */
const Row: React.FC<{label: string; v: string | number; y: number; s?: number; color?: string; size?: number; bold?: boolean; w?: number}> = ({label, v, y, s = 1, color = C.white, size = 46, bold, w = 520}) => (
  <div style={{position: 'absolute', left: 40, width: w - 80, top: y, height: size * 1.5, opacity: Math.min(1, s * 1.6), translate: `${(1 - Math.min(1, s)) * 80}px 0px`}}>
    <div style={{position: 'absolute', right: 0, top: 0, direction: 'rtl', fontFamily: AR, fontWeight: bold ? 1000 : 800, fontSize: size, color, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{label}</div>
    <div style={{position: 'absolute', left: 0, top: 0, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: size * (bold ? 1.15 : 1), color, lineHeight: 1.3}}>{v}</div>
  </div>
);

/* ---------- EP14 objects: phone case, bundle box, ski day tile, ticket, bar ---------- */
const PhoneCase: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number}> = ({x, y, s = 1, rot = 0, o = 1, glow = 0}) => (
  <svg width={160} height={260} viewBox="-80 -130 160 260" style={{position: 'absolute', left: x - 80 * s, top: y - 130 * s, width: 160 * s, height: 260 * s, rotate: `${rot}deg`, opacity: o, overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${C.gold})` : 'drop-shadow(0 18px 18px rgba(0,0,0,0.5))'}}>
    <rect x={-58} y={-112} width={124} height={236} rx={30} fill="#2c8f9b" />
    <rect x={-64} y={-118} width={124} height={236} rx={30} fill="#3fb6c4" stroke="#1f6a73" strokeWidth={5} />
    <rect x={-46} y={-100} width={52} height={60} rx={16} fill="#1f6a73" />
    <circle cx={-32} cy={-84} r={10} fill="#0d2b2f" /><circle cx={-10} cy={-58} r={10} fill="#0d2b2f" />
    <path d="M -40 60 Q -2 90 36 60" stroke="#e8fbfd" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
  </svg>
);

/** 2.5D bundle box with a window, ribbon and an «عرض» banner; children = items in the window (box-local coords). */
const BundleBox: React.FC<{x: number; y: number; w?: number; s?: number; glow?: number; glowColor?: string; o?: number; rot?: number; children?: React.ReactNode; banner?: number}> = ({x, y, w = 560, s = 1, glow = 0, glowColor = C.gold, o = 1, rot = 0, children, banner = 1}) => {
  const h = w * 0.66, d = w * 0.12;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`,
      filter: glow ? `drop-shadow(0 0 ${44 * glow}px ${glowColor})` : 'drop-shadow(0 30px 34px rgba(0,0,0,0.55))'}}>
      {/* top + side faces */}
      <div style={{position: 'absolute', left: d, top: -d, width: w, height: d, background: '#d9a92e', clipPath: `polygon(0 100%, ${d}px 0, 100% 0, calc(100% - ${d}px) 100%)`, transform: `translateX(-${d}px)`}} />
      <div style={{position: 'absolute', left: w, top: -d, width: d, height: h, background: C.goldD, clipPath: `polygon(0 ${d}px, 100% 0, 100% calc(100% - ${d}px), 0 100%)`}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 8, background: `linear-gradient(150deg, #ffe08a 0%, ${C.gold} 40%, #e0b232 100%)`}} />
      {/* window */}
      <div style={{position: 'absolute', left: w * 0.07, right: w * 0.07, top: h * 0.14, bottom: h * 0.12, borderRadius: 18, background: 'rgba(16,24,32,0.82)', border: `5px solid ${C.goldD}`, overflow: 'visible'}}>
        {children}
        <div style={{position: 'absolute', left: 18, top: 12, width: 90, height: '80%', borderRadius: 14, background: 'linear-gradient(120deg, rgba(255,255,255,0.18), transparent)', pointerEvents: 'none'}} />
      </div>
      {/* ribbon */}
      <div style={{position: 'absolute', left: w * 0.47, width: w * 0.06, top: 0, height: h * 0.14, background: C.red}} />
      {/* banner */}
      <div style={{position: 'absolute', right: -w * 0.08, top: -h * 0.2, rotate: '8deg', scale: String(banner), opacity: Math.min(1, banner * 1.6), fontFamily: AR, fontWeight: 1000, fontSize: w * 0.11, color: C.white, background: C.red, padding: `0 ${w * 0.05}px`, borderRadius: 14, border: `5px solid ${C.white}`, direction: 'rtl', lineHeight: 1.3, boxShadow: '0 14px 30px rgba(0,0,0,0.45)'}}>عرض</div>
    </div>
  );
};

/** The three bundle items laid out inside a window of width ww (box-local). */
const Trio: React.FC<{ww: number; f: number; o?: [number, number, number]; s?: number}> = ({ww, f, o = [1, 1, 1], s = 1}) => (
  <>
    <Charger x={ww * 0.78} y={150 * s} s={0.72 * s} o={o[0]} rot={Math.sin(f / 13) * 3} />
    <Headphones x={ww * 0.47} y={150 * s} s={0.55 * s} o={o[1]} rot={Math.sin(f / 15 + 1) * 3} />
    <PhoneCase x={ww * 0.18} y={150 * s} s={0.66 * s} o={o[2]} rot={Math.sin(f / 14 + 2) * 3} />
  </>
);

/** Struck-through price tag (grey). */
const OldTag: React.FC<{v: string; x: number; y: number; w?: number; s: number; strike: number}> = ({v, x, y, w = 230, s, strike}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <Tag v={v} w={w} color="#c9d1d9" edge="#7b8794" ink={C.navy} rot={-5} style={{left: 0, top: 0}} />
    <div style={{position: 'absolute', left: w * 0.18, top: w * 0.26, width: (w * 0.86) * strike, height: 12, borderRadius: 6, background: C.red, rotate: '-14deg', transformOrigin: '0 50%'}} />
  </div>
);

/** Ski day tile: slope + a skier (on) or an empty slope with a sofa (off). */
const DayTile: React.FC<{x: number; y: number; s: number; on: number; size?: number; mark?: number; markOk?: boolean}> = ({x, y, s, on, size = 180, mark = 0, markOk = true}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: `linear-gradient(#2a4a6b, #1b2f45)`, border: `4px solid ${on > 0.5 ? '#bfe3ff' : C.grey}`, overflow: 'hidden'}}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0}}>
        <path d="M 0 100 L 0 62 L 100 30 L 100 100 Z" fill="#eaf4ff" />
        <path d="M 0 62 L 100 30" stroke="#bcd3ea" strokeWidth={2} />
        <g opacity={on} transform="translate(52 40) rotate(-17)">
          <path d="M -16 18 L 18 18" stroke={C.red} strokeWidth={4} strokeLinecap="round" />
          <path d="M -2 16 L 2 4 L 8 16 M 2 4 L 2 -8 M 2 -4 L -8 2 M 2 -4 L 12 0" stroke={C.navy} strokeWidth={4} strokeLinecap="round" fill="none" />
          <circle cx={2} cy={-13} r={5} fill={C.gold} />
        </g>
        <g opacity={1 - on}>
          <path d="M 30 56 L 70 56" stroke={C.grey} strokeWidth={3} strokeDasharray="4 4" />
        </g>
      </svg>
    </div>
    {mark > 0.01 && <div style={{position: 'absolute', right: -16, top: -16, width: 66, height: 66, borderRadius: 33, background: markOk ? C.green : C.red, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 44, scale: String(mark), boxShadow: `0 0 24px ${markOk ? C.green : C.red}`}}>{markOk ? '✓' : '✕'}</div>}
  </div>
);

/** Ski ticket (no text). */
const Ticket: React.FC<{x: number; y: number; w: number; h?: number; s: number; color?: string}> = ({x, y, w, h = 70, s, color = C.gold}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), borderRadius: 12, background: color, border: `4px solid ${C.goldD}`, boxShadow: '0 10px 20px rgba(0,0,0,0.45)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 14, top: 10, bottom: 10, width: 16, borderRight: `3px dashed ${C.goldD}`}} />
    <svg viewBox="0 0 40 24" width={40} height={24} style={{position: 'absolute', right: 14, top: h / 2 - 12}}><path d="M 0 24 L 14 4 L 22 14 L 28 8 L 40 24 Z" fill={C.navy} opacity={0.6} /></svg>
  </div>
);

/** Vertical bar with an LTR value on top. */
const Bar: React.FC<{x: number; base: number; h: number; w?: number; color: string; v?: string; vo?: number; label: string; lo?: number}> = ({x, base, h, w = 170, color, v, vo = 1, label, lo = 1}) => (
  <>
    <div style={{position: 'absolute', left: x - w / 2, top: base - h, width: w, height: h, borderRadius: '16px 16px 4px 4px', background: color, boxShadow: '0 16px 30px rgba(0,0,0,0.4)'}} />
    {v && <div style={{position: 'absolute', left: x - 150, width: 300, top: base - h - 92, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 76, color: C.white, opacity: vo, textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>{v}</div>}
    <div style={{position: 'absolute', left: x - 160, width: 320, top: base + 8, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white, opacity: lo}}>{label}</div>
  </>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t30 = wf('hook', 'ثلاثين');
  const tWhy = wf('hook', 'فلماذا');
  const tPaid = wf('hook', 'دفع');
  const t50 = wf('hook', 'خمسين');
  const tMore = wf('hook', 'زيادة');
  const save = pop(f, t30 - 4, 9);
  const wal = pop(f, tWhy - 3, 10);
  const open = lerp(f, [tPaid - 3, tPaid + 6], [0, 1], inOut);
  const out = lerp(f, [t50 - 4, t50 + 8], [0, 1]);
  const chip = pop(f, t50 - 4, 7);
  const shake = Math.max(0, 1 - Math.abs(f - t50) / 6) * Math.sin(f * 2.4) * 10;
  const q = pop(f, tMore - 2, 9);
  const ww = 640 * 0.86;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 640]} tint="#2b2540" />
      <Cam d={d} from={1.14} to={1.02} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px ${shake * 0.4}px`}}>
          <BundleBox x={520} y={640} w={640} rot={-3 + Math.sin(f / 12) * 1.5} glow={0.55 + Math.sin(f / 6) * 0.15} s={1 - wal * 0.08}>
            <Trio ww={ww} f={f} />
          </BundleBox>
          <Chip x={210} y={410} s={save} v="−30" size={88} rot={-10} bg={C.green} />
          <Sami f={f} x={210} y={900} s={0.58} surprise={0.15 + chip * 0.85} arm={wal * 0.3} />
          <Wallet x={760} y={1080} w={270} s={wal} open={open} rot={-6} />
          <Chip x={lerp(out, [0, 1], [760, 860])} y={lerp(out, [0, 1], [1060, 900])} s={chip} v="+50" size={100} rot={8} />
          <div style={{position: 'absolute', left: 440, top: 930, fontFamily: AR, fontWeight: 1000, fontSize: 190, color: C.gold, scale: String(q), opacity: Math.min(1, q * 1.5), textShadow: `0 0 40px ${C.gold}`, lineHeight: 1, rotate: '-10deg'}}>؟</div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNeed = wf('situation', 'يحتاج');
  const t50 = wf('situation', 'بخمسين');
  const tOnly = wf('situation', 'فقط');
  const tSaw = wf('situation', 'رأى');
  const tOffer = wf('situation', 'عرضا');
  const tCh = wf('situation', 'الشاحن');
  const tHp = wf('situation', 'سماعة');
  const tCase = wf('situation', 'وغطاء');
  const t100 = wf('situation', 'بمئة');
  const tInst = wf('situation', 'بدل');
  const t130 = wf('situation', 'وثلاثين');
  const bubble = pop(f, Math.min(tNeed, 6) - 4, 10);
  const tag50 = pop(f, t50 - 3, 9);
  const only = pop(f, tOnly - 2, 9);
  const bubOut = lerp(f, [tSaw - 4, tOffer + 2], [0, 1], inOut);
  const box = pop(f, tOffer - 4, 11);
  const i1 = pop(f, tCh - 3, 10), i2 = pop(f, tHp - 3, 10), i3 = pop(f, tCase - 3, 10);
  const big = pop(f, t100 - 3, 8);
  const small = pop(f, tInst - 2, 10);
  const old = pop(f, t130 - 6, 9);
  const strike = lerp(f, [t130 + 2, t130 + 10], [0, 1]);
  const xs = [790, 540, 290];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1220} spot={[540, 640]} tint="#1d2c3e" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* plan bubble */}
        <div style={{position: 'absolute', left: 480, top: 330, width: 480, height: 400, scale: String(bubble * (1 - bubOut)), opacity: Math.min(1, bubble * 1.6) * (1 - bubOut), transformOrigin: '20% 100%'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 210, background: C.white, boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}} />
          <div style={{position: 'absolute', left: 40, top: 400, width: 54, height: 54, borderRadius: 27, background: C.white}} />
          <div style={{position: 'absolute', left: -10, top: 470, width: 28, height: 28, borderRadius: 14, background: C.white}} />
          <Charger x={160} y={200} s={1.05} />
          <Tag v="50" w={200} style={{left: 240, top: 120, scale: String(tag50), opacity: Math.min(1, tag50 * 1.6)}} rot={-8} />
          <Check x={310} y={250} s={only} size={96} />
        </div>
        {/* the offer: items rise out of the box */}
        <BundleBox x={560} y={950} w={500} s={box} glow={big * 0.6}>
          <></>
        </BundleBox>
        <Charger x={xs[0]} y={lerp(i1, [0, 1], [950, 600])} s={0.9 * i1} o={Math.min(1, i1 * 1.6)} />
        <Headphones x={xs[1]} y={lerp(i2, [0, 1], [950, 600])} s={0.68 * i2} o={Math.min(1, i2 * 1.6)} />
        <PhoneCase x={xs[2]} y={lerp(i3, [0, 1], [950, 600])} s={0.8 * i3} o={Math.min(1, i3 * 1.6)} />
        {['50', '50', '30'].map((v, i) => (
          <Tag key={i} v={v} w={150} color={C.white} edge="#9aa6b2" style={{left: xs[i] - 60, top: 400, scale: String(pop(f, tInst - 2 + i * 4, 10)), opacity: Math.min(1, small * 1.6)}} rot={-6} />
        ))}
        <OldTag v="130" x={330} y={1160} w={220} s={old} strike={strike} />
        <Tag v="100" w={250} style={{left: 640, top: 1150, scale: String(big), opacity: Math.min(1, big * 1.6)}} rot={5} />
        <Sami f={f} x={140} y={930} s={0.5} surprise={box * 0.6} nod={bubble * 0.2} arm={bubble * 0.2} />
      </Cam>
    </AbsoluteFill>
  );
};

const Checkout: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTook = wf('checkout', 'فأخذ');
  const tSaved = wf('checkout', 'ووفر');
  const tReally = wf('checkout', 'فعلا');
  const rec = pop(f, 0, 12);
  const r1 = pop(f, 2, 10), r2 = pop(f, Math.min(tTook + 6, 16), 10), r3 = pop(f, tSaved - 2, 8);
  const ok = pop(f, tReally - 3, 8);
  const grab = lerp(f, [tTook - 2, tTook + 12], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#1e3326" />
      <Cam d={d} from={1.03} to={1.09} origin="50% 45%">
        <div style={{position: 'absolute', left: 200, top: lerp(rec, [0, 1], [520, 300]), width: 680, height: 460, background: '#f3efe6', borderRadius: '10px 10px 0 0', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', opacity: Math.min(1, rec * 1.6),
          clipPath: 'polygon(0 0,100% 0,100% 96%,95% 100%,90% 96%,85% 100%,80% 96%,75% 100%,70% 96%,65% 100%,60% 96%,55% 100%,50% 96%,45% 100%,40% 96%,35% 100%,30% 96%,25% 100%,20% 96%,15% 100%,10% 96%,5% 100%,0 96%)'}}>
          <Row label="الثلاثة منفصلة" v={130} y={50} w={680} color={C.grey} s={r1} />
          <div style={{position: 'absolute', left: 50, width: 120 * r1, top: 88, height: 8, background: C.red, opacity: 0.8}} />
          <Row label="العرض" v={100} y={150} w={680} color={C.navy} s={r2} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 250, height: 4, background: '#c9c2b2', opacity: r3}} />
          <Row label="التوفير" v={30} y={280} w={680} size={66} bold color={C.green} s={r3} />
        </div>
        <BundleBox x={lerp(grab, [0, 1], [640, 560])} y={1030} w={380} s={pop(f, 0, 12)} glow={ok * 0.8} glowColor={C.green}>
          <Trio ww={380 * 0.86} f={f} s={0.62} />
        </BundleBox>
        <Check x={760} y={840} s={ok} size={110} />
        <Sami f={f} x={170} y={930} s={0.52} nod={ok * 0.4} arm={grab * 0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tSave = wf('reveal', 'التوفير');
  const tThree = wf('reveal', 'الثلاثة');
  const tWanted = wf('reveal', 'أراد');
  const tOne = wf('reveal', 'واحدا');
  const tPaid = wf('reveal', 'فدفع');
  const t50 = wf('reveal', 'خمسين');
  const tPlan = wf('reveal', 'خطته');
  const items = pop(f, 0, 12);
  const brk = lerp(f, [tSave - 4, tThree + 4], [0, 1], inOut);
  const chip130 = pop(f, tThree - 3, 9);
  const away = lerp(f, [tWanted - 2, tOne + 8], [0, 1], inOut);
  const hi = pop(f, tOne - 3, 9);
  const bars = lerp(f, [tPaid - 10, tPaid + 6], [0, 1], inOut);
  const redSeg = lerp(f, [t50 - 4, t50 + 6], [0, 1], inOut);
  const open = lerp(f, [tPaid - 4, tPaid + 6], [0, 1], inOut);
  const out = lerp(f, [t50 - 4, t50 + 10], [0, 1]);
  const chip = pop(f, t50 - 4, 7);
  const plan = pop(f, tPlan - 3, 9);
  const shake = Math.max(0, 1 - Math.abs(f - t50) / 6) * Math.sin(f * 2.4) * 8;
  const y0 = 590;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint="#2b2a1a" />
      <Cam d={d} from={1.04} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Head text="هذه هي اللعبة" f={f} at={tGame - 4} y={255} size={76} color={C.gold} />
          {/* bracket over the three items, «130» chip */}
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: brk * (1 - away * 0.85)}}>
            <path d={`M 180 ${y0 - 120} L 180 ${y0 - 150} L 900 ${y0 - 150} L 900 ${y0 - 120}`} stroke={C.white} strokeWidth={8} fill="none" strokeDasharray="1600" strokeDashoffset={1600 * (1 - brk)} strokeLinejoin="round" />
          </svg>
          <Chip x={540} y={y0 - 150} s={chip130 * (1 - away)} v="130" size={64} rot={0} bg={C.navy3} />
          <Charger x={lerp(away, [0, 1], [790, 540])} y={y0} s={0.85 + hi * 0.2} glow={hi} />
          <Headphones x={lerp(away, [0, 1], [540, 1220])} y={y0} s={0.62 * items} o={1 - away * 0.9} />
          <PhoneCase x={lerp(away, [0, 1], [290, 1260])} y={y0} s={0.78 * items} o={1 - away * 0.9} />
          <Check x={600} y={y0 - 170} s={hi * (1 - bars * 0.0)} size={84} />
          {/* plan vs paid */}
          <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, bars * 1.5)}}>
            <Bar x={330} base={1210} h={200 * bars} w={190} color={C.gold} v="50" vo={bars} label="خطّته" lo={plan > 0.3 ? 1 : 0.6} />
            <Bar x={620} base={1210} h={200 * bars + 200 * redSeg} w={190} color={`linear-gradient(${C.red} 0 ${(200 * redSeg) / Math.max(1, 200 * bars + 200 * redSeg) * 100}%, ${C.gold} 0)`} v="100" vo={redSeg} label="دفع" />
          </div>
          <Wallet x={880} y={1120} w={200} s={pop(f, tPaid - 8, 10)} open={open} rot={-6} />
          <Chip x={lerp(out, [0, 1], [880, 830])} y={lerp(out, [0, 1], [1090, 950])} s={chip} v="+50" size={84} rot={-6} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStudy = wf('evidence', 'دراسة');
  const tFour = wf('evidence', 'أربعة');
  const tPass = wf('evidence', 'بتذكرة');
  const tLess = wf('evidence', 'أقل');
  const tLast = wf('evidence', 'الأخير');
  const tWho = wf('evidence', 'ممن');
  const tTick = wf('evidence', 'تذكرة');
  const tEach = wf('evidence', 'لكل');
  const tDay = wf('evidence', 'يوم');
  const doc = pop(f, Math.min(tStudy, 6) - 4, 10);
  const docUp = lerp(f, [tFour - 10, tFour + 4], [0, 1], inOut);
  const xs = [810, 610, 410, 210];  // day 1 on the right (RTL)
  const passA = lerp(f, [tPass - 4, tPass + 12], [0, 1], inOut);
  const off = lerp(f, [tLast - 6, tLast + 6], [1, 0], inOut);
  const xA = pop(f, tLast - 2, 8);
  const rowB = pop(f, tWho - 6, 10);
  const okB = pop(f, tDay - 2, 8);
  const mtn = fadeIn(f, 0, 12);
  const tLeast = wf('evidence', 'ميلا');
  const zoomA = pop(f, tLess - 2, 8) * (1 - lerp(f, [tWho - 6, tWho + 6], [0, 1]));
  const dimPass = lerp(f, [tLeast - 4, tLeast + 8], [1, 0.45]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint="#1c3550" />
      <Cam d={d} from={1.02} to={1.07}>
        {/* mountains */}
        <svg width={W} height={700} style={{position: 'absolute', left: 0, top: 260, opacity: 0.35 * mtn, translate: `${-f * 0.4}px 0px`}} viewBox="0 0 1080 700">
          <path d="M -40 700 L 260 220 L 420 420 L 640 120 L 900 480 L 1120 300 L 1200 700 Z" fill="#3c5d80" />
          <path d="M 260 220 L 310 300 L 270 290 L 230 270 Z M 640 120 L 700 210 L 650 200 L 600 190 Z" fill="#eaf4ff" />
        </svg>
        {/* the study card */}
        <div style={{position: 'absolute', left: lerp(docUp, [0, 1], [340, 40]), top: lerp(docUp, [0, 1], [420, 260]), width: 400, scale: String(doc * lerp(docUp, [0, 1], [1, 0.55])), transformOrigin: '0 0', opacity: Math.min(1, doc * 1.6)}}>
          <div style={{background: '#f3efe6', borderRadius: 14, padding: '24px 28px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
            <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.navy, textAlign: 'center'}}>دراسةٌ منشورة</div>
            {[0, 1, 2].map((i) => <div key={i} style={{height: 12, marginTop: 14, borderRadius: 6, background: '#c9c2b2', width: `${90 - i * 15}%`}} />)}
          </div>
        </div>
        {/* row A: one ticket for four days */}
        <Label text="تذكرةٌ واحدة" y={470} x={140} w={800} size={48} color={C.gold} s={pop(f, tPass - 4, 10)} />
        {xs.map((x, i) => <DayTile key={i} x={x} y={650} size={170} s={pop(f, tFour - 4 + i * 3, 10) * (i === 3 ? 1 + 0.18 * zoomA : 1)} on={i === 3 ? off : 1} mark={i === 3 ? xA : 0} markOk={false} />)}
        <div style={{position: 'absolute', inset: 0, opacity: dimPass}}><Ticket x={510} y={765} w={lerp(passA, [0, 1], [170, 780])} s={pop(f, tPass - 4, 10)} /></div>
        {/* row B: a ticket for each day */}
        <Label text="تذكرةٌ لكلِّ يوم" y={870} x={140} w={800} size={48} color={C.white} s={rowB} />
        {xs.map((x, i) => <DayTile key={i} x={x} y={1050} size={170} s={pop(f, tWho - 4 + i * 2, 10)} on={1} mark={i === 3 ? okB : 0} />)}
        {xs.map((x, i) => <Ticket key={i} x={x} y={1165} w={150} h={56} s={pop(f, tTick - 3 + i * 3, 10) * Math.min(1, pop(f, tEach - 6, 10) + 0.3)} color="#f7d977" />)}
        {/* highlight the last day */}
        <div style={{position: 'absolute', left: 105, top: 545, width: 210, height: 640, borderRadius: 30, border: `6px solid ${C.red}`, opacity: Math.min(1, pop(f, tLess - 2, 10)) * 0.85, boxShadow: `0 0 30px ${C.red}66`}} />
        <Source text="Soman & Gourville · Journal of Marketing Research · 2001" f={f} at={tFour} y={1270} />
      </Cam>
    </AbsoluteFill>
  );
};

const Fair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDeal = wf('fair', 'صفقة');
  const tReal = wf('fair', 'حقيقية');
  const tUse = wf('fair', 'ستستخدم');
  const tAll = wf('fair', 'كل');
  const tWhat = wf('fair', 'ما');
  const tIn = wf('fair', 'فيه');
  const box = pop(f, 0, 12);
  const real = pop(f, tReal - 3, 9);
  const tIf = wf('fair', 'إذا');
  const rise = lerp(f, [tIf - 4, tUse + 8], [0, 1], inOut);
  const marks = [pop(f, tAll - 2, 8), pop(f, tWhat - 2, 8), pop(f, tIn - 2, 8)];
  const xs = [820, 600, 380];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint="#1e3326" />
      <Cam d={d} from={1.0} to={1.06}>
        <Label text="صفقةٌ حقيقية" y={290} size={76} color={C.green} s={pop(f, tDeal - 3, 10)} />
        <BundleBox x={560} y={680} w={460} s={box} glow={real * 0.9} glowColor={C.green} banner={1}>
          <></>
        </BundleBox>
        <Charger x={xs[0]} y={lerp(rise, [0, 1], [680, 1060])} s={0.75} o={Math.min(1, rise * 3)} />
        <Headphones x={xs[1]} y={lerp(rise, [0, 1], [680, 1060])} s={0.55} o={Math.min(1, rise * 3)} />
        <PhoneCase x={xs[2]} y={lerp(rise, [0, 1], [680, 1060])} s={0.66} o={Math.min(1, rise * 3)} />
        {xs.map((x, i) => <Check key={i} x={x + 20} y={900} s={marks[i]} size={80} />)}
        <Sami f={f} x={150} y={930} s={0.5} nod={real * 0.3} arm={rise * 0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAsk = wf('payoff', 'اسأل');
  const tNeed = wf('payoff', 'أحتاج');
  const tOffer = wf('payoff', 'العرض');
  const tOr = wf('payoff', 'أم');
  const tOne = wf('payoff', 'واحدا');
  const ask = pop(f, tAsk - 3, 9);
  const appear = pop(f, 0, 12);
  const boxHi = lerp(f, [tOffer - 6, tOffer + 4], [0, 1]) * (1 - lerp(f, [tOr - 2, tOr + 6], [0, 1]));
  const oneHi = lerp(f, [tOne - 6, tOne + 4], [0, 1]);
  const q = pop(f, tNeed - 3, 9);
  const look = lerp(f, [tOr - 4, tOr + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 640]} tint="#2a2b1a" />
      <Cam d={d} from={1.02} to={1.08}>
        <Label text="اسأل نفسك" y={270} size={76} color={C.gold} s={ask} />
        <BundleBox x={760} y={720} w={400} s={appear} glow={boxHi} o={1 - oneHi * 0.45}>
          <Trio ww={400 * 0.86} f={f} s={0.64} />
        </BundleBox>
        <Charger x={290} y={720} s={appear * (1 + oneHi * 0.25)} glow={oneHi} />
        <div style={{position: 'absolute', left: 410, top: 420, fontFamily: AR, fontWeight: 1000, fontSize: 170, color: C.gold, scale: String(q), opacity: Math.min(1, q * 1.5), textShadow: `0 0 40px ${C.gold}`, lineHeight: 1}}>؟</div>
        <Sami f={f} x={540} y={940} s={0.5} flip={look > 0.5} nod={ask * 0.25} arm={0.3} />
        <Wallet x={680} y={1170} w={170} s={appear} open={0} rot={-4} />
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
        <BundleBox x={780} y={760} w={340} s={pop(f, 2, 10)} o={0.55}>
          <Trio ww={340 * 0.86} f={f} s={0.55} />
        </BundleBox>
        <Wallet x={700} y={1040} w={200} s={pop(f, 6, 10)} />
        <Check x={760} y={930} s={pop(f, tPrice - 4, 9)} size={80} />
        <Sami f={f} x={280} y={820} s={0.6} arm={0.5} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])}>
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, checkout: Checkout, reveal: Reveal, evidence: Evidence, fair: Fair, payoff: Payoff, outro: Outro};

export const Ep14Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['ثلاثين', 'خمسين', 'زيادة', 'بخمسين', 'فقط', 'عرضا', 'بمئة', 'وثلاثين', 'اللعبة', 'الثلاثة', 'واحدا', 'خطته', 'الأخير', 'لكل', 'حقيقية', 'كل', 'العرض']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
