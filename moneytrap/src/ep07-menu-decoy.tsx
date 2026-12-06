import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt07_scenes.json';

// الفخ المالي — EP07 «كيف تؤثر قائمة المطعم على اختياراتك؟» (menu decoy anchor + currency-free prices).
// Base helpers (Bg, Tag, Sami, Head, Captions, Vignette, Grain) from the approved pilot Money.tsx; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep07Frames = Math.ceil(timing.duration * FPS);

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


/* ---------- menu object family ---------- */
const Food: React.FC<{k: number; size?: number}> = ({k, size = 150}) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 200 140" style={{overflow: 'visible'}}>
    <ellipse cx={100} cy={92} rx={96} ry={40} fill="#cfd6dd" />
    <ellipse cx={100} cy={86} rx={96} ry={40} fill={C.white} />
    <ellipse cx={100} cy={86} rx={66} ry={26} fill="#e6e9ec" />
    {k === 0 && (
      <g>
        <path d="M 50 82 Q 100 30 150 78 Q 120 100 80 98 Z" fill={C.red} />
        <path d="M 60 80 Q 100 50 140 78" stroke="#ff9b8a" strokeWidth={6} fill="none" />
        <path d="M 148 76 Q 175 52 168 34 Q 158 50 150 46 Q 160 30 150 22 Q 136 40 140 62 Z" fill={C.redD} />
        <path d="M 52 80 Q 25 56 32 38 Q 42 54 50 50 Q 40 34 50 26 Q 64 44 60 66 Z" fill={C.redD} />
        <circle cx={78} cy={96} r={7} fill={C.gold} /><circle cx={124} cy={96} r={7} fill={C.gold} />
      </g>
    )}
    {k === 1 && (
      <g>
        {[0, 1, 2].map((i) => <g key={i}><rect x={44} y={58 + i * 14} width={112} height={4} fill="#8a6a48" /> {[0, 1, 2, 3].map((j) => <rect key={j} x={56 + j * 24} y={52 + i * 14} width={18} height={14} rx={5} fill={j % 2 ? '#7a3b1e' : '#b5542c'} />)}</g>)}
      </g>
    )}
    {k === 2 && (
      <g>
        <ellipse cx={100} cy={84} rx={56} ry={20} fill="#f0d68a" />
        <path d="M 80 74 Q 96 52 124 64 Q 128 84 100 88 Q 82 86 80 74 Z" fill="#c8813a" />
        <rect x={120} y={60} width={26} height={8} rx={4} fill="#efe3cf" transform="rotate(-20 120 60)" />
      </g>
    )}
    {k === 3 && (
      <g>
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={64 + i * 18} cy={78 - (i % 2) * 8} rx={22} ry={13} fill={i % 2 ? '#3f9a4a' : '#5cbf5c'} />)}
        <circle cx={90} cy={80} r={7} fill={C.red} /><circle cx={120} cy={72} r={7} fill={C.red} />
      </g>
    )}
  </svg>
);

const ROWS = [
  {name: 'مشاوي مشكّلة', p: '50', k: 1},
  {name: 'دجاج بالأرز', p: '40', k: 2},
  {name: 'سلطة الموسم', p: '30', k: 3},
];

/** The menu card. topGlow: gold box glow; rows: 0..3 how many lower rows are in; sel: picked row (-1 none);
 * dimTop: top box dims; cover: a navy card slides over the top box; blur: other rows blur; sign: show ghost currency slots. */
