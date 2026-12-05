import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt06_scenes.json';

// الفخ المالي — EP06 «لماذا يصعب إلغاء بعض الاشتراكات؟» (cancellation hurdles / obstruction dark pattern).
// Base helpers (Bg, Tag, Sami, Head, Captions, Vignette, Grain) from the approved pilot Money.tsx; all scenes are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep06Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- maze (hook + outro) ---------- */
const N = 7, CELL = 112;
const mazeWalls = (() => {
  const out: [number, number, number, number][] = [];
  for (let i = 1; i < N; i++) for (let j = 0; j < N; j++) {
    if (random(`h${i}-${j}`) < 0.5) out.push([j, i, j + 1, i]); // horizontal
    if (random(`v${i}-${j}`) < 0.5) out.push([i, j, i, j + 1]); // vertical
  }
  return out;
})();
const MAZE_PATH: [number, number][] = [[3, 7.4], [3, 6.5], [3, 5.5], [2, 5.5], [1.5, 5.5], [1.5, 4.5], [0.5, 4.5], [0.5, 3.5], [1.5, 3.5], [1.5, 2.5], [2.5, 2.5], [3.5, 2.5], [3.5, 3.5], [4.5, 3.5], [5.5, 3.5], [5.5, 2.5], [5.5, 1.5], [4.5, 1.5], [4.5, 0.5], [3.5, 0.5], [3.5, -0.6]];
const Maze: React.FC<{f: number; draw: number; exitGlow: number; shake?: number; walker?: number; size?: number}> = ({f, draw, exitGlow, shake = 0, walker = -1}) => {
  const S = N * CELL;
  const pts = MAZE_PATH.map(([x, y]) => [x * CELL + (x % 1 === 0 ? CELL / 2 : 0), y * CELL] as [number, number]);
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const at = (p: number) => {
    let d = p * len;
    for (let i = 1; i < pts.length; i++) {
      const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (d <= sl) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / sl, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / sl];
      d -= sl;
    }
    return pts[pts.length - 1];
  };
  const head = at(Math.max(0.001, walker >= 0 ? walker : draw));
  return (
    <svg width={S + 40} height={S + 40} viewBox={`-20 -20 ${S + 40} ${S + 40}`} style={{overflow: 'visible', translate: `${shake}px 0px`}}>
      <rect x={-20} y={-20} width={S + 40} height={S + 40} rx={26} fill="#0c141c" />
      {/* floor tiles */}
      {Array.from({length: N * N}).map((_, k) => <rect key={k} x={(k % N) * CELL + 4} y={Math.floor(k / N) * CELL + 4} width={CELL - 8} height={CELL - 8} rx={8} fill={C.navy2} opacity={0.6} />)}
      {/* walls, with 3D thickness */}
      {mazeWalls.map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={a * CELL + 6} y1={b * CELL + 10} x2={c * CELL + 6} y2={d * CELL + 10} stroke={C.goldD} strokeWidth={16} strokeLinecap="round" />
          <line x1={a * CELL} y1={b * CELL} x2={c * CELL} y2={d * CELL} stroke={C.gold} strokeWidth={14} strokeLinecap="round" />
        </g>
      ))}
      {/* outer border with gaps at entrance (bottom, col 3) and exit (top, col 3) */}
      {[[0, 0, 3, 0], [4, 0, 7, 0], [0, 7, 3, 7], [4, 7, 7, 7], [0, 0, 0, 7], [7, 0, 7, 7]].map(([a, b, c, d], i) => (
        <g key={'o' + i}>
          <line x1={a * CELL + 6} y1={b * CELL + 10} x2={c * CELL + 6} y2={d * CELL + 10} stroke={C.goldD} strokeWidth={20} strokeLinecap="round" />
          <line x1={a * CELL} y1={b * CELL} x2={c * CELL} y2={d * CELL} stroke={C.gold} strokeWidth={18} strokeLinecap="round" />
        </g>
      ))}
      {/* path */}
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.white} strokeWidth={10} strokeDasharray={`${len}`} strokeDashoffset={len * (1 - draw)} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      {/* exit door */}
      <g transform={`translate(${3.5 * CELL} ${-10})`}>
        <rect x={-62} y={-40} width={124} height={44} rx={10} fill={C.red} opacity={0.4 + 0.6 * exitGlow} style={{filter: `drop-shadow(0 0 ${30 * exitGlow}px ${C.red})`}} />
      </g>
      <circle cx={head[0]} cy={head[1]} r={24} fill={C.gold} stroke={C.white} strokeWidth={6} style={{filter: `drop-shadow(0 0 16px ${C.gold})`}} />
      <circle cx={head[0]} cy={head[1]} r={24 + ((f % 30) / 30) * 26} fill="none" stroke={C.gold} strokeWidth={4} opacity={1 - (f % 30) / 30} />
    </svg>
  );
};

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTap = wf('hook', 'بنقرة');
  const tOne = wf('hook', 'واحدة');
  const tBut = wf('hook', 'لكن');
  const tMaze = wf('hook', 'متاهة');
  const tap = pop(f, tTap - 3, 9);
  const ok = pop(f, tTap + 2, 9);
  const one = pop(f, tOne - 2, 10);
  const sw = lerp(f, [tBut - 4, tBut + 14], [0, 1], inOut);
  const draw = lerp(f, [tBut + 4, tMaze + 14], [0, 0.62], (x) => x);
  const exitGlow = pop(f, tMaze - 2, 8);
  const shake = f > tMaze && f < tMaze + 12 ? Math.sin(f * 2.4) * 10 : 0;
  const ripple = (f % 18) / 18;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 760]} tint="#22334a" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* the maze waits behind the phone, then swings into view */}
        <div style={{position: 'absolute', left: 540 - 412, top: 330, width: 824, height: 824, transform: `perspective(1600px) rotateX(${lerp(sw, [0, 1], [62, 28])}deg) scale(${lerp(sw, [0, 1], [0.8, 1.06])})`, opacity: 0.35 + 0.65 * sw, transformOrigin: '50% 60%'}}>
          <Maze f={f} draw={draw} exitGlow={exitGlow} shake={shake} />
          <div style={{position: 'absolute', left: 0, right: 0, top: -96, textAlign: 'center', direction: 'rtl', opacity: 0.3 + 0.7 * exitGlow, scale: String(0.8 + 0.2 * exitGlow)}}>
            <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white, background: C.red, borderRadius: 16, padding: '0 28px', boxShadow: `0 0 ${50 * exitGlow}px ${C.red}`}}>إلغاء</span>
          </div>
        </div>
        {/* the subscribe phone, frame 0 */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, translate: `${sw * 620}px ${sw * 260 + (1 - Math.min(1, f / 16)) ** 2 * 70}px`, rotate: `${sw * 18 - (1 - Math.min(1, f / 16)) ** 2 * 7}deg`, scale: String((1 - sw * 0.45) * (1 + (1 - Math.min(1, f / 16)) ** 2 * 0.08)), opacity: 1 - sw * 0.15}}>
          <Phone x={300} y={330} w={480} h={880} screen="#0e1822">
            <div style={{position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.white}}>الخطّة المميّزة</div>
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', right: 50, top: 200 + i * 70, width: 300 - i * 50, height: 22, borderRadius: 11, background: '#2b3d50'}} />)}
            <div style={{position: 'absolute', left: 40, right: 40, top: 470, height: 150, borderRadius: 40, background: ok > 0.5 ? C.green : C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl',
              fontFamily: AR, fontWeight: 1000, fontSize: 72, color: C.navy, scale: String(1 - 0.08 * Math.sin(Math.min(1, tap) * Math.PI)), boxShadow: `0 0 ${60 + 20 * Math.sin(f / 5)}px ${C.gold}99`}}>
              {ok > 0.5 ? '✓' : 'اشترك'}
            </div>
            <div style={{position: 'absolute', left: 352 - ripple * 90, top: 506 - ripple * 90, width: 76 + ripple * 180, height: 76 + ripple * 180, borderRadius: '50%', border: `6px solid ${C.white}`, opacity: (1 - ripple) * (1 - ok)}} />
          </Phone>
          {/* finger */}
          <svg width={200} height={300} style={{position: 'absolute', left: 650, top: 800 - tap * 60 + (1 - Math.min(1, f / 12)) * 120}} viewBox="0 0 200 300">
            <path d="M 60 40 Q 60 0 90 0 Q 120 0 120 40 L 120 150 Q 170 150 175 200 L 175 300 L 40 300 L 40 170 Q 40 140 60 140 Z" fill={C.skin} stroke="#c9a07a" strokeWidth={6} />
          </svg>
        </div>
        <Badge text="نقرة واحدة" s={one * (1 - sw)} y={1245} size={60} rot={-3} />
        <Sami f={f} x={lerp(sw, [0, 1], [170, 140])} y={lerp(sw, [0, 1], [900, 960])} s={0.62} surprise={exitGlow} />
      </Cam>
    </AbsoluteFill>
  );
};

