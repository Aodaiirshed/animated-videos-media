import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt10_scenes.json';

// الفخ المالي — EP10 «كيف يجعلك التقسيط تتجاهل السعر الحقيقي؟» (buy now, pay later: pay-in-4).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Coin, Lens, Label, Shelf) from the approved pilot / EP09; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep10Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- installments object family ---------- */
/** Over-ear headphones (the hook product). */
const Headphones: React.FC<{w?: number; style?: React.CSSProperties; glow?: number}> = ({w = 320, style, glow = 0}) => (
  <svg width={w} height={w} viewBox="0 0 200 200" style={{position: 'absolute', overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${C.gold})` : 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))', ...style}}>
    <path d="M 36 120 Q 30 30 100 26 Q 170 30 164 120" stroke="#2d4258" strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M 36 120 Q 30 30 100 26 Q 170 30 164 120" stroke={C.gold} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
    <rect x={14} y={104} width={50} height={78} rx={22} fill={C.navy3} /><rect x={22} y={112} width={34} height={62} rx={16} fill={C.red} />
    <rect x={136} y={104} width={50} height={78} rx={22} fill={C.navy3} /><rect x={144} y={112} width={34} height={62} rx={16} fill={C.red} />
  </svg>
);
const Shoe: React.FC<{w?: number; style?: React.CSSProperties}> = ({w = 260, style}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 200 120" style={{position: 'absolute', overflow: 'visible', filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.5))', ...style}}>
    <path d="M 10 70 Q 12 30 40 28 L 70 30 Q 90 56 130 62 Q 186 70 192 92 L 192 100 L 10 100 Z" fill={C.white} />
    <path d="M 10 92 L 192 92 L 192 108 Q 100 114 10 108 Z" fill={C.red} />
    <path d="M 70 30 Q 90 56 130 62" stroke={C.gold} strokeWidth={6} fill="none" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${62 + i * 14} ${44 + i * 5} l 14 -8`} stroke={C.navy3} strokeWidth={4} strokeLinecap="round" />)}
  </svg>
);
const Watch: React.FC<{w?: number; style?: React.CSSProperties; f?: number}> = ({w = 200, style, f = 0}) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 100 140" style={{position: 'absolute', overflow: 'visible', filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.5))', ...style}}>
    <rect x={30} y={0} width={40} height={140} rx={10} fill={C.navy3} />
    <circle cx={50} cy={70} r={38} fill={C.gold} /><circle cx={50} cy={70} r={30} fill={C.navy} />
    <path d={`M 50 70 L ${50 + 20 * Math.sin(f / 10)} ${70 - 20 * Math.cos(f / 10)}`} stroke={C.white} strokeWidth={4} strokeLinecap="round" />
    <path d="M 50 70 L 50 52" stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/** A small «quarter» tag: what the shopper sees (one payment). */
