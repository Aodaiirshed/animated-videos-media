import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt08_scenes.json';

// الفخ المالي — EP08 «كيف تربح التطبيقات المجانية؟» (ads + attention/data, in-game virtual currency).
// Base helpers (Bg, Tag, Sami, Head, Captions, Vignette, Grain) from the approved pilot Money.tsx; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep08Frames = Math.ceil(timing.duration * FPS);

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


/* ---------- free-app object family ---------- */
const GEM = '#E94B4B';
/** Faceted gem (the in-game currency). */
const Gem: React.FC<{size?: number; style?: React.CSSProperties; glow?: number}> = ({size = 60, style, glow = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', filter: glow > 0 ? `drop-shadow(0 0 ${14 * glow}px ${GEM})` : undefined, ...style}}>
    <path d="M 22 8 L 78 8 L 98 36 L 50 96 L 2 36 Z" fill="#a52f2f" />
    <path d="M 22 8 L 78 8 L 98 36 L 2 36 Z" fill="#ff7a7a" />
    <path d="M 2 36 L 98 36 L 50 96 Z" fill={GEM} />
    <path d="M 30 36 L 50 96 L 70 36 Z" fill="#f2606a" />
    <path d="M 22 8 L 36 36 L 50 8 L 64 36 L 78 8" stroke="#ffd0d0" strokeWidth={3} fill="none" opacity={0.7} />
  </svg>
);

/** Banknote (real money). Value is drawn LTR. */
const Bill: React.FC<{v: string; w?: number; style?: React.CSSProperties; cross?: number}> = ({v, w = 220, style, cross = 0}) => (
  <div style={{position: 'absolute', width: w, height: w * 0.5, ...style}}>
    <div style={{position: 'absolute', left: 8, top: 10, width: w, height: w * 0.5, borderRadius: 14, background: '#1d6b3c'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'linear-gradient(135deg, #3fbf74, #2e9e5b)', border: `4px solid #a8f0c4`}}>
      <div style={{position: 'absolute', left: w * 0.36, top: w * 0.06, width: w * 0.28, height: w * 0.38, borderRadius: '50%', border: '4px solid #a8f0c4'}} />
      <div style={{position: 'absolute', left: 10, top: 2, fontFamily: AR, fontWeight: 1000, fontSize: w * 0.17, color: C.white, direction: 'ltr', unicodeBidi: 'isolate'}}>{v}</div>
      <div style={{position: 'absolute', right: 10, bottom: 0, fontFamily: AR, fontWeight: 1000, fontSize: w * 0.17, color: C.white, direction: 'ltr', unicodeBidi: 'isolate'}}>{v}</div>
    </div>
    {cross > 0 && <div style={{position: 'absolute', left: -14, right: -14, top: w * 0.22, height: 14, borderRadius: 7, background: C.red, rotate: '-18deg', scale: `${cross} 1`, boxShadow: '0 0 20px #000'}} />}
  </div>
);

/** Match-3 style game board inside a phone screen. */
const TILE = [C.red, C.gold, '#4fb3ff', C.green, C.white];
const Board: React.FC<{f: number; w: number; top?: number; o?: number; pulse?: number}> = ({f, w, top = 150, o = 1, pulse = 0}) => {
  const n = 5;
  const cell = (w - 60) / n;
  return (
    <div style={{position: 'absolute', left: 30, top, width: w - 60, height: cell * 6, opacity: o}}>
      {Array.from({length: n * 6}).map((_, i) => {
        const r = Math.floor(i / n), c = i % n;
        const k = Math.floor(random(`t${i}`) * TILE.length);
        const bounce = Math.max(0, Math.sin((f - i * 2) / 6)) * 6 * pulse;
        return <div key={i} style={{position: 'absolute', left: c * cell + 6, top: r * cell + 6 - bounce, width: cell - 12, height: cell - 12, borderRadius: k % 2 ? cell : 16, background: TILE[k], boxShadow: `inset 0 -8px 0 rgba(0,0,0,0.25)`}} />;
      })}
    </div>
  );
};

/** App icon: rounded square with mini tiles. */
const AppIcon: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 200, style}) => (
  <div style={{position: 'absolute', width: size, height: size, borderRadius: size * 0.24, background: `linear-gradient(135deg, ${C.gold}, #e0902a)`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', overflow: 'hidden', ...style}}>
    {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: size * (0.16 + (i % 2) * 0.38), top: size * (0.16 + Math.floor(i / 2) * 0.38), width: size * 0.3, height: size * 0.3, borderRadius: i % 3 ? size : size * 0.08, background: [C.red, C.white, C.navy, C.red][i]}} />)}
  </div>
);

/** A flowing coin pipe along a quadratic path (always moving). */
const CoinFlow: React.FC<{f: number; from: [number, number]; to: [number, number]; ctrl: [number, number]; n?: number; speed?: number; o?: number; r?: number; gem?: boolean}> = ({f, from, to, ctrl, n = 7, speed = 1, o = 1, r = 26, gem}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const t = (((f * 0.018 * speed) + i / n) % 1);
      const x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * ctrl[0] + t * t * to[0];
      const y = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * ctrl[1] + t * t * to[1];
      const a = Math.min(1, t * 6, (1 - t) * 6) * o;
      return gem ? <Gem key={i} size={r * 2} style={{position: 'absolute', left: x - r, top: y - r, opacity: a}} /> : <Coin key={i} x={x} y={y} r={r} o={a} />;
    })}
  </>
);