const MENU = ['الحساب', 'خطّتي', 'العروض', 'الإشعارات', 'الخصوصية', 'اللغة', 'الأجهزة', 'الدفع', 'الهدايا', 'المساعدة', 'عن التطبيق', 'الشروط'];
const Hunt: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBtn = wf('hunt', 'زر');
  const tHid = wf('hunt', 'مخبأ');
  const tLast = wf('hunt', 'آخر');
  const scroll = lerp(f, [2, tLast], [0, 1], inOut);
  const speed = Math.abs(lerp(f, [2, tLast], [0, 1], inOut) - lerp(f - 1, [2, tLast], [0, 1], inOut));
  const found = pop(f, tLast + 2, 10);
  const q = pop(f, tBtn - 2, 9);
  const lensY = lerp(f, [0, tLast], [560, 1010], inOut) + Math.sin(f / 4) * 14 * (1 - found);
  const lensX = 540 + Math.sin(f / 7) * 60 * (1 - found) + found * 20;
  const listH = MENU.length * 96 + 140;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 700]} tint="#1f3044" />
      <Cam d={d} from={1.0} to={1.05}>
        <Head text="أين زرّ الإلغاء؟" f={f} at={tBtn - 4} y={250} size={70} color={C.gold} />
        <Phone x={290} y={380} w={500} h={860} screen="#0e1822">
          <div style={{position: 'absolute', left: 0, right: 0, top: 70 - scroll * (listH - 700), filter: `blur(${Math.min(6, speed * 220)}px)`}}>
            <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.white, marginBottom: 20}}>الإعدادات</div>
            {MENU.map((m, i) => (
              <div key={i} style={{height: 84, margin: '0 26px 12px', borderRadius: 18, background: '#1b2836', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', direction: 'rtl'}}>
                <span style={{fontFamily: AR, fontWeight: 800, fontSize: 36, color: C.white}}>{m}</span>
                <span style={{fontFamily: AR, fontWeight: 900, fontSize: 36, color: C.grey}}>‹</span>
              </div>
            ))}
            <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 600, fontSize: 20, color: '#4a5866', marginTop: 16}}>إلغاء الاشتراك</div>
          </div>
        </Phone>
        <Lens x={lensX} y={lensY + found * 0} r={120 + found * 30}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.red, opacity: found, scale: String(0.6 + found * 0.4), whiteSpace: 'nowrap', background: `rgba(16,24,32,${0.94 * found})`}}>إلغاء</div>
        </Lens>
        <Badge text="مخبّأ في الأسفل" s={pop(f, tHid - 2, 10)} x={20} y={1000} size={40} size={46} bg={C.red} fg={C.white} rot={-5} />
        <Sami f={f} x={150} y={700} s={0.55} surprise={found} flip />
      </Cam>
    </AbsoluteFill>
  );
};