const Menu: React.FC<{f: number; x?: number; y?: number; w?: number; topIn?: number; topGlow?: number; rows?: number[]; sel?: number; selS?: number; dimTop?: number; cover?: number; blur?: number; hookIcon?: number; tilt?: number; topPrice?: React.ReactNode}> = ({f, x = 230, y = 340, w = 700, topIn = 1, topGlow = 0.6, rows = [1, 1, 1], sel = -1, selS = 0, dimTop = 0, cover = 0, blur = 0, hookIcon = 0, tilt = 10, topPrice}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 900, transform: `perspective(1800px) rotateX(${tilt}deg)`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: 16, top: 22, width: w, height: 900, borderRadius: 36, background: '#070b10'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 36, background: `linear-gradient(170deg, ${C.navy3}, ${C.navy2})`, border: `6px solid ${C.goldD}`, boxShadow: '0 40px 100px rgba(0,0,0,0.6)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.gold, letterSpacing: 1}}>قائمة الطعام</div>
    <div style={{position: 'absolute', left: w / 2 - 120, top: 96, width: 240, height: 4, background: `${C.gold}88`, borderRadius: 2}} />
    {/* the expensive top item in a gold box */}
    <div style={{position: 'absolute', left: 30, right: 30, top: 130, height: 290, borderRadius: 28, opacity: Math.min(1, topIn * 1.4) * (1 - dimTop * 0.55), scale: String(0.8 + 0.2 * topIn),
      border: `7px solid ${C.gold}`, background: `rgba(245,200,66,${0.1 + 0.12 * topGlow})`, boxShadow: `0 0 ${30 + 60 * topGlow}px ${C.gold}${topGlow > 0.5 ? '99' : '55'}, inset 0 0 40px ${C.gold}33`, filter: `grayscale(${dimTop})`}}>
      <div style={{position: 'absolute', right: 30, top: 26, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.white}}>طبق الشيف الملكي</div>
      <div style={{position: 'absolute', right: 30, top: 104, direction: 'rtl', fontFamily: AR, fontWeight: 700, fontSize: 30, color: C.gold, opacity: 0.85}}>★ الأكثر فخامة</div>
      <div style={{position: 'absolute', right: 24, bottom: 6}}><Food k={0} size={230} /></div>
      <div style={{position: 'absolute', left: 34, top: 130, fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.gold, direction: 'ltr', unicodeBidi: 'isolate', textShadow: `0 0 30px ${C.gold}88`}}>{topPrice ?? '100'}</div>
      {hookIcon > 0 && (
        <svg width={90} height={120} viewBox="0 0 90 120" style={{position: 'absolute', left: 60, top: -100, scale: String(hookIcon), transformOrigin: '50% 0'}}>
          <line x1={45} y1={0} x2={45} y2={60} stroke={C.white} strokeWidth={4} />
          <path d="M 45 56 L 45 92 Q 45 112 26 110 Q 10 106 12 88" stroke="#c7ccd2" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M 12 88 L 4 98 L 20 96 Z" fill="#c7ccd2" />
        </svg>
      )}
      {/* cover card */}
      <div style={{position: 'absolute', inset: -10, borderRadius: 32, background: `linear-gradient(135deg, #0d151d, ${C.navy})`, border: `5px dashed ${C.grey}`, translate: `${(1 - cover) * -760}px 0px`, opacity: cover > 0.01 ? 1 : 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 50, color: C.grey}}>تجاهَل المقارنة</div>
    </div>
    {/* lower rows */}
    {ROWS.map((r, i) => {
      const s = rows[i] ?? 0;
      const isSel = sel === i;
      return (
        <div key={i} style={{position: 'absolute', left: 30, right: 30, top: 450 + i * 140, height: 120, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', direction: 'rtl',
          background: isSel ? `rgba(46,158,91,${0.25 + 0.35 * selS})` : 'rgba(255,255,255,0.04)', border: isSel ? `5px solid rgba(46,158,91,${selS})` : '5px solid transparent',
          opacity: Math.min(1, s * 1.5) * (isSel ? 1 : 1 - blur * 0.6), translate: `${(1 - s) * 300}px 0px`, filter: `blur(${isSel ? 0 : blur * 6}px)`, scale: String(isSel ? 1 + selS * 0.04 : 1)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <Food k={r.k} size={120} />
            <span style={{fontFamily: AR, fontWeight: 800, fontSize: 42, color: C.white, whiteSpace: 'nowrap'}}>{r.name}</span>
          </div>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 64, color: isSel ? C.white : C.gold, direction: 'ltr', unicodeBidi: 'isolate'}}>{r.p}</span>
        </div>
      );
    })}
  </div>
);

