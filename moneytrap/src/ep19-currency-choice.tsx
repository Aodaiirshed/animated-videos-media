import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep19_scenes.json';

// الفخ المالي — EP19 «سؤالٌ واحدٌ على الشاشة… جعلَ سامي يدفعُ أكثر.» (dynamic currency conversion at a card terminal abroad).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Coin, Lens, Label, Chip, Bill) from the pilot/EP18; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep19Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- EP19 objects: card terminal, currency buttons, finger, receipt, suitcase, plane, handbag, converter, bank, shield, EU stars ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const TEAL = '#1f6f78';
const PAPER = '#f3efe6';

/** Currency choice button: Arabic label on top, LTR amount below (separate lines; digits never inside Arabic text). */
const CurBtn: React.FC<{x: number; y: number; w?: number; label: string; amt: string; s?: number; on?: number; press?: number; tone?: 'gold' | 'red' | 'plain'; size?: number}> = ({x, y, w = 360, label, amt, s = 1, on = 0, press = 0, tone = 'plain', size = 1}) => {
  const bg = tone === 'gold' ? C.gold : tone === 'red' ? C.red : '#e8ecf0';
  const fg = tone === 'plain' ? C.navy : tone === 'gold' ? C.navy : C.white;
  const h = 190 * size;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(s * (1 - 0.06 * press)), opacity: Math.min(1, s * 1.6)}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 12 - 8 * press, bottom: -12 + 8 * press, borderRadius: 30, background: tone === 'gold' ? C.goldD : tone === 'red' ? C.redD : '#9aa6b2'}} />
      <div style={{position: 'absolute', inset: 0, top: 8 * press, borderRadius: 30, background: bg, border: `6px solid ${C.white}`, boxShadow: `0 18px 30px rgba(0,0,0,0.45)${on > 0.02 ? `, 0 0 ${70 * on}px ${bg}` : ''}`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 14 * size, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46 * size, color: fg, lineHeight: 1.1}}>{label}</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 10 * size, textAlign: 'center', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 84 * size, color: fg, lineHeight: 1.1}}>{amt}</div>
      </div>
    </div>
  );
};

/** 2.5D card terminal. x,y = top-left. Screen content via children (screen is w-60 wide, 0.5h tall). */
const Terminal: React.FC<{x: number; y: number; w?: number; s?: number; tilt?: number; rot?: number; glow?: number; screen?: string; children?: React.ReactNode; o?: number}> = ({x, y, w = 620, s = 1, tilt = 0, rot = 0, glow = 0, screen = '#0e2a2f', children, o = 1}) => {
  const h = w * 1.42;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transform: `perspective(1600px) rotateX(${tilt}deg) rotate(${rot}deg)`, transformOrigin: '50% 60%'}}>
      <div style={{position: 'absolute', left: 16, top: 22, width: w, height: h, borderRadius: w * 0.12, background: '#05080c', opacity: 0.55}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: w * 0.12, background: 'linear-gradient(160deg,#3a4b5c 0%,#25313d 60%,#1a232c 100%)', border: '4px solid #4b5d70', boxShadow: glow > 0.02 ? `0 0 ${90 * glow}px ${C.gold}` : '0 40px 80px rgba(0,0,0,0.55)'}} />
      {/* screen */}
      <div style={{position: 'absolute', left: 30, right: 30, top: 34, height: h * 0.52, borderRadius: 26, background: screen, border: '6px solid #0a0f15', overflow: 'hidden', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.5)'}}>
        <div style={{position: 'absolute', left: -w * 0.3, top: -h * 0.3, width: w * 0.5, height: h, rotate: '25deg', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)'}} />
        {children}
      </div>
      {/* keypad */}
      <div style={{position: 'absolute', left: w * 0.12, right: w * 0.12, top: h * 0.62, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: w * 0.035}}>
        {Array.from({length: 12}).map((_, i) => (
          <div key={i} style={{height: h * 0.062, borderRadius: 14, background: i === 9 ? C.red : i === 11 ? C.green : i === 10 ? C.gold : '#5a6d80', boxShadow: '0 6px 0 rgba(0,0,0,0.4)'}} />
        ))}
      </div>
    </div>
  );
};

