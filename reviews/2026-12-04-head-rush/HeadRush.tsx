import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/wonderheadrush_scenes.json';

/* WonderSynapse 4 Dec 2026 — "Why you get a head rush when you stand up".
   One mechanism: standing → blood pools low → pressure dips → baroreflex (neck + aortic arch sensors → brain →
   heart rate up, vessels squeeze) needs a few seconds → the gap = head rush.
   Helpers reused from the kit pattern (Bg / Focus camera / Tag / Callout / Stamp); the body, vessels and scenes are new. */

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', blood: '#ff4d5e', vein: '#7f8cff'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
type P = [number, number];

/* ---------- shared HUD pieces ---------- */
const Bg: React.FC<{tint?: string; f: number; floor?: boolean}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #17577a 0%, ${C.ink} 45%, ${C.bg} 85%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode; shake?: number; f?: number; rot?: number}> = ({fx, fy, s, cx = 540, cy = 760, children, shake = 0, f = 0, rot = 0}) => {
  const sx = shake * (random(`sx${f}`) - 0.5) * 30, sy = shake * (random(`sy${f}`) - 0.5) * 30;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1400, transformOrigin: '0 0', transform: `translate(${cx + sx}px, ${cy + sy}px) rotate(${rot}deg) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>;
};
const toS = (c: Cam, p: P): P => [(c.cx ?? 540) + c.s * (p[0] - c.fx), (c.cy ?? 760) + c.s * (p[1] - c.fy)];
const Tag: React.FC<{x: number; y: number; color: string; text: string; o: number; size?: number; center?: boolean}> = ({x, y, color, text, o, size = 46, center = false}) => (
  <div style={{position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y - 34, display: 'flex', justifyContent: center ? 'center' : 'flex-start', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '6px 18px', border: `4px solid ${color}`, borderRadius: 14, background: 'rgba(6,18,31,0.85)', boxShadow: `0 0 22px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);
const Callout: React.FC<{p: P; lx: number; ly: number; text: string; color: string; o: number; size?: number; right?: boolean}> = ({p, lx, ly, text, color, o, size = 40, right = false}) => (
  <>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
      <circle cx={p[0]} cy={p[1]} r={9} fill={color} />
      <circle cx={p[0]} cy={p[1]} r={19} fill="none" stroke={color} strokeWidth={3} />
      <polyline points={`${p[0]},${p[1]} ${lx},${ly} ${lx + (right ? -60 : 60)},${ly}`} fill="none" stroke={color} strokeWidth={3} />
    </svg>
    <div style={{position: 'absolute', [right ? 'right' : 'left']: right ? W - lx + 70 : lx + 70, top: ly - size * 0.75, opacity: o, fontFamily: sora, fontWeight: 800, fontSize: size, letterSpacing: 2, color, textShadow: `0 0 18px ${color}, 0 2px 0 #000`, whiteSpace: 'nowrap'}}>{text}</div>
  </>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 120, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 6], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 6, color, scale: String(1.5 - 0.5 * Math.min(1, interpolate(f, [at, at + 6], [0, 1], clamp))), opacity: at <= 0 ? interpolate(f, [until - 6, until], [1, 0], clamp) : q, rotate: '-4deg', textShadow: `0 0 34px ${color}, 0 8px 0 #000`}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 120, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 38, color: '#e8fbff', padding: '14px 10px', borderRadius: 18, background: 'rgba(6,18,31,0.88)', border: `2px solid ${C.cyan}`, opacity: o}}>
    Often dizzy or faint when you stand? Talk to a doctor.
  </div>
);
const pulse = (f: number, at: number, up = 6, down = 10) => interpolate(f, [at - up, at, at + down], [0, 1, 0], clamp);