const Hand: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <svg width={160} height={240} viewBox="0 0 200 300" style={{position: 'absolute', left: x, top: y, rotate: `${rot}deg`, scale: String(s), transformOrigin: '30% 0%'}}>
    <path d="M 60 40 Q 60 0 90 0 Q 120 0 120 40 L 120 150 Q 170 150 175 200 L 175 300 L 40 300 L 40 170 Q 40 140 60 140 Z" fill={C.skin} stroke="#c9a07a" strokeWidth={6} />
  </svg>
);

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('hook', 'الباهظ');
  const tNot = wf('hook', 'ليس');
  const tOrder = wf('hook', 'لتطلبه');
  const pulse = 0.6 + 0.4 * Math.sin(f / 4);
  const settle = (1 - Math.min(1, f / 15)) ** 2;
  const exp = pop(f, tExp - 3, 10);
  const no = pop(f, tNot - 2, 8);
  const btn = pop(f, tOrder - 10, 11);
  const ray = (f % 45) / 45;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[580, 560]} tint="#3a2e17" />
      {/* spotlight cone onto the top dish */}
      <div style={{position: 'absolute', left: 280, top: -120, width: 600, height: 900, background: `linear-gradient(${C.gold}38, transparent 80%)`, clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', opacity: 0.8 + 0.2 * Math.sin(f / 6)}} />
      <Cam d={d} from={1.12} to={1.02} y={[40, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `0px ${settle * 80}px`, rotate: `${settle * -3}deg`}}>
          <Menu f={f} y={300} topGlow={pulse} rows={[0.35, 0.35, 0]} blur={0.7} />
        </div>
        {/* expensive sparkle rays */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + f / 30;
          const r = 260 + ray * 60;
          return <div key={i} style={{position: 'absolute', left: 600 + Math.cos(a) * r, top: 610 + Math.sin(a) * r * 0.55, fontSize: 40, color: C.gold, opacity: (1 - ray) * 0.9, fontFamily: AR}}>✦</div>;
        })}
        {/* the order button gets a big red NO */}
        <div style={{position: 'absolute', left: 300, top: 900, width: 480, height: 130, borderRadius: 40, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 66, color: C.navy,
          scale: String(btn), opacity: Math.min(1, btn * 1.5), boxShadow: `0 0 50px ${C.gold}88`}}>اطلبه الآن</div>
        <svg width={240} height={240} viewBox="0 0 240 240" style={{position: 'absolute', left: 730, top: 870, width: 180, height: 180, scale: String(no > 0.01 ? 1.4 - 0.4 * no : 0), opacity: Math.min(1, no * 1.5)}}>
          <circle cx={120} cy={120} r={100} stroke={C.red} strokeWidth={22} fill="none" />
          <line x1={50} y1={190} x2={190} y2={50} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
        </svg>
        <Sami f={f} x={160} y={880} s={0.5} surprise={exp} />
      </Cam>
    </AbsoluteFill>
  );
};

const MenuScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tOpen = wf('menu', 'فتح');
  const tTop = wf('menu', 'أعلاها');
  const tHundred = wf('menu', 'بمئة');
  const tFull = wf('menu', 'كاملة');
  const tUnder = wf('menu', 'وتحته');
  const tCheap = wf('menu', 'أرخص');
  const open = lerp(f, [tOpen - 4, tOpen + 14], [0, 1], inOut);
  const topIn = pop(f, tTop - 4, 12);
  const hundred = pop(f, tHundred - 2, 8);
  const full = pop(f, tFull - 2, 8);
  const rows = [0, 1, 2].map((i) => pop(f, tUnder - 2 + i * 5, 12));
  const cheap = pop(f, tCheap - 2, 10);
  const camY = lerp(f, [tTop - 4, tTop + 10], [0, 60], inOut) - lerp(f, [tUnder - 4, tUnder + 14], [0, 60], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 660]} tint="#2b2618" />
      {/* restaurant ambience: hanging lamps */}
      {[200, 540, 880].map((x, i) => (
        <div key={i} style={{position: 'absolute', left: x - 50, top: 0, width: 100, height: 330 + Math.sin(f / 20 + i) * 6}}>
          <div style={{position: 'absolute', left: 48, top: 0, width: 4, height: 230, background: '#3a4f66'}} />
          <div style={{position: 'absolute', left: 0, top: 230, width: 100, height: 60, borderRadius: '50px 50px 8px 8px', background: C.goldD}} />
          <div style={{position: 'absolute', left: 25, top: 280, width: 50, height: 30, borderRadius: 25, background: '#fff4c8', boxShadow: `0 0 60px 20px ${C.gold}66`}} />
        </div>
      ))}
      <Cam d={d} from={1.0} to={1.06} y={[0, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `0px ${camY}px`}}>
          {/* menu opens like a book cover */}
          <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, 0.2 + open)}}>
            <Menu f={f} topIn={topIn} topGlow={0.4 + 0.6 * full} rows={rows} topPrice={<span style={{display: 'inline-block', scale: String(0.6 + 0.4 * hundred + 0.15 * Math.sin(Math.min(1, full) * Math.PI))}}>100</span>} />
          </div>
          <div style={{position: 'absolute', left: 230, top: 340, width: 700, height: 900, borderRadius: 36, background: `linear-gradient(135deg, ${C.redD}, #6b1f1f)`, border: `6px solid ${C.goldD}`, transformOrigin: '0% 50%', transform: `perspective(1600px) rotateY(${-open * 120}deg)`, opacity: open < 0.98 ? 1 : 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 80, color: C.gold, backfaceVisibility: 'hidden'}}>المطعم</div>
          <Badge text="أرخص بكثير؟" s={cheap} x={500} y={1130} size={46} bg={C.green} fg={C.white} rot={-3} />
        </div>
        <Sami f={f} x={130} y={890} s={0.52} surprise={hundred * (1 - rows[0])} nod={lerp(f, [tCheap, tCheap + 20], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLeave = wf('choice', 'فتركه');
  const tOrder = wf('choice', 'وطلب');
  const tFifty = wf('choice', 'بخمسين');
  const tSure = wf('choice', 'مقتنع');
  const tSaved = wf('choice', 'وفر');
  const dim = lerp(f, [tLeave - 2, tLeave + 10], [0, 1]);
  const handP = lerp(f, [tOrder - 10, tFifty], [0, 1], inOut);
  const sel = pop(f, tFifty - 2, 9);
  const sure = pop(f, tSure - 3, 10);
  const saved = pop(f, tSaved - 2, 10);
  const shake = f > tLeave && f < tLeave + 16 ? Math.sin((f - tLeave) * 0.8) : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 760]} tint="#1f3044" />
      <Cam d={d} from={1.04} to={1.0}>
        <Menu f={f} x={330} w={660} topGlow={0.3} dimTop={dim} sel={0} selS={sel} tilt={8} />
        <Hand x={lerp(handP, [0, 1], [980, 850])} y={lerp(handP, [0, 1], [1260, 850]) + Math.sin(Math.min(1, sel) * Math.PI) * 16} rot={-12} s={0.9} />
        <div style={{opacity: Math.min(1, sure * 1.5), scale: String(0.7 + 0.3 * sure)}}>
          {/* thought bubble: the "saving" he feels */}
          <div style={{position: 'absolute', left: 16, top: 270, width: 300, height: 170, borderRadius: 85, background: C.white, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 52, color: '#8a96a3', direction: 'ltr', unicodeBidi: 'isolate', textDecoration: 'line-through', textDecorationColor: C.red, textDecorationThickness: 8}}>100</span>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.navy}}>←</span>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 62, color: C.green, direction: 'ltr', unicodeBidi: 'isolate'}}>50</span>
          </div>
          <div style={{position: 'absolute', left: 150, top: 460, width: 40, height: 44, borderRadius: 22, background: C.white}} />
          <div style={{position: 'absolute', left: 160, top: 515, width: 24, height: 26, borderRadius: 13, background: C.white}} />
        </div>
        <Badge text="وفّرتُ المال!" s={saved} x={40} y={1120} size={50} bg={C.green} fg={C.white} rot={-4} />
        <Sami f={f} x={140} y={720 + 0} s={0.5} nod={shake * 0.25 + lerp(f, [tSaved, tSaved + 20], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tDish = wf('reveal', 'الطبق');
  const tBait = wf('reveal', 'طعما');
  const tMake = wf('reveal', 'يجعل');
  const tFifty = wf('reveal', 'الخمسين');
  const tCheap = wf('reveal', 'رخيصا');
  const tSide = wf('reveal', 'بجانبه');
  const game = pop(f, tGame - 3, 10);
  const drop = pop(f, tDish - 4, 9);
  const bait = pop(f, tBait - 2, 8);
  const fifty = pop(f, tFifty - 4, 11);
  const shrink = lerp(f, [tCheap - 4, tCheap + 10], [0, 1], inOut);
  const cheap = pop(f, tCheap, 10);
  const side = lerp(f, [tSide - 2, tSide + 12], [0, 1], inOut);
  const swing = Math.sin(f / 9) * 6 * (1 - bait * 0.5);
  const hy = lerp(drop, [0, 1], [-500, 0]);
  const bob = Math.sin(f / 7) * 8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 700]} tint="#33291a" />
      <Cam d={d} from={1.0} to={1.06}>
        {/* the bait: the 100 dish hanging on a fishing hook */}
        <div style={{position: 'absolute', left: 0, top: hy, width: W, height: 1100, transformOrigin: '600px 0px', rotate: `${swing}deg`}}>
          <div style={{position: 'absolute', left: 598, top: 0, width: 5, height: 470 + bob, background: `linear-gradient(${C.white}22, ${C.white}cc)`}} />
          <svg width={140} height={170} viewBox="0 0 90 120" style={{position: 'absolute', left: 553, top: 440 + bob}}>
            <path d="M 45 0 L 45 70 Q 45 112 22 110 Q 6 106 8 84" stroke="#c7ccd2" strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M 8 84 L 0 96 L 18 94 Z" fill="#c7ccd2" />
          </svg>
          <div style={{position: 'absolute', left: 440, top: 600 + bob, rotate: '-6deg'}}><Food k={0} size={300} /></div>
          <Tag v="100" w={300} rot={8} style={{left: 640, top: 560 + bob}} />
        </div>
        <Stamp text="طُعم" s={bait} x={560} y={830} rot={-10} size={84} />
        {/* the cheaper dish next to it looks small */}
        <div style={{position: 'absolute', left: 90, top: 760, width: 380, opacity: Math.min(1, fifty * 1.5), translate: `${(1 - fifty) * -300}px ${side * 60}px`}}>
          <div style={{scale: String(1 - shrink * 0.3), transformOrigin: '50% 100%'}}>
            <Food k={1} size={300} />
            <Tag v="50" w={240} color={C.green} edge="#1d6b3c" ink={C.white} style={{left: 70, top: 200}} />
          </div>
        </div>
        <Badge text="يبدو رخيصاً" s={cheap} x={60} y={1150} size={52} bg={C.green} fg={C.white} rot={-3} />
        {/* the comparison line */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: side}}>
          <path d="M 300 760 Q 450 560 560 650" stroke={C.gold} strokeWidth={8} strokeDasharray="20 16" fill="none" strokeDashoffset={-f * 3} />
        </svg>
        <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', direction: 'rtl', scale: String(game), opacity: Math.min(1, game * 1.4)}}>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 92, color: C.gold, textShadow: `0 0 40px ${C.gold}66, 0 8px 20px #000`}}>هذه هي اللعبة</span>
        </div>
      </Cam>
      <Source text="Decoy / anchor pricing · Lafayette College econ · CNBC (2016)" f={f} at={tBait + 4} y={1290} />
    </AbsoluteFill>
  );
};