/** Small round icon chip (data about the user). */
const Chip: React.FC<{k: string; x: number; y: number; s?: number; size?: number}> = ({k, x, y, s = 1, size = 110}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: C.navy3, border: `5px solid ${C.gold}`, scale: String(s), opacity: Math.min(1, s * 1.5), boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
    <svg width={size - 10} height={size - 10} viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: 0}}>
      {k === 'pin' && <><path d="M 50 18 Q 74 18 74 42 Q 74 60 50 84 Q 26 60 26 42 Q 26 18 50 18 Z" fill={C.red} /><circle cx={50} cy={42} r={9} fill={C.white} /></>}
      {k === 'ball' && <><circle cx={50} cy={50} r={30} fill={C.white} /><path d="M 50 36 L 63 46 L 58 62 L 42 62 L 37 46 Z" fill={C.navy} /></>}
      {k === 'clock' && <><circle cx={50} cy={50} r={30} fill="none" stroke={C.white} strokeWidth={7} /><path d="M 50 32 L 50 52 L 64 60" stroke={C.gold} strokeWidth={7} fill="none" strokeLinecap="round" /></>}
      {k === 'search' && <><circle cx={44} cy={44} r={20} fill="none" stroke={C.white} strokeWidth={8} /><path d="M 58 58 L 74 74" stroke={C.white} strokeWidth={10} strokeLinecap="round" /></>}
    </svg>
  </div>
);

/** In-game shop item (crown / chest / sword). */
const Item: React.FC<{k: number; size?: number}> = ({k, size = 130}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    {k === 0 && <><path d="M 12 74 L 18 32 L 36 52 L 50 22 L 64 52 L 82 32 L 88 74 Z" fill={C.gold} /><rect x={12} y={72} width={76} height={12} rx={4} fill={C.goldD} /><circle cx={50} cy={58} r={7} fill={GEM} /></>}
    {k === 1 && <><rect x={14} y={40} width={72} height={44} rx={6} fill="#8a5a2b" /><path d="M 14 44 Q 50 14 86 44 Z" fill="#a86c32" /><rect x={14} y={50} width={72} height={8} fill={C.gold} /><rect x={44} y={48} width={12} height={16} rx={3} fill={C.gold} /></>}
    {k === 2 && <><path d="M 50 6 L 58 18 L 58 66 L 42 66 L 42 18 Z" fill="#d7dde3" /><rect x={28} y={64} width={44} height={8} rx={4} fill={C.gold} /><rect x={45} y={70} width={10} height={20} rx={3} fill="#6b4a2b" /></>}
  </svg>
);

const ITEMS = [{k: 0, gems: '150', cash: '6'}, {k: 1, gems: '75', cash: '3'}, {k: 2, gems: '50', cash: '2'}];

/** Gem price pill: gem + number, LTR isolate. */
const GemPrice: React.FC<{v: string; size?: number; style?: React.CSSProperties}> = ({v, size = 54, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 8, direction: 'ltr', unicodeBidi: 'isolate', background: C.navy, borderRadius: 40, padding: '4px 18px 4px 10px', border: `4px solid ${GEM}`, ...style}}>
    <Gem size={size * 0.85} />
    <span style={{fontFamily: AR, fontWeight: 1000, fontSize: size, color: C.white, lineHeight: 1.1}}>{v}</span>
  </div>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFree = wf('hook', 'مجاني');
  const tWho = wf('hook', 'من');
  const tPrice = wf('hook', 'ثمنه');
  const free = pop(f, tFree - 3, 9);
  const who = pop(f, tWho - 2, 8);
  const price = pop(f, tPrice - 2, 10);
  const settle = (1 - Math.min(1, f / 14)) ** 2;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 640]} tint="#2b3550" />
      <Cam d={d} from={1.1} to={1.0} y={[30, 0]}>
        {/* the hidden pipe: coins leave the back of the free app toward someone unseen */}
        <CoinFlow f={f} from={[640, 520]} to={[900, 330]} ctrl={[930, 560]} n={6} speed={1 + price * 1.2} r={32} />
        <div style={{position: 'absolute', inset: 0, translate: `0px ${settle * 90}px`, rotate: `${settle * 3}deg`}}>
          <Phone x={270} y={400} w={460} h={820}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 800, fontSize: 34, color: '#9fb0c2'}}>متجر التطبيقات</div>
            <AppIcon size={210} style={{left: 115, top: 170}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.white}}>لعبة الجواهر</div>
            <div style={{position: 'absolute', left: 70, right: 70, top: 500, height: 100, borderRadius: 50, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.navy, scale: String(1 + 0.08 * Math.sin(f / 5))}}>تحميل</div>
            <div style={{position: 'absolute', left: 40, right: 40, top: 650, display: 'flex', justifyContent: 'center', gap: 10}}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{fontSize: 40, color: C.gold}}>★</span>)}</div>
          </Phone>
        </div>
        {/* FREE tag swings on the phone */}
        <Tag v="مجاني" rtl w={340} rot={-10 + Math.sin(f / 9) * 4} font={70} style={{left: 90, top: 330, scale: String(0.85 + 0.25 * free)}} />
        {/* who pays? silhouette at the end of the pipe */}
        <div style={{position: 'absolute', left: 840, top: 250, width: 170, height: 170, borderRadius: 85, background: '#0b1118', border: `6px solid ${C.red}`, scale: String(who > 0.01 ? 1.3 - 0.3 * who : 0.001), opacity: Math.min(1, who * 1.5),
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 120, color: C.red, boxShadow: `0 0 ${40 * price}px ${C.red}`}}>؟</div>
        <Sami f={f} x={150} y={930} s={0.48} surprise={who} />
      </Cam>
    </AbsoluteFill>
  );
};