/** Pointing finger (hand from the bottom-right). tip = (x,y). */
const Finger: React.FC<{x: number; y: number; s?: number; press?: number; o?: number; rot?: number}> = ({x, y, s = 1, press = 0, o = 1, rot = -18}) => (
  <svg width={260} height={520} viewBox="0 0 260 520" style={{position: 'absolute', left: x - 40 * s, top: y - 10 * s + press * 14, width: 260 * s, height: 520 * s, overflow: 'visible', opacity: o, transform: `rotate(${rot}deg)`, transformOrigin: `${40 * s}px ${10 * s}px`}}>
    <rect x={10} y={0} width={60} height={200} rx={30} fill={C.skin} />
    <ellipse cx={40} cy={20} rx={20} ry={14} fill="#f3dcc6" />
    <path d="M 0 170 Q -10 330 60 420 L 230 420 Q 260 300 210 200 Q 180 170 150 190 Q 130 150 100 170 Q 80 140 60 160 Z" fill={C.skin} />
    <path d="M 70 175 Q 70 240 80 250 M 120 180 Q 125 240 130 250 M 165 195 Q 172 245 180 255" stroke="#c99d7a" strokeWidth={5} fill="none" />
    <rect x={30} y={400} width={230} height={140} rx={20} fill={C.navy3} />
    <rect x={30} y={400} width={230} height={26} fill={C.gold} />
  </svg>
);

/** Receipt strip coming out of a slot. x = centre, y = top, len 0..1. */
const Receipt: React.FC<{x: number; y: number; w?: number; len: number; amt: string; label?: string; ink?: string; rot?: number; slice?: number}> = ({x, y, w = 300, len, amt, label, ink = C.navy, rot = 0, slice = 0}) => {
  const H0 = 380;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: H0 * len, overflow: 'hidden', rotate: `${rot}deg`, transformOrigin: '50% 0'}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: H0, background: PAPER, boxShadow: '0 18px 30px rgba(0,0,0,0.45)', WebkitMaskImage: 'linear-gradient(to bottom, #000 92%, transparent 100%)'}}>
        {label && <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: '#55606b'}}>{label}</div>}
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 36 + i * 14, right: 36, top: 100 + i * 34, height: 12, borderRadius: 6, background: '#c9c1b0'}} />)}
        <div style={{position: 'absolute', left: 20, right: 20, top: 214, height: 4, borderTop: '4px dashed #9a9384'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 104, color: ink, lineHeight: 1.1}}>{amt}</div>
        <div style={{position: 'absolute', left: 30, right: 30, top: 236, height: 116, borderRadius: 16, background: C.gold, opacity: 0.35 * slice}} />
      </div>
    </div>
  );
};

/** Suitcase. x,y = bottom-centre. */
const Suitcase: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <div style={{position: 'absolute', left: x - 110, top: y - 300, width: 220, height: 300, scale: String(s), rotate: `${rot}deg`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: 70, top: 0, width: 80, height: 60, border: '10px solid #9aa6b2', borderBottom: 'none', borderRadius: '20px 20px 0 0'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 50, bottom: 24, borderRadius: 26, background: `linear-gradient(135deg, ${TEAL}, #134a51)`, border: '5px solid #0d3338'}}>
      {[0.25, 0.5, 0.75].map((p) => <div key={p} style={{position: 'absolute', top: 10, bottom: 10, left: `${p * 100}%`, width: 6, background: 'rgba(0,0,0,0.25)'}} />)}
      <div style={{position: 'absolute', left: 30, top: 40, width: 70, height: 46, borderRadius: 8, background: C.gold, rotate: '-8deg'}} />
    </div>
    {[40, 180].map((xx) => <div key={xx} style={{position: 'absolute', left: xx - 14, bottom: 0, width: 28, height: 28, borderRadius: 14, background: '#0a0f15'}} />)}
  </div>
);

/** Airplane silhouette. */
const Plane: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = -12, o = 1}) => (
  <svg width={360} height={160} viewBox="0 0 360 160" style={{position: 'absolute', left: x - 180, top: y - 80, scale: String(s), rotate: `${rot}deg`, overflow: 'visible', opacity: o}}>
    <path d="M 10 80 Q 30 64 300 66 Q 350 70 350 80 Q 350 90 300 94 Q 30 96 10 80 Z" fill={C.white} />
    <path d="M 150 70 L 100 0 L 140 0 L 220 70 Z" fill="#cfd6dd" />
    <path d="M 150 90 L 100 160 L 140 160 L 220 90 Z" fill="#cfd6dd" />
    <path d="M 30 72 L 10 30 L 40 30 L 70 70 Z" fill={C.gold} />
    {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={210 + i * 16} cy={78} r={4} fill={TEAL} />)}
  </svg>
);