const Slice: React.FC<{v: string; x: number; y: number; s?: number; rot?: number; w?: number; color?: string; ink?: string; glow?: number; o?: number}> = ({v, x, y, s = 1, rot = 0, w = 150, color = C.gold, ink = C.navy, glow = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.3, width: w, height: w * 0.6, borderRadius: 14, background: color, border: `4px solid ${C.goldD}`, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`,
    boxShadow: glow ? `0 0 ${40 * glow}px ${C.gold}, 0 10px 20px rgba(0,0,0,0.4)` : '0 10px 20px rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.4, color: ink, lineHeight: 1}}>{v}</div>
);

/** Month calendar page; due-date column highlighted. */
const Calendar: React.FC<{x: number; y: number; s?: number; hot?: number}> = ({x, y, s = 1, hot = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 820, height: 640, scale: String(s), opacity: Math.min(1, s * 1.5), borderRadius: 30, background: C.white, boxShadow: '0 30px 70px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
    <div style={{height: 110, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white, direction: 'rtl'}}>آخر الشهر</div>
    {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => {
      const last = r === 4 && c === 0;
      return <div key={`${r}-${c}`} style={{position: 'absolute', left: 24 + c * 112, top: 130 + r * 100, width: 100, height: 88, borderRadius: 12, background: last ? (hot > 0.5 ? '#ffd6d6' : '#fff4c8') : '#e9edf1', border: last ? `5px solid ${hot > 0.5 ? C.red : C.gold}` : 'none'}} />;
    }))}
  </div>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('hook', 'غالية');
  const t100 = wf('hook', 'مئة');
  const tOnly = wf('hook', 'فقط');
  const tBuy = wf('hook', 'اشترها');
  const shake = f < t100 ? Math.sin(f * 1.3) * lerp(f, [0, tExp, tExp + 8, t100], [3, 3, 9, 4]) : 0;
  const split = lerp(f, [t100 - 4, t100 + 10], [0, 1], inOut);
  const exp = pop(f, tExp - 2, 8);
  const only = pop(f, tOnly - 2, 9);
  const buy = pop(f, tBuy - 3, 9);
  const recoil = lerp(f, [0, tExp + 4, t100, t100 + 10], [0.4, 1, 1, 0]);
  const pts: [number, number, number][] = [[240, 640, -8], [440, 600, -3], [640, 600, 3], [840, 640, 8]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1160} spot={[540, 640]} tint="#3a2430" />
      <Cam d={d} from={1.08} to={1.0} y={[10, 0]}>
        {/* pedestal + product */}
        <div style={{position: 'absolute', left: 330, top: 940, width: 420, height: 180, borderRadius: 24, background: 'linear-gradient(#2d4258, #1b2836)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}} />
        <Headphones w={330} style={{left: 375, top: 640}} glow={buy} />
        {/* the whole price tag, cracking then splitting */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: 1 - split, translate: `${shake}px 0px`}}>
          <Tag v="400" w={560} color={lerp(exp, [0, 1], [0, 1]) > 0.5 ? C.red : C.gold} ink={exp > 0.5 ? C.white : C.navy} edge={exp > 0.5 ? C.redD : C.goldD} rot={-4} style={{left: 290, top: 300, scale: String(1 + 0.1 * exp * Math.max(0, 1 - (f - tExp) / 12))}} />
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${440 + i * 110} ${300} l ${12 - i * 6} 60 l -16 50 l 10 50 l -8 ${60 * Math.min(1, f / 20 + 0.4)}`} stroke={C.navy} strokeWidth={10} fill="none" opacity={lerp(f, [0, t100], [0.85, 1])} />)}
          </svg>
        </div>
        {/* four quarter tags fly apart on «مئة» */}
        {pts.map(([x, y, r], i) => (
          <Slice key={i} v="100" x={lerp(split, [0, 1], [430 + i * 80, x])} y={lerp(split, [0, 1], [440, y - 160])} s={split} rot={r} w={170}
            o={i === 0 ? 1 : lerp(only, [0, 1], [1, 0.25])} glow={i === 0 ? only : 0} />
        ))}
        <Stamp text="غالية!" s={exp * (1 - split)} x={620} y={560} rot={10} size={76} />
        {/* buy button on «اشترها» */}
        <div style={{position: 'absolute', left: 300, top: 1170, width: 480, height: 120, borderRadius: 60, background: C.green, scale: String(buy * (1 - 0.06 * Math.max(0, Math.sin((f - tBuy) / 2)))), opacity: Math.min(1, buy * 1.5),
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.white, direction: 'rtl', boxShadow: `0 0 ${40 * buy}px ${C.green}`}}>اشترِ الآن</div>
        <Sami f={f} x={140} y={760} s={0.62} surprise={recoil} arm={buy * 0.8} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSaw = wf('situation', 'رأى');
  const tPrice = wf('situation', 'بأربعمئة');
  const tHes = wf('situation', 'فتردد');
  const tBtn = wf('situation', 'ظهر');
  const tPay = wf('situation', 'ادفع');
  const t4 = wf('situation', 'أربع');
  const tNo = wf('situation', 'بلا');
  const phone = pop(f, Math.min(4, tSaw), 12);
  const price = pop(f, tPrice - 3, 9);
  const hes = lerp(f, [tHes - 2, tHes + 8, tBtn - 2, tBtn + 6], [0, 1, 1, 0]);
  const btn = lerp(f, [tBtn - 4, tBtn + 8], [0, 1], inOut);
  const pay = pop(f, tPay - 2, 9);
  const slots = [0, 1, 2, 3].map((i) => pop(f, t4 - 4 + i * 4, 10));
  const zero = pop(f, tNo - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 700]} tint="#1f3044" />
      <Cam d={d} from={1.0} to={1.05}>
        <Phone x={420} y={300} w={520} h={940} style={{scale: String(phone), rotate: `${-3 + Math.sin(f / 30) * 1}deg`}}>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#182433, #0b1118)'}} />
          <Headphones w={300} style={{left: 95, top: 70}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.white, scale: String(price), lineHeight: 1}}>400</div>
          {/* the installment button slides up */}
          <div style={{position: 'absolute', left: 30, right: 30, top: lerp(btn, [0, 1], [960, 540]), height: 130, borderRadius: 30, background: C.gold, boxShadow: `0 0 ${40 * pay}px ${C.gold}`, scale: String(1 + 0.06 * pay * Math.max(0, 1 - (f - tPay) / 10)),
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, direction: 'ltr'}}>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.navy, lineHeight: 1}}>4 × 100</span>
          </div>
          {/* four payment slots */}
          <div style={{position: 'absolute', left: 40, right: 40, top: 700, display: 'flex', gap: 14, direction: 'ltr'}}>
            {slots.map((s, i) => <div key={i} style={{flex: 1, height: 70, borderRadius: 16, background: i === 0 ? C.gold : C.navy3, border: `3px solid ${C.gold}`, scale: String(s), opacity: Math.min(1, s * 1.5),
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 36, color: i === 0 ? C.navy : C.gold}}>100</div>)}
          </div>
        </Phone>
        <Badge text="بلا فوائد" s={zero} x={70} y={1060} size={60} bg={C.green} fg={C.white} rot={-4} />
        {/* hesitation bubble */}
        <div style={{position: 'absolute', left: 120, top: 400, width: 170, height: 150, borderRadius: 80, background: C.white, scale: String(hes), opacity: Math.min(1, hes * 1.5), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 100, color: C.red, lineHeight: 1}}>؟</div>
        <Sami f={f} x={210} y={640} s={0.62} surprise={btn * 0.6} nod={hes * 0.25} arm={pay * 0.7} />
      </Cam>
    </AbsoluteFill>
  );
};

