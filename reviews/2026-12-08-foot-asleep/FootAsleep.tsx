import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, sceneFrom, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderFootAsleep_scenes.json';

/* WonderSynapse 8 Dec 2026 — "Why your foot falls asleep".
   Side view (person faces viewer's right), seated, RIGHT leg crossed over the left knee.
   Sensory path drawn: toes/top of foot → superficial fibular branch on the front-outer shin → common fibular nerve
   curving round the fibular neck just below the knee (where it lies on the other knee) → back of thigh (sciatic) → spinal cord → brain.
   Focus camera + Tag/Hud/Stamp helpers adapted from BrainFreeze.tsx / Growl.tsx (helpers only). */

const timing = T as unknown as Timing;
const C = {bg: '#040a18', ink: '#0b1730', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', ice: '#bff6ff', limb: '#0d2238', grey: '#5d6f88', bone: '#e9dcc4', blood: '#ff4d5e'};
const wt = (scene: string, word: string, nth = 0) => wordTime(timing, scene, word, nth);
const sc = (id: string) => timing.scenes.find((s) => s.id === id)!;
const sora = 'Sora';
const lf = (id: string, sec: number) => localF(timing, id, sec);
const absT = (id: string, f: number) => sceneFrom(timing, id) + f / FPS;

/* ---------- shared UI ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 55% 45%, #0b2a3a 0%, ${C.ink} 42%, ${C.bg} 82%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.11}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

const Hud: React.FC<{label: string; value: string; x: number; y: number; color?: string; delay?: number; size?: number; align?: 'left' | 'right'; out?: number}> = ({label, value, x, y, color = C.cyan, delay = 0, size = 56, align = 'left', out = 1e9}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [delay, delay + 8], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.88, fontWeight: 600}}>{label}</div>
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`, lineHeight: 1.05}}>{value}</div>
    </div>
  );
};

const Tag: React.FC<{text: string; x: number; y: number; px: number; py: number; color: string; at: number; out?: number; size?: number}> = ({text, x, y, px, py, color, at, out = 1e9, size = 40}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [at, at + 7], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  if (o <= 0) return null;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
        <line x1={x} y1={y + size * 0.6} x2={px} y2={py} stroke={color} strokeWidth={3} />
        <circle cx={px} cy={py} r={9} fill={color} />
      </svg>
      <div style={{position: 'absolute', left: x - 300, width: 600, top: y - size * 0.15, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: size, color, letterSpacing: 2, opacity: o, textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)'}}>
        <span style={{background: 'rgba(4,10,24,0.78)', padding: '4px 14px', borderRadius: 10, border: `2px solid ${color}`}}>{text}</span>
      </div>
    </>
  );
};

const Stamp: React.FC<{text: string; at: number; x: number; y: number; color: string; rot?: number; size?: number; out?: number}> = ({text, at, x, y, color, rot = -6, size = 60, out = 1e9}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [at, at + 4], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '6px 20px', borderRadius: 14, rotate: `${rot}deg`, background: 'rgba(4,10,24,0.82)', boxShadow: `0 0 30px ${color}`, opacity: o, scale: String(lerp(f, [at, at + 7], [1.7, 1])), whiteSpace: 'nowrap'}}>{text}</div>
  );
};

const Doctor: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 96, opacity: lerp(f, [at, at + 8], [0, 1]), fontFamily: sora, background: 'rgba(4,10,24,0.86)', border: `3px solid ${C.coral}`, borderRadius: 18, padding: '12px 22px', textAlign: 'center'}}>
      <div style={{fontSize: 36, fontWeight: 700, color: '#fff', lineHeight: 1.2}}>Numbness that keeps coming back, lasts, or happens without pressure?</div>
      <div style={{fontSize: 40, fontWeight: 800, color: C.coral}}>Talk to a doctor.</div>
    </div>
  );
};

/* ---------- camera ---------- */
type CamT = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<CamT & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 820, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 2000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: CamT, x: number, y: number) => [(c.cx ?? 540) + (x - c.fx) * c.s, (c.cy ?? 820) + (y - c.fy) * c.s];
const mix = (a: CamT, b: CamT, t: number): CamT => ({fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, s: a.s + (b.s - a.s) * t, cx: (a.cx ?? 540) + ((b.cx ?? 540) - (a.cx ?? 540)) * t, cy: (a.cy ?? 820) + ((b.cy ?? 820) - (a.cy ?? 820)) * t});
const WIDE: CamT = {fx: 560, fy: 880, s: 1.0, cy: 800};
const HOOKC: CamT = {fx: 560, fy: 880, s: 1.2, cy: 948};
const HOOK2: CamT = {fx: 620, fy: 940, s: 1.55, cy: 900};
const KNEE: CamT = {fx: 655, fy: 975, s: 2.3, cy: 800};

