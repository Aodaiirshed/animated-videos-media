import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, freeze, SpeedLines} from './v5/fx';
import T from '../public/audio/Henr_scenes.json';

/* ---------- Henry's handball: France 1–1 Ireland (2–1 agg), World Cup play-off 2nd leg, Stade de France, 18 Nov 2009, 103' ----------
 Identity: generic tints only. No crests, no real kit designs, no shirt numbers, no real likenesses (generic faces).
 FRA = plain navy top, white shorts; IRL = plain green top, white shorts; keeper = plain orange; referee = plain black.
 Screen direction is fixed: France attack to SCREEN RIGHT; Ireland's goal is always on the right; the byline glows on the right.
 Key colour: emerald night + gold (Lampard 21 Dec amber, Panenka teal, Wenger crimson). The ball is gold-ringed whenever it is the evidence;
 a red pulse marks each touch of the hand. Gallas's finish is drawn as a close-range prod (sources: "bundled"/"diverted"), not a header. */
const timing = T as unknown as Timing;
const C = {bg: '#03100f', gold: '#d4a017', green: '#22a55a', red: '#e0392f', paper: '#efe6cf', ink: '#151210', navy: '#1d2a5c'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const FRA = {kind: 'kit' as const, top: '#22306a', trim: '#22306a', bottom: '#f3f3f3', socks: '#22306a', shoes: '#111'};
const IRL = {kind: 'kit' as const, top: '#1f8a4c', trim: '#1f8a4c', bottom: '#f3f3f3', socks: '#1f8a4c', shoes: '#111'};
const GK = {kind: 'kit' as const, top: '#f08a24', trim: '#c96a10', bottom: '#1b1b1b', socks: '#f08a24', shoes: '#111'};
const REF = {kind: 'kit' as const, top: '#141414', trim: '#141414', bottom: '#141414', socks: '#141414', shoes: '#111'};
const SKN = '#8a5434';
const HEN = {skin: SKN, hair: 'bald' as const, hairColor: '#1a1a1a', rim: '#bfe9ff'};
const GAL = {skin: '#5e3a22', hair: 'buzz' as const, hairColor: '#111', rim: '#bfe9ff'};
const IRP = {skin: '#f1c9a8', hair: 'short' as const, hairColor: '#6a4424', rim: '#bfe9ff'};
const RFH = {skin: '#efc6a4', hair: 'short' as const, hairColor: '#c9a46a', rim: '#bfe9ff'};
const BOS = {skin: '#f0c8a6', hair: 'swept' as const, hairColor: '#2a1d12', rim: '#ffd9a0'};
const GLOW = 'rgba(190,235,255,0.40)';

/* ---------- sets ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number; sepia?: boolean}> = ({f, flash = false, warm = 1, sepia = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: sepia ? 'sepia(0.85) saturate(0.7) brightness(0.95)' : undefined}}>
    <defs>
      <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#04121a" /><stop offset="100%" stopColor="#145a4a" /></linearGradient>
      <radialGradient id="hflood"><stop offset="0%" stopColor="#f2fbff" /><stop offset="40%" stopColor="#bfe9ff" stopOpacity={0.55} /><stop offset="100%" stopColor="#bfe9ff" stopOpacity={0} /></radialGradient>
      <linearGradient id="hpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3f7a2a" /><stop offset="100%" stopColor="#0e2a0c" /></linearGradient>
      <linearGradient id="hbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#dff3ff" stopOpacity={0.24} /><stop offset="100%" stopColor="#dff3ff" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#hsky)" />
    {[170, 910].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 150 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#hbeam)" opacity={0.75 * warm} />
        <circle cx={x} cy={150} r={250} fill="url(#hflood)" opacity={0.6 * warm} />
        <rect x={x - 60} y={125} width={120} height={50} fill="#f2fbff" rx={6} />
      </g>
    ))}
    <path d="M0 520 L1080 520 L1080 820 L0 820 Z" fill="#0a1a1e" />
    {new Array(220).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('lx' + i) * 20, y = 540 + Math.floor(i / 29) * 34 + random('ly' + i) * 10;
      const fl = flash && random('lf' + i + Math.floor(f / 3)) > 0.95;
      return <circle key={i} cx={x} cy={y + Math.sin(f / 5 + i) * (flash ? 4 : 1)} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#123038' : '#7fb8a8'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 820 L1280 820 L1080 1920 L0 1920 Z" fill="url(#hpitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 820 L${-400 + i * 380} 1920`} stroke="#5aa03a" strokeWidth={60} opacity={0.16} />)}
  </svg>
);

/** Side-on goal (the replay angle). World units = cm: goal line at wx 0, ground at wy 0, bar underside at wy -244.
    Screen = (ox + wx*s, oy + wy*s). The net runs to the right (inside the goal). */
type View = {s: number; ox: number; oy: number};
const P = (v: View, wx: number, wy: number) => ({x: v.ox + wx * v.s, y: v.oy + wy * v.s});
const SideGoal: React.FC<{v: View; f: number; ripple?: number; lineGlow?: number; sepia?: boolean; plane?: number}> = ({v, f, ripple = 0, lineGlow = 0, sepia = false, plane = 0}) => {
  const bar = P(v, 0, -244), foot = P(v, 0, 0), back = P(v, 200, 0), backTop = P(v, 150, -230);
  const wob = (i: number) => Math.sin(f * 1.3 + i) * 10 * ripple;
  const post = 12 * v.s * 0.6;
  const white = sepia ? '#f0e4c8' : '#f6f6f6';
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {/* ground strip with depth */}
      <path d={`M-100 ${foot.y - 10 * v.s} L1200 ${foot.y - 10 * v.s} L1200 ${foot.y + 30 * v.s} L-100 ${foot.y + 30 * v.s} Z`} fill={sepia ? '#6b6a3a' : '#2f6a22'} opacity={0.55} />
      {/* net */}
      <path d={`M${bar.x} ${bar.y} L${backTop.x} ${backTop.y} L${back.x} ${back.y} L${foot.x} ${foot.y} Z`} fill="#000" opacity={0.28} />
      {[...Array(12)].map((_, i) => { const t = (i + 1) / 13; const a = {x: bar.x + (backTop.x - bar.x) * t, y: bar.y + (backTop.y - bar.y) * t}; const b = {x: foot.x + (back.x - foot.x) * t, y: foot.y}; return <line key={i} x1={a.x + wob(i)} y1={a.y} x2={b.x + wob(i + 2)} y2={b.y} stroke="#fff" strokeWidth={2} opacity={0.3} />; })}
      {[...Array(8)].map((_, i) => { const t = (i + 1) / 9; const a = {x: bar.x, y: bar.y + (foot.y - bar.y) * t}; const b = {x: backTop.x + (back.x - backTop.x) * t, y: backTop.y + (back.y - backTop.y) * t}; return <line key={'h' + i} x1={a.x + wob(i) * 0.5} y1={a.y} x2={b.x + wob(i + 1)} y2={b.y} stroke="#fff" strokeWidth={2} opacity={0.24} />; })}
      <path d={`M${backTop.x} ${backTop.y} L${back.x} ${back.y}`} stroke={white} strokeWidth={4} opacity={0.6} />
      {/* goal line: a white stripe receding on the ground at the post */}
      <path d={`M${foot.x - 14 * v.s} ${foot.y + 26 * v.s} L${foot.x + 14 * v.s} ${foot.y - 8 * v.s} L${foot.x + 20 * v.s} ${foot.y - 8 * v.s} L${foot.x - 6 * v.s} ${foot.y + 26 * v.s} Z`} fill={white} opacity={0.95} style={{filter: lineGlow > 0 ? `drop-shadow(0 0 ${30 * lineGlow}px ${C.gold})` : undefined}} />
      {plane > 0 && <rect x={foot.x - 2 * v.s} y={bar.y} width={6 * v.s} height={foot.y - bar.y} fill={C.gold} opacity={0.28 * plane} style={{filter: `drop-shadow(0 0 ${24 * plane}px ${C.gold})`}} />}
      {/* post + crossbar (end-on) */}
      <rect x={foot.x - post / 2} y={bar.y} width={post} height={foot.y - bar.y} fill={white} />
      <rect x={bar.x - post * 0.9} y={bar.y - post * 1.6} width={post * 1.8} height={post * 1.8} rx={post * 0.4} fill={white} />
    </svg>
  );
};