const StepCard: React.FC<{s: number; depth: number; y: number; children: React.ReactNode; border?: string}> = ({s, depth, y, children, border = C.gold}) => (
  <div style={{position: 'absolute', left: 140, width: 800, top: y - depth * 150, height: 330, borderRadius: 40, background: C.navy3, border: `6px solid ${border}`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
    scale: String((0.6 + 0.4 * s) * (1 - depth * 0.13)), opacity: Math.min(1, s * 1.6) * (1 - depth * 0.35), translate: `${(1 - s) * 700}px 0px`, filter: `brightness(${1 - depth * 0.3})`}}>
    {children}
  </div>
);

const Steps: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t1 = wf('steps', 'سؤال');
  const t2 = wf('steps', 'تحذير');
  const tLose = wf('steps', 'ستخسر');
  const t3 = wf('steps', 'اتصل');
  const s1 = pop(f, t1 - 4, 12), s2 = pop(f, t2 - 4, 12), s3 = pop(f, t3 - 4, 12);
  const d1 = lerp(f, [t2 - 4, t2 + 8], [0, 1]) + lerp(f, [t3 - 4, t3 + 8], [0, 1]);
  const d2 = lerp(f, [t3 - 4, t3 + 8], [0, 1]);
  const ring = f > t3 ? Math.sin(f * 1.8) * 8 : 0;
  const crack = pop(f, tLose + 2, 9);
  const dots = [s1, s2, s3];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 760]} tint="#2a2433" />
      <Cam d={d} from={1.02} to={1.08}>
        {/* progress dots: the exit never gets closer */}
        <div style={{position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, direction: 'rtl'}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{width: 46, height: 46, borderRadius: 23, background: i < 3 && dots[i] > 0.5 ? C.gold : '#2b3d50', boxShadow: i < 3 && dots[i] > 0.5 ? `0 0 24px ${C.gold}` : undefined, scale: String(i < 3 ? 0.8 + 0.2 * Math.min(1, dots[i]) : 0.8)}} />
          ))}
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.grey, lineHeight: '46px'}}>…</div>
        </div>
        <StepCard s={s1} depth={d1} y={560}>
          <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.white, marginTop: 30}}>لماذا تغادرنا؟</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, direction: 'rtl', margin: '18px 80px 0'}}>
              <div style={{width: 38, height: 38, borderRadius: 19, border: `5px solid ${C.gold}`}} />
              <div style={{height: 20, borderRadius: 10, background: '#3a4f66', width: 420 - i * 80}} />
            </div>
          ))}
        </StepCard>
        <StepCard s={s2} depth={d2} y={600} border={C.red}>
          <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.red, marginTop: 26}}>⚠ تحذير</div>
          <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 62, color: C.white, marginTop: 0}}>ستخسر كلّ شيء!</div>
          <svg width={110} height={76} viewBox="0 0 160 110" style={{position: 'absolute', left: 345, top: 236}}>
            <path d="M80 100 L 20 45 Q 0 20 25 8 Q 55 -4 80 25 Q 105 -4 135 8 Q 160 20 140 45 Z" fill={C.red} />
            <path d={`M80 25 L ${72 - crack * 6} 50 L ${88 + crack * 6} 62 L 78 100`} stroke={C.navy3} strokeWidth={8 * crack} fill="none" />
          </svg>
        </StepCard>
        <StepCard s={s3} depth={0} y={640}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, direction: 'rtl', height: '100%'}}>
            <div style={{fontSize: 120, rotate: `${ring}deg`, lineHeight: 1}}>📞</div>
            <div>
              <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.white, direction: 'rtl'}}>اتّصل بنا</div>
              <div style={{fontFamily: AR, fontWeight: 700, fontSize: 40, color: C.gold, direction: 'rtl'}}>انتظر على الخطّ…</div>
            </div>
          </div>
          <svg width={80} height={80} style={{position: 'absolute', left: 40, top: 30, rotate: `${f * 12}deg`, opacity: s3}}>
            <circle cx={40} cy={40} r={30} stroke={C.gold} strokeWidth={8} fill="none" strokeDasharray="120 200" strokeLinecap="round" />
          </svg>
        </StepCard>
        <Sami f={f} x={170} y={1000} s={0.5} surprise={lerp(f, [t2, t2 + 6], [0, 1]) * (f < t3 ? 1 : 0.4)} />
      </Cam>
    </AbsoluteFill>
  );
};

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو'];
const Quit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTired = wf('quit', 'فتعب');
  const tStay = wf('quit', 'وبقي');
  const tPay = wf('quit', 'يدفع');
  const tired = lerp(f, [tTired, tTired + 12], [0, 1]);
  const drop = lerp(f, [tTired + 6, tTired + 22], [0, 1], (x) => x * x);
  const cal = pop(f, tStay - 4, 11);
  const pageRate = 9;
  const flips = Math.max(0, (f - tPay) / pageRate);
  const page = Math.min(MONTHS.length - 1, Math.floor(flips));
  const turning = flips - Math.floor(flips);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1210} spot={[420, 760]} tint="#2a1c22" />
      <Cam d={d} from={1.06} to={1.0}>
        <Sami f={f} x={280} y={720} s={0.95} tired={tired} />
        {/* phone slips out of his hand */}
        <div style={{position: 'absolute', left: 360 + drop * 60, top: 870 + drop * 300, rotate: `${drop * 110}deg`, width: 90, height: 160, borderRadius: 18, background: '#2d4258', border: `6px solid #0a0f15`}}>
          <div style={{position: 'absolute', inset: 10, borderRadius: 10, background: C.red, opacity: 0.6}} />
        </div>
        {/* wall calendar: one month after another */}
        <div style={{position: 'absolute', left: 560, top: 400, width: 400, height: 440, scale: String(cal), opacity: Math.min(1, cal * 1.5)}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: C.white, boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 100, borderRadius: '26px 26px 0 0', background: C.red}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 100, height: 340, transformOrigin: '50% 0', transform: `perspective(1200px) rotateX(${f > tPay && page < MONTHS.length - 1 ? -turning * 95 : 0}deg)`, background: C.white, borderRadius: '0 0 26px 26px', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 82, color: C.navy}}>
            {MONTHS[page]}
          </div>
          {[0, 1].map((i) => <div key={i} style={{position: 'absolute', top: -20, left: 100 + i * 170, width: 26, height: 60, borderRadius: 13, background: C.navy3}} />)}
        </div>
        {/* each month: a coin leaves */}
        {[0, 1, 2, 3].map((i) => {
          const t0 = tPay + i * pageRate;
          const p = lerp(f, [t0, t0 + 14], [0, 1], inOut);
          if (f < t0) return null;
          return <Coin key={i} x={lerp(p, [0, 1], [380, 760])} y={lerp(p, [0, 1], [880, 1000]) - Math.sin(p * Math.PI) * 220} r={34} o={p < 1 ? 1 : 0} />;
        })}
        <div style={{position: 'absolute', left: 640, top: 960, width: 250, height: 170, borderRadius: 24, background: C.navy3, border: `5px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.gold, opacity: cal, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>الاشتراك</div>
        <Stamp text="تمّ الخصم" s={pop(f, tPay + 4, 9)} x={600} y={560} rot={-10} size={58} />
      </Cam>
    </AbsoluteFill>
  );
};

const Door: React.FC<{x: number; y: number; w: number; h: number; open: number; color: string; children?: React.ReactNode}> = ({x, y, w, h, open, color, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
    <div style={{position: 'absolute', inset: -14, borderRadius: '24px 24px 0 0', background: color, boxShadow: `0 0 50px ${color}66`}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: '16px 16px 0 0', background: open > 0 ? `linear-gradient(${C.gold}cc, #fff6d0)` : '#0a0f15'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: '16px 16px 0 0', background: '#3b2a1a', transformOrigin: '100% 50%', transform: `perspective(900px) rotateY(${open * 75}deg)`, boxShadow: 'inset 0 0 0 8px #2a1d12'}}>
      <div style={{position: 'absolute', left: 16, top: '50%', width: 16, height: 16, borderRadius: 8, background: C.gold}} />
    </div>
    {children}
  </div>
);
const Lock: React.FC<{x: number; y: number; s: number; size?: number}> = ({x, y, s, size = 90}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{position: 'absolute', left: x, top: y, scale: String(s > 0.01 ? s : 0), rotate: `${(1 - s) * 40}deg`}}>
    <path d="M 25 55 L 25 35 Q 25 8 50 8 Q 75 8 75 35 L 75 55" stroke="#c7ccd2" strokeWidth={12} fill="none" />
    <rect x={10} y={50} width={80} height={64} rx={12} fill={C.gold} stroke={C.goldD} strokeWidth={5} />
    <circle cx={50} cy={78} r={9} fill={C.navy} />
    <rect x={46} y={80} width={8} height={20} fill={C.navy} />
  </svg>
);

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tIn = wf('reveal', 'دخول');
  const tEasy = wf('reveal', 'سهل');
  const tOut = wf('reveal', 'وخروج');
  const tHard = wf('reveal', 'صعب');
  const tReg = wf('reveal', 'والجهات');
  const tName = wf('reveal', 'الأنماط');
  const game = pop(f, tGame - 3, 10);
  const inD = pop(f, tIn - 3, 12);
  const open = lerp(f, [tIn, tEasy + 6], [0, 1]);
  const outD = pop(f, tOut - 3, 12);
  const locks = [0, 1, 2].map((i) => pop(f, tHard - 4 + i * 5, 8));
  const reg = pop(f, tReg - 3, 11);
  const nameS = pop(f, tName - 3, 12);
  const dark = lerp(f, [tName - 4, tName + 20], [0, 1]);
  const doorsOut = lerp(f, [tReg - 2, tReg + 12], [0, 1]);
  const flow = (f % 40) / 40;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[540, 700]} tint="#33291a" />
      <Cam d={d} from={1.0} to={1.06}>
        {/* signature: a wide open entrance vs a tiny locked exit */}
        <div style={{position: 'absolute', inset: 0, translate: `0px ${-doorsOut * 170}px`, scale: String(1 - doorsOut * 0.25), opacity: 1 - doorsOut * 0.25}}>
          <div style={{scale: String(inD), opacity: Math.min(1, inD * 1.5)}}>
            <Door x={560} y={500} w={380} h={560} open={open * 0.8} color={C.gold} />
            {[0, 1, 2].map((i) => {
              const p = (flow + i / 3) % 1;
              return <div key={i} style={{position: 'absolute', left: lerp(p, [0, 1], [960, 640], (x) => x), top: 760, fontFamily: AR, fontWeight: 1000, fontSize: 90, color: C.gold, opacity: open * Math.sin(p * Math.PI)}}>←</div>;
            })}
            <Badge text="دخول سهل" s={pop(f, tEasy - 2, 10)} x={590} y={1080} size={54} rot={-3} />
          </div>
          <div style={{scale: String(outD), opacity: Math.min(1, outD * 1.5)}}>
            <Door x={180} y={800} w={150} h={240} open={0} color={C.red} />
            <Lock x={140} y={780} s={locks[0]} size={80} />
            <Lock x={240} y={860} s={locks[1]} size={80} />
            <Lock x={160} y={950} s={locks[2]} size={80} />
            {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 150, top: 860 + i * 90, width: 210 * locks[i + 1], height: 14, background: '#9aa3ad', rotate: `${i ? 18 : -18}deg`, borderRadius: 7}} />)}
            <Badge text="خروج صعب" s={pop(f, tHard - 2, 10)} x={120} y={1080} size={54} bg={C.red} fg={C.white} rot={3} />
          </div>
        </div>
        <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', direction: 'rtl', scale: String(game), opacity: Math.min(1, game * 1.4) * (1 - dark * 0.8)}}>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 92, color: C.gold, textShadow: `0 0 40px ${C.gold}66`}}>هذه هي اللعبة</span>
        </div>
        {/* dark ink spreads: the name regulators use */}
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 62%, rgba(0,0,0,0.0) ${lerp(dark, [0, 1], [90, 0])}%, rgba(5,8,12,0.85) ${lerp(dark, [0, 1], [100, 55])}%)`, opacity: dark}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 830, display: 'flex', justifyContent: 'center', scale: String(reg), opacity: Math.min(1, reg * 1.5)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, direction: 'rtl', background: C.navy3, border: `5px solid ${C.white}55`, borderRadius: 30, padding: '10px 36px', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
            <svg width={80} height={92} viewBox="0 0 80 92"><path d="M40 4 L 74 18 Q 74 66 40 88 Q 6 66 6 18 Z" fill={C.gold} /><path d="M24 46 L 36 58 L 58 32" stroke={C.navy} strokeWidth={9} fill="none" strokeLinecap="round" /></svg>
            <span style={{fontFamily: AR, fontWeight: 900, fontSize: 56, color: C.white}}>الجهات الرقابية</span>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', direction: 'rtl', scale: String(0.7 + 0.3 * nameS), opacity: Math.min(1, nameS * 1.4)}}>
          <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 112, color: C.white, lineHeight: 1.15, textShadow: `0 0 50px ${C.red}aa, 0 10px 0 #000`}}>الأنماط المظلمة</div>
          <div style={{fontFamily: AR, fontWeight: 700, fontSize: 38, color: C.red, direction: 'ltr'}}>Dark Patterns</div>
        </div>
      </Cam>
      <Source text="FTC staff report (2022) · OECD (2024)" f={f} at={tName + 6} />
    </AbsoluteFill>
  );
};