/** Handbag (the purchase). x,y = bottom-centre. */
const Handbag: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <div style={{position: 'absolute', left: x - 150, top: y - 260, width: 300, height: 260, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: 70, top: 0, width: 160, height: 120, border: `14px solid ${C.redD}`, borderBottom: 'none', borderRadius: '80px 80px 0 0'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 90, bottom: 0, borderRadius: '30px 30px 40px 40px', background: `linear-gradient(160deg, ${C.red}, ${C.redD})`, boxShadow: '0 24px 40px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: 120, top: 30, width: 60, height: 40, borderRadius: 8, background: C.gold}} />
    </div>
  </div>
);

/** Converter box with turning gears (the terminal provider's own rate). */
const Gear: React.FC<{x: number; y: number; r: number; a: number; color?: string}> = ({x, y, r, a, color = C.gold}) => (
  <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{position: 'absolute', left: x - r * 1.3, top: y - r * 1.3, overflow: 'visible'}}>
    <g transform={`rotate(${a})`}>
      {Array.from({length: 10}).map((_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.22} width={r * 0.32} height={r * 0.4} rx={4} fill={color} transform={`rotate(${i * 36})`} />)}
      <circle r={r} fill={color} />
      <circle r={r * 0.4} fill={C.navy} />
    </g>
  </svg>
);