/** The ball at a screen position. ring = gold halo marking it as the evidence. */
const Ball: React.FC<{x: number; y: number; r?: number; ring?: number; spin?: number; sepia?: boolean}> = ({x, y, r = 24, ring = 0, spin = 0, sepia = false}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {ring > 0 && <circle cx={x} cy={y} r={r * 1.7} fill="none" stroke={C.gold} strokeWidth={Math.max(4, r * 0.08)} opacity={ring} style={{filter: `drop-shadow(0 0 18px ${C.gold})`}} />}
    <circle cx={x} cy={y} r={r} fill={sepia ? '#f4e6c4' : '#fff'} style={{filter: `drop-shadow(0 0 ${ring ? 26 : 8}px ${ring ? 'rgba(255,214,120,0.9)' : 'rgba(255,255,255,0.5)'})`}} />
    <g transform={`rotate(${spin} ${x} ${y})`}>
      {sepia ? <path d={`M${x - r} ${y} L${x + r} ${y} M${x} ${y - r} L${x} ${y + r}`} stroke="#5a3a18" strokeWidth={r * 0.08} /> : <>
        <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
        <path d={`M${x + r * 0.55} ${y + r * 0.35} l${r * 0.3} ${-r * 0.1} l${r * 0.05} ${r * 0.35} Z`} fill="#222" />
        <path d={`M${x - r * 0.85} ${y + r * 0.25} l${r * 0.25} ${r * 0.3} l${-r * 0.1} ${r * 0.2} Z`} fill="#222" /></>}
    </g>
  </svg>
);