/* ---------- geometry ---------- */
type P = [number, number];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const len = (a: P) => Math.hypot(a[0], a[1]);
const unit = (a: P): P => {const l = len(a) || 1; return [a[0] / l, a[1] / l];};
const lp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const front = (d: P): P => [d[1], -d[0]]; // for a limb pointing away from the hip, (dy,-dx) is the front (person faces +x)

const crPoint = (p0: P, p1: P, p2: P, p3: P, t: number): P => {
  const t2 = t * t, t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
};
const mkTrack = (pts: P[], per = 12) => {
  const d: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) d.push(crPoint(p0, p1, p2, p3, k / per));
  }
  d.push(pts[pts.length - 1]);
  const cum = [0];
  for (let i = 1; i < d.length; i++) cum.push(cum[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (u: number): P => {
    const s = Math.max(0, Math.min(1, u)) * L;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const t = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return [d[i - 1][0] + (d[i][0] - d[i - 1][0]) * t, d[i - 1][1] + (d[i][1] - d[i - 1][1]) * t];
  };
  const uOf = (p: P) => {
    let best = 0, bd = 1e9;
    d.forEach((q, i) => {const dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bd) {bd = dd; best = i;}});
    return cum[best] / L;
  };
  const sub_ = (u0: number, u1: number) => {
    const out: P[] = [];
    for (let i = 0; i < d.length; i++) {const u = cum[i] / L; if (u >= u0 && u <= u1) out.push(d[i]);}
    return out.length > 1 ? 'M' + out.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') : '';
  };
  return {d: 'M' + d.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'), at, L, uOf, sub: sub_};
};

/* legs: x = uncross (0 crossed, 1 both feet on the floor) */
const BOT = {hip: [372, 1010] as P, knee: [640, 1014] as P, ankle: [660, 1398] as P, toe: [772, 1424] as P};
const legTop = (x: number) => ({
  hip: lp([372, 985], [372, 1000], x),
  knee: lp([655, 925], [668, 994], x),
  ankle: lp([802, 1246], [700, 1396], x),
  toe: lp([892, 1228], [815, 1420], x),
});
const nerveFor = (x: number) => {
  const L = legTop(x);
  const dT = unit(sub(L.knee, L.hip)), fT = front(dT);
  const dS = unit(sub(L.ankle, L.knee)), fS = front(dS), lS = len(sub(L.ankle, L.knee));
  const dF = unit(sub(L.toe, L.ankle)), up: P = [dF[1], -dF[0]];
  const fh = add(add(L.knee, dS, lS * 0.13), fS, -12); // fibular neck, just below the knee, outer side
  const pts: P[] = [
    [352, 392], [350, 470], [326, 560], [308, 700], [306, 850], [322, 955],
    add(lp(L.hip, L.knee, 0.18), fT, -30), add(lp(L.hip, L.knee, 0.55), fT, -32), add(lp(L.hip, L.knee, 0.9), fT, -26),
    add(L.knee, fT, -18 - 0), fh,
    add(lp(L.knee, L.ankle, 0.38), fS, 16), add(lp(L.knee, L.ankle, 0.72), fS, 20), add(L.ankle, fS, 22),
    add(lp(L.ankle, L.toe, 0.45), up, 18), add(L.toe, up, 6),
  ];
  return {track: mkTrack(pts), fh, L, fS, up};
};
const N0 = nerveFor(0);
const UC = N0.track.uOf(N0.fh); // compression point along the path (fraction from the brain)

type WP = {f: number; x?: number; press?: number; block?: number; dimUp?: number; numb?: number; burst?: number; prickle?: number; flow?: number; brain?: number; body?: number; nerveCol?: string};
/* press 0..1 pressure glow; block 0..1 how fully signals stop at the pinch; dimUp 0..1 nerve above pinch goes dark;
   numb 0..1 grey frost on the foot; burst 0..1 restart burst racing to the brain; prickle 0..1 sparks on the foot */
const World: React.FC<WP> = ({f, x = 0, press = 0, block = 0, dimUp = 0, numb = 0, burst = 0, prickle = 0, brain = 0.6, body = 1, nerveCol = C.cyan}) => {
  const {track, fh, L, up} = x === 0 ? N0 : nerveFor(x);
  const uc = x === 0 ? UC : track.uOf(fh);
  const limb = (a: P, b: P, w: number, op = 1, stroke = C.cyan) => (
    <g opacity={op}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeOpacity={0.55} strokeWidth={w + 8} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.limb} strokeOpacity={0.9} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  /* sensory pulses: from the foot (u=1) toward the brain (u=0) */
  const pulses = new Array(9).fill(0).map((_, k) => {
    const ph = ((f / 46 + k / 9) % 1);
    const u = 1 - ph;
    let o = 1;
    if (u < uc) o = 1 - block; // past the pinch only if not blocked
    if (u >= uc && u < uc + 0.05) o = 1 - block * lerp(u, [uc, uc + 0.05], [1, 0]);
    return {u, o};
  });
  const fs = track.at(1), fa = L.ankle;
  return (
    <svg width={1000} height={2000} viewBox="0 0 1000 2000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="bigglow"><feGaussianBlur stdDeviation="16" /></filter>
        <radialGradient id="skin" cx="50%" cy="40%"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.14} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0.04} /></radialGradient>
      </defs>
      <g opacity={body}>
        {/* chair */}
        <path d="M232 560 L252 1040 L600 1046 M262 1046 L262 1430 M576 1046 L576 1430" stroke={C.cyan} strokeOpacity={0.22} strokeWidth={10} fill="none" strokeLinecap="round" />
        {/* far (left) leg, behind */}
        {limb(BOT.hip, BOT.knee, 100, 0.75, '#2a6f8a')}
        {limb(BOT.knee, BOT.ankle, 74, 0.75, '#2a6f8a')}
        {limb(BOT.ankle, BOT.toe, 50, 0.75, '#2a6f8a')}
        <circle cx={BOT.knee[0] + 8} cy={BOT.knee[1] - 6} r={30} fill="none" stroke={C.bone} strokeOpacity={0.35} strokeWidth={5} />
        {/* torso + head */}
        <path d="M300 575 Q352 540 412 578 Q446 700 446 820 Q446 930 420 1000 L320 1030 Q290 960 292 820 Q290 680 300 575 Z" fill="url(#skin)" stroke={C.cyan} strokeOpacity={0.65} strokeWidth={4} />
        <rect x={318} y={480} width={70} height={110} rx={24} fill={C.limb} stroke={C.cyan} strokeOpacity={0.5} strokeWidth={4} />
        <ellipse cx={352} cy={400} rx={98} ry={112} fill={C.limb} stroke={C.cyan} strokeOpacity={0.7} strokeWidth={5} />
        <path d="M446 392 Q470 412 448 430" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={410} cy={384} rx={13} ry={10} fill="#cfe8ff" opacity={0.85} />
        <circle cx={416} cy={388} r={5} fill={C.bg} />
        <path d="M405 452 Q420 458 432 450" stroke="#cfe8ff" strokeOpacity={0.6} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* brain */}
        <path d="M300 380 Q296 318 350 306 Q408 300 414 352 Q420 396 380 402 Q356 414 330 402 Q302 404 300 380 Z" fill={nerveCol} fillOpacity={0.08 + brain * 0.3} stroke={nerveCol} strokeOpacity={0.35 + brain * 0.6} strokeWidth={4} filter={brain > 0.7 ? 'url(#glow)' : undefined} />
        {/* near (right) leg, crossed on top: transparent */}
        {limb(L.hip, L.knee, 100, 0.92)}
        {limb(L.knee, L.ankle, 74, 0.92)}
        {limb(L.ankle, L.toe, 52, 0.92)}
        {/* bones (faint): femur, tibia, fibula + fibular head */}
        <line x1={L.hip[0]} y1={L.hip[1]} x2={L.knee[0]} y2={L.knee[1]} stroke={C.bone} strokeOpacity={0.22} strokeWidth={14} strokeLinecap="round" />
        <line x1={L.knee[0]} y1={L.knee[1]} x2={L.ankle[0]} y2={L.ankle[1]} stroke={C.bone} strokeOpacity={0.22} strokeWidth={12} strokeLinecap="round" />
        <circle cx={fh[0] - 4} cy={fh[1] + 4} r={11} fill={C.bone} fillOpacity={0.3} />
        {/* left-arm resting on thigh */}
        <path d="M352 600 Q392 760 420 830 Q470 900 540 925" stroke={C.cyan} strokeOpacity={0.45} strokeWidth={56} fill="none" strokeLinecap="round" />
        <path d="M352 600 Q392 760 420 830 Q470 900 540 925" stroke={C.limb} strokeWidth={48} fill="none" strokeLinecap="round" />
      </g>
      {/* numb frost on the lower leg + foot */}
      {numb > 0 && <path d={`M${L.ankle[0] - 40} ${L.ankle[1] - 90} L${L.ankle[0] + 50} ${L.ankle[1] - 70} L${L.toe[0] + 40} ${L.toe[1] - 20} L${L.toe[0] + 20} ${L.toe[1] + 40} L${L.ankle[0] - 30} ${L.ankle[1] + 50} Z`} fill={C.grey} opacity={numb * 0.55} filter="url(#bigglow)" />}
      {/* nerve */}
      <path d={track.d} stroke={nerveCol} strokeOpacity={0.18} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={track.sub(uc, 1)} stroke={nerveCol} strokeOpacity={0.85 - numb * 0.4} strokeWidth={7} fill="none" strokeLinecap="round" filter="url(#glow)" />
      <path d={track.sub(0, uc)} stroke={dimUp > 0 ? C.grey : nerveCol} strokeOpacity={0.85 - dimUp * 0.45} strokeWidth={7} fill="none" strokeLinecap="round" filter={dimUp < 0.5 ? 'url(#glow)' : undefined} />
      {/* travelling signals */}
      {burst <= 0 && pulses.map((p, k) => {const [px, py] = track.at(p.u); return p.o > 0.02 ? <circle key={k} cx={px} cy={py} r={9} fill="#fff" opacity={p.o * 0.95} filter="url(#glow)" /> : null;})}
      {/* fizzles at the pinch when blocked */}
      {block > 0.3 && [0, 1, 2, 3].map((k) => {const r = random(`fz${k}${Math.floor(f / 4)}`); const [px, py] = track.at(uc + 0.01); return <circle key={'z' + k} cx={px + (r - 0.5) * 50} cy={py + (random(`fy${k}${Math.floor(f / 4)}`) - 0.5) * 50} r={4 + r * 4} fill={C.coral} opacity={block * 0.8} />;})}
      {/* pressure point */}
      {press > 0 && (
        <g>
          <circle cx={fh[0]} cy={fh[1]} r={60} fill={C.coral} opacity={press * 0.35} filter="url(#bigglow)" />
          {[0, 1].map((i) => {const ph = (f / 18 + i / 2) % 1; return <circle key={i} cx={fh[0]} cy={fh[1]} r={24 + ph * 70} fill="none" stroke={C.coral} strokeWidth={5} opacity={press * (1 - ph)} />;})}
        </g>
      )}
      {/* restart burst: a dense train of bright signals racing foot → brain */}
      {burst > 0 && new Array(26).fill(0).map((_, k) => {
        const lag = k * 0.028;
        const u = 1 - Math.max(0, Math.min(1, burst * 1.35 - lag));
        if (burst * 1.35 - lag <= 0) return null;
        const [px, py] = track.at(u);
        const jit = (random(`b${k}${f}`) - 0.5) * 16;
        return <circle key={'b' + k} cx={px + jit} cy={py - jit} r={7 + (k % 3) * 3} fill={k % 2 ? C.coral : '#fff'} opacity={u <= 0.001 ? 0 : 0.95} filter="url(#glow)" />;
      })}
      {/* pins and needles on the foot */}
      {prickle > 0 && new Array(22).fill(0).map((_, k) => {
        const base = lp(fa, fs, 0.15 + random(`pk${k}`) * 0.9);
        const flick = random(`pf${k}${Math.floor(f / 3)}`);
        const ang = random(`pa${k}`) * Math.PI * 2;
        const r0 = 30 + flick * 40, r1 = r0 + 22;
        const bx = base[0] + up[0] * 10, by = base[1] + up[1] * 10;
        return <line key={'p' + k} x1={bx + Math.cos(ang) * r0} y1={by + Math.sin(ang) * r0} x2={bx + Math.cos(ang) * r1} y2={by + Math.sin(ang) * r1} stroke={k % 2 ? C.coral : C.ice} strokeWidth={5} strokeLinecap="round" opacity={prickle * (flick > 0.35 ? 1 : 0.25)} />;
      })}
    </svg>
  );
};