const GHOSTS = ['$', 'ر.س', 'د.إ', '€'];
const Sign: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLook = wf('sign', 'وانظر');
  const tNo = wf('sign', 'لا');
  const tNums = wf('sign', 'أرقام');
  const lens = pop(f, tLook - 2, 11);
  const no = lerp(f, [tNo - 2, tNo + 18], [0, 1], inOut);
  const nums = pop(f, tNums - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 760]} tint="#1f3044" />
      <Cam d={d} from={1.08} to={1.0}>
        <div style={{filter: `blur(${lens * 4}px) brightness(${1 - lens * 0.4})`}}>
          <Menu f={f} topGlow={0.3} tilt={6} />
        </div>
        {/* magnified price row */}
        <div style={{position: 'absolute', left: 90, top: 560, width: 900, height: 380, borderRadius: 190, border: `22px solid ${C.gold}`, background: C.navy3, overflow: 'hidden', scale: String(lens), opacity: Math.min(1, lens * 1.5), boxShadow: `0 0 70px ${C.gold}66, 0 40px 90px rgba(0,0,0,0.7)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 60px', direction: 'rtl'}}>
            <span style={{fontFamily: AR, fontWeight: 900, fontSize: 54, color: C.white, whiteSpace: 'nowrap'}}>مشاوي مشكّلة</span>
            <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'flex', alignItems: 'center', gap: 14}}>
              {/* empty slot where a currency would be */}
              <span style={{display: 'inline-block', width: 86, height: 110, borderRadius: 18, border: `6px dashed ${C.red}`, opacity: no}} />
              <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 140, color: C.gold, scale: String(1 + nums * 0.1), textShadow: `0 0 ${40 * nums}px ${C.gold}`}}>50</span>
            </span>
          </div>
        </div>
        {/* currency symbols fly off, crossed */}
        {GHOSTS.map((g, i) => {
          const p = lerp(f, [tNo - 4 + i * 3, tNo + 16 + i * 3], [0, 1], inOut);
          const x = 160 + i * 220;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: 1000 - p * 60, width: 160, height: 110, borderRadius: 22, background: '#0d151d', border: `5px solid ${C.grey}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: AR, fontWeight: 900, fontSize: 56, color: C.white, direction: 'ltr', unicodeBidi: 'isolate', opacity: Math.min(1, lens * 1.5) * (1 - p * 0.6), rotate: `${(i - 1.5) * 6 * p}deg`}}>
              {g}
              <div style={{position: 'absolute', left: 10, right: 10, top: 50, height: 10, borderRadius: 5, background: C.red, scale: `${p} 1`, rotate: '-20deg'}} />
            </div>
          );
        })}
        <Badge text="أرقام فقط" s={nums} y={1170} size={64} bg={C.gold} fg={C.navy} rot={-3} />
        <Head text="أين العملة؟" f={f} at={tLook + 2} y={300} size={78} color={C.gold} />
      </Cam>
    </AbsoluteFill>
  );
};