/** The bounce: ball path in world cm for t 0..1. 0 = hits the underside of the bar, 0.45 = lands behind the line, 1 = back out under the bar. */
const RB = 16; // stylised ball radius (cm), a little larger than life so it reads on a phone
const bounce = (t: number) => {
  if (t < 0.45) { const u = t / 0.45; return {wx: lerp(u, [0, 1], [-8, 60], (q) => q), wy: lerp(u, [0, 1], [-244 + RB + 12, -RB], (q) => q * q)}; }
  const u = (t - 0.45) / 0.55;
  return {wx: lerp(u, [0, 1], [60, -70], (q) => q), wy: -RB - Math.sin(u * Math.PI * 0.9) * 150};
};

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.6)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number}> = ({text, x, y, color, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Board: React.FC<{h?: string; aw?: string; a: string; b: string; sub?: string; f: number; y?: number; fs?: number; subColor?: string; glow?: number; bColor?: string; shakeB?: number; sepia?: boolean}> = ({h = 'GER', aw = 'ENG', a, b, sub, f, y = 210, fs = 92, subColor = C.gold, glow = 0, bColor, shakeB = 0, sepia = false}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', filter: sepia ? 'sepia(0.7)' : undefined}}>
    <div style={{position: 'relative', background: 'rgba(8,5,2,0.9)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: `0 20px 60px rgba(0,0,0,0.7), 0 0 ${60 * glow}px rgba(212,160,23,${0.8 * glow})`}}>
      <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center', color: '#fff'}}>
        <span>{h}</span><span style={{color: C.gold, minWidth: 130}}>{a}–<span style={{display: 'inline-block', translate: `${Math.sin(f * 2.2) * 6 * shakeB}px 0px`, color: bColor ?? C.gold}}>{b}</span></span><span>{aw}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: subColor, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);
const Rewind: React.FC<{f: number; until: number}> = ({f, until}) => (f < until ? (
  <svg width={W} height={H} style={{position: 'absolute', opacity: 0.5}}>{[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={300 + k * 380 + (f * 40) % 380} x2={W} y2={300 + k * 380 + (f * 40) % 380} stroke="#ffe0b0" strokeWidth={6} />)}</svg>
) : null);

/* ---------- the hand ---------- */
const rad = (a: number) => (a * Math.PI) / 180;
/** Close-up arm from the shoulder (sx, sy) at angle a (deg; 0 = screen right), length L, width w. Open palm faces forward, fingers up. */
const ArmHand: React.FC<{sx: number; sy: number; a: number; L: number; w: number; sleeve?: string}> = ({sx, sy, a, L, w, sleeve = FRA.top}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: `drop-shadow(0 0 22px ${GLOW})`}}>
    <g transform={`translate(${sx} ${sy}) rotate(${a})`}>
      <rect x={-60} y={-w / 2} width={L * 0.5 + 60} height={w} rx={w * 0.45} fill={sleeve} />
      <rect x={L * 0.42} y={-w * 0.31} width={L * 0.5} height={w * 0.62} rx={w * 0.3} fill={SKN} />
      <rect x={L * 0.42} y={-w * 0.31} width={L * 0.5} height={w * 0.16} rx={w * 0.08} fill="#bfe9ff" opacity={0.28} />
      <ellipse cx={L} cy={-w * 0.05} rx={w * 0.34} ry={w * 0.5} fill={SKN} stroke="#d9f1ff" strokeOpacity={0.55} strokeWidth={4} />
      {[-0.42, -0.14, 0.14, 0.4].map((k, i) => <rect key={i} x={L - w * 0.12 + k * w * 0.12} y={-w * (0.98 - Math.abs(k) * 0.25)} width={w * 0.16} height={w * (0.6 - Math.abs(k) * 0.18)} rx={w * 0.08} fill={SKN} transform={`rotate(${k * 14} ${L} ${-w * 0.4})`} />)}
      <rect x={L - w * 0.34} y={-w * 0.2} width={w * 0.15} height={w * 0.45} rx={w * 0.07} fill={SKN} transform={`rotate(-38 ${L - w * 0.26} ${w * 0.05})`} />
    </g>
  </svg>
);
const palm = (sx: number, sy: number, a: number, L: number, w: number, r: number, gap = 0) => {
  const d = L + w * 0.12 + r + gap;
  return {x: sx + Math.cos(rad(a)) * d - Math.sin(rad(a)) * w * 0.15, y: sy + Math.sin(rad(a)) * d - w * 0.1};
};
/** Red pulse that marks a touch of the hand. */
const Pulse: React.FC<{x: number; y: number; f: number; at: number; r?: number}> = ({x, y, f, at, r = 120}) => (f >= at && f < at + 20 ? (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <circle cx={x} cy={y} r={lerp(f, [at, at + 20], [r * 0.6, r * 1.8])} fill="none" stroke={C.red} strokeWidth={lerp(f, [at, at + 20], [16, 2])} opacity={lerp(f, [at, at + 20], [1, 0])} />
  </svg>
) : null);

/** The frame-0 shot: Henry's face (watching the ball), his arm across the frame, the ball on his open palm. */
const HandShot: React.FC<{f: number; d: number; t1?: number; t2?: number; live?: boolean}> = ({f, d, t1 = 0, t2 = 26, live = true}) => {
  const sx = 230, sy = 1150, L = 400, w = 190, r = 125;
  const a = live ? lerp(f, [0, t2, t2 + 10], [-14, -6, 4]) : -14;
  const hop = live ? (f < t2 ? Math.sin(lerp(f, [t1, t2], [0, Math.PI])) * 90 : 0) : 0;
  const drop = live ? lerp(f, [t2 + 4, t2 + 30], [0, 1], (q) => q * q) : 0;
  const p = palm(sx, sy, a, L, w, r, hop);
  const bx = p.x + drop * 60, by = p.y + drop * 700;
  return (
    <Cam d={d} from={1.0} to={live ? 1.06 : 1.0} origin="55% 55%">
      <Stadium f={f} warm={1.35} />
      <KeyLight cx={620} cy={900} r={820} color="220,245,255" strength={0.55} />
      <Face x={330} y={640} size={540} expression="determined" gaze={[0.8, 0.7]} hair="bald" skin={HEN.skin} hairColor={HEN.hairColor} rim="#bfe9ff" shirt={FRA.top} />
      <Ball x={bx} y={by} r={r} ring={0.95} spin={-f * 6} />
      <ArmHand sx={sx} sy={sy} a={a} L={L} w={w} />
      {live && <Pulse x={p.x - r * 0.7} y={p.y} f={f} at={t1} />}
      {live && <Pulse x={p.x - r * 0.7} y={p.y} f={f} at={t2} />}
    </Cam>
  );
};

/* ---------- scenes ---------- */

/** Frame 0 = the evidence: the ball against Henry's hand (touch 1, red pulse); ~0.9 s touch 2, it drops to his feet.
    "goal" (~2.1 s): cut to the referee pointing to the centre circle: GOAL GIVEN. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const go = Math.round(wf('hook', 'goal')) - 2, co = wf('hook', 'counted');
  const refShot = f >= go;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!refShot && <Hit f={f} at={0} amp={10} zoom={0.05}><Hit f={f} at={26} amp={10} zoom={0.04}><HandShot f={f} d={d} /></Hit></Hit>}
      {refShot && (
        <Hit f={f} at={go} amp={8} zoom={0.04}>
          <Cam d={d} from={1.0} to={1.05} origin="50% 60%">
            <Stadium f={f} warm={1.2} />
            <KeyLight cx={540} cy={1000} r={700} color="220,245,255" strength={0.45} />
            <Figure x={620} y={1800} s={2.6} dir={-1} pose={poses.point(lerp(f, [go, go + 8], [0, 1]))} outfit={REF} look={RFH} face={{expression: 'determined', gaze: [-0.6, 0]}} ambient={0.95} glow={GLOW} />
          </Cam>
        </Hit>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 20%, rgba(0,0,0,0) 30%)'}} />
      <HookTitle words={['HANDBALL.']} f={f} at={0} y={180} size={170} accentWords={[0]} accent={C.red} font="Bebas" />
      {refShot && <Stamp text="GOAL GIVEN" x={240} y={430} inF={co - 6} f={f} color={C.gold} size={140} rot={-3} box />}
      <Vignette strength={0.36} />
    </AbsoluteFill>
  );
};

/** The cost, split screen: top, France celebrate (FRANCE → WORLD CUP); bottom, an Irish player's face falls. Board FRA 1–1 IRL · 2–1 AGG. "Not Ireland": IRELAND OUT. */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('cost', 'france'), no = wf('cost', 'not');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 960, overflow: 'hidden'}}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 70%">
          <Stadium f={f + 40} warm={1.3} flash />
          {[300, 560, 800].map((x, k) => <Figure key={k} x={x + Math.sin(f / 6 + k) * 10} y={980} s={1.25} dir={k % 2 ? -1 : 1} pose={poses.celebrate(f + k * 7)} outfit={FRA} look={k === 1 ? HEN : {...GAL, hair: k ? 'short' as const : 'buzz' as const}} face={{expression: 'joy'}} ambient={0.95} glow={GLOW} />)}
        </Cam>
      </div>
      <div style={{position: 'absolute', left: 0, top: 960, width: W, height: 960, overflow: 'hidden'}}>
        <Hit f={f} at={no} amp={12} zoom={0.04}>
          <Cam d={d} from={1.06} to={1.0} origin="50% 30%">
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #0f3a2a 0%, #03100f 75%)'}} />
            <KeyLight cx={540} cy={320} r={520} color="200,240,220" strength={0.4} />
            <Face x={540} y={330} size={500} expression="shock" to="sad" t={lerp(f, [no - 4, no + 10], [0, 1])} gaze={[0, 0.3]} hair="short" skin={IRP.skin} hairColor={IRP.hairColor} rim="#bfe9ff" shirt={IRL.top} />
          </Cam>
        </Hit>
      </div>
      <div style={{position: 'absolute', left: 0, top: 955, width: W, height: 10, background: C.gold, boxShadow: `0 0 30px ${C.gold}`}} />
      <Board h="FRA" aw="IRL" a="1" b="1" sub="FRANCE THROUGH · 2–1 ON AGG." f={f} y={170} fs={110} />
      <Label text="FRANCE → WORLD CUP" x={70} y={430} color={C.gold} inF={fr - 3} f={f} size={60} />
      <Stamp text="IRELAND OUT" x={300} y={1420} inF={no - 1} f={f} color={C.red} size={120} rot={-3} box />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/** Rewind to the tactical board: Ireland's box on the right, the free kick from deep loops in and drops to Henry (navy) by the byline, left of the goal. */