/* ---------- the body: transparent side-view figure facing right (world 1000x1400) ----------
   rise 0 = seated on a stool, 1 = standing. Ankle fixed; knee, hip, torso, head articulate. */
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const dirOf = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const perp = (d: P): P => [-d[1], d[0]]; // rotate +90 (screen): for "up" this points forward (right)
const pose = (rise: number) => {
  const A: P = [520, 1330];
  const K = add(A, dirOf(lerp(rise, [0, 1], [-82, -90], inOut)), 300);
  const thA = lerp(rise, [0, 1], [180, 270], inOut);
  const Hp = add(K, dirOf(thA), 320);
  const tA = -90 + 28 * Math.sin(Math.PI * Math.min(1, Math.max(0, rise)));
  const td = dirOf(tA), tp = perp(td);
  const S = add(Hp, td, 380);
  const N = add(S, td, 88);
  const Hd = add(S, td, 172);
  const heart = add(add(Hp, td, 232), tp, 22);
  const archTop = add(add(heart, td, 78), tp, -6); // aortic arch, upper chest just above the heart
  const sinus = add(add(S, td, 52), tp, 16); // carotid sinus, front of the neck
  const stem = add(add(Hd, td, -45), tp, -14); // base of the brain
  const belly = add(add(Hp, td, 110), tp, 20);
  const hand = add(add(S, td, -330), tp, 30);
  const elbow = add(add(S, td, -170), tp, 8);
  return {A, K, Hp, S, N, Hd, td, tp, heart, archTop, sinus, stem, belly, hand, elbow};
};
type Pose = ReturnType<typeof pose>;

const pt = (p: P) => `${p[0]},${p[1]}`;
const polyAt = (pts: P[], u: number): P => {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  let d = ((u % 1) + 1) % 1 * tot;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const k = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
    d -= seg[i];
  }
  return pts[pts.length - 1];
};