const Download: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDl = wf('download', 'نزل');
  const tGame = wf('download', 'لعبة');
  const tDay = wf('download', 'كل');
  const tPay = wf('download', 'يدفع');
  const tOne = wf('download', 'واحدا');
  const prog = lerp(f, [Math.max(0, tDl - 6), tGame], [0.05, 1], inOut);
  const game = pop(f, tGame - 2, 12);
  const cal = pop(f, tDay - 6, 11);
  const day = 1 + Math.floor(lerp(f, [tDay, tPay - 2], [0, 6]));
  const wallet = pop(f, tPay - 4, 10);
  const ok = pop(f, tOne - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 700]} tint="#1f3044" />
      {/* living-room lamp glow */}
      <div style={{position: 'absolute', left: -200, top: 200, width: 700, height: 700, borderRadius: 350, background: `radial-gradient(circle, ${C.gold}22, transparent 70%)`}} />
      <Cam d={d} from={1.0} to={1.05}>
        <Phone x={520} y={360} w={430} h={780}>
          {/* download screen → game */}
          <div style={{position: 'absolute', inset: 0, opacity: 1 - game}}>
            <AppIcon size={170} style={{left: 116, top: 170}} />
            <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 28, borderRadius: 14, background: '#26384a', overflow: 'hidden'}}>
              <div style={{width: `${prog * 100}%`, height: '100%', background: C.gold}} />
            </div>
            <svg width={90} height={90} viewBox="0 0 100 100" style={{position: 'absolute', left: 158, top: 460}}>
              <path d="M 50 10 L 50 62 M 28 42 L 50 64 L 72 42 M 20 82 L 80 82" stroke={C.gold} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: game, scale: String(0.9 + 0.1 * game)}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.gold}}>لعبة الجواهر</div>
            <Board f={f} w={402} top={150} pulse={1} />
          </div>
        </Phone>
        {/* calendar: every day */}
        <div style={{position: 'absolute', left: 60, top: 330, width: 260, height: 250, borderRadius: 24, background: C.white, scale: String(cal), opacity: Math.min(1, cal * 1.5), boxShadow: '0 20px 50px rgba(0,0,0,0.5)', overflow: 'hidden', rotate: '-4deg'}}>
          <div style={{height: 70, background: C.red, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, lineHeight: '70px'}}>يوم</div>
          <div style={{textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 130, color: C.navy, lineHeight: '170px', direction: 'ltr', unicodeBidi: 'isolate', translate: `0px ${-((f - tDay) % 8 < 3 && f > tDay && f < tPay ? 12 : 0)}px`}}>{Math.min(7, Math.max(1, day))}</div>
        </div>
        <Sami f={f} x={230} y={720} s={0.62} nod={lerp(f, [tGame, tGame + 24], [0, 1])} surprise={0} />
        {/* wallet untouched */}
        <div style={{position: 'absolute', left: 90, top: 1090, width: 300, height: 170, scale: String(wallet), opacity: Math.min(1, wallet * 1.5)}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#6b4a2b', border: `5px solid #8a6a48`}} />
          <div style={{position: 'absolute', left: 150, top: 46, width: 170, height: 80, borderRadius: 20, background: '#5a3d22', border: `4px solid ${C.gold}`}} />
          <div style={{position: 'absolute', left: 30, top: 30, fontFamily: AR, fontWeight: 1000, fontSize: 100, color: C.gold, direction: 'ltr', unicodeBidi: 'isolate', lineHeight: 1}}>0</div>
        </div>
        <Check x={330} y={1060} s={ok} size={110} />
      </Cam>
    </AbsoluteFill>
  );
};