const Rewind2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ex = wf('rewind', 'extra'), dr = wf('rewind', 'drops'), he = wf('rewind', 'henry');
  const bt = lerp(f, [dr - 14, he + 2], [0, 1], inOut);
  const s0 = {x: 140, y: 1380}, s1 = {x: 935, y: 1215};
  const bx = s0.x + (s1.x - s0.x) * bt, by = s0.y + (s1.y - s0.y) * bt - Math.sin(bt * Math.PI) * 260;
  const fra = [[935, 1225], [820, 900], [700, 1060], [640, 760]], irl = [[1000, 960], [880, 1000], [900, 1140], [760, 1180], [820, 760]];
  return (
    <AbsoluteFill style={{background: '#0a2a1a'}}>
      <Rewind f={f} until={16} />
      <Cam d={d} from={1.12} to={1.0} x={[40, -30]} origin="75% 55%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[...Array(9)].map((_, i) => <rect key={i} x={0} y={i * 220} width={W} height={110} fill="#0f3a24" opacity={0.6} />)}
          <rect x={720} y={520} width={420} height={880} fill="none" stroke="#e9f7ef" strokeWidth={6} opacity={0.85} />
          <rect x={930} y={790} width={210} height={340} fill="none" stroke="#e9f7ef" strokeWidth={6} opacity={0.85} />
          <path d="M720 760 A 180 180 0 0 0 720 1160" fill="none" stroke="#e9f7ef" strokeWidth={6} opacity={0.6} />
          <line x1={1062} y1={300} x2={1062} y2={1620} stroke="#ffffff" strokeWidth={10} style={{filter: `drop-shadow(0 0 16px ${C.gold})`}} />
          <rect x={1062} y={880} width={18} height={160} fill={C.gold} />
          {irl.map(([x, y], k) => <circle key={'i' + k} cx={x} cy={y} r={30} fill={IRL.top} stroke="#fff" strokeWidth={5} />)}
          {fra.map(([x, y], k) => <circle key={'f' + k} cx={x} cy={y} r={30} fill={FRA.top} stroke={k ? '#fff' : C.gold} strokeWidth={k ? 5 : 9} />)}
          {f >= dr - 14 && <path d={[...Array(21)].map((_, i) => { const q = (i / 20) * bt; return `${i ? 'L' : 'M'}${s0.x + (s1.x - s0.x) * q} ${s0.y + (s1.y - s0.y) * q - Math.sin(q * Math.PI) * 260}`; }).join(' ')} stroke={C.gold} strokeWidth={7} strokeDasharray="18 14" fill="none" />}
          <circle cx={bx} cy={by} r={22} fill="#fff" style={{filter: `drop-shadow(0 0 14px ${C.gold})`}} />
          <circle cx={bx} cy={by} r={38} fill="none" stroke={C.gold} strokeWidth={5} />
        </svg>
        <div style={{position: 'absolute', left: 860, top: 1290, fontFamily: 'Oswald', fontWeight: 600, fontSize: 46, color: C.gold, letterSpacing: 3, opacity: lerp(f, [he - 4, he + 2], [0, 1]), textShadow: '0 3px 12px #000'}}>HENRY</div>
      </Cam>
      <Stamp text="REWIND" x={70} y={190} inF={-4} f={f} color="#fff" size={110} rot={-2} />
      <Label text="EXTRA TIME · 103'" x={70} y={330} color={C.gold} inF={ex - 4} f={f} size={64} />
      <Label text="STADE DE FRANCE · 18.11.2009" x={70} y={420} color="#cfe9df" inF={ex + 4} f={f} size={42} />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** Signature: slow-motion at the byline. The ball runs toward the glowing line ("going out"); the hand stops it (TOUCH 1, freeze); the hand brings it down (TOUCH 2). */
const Touch: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const go = wf('touch', 'going'), st = wf('touch', 'stops'), co = wf('touch', 'controls');
  const sx = 170, sy = 1230, L = 400, w = 170, r = 105;
  const a = lerp(f, [st - 14, st, co, co + 14], [40, -12, -2, 30]);
  const p = palm(sx, sy, a, L, w, r);
  let bx: number, by: number;
  if (f < st) { const u = lerp(f, [0, st], [0, 1], (q) => q); bx = 260 + (p.x - 260) * u; by = 1430 + (p.y - 1430) * u - Math.abs(Math.sin(u * Math.PI * 2)) * 120; }
  else if (f < co) { const u = lerp(f, [st, co], [0, 1], inOut); bx = p.x + Math.sin(u * Math.PI) * 50; by = p.y - Math.sin(u * Math.PI) * 140; }
  else { const u = lerp(f, [co, co + 26], [0, 1], (q) => q * q); bx = p.x - u * 80; by = p.y + u * 380; }
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={freeze(f, st + 1, 14)}>
        <Hit f={f} at={st} amp={12} zoom={0.06}>
          <Hit f={f} at={co} amp={10} zoom={0.05}>
            <Cam d={d} from={1.0} to={1.08} origin="60% 55%">
              <Stadium f={f + 90} warm={1.25} />
              <KeyLight cx={640} cy={1000} r={760} color="220,245,255" strength={0.5} />
              {/* the byline: a glowing white stripe on the right, the ball heading for it */}
              <svg width={W} height={H} style={{position: 'absolute'}}>
                <path d="M930 820 L1010 820 L1080 1920 L960 1920 Z" fill="#f6f6f6" opacity={0.92} style={{filter: `drop-shadow(0 0 ${lerp(f, [go - 4, go + 6], [0, 30])}px ${C.gold})`}} />
              </svg>
              <Face x={250} y={700} size={440} expression="determined" gaze={[0.9, 0.8]} hair="bald" skin={HEN.skin} hairColor={HEN.hairColor} rim="#bfe9ff" shirt={FRA.top} />
              <Ball x={bx} y={by} r={r} ring={0.95} spin={f * 7} />
              <ArmHand sx={sx} sy={sy} a={a} L={L} w={w} />
              <Pulse x={p.x - r * 0.6} y={p.y} f={f} at={st} r={110} />
              <Pulse x={p.x - r * 0.6} y={p.y} f={f} at={co} r={110} />
            </Cam>
          </Hit>
        </Hit>
      </AbsoluteFill>
      <Flash f={f} at={st} color="#ffd6d0" peak={0.3} />
      {f < st - 2 && <Stamp text="GOING OUT" x={70} y={200} inF={go - 3} f={f} color="#fff" size={110} rot={-2} />}
      <Stamp text="HAND ×1" x={70} y={200} inF={st - 2} f={f} color={C.red} size={120} rot={-2} box />
      <Stamp text="HAND ×2" x={520} y={200} inF={co - 2} f={f} color={C.red} size={120} rot={2} box />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** Wide, side-on: Henry crosses from the left; Gallas bundles it in at the post on the right. "referee": cut to the referee's face looking the other way; inset of the hand behind him. */
const Cross: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('cross', 'crosses'), ga = wf('cross', 'gallas'), sc = wf('cross', 'scores'), re = Math.round(wf('cross', 'referee')) - 3, ne = wf('cross', 'never');
  const v = {s: 1.55, ox: 900, oy: 1560};
  const bt = lerp(f, [cr, sc], [0, 1], (q) => q);
  const s0 = {x: 230, y: 1500}, s1 = {x: 860, y: 1440}, gl = {x: 1000, y: 1420};
  const inNet = f > sc;
  const bx = inNet ? lerp(f, [sc, sc + 8], [s1.x, gl.x]) : s0.x + (s1.x - s0.x) * bt;
  const by = inNet ? lerp(f, [sc, sc + 8], [s1.y, gl.y]) : s0.y + (s1.y - s0.y) * bt - Math.sin(bt * Math.PI) * 360;
  const refShot = f >= re;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!refShot && (
        <Hit f={f} at={sc} amp={14} zoom={0.05}>
          <Cam d={d} from={1.05} to={1.0} x={[-20, 30]} origin="60% 70%">
            <Stadium f={f + 120} warm={1.2} flash={inNet} />
            <KeyLight cx={600} cy={1200} r={800} color="220,245,255" strength={0.45} />
            <SideGoal v={v} f={f} ripple={inNet ? lerp(f, [sc, sc + 24], [1, 0]) : 0} />
            <Figure x={lerp(f, [0, cr], [120, 170])} y={1600} s={1.4} dir={1} pose={f < cr - 4 ? poses.run(f / 2.4, 0.7) : poses.kick(lerp(f, [cr - 4, cr + 6], [0, 1]))} outfit={FRA} look={HEN} face={{expression: 'determined', gaze: [1, -0.3]}} ambient={0.95} glow={GLOW}  />
            <Figure x={lerp(f, [cr, sc], [690, 790])} y={1600} s={1.45} dir={1} pose={f < sc - 5 ? poses.run(f / 2.2, 0.9) : poses.kick(lerp(f, [sc - 5, sc + 4], [0.2, 1]))} outfit={FRA} look={GAL} face={{expression: f > sc ? 'joy' : 'determined', gaze: [0.5, -0.6]}} ambient={0.95} glow={GLOW}  />
            <Figure x={lerp(f, [sc - 6, sc + 6], [930, 880])} y={1590} s={1.35} dir={-1} pose={f < sc - 6 ? poses.stand(f) : mixPose(poses.stand(f), {lean: -30, hips: [40, -10], knees: [30, 10], sh: [150, 120], el: [10, 10], head: -10}, lerp(f, [sc - 6, sc + 4], [0, 1]))} outfit={GK} look={IRP} face={{expression: f > sc ? 'shock' : 'determined', gaze: [-0.8, -0.4]}} ambient={0.95} glow={GLOW} />
            <Ball x={bx} y={by} r={28} ring={0.9} spin={f * 12} />
          </Cam>
        </Hit>
      )}
      {refShot && (
        <Hit f={f} at={re} amp={8} zoom={0.04}>
          <Cam d={d} from={1.0} to={1.07} origin="50% 50%">
            <Stadium f={f + 160} warm={1.0} />
            <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
            <KeyLight cx={540} cy={1000} r={620} color="220,245,255" strength={0.45} />
            <Face x={460} y={1040} size={640} expression="determined" gaze={[-1, -0.2]} yaw={-0.35} hair="short" skin={RFH.skin} hairColor={RFH.hairColor} rim="#bfe9ff" shirt={REF.top} />
          </Cam>
          {/* inset behind him: what he missed */}
          <div style={{position: 'absolute', left: 690, top: 560, width: 330, height: 330, borderRadius: '50%', overflow: 'hidden', border: `8px solid ${C.red}`, boxShadow: '0 20px 50px rgba(0,0,0,0.7)', opacity: lerp(f, [ne - 6, ne], [0, 1]), scale: String(lerp(f, [ne - 6, ne + 2], [0.6, 1]))}}>
            <div style={{position: 'absolute', left: -380, top: -820, width: W, height: H, scale: '0.62', transformOrigin: '50% 50%'}}><HandShot f={0} d={d} live={false} /></div>
          </div>
        </Hit>
      )}
      {!refShot && <Label text="HENRY" x={90} y={800} color={C.gold} inF={0} f={f} size={60} />}
      {!refShot && f > ga - 4 && <Label text="GALLAS" x={600} y={800} color="#fff" inF={ga - 3} f={f} size={60} />}
      {!refShot && <Stamp text="GOAL" x={620} y={420} inF={sc} f={f} color={C.gold} size={150} rot={3} box />}
      {refShot && <Stamp text="NEVER SAW IT" x={70} y={360} inF={ne - 2} f={f} color={C.red} size={120} rot={-2} box />}
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** After the match: tunnel, microphone, Henry's face (talking, uneasy); next morning's paper: HENRY ADMITS HANDBALL. */
const Admit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ad = wf('admit', 'admitted'), hb = wf('admit', 'handball');
  return (
    <AbsoluteFill style={{background: '#040b0b'}}>
      <Cam d={d} from={1.0} to={1.07} origin="50% 40%">
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #123a36 0%, #040b0b 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>{[...Array(7)].map((_, i) => <rect key={i} x={i * 160 - 20} y={0} width={110} height={900} fill="#0b1f1d" opacity={0.6} />)}</svg>
        <KeyLight cx={540} cy={620} r={520} color="220,245,255" strength={0.45} />
        <Face x={540} y={620} size={560} expression="calm" to="worry" t={lerp(f, [ad, hb + 10], [0, 0.5])} talk={f > ad - 6 ? 0.6 : 0} gaze={[0.2, 0.1]} hair="bald" skin={HEN.skin} hairColor={HEN.hairColor} rim="#bfe9ff" shirt={FRA.top} />
        <svg width={W} height={H} style={{position: 'absolute'}}><rect x={700} y={860} width={34} height={140} rx={14} fill="#333" transform="rotate(-24 717 930)" /><circle cx={680} cy={860} r={34} fill="#555" /></svg>
      </Cam>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1010, background: C.paper, padding: '24px 40px 26px', boxShadow: '0 30px 80px rgba(0,0,0,0.7)', rotate: '-2deg', opacity: lerp(f, [ad - 6, ad], [0, 1]), translate: `0px ${lerp(f, [ad - 6, ad + 4], [90, 0])}px`}}>
        <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, color: '#555', borderBottom: '4px solid #222', paddingBottom: 6}}>MATCH REPORT · 19 NOV 2009</div>
        <div style={{fontFamily: 'Bebas', fontSize: 130, color: C.ink, lineHeight: 0.95, marginTop: 10}}>HENRY ADMITS <span style={{color: C.red}}>HANDBALL</span></div>
      </div>
      <Label text="AFTER THE MATCH" x={70} y={170} color={C.gold} inF={-4} f={f} size={58} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Ireland's request slides onto FIFA's desk: REPLAY THE MATCH. "No": a red stamp slams down. */