/** Bank building icon (no brand). x,y = top-left, w. */
const Bank: React.FC<{x: number; y: number; w?: number; s?: number; color?: string}> = ({x, y, w = 220, s = 1, color = C.white}) => (
  <svg width={w} height={w * 0.9} viewBox="0 0 220 200" style={{position: 'absolute', left: x, top: y, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <path d="M 10 70 L 110 10 L 210 70 Z" fill={color} />
    {[30, 75, 125, 170].map((xx) => <rect key={xx} x={xx} y={80} width={22} height={90} rx={4} fill={color} />)}
    <rect x={10} y={172} width={200} height={20} rx={4} fill={color} />
  </svg>
);

/** Shield (consumer body). */
const Shield: React.FC<{x: number; y: number; w?: number; s?: number}> = ({x, y, w = 200, s = 1}) => (
  <svg width={w} height={w * 1.15} viewBox="0 0 200 230" style={{position: 'absolute', left: x, top: y, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <path d="M 100 6 L 190 40 Q 190 160 100 224 Q 10 160 10 40 Z" fill={C.green} stroke={C.white} strokeWidth={8} />
    <path d="M 60 110 L 90 140 L 145 80" stroke={C.white} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Ring of twelve stars (EU). */
const Stars: React.FC<{x: number; y: number; r?: number; s?: number; a?: number}> = ({x, y, r = 120, s = 1, a = 0}) => (
  <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{position: 'absolute', left: x - r * 1.3, top: y - r * 1.3, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <circle r={r * 1.25} fill="#1d3f8f" />
    {Array.from({length: 12}).map((_, i) => {
      const t = (i / 12) * Math.PI * 2 + a;
      const pts = Array.from({length: 10}).map((__, k) => {
        const rr = k % 2 === 0 ? r * 0.16 : r * 0.07;
        const tt = (k / 10) * Math.PI * 2 - Math.PI / 2;
        return `${Math.cos(t) * r * 0.85 + Math.cos(tt) * rr},${Math.sin(t) * r * 0.85 + Math.sin(tt) * rr}`;
      }).join(' ');
      return <polygon key={i} points={pts} fill={C.gold} />;
    })}
  </svg>
);

/** Screen question used inside the terminal. */
const ScreenAsk: React.FC<{f: number; ask: number; b1: number; b2: number; pick?: number; pickEuro?: number; size?: number; w?: number}> = ({ask, b1, b2, pick = 0, pickEuro = 0, size = 0.82, w = 560}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.white, opacity: Math.min(1, ask * 1.6), scale: String(0.8 + 0.2 * Math.min(1, ask))}}>بأيّ عملة؟</div>
    <CurBtn x={w * 0.73} y={250} w={w * 0.44} label="يورو" amt="€100" s={b1} size={size} tone={pickEuro > 0.5 ? 'gold' : 'plain'} on={pickEuro} press={pickEuro > 0.5 ? bump(pickEuro * 20, 12, 8) : 0} />
    <CurBtn x={w * 0.27} y={250} w={w * 0.44} label="عملة بلدك" amt="420" s={b2} size={size} tone={pick > 0.5 ? 'red' : 'plain'} on={pick} />
  </>
);

/* ---------------- scenes ---------------- */
const SW = 548; // terminal screen inner width at w=620

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tOne = wf('hook', 'واحد');
  const tScreen = wf('hook', 'الشاشة');
  const tMade = wf('hook', 'جعل');
  const tSami = wf('hook', 'سامي');
  const tMore = wf('hook', 'أكثر');
  const term = pop(f, -30, 10);
  const press = lerp(f, [tMade - 6, tMade + 2], [0, 1], inOut);
  const pick = lerp(f, [tMade, tMade + 4], [0, 1]);
  const rec = lerp(f, [tSami, tMore + 4], [0, 1], inOut);
  const up = pop(f, tMore - 6, 8);
  const shake = bump(f, tMore + 2, 5) * Math.sin(f * 2.6) * 8;
  const fingerX = lerp(press, [0, 1], [640, 440]);
  const fingerY = lerp(press, [0, 1], [900, 655]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 560]} tint="#2b6d73" />
      <Cam d={d} from={1.1} to={1.0} y={[40, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Terminal x={230} y={300} w={620} s={term} tilt={lerp(f, [0, 30], [14, 6])} rot={-3 + Math.sin(f / 16)} glow={0.25 + 0.4 * bump(f, tScreen, 10)}>
            <ScreenAsk f={f} ask={pop(f, -30, 9) * (1 + 0.2 * bump(f, tOne, 6))} b1={pop(f, -30, 9)} b2={pop(f, -30, 9) * (1 + 0.12 * bump(f, tScreen, 6))} pick={pick} w={SW} />
          </Terminal>
          <Finger x={fingerX} y={fingerY} s={1.05} press={bump(f, tMade + 1, 4)} rot={-20} />
          <div style={{position: 'absolute', left: 640, top: 1010, scale: String(rec), opacity: Math.min(1, rec * 1.6), rotate: '6deg'}}>
            <Receipt x={150} y={0} len={1} amt="420" ink={C.red} />
          </div>
          <Chip x={930} y={1000} s={up} v="▲" size={90} rot={0} />
        </div>
      </Cam>
      <AbsoluteFill style={{background: C.red, opacity: bump(f, tMore + 2, 6) * 0.14}} />
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTrip = wf('situation', 'رحلته');
  const tBought = wf('situation', 'اشترى');
  const tBag = wf('situation', 'حقيبة');
  const t100 = wf('situation', 'بمئة');
  const tAsked = wf('situation', 'فسألته');
  const tMachine = wf('situation', 'الآلة');
  const tEuro = wf('situation', 'باليورو');
  const tHome = wf('situation', 'بعملة');
  const tChose = wf('situation', 'فاختار');
  const tSee = wf('situation', 'ليرى');
  const tClear = wf('situation', 'واضحا');
  const plane = lerp(f, [-4, tBought], [0, 1]);
  const walk = lerp(f, [tTrip - 6, tBag], [0, 1], inOut);
  const bag = pop(f, tBag - 3, 9);
  const tag = pop(f, t100 - 3, 8);
  const p2 = lerp(f, [tAsked - 8, tAsked + 4], [0, 1], inOut);   // phase 2: the terminal asks
  const ask = pop(f, tAsked - 6, 9) * (1 + 0.15 * bump(f, tMachine, 6));
  const b1 = pop(f, tEuro - 4, 8) * (1 + 0.15 * bump(f, tEuro + 2, 6));
  const b2 = pop(f, tHome - 4, 8) * (1 + 0.15 * bump(f, tHome + 2, 6));
  const press = lerp(f, [tChose - 6, tChose + 2], [0, 1], inOut);
  const pick = lerp(f, [tChose, tChose + 4], [0, 1]);
  const think = pop(f, tSee - 3, 9);
  const eye = pop(f, tClear - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint="#1f5a60" />
      <Cam d={d} from={1.0} to={1.04}>
        {/* phase 1: travel + the 100-euro bag */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2, translate: `${-200 * p2}px 0px`}}>
          <Plane x={lerp(plane, [0, 1], [1250, -200])} y={lerp(plane, [0, 1], [520, 300])} s={0.9} o={plane < 0.99 ? 1 : 0} />
          <Label text="في رحلته" y={262} size={60} color={C.gold} s={pop(f, tTrip - 2, 9)} />
          <Sami f={f} x={lerp(walk, [0, 1], [1180, 360])} y={640} s={0.68} walk={walk < 0.98} flip={walk < 0.98} surprise={0.3 * bag} />
          <Suitcase x={lerp(walk, [0, 1], [1320, 210])} y={1080} s={0.8} rot={walk < 0.98 ? Math.sin(f / 3.2) * 3 : 0} />
          <Handbag x={740} y={1040} s={bag} rot={Math.sin(f / 14) * 3} />
          <Tag v="€100" w={300} rot={-10 + Math.sin(f / 9) * 3} style={{left: 640, top: 600, scale: String(tag)}} />
        </div>
        {/* phase 2: the terminal asks which currency */}
        <div style={{position: 'absolute', inset: 0, opacity: p2, translate: `${200 * (1 - p2)}px 0px`}}>
          <Terminal x={330} y={330} w={620} s={0.95} tilt={6} rot={-2 + Math.sin(f / 18)} glow={0.3 * ask}>
            <ScreenAsk f={f} ask={ask} b1={b1} b2={b2} pick={pick} w={SW} />
          </Terminal>
          <Finger x={lerp(press, [0, 1], [760, 520])} y={lerp(press, [0, 1], [1010, 680])} s={1.0} press={bump(f, tChose + 1, 4)} o={pop(f, tChose - 12, 9)} rot={-20} />
          <Sami f={f} x={160} y={860} s={0.5} nod={think * 0.3} arm={0.3 * press} />
          {/* thought: "I'll see the price clearly" */}
          <div style={{position: 'absolute', left: 30, top: 610, width: 260, height: 170, borderRadius: 85, background: 'rgba(245,245,245,0.95)', scale: String(think), opacity: Math.min(1, think * 1.6), boxShadow: '0 20px 40px rgba(0,0,0,0.45)'}}>
            <svg width={120} height={80} viewBox="0 0 120 80" style={{position: 'absolute', left: 70, top: 20, scale: String(0.6 + 0.4 * eye)}}>
              <path d="M 6 40 Q 60 -8 114 40 Q 60 88 6 40 Z" fill={C.white} stroke={C.navy} strokeWidth={6} />
              <circle cx={60} cy={40} r={18} fill={TEAL} /><circle cx={60} cy={40} r={8} fill={C.navy} />
            </svg>
            <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.navy, opacity: eye}}>واضح!</div>
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBut = wf('reveal', 'لكن');
  const tGame = wf('reveal', 'اللعبة');
  const tChoose = wf('reveal', 'تختار');
  const tConv = wf('reveal', 'يحول');
  const tProv = wf('reveal', 'مزود');
  const tDev = wf('reveal', 'الجهاز');
  const tRate = wf('reveal', 'بسعره');
  const tMostly = wf('reveal', 'وغالبا');
  const tMargin = wf('reveal', 'هامش');
  const tEx = wf('reveal', 'مثالنا');
  const t420 = wf('reveal', 'أربعمئة');
  const tWhile = wf('reveal', 'بينما');
  const tBank = wf('reveal', 'بنكه');
  const t405 = wf('reveal', 'أربعمئة', 1);
  const tFees = wf('reveal', 'رسومه');
  const flash = bump(f, tBut, 7);
  // part A: x-ray — the terminal slides aside and its own converter shows behind it
  const xr = lerp(f, [tConv - 6, tProv + 4], [0, 1], inOut);
  const gearA = f * (xr > 0.01 ? 6 : 0);
  const margin = pop(f, tMargin - 3, 9);
  // part B: the example — two receipts, 420 vs 405, then the result alone
  const pB = lerp(f, [tEx - 8, tEx + 4], [0, 1], inOut);
  const r1 = lerp(f, [t420 - 4, t420 + 14], [0, 1], inOut);
  const bank = pop(f, tBank - 4, 9);
  const r2 = lerp(f, [t405 - 4, t405 + 14], [0, 1], inOut);
  const fees = pop(f, tFees - 2, 9);
  const diff = pop(f, t405 + 10, 8);
  const shake = bump(f, t405 + 12, 5) * Math.sin(f * 2.6) * 7;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1280} spot={[540, 680]} tint="#3a2a1a" />
      <AbsoluteFill style={{background: C.red, opacity: flash * 0.2}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{opacity: 1 - pB}}><Head text="هذه هي اللعبة" f={f} at={Math.max(1, tGame - 6)} y={252} size={76} color={C.gold} /></div>
          {/* part A */}
          <div style={{position: 'absolute', inset: 0, opacity: 1 - pB, scale: String(1 - 0.15 * pB)}}>
            {/* converter behind the terminal */}
            <div style={{position: 'absolute', left: 120, top: 420, width: 840, height: 700, opacity: xr}}>
              <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: 'linear-gradient(160deg,#2a3a4a,#16202a)', border: `5px solid ${C.goldD}`, boxShadow: `0 0 ${60 * margin}px ${C.gold}55`}} />
              <Gear x={260} y={300} r={110} a={gearA} />
              <Gear x={470} y={200} r={70} a={-gearA * 1.6} color="#cfd6dd" />
              <Gear x={430} y={430} r={60} a={-gearA * 1.8} color="#cfd6dd" />
              <Label text="مزوّد الجهاز" x={0} w={840} y={600} size={56} color={C.white} s={pop(f, tProv - 2, 9)} />
              {/* his own rate dial */}
              <div style={{position: 'absolute', left: 560, top: 110, width: 220, height: 220, borderRadius: 110, background: PAPER, border: `8px solid ${C.gold}`, scale: String(pop(f, tRate - 3, 9))}}>
                <div style={{position: 'absolute', left: 104, top: 30, width: 12, height: 86, borderRadius: 6, background: C.red, rotate: `${lerp(f, [tRate, tRate + 16], [-60, 50], inOut)}deg`, transformOrigin: '50% 100%'}} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.navy}}>سعره</div>
              </div>
              {/* the margin: a gold slice added on top of the conversion */}
              <div style={{position: 'absolute', left: 560, top: 440, width: 220, height: 140, scale: String(margin), opacity: Math.min(1, margin * 1.6)}}>
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 100, borderRadius: 14, background: '#5a6d80'}} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 56, borderRadius: 14, background: C.gold, translate: `0px ${-24 * bump(f, tMargin + 4, 8)}px`, boxShadow: `0 0 30px ${C.gold}`}} />
                <Label text="هامش" x={-40} w={300} y={-74} size={48} color={C.gold} s={margin} />
              </div>
            </div>
            <Terminal x={lerp(xr, [0, 1], [230, -90])} y={360} w={560} s={1} rot={lerp(xr, [0, 1], [-2, -14])} o={1 - 0.75 * xr}>
              <ScreenAsk f={f} ask={1} b1={1} b2={1} pick={1} w={SW * 0.9} size={0.74} />
            </Terminal>
            <Label text="بسعره هو" x={540} w={500} y={1190} size={50} color={C.gold} s={pop(f, tRate, 9) * (1 - margin * 0.0)} />
            <Label text="غالبًا" x={60} w={420} y={1190} size={50} color={C.red} s={pop(f, tMostly - 2, 9)} />
          </div>
          {/* part B: the example */}
          <div style={{position: 'absolute', inset: 0, opacity: pB}}>
            <Badge text="مثال" s={pop(f, tEx - 4, 9)} y={258} size={52} />
            {/* left: the terminal's total; right: the bank's total incl. fees */}
            <Label text="الجهاز" x={570} w={420} y={390} size={52} color={C.red} s={pop(f, t420 - 6, 9)} />
            <div style={{position: 'absolute', left: 600, top: 480, scale: '1.3', transformOrigin: '50% 0'}}><Receipt x={150} y={0} len={r1} amt="420" ink={C.red} /></div>
            <Label text="بنكه" x={150} w={420} y={390} size={52} color={C.green} s={bank} />
            <div style={{position: 'absolute', left: 180, top: 480, scale: '1.3', transformOrigin: '50% 0'}}><Receipt x={150} y={0} len={r2} amt="405" ink={C.green} /></div>
            <Bank x={130} y={380} w={90} s={bank * 0.9} color={C.green} />
            <Label text="مع رسومه" x={110} w={420} y={985} size={44} color="#cfd6dd" s={fees} />
            {/* the result alone: +15 */}
            <Chip x={540} y={1150} s={diff} v="+15" size={120} rot={-4} />
            <Label text="أكثر" x={640} w={300} y={1110} size={56} color={C.red} s={diff} />
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSay = wf('evidence', 'وتقول');
  const tOrgs = wf('evidence', 'منظمات');
  const tBanks = wf('evidence', 'ومصارف');
  const tUK = wf('evidence', 'بريطانية');
  const tYours = wf('evidence', 'بعملتك');
  const tMostly = wf('evidence', 'غالبا');
  const tDearer = wf('evidence', 'أغلى');
  const tLaw = wf('evidence', 'ويلزم');
  const tEU = wf('evidence', 'الأوروبي');
  const tShow = wf('evidence', 'بإظهار');
  const tMargin = wf('evidence', 'الهامش');
  const tBefore = wf('evidence', 'قبل');
  const tTell = wf('evidence', 'وبإخبارك');
  const tCan = wf('evidence', 'تستطيع');
  const tLocal = wf('evidence', 'البلد');
  const p2 = lerp(f, [tLaw - 8, tLaw + 4], [0, 1], inOut);
  const org = pop(f, -2, 9) * (1 + 0.15 * bump(f, tOrgs, 6));
  const bank = pop(f, tBanks - 3, 9);
  const up = pop(f, tDearer - 3, 8);
  const scale = lerp(f, [tYours, tDearer + 6], [0, 1], inOut);
  const stars = pop(f, tLaw - 2, 10);
  const scr = pop(f, tShow - 4, 10);
  const row1 = pop(f, tMargin - 3, 9);
  const before = pop(f, tBefore - 2, 8);
  const row2 = pop(f, tTell - 2, 9);
  const euroOn = lerp(f, [tCan, tLocal + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 620]} tint="#1f2c3a" />
      <Cam d={d} from={1.02} to={1.05}>
        {/* part 1: consumer groups + UK banks: home currency usually dearer */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2, translate: `${-300 * p2}px 0px`}}>
          <Shield x={640} y={300} w={210} s={org} />
          <Label text="منظمات المستهلكين" x={560} w={460} y={560} size={42} color={C.white} s={org} />
          <Bank x={190} y={330} w={230} s={bank} />
          <Label text="مصارف بريطانية" x={60} w={440} y={560} size={42} color={C.white} s={pop(f, tUK - 3, 9)} />
          {/* balance: home currency side sinks */}
          <div style={{position: 'absolute', left: 140, top: 740, width: 800, height: 420, opacity: pop(f, 6, 9)}}>
            <div style={{position: 'absolute', left: 390, top: 60, width: 20, height: 300, background: '#9aa6b2', borderRadius: 10}} />
            <div style={{position: 'absolute', left: 300, top: 350, width: 200, height: 30, background: '#9aa6b2', borderRadius: 10}} />
            <div style={{position: 'absolute', left: 60, top: 40, width: 680, height: 14, background: '#cfd6dd', borderRadius: 7, rotate: `${-10 * scale}deg`}} />
            <div style={{position: 'absolute', left: 30, top: 40 + 60 * scale, width: 260}}>
              <CurBtn x={130} y={60} w={250} label="عملتك" amt="420" s={1} size={0.62} tone="red" />
            </div>
            <div style={{position: 'absolute', left: 510, top: 40 - 60 * scale, width: 260}}>
              <CurBtn x={130} y={60} w={250} label="يورو" amt="€100" s={1} size={0.62} tone="gold" />
            </div>
          </div>
          <Label text="غالبًا أغلى" x={40} w={500} y={1150} size={58} color={C.red} s={pop(f, tMostly - 2, 9)} />
          <Chip x={130} y={760} s={up} v="▲" size={64} rot={0} />
          <Source text="BEUC · Which? · HSBC UK · first direct" f={f} at={tBanks} y={1295} />
        </div>
        {/* part 2: EU rule — show the mark-up before paying, and offer the local currency */}
        <div style={{position: 'absolute', inset: 0, opacity: p2, translate: `${300 * (1 - p2)}px 0px`}}>
          <Stars x={210} y={390} r={110} s={stars} a={f / 90} />
          <Label text="القانون الأوروبي" x={360} w={680} y={330} size={62} color={C.white} s={pop(f, tEU - 3, 9)} />
          <Terminal x={280} y={540} w={520} s={scr} tilt={4} screen="#0e2a2f">
            <div style={{position: 'absolute', left: 20, right: 20, top: 30, height: 120, borderRadius: 18, background: 'rgba(245,200,66,0.16)', border: `4px solid ${C.gold}`, scale: String(row1), opacity: Math.min(1, row1 * 1.6)}}>
              <div style={{position: 'absolute', right: 24, top: 24, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.gold}}>الهامش</div>
              <div style={{position: 'absolute', left: 24, top: 18, direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white}}>+ %</div>
            </div>
            <div style={{position: 'absolute', left: 20, right: 20, top: 180, height: 120, borderRadius: 18, background: euroOn > 0.5 ? C.gold : 'rgba(245,245,245,0.12)', border: `4px solid ${C.white}`, scale: String(row2), opacity: Math.min(1, row2 * 1.6), boxShadow: euroOn > 0.5 ? `0 0 40px ${C.gold}` : undefined}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: euroOn > 0.5 ? C.navy : C.white}}>ادفع بعملة البلد</div>
            </div>
          </Terminal>
          <Stamp text="قبل الدفع" s={before} x={600} y={1060} rot={-8} size={62} color={C.gold} />
          <Source text="Regulation (EU) 2021/1230, Art. 4" f={f} at={tEU} y={1295} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Fair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tServ = wf('fair', 'والخدمة');
  const tNot = wf('fair', 'ليست');
  const tBanned = wf('fair', 'ممنوعة');
  const tBut = wf('fair', 'لكن');
  const tDec = wf('fair', 'القرار');
  const tYou = wf('fair', 'لك');
  const ok = pop(f, tNot, 8);
  const btns = pop(f, 0, 9);
  const yours = pop(f, tYou - 2, 8);
  const sway = Math.sin(f / 7) * 120 * lerp(f, [tDec - 4, tYou + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1270} spot={[540, 640]} tint="#1f5a60" />
      <Cam d={d} from={1.06} to={1.0}>
        <Label text="ليست ممنوعة" y={262} size={74} color={C.green} s={pop(f, tNot - 3, 9)} />
        <Check x={490} y={380} s={ok} size={100} />
        <CurBtn x={760} y={700} w={330} label="يورو" amt="€100" s={btns} size={0.85} />
        <CurBtn x={320} y={700} w={330} label="عملة بلدك" amt="420" s={btns} size={0.85} />
        <Finger x={540 + sway} y={820} s={0.9} o={btns} rot={-6} />
        <Label text="القرار لك" y={500} size={70} color={C.gold} s={yours} />
        <Sami f={f} x={140} y={900} s={0.45} nod={yours * 0.4} surprise={0.3 * btns} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tScreen = wf('payoff', 'الشاشة');
  const tPick = wf('payoff', 'اختر');
  const tLocal = wf('payoff', 'البلد');
  const tComp = wf('payoff', 'وقارن');
  const tRate = wf('payoff', 'التحويل');
  const tFees = wf('payoff', 'والرسوم');
  const press = lerp(f, [tPick - 4, tLocal], [0, 1], inOut);
  const pickEuro = lerp(f, [tLocal - 2, tLocal + 4], [0, 1]);
  const pB = lerp(f, [tComp - 6, tComp + 4], [0, 1], inOut);
  const c1 = pop(f, tRate - 2, 8);
  const c2 = pop(f, tFees - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1270} spot={[540, 640]} tint="#2b6d73" />
      <Cam d={d} from={1.0} to={1.05}>
        <div style={{position: 'absolute', inset: 0, translate: `0px ${-180 * pB}px`, scale: String(1 - 0.25 * pB)}}>
          <Terminal x={230} y={300} w={620} s={pop(f, -6, 10)} tilt={6} glow={0.6 * pickEuro}>
            <ScreenAsk f={f} ask={pop(f, tScreen - 6, 9)} b1={1} b2={1} pickEuro={pickEuro} w={SW} />
          </Terminal>
          <Finger x={lerp(press, [0, 1], [920, 700])} y={lerp(press, [0, 1], [920, 655])} s={1.05} press={bump(f, tLocal + 1, 4)} rot={-20} o={1 - pB} />
          <Check x={820} y={380} s={pop(f, tLocal + 2, 8)} size={110} />
        </div>
        {/* compare: conversion rate + fees */}
        <div style={{position: 'absolute', left: 120, top: 1000, width: 840, opacity: pB}}>
          {[{t: 'سعر التحويل', s: c1}, {t: 'الرسوم', s: c2}].map((r, i) => (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 150, height: 120, borderRadius: 24, background: PAPER, scale: String(0.7 + 0.3 * r.s), opacity: Math.min(1, r.s * 1.6), boxShadow: '0 18px 36px rgba(0,0,0,0.45)'}}>
              <div style={{position: 'absolute', right: 40, top: 22, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.navy}}>{r.t}</div>
              <Check x={30} y={10} s={r.s} size={100} />
            </div>
          ))}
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
      <Bg f={f} floor={1260} spot={[540, 640]} tint="#1f5a60" />
      <Cam d={d} from={1.06} to={1.0}>
        <Terminal x={330} y={470} w={420} s={pop(f, 2, 10)} rot={-5 + Math.sin(f / 12) * 2} glow={0.4}>
          <ScreenAsk f={f} ask={1} b1={1} b2={1} pickEuro={1} w={SW * 0.68} size={0.56} />
        </Terminal>
        <Suitcase x={850} y={1200} s={0.7} rot={Math.sin(f / 10) * 2} />
        <Sami f={f} x={170} y={830} s={0.36} arm={0.4} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

export const Ep19Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={3} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['أكثر', 'يورو', 'اللعبة', 'بسعره', 'هامش', 'وعشرون', 'وخمسة', 'أغلى', 'الهامش', 'ممنوعة', 'القرار', 'البلد', 'والرسوم']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