const Receipt: React.FC<{x: number; len: number; glow?: number}> = ({x, len, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: 860, width: 260, height: 40 + len, background: '#f3efe6', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 90% 97%, 80% 100%, 70% 97%, 60% 100%, 50% 97%, 40% 100%, 30% 97%, 20% 100%, 10% 97%, 0 100%)', boxShadow: `0 0 ${50 * glow}px ${C.gold}`, overflow: 'hidden'}}>
    {Array.from({length: Math.floor(len / 46)}).map((_, i) => <div key={i} style={{height: 14, borderRadius: 7, background: '#c9c2b2', margin: '30px 26px 0', width: 160 - (i % 3) * 30}} />)}
  </div>
);

const Science: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('science', 'تجربة');
  const tRest = wf('science', 'بمطعم');
  const tSpent = wf('science', 'أنفق');
  const tMore = wf('science', 'أكثر');
  const tGone = wf('science', 'اختفى');
  const tDollar = wf('science', 'الدولار');
  const lab = pop(f, tExp - 4, 11);
  const menus = pop(f, tRest - 3, 11);
  const print = lerp(f, [tSpent - 2, tMore + 6], [0, 1], inOut);
  const more = pop(f, tMore - 2, 9);
  const gone = lerp(f, [tGone - 2, tDollar + 6], [0, 1], inOut);
  const MiniMenu: React.FC<{x: number; label: string; sym: boolean}> = ({x, label, sym}) => (
    <div style={{position: 'absolute', left: x, top: 420, width: 340, height: 400, borderRadius: 26, background: C.navy3, border: `5px solid ${C.goldD}`, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', scale: String(menus), opacity: Math.min(1, menus * 1.5)}}>
      <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.gold, marginTop: 16}}>{label}</div>
      {['50', '40', '30'].map((p, i) => (
        <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 28px 0', direction: 'rtl'}}>
          <div style={{height: 18, borderRadius: 9, background: '#3a4f66', width: 140 - i * 20}} />
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.white, direction: 'ltr', unicodeBidi: 'isolate'}}>
            {sym && <span style={{color: C.gold, opacity: 1}}>$</span>}
            {!sym && <span style={{color: C.red, display: 'inline-block', width: gone * 0, opacity: 0}} />}
            {p}
          </span>
        </div>
      ))}
    </div>
  );
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint="#1f3044" />
      <Cam d={d} from={1.03} to={1.0}>
        <Head text="تجربة في مطعم" f={f} at={tExp - 4} y={260} size={76} color={C.gold} />
        <MiniMenu x={590} label="مع رمز الدولار" sym />
        <MiniMenu x={150} label="بلا رمز" sym={false} />
        {/* the dollar sign vanishing from the left menu */}
        <div style={{position: 'absolute', left: 300, top: 520 - gone * 120, fontFamily: AR, fontWeight: 1000, fontSize: 90, color: C.gold, opacity: menus * (1 - gone), scale: String(1 + gone)}}>$</div>
        <Receipt x={630} len={print * 140} />
        <Receipt x={190} len={print * 280} glow={more} />
        {/* diners */}
        <Badge text="أنفقوا أكثر" s={more} x={140} y={1190} size={56} bg={C.gold} fg={C.navy} rot={-3} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: lab * 0}} />
      </Cam>
      <Source text="Yang, Kimes & Sessarego · Cornell (2009) · Culinary Institute of America" f={f} at={tExp + 4} y={1290} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDesign = wf('payoff', 'تصميم');
  const tNot = wf('payoff', 'غشا');
  const tBefore = wf('payoff', 'قبل');
  const tJudge = wf('payoff', 'احكم');
  const tPrice = wf('payoff', 'بسعره');
  const tSide = wf('payoff', 'بجانبه');
  const ok = pop(f, tNot - 2, 10);
  const cover = lerp(f, [tJudge - 4, tJudge + 12], [0, 1], inOut);
  const sel = pop(f, tPrice - 3, 10);
  const blur = lerp(f, [tSide - 6, tSide + 10], [0, 1], inOut);
  const q = pop(f, tPrice + 2, 10);
  const before = pop(f, tBefore - 2, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2b3a24" />
      <Cam d={d} from={1.05} to={1.0}>
        <div style={{opacity: fadeIn(f, Math.max(0, tDesign - 12), 8) * 0 + 1}}>
          <Menu f={f} topGlow={0.5 * (1 - cover)} cover={cover} sel={0} selS={sel} blur={blur} tilt={8} />
        </div>
        <Badge text="ليس غشّاً ✓" s={ok * (1 - cover)} x={300} y={1150} size={54} bg={C.green} fg={C.white} rot={-3} />
        <Badge text="هل يستحقّ سعره؟" s={q} x={240} y={1150} size={52} bg={C.gold} fg={C.navy} rot={2} />
        <Head text="قبل أن تطلب…" f={f} at={tBefore - 2} y={250} size={64} color={C.white} />
        <Sami f={f} x={130} y={860} s={0.5} nod={lerp(f, [tPrice, tPrice + 24], [0, 1]) * before} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const hook = pop(f, 6, 10);
  const close = lerp(f, [tPrice - 2, tPrice + 16], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* callback to the hook: the same menu, now the bait is visible */}
        <div style={{position: 'absolute', inset: 0, scale: '0.82', translate: '0px 60px'}}>
          <Menu f={f} topGlow={0.5} hookIcon={hook} tilt={10} />
          <div style={{position: 'absolute', left: 230, top: 340, width: 700, height: 900, borderRadius: 36, background: `linear-gradient(135deg, ${C.redD}, #6b1f1f)`, border: `6px solid ${C.goldD}`, transformOrigin: '0% 50%', transform: `perspective(1600px) rotateY(${-(1 - close) * 120}deg)`, opacity: close > 0.02 ? 1 : 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 80, color: C.gold}}>المطعم</div>
        </div>
        <Stamp text="طُعم" s={hook * (1 - close)} x={120} y={540} rot={-10} size={60} />
        <Sami f={f} x={140} y={860} s={0.48} nod={close} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, menu: MenuScene, choice: Choice, reveal: Reveal, sign: Sign, science: Science, payoff: Payoff, outro: Outro};

export const Ep07Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['الباهظ', 'لتطلبه', 'بمئة', 'أرخص', 'بخمسين', 'وفر', 'اللعبة', 'طعما', 'رخيصا', 'عملة', 'أرقام', 'أكثر', 'الدولار', 'غشا', 'بسعره', 'بجانبه']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