const Replay: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('replay', 'begged'), no = wf('replay', 'no');
  return (
    <AbsoluteFill style={{background: '#08100e'}}>
      <Hit f={f} at={no} amp={16} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 55%">
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #3a3020 0%, #08100e 75%)'}} />
          <KeyLight cx={540} cy={960} r={700} color="255,236,200" strength={0.4} />
          <div style={{position: 'absolute', left: 130, top: lerp(f, [be - 10, be + 6], [1900, 640], inOut), width: 820, height: 860, background: C.paper, rotate: '2deg', boxShadow: '0 40px 90px rgba(0,0,0,0.7)', padding: '50px 56px'}}>
            <div style={{fontFamily: 'Oswald', fontSize: 40, letterSpacing: 5, color: '#1f8a4c', fontWeight: 600}}>FROM: IRELAND'S FA</div>
            <div style={{fontFamily: 'Oswald', fontSize: 40, letterSpacing: 5, color: '#555'}}>TO: FIFA</div>
            <div style={{height: 4, background: '#222', margin: '20px 0 30px'}} />
            <div style={{fontFamily: 'Bebas', fontSize: 120, color: C.ink, lineHeight: 0.95}}>REQUEST:<br />REPLAY THE<br />MATCH</div>
            {[0, 1, 2].map((k) => <div key={k} style={{height: 14, width: `${88 - k * 18}%`, background: '#cfc6b0', marginTop: 26}} />)}
          </div>
        </Cam>
      </Hit>
      <Label text="NOVEMBER 2009" x={70} y={170} color={C.gold} inF={-4} f={f} size={58} />
      <Stamp text="NO." x={520} y={1260} inF={no - 1} f={f} color={C.red} size={260} rot={-12} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** 2015, a radio studio: ON AIR lights; Ireland's FA boss (generic face) talks; a sealed CONFIDENTIAL envelope sits on the desk. */
const Secret: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('secret', 'twentyfifteen'), bo = wf('secret', 'boss'), rv = wf('secret', 'revealed');
  const on = f > rv - 2;
  return (
    <AbsoluteFill style={{background: '#070606'}}>
      <Cam d={d} from={1.0} to={1.08} origin="50% 45%">
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #2c2418 0%, #070606 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>{[...Array(10)].map((_, i) => <rect key={i} x={i * 120} y={0} width={60} height={1300} fill="#15110c" opacity={0.7} />)}</svg>
        <div style={{position: 'absolute', left: 640, top: 380, padding: '8px 26px 2px', border: `5px solid ${on ? '#ff3b30' : '#552222'}`, fontFamily: 'Bebas', fontSize: 80, color: on ? '#ff3b30' : '#552222', letterSpacing: 6, boxShadow: on ? '0 0 50px rgba(255,59,48,0.8)' : 'none', background: 'rgba(0,0,0,0.6)'}}>ON AIR</div>
        <KeyLight cx={420} cy={800} r={560} color="255,226,180" strength={0.45} />
        <Face x={420} y={820} size={560} expression="calm" to="determined" t={lerp(f, [rv - 4, rv + 6], [0, 1])} talk={f > bo ? 0.6 : 0} gaze={[0.5, 0.1]} hair="short" beard="beard" skin={BOS.skin} hairColor={BOS.hairColor} rim="#ffd9a0" shirt="#2a2a2e" />
        <svg width={W} height={H} style={{position: 'absolute'}}><rect x={640} y={900} width={40} height={180} rx={16} fill="#2e2e2e" transform="rotate(-20 660 990)" /><circle cx={630} cy={890} r={44} fill="#444" stroke="#666" strokeWidth={6} /></svg>
        <div style={{position: 'absolute', left: 260, top: 1180, width: 560, height: 340, background: '#c8a86a', rotate: '-4deg', boxShadow: '0 30px 70px rgba(0,0,0,0.7)'}}>
          <svg width={560} height={340} style={{position: 'absolute'}}><path d="M0 0 L280 190 L560 0" fill="none" stroke="#8a6a32" strokeWidth={6} /></svg>
          <div style={{position: 'absolute', left: 250, top: 160, width: 70, height: 70, borderRadius: '50%', background: C.red, boxShadow: '0 0 20px rgba(0,0,0,0.5)'}} />
          <div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: 'Bebas', fontSize: 74, color: '#3a2a10', letterSpacing: 4}}>CONFIDENTIAL</div>
        </div>
      </Cam>
      <Label text="JUNE 2015" x={70} y={170} color={C.gold} inF={tw - 4} f={f} size={64} />
      <Label text="IRELAND'S FA BOSS · RADIO" x={70} y={260} color="#e8dcc8" inF={bo - 4} f={f} size={44} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Payoff: the envelope opens; €5,000,000 counts up in gold; then the verified quote is typed with attribution. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pa = wf('payoff', 'paid'), fi = wf('payoff', 'five'), eu = wf('payoff', 'euros'), sa = wf('payoff', 'said'), ca = wf('payoff', 'case');
  const n = Math.round(lerp(f, [fi - 4, eu + 2], [0, 5000000], (q) => q));
  const quoteOn = f > sa - 8;
  const quote = 'IT WAS A PAYMENT TO THE ASSOCIATION TO NOT PROCEED WITH A LEGAL CASE.';
  const shown = Math.round(lerp(f, [sa - 4, ca + 2], [0, quote.length], (q) => q));
  return (
    <AbsoluteFill style={{background: '#070606'}}>
      <Hit f={f} at={fi} amp={14} zoom={0.06}>
        <Cam d={d} from={1.0} to={1.06} origin="50% 40%">
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, #3a2c12 0%, #070606 72%)'}} />
          <KeyLight cx={540} cy={640} r={640} color="255,226,160" strength={0.55} />
          {[...Array(14)].map((_, k) => {
            const at = 6 + k * 3;
            return <div key={k} style={{position: 'absolute', left: 250 + (k % 2) * 300 + random('bx' + k) * 30, top: lerp(f, [at, at + 10], [1500, 880 - Math.floor(k / 2) * 44], inOut), width: 280, height: 110, background: '#2f5a34', border: `4px solid ${C.gold}`, borderRadius: 8, opacity: lerp(f, [at, at + 4], [0, 1]), boxShadow: '0 10px 30px rgba(0,0,0,0.6)', rotate: `${(random('br' + k) - 0.5) * 8}deg`}} />;
          })}
          <div style={{position: 'absolute', left: 260, top: lerp(f, [0, 30], [1180, 1240], inOut), width: 560, height: 340, background: '#c8a86a', rotate: '-4deg', boxShadow: '0 30px 70px rgba(0,0,0,0.7)', opacity: lerp(f, [fi, fi + 8], [1, 0])}}>
            <svg width={560} height={340} style={{position: 'absolute', overflow: 'visible'}}><path d={`M0 0 L280 ${lerp(f, [0, 10], [190, -160])} L560 0`} fill="#b89350" stroke="#8a6a32" strokeWidth={6} /></svg>
            <div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: 'Bebas', fontSize: 74, color: '#3a2a10', letterSpacing: 4}}>CONFIDENTIAL</div>
          </div>
          <Particles n={50} color={C.gold} seed="eur" speed={1.6} size={[4, 9]} dir={[0, -1.2]} area={[0, 400, W, 1100]} />
        </Cam>
      </Hit>
      <Flash f={f} at={fi} color="#fff1c0" peak={0.35} />
      <div style={{position: 'absolute', left: 0, right: 0, top: quoteOn ? 170 : 380, textAlign: 'center', fontFamily: 'Bebas', fontSize: quoteOn ? 110 : 170, color: C.gold, letterSpacing: 4, opacity: lerp(f, [fi - 6, fi], [0, 1]), textShadow: '0 6px 30px rgba(0,0,0,0.9), 0 0 40px rgba(212,160,23,0.5)'}}>€{n.toLocaleString('en-GB')}</div>
      {!quoteOn && <Label text="FROM FIFA · TO IRELAND'S FA" x={190} y={250} color="#fff" inF={0} f={f} size={46} />}
      {quoteOn && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 760, background: C.paper, padding: '36px 44px 30px', boxShadow: '0 30px 80px rgba(0,0,0,0.75)', rotate: '-1.5deg', opacity: lerp(f, [sa - 8, sa - 2], [0, 1]), translate: `0px ${lerp(f, [sa - 8, sa], [80, 0])}px`}}>
          <div style={{fontFamily: 'Bebas', fontSize: 92, color: C.ink, lineHeight: 1.0, minHeight: 470}}>“{quote.slice(0, shown)}{shown >= quote.length ? '”' : ''}</div>
          <div style={{fontFamily: 'Oswald', fontSize: 32, color: '#7a5a20', letterSpacing: 3, marginTop: 10}}>JOHN DELANEY · FAI CHIEF EXECUTIVE · IRISH RADIO, 4 JUNE 2015</div>
        </div>
      )}
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** "Loan" → WRITTEN OFF; then the money flies into a generic new stadium bowl under floodlights (DUBLIN). */
const Stadium2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lo = wf('stadium', 'loan'), of = wf('stadium', 'off'), mo = wf('stadium', 'money'), du = wf('stadium', 'dublins');
  const build = f > mo - 6;
  return (
    <AbsoluteFill style={{background: '#06100e'}}>
      {!build && (
        <Hit f={f} at={of} amp={16} zoom={0.06}>
          <Cam d={d} from={1.0} to={1.08} origin="50% 55%">
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #2e3a30 0%, #06100e 75%)'}} />
            <div style={{position: 'absolute', left: 120, top: 560, width: 840, height: 820, background: C.paper, rotate: '-2deg', boxShadow: '0 40px 90px rgba(0,0,0,0.7)', padding: '50px 56px'}}>
              <div style={{fontFamily: 'Oswald', fontSize: 40, letterSpacing: 5, color: '#555'}}>FIFA → IRELAND'S FA</div>
              <div style={{height: 4, background: '#222', margin: '20px 0 30px'}} />
              <div style={{fontFamily: 'Bebas', fontSize: 150, color: C.ink, lineHeight: 0.95}}>LOAN</div>
              <div style={{fontFamily: 'Bebas', fontSize: 120, color: '#7a5a20', lineHeight: 1}}>€5,000,000</div>
              <div style={{fontFamily: 'Oswald', fontSize: 38, color: '#555', letterSpacing: 4, marginTop: 20}}>PAID JANUARY 2010</div>
              <div style={{position: 'absolute', left: 40, right: 40, top: 300, height: 12, background: C.red, transformOrigin: '0 50%', scale: `${lerp(f, [of - 2, of + 6], [0, 1])} 1`, rotate: '-6deg'}} />
            </div>
          </Cam>
        </Hit>
      )}
      {build && (
        <Cam d={d} from={1.08} to={1.0} origin="50% 60%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06141c" /><stop offset="100%" stopColor="#1c4a5a" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#dsky)" />
            <ellipse cx={540} cy={1240} rx={500} ry={230} fill="#2a3a40" />
            <path d="M40 1240 Q540 760 1040 1240 L1040 1300 Q540 900 40 1300 Z" fill="#c9d4d8" opacity={0.9} />
            <ellipse cx={540} cy={1260} rx={380} ry={140} fill="#2f7a3a" />
            {[150, 930].map((x, i) => <g key={i}><line x1={x} y1={1180} x2={x} y2={760} stroke="#8aa0a8" strokeWidth={10} /><rect x={x - 50} y={730} width={100} height={40} fill="#f2fbff" /><circle cx={x} cy={750} r={160} fill="#bfe9ff" opacity={0.18} /></g>)}
            {[...Array(11)].map((_, i) => <line key={i} x1={80 + i * 92} y1={1240 - Math.sin((i / 10) * Math.PI) * 260} x2={80 + i * 92} y2={1300 - Math.sin((i / 10) * Math.PI) * 220} stroke="#8aa0a8" strokeWidth={4} />)}
            <line x1={880} y1={1100} x2={880} y2={520} stroke={C.gold} strokeWidth={14} />
            <line x1={600} y1={560} x2={1000} y2={560} stroke={C.gold} strokeWidth={12} />
            <line x1={880} y1={520} x2={640} y2={560} stroke={C.gold} strokeWidth={5} />
            <line x1={680} y1={560} x2={680} y2={lerp(f, [mo, mo + 30], [640, 820])} stroke="#ddd" strokeWidth={3} />
          </svg>
          {[...Array(10)].map((_, k) => {
            const at = mo - 4 + k * 3;
            const u = lerp(f, [at, at + 16], [0, 1], inOut);
            return <div key={k} style={{position: 'absolute', left: 540 + (k - 5) * 60 + (1 - u) * (k % 2 ? 300 : -300), top: 300 + u * 900, width: 110, height: 110, borderRadius: '50%', background: C.gold, border: '6px solid #fff1b0', opacity: u > 0.02 && u < 0.98 ? 1 : 0, fontFamily: 'Bebas', fontSize: 80, color: '#5a4008', textAlign: 'center', lineHeight: '112px', boxShadow: '0 0 30px rgba(212,160,23,0.7)'}}>€</div>;
          })}
        </Cam>
      )}
      {!build && <Stamp text="WRITTEN OFF" x={180} y={1100} inF={of - 1} f={f} color={C.red} size={150} rot={-8} box />}
      {!build && <Label text="LOAN?" x={70} y={170} color={C.gold} inF={lo - 4} f={f} size={70} />}
      {build && <Label text="DUBLIN · NEW STADIUM" x={70} y={170} color={C.gold} inF={du - 4} f={f} size={64} />}
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** Loop: "One hand" (the hand again), "cost Ireland a World Cup" (green shirt, hands on head), "cost FIFA five million" (€5M), then a hard cut to the frame-0 shot. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const co = wf('loop', 'cost'), an = wf('loop', 'and'), mi = wf('loop', 'million');
  const back = f > mi + 4;
  const stage = back ? 3 : f > an - 4 ? 2 : f > co - 2 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {stage === 0 && <HandShot f={0} d={d} live={false} />}
      {stage === 1 && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 50%">
          <Stadium f={f + 400} warm={0.9} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
          <KeyLight cx={540} cy={1000} r={640} color="200,240,220" strength={0.5} />
          <Figure x={540} y={1900} s={2.9} dir={1} pose={poses.holdHead(lerp(f, [co - 2, co + 14], [0.2, 1]))} outfit={IRL} look={IRP} face={{expression: 'sad', gaze: [0, -0.3]}} ambient={0.95} glow={GLOW} />
        </Cam>
      )}
      {stage === 2 && (
        <Hit f={f} at={an} amp={12} zoom={0.05}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2c12 0%, #070606 72%)'}} />
          <Particles n={60} color={C.gold} seed="eur2" speed={1.8} size={[4, 9]} dir={[0, -1.2]} area={[0, 300, W, 1300]} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: 'Bebas', fontSize: 210, color: C.gold, textShadow: '0 0 50px rgba(212,160,23,0.6)'}}>€5,000,000</div>
        </Hit>
      )}
      {stage === 3 && <HandShot f={0} d={d} live={false} />}
      {stage === 1 && <Stamp text="NO WORLD CUP" x={70} y={190} inF={co + 4} f={f} color={C.red} size={120} rot={-2} box />}
      {stage === 2 && <Label text="PAID BY FIFA" x={70} y={190} color="#fff" inF={an} f={f} size={70} />}
      {stage === 3 && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 20%, rgba(0,0,0,0) 30%)'}} />}
      {stage === 3 && <HookTitle words={['HANDBALL.']} f={99} at={0} y={180} size={170} accentWords={[0]} accent={C.red} font="Bebas" />}
      <Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'twenty-fifteen,': '2015,'};
export const HenrVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, cost: Cost, rewind: Rewind2, touch: Touch, cross: Cross, admit: Admit, replay: Replay, secret: Secret, payoff: Payoff, stadium: Stadium2, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1630} active="#ffffff" inactive="#8a8a8a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['henry', 'handled', 'counted', 'not', 'hand', 'out', 'never', 'admitted', 'no', 'secret', 'paid', 'euros', 'legal', 'off', 'stadium', 'million']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
export const henrFrames = Math.ceil((timing.duration + 0.5) * FPS);