const More: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBought = wf('more', 'فاشتراها');
  const tShoe = wf('more', 'حذاء');
  const tWatch = wf('more', 'وساعة');
  const tCheap = wf('more', 'رخيصا');
  const drop = (at: number) => {
    const t = Math.max(0, f - at) / FPS;
    return Math.min(1, t * t * 6);
  };
  const cheap = pop(f, tCheap - 3, 9);
  const items = [
    {at: tBought - 4, x: 610, el: <Headphones w={200} style={{left: 0, top: 0}} />, full: '400', q: '100', w: 200},
    {at: tShoe - 4, x: 400, el: <Shoe w={220} style={{left: 0, top: 50}} />, full: '300', q: '75', w: 220},
    {at: tWatch - 4, x: 230, el: <Watch w={110} style={{left: 40, top: 0}} f={f} />, full: '200', q: '50', w: 190},
  ];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 760]} tint="#23304a" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* cart */}
        <svg width={760} height={420} viewBox="0 0 760 420" style={{position: 'absolute', left: 170, top: 800}}>
          <path d="M 0 30 L 90 30 L 160 300 L 640 300 L 720 90 L 120 90" stroke={C.gold} strokeWidth={14} fill="rgba(245,200,66,0.08)" strokeLinejoin="round" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${200 + i * 100} 90 L ${220 + i * 90} 300`} stroke={C.goldD} strokeWidth={6} />)}
          <circle cx={210} cy={370} r={34} fill={C.navy3} stroke={C.gold} strokeWidth={8} /><circle cx={600} cy={370} r={34} fill={C.navy3} stroke={C.gold} strokeWidth={8} />
        </svg>
        {items.map((it, i) => {
          const p = drop(it.at);
          const s = pop(f, it.at, 11);
          const yy = lerp(p, [0, 1], [180, 700]);
          return (
            <div key={i} style={{position: 'absolute', left: it.x + 60, top: yy, width: it.w, height: it.w, opacity: Math.min(1, s * 2)}}>
              {it.el}
              {/* full price fades, quarter tag shown */}
              <div style={{position: 'absolute', left: it.w / 2 - 80, top: -140, width: 160, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: '#8b98a6', opacity: lerp(f, [it.at + 4, it.at + 16], [1, 0.0]), lineHeight: 1}}>{it.full}</div>
            </div>
          );
        })}
        {items.map((it, i) => (
          <Slice key={i} v={it.q} x={it.x + 60 + it.w / 2} y={lerp(drop(it.at), [0, 1], [130, 610]) - (i === 1 ? 40 : 0)} s={pop(f, it.at + 6, 10)} rot={[-6, 4, -3][i]} w={140} glow={cheap} />
        ))}
        <Badge text="رخيص!" s={cheap} y={300} size={80} bg={C.gold} fg={C.navy} rot={-4} />
        <Sami f={f} x={900} y={700} s={0.55} flip arm={lerp(f, [tShoe - 6, tShoe + 4, tWatch, tWatch + 10], [0.3, 0.9, 0.9, 0.4])} nod={cheap * 0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

const Stack: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEnd = wf('stack', 'آخر');
  const t3 = wf('stack', 'ثلاث');
  const tDue = wf('stack', 'تستحق');
  const tTog = wf('stack', 'معا');
  const tLate = wf('stack', 'تأخير');
  const tFee = wf('stack', 'رسوما');
  const cal = pop(f, Math.min(3, tEnd - 6), 12);
  const cards = [0, 1, 2].map((i) => lerp(f, [t3 - 6 + i * 5, t3 + 8 + i * 5], [0, 1], inOut));
  const tog = pop(f, tTog - 3, 8);
  const clock = lerp(f, [tLate - 6, tFee], [0, 1], inOut);
  const fee = pop(f, tFee - 3, 8);
  const vals = ['100', '75', '50'];
  // due cell centre (bottom-right in RTL reading = column 0 at left? we highlight last row, first column)
  const cx = 130 + 24 + 50, cy = 330 + 130 + 4 * 100 + 44;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint="#3a2026" />
      <Cam d={d} from={1.0} to={1.05}>
        <Calendar x={130} y={330} s={cal} hot={fee} />
        {cards.map((p, i) => (
          <Slice key={i} v={vals[i]} x={lerp(p, [0, 1], [[860, 540, 220][i], cx + 60 + i * 175])} y={lerp(p, [0, 1], [260, cy - 30 - i * 80])} s={Math.min(1, p * 1.5)} rot={lerp(p, [0, 1], [[-12, 6, 14][i], -4 + i * 3])} w={150}
            color={fee > 0.5 ? C.red : C.gold} ink={fee > 0.5 ? C.white : C.navy} glow={tog * (1 - fee)} />
        ))}
        {/* pulse ring on «معاً» */}
        <div style={{position: 'absolute', left: cx - 60 - 50 * tog, top: cy - 60 - 50 * tog, width: 120 + 100 * tog, height: 120 + 100 * tog, borderRadius: '50%', border: `6px solid ${C.gold}`, opacity: tog * Math.max(0, 1 - (f - tTog) / 18)}} />
        {/* clock on «تأخير» */}
        <svg width={200} height={200} viewBox="0 0 100 100" style={{position: 'absolute', left: 720, top: 1000, opacity: Math.min(1, clock * 3), scale: String(0.6 + 0.4 * Math.min(1, clock * 3))}}>
          <circle cx={50} cy={50} r={44} fill={C.white} stroke={C.red} strokeWidth={6} />
          <path d={`M 50 50 L ${50 + 32 * Math.sin(clock * Math.PI * 4)} ${50 - 32 * Math.cos(clock * Math.PI * 4)}`} stroke={C.navy} strokeWidth={5} strokeLinecap="round" />
          <path d="M 50 50 L 50 30" stroke={C.red} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Stamp text="+ رسوم" s={fee} x={500} y={1100} rot={-8} size={80} />
        <Sami f={f} x={900} y={560} s={0.42} surprise={tog} tired={fee * 0.6} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tSplit = wf('reveal', 'المقسم');
  const tSmall = wf('reveal', 'صغيرا');
  const tMany = wf('reveal', 'وكثيرون');
  const tDebt = wf('reveal', 'دينا');
  const tCheck = wf('reveal', 'يدققون');
  const game = pop(f, tGame - 3, 9);
  const block = pop(f, 2, 12);
  const split = lerp(f, [tSplit - 4, tSplit + 10], [0, 1], inOut);
  const small = lerp(f, [tSmall - 6, tSmall + 6], [0, 1], inOut);
  const many = pop(f, tMany - 3, 10);
  const debt = lerp(f, [tDebt - 6, tDebt + 6], [0, 1], inOut);
  const look = lerp(f, [tCheck - 6, tCheck + 6], [0, 1], inOut);
  // balance tilt: whole block (heavy, right pan) vs one slice (light): once split, only one slice is weighed
    return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 720]} tint="#2a2a3c" />
      <Cam d={d} from={1.05} to={1.0}>
        <Badge text="هذه هي اللعبة" s={game} y={262} size={66} bg={C.gold} fg={C.navy} rot={-3} />
        {/* the price block, splitting into four */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, scale: String(block)}}>
          {[0, 1, 2, 3].map((i) => {
            const lit = i === 3 ? 1 : 1 - small * 0.8;
            return <div key={i} style={{position: 'absolute', left: 300 + i * 120 + (i - 1.5) * 40 * split, top: 400 + (i === 3 ? -30 * small : 0), width: 120, height: 220, background: i === 3 ? C.gold : `rgba(245,200,66,${0.25 + 0.75 * lit})`,
              border: `4px solid ${C.goldD}`, borderRadius: i === 0 ? '20px 0 0 20px' : i === 3 ? '0 20px 20px 0' : 0, opacity: lit, boxShadow: i === 3 ? `0 0 ${40 * small}px ${C.gold}` : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.navy}}>{split > 0.5 ? '100' : ''}</div>;
          })}
          <div style={{position: 'absolute', left: 300, top: 460, width: 480, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.navy, opacity: 1 - split, lineHeight: 1}}>400</div>
        </div>
        {/* debt chain: the word «دَين» fades out on «لا يعدّون» */}
        <div style={{position: 'absolute', left: 290, top: 650, width: 500, height: 10, background: `repeating-linear-gradient(90deg, #8b98a6 0 26px, transparent 26px 40px)`, opacity: many * (1 - debt * 0.7)}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 680, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 84, color: C.red, opacity: many * (1 - debt * 0.85), filter: `blur(${debt * 10}px)`, scale: String(1 - debt * 0.3)}}>دَين</div>
        {/* Sami's thought bubble: only one slice gets weighed */}
        <div style={{position: 'absolute', left: 360, top: 830, width: 430, height: 300, borderRadius: 150, background: C.white, opacity: Math.min(1, small * 2), scale: String(0.7 + 0.3 * Math.min(1, small)), boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
          <Slice v="100" x={215} y={150} w={230} s={small} glow={small} />
        </div>
        {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 300 - i * 50, top: 1110 + i * 40, width: 50 - i * 18, height: 50 - i * 18, borderRadius: 30, background: C.white, opacity: Math.min(1, small * 2)}} />)}
        {/* Sami looks away on «لا يدققون» */}
        <Sami f={f} x={170} y={1010} s={0.42} flip={look > 0.5} nod={look * 0.3} />
        <Lens x={lerp(look, [0, 1], [960, 900])} y={lerp(look, [0, 1], [700, 1000])} r={80} rot={lerp(look, [0, 1], [40, 120])} o={look * 0.9} />
      </Cam>
      <Source text="HM Treasury / Woolard Review (2021) · CFPB (2022)" f={f} at={tMany} y={1272} />
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStudy = wf('evidence', 'ودراسة');
  const tUS = wf('evidence', 'أمريكية');
  const tFound = wf('evidence', 'وجدت');
  const tAccess = wf('evidence', 'إتاحة');
  const tUp = wf('evidence', 'تزيد');
  const tSpend = wf('evidence', 'إنفاق');
  const paper = pop(f, Math.min(2, tStudy), 11);
  const us = pop(f, tUS - 2, 9);
  const found = lerp(f, [tFound - 4, tFound + 10], [0, 1], inOut);
  const access = pop(f, tAccess - 3, 9);
  const up = lerp(f, [tUp - 4, tSpend + 8], [0, 1], inOut);
  const lines = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#1f2c48" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* research paper sliding aside */}
        <div style={{position: 'absolute', left: lerp(found, [0, 1], [300, 60]), top: lerp(found, [0, 1], [380, 300]), width: 480, height: 600, scale: String(paper * lerp(found, [0, 1], [1, 0.6])), transformOrigin: '0 0', rotate: '-4deg',
          background: C.white, borderRadius: 18, boxShadow: '0 30px 60px rgba(0,0,0,0.5)', padding: 40}}>
          <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.navy, direction: 'ltr'}}>NBER · 2022</div>
          {lines.map((i) => <div key={i} style={{height: 18, width: `${[92, 80, 88, 60, 75][i]}%`, background: '#c9d1d9', borderRadius: 9, marginTop: 26}} />)}
          <div style={{position: 'absolute', right: 40, bottom: 40, width: 120, height: 80, borderRadius: 10, background: 'linear-gradient(180deg, #b22234 0 14%, #fff 14% 28%, #b22234 28% 42%, #fff 42% 56%, #b22234 56% 70%, #fff 70% 84%, #b22234 84%)', scale: String(us)}}>
            <div style={{width: 52, height: 44, background: '#3c3b6e', borderRadius: '10px 0 0 0'}} />
          </div>
        </div>
        {/* two carts: without vs with the option (qualitative, no number) */}
        {[{x: 560, lab: 'بدون تقسيط', n: 2, glow: 0}, {x: 560, lab: 'مع التقسيط', n: 5, glow: 1}].map((c, k) => {
          const s = k === 0 ? found : access;
          const y = k === 0 ? 420 : 820;
          return (
            <div key={k} style={{position: 'absolute', left: c.x - 40, top: y, width: 480, height: 340, opacity: Math.min(1, s * 1.5), scale: String(0.8 + 0.2 * s)}}>
              <Label text={c.lab} y={-10} size={46} color={k ? C.gold : C.white} />
              <svg width={440} height={240} viewBox="0 0 440 240" style={{position: 'absolute', left: 20, top: 80}}>
                <path d="M 0 20 L 50 20 L 90 170 L 370 170 L 420 50 L 70 50" stroke={k ? C.gold : '#8b98a6'} strokeWidth={10} fill="none" strokeLinejoin="round" />
                <circle cx={120} cy={210} r={22} fill={C.navy3} stroke={k ? C.gold : '#8b98a6'} strokeWidth={6} /><circle cx={340} cy={210} r={22} fill={C.navy3} stroke={k ? C.gold : '#8b98a6'} strokeWidth={6} />
              </svg>
              {Array.from({length: c.n}).map((_, i) => {
                const g = k === 1 ? lerp(up, [i / c.n, (i + 1) / c.n], [0, 1]) : 1;
                return <div key={i} style={{position: 'absolute', left: 130 + (i % 3) * 90, top: 170 - Math.floor(i / 3) * 70 - (1 - g) * 120, width: 80, height: 64, borderRadius: 12, background: k ? C.gold : '#56626e', border: `3px solid ${k ? C.goldD : '#3d4853'}`, opacity: g}} />;
              })}
            </div>
          );
        })}
        <svg width={140} height={220} viewBox="0 0 140 220" style={{position: 'absolute', left: 900, top: 820, scale: String(pop(f, tUp - 2, 9)), translate: `0px ${Math.sin(f / 5) * -8}px`}}>
          <path d="M 45 210 L 95 210 L 95 90 L 130 90 L 70 10 L 10 90 L 45 90 Z" fill={C.green} stroke={C.white} strokeWidth={6} />
        </svg>
      </Cam>
      <Source text="Di Maggio, Katz & Williams — NBER WP 30508 (2022) · CFPB (2022)" f={f} at={tFound} y={1272} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNot = wf('payoff', 'ليس');
  const tFraud = wf('payoff', 'احتيالا');
  const tBut = wf('payoff', 'لكن');
  const tAdd = wf('payoff', 'اجمع');
  const tAll = wf('payoff', 'دفعاتك');
  const tAsk = wf('payoff', 'واسأل');
  const tFull = wf('payoff', 'كاملا');
  const tPaid = wf('payoff', 'دفعت');
  const ok = pop(f, 2, 11);
  const legit = pop(f, tNot - 4, 9);
  const fraud = pop(f, tFraud - 2, 9);
  const out = lerp(f, [tBut - 6, tBut + 6], [0, 1], inOut);
  const gather = lerp(f, [tAdd - 2, tAll + 10], [0, 1], inOut);
  const total = pop(f, tAll + 6, 9);
  const ask = pop(f, tAsk - 2, 10);
  const full = lerp(f, [tPaid - 4, tFull + 6], [0, 1], inOut);
  const vals = ['100', '75', '50'];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 700]} tint="#24382a" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* part 1: legitimate product */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - out, scale: String(1 - out * 0.08)}}>
          <div style={{position: 'absolute', left: 300, top: 420, width: 480, height: 200, borderRadius: 30, background: C.navy3, border: `5px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, direction: 'ltr', scale: String(ok)}}>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 90, color: C.green}}>0%</span>
          </div>
          <Label text="بلا فوائد" y={640} size={60} s={ok} />
          {[0, 1, 2, 3].map((i) => <Slice key={i} v="100" x={255 + i * 190} y={330} w={140} s={pop(f, 4 + i * 3, 10)} rot={(i - 1.5) * 4} />)}
          <Check x={485} y={700} s={legit} size={110} />
          <Stamp text="ليس احتيالاً" s={fraud} x={250} y={800} rot={-6} size={78} color={C.green} />
        </div>
        {/* part 2: add up all twelve slices */}
        <div style={{position: 'absolute', inset: 0, opacity: out}}>
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => {
            const sx = 250 + c * 190, sy = 360 + r * 120;
            const tx = 540, ty = 520;
            return <Slice key={`${r}${c}`} v={vals[r]} x={lerp(gather, [0, 1], [sx, tx])} y={lerp(gather, [0, 1], [sy, ty])} w={130} s={1 - gather * 0.7} o={1 - Math.max(0, gather - 0.8) * 5} rot={(c - 1.5) * 4 * (1 - gather)} />;
          }))}
          <Tag v="900" w={480} rot={-3} style={{left: 320, top: 400, scale: String(total), opacity: Math.min(1, total * 1.5)}} />
          <Badge text="المجموع" s={total} y={290} size={56} bg={C.white} fg={C.navy} rot={2} />
          {/* the question: would you pay it all today? */}
          <div style={{position: 'absolute', left: 120, top: 760, width: 840, height: 330, borderRadius: 34, background: C.navy3, border: `5px solid ${C.gold}`, scale: String(ask), opacity: Math.min(1, ask * 1.5), boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
            <div style={{position: 'absolute', right: 40, top: 40, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.white}}>لو دفعتَ الثمن كاملاً؟</div>
            {/* wallet: full payment leaves at once */}
            <div style={{position: 'absolute', left: 60, top: 150, width: 220, height: 140, borderRadius: 24, background: '#6b4a2b', border: `5px solid #8a6238`}} />
            {[0, 1, 2, 3, 4].map((i) => <Coin key={i} x={lerp(full, [0, 1], [170, 420 + i * 80])} y={lerp(full, [0, 1], [210, 210 - Math.sin(Math.min(1, full) * Math.PI) * 80])} r={30} o={Math.min(1, full * 3)} />)}
          </div>
          <Sami f={f} x={150} y={420} s={0.38} nod={full * 0.5} surprise={ask * 0.3} />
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
  const join = lerp(f, [0, 22], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* callback to the hook: the four slices join back into the real price */}
        {[0, 1, 2, 3].map((i) => <Slice key={i} v="100" x={lerp(join, [0, 1], [240 + i * 200, 540])} y={lerp(join, [0, 1], [480, 560])} w={160} s={1} o={1 - Math.max(0, join - 0.7) * 3.3} rot={(i - 1.5) * 6 * (1 - join)} />)}
        <Tag v="400" w={480} rot={-3} style={{left: 330, top: 440, scale: String(pop(f, 16, 9)), opacity: Math.min(1, Math.max(0, join - 0.6) * 3)}} />
        <div style={{position: 'absolute', left: 330, top: 940, width: 420, height: 180, borderRadius: 24, background: 'linear-gradient(#2d4258, #1b2836)'}} />
        <Headphones w={260} style={{left: 410, top: 700}} />
        <Sami f={f} x={170} y={720} s={0.55} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, more: More, stack: Stack, reveal: Reveal, evidence: Evidence, payoff: Payoff, outro: Outro};

export const Ep10Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['غالية', 'مئة', 'فقط', 'دفعات', 'فوائد', 'رخيصا', 'ثلاث', 'معا', 'رسوما', 'اللعبة', 'المقسم', 'صغيرا', 'دينا', 'تزيد', 'إنفاق', 'احتيالا', 'اجمع', 'دفعاتك', 'كاملا']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