/* ---------- tissue level: the nerve lying between the fibula and the other knee ---------- */
type TP = {f: number; press: number; flow: number; block: number; burst?: number; lit?: number; flash?: number};
const Tissue: React.FC<TP> = ({f, press, flow, block, burst = 0, lit = 0, flash = 0}) => {
  const cy = 860, R = 150, cx = 540;
  const xs = new Array(61).fill(0).map((_, i) => -60 + i * 20);
  const g = (x: number) => Math.exp(-(((x - cx) / 150) ** 2));
  const r = (x: number) => R * (1 - 0.62 * press * g(x));
  const yc = (x: number) => cy + 10 * press * g(x);
  const top = xs.map((x) => `${x},${yc(x) - r(x)}`).join(' ');
  const bot = xs.slice().reverse().map((x) => `${x},${yc(x) + r(x)}`).join(' ');
  const axY = [-0.62, -0.3, 0, 0.3, 0.62];
  const vesY = [-0.86, 0.86];
  const kneeY = cy - R - 120 + 120 * press * 0.75; // other knee pressing down
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="tg" filterUnits="userSpaceOnUse" x={-200} y={0} width={1500} height={1920}><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.bone} stopOpacity={0.9} /><stop offset="100%" stopColor="#b9a684" stopOpacity={0.8} /></linearGradient>
      </defs>
      {/* fibula head below */}
      <path d={`M${cx - 330} ${cy + R + 190} Q${cx - 200} ${cy + R + 20} ${cx} ${cy + R + 26} Q${cx + 200} ${cy + R + 20} ${cx + 330} ${cy + R + 190} Z`} fill="url(#bn)" opacity={0.85} />
      {/* other knee above */}
      <path d={`M${cx - 300} ${kneeY - 260} L${cx - 300} ${kneeY - 60} Q${cx - 280} ${kneeY + 30} ${cx} ${kneeY + 40} Q${cx + 280} ${kneeY + 30} ${cx + 300} ${kneeY - 60} L${cx + 300} ${kneeY - 260} Z`} fill="#2a6f8a" fillOpacity={0.55} stroke={C.cyan} strokeOpacity={0.6} strokeWidth={5} />
      <ellipse cx={cx} cy={kneeY - 70} rx={150} ry={80} fill="url(#bn)" opacity={0.7} />
      {press > 0.05 && [0, 1, 2].map((i) => <path key={i} d={`M${cx - 120 + i * 120} ${kneeY - 230} l0 90 m-22 -26 l22 26 l22 -26`} stroke={C.coral} strokeWidth={8} fill="none" strokeLinecap="round" opacity={press} />)}
      {/* nerve sheath */}
      <polygon points={`${top} ${bot}`} fill="#ffe7b0" fillOpacity={0.1} stroke="#ffe7b0" strokeOpacity={0.75} strokeWidth={6} filter="url(#tg)" />
      {/* blood vessels feeding the nerve */}
      {vesY.map((k, vi) => {
        const pts = xs.map((x) => `${x},${yc(x) + k * r(x)}`).join(' ');
        return <polyline key={'v' + vi} points={pts} fill="none" stroke={C.blood} strokeOpacity={0.75 + flash * 0.25} strokeLinejoin="round" style={{strokeWidth: 18 + flash * 14}} filter={flash > 0.2 ? 'url(#tg)' : undefined} />;
      })}
      {vesY.map((k, vi) => new Array(16).fill(0).map((_, i) => {
        const base = ((i / 16) * 1200 + (f * 9 * flow + vi * 37)) % 1200 - 60;
        let x = base;
        // cells pile up before the pinch when pressed
        if (press > 0.5 && x > cx - 170 && x < cx + 170) x = cx - 170 - (i % 4) * 22;
        return <ellipse key={`c${vi}-${i}`} cx={x} cy={yc(x) + k * r(x)} rx={11} ry={7} fill="#ff2e45" opacity={0.95} />;
      }))}
      {/* axons: signals travel right (foot) → left (brain) */}
      {axY.map((k, ai) => {
        const pts = xs.map((x) => `${x},${yc(x) + k * r(x) * 0.95}`).join(' ');
        return <polyline key={'a' + ai} points={pts} fill="none" stroke={lit > 0.5 ? C.mint : C.cyan} strokeOpacity={0.55 + lit * 0.45} strokeWidth={7 + lit * 7} filter={lit > 0.2 ? 'url(#tg)' : undefined} />;
      })}
      {burst <= 0 && axY.map((k, ai) => new Array(3).fill(0).map((_, j) => {
        const x = 1140 - (((f * 14 + ai * 90 + j * 400) % 1260));
        let o = 1;
        if (x < cx + 60) o = 1 - block;
        if (x < cx + 60 && x > cx - 60) o = 1 - block * 0.7;
        return o > 0.02 ? <circle key={`s${ai}-${j}`} cx={x} cy={yc(x) + k * r(x) * 0.95} r={13} fill="#fff" opacity={o} filter="url(#tg)" /> : null;
      }))}
      {burst > 0 && axY.map((k, ai) => new Array(9).fill(0).map((_, j) => {
        const sp = 18 + random(`bs${ai}${j}`) * 22;
        const x = 1140 - (((f * sp + random(`bo${ai}${j}`) * 1260) % 1260));
        return <circle key={`b${ai}-${j}`} cx={x} cy={yc(x) + k * r(x) * 0.95} r={10 + (j % 3) * 4} fill={j % 2 ? C.coral : '#fff'} opacity={burst} filter="url(#tg)" />;
      }))}
    </svg>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const asl = lf('hook', wt('hook', 'asleep')), nv = lf('hook', wt('hook', 'nerve')), sil = lf('hook', wt('hook', 'silent'));
  const cam = mix(HOOKC, HOOK2, lerp(f, [nv - 4, nv + 12], [0, 1], inOut));
  const [kx, ky] = toS(cam, N0.fh[0], N0.fh[1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><World f={f} press={lerp(f, [0, 12], [0.35, 1])} block={lerp(f, [4, asl + 6], [0, 1])} dimUp={lerp(f, [sil - 4, sil + 8], [0, 1])} numb={lerp(f, [asl - 2, asl + 6], [0, 1])} brain={lerp(f, [sil - 4, sil + 8], [0.8, 0.15])} /></Focus>
      <Hud label="FOOT" value="“ASLEEP”" x={60} y={150} color={C.ice} delay={-8} size={64} align="right" />
      <Stamp text="NERVE: SILENT" at={sil} x={kx - 120} y={ky + 70} color={C.coral} size={50} rot={-5} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Pin: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = lf('pin', wt('pin', 'cross')), nv = lf('pin', wt('pin', 'nerve')), pn = lf('pin', wt('pin', 'pinned')), kn = lf('pin', wt('pin', 'knee'));
  const end = HOOK2;
  const cam = mix(end, KNEE, lerp(f, [cr - 2, nv + 4], [0, 1], inOut));
  const [nx, ny] = toS(cam, ...N0.track.at(UC + 0.08));
  const [hx, hy] = toS(cam, N0.fh[0], N0.fh[1]);
  const [ox, oy] = toS(cam, BOT.knee[0], BOT.knee[1] + 20);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><World f={f} press={lerp(f, [pn - 4, pn + 6], [0.5, 1])} block={0.7} dimUp={0.55} numb={0.5} brain={0.25} /></Focus>
      <Tag text="FIBULAR NERVE" x={760} y={330} px={nx} py={ny} color={C.cyan} at={nv - 2} size={44} />
      <Tag text="OTHER KNEE" x={300} y={1240} px={ox} py={oy} color="#7fd0e8" at={kn - 2} size={44} />
      <Stamp text="PINNED" at={pn} x={hx + 60} y={hy - 40} color={C.coral} size={52} rot={-6} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Squeeze: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sq = lf('squeeze', wt('squeeze', 'squeeze')), fl = lf('squeeze', wt('squeeze', 'flattens')), ves = lf('squeeze', wt('squeeze', 'vessels'));
  const zoom = lerp(f, [0, 10], [0.45, 1]);
  const press = lerp(f, [sq - 4, fl + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{scale: String(zoom), opacity: lerp(f, [0, 6], [0, 1])}}>
        <Tissue f={f} press={press} flow={lerp(f, [ves, ves + 14], [1, 0.05])} block={press} />
      </AbsoluteFill>
      <Hud label="ZOOM" value="INSIDE THE PINCH" x={60} y={150} color={C.cyan} delay={2} size={52} />
      <Tag text="NERVE" x={200} y={1215} px={180} py={980} color="#ffe7b0" at={fl - 2} size={44} />
      <Tag text="BLOOD VESSELS" x={760} y={1215} px={840} py={1000} color={C.blood} at={ves - 2} size={44} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Numb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sg = lf('numb', wt('numb', 'signals')), br = lf('numb', wt('numb', 'brain')), nt = lf('numb', wt('numb', 'nothing')), nb = lf('numb', wt('numb', 'numbness'));
  const cam = mix({...KNEE, s: 1.6, fy: 1000}, WIDE, lerp(f, [0, br], [0, 1], inOut));
  const [bx, by] = toS(cam, 352, 360);
  const [fx_, fy_] = toS(cam, ...N0.track.at(0.97));
  return (
    <AbsoluteFill>
      <Bg f={f} tint="#8fb4d6" />
      <Focus {...cam}><World f={f} press={0.9} block={1} dimUp={lerp(f, [sg, br + 6], [0.2, 1])} numb={lerp(f, [nb - 6, nb + 8], [0.5, 1])} brain={lerp(f, [br, nt + 4], [0.5, 0.05])} /></Focus>
      <Tag text="NO SIGNAL FROM FOOT" x={640} y={250} px={bx + 60} py={by} color="#cfe8ff" at={nt - 4} size={42} />
      <Stamp text="NUMB" at={nb} x={Math.min(820, fx_ - 60)} y={Math.min(1230, fy_ + 70)} color="#cfe8ff" size={56} rot={-5} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const stg = lf('question', wt('question', 'sting')), st = lf('question', wt('question', 'stand'));
  const x = lerp(f, [stg - 6, st + 8], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <Focus {...WIDE}><World f={f} x={x} press={lerp(f, [stg - 6, st], [0.9, 0])} block={1} dimUp={1} numb={1} brain={0.08} /></Focus>
      <div style={{position: 'absolute', right: 110, top: 150, fontFamily: sora, fontWeight: 800, fontSize: 210, color: C.coral, opacity: lerp(f, [2, 8], [0, 1]), scale: String(lerp(f, [2, 10], [1.6, 1])), textShadow: `0 0 40px ${C.coral}`}}>?</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pr = lf('payoff', wt('payoff', 'pressure')), bl = lf('payoff', wt('payoff', 'blood')), rs = lf('payoff', wt('payoff', 'restarts')), bu = lf('payoff', wt('payoff', 'burst'));
  const zoom = lerp(f, [0, 10], [0.45, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <AbsoluteFill style={{scale: String(zoom), opacity: lerp(f, [0, 6], [0, 1])}}>
        <Tissue f={f} press={lerp(f, [pr, pr + 14], [1, 0], inOut)} flow={lerp(f, [bl - 2, bl + 8], [0.05, 2.2])} block={lerp(f, [rs - 2, rs + 6], [1, 0])} burst={lerp(f, [bu - 10, bu], [0, 1])} lit={lerp(f, [rs - 2, rs + 4], [0, 1]) * lerp(f, [bu - 6, bu + 4], [1, 0.3])} flash={lerp(f, [bl - 2, bl + 3], [0, 1]) * lerp(f, [bl + 8, bl + 20], [1, 0])} />
      </AbsoluteFill>
      <Stamp text="PRESSURE OFF" at={pr} x={110} y={160} color={C.mint} size={50} rot={-4} out={bu - 6} />
      <Tag text="BLOOD BACK" x={760} y={1215} px={840} py={1000} color={C.blood} at={bl} out={rs - 6} size={44} />
      <Stamp text="NERVE RESTARTS" at={rs} x={90} y={1230} color={C.mint} size={46} rot={-3} out={bu - 4} />
      <Stamp text="BURST!" at={bu} x={600} y={190} color={C.coral} size={66} rot={-6} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = lf('reveal', wt('reveal', 'brain')), pn = lf('reveal', wt('reveal', 'pins'));
  const burst = lerp(f, [0, br + 10], [0, 1], inOut);
  const [px, py] = toS(WIDE, ...lp(legTop(1).ankle, legTop(1).toe, 0.5));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...WIDE}><World f={f} x={1} burst={burst} brain={lerp(f, [br + 2, br + 10], [0.2, 1])} nerveCol={C.cyan} prickle={lerp(f, [4, pn], [0.4, 1])} /></Focus>
      <Stamp text="PINS & NEEDLES" at={pn - 2} x={Math.max(60, px - 330)} y={Math.min(1250, py - 230)} color={C.coral} size={52} rot={-4} />
      <Doctor at={0} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dm = lf('loop', wt('loop', 'damage')), fd = lf('loop', wt('loop', 'fades')), on = lf('loop', wt('loop', 'online'));
  const x = lerp(f, [on + 10, d], [1, 0], inOut); // legs re-cross at the very end → frame 0 again
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...mix(WIDE, {...WIDE, s: 1.04}, lerp(f, [0, d], [0, 1], inOut))}><World f={f} x={x} nerveCol={C.mint} brain={0.9} prickle={lerp(f, [0, dm + 10], [0.7, 0])} press={lerp(f, [on + 14, d], [0, 0.35])} /></Focus>
      <Stamp text="NOT DAMAGE" at={dm - 2} x={560} y={430} color={C.mint} size={46} rot={-4} out={fd - 4} />
      <Stamp text="FADES IN MINUTES" at={fd - 2} x={420} y={430} color={C.mint} size={46} rot={-4} out={on - 6} />
      <Hud label="NERVE" value="BACK ONLINE" x={60} y={420} color={C.mint} delay={on - 4} size={60} align="right" />
      <Doctor at={-20} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* Optional YouTube-only CTA test overlay (continuing the 6 Dec review test): ~1.5 s after the payoff */
const CTA_A = sc('loop').start + 0.1, CTA_B = CTA_A + 1.5;
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const a = CTA_A * FPS, b = CTA_B * FPS;
  const o = lerp(f, [a, a + 6], [0, 1]) * lerp(f, [b - 6, b], [1, 0]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: o, fontFamily: sora}}>
      <span style={{display: 'inline-block', fontSize: 42, fontWeight: 700, color: '#fff', background: 'rgba(4,10,24,0.85)', border: `2px solid ${C.mint}`, borderRadius: 40, padding: '10px 30px'}}>Subscribe for more body mysteries</span>
    </div>
  );
};

export const FootAsleepVideo: React.FC<{cta?: boolean}> = ({cta = false}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, pin: Pin, squeeze: Squeeze, numb: Numb, question: Question, payoff: Payoff, reveal: Reveal, loop: Loop}} />
    <Captions words={timing.words} top={1440} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['asleep', 'silent', 'nerve', 'pinned', 'knee', 'squeeze', 'flattens', 'blood', 'vessels', 'nothing', 'numbness', 'sting', 'burst', 'pins', 'needles', 'tingling', 'online']} emphColor={C.mint}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    {cta && <Cta />}
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const footAsleepFrames = Math.ceil(timing.duration * FPS);