const Science: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStudy = wf('science', 'دراسة');
  const tGym = wf('science', 'أندية');
  const tKeep = wf('science', 'ظل');
  const tPay = wf('science', 'يدفعون');
  const tTwo = wf('science', 'شهرين');
  const tVisit = wf('science', 'زيارة');
  const paper = pop(f, tStudy - 4, 11);
  const card = pop(f, tGym - 3, 10);
  const tl = pop(f, tKeep - 3, 12);
  const bar = lerp(f, [tPay - 2, tTwo + 8], [0, 1], inOut);
  const two = pop(f, tTwo - 2, 9);
  const visit = pop(f, tVisit - 6, 9);
  const dust = lerp(f, [tKeep, tTwo + 10], [0, 1]);
  const X0 = 880, X1 = 200; // RTL: time runs right → left
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 640]} tint="#1f3044" />
      <Cam d={d} from={1.03} to={1.0}>
        {/* study sheet */}
        <div style={{position: 'absolute', left: 90, top: 300, width: 260, height: 330, borderRadius: 18, background: '#f3efe6', rotate: '-6deg', scale: String(paper), opacity: Math.min(1, paper * 1.5), boxShadow: '20px 30px 60px rgba(0,0,0,0.5)'}}>
          <div style={{textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.navy, marginTop: 22}}>دراسة</div>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{height: 14, borderRadius: 7, background: '#c9c2b2', margin: '16px 30px 0', width: 200 - (i % 2) * 50}} />)}
        </div>
        {/* gym membership card */}
        <div style={{position: 'absolute', left: 440, top: 320, width: 520, height: 300, borderRadius: 34, background: `linear-gradient(135deg, ${C.gold}, ${C.goldD})`, transform: `perspective(1400px) rotateY(${(1 - card) * 70 - 8}deg) rotate(4deg)`, opacity: Math.min(1, card * 1.5), boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'absolute', right: 34, top: 28, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.navy}}>نادي رياضي</div>
          <div style={{position: 'absolute', right: 34, top: 108, direction: 'rtl', fontFamily: AR, fontWeight: 700, fontSize: 36, color: C.navy, opacity: 0.75}}>عضوية شهرية</div>
          <svg width={200} height={90} viewBox="0 0 200 90" style={{position: 'absolute', left: 40, top: 170}}>
            <rect x={30} y={38} width={140} height={14} rx={7} fill={C.navy} />
            <rect x={10} y={10} width={28} height={70} rx={8} fill={C.navy} /><rect x={162} y={10} width={28} height={70} rx={8} fill={C.navy} />
          </svg>
          <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: `rgba(120,110,100,${0.5 * dust})`}} />
          {Array.from({length: 18}).map((_, i) => <div key={i} style={{position: 'absolute', left: random(`dx${i}`) * 500, top: random(`dy${i}`) * 280, width: 10, height: 10, borderRadius: 5, background: '#d8d2c6', opacity: dust * 0.8}} />)}
        </div>
        {/* timeline: last visit → cancellation */}
        <div style={{opacity: Math.min(1, tl * 1.5), translate: `0px ${(1 - tl) * 60}px`}}>
          <div style={{position: 'absolute', left: X1, top: 900, width: X0 - X1, height: 12, borderRadius: 6, background: '#2b3d50'}} />
          <div style={{position: 'absolute', left: X0 - (X0 - X1) * bar, top: 894, width: (X0 - X1) * bar, height: 24, borderRadius: 12, background: C.red, boxShadow: `0 0 30px ${C.red}88`}} />
          {/* pins */}
          <div style={{position: 'absolute', left: X0 - 50, top: 760, width: 100, textAlign: 'center', scale: String(0.8 + 0.4 * visit)}}>
            <div style={{width: 100, height: 100, borderRadius: 50, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${40 * visit}px ${C.gold}`}}>
              <svg width={70} height={40} viewBox="0 0 200 90"><rect x={30} y={38} width={140} height={14} rx={7} fill={C.navy} /><rect x={10} y={10} width={28} height={70} rx={8} fill={C.navy} /><rect x={162} y={10} width={28} height={70} rx={8} fill={C.navy} /></svg>
            </div>
          </div>
          <div style={{position: 'absolute', left: X0 - 150, top: 950, width: 300, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.gold}}>آخر زيارة</div>
          <div style={{position: 'absolute', left: X1 - 50, top: 760, width: 100, height: 100, borderRadius: 50, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.red, scale: String(0.6 + 0.4 * bar), opacity: bar}}>✕</div>
          <div style={{position: 'absolute', left: X1 - 150, top: 950, width: 300, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.white, opacity: bar}}>الإلغاء</div>
          {/* coins dropping out along the gap */}
          {[0, 1, 2, 3].map((i) => {
            const t0 = tPay + i * 7;
            const p = lerp(f, [t0, t0 + 16], [0, 1], (x) => x * x);
            const x = X0 - 120 - i * 150;
            return f >= t0 ? <Coin key={i} x={x} y={lerp(p, [0, 1], [880, 1120])} r={28} o={1 - p * 0.6} /> : null;
          })}
          <Badge text="أكثر من شهرين" s={two} y={1110} size={62} bg={C.red} fg={C.white} rot={-2} />
        </div>
      </Cam>
      <Source text="DellaVigna & Malmendier, American Economic Review (2006)" f={f} at={tStudy + 4} y={1240} />
    </AbsoluteFill>
  );
};

const Flag: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 220, height: 140, scale: String(s), opacity: Math.min(1, s * 1.5), transform: `perspective(600px) rotateY(${Math.sin(f / 9) * 10}deg)`, borderRadius: 10, overflow: 'hidden', boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
    <div style={{height: '33.4%', background: '#000'}} />
    <div style={{height: '33.3%', background: '#DD0000'}} />
    <div style={{height: '33.3%', background: '#FFCE00'}} />
  </div>
);

const Legit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSub = wf('legit', 'الاشتراك');
  const tOk = wf('legit', 'مشروع');
  const tBut = wf('legit', 'لكن');
  const tDe = wf('legit', 'ألمانيا');
  const tLaw = wf('legit', 'ألزمت');
  const tBtn = wf('legit', 'بزر');
  const tClear = wf('legit', 'واضح');
  const sub = pop(f, tSub - 4, 11);
  const ok = pop(f, tOk - 2, 9);
  const move = lerp(f, [tBut - 2, tBut + 12], [0, 1], inOut);
  const de = pop(f, tDe - 3, 10);
  const law = pop(f, tLaw - 1, 7);
  const ph = pop(f, tBtn - 6, 11);
  const press = pop(f, tClear + 4, 8);
  const pulse = 1 + 0.05 * Math.sin(f / 3);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 700]} tint="#1f2e26" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* legit: the subscription itself */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, translate: `${move * -330}px ${move * -60}px`, scale: String(1 - move * 0.35)}}>
          <div style={{position: 'absolute', left: 270, top: 420, width: 540, height: 300, borderRadius: 34, background: C.navy3, border: `5px solid ${C.gold}`, scale: String(sub), opacity: Math.min(1, sub * 1.5), boxShadow: '0 30px 70px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 76, color: C.white}}>الاشتراك</div>
          <Check x={720} y={360} s={ok} size={130} />
          <Badge text="مشروع" s={ok} x={410} y={760} size={60} bg={C.green} fg={C.white} rot={-3} />
        </div>
        {/* Germany: cancellation button by law */}
        <Flag x={90} y={720} s={de} f={f} />
        <Badge text="ألمانيا" s={de} x={100} y={880} size={52} bg={C.white} fg={C.navy} rot={3} />
        <Stamp text="بالقانون" s={law} x={70} y={1010} rot={-8} size={56} color={C.gold} />
        <Phone x={500} y={560} w={440} h={700} screen="#0e1822" style={{scale: String(ph), opacity: Math.min(1, ph * 1.5)}}>
          <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white}}>حسابي</div>
          {[0, 1].map((i) => <div key={i} style={{position: 'absolute', right: 40, top: 160 + i * 60, width: 260 - i * 60, height: 20, borderRadius: 10, background: '#2b3d50'}} />)}
          <div style={{position: 'absolute', left: 34, right: 34, top: 330, height: 140, borderRadius: 34, background: press > 0.5 ? C.green : C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl',
            fontFamily: AR, fontWeight: 1000, fontSize: 58, color: C.white, scale: String(press > 0.5 ? 1 : pulse), boxShadow: `0 0 ${50 + 20 * Math.sin(f / 3)}px ${press > 0.5 ? C.green : C.red}`}}>
            {press > 0.5 ? 'تمّ الإلغاء ✓' : 'ألغِ الآن'}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 510, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 700, fontSize: 32, color: C.gold, opacity: press}}>بنقرة واضحة</div>
        </Phone>
        <svg width={140} height={200} viewBox="0 0 200 300" style={{position: 'absolute', left: 690, top: lerp(f, [tClear - 6, tClear + 4], [1060, 930]) + (press > 0.1 && press < 0.9 ? 20 : 0), opacity: ph}}>
          <path d="M 60 40 Q 60 0 90 0 Q 120 0 120 40 L 120 150 Q 170 150 175 200 L 175 300 L 40 300 L 40 170 Q 40 140 60 140 Z" fill={C.skin} stroke="#c9a07a" strokeWidth={6} />
        </svg>
      </Cam>
      <Source text="Germany, §312k BGB — cancellation button since 1 July 2022" f={f} at={tDe + 4} y={1300} />
    </AbsoluteFill>
  );
};

const MiniPhone: React.FC<{x: number; s: number; link: boolean; verdict: number; f: number}> = ({x, s, link, verdict, f}) => (
  <Phone x={x} y={470} w={380} h={680} screen="#0e1822" style={{scale: String(s), opacity: Math.min(1, s * 1.5)}}>
    <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 38, color: C.white}}>الخطّة</div>
    {[0, 1].map((i) => <div key={i} style={{position: 'absolute', right: 36, top: 150 + i * 56, width: 230 - i * 60, height: 18, borderRadius: 9, background: '#2b3d50'}} />)}
    <div style={{position: 'absolute', left: 30, right: 30, top: 300, height: 120, borderRadius: 30, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.navy}}>اشترك</div>
    {link ? (
      <div style={{position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 36, color: C.white, textDecoration: 'underline', textShadow: verdict > 0.5 ? `0 0 20px ${C.gold}` : undefined}}>إلغاء في أيّ وقت</div>
    ) : (
      <div style={{position: 'absolute', left: 0, right: 0, top: 450, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.grey, opacity: 0.5 + 0.5 * Math.sin(f / 4)}}>؟</div>
    )}
  </Phone>
);

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tSearch = wf('payoff', 'ابحث');
  const tBtn = wf('payoff', 'زر');
  const tIf = wf('payoff', 'فإن');
  const tNo = wf('payoff', 'فلا');
  const a = pop(f, tBefore - 3, 11);
  const b = pop(f, tIf - 4, 11);
  const okA = pop(f, tBtn + 2, 9);
  const noB = pop(f, tNo - 2, 8);
  const lensP = lerp(f, [tSearch - 2, tBtn + 2], [0, 1], inOut);
  const lensQ = lerp(f, [tIf - 2, tIf + 14], [0, 1], inOut);
  const lx = lensQ > 0 ? lerp(lensQ, [0, 1], [760, 270]) : 760 + Math.sin(f / 6) * 50 * (1 - lensP);
  const ly = lensQ > 0 ? lerp(lensQ, [0, 1], [930, 950]) : lerp(lensP, [0, 1], [700, 930]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 700]} tint="#2b3a24" />
      <Cam d={d} from={1.04} to={1.0}>
        <Head text="ابحث عن المخرج أولاً" f={f} at={tSearch - 4} y={260} size={70} color={C.gold} />
        <MiniPhone x={580} s={a} link verdict={okA} f={f} />
        <MiniPhone x={110} s={b} link={false} verdict={noB} f={f} />
        <Check x={850} y={420} s={okA} size={120} />
        <Lens x={lx} y={ly} r={95} o={Math.min(1, a * 1.5) * (1 - noB * 0.8)} />
        <Stamp text="لا تشترك" s={noB} x={110} y={760} rot={-12} size={74} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const walk = lerp(f, [0, tPrice], [0.62, 1], (x) => x);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.06} to={1.0}>
        {/* callback to the hook: this time he knows the way out */}
        <div style={{position: 'absolute', left: 540 - 380, top: 430, width: 760, height: 760, transform: 'perspective(1600px) rotateX(30deg) scale(0.92)', transformOrigin: '50% 60%'}}>
          <Maze f={f} draw={1} exitGlow={0.4 + 0.6 * Math.min(1, walk)} walker={walk} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1215, textAlign: 'center', direction: 'rtl', opacity: fadeIn(f, tPrice - 6, 8), scale: String(0.8 + 0.2 * pop(f, tPrice - 6, 9))}}>
          <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.white, background: C.green, borderRadius: 16, padding: '0 28px'}}>خرجت ✓</span>
        </div>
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, hunt: Hunt, steps: Steps, quit: Quit, reveal: Reveal, science: Science, legit: Legit, payoff: Payoff, outro: Outro};

export const Ep06Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['واحدة', 'متاهة', 'مخبأ', 'ستخسر', 'اتصل', 'يدفع', 'اللعبة', 'سهل', 'صعب', 'الأنماط', 'المظلمة', 'شهرين', 'مشروع', 'ألمانيا', 'واضح', 'ابحث', 'تشترك']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