const Ads: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLevel = wf('ads', 'مرحلة');
  const tAd = wf('ads', 'إعلان');
  const tAdv = wf('ads', 'والمعلن');
  const tApp = wf('ads', 'للتطبيق');
  const tAtt = wf('ads', 'انتباهك');
  const level = pop(f, tLevel - 3, 10);
  const ad = pop(f, tAd - 3, 9);
  const pull = lerp(f, [tAdv - 6, tAdv + 12], [0, 1], inOut);
  const adv = pop(f, tAdv - 2, 11);
  const pay = lerp(f, [tApp - 6, tApp + 4], [0, 1]);
  const att = pop(f, tAtt - 2, 10);
  const count = Math.max(1, 5 - Math.floor(Math.max(0, f - tAd) / 22));
  const px = lerp(pull, [0, 1], [300, 120]);
  const ps = lerp(pull, [0, 1], [1, 0.78]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 640]} tint="#1f3044" />
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', left: px, top: 340, width: 480, height: 860, scale: String(ps), transformOrigin: '50% 0%'}}>
          <Phone x={0} y={0} w={480} h={860}>
            <Board f={f} w={452} top={140} pulse={0.4} o={1 - ad * 0.6} />
            {/* level complete banner */}
            <div style={{position: 'absolute', left: 40, right: 40, top: 330, height: 120, borderRadius: 30, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.white,
              scale: String(level * (1 - ad)), opacity: Math.min(1, level * 1.5) * (1 - ad)}}>انتهت المرحلة ✓</div>
            {/* the ad takes over the screen */}
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${C.red}, #7a1f2a)`, translate: `0px ${(1 - ad) * 860}px`}}>
              <div style={{position: 'absolute', left: 24, top: 70, padding: '2px 18px', borderRadius: 12, background: C.gold, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 34, color: C.navy}}>إعلان</div>
              <div style={{position: 'absolute', right: 24, top: 66, width: 64, height: 64, borderRadius: 32, border: `5px solid ${C.white}`, fontFamily: AR, fontWeight: 1000, fontSize: 38, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr'}}>{count}</div>
              {/* product: a soda can */}
              <div style={{position: 'absolute', left: 140, top: 210, width: 170, height: 300, borderRadius: 30, background: `linear-gradient(90deg, #c9ced4, ${C.white} 40%, #aab2ba)`, rotate: `${Math.sin(f / 8) * 6}deg`}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 90, height: 120, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.navy}}>انتعش!</div>
              </div>
              <div style={{position: 'absolute', left: 60, right: 60, top: 600, height: 96, borderRadius: 48, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.red}}>اشترِ الآن</div>
            </div>
          </Phone>
        </div>
        {/* the advertiser pays the app */}
        <div style={{position: 'absolute', left: 690, top: 300, width: 330, height: 300, scale: String(adv), opacity: Math.min(1, adv * 1.5)}}>
          <div style={{position: 'absolute', left: 20, top: 60, width: 290, height: 230, borderRadius: 18, background: C.navy3, border: `5px solid ${C.goldD}`}} />
          <div style={{position: 'absolute', left: 0, top: 30, width: 330, height: 70, borderRadius: 14, background: `repeating-linear-gradient(90deg, ${C.red} 0 41px, ${C.white} 41px 82px)`}} />
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 50 + i * 85, top: 130, width: 60, height: 70, borderRadius: 8, background: '#fff4c8', opacity: 0.85}} />)}
          <div style={{position: 'absolute', left: 0, right: 0, top: 216, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.gold}}>المُعلِن</div>
        </div>
        <CoinFlow f={f} from={[760, 600]} to={[420, 560]} ctrl={[640, 760]} n={6} speed={1.4} o={pay} r={26} />
        {/* attention beam from Sami's eyes to the ad */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: att}}>
          <path d="M 860 870 Q 640 760 420 760" stroke={C.gold} strokeWidth={8} strokeDasharray="22 16" strokeDashoffset={f * 3} fill="none" />
        </svg>
        <Badge text="انتباهك" s={att} x={620} y={1150} size={58} bg={C.gold} fg={C.navy} rot={-3} />
        <Sami f={f} x={880} y={820} s={0.5} flip surprise={ad * 0.5 * (1 - att)} />
      </Cam>
    </AbsoluteFill>
  );
};