type BodyP = {f: number; rise: number; pool?: number; brain?: number; hr?: number; squeeze?: number; sensors?: number; signal?: number; signal2?: number; flowUp?: number; ghost?: boolean; stool?: number};
const Body: React.FC<BodyP> = ({f, rise, pool = 0, brain = 1, hr = 70, squeeze = 0, sensors = 0, signal = 0, signal2 = 0, flowUp = 1, ghost = false, stool = 1}) => {
  const p = pose(rise);
  const {A, K, Hp, S, N, Hd, td, tp, heart} = p;
  // vessels (centrelines). Vein: foot → knee → hip → heart (back side). Artery: heart → arch → carotid → brain; descending → legs (front side).
  const off = (q: P, k: number): P => add(q, tp, k);
  const foot: P = [A[0] + 70, A[1] + 5];
  const vein: P[] = [off(foot, -8), off(A, -12), add(K, [-14, 0]), add(Hp, tp, -18), add(add(Hp, td, 150), tp, -14), add(heart, tp, -18)];
  const archBack = add(add(heart, td, 60), tp, -48);
  const artUp: P[] = [heart, add(heart, td, 60), p.archTop, add(p.sinus, td, -20), p.sinus, add(add(Hd, td, -40), tp, 18), add(Hd, td, 10)];
  const artDown: P[] = [p.archTop, archBack, add(add(Hp, td, 120), tp, -36), add(Hp, tp, 6), add(K, [10, 0]), off(A, 12), off(foot, 8)];
  const beat = 0.5 + 0.5 * Math.sin((f / FPS) * (hr / 60) * 2 * Math.PI);
  const hs = 1 + 0.1 * Math.pow(beat, 4);
  const vw = 13 * (1 - 0.38 * squeeze);
  const limbs: [P, P, number][] = [[A, K, 74], [K, Hp, 100], [Hp, S, 168], [S, N, 62], [S, p.elbow, 52], [p.elbow, p.hand, 46], [A, foot, 50]];
  const flow = (pts: P[], n: number, speed: number, seed: string, col: string, dir = 1, dens?: (u: number) => number) =>
    new Array(n).fill(0).map((_, i) => {
      const u0 = random(`${seed}${i}`);
      const u = (u0 + dir * (f / FPS) * speed) % 1;
      const uu = (u + 1) % 1;
      const o = dens ? dens(uu) : 1;
      const q = polyAt(pts, uu);
      return o > 0.05 ? <circle key={seed + i} cx={q[0]} cy={q[1]} r={6.5} fill={col} opacity={o} /> : null;
    });
  const sig = (from: P, to: P, k: number, col: string, key: string) => {
    if (k <= 0) return null;
    const m: P = [(from[0] + to[0]) / 2 - 30, (from[1] + to[1]) / 2];
    const head = polyAt([from, m, to], Math.min(1, k));
    return (
      <g key={key}>
        <polyline points={`${pt(from)} ${pt(m)} ${pt(to)}`} fill="none" stroke={col} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-f * 3} opacity={0.85} pathLength={undefined} />
        <circle cx={head[0]} cy={head[1]} r={16} fill={col} filter="url(#hrg)" />
        <circle cx={head[0]} cy={head[1]} r={8} fill="#fff" />
      </g>
    );
  };
  const poolTop = lerp(pool, [0, 1], [A[1] + 20, Hp[1] - 40]);
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="hrg"><feGaussianBlur stdDeviation="9" /></filter>
        <linearGradient id="poolg" gradientUnits="userSpaceOnUse" x1="0" y1={A[1] + 40} x2="0" y2={poolTop}>
          <stop offset="0" stopColor={C.blood} stopOpacity={0.85} />
          <stop offset="0.75" stopColor={C.blood} stopOpacity={0.5} />
          <stop offset="1" stopColor={C.blood} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* floor + stool (depth) */}
      <line x1={-400} y1={1352} x2={1400} y2={1352} stroke={C.cyan} strokeWidth={3} opacity={0.35} />
      <g opacity={0.55 * stool}>
        <rect x={150} y={1078} width={230} height={22} rx={8} fill="#123a4f" stroke={C.cyan} strokeWidth={3} />
        <line x1={175} y1={1100} x2={160} y2={1350} stroke={C.cyan} strokeWidth={6} />
        <line x1={355} y1={1100} x2={370} y2={1350} stroke={C.cyan} strokeWidth={6} />
      </g>
      {/* silhouette: outline pass, then fill pass → clean union */}
      <g opacity={ghost ? 0.6 : 1}>
        {limbs.map(([a, b, w], i) => <line key={'o' + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={ghost ? C.coral : C.cyan} strokeWidth={w + 8} strokeLinecap="round" opacity={0.9} />)}
        <circle cx={Hd[0]} cy={Hd[1]} r={89} fill={ghost ? C.coral : C.cyan} />
        {limbs.map(([a, b, w], i) => <line key={'i' + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#0d3550" strokeWidth={w} strokeLinecap="round" />)}
        <circle cx={Hd[0]} cy={Hd[1]} r={85} fill="#0d3550" />
        {/* nose / face direction */}
        <path d={`M${pt(add(add(Hd, tp, 84), td, 10))} L${pt(add(add(Hd, tp, 102), td, -12))} L${pt(add(add(Hd, tp, 82), td, -24))}`} fill="#0d3550" stroke={C.cyan} strokeWidth={4} />
        {/* pooled blood in the lower body */}
        {pool > 0.01 && [[A, K, 74], [K, Hp, 100], [A, foot, 50]].map(([a, b, w], i) => <line key={'pl' + i} x1={(a as P)[0]} y1={(a as P)[1]} x2={(b as P)[0]} y2={(b as P)[1]} stroke="url(#poolg)" strokeWidth={(w as number) - 6} strokeLinecap="round" opacity={Math.min(1, pool * 1.4)} />)}
        {pool > 0.01 && <ellipse cx={p.belly[0]} cy={p.belly[1]} rx={58} ry={70} fill={C.blood} opacity={0.4 * pool} filter="url(#hrg)" />}
        {/* brain */}
        <ellipse cx={Hd[0] - 8} cy={Hd[1] - 14} rx={64} ry={50} fill={C.mint} opacity={0.12 + 0.5 * brain} filter="url(#hrg)" />
        <ellipse cx={Hd[0] - 8} cy={Hd[1] - 14} rx={62} ry={48} fill="none" stroke={C.mint} strokeWidth={4} opacity={0.35 + 0.6 * brain} />
        {[0, 1, 2].map((k) => <path key={k} d={`M${Hd[0] - 50 + k * 30} ${Hd[1] - 46} q14 20 0 40 q-12 16 4 28`} fill="none" stroke={C.mint} strokeWidth={3} opacity={0.3 + 0.5 * brain} />)}
        {/* vessels */}
        <polyline points={vein.map(pt).join(' ')} fill="none" stroke={C.vein} strokeWidth={vw} strokeLinejoin="round" strokeLinecap="round" opacity={0.75} />
        <polyline points={artDown.map(pt).join(' ')} fill="none" stroke={C.blood} strokeWidth={vw} strokeLinejoin="round" strokeLinecap="round" opacity={0.8} />
        <polyline points={artUp.map(pt).join(' ')} fill="none" stroke={C.blood} strokeWidth={vw + 2} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />
        {squeeze > 0.02 && <polyline points={artDown.slice(2).map(pt).join(' ')} fill="none" stroke={C.mint} strokeWidth={vw + 14} strokeLinejoin="round" strokeLinecap="round" opacity={0.35 * squeeze} />}
        {flow(vein, 22, 0.32 * flowUp, 'v', '#c9d0ff', 1)}
        {flow(artDown, 22, 0.34, 'd', '#ffd0d5', 1)}
        {flow(artUp, 14, 0.4 * (0.35 + 0.65 * brain), 'u', '#ffe3e6', 1, (u) => (u < 0.25 ? 1 : 0.25 + 0.75 * brain))}
        {/* heart */}
        <g transform={`translate(${heart[0]} ${heart[1]}) scale(${hs})`}>
          <ellipse rx={50} ry={44} fill={C.coral} opacity={0.35} filter="url(#hrg)" />
          <path d="M0 34 C-50 4 -44 -38 -16 -34 C-6 -33 0 -24 0 -18 C0 -24 6 -33 16 -34 C44 -38 50 4 0 34 Z" fill={C.coral} stroke="#ffd6d6" strokeWidth={4} />
        </g>
        {/* baroreceptors */}
        {sensors > 0.01 && [p.sinus, p.archTop].map((q, i) => (
          <g key={'s' + i} opacity={Math.min(1, sensors * (i === 0 ? 1 : 1))}>
            <circle cx={q[0]} cy={q[1]} r={22 + 6 * Math.sin(f / 4 + i)} fill="none" stroke={C.amber} strokeWidth={6} />
            <circle cx={q[0]} cy={q[1]} r={10} fill={C.amber} />
            <circle cx={q[0]} cy={q[1]} r={40} fill={C.amber} opacity={0.25} filter="url(#hrg)" />
          </g>
        ))}
        {sig(p.sinus, p.stem, signal, C.amber, 'sg1')}
        {sig(p.archTop, p.stem, signal, C.amber, 'sg2')}
        {sig(p.stem, heart, signal2, C.mint, 'sg3')}
      </g>
    </svg>
  );
};

/* ---------- 1. HOOK (even date = cutaway-first): frame 0 the transparent body is already rising, blood sliding down ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const drops = wf('hook', 'drops');
  const rise = lerp(f, [0, 34], [0.35, 1], inOut);
  const pool = lerp(f, [0, drops + 8], [0.25, 0.85], inOut);
  const cam: Cam = {fx: lerp(f, [0, d], [360, 390]), fy: lerp(f, [0, d], [770, 790]), s: lerp(f, [0, d], [1.0, 1.04], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Body f={f} rise={rise} pool={pool} brain={lerp(f, [0, drops + 6], [0.8, 0.35])} /></Focus>
      {/* falling-blood arrows beside the legs */}
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        {[0, 1, 2].map((k) => {
          const y = 760 + ((f * 14 + k * 160) % 480);
          return <path key={k} d={`M930 ${y} l0 70 m-26 -26 l26 26 l26 -26`} fill="none" stroke={C.coral} strokeWidth={10} strokeLinecap="round" opacity={0.85 * Math.sin(((y - 760) / 480) * Math.PI)} />;
        })}
      </svg>
      <Tag x={60} y={300} color={C.cyan} text="STANDING UP" o={lerp(f, [0, 2, drops, drops + 6], [1, 1, 1, 0.0])} size={48} />
      {f >= drops - 2 && <div style={{position: 'absolute', left: 40, top: 640, fontFamily: sora, fontWeight: 900, fontSize: 120, lineHeight: 1, color: C.coral, rotate: '-4deg', textShadow: `0 0 34px ${C.coral}, 0 8px 0 #000`, opacity: lerp(f, [drops - 2, drops + 3], [0, 1]), scale: String(lerp(f, [drops - 2, drops + 4], [1.4, 1]))}}>BLOOD<br />DROPS ↓</div>}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 2. POOL: gravity → up to ~1 L slides into legs + belly ---------- */
const Pool: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const grav = wf('pool', 'gravity'), litre = wf('pool', 'litre'), legs = wf('pool', 'legs'), belly = wf('pool', 'belly');
  const pool = lerp(f, [0, grav, legs + 6], [0.85, 0.85, 1], inOut);
  const cam: Cam = {fx: lerp(f, [0, grav, legs, d], [390, 400, 400, 390], inOut), fy: lerp(f, [0, grav, legs, belly + 4, d], [860, 960, 1080, 900, 880], inOut), s: lerp(f, [0, grav, legs, belly + 4, d], [1.08, 1.15, 1.25, 1.2, 1.15], inOut)};
  const p = pose(1);
  const gy = (f * 9) % 200;
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Body f={f} rise={1} pool={pool} brain={0.4} /></Focus>
      {/* gravity field lines */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [grav - 4, grav + 6], [0, 0.9])}}>
        {[90, 190, 940].map((x, i) => (
          <g key={i}>
            <line x1={x} y1={560 + gy} x2={x} y2={700 + gy} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
            <polyline points={`${x - 22},${678 + gy} ${x},${704 + gy} ${x + 22},${678 + gy}`} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
      </svg>
      <Tag x={60} y={300} color={C.amber} text="GRAVITY" o={lerp(f, [grav - 2, grav + 5], [0, 1])} size={52} />
      <Tag x={40} y={430} color={C.coral} text="UP TO ~1 LITRE" o={lerp(f, [litre - 4, litre + 4], [0, 1])} size={58} />
      <Callout p={toS(cam, add(p.K, [0, 120]))} lx={1040} ly={1250} right text="LEGS" color={C.coral} o={lerp(f, [legs - 3, legs + 5], [0, 1])} size={48} />
      <Callout p={toS(cam, p.belly)} lx={1040} ly={560} right text="BELLY" color={C.coral} o={lerp(f, [belly - 3, belly + 5], [0, 1])} size={48} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 3. HEART: less blood returns → pressure dips ---------- */
const Heart: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const less = wf('heart', 'less'), back = wf('heart', 'back'), dips = wf('heart', 'dips');
  const p = pose(1);
  const cam: Cam = {fx: lerp(f, [0, less + 10, d], [500, p.heart[0] - 20, p.heart[0] - 20], inOut), fy: lerp(f, [0, less + 10, d], [880, p.heart[1] + 60, p.heart[1] + 40], inOut), s: lerp(f, [0, less + 10, d], [1.15, 1.9, 2.05], inOut), cx: 640};
  const veinPt = add(add(p.Hp, p.td, 150), p.tp, -14);
  const vp = toS(cam, veinPt);
  const lo = lerp(f, [less - 3, less + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Body f={f} rise={1} pool={1} brain={0.4} flowUp={lerp(f, [less - 4, back + 6], [1, 0.35])} /></Focus>
      {/* returning vein, marked: blood heading back up to the heart thins out */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lo, overflow: 'visible'}}>
        <circle cx={vp[0]} cy={vp[1]} r={30 + 6 * Math.sin(f / 4)} fill="none" stroke={C.vein} strokeWidth={6} />
        <path d={`M${vp[0] - 60} ${vp[1] + 40} l0 -70 m-18 18 l18 -18 l18 18`} fill="none" stroke={C.vein} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Tag x={40} y={300} color={C.vein} text="LESS BLOOD BACK" o={lo} size={44} />
      <Tag x={40} y={410} color={C.amber} text="BLOOD PRESSURE ↓" o={lerp(f, [dips - 4, dips + 4], [0, 1])} size={44} />
      <Callout p={toS(cam, p.heart)} lx={440} ly={800} right text="HEART" color={C.coral} o={lerp(f, [back + 2, back + 10], [0, 1])} size={46} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 4. BRAIN: brain gets less → light-headed → POV: vision blurs and dims ---------- */
const Room: React.FC<{f: number; blur: number; dim: number; tilt: number}> = ({f, blur, dim, tilt}) => (
  <AbsoluteFill style={{filter: `blur(${blur}px) brightness(${1 - 0.55 * dim}) saturate(${1 - 0.6 * dim})`, transform: `rotate(${tilt}deg) scale(1.12)`}}>
    <AbsoluteFill style={{background: 'linear-gradient(#21506a 0%, #1a4158 62%, #0f2b3b 62%, #0a1f2c 100%)'}} />
    {/* window with light */}
    <div style={{position: 'absolute', left: 120, top: 360, width: 380, height: 520, borderRadius: 12, background: 'linear-gradient(160deg,#bff3ff,#5cc7e8)', border: '16px solid #0e2c3c', boxShadow: '0 0 120px rgba(150,230,255,0.6)'}} />
    <div style={{position: 'absolute', left: 302, top: 360, width: 16, height: 520, background: '#0e2c3c'}} />
    <div style={{position: 'absolute', left: 120, top: 612, width: 380, height: 16, background: '#0e2c3c'}} />
    {/* frame + lamp */}
    <div style={{position: 'absolute', left: 640, top: 420, width: 280, height: 200, borderRadius: 8, border: `10px solid ${C.amber}`, background: 'linear-gradient(135deg,#ff8a7a,#5cf2b5)'}} />
    <div style={{position: 'absolute', left: 760, top: 900, width: 40, height: 300, background: '#0b2533'}} />
    <div style={{position: 'absolute', left: 690, top: 800, width: 180, height: 120, borderRadius: '50% 50% 10px 10px', background: C.amber, boxShadow: `0 0 90px ${C.amber}`}} />
    {/* table */}
    <div style={{position: 'absolute', left: 60, top: 1180, width: 600, height: 40, borderRadius: 10, background: '#2a6a85'}} />
    <Vignette strength={0.5 + 0.45 * dim} />
  </AbsoluteFill>
);
const Brain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = wf('brain', 'brain'), light = wf('brain', 'lightheaded'), vis = wf('brain', 'vision'), blur = wf('brain', 'blur');
  const p = pose(1);
  const pov = lerp(f, [vis - 6, vis + 2], [0, 1]);
  const cam: Cam = {fx: lerp(f, [0, br + 8], [p.heart[0], p.Hd[0]], inOut), fy: lerp(f, [0, br + 8], [p.heart[1], p.Hd[1] + 40], inOut), s: lerp(f, [0, br + 8, light], [2.0, 2.3, 2.4], inOut), cy: 800};
  const sway = Math.sin(f / 7) * lerp(f, [light - 4, light + 8], [0, 2.5]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - pov}}>
        <Bg f={f} tint={C.mint} />
        <Focus {...cam} rot={sway}><Body f={f} rise={1} pool={1} brain={lerp(f, [0, br + 8], [0.4, 0.12])} /></Focus>
        <Callout p={toS(cam, add(p.Hd, [-8, -14]))} lx={110} ly={330} text="BRAIN: LESS BLOOD" color={C.mint} o={lerp(f, [br - 2, br + 6], [0, 1])} size={46} />
        <Tag x={0} y={1180} center color={C.bone} text="LIGHT-HEADED" o={lerp(f, [light - 3, light + 5], [0, 1])} size={56} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: pov}}>
        <Room f={f} blur={lerp(f, [vis, blur + 10], [0, 16])} dim={lerp(f, [vis, blur + 14], [0, 0.6])} tilt={lerp(f, [vis - 6, d], [-3, 2])} />
        <Tag x={60} y={300} color={C.cyan} text="YOUR VIEW" o={pov} size={44} />
        <Tag x={0} y={1180} center color={C.bone} text="VISION BLURS" o={lerp(f, [blur - 3, blur + 5], [0, 1])} size={56} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- 5. GAP: why doesn't it knock you down? ghost topples, real body stays up ---------- */
const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const knock = wf('gap', 'knock'), every = wf('gap', 'every');
  const fall = lerp(f, [knock - 4, knock + 14], [0, 1], inOut);
  const cam: Cam = {fx: 520, fy: 800, s: lerp(f, [0, d], [0.92, 0.98], inOut), cy: 760};
  const rise = lerp(f, [0, 22], [0.0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus {...cam}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1400, transformOrigin: '520px 1340px', transform: `rotate(${-fall * 32}deg)`, opacity: lerp(f, [knock - 6, knock], [0, 1]) * lerp(f, [knock + 16, knock + 30], [1, 0.5])}}>
          <Body f={f} rise={1} brain={0.1} ghost stool={0} />
        </div>
        <Body f={f} rise={rise} brain={lerp(f, [0, 22], [0.5, 1])} />
      </Focus>
      <Stamp f={f} at={every - 4} text="WHY NOT?" color={C.amber} y={250} size={120} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 6. SENSORS (signature): pressure sensors light up — neck (carotid) then by the heart (aortic arch) ---------- */
const Sensors: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sens = wf('sensors', 'sensors'), neck = wf('sensors', 'neck'), hrt = wf('sensors', 'heart');
  const p = pose(1);
  const mid: P = [(p.sinus[0] + p.archTop[0]) / 2, (p.sinus[1] + p.archTop[1]) / 2];
  const cam: Cam = {fx: lerp(f, [0, neck, hrt, d], [p.S[0], p.sinus[0], mid[0], mid[0]], inOut), fy: lerp(f, [0, neck, hrt, d], [p.S[1] + 40, p.sinus[1], mid[1], mid[1]], inOut), s: lerp(f, [0, neck, hrt, d], [1.6, 2.3, 2.1, 2.15], inOut), cy: 820, cx: 360};
  const n1 = lerp(f, [neck - 6, neck + 2], [0, 1]), n2 = lerp(f, [hrt - 6, hrt + 2], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus {...cam}><Body f={f} rise={1} pool={0.7} brain={0.3} sensors={Math.max(lerp(f, [sens - 4, sens + 4], [0, 0.5]), Math.max(n1, n2))} /></Focus>
      <Tag x={600} y={300} color={C.amber} text="PRESSURE" o={lerp(f, [sens - 3, sens + 4], [0, 1])} size={46} />
      <Tag x={600} y={380} color={C.amber} text="SENSORS" o={lerp(f, [sens, sens + 6], [0, 1])} size={46} />
      <Callout p={toS(cam, p.sinus)} lx={1040} ly={600} right text="NECK ARTERY" color={C.amber} o={n1} size={46} />
      <Callout p={toS(cam, p.archTop)} lx={1040} ly={1060} right text="AORTIC ARCH" color={C.amber} o={n2} size={46} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 7. REFLEX: signal → brain → heart beats faster, vessels squeeze, blood pushed back up ---------- */
const Reflex: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const alert = wf('reflex', 'alert'), faster = wf('reflex', 'faster'), squeeze = wf('reflex', 'squeeze'), up = wf('reflex', 'up');
  const p = pose(1);
  const sq = lerp(f, [squeeze - 4, squeeze + 8], [0, 1]);
  const cam: Cam = {fx: lerp(f, [0, alert + 6, faster + 4, squeeze + 6, d], [p.heart[0], p.Hd[0] - 10, p.heart[0], 520, 510], inOut), fy: lerp(f, [0, alert + 6, faster + 4, squeeze + 6, d], [p.heart[1] - 60, p.S[1] - 20, p.heart[1], 860, 820], inOut), s: lerp(f, [0, alert + 6, faster + 4, squeeze + 6, d], [1.9, 1.8, 2.0, 1.12, 1.05], inOut)};
  const restore = lerp(f, [squeeze, up + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <Body f={f} rise={1} pool={lerp(restore, [0, 1], [0.7, 0.25])} brain={lerp(restore, [0, 1], [0.3, 0.95])} sensors={lerp(f, [0, alert + 10], [1, 0.4])}
          signal={lerp(f, [0, alert + 2], [0.1, 1], inOut) * lerp(f, [faster + 6, faster + 14], [1, 0])} signal2={lerp(f, [alert + 4, faster], [0, 1], inOut) * lerp(f, [squeeze + 6, squeeze + 14], [1, 0])}
          hr={lerp(f, [faster - 4, faster + 6], [70, 125])} squeeze={sq} flowUp={lerp(restore, [0, 1], [0.35, 1.6])} />
      </Focus>
      <Tag x={60} y={300} color={C.amber} text="ALERT → BRAIN" o={lerp(f, [alert - 6, alert + 2, faster, faster + 6], [0, 1, 1, 0])} size={48} />
      <Tag x={60} y={300} color={C.coral} text="HEART RATE ↑" o={lerp(f, [faster - 3, faster + 4, squeeze, squeeze + 5], [0, 1, 1, 0])} size={52} />
      <Tag x={60} y={300} color={C.mint} text="VESSELS SQUEEZE" o={lerp(f, [squeeze - 3, squeeze + 4], [0, 1])} size={52} />
      <Tag x={0} y={1200} center color={C.mint} text="BLOOD BACK UP ↑" o={lerp(f, [up - 10, up], [0, 1])} size={54} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 8. PAYOFF: the race — the drop arrives instantly, the fix takes a few seconds → the gap = HEAD RUSH ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fix = wf('payoff', 'fix'), stand = wf('payoff', 'stand'), drop = wf('payoff', 'drop'),
    short = wf('payoff', 'short'), gap = wf('payoff', 'gap'), rush = wf('payoff', 'rush');
  const rise = lerp(f, [stand - 4, stand + 18], [0, 1], inOut);
  const cam: Cam = {fx: 400, fy: 760, s: 0.72, cy: 730};
  // timeline (screen space). 0 = the moment you stand; the fix front reaches the end "a few seconds" later (no numbers drawn).
  const x0 = 130, x1 = 950, y = 1318;
  const fixK = lerp(f, [stand, rush + 4], [0, 1], inOut);
  const dropOn = lerp(f, [drop - 3, drop + 3], [0, 1]);
  const gapOn = lerp(f, [gap - 4, gap + 4], [0, 1]);
  const lineOn = lerp(f, [fix - 3, fix + 4], [0, 1]);
  const brain = f < stand ? 0.95 : lerp(f, [drop, short + 4, rush + 10, d], [0.95, 0.12, 0.12, 0.6]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Body f={f} rise={f < stand - 4 ? 0 : rise} pool={f < stand ? 0.2 : lerp(f, [stand, drop + 6], [0.2, 0.9])} brain={brain} squeeze={fixK > 0.95 ? 1 : 0} /></Focus>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lineOn}}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.bone} strokeWidth={6} opacity={0.5} strokeLinecap="round" />
        {/* the fix's arrival point, waiting at the end of the line */}
        <circle cx={x1} cy={y} r={24} fill="none" stroke={C.mint} strokeWidth={5} strokeDasharray="8 7" />
        {/* the gap (the head rush window) */}
        <rect x={x0 + 18} y={y - 34} width={Math.max(0, (x1 - x0 - 18) * fixK)} height={68} rx={10} fill={C.coral} opacity={0.3 * Math.max(dropOn, gapOn)} />
        <g opacity={dropOn}>
          <circle cx={x0} cy={y} r={26 + 14 * pulse(f, drop, 2, 12)} fill={C.coral} />
          <path d={`M${x0} ${y - 12} l0 26 m-12 -12 l12 12 l12 -12`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
        {f >= stand && <g>
          <rect x={x0} y={y - 6} width={(x1 - x0) * fixK} height={12} rx={6} fill={C.mint} />
          <circle cx={x0 + (x1 - x0) * fixK} cy={y} r={20} fill={C.mint} />
        </g>}
      </svg>
      <div style={{position: 'absolute', left: 70, top: y + 34, fontFamily: sora, fontWeight: 800, fontSize: 36, color: C.coral, opacity: dropOn}}>DROP: INSTANT</div>
      <div style={{position: 'absolute', right: 60, top: y + 34, fontFamily: sora, fontWeight: 800, fontSize: 36, color: C.mint, opacity: lineOn}}>FIX: A FEW SECONDS</div>
      {f >= rush - 4 && <div style={{position: 'absolute', left: 40, top: 560, fontFamily: sora, fontWeight: 900, fontSize: 110, lineHeight: 1, color: C.coral, rotate: '-4deg', textShadow: `0 0 34px ${C.coral}, 0 8px 0 #000`, opacity: lerp(f, [rush - 4, rush + 2], [0, 1]), scale: String(lerp(f, [rush - 4, rush + 3], [1.4, 1]))}}>HEAD<br />RUSH</div>}
      <Tag x={40} y={430} color={C.mint} text="BRAIN RUNS SHORT" o={lerp(f, [short - 8, short, d - 4, d], [0, 1, 1, 0])} size={44} />
      <Doctor o={lerp(f, [drop, drop + 10], [0, 1])} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 9. LOOP: back on the stool, the instant you rise → matches frame 0 ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const inst = wf('loop', 'instant');
  const rise = lerp(f, [inst - 6, d], [0, 0.35], inOut);
  const cam: Cam = {fx: lerp(f, [0, d], [440, 470]), fy: lerp(f, [0, d], [820, 800]), s: lerp(f, [0, d], [0.9, 1.0], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Body f={f} rise={rise} pool={lerp(f, [inst, d], [0, 0.25])} brain={0.8} /></Focus>
      <Doctor o={1} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [0, 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const HeadRushVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={6} map={{hook: Hook, pool: Pool, heart: Heart, brain: Brain, gap: Gap, sensors: Sensors, reflex: Reflex, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['blood', 'drops', 'gravity', 'litre', 'legs', 'belly', 'heart', 'pressure', 'brain', 'blur', 'sensors', 'neck', 'faster', 'squeeze', 'seconds', 'first', 'head', 'rush']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const headRushFrames = Math.ceil((timing.duration + TAIL) * FPS);