const CHIPS: {k: string; x: number; y: number}[] = [{k: 'pin', x: 300, y: 480}, {k: 'ball', x: 200, y: 680}, {k: 'clock', x: 320, y: 880}, {k: 'search', x: 180, y: 1060}];
const Data: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCollect = wf('data', 'تجمع');
  const tInfo = wf('data', 'معلومات');
  const tShow = wf('data', 'لتظهر');
  const tAds = wf('data', 'إعلانات');
  const tFit = wf('data', 'تناسب');
  const tInt = wf('data', 'اهتماماتك');
  const folder = pop(f, tCollect - 6, 11);
  const card = pop(f, tAds - 3, 10);
  const fit = pop(f, tFit - 2, 10);
  const link = lerp(f, [tInt - 4, tInt + 10], [0, 1], inOut);
  const shown = lerp(f, [tShow - 4, tShow + 8], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#232e44" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* the profile folder that fills with chips */}
        <div style={{position: 'absolute', left: 640, top: 330, width: 360, height: 280, scale: String(folder), opacity: Math.min(1, folder * 1.5)}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 150, height: 50, borderRadius: '18px 18px 0 0', background: C.goldD}} />
          <div style={{position: 'absolute', left: 0, top: 36, width: 360, height: 244, borderRadius: 22, background: `linear-gradient(160deg, ${C.gold}, ${C.goldD})`, boxShadow: '0 30px 70px rgba(0,0,0,0.5)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.navy}}>ملفٌّ عنك</div>
        </div>
        {/* chips fly from Sami's phone into the folder, one by one */}
        {CHIPS.map((c, i) => {
          const at = (i < 2 ? tCollect : tInfo) - 6 + (i % 2) * 6;
          const s = pop(f, at, 11);
          const fly = lerp(f, [at + 10, at + 26], [0, 1], inOut);
          const x = lerp(fly, [0, 1], [c.x, 700 + i * 80]);
          const y = lerp(fly, [0, 1], [c.y, 540]) - Math.sin(fly * Math.PI) * 120;
          const isBall = c.k === 'ball';
          const backOut = isBall ? link : 0;
          return <Chip key={i} k={c.k} x={lerp(backOut, [0, 1], [x, 780])} y={lerp(backOut, [0, 1], [y, 820])} s={s * (1 - fly * 0.35) * (1 - backOut * 0.65)} />;
        })}
        {/* matched ad comes back out */}
        <div style={{position: 'absolute', left: 560, top: 720, width: 440, height: 380, borderRadius: 30, background: C.navy3, border: `6px solid ${C.gold}`, scale: String(card), opacity: Math.min(1, card * 1.5) * shown, boxShadow: `0 0 ${50 * fit}px ${C.gold}88, 0 30px 70px rgba(0,0,0,0.5)`}}>
          <div style={{position: 'absolute', left: 20, top: 16, padding: '0 14px', borderRadius: 10, background: C.gold, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 30, color: C.navy}}>إعلان</div>
          <svg width={200} height={200} viewBox="0 0 100 100" style={{position: 'absolute', left: 120, top: 70, rotate: `${f * 3}deg`}}>
            <circle cx={50} cy={50} r={44} fill={C.white} /><path d="M 50 30 L 69 44 L 62 66 L 38 66 L 31 44 Z" fill={C.navy} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 286, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.white}}>كرةُ الموسم</div>
        </div>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: link}}>
          <path d="M 760 610 Q 830 660 790 740" stroke={C.gold} strokeWidth={8} strokeDasharray="18 14" strokeDashoffset={-f * 3} fill="none" />
        </svg>
        <Badge text="تناسب اهتماماتك" s={fit} x={500} y={1150} size={50} bg={C.gold} fg={C.navy} rot={-3} />
        <Sami f={f} x={210} y={800} s={0.55} arm={0.55}>
          <rect x={60} y={250} width={70} height={120} rx={14} fill="#0b1118" stroke="#2d4258" strokeWidth={6} />
        </Sami>
      </Cam>
      <Source text="FTC staff report (Sep 2024) · FTC consumer guide on mobile apps" f={f} at={tInfo} y={1290} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWay = wf('reveal', 'الطريق');
  const tSmart = wf('reveal', 'فأذكى');
  const tShop = wf('reveal', 'سوق');
  const tMoney = wf('reveal', 'بالمال');
  const tGems = wf('reveal', 'بالجواهر');
  const way = pop(f, tWay - 3, 10);
  const smart = pop(f, tSmart - 2, 9);
  const shop = lerp(f, [tShop - 6, tShop + 12], [0, 1], inOut);
  const cross = lerp(f, [tMoney - 2, tMoney + 8], [0, 1], inOut);
  const flip = lerp(f, [tGems - 4, tGems + 10], [0, 1], inOut);
  const burst = Math.max(0, f - tGems);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#3a2027" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* "the second way" plate */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, direction: 'rtl', scale: String(way), opacity: Math.min(1, way * 1.4) * (1 - shop * 0.0)}}>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 72, color: C.white, textShadow: '0 8px 24px #000'}}>الطريق الثاني</span>
          <span style={{width: 96, height: 96, borderRadius: 48, background: C.gold, color: C.navy, fontFamily: AR, fontWeight: 1000, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr'}}>2</span>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.gold, scale: String(smart), display: 'inline-block'}}>أذكى</span>
        </div>
        {/* the in-game shop slides up out of the game */}
        <div style={{position: 'absolute', left: 70, top: 420, width: 940, height: 800, translate: `0px ${(1 - shop) * 900}px`}}>
          <div style={{position: 'absolute', left: 14, top: 18, width: 940, height: 800, borderRadius: 40, background: '#070b10'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: `linear-gradient(170deg, ${C.navy3}, ${C.navy2})`, border: `6px solid ${C.goldD}`, overflow: 'hidden'}}>
            <div style={{height: 110, background: `repeating-linear-gradient(90deg, ${C.red} 0 78px, ${C.white} 78px 156px)`, borderBottom: `8px solid ${C.goldD}`}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center'}}>
              <span style={{display: 'inline-block', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.navy, background: C.gold, padding: '0 34px', borderRadius: 16}}>سوق اللعبة</span>
            </div>
            {ITEMS.map((it, i) => {
              const fl = lerp(flip, [i * 0.12, 0.64 + i * 0.12], [0, 1]);
              const showGem = fl > 0.5;
              const rotY = showGem ? (1 - fl) * 180 : fl * 180;
              return (
                <div key={i} style={{position: 'absolute', left: 40 + (2 - i) * 290, top: 170, width: 270, height: 560, borderRadius: 28, background: 'rgba(255,255,255,0.05)', border: `4px solid ${C.navy3}`}}>
                  <div style={{position: 'absolute', left: 45, top: 40, translate: `0px ${Math.sin(f / 10 + i) * 8}px`}}><Item k={it.k} size={180} /></div>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 330, height: 120, display: 'flex', justifyContent: 'center', transform: `perspective(600px) rotateY(${rotY}deg)`}}>
                    {showGem ? <GemPrice v={it.gems} size={60} style={{height: 92}} /> : <Bill v={it.cash} w={190} cross={cross} style={{position: 'relative'}} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* gem burst on «بالجواهر» */}
        {burst > 0 && burst < 24 && Array.from({length: 8}).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const r = 120 + burst * 22;
          return <Gem key={i} size={56} glow={1} style={{position: 'absolute', left: 540 + Math.cos(a) * r - 28, top: 860 + Math.sin(a) * r * 0.8 - 28, opacity: 1 - burst / 24, rotate: `${burst * 8}deg`}} />;
        })}
      </Cam>
    </AbsoluteFill>
  );
};

const Gems: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBuy = wf('gems', 'تشتري');
  const tOnce = wf('gems', 'مرة');
  const tSpend = wf('gems', 'تنفقها');
  const tBit = wf('gems', 'شيئا');
  const tBit2 = wf('gems', 'فشيئا');
  const tHard = wf('gems', 'فيصعب');
  const tReal = wf('gems', 'الحقيقي');
  const bill = lerp(f, [tBuy - 6, tOnce], [0, 1], inOut);
  const bag = pop(f, tOnce - 2, 10);
  const spends = [tSpend, tBit, tBit2].map((t) => lerp(f, [t - 4, t + 12], [0, 1], inOut));
  const costs = [75, 150, 50];
  const bal = 500 - costs.reduce((a, c, i) => a + c * (spends[i] >= 1 ? 1 : 0), 0);
  const fog = lerp(f, [tHard - 4, tReal + 4], [0, 1], inOut);
  const q = pop(f, tReal - 2, 9);
  const hit = Math.max(...[tSpend, tBit, tBit2].map((t) => Math.max(0, 1 - Math.abs(f - (t + 12)) / 7)));
  const shake = hit * Math.sin(f * 2.2) * 10;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2c2230" />
      <Cam d={d} from={1.0} to={1.05} x={[0, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
        {/* balance counter */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', scale: String(bag * (1 + 0.28 * hit)), opacity: Math.min(1, bag * 1.5), rotate: `${hit * 4}deg`}}>
          <GemPrice v={String(bal)} size={96} style={{padding: '8px 36px 8px 20px', background: hit > 0.2 ? '#5a1a22' : C.navy, boxShadow: `0 0 ${60 * hit}px ${GEM}`}} />
        </div>
        {/* bill goes in once → gem bag */}
        <Bill v="20" w={240} style={{left: lerp(bill, [0, 1], [760, 420]), top: lerp(bill, [0, 1], [520, 600]), opacity: 1 - lerp(f, [tOnce - 2, tOnce + 6], [0, 1]), rotate: `${(1 - bill) * 14}deg`}} />
        <div style={{position: 'absolute', left: 400, top: 520, width: 280, height: 300, scale: String(0.6 + 0.4 * bag), opacity: Math.min(1, bag * 1.5)}}>
          <svg width={280} height={300} viewBox="0 0 280 300">
            <path d="M 90 60 Q 140 30 190 60 L 175 90 Q 270 150 250 240 Q 230 300 140 300 Q 50 300 30 240 Q 10 150 105 90 Z" fill="#7a3b1e" />
            <path d="M 95 70 Q 140 52 185 70" stroke={C.gold} strokeWidth={10} fill="none" />
          </svg>
          {[0, 1, 2].map((i) => <Gem key={i} size={70} glow={0.6} style={{position: 'absolute', left: 60 + i * 60, top: 20 - (i % 2) * 20}} />)}
        </div>
        {/* gems leave piece by piece to three items */}
        {ITEMS.map((it, i) => {
          const order = [1, 0, 2][i];
          const p = spends[order];
          const x = 120 + i * 320;
          return (
            <div key={i}>
              <div style={{position: 'absolute', left: x, top: 900, width: 200, height: 200, borderRadius: 30, background: p >= 1 ? `rgba(46,158,91,${0.15 + 0.5 * Math.max(0, 1 - (p - 1))})` : 'rgba(255,255,255,0.06)', border: `6px solid ${p >= 1 ? C.green : C.navy3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(1 + 0.25 * Math.sin(Math.min(1, p) * Math.PI)), boxShadow: p >= 1 ? `0 0 40px ${C.green}88` : undefined}}>
                <Item k={it.k} size={140} />
              </div>
              {p > 0 && p < 1 && <Gem size={60} glow={1} style={{position: 'absolute', left: lerp(p, [0, 1], [510, x + 70]), top: lerp(p, [0, 1], [700, 930]) - Math.sin(p * Math.PI) * 140}} />}
              <div style={{position: 'absolute', left: x + 50, top: 1090, opacity: p >= 1 ? 1 : 0.0, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: GEM}}>-{costs[order]}</div>
            </div>
          );
        })}
        {/* the real price fogs over */}
        <div style={{position: 'absolute', left: 760, top: 560, width: 260, height: 180}}>
          <div style={{filter: `blur(${fog * 9}px)`, opacity: 1 - fog * 0.35}}>
            <Bill v="20" w={240} style={{left: 0, top: 20}} />
          </div>
          <div style={{position: 'absolute', left: 70, top: -30, fontFamily: AR, fontWeight: 1000, fontSize: 170, color: C.red, scale: String(q), opacity: Math.min(1, q * 1.5), textShadow: '0 0 30px #000'}}>؟</div>
        </div>
        <Badge text="أين السعر الحقيقي؟" s={q} y={1165} size={48} bg={C.red} fg={C.white} rot={-3} />
        <Sami f={f} x={140} y={600} s={0.42} surprise={q} />
        </div>
      </Cam>
      <Source text="Norwegian Consumer Council · 'Getting played' (2024)" f={f} at={tHard} y={1290} />
    </AbsoluteFill>
  );
};

const Rule: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBodies = wf('rule', 'هيئات');
  const tEu = wf('rule', 'أوروبا');
  const tShow = wf('rule', 'عرض');
  const tMoney = wf('rule', 'بالمال');
  const tAlso = wf('rule', 'أيضا');
  const seal = pop(f, Math.max(0, tBodies - 14), 11);
  const eu = pop(f, tEu - 3, 10);
  const card = pop(f, tShow - 4, 11);
  const cash = lerp(f, [tMoney - 4, tMoney + 10], [0, 1], inOut);
  const also = pop(f, tAlso - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 620]} tint="#1c2b4a" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* consumer-protection seal with a ring of stars */}
        <div style={{position: 'absolute', left: 390, top: 260, width: 300, height: 300, scale: String(seal), opacity: Math.min(1, seal * 1.5)}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 150, background: '#123a8a', boxShadow: `0 0 ${60 * eu}px #3a6bd6`}} />
          {Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2 + f / 120;
            const on = lerp(f, [tEu - 6 + i, tEu + i], [0.25, 1]);
            return <div key={i} style={{position: 'absolute', left: 150 + Math.cos(a) * 100 - 20, top: 150 + Math.sin(a) * 100 - 22, fontSize: 40, color: C.gold, opacity: on, fontFamily: AR}}>★</div>;
          })}
          <svg width={110} height={130} viewBox="0 0 100 120" style={{position: 'absolute', left: 95, top: 85}}>
            <path d="M 50 6 L 92 22 L 92 60 Q 92 98 50 114 Q 8 98 8 60 L 8 22 Z" fill={C.gold} />
            <path d="M 30 60 L 46 76 L 72 44" stroke={C.navy} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.white, opacity: fadeIn(f, tBodies - 4, 8)}}>حماية المستهلك</div>
        {/* the item card: gem price + real money */}
        <div style={{position: 'absolute', left: 150, top: 690, width: 780, height: 420, borderRadius: 36, background: `linear-gradient(170deg, ${C.navy3}, ${C.navy2})`, border: `6px solid ${C.goldD}`, scale: String(card), opacity: Math.min(1, card * 1.5), boxShadow: `0 0 ${50 * also}px ${C.gold}66, 0 40px 90px rgba(0,0,0,0.6)`}}>
          <div style={{position: 'absolute', right: 40, top: 60}}><Item k={0} size={220} /></div>
          <div style={{position: 'absolute', left: 60, top: 70, scale: String(1 + 0.06 * also)}}><GemPrice v="150" size={80} /></div>
          <div style={{position: 'absolute', left: 60, top: 230, display: 'flex', alignItems: 'center', gap: 20, direction: 'ltr', opacity: cash, translate: `${(1 - cash) * -120}px 0px`}}>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 80, color: C.gold}}>=</span>
            <Bill v="6" w={230} style={{position: 'relative'}} />
          </div>
        </div>
        <Check x={850} y={640} s={also} size={120} />
      </Cam>
      <Source text="EU CPC Network · Key Principles on in-game virtual currencies (2025)" f={f} at={tBodies} y={1290} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFree = wf('payoff', 'المجاني');
  const tTrick = wf('payoff', 'خدعة');
  const tModel = wf('payoff', 'نموذج');
  const tBtn = wf('payoff', 'زر');
  const tConv = wf('payoff', 'حول');
  const tMoney = wf('payoff', 'مال');
  const app = pop(f, Math.max(0, tFree - 10), 11);
  const ok = pop(f, tTrick - 2, 9);
  const model = lerp(f, [tModel - 4, tModel + 12], [0, 1], inOut);
  const out = lerp(f, [tBtn - 10, tBtn], [0, 1], inOut);
  const btn = pop(f, tBtn - 4, 10);
  const conv = lerp(f, [tConv - 2, tMoney + 4], [0, 1], inOut);
  const money = pop(f, tMoney - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#24382a" />
      <Cam d={d} from={1.05} to={1.0}>
        {/* part 1: the business model diagram */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - out, scale: String(1 - out * 0.1)}}>
          <AppIcon size={230} style={{left: 425, top: 560, scale: String(app)}} />
          <div style={{position: 'absolute', left: 200, top: 400, opacity: model, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.white, background: C.navy3, padding: '6px 26px', borderRadius: 20, border: `4px solid ${C.gold}`}}>إعلانات</div>
          <div style={{position: 'absolute', left: 640, top: 400, opacity: model, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.white, background: C.navy3, padding: '6px 26px', borderRadius: 20, border: `4px solid ${GEM}`}}>مشتريات</div>
          <CoinFlow f={f} from={[310, 480]} to={[520, 640]} ctrl={[330, 640]} n={4} o={model} r={22} />
          <CoinFlow f={f} from={[760, 480]} to={[560, 640]} ctrl={[760, 640]} n={4} o={model} r={24} gem />
          <Badge text="ليس خدعة ✓" s={ok} y={880} size={58} bg={C.green} fg={C.white} rot={-3} />
        </div>
        {/* part 2: before the buy button, convert */}
        <div style={{position: 'absolute', inset: 0, opacity: out}}>
          <div style={{position: 'absolute', left: 180, top: 380, width: 720, height: 150, borderRadius: 75, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, scale: String(btn), boxShadow: `0 0 60px ${C.gold}88`}}>
            <span style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.navy}}>شراء</span>
            <GemPrice v="150" size={64} />
          </div>
          {/* converter */}
          <div style={{position: 'absolute', left: 150, top: 640, width: 780, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'space-between', direction: 'ltr', opacity: Math.min(1, conv * 3)}}>
            <GemPrice v="150" size={70} />
            <svg width={200} height={80} viewBox="0 0 200 80"><path d={`M 10 40 L ${10 + 170 * conv} 40`} stroke={C.gold} strokeWidth={12} strokeLinecap="round" /><path d={`M ${150 * conv + 10} 14 L ${180 * conv + 10} 40 L ${150 * conv + 10} 66`} stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round" opacity={conv} /></svg>
            <div style={{width: 240, height: 120, position: 'relative', scale: String(money), opacity: Math.min(1, money * 1.5)}}><Bill v="6" w={240} style={{left: 0, top: 0}} /></div>
          </div>
          <Hand x={760} y={lerp(btn, [0, 1], [900, 520]) + Math.sin(f / 6) * 10} rot={-14} s={0.85} />
        </div>
        <Sami f={f} x={140} y={900} s={0.45} nod={lerp(f, [tMoney, tMoney + 20], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const Hand: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <svg width={160} height={240} viewBox="0 0 200 300" style={{position: 'absolute', left: x, top: y, rotate: `${rot}deg`, scale: String(s), transformOrigin: '30% 0%'}}>
    <path d="M 60 40 Q 60 0 90 0 Q 120 0 120 40 L 120 150 Q 170 150 175 200 L 175 300 L 40 300 L 40 170 Q 40 140 60 140 Z" fill={C.skin} stroke="#c9a07a" strokeWidth={6} />
  </svg>
);

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const pipes = lerp(f, [0, 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* callback to the hook: the same free app, now both pipes are visible */}
        <CoinFlow f={f} from={[360, 760]} to={[80, 620]} ctrl={[120, 840]} n={5} o={pipes} r={24} />
        <CoinFlow f={f} from={[720, 760]} to={[1000, 620]} ctrl={[960, 840]} n={5} o={pipes} r={28} gem />
        <div style={{position: 'absolute', inset: 0, scale: '0.82', translate: '0px 60px'}}>
          <Phone x={300} y={420} w={480} h={820}>
            <AppIcon size={210} style={{left: 125, top: 170}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.white}}>لعبة الجواهر</div>
            <Board f={f} w={452} top={520} pulse={0.5} o={0.5} />
          </Phone>
        </div>
        <Tag v="مجاني" rtl w={300} rot={8 + Math.sin(f / 9) * 4} font={62} style={{left: 620, top: 490}} />
        <Sami f={f} x={150} y={930} s={0.46} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, download: Download, ads: Ads, data: Data, reveal: Reveal, gems: Gems, rule: Rule, payoff: Payoff, outro: Outro};

export const Ep08Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['مجاني', 'ثمنه', 'فلسا', 'إعلان', 'انتباهك', 'معلومات', 'اهتماماتك', 'فأذكى', 'سوق', 'بالجواهر', 'الجواهر', 'الحقيقي', 'أوروبا', 'بالمال', 'خدعة', 'نموذج', 'حول', 'مال']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
