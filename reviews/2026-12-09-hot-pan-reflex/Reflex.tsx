import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderReflex_scenes.json';

/* WonderSynapse 9 Dec 2026 — "Why you let go of a hot pan before it hurts" (withdrawal reflex).
   Side view: person faces viewer's right, RIGHT arm reaches forward to a pan handle on a stove.
   One mixed nerve bundle (sensory cyan + motor mint fibres) runs hand → forearm → elbow → upper arm → shoulder
   → enters the lower cervical spinal cord. Reflex: nociceptors → sensory neuron → dorsal horn → interneuron
   → ventral-horn motor neuron → biceps contracts, triceps inhibited (reciprocal inhibition). Signal also ascends to the brain.
   Helpers (Focus camera, Tag/Hud/Stamp, mkTrack) adapted from BrainFreeze.tsx / FootAsleep.tsx; story scenes are new. */

const timing = T as unknown as Timing;
const C = {bg: '#040a18', ink: '#0b1730', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', ice: '#bff6ff', limb: '#163a5c', grey: '#5d6f88', bone: '#e9dcc4', heat: '#ff8a3d', steel: '#8fa6bf'};
const wt = (scene: string, word: string, nth = 0) => wordTime(timing, scene, word, nth);
const sora = 'Sora';
const lf = (id: string, sec: number) => localF(timing, id, sec);
const W_ = (id: string, word: string, nth = 0) => lf(id, wt(id, word, nth));

/* ---------- shared UI ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 55% 42%, #0e3346 0%, ${C.ink} 45%, ${C.bg} 85%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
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
      <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.9, fontWeight: 600}}>{label}</div>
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
      <div style={{position: 'absolute', left: x - 320, width: 640, top: y - size * 0.15, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: size, color, letterSpacing: 2, opacity: o, textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)'}}>
        <span style={{background: 'rgba(4,10,24,0.8)', padding: '4px 14px', borderRadius: 10, border: `2px solid ${color}`}}>{text}</span>
      </div>
    </>
  );
};

const Stamp: React.FC<{text: string; at: number; x: number; y: number; color: string; rot?: number; size?: number; out?: number}> = ({text, at, x, y, color, rot = -6, size = 60, out = 1e9}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [at, at + 4], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '6px 20px', borderRadius: 14, rotate: `${rot}deg`, background: 'rgba(4,10,24,0.84)', boxShadow: `0 0 30px ${color}`, opacity: o, scale: String(lerp(f, [at, at + 7], [1.7, 1])), whiteSpace: 'nowrap'}}>{text}</div>
  );
};

const Doctor: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 96, opacity: lerp(f, [at, at + 8], [0, 1]), fontFamily: sora, background: 'rgba(4,10,24,0.88)', border: `3px solid ${C.coral}`, borderRadius: 18, padding: '12px 22px', textAlign: 'center'}}>
      <div style={{fontSize: 38, fontWeight: 700, color: '#fff', lineHeight: 1.2}}>A serious or blistering burn?</div>
      <div style={{fontSize: 42, fontWeight: 800, color: C.coral}}>Talk to a doctor.</div>
    </div>
  );
};

/* ---------- camera ---------- */
type CamT = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<CamT & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 820, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1200, height: 2000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: CamT, x: number, y: number): [number, number] => [(c.cx ?? 540) + (x - c.fx) * c.s, (c.cy ?? 820) + (y - c.fy) * c.s];
const mix = (a: CamT, b: CamT, t: number): CamT => ({fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, s: a.s + (b.s - a.s) * t, cx: (a.cx ?? 540) + ((b.cx ?? 540) - (a.cx ?? 540)) * t, cy: (a.cy ?? 820) + ((b.cy ?? 820) - (a.cy ?? 820)) * t});
const HOOKC: CamT = {fx: 760, fy: 860, s: 1.55, cy: 800};
const WIDE: CamT = {fx: 640, fy: 850, s: 1.02, cy: 800};
const ARMC: CamT = {fx: 560, fy: 850, s: 1.45, cy: 800};
const NECK: CamT = {fx: 380, fy: 760, s: 2.1, cy: 860};
const HEAD: CamT = {fx: 400, fy: 560, s: 1.9, cy: 760};

/* ---------- geometry ---------- */
type P = [number, number];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const lp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dir = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const front = (d: P): P => [d[1], -d[0]]; // anterior side of a limb segment (person faces +x)

const crPoint = (p0: P, p1: P, p2: P, p3: P, t: number): P => {
  const t2 = t * t, t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
};
const mkTrack = (pts: P[], per = 10) => {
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
  const sub = (u0: number, u1: number) => {
    const out: P[] = [];
    out.push(at(u0));
    for (let i = 0; i < d.length; i++) {const u = cum[i] / L; if (u > u0 && u < u1) out.push(d[i]);}
    out.push(at(u1));
    return 'M' + out.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
  };
  return {d: 'M' + d.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'), at, L, sub};
};

/* body landmarks */
const SH: P = [430, 790]; // right shoulder joint
const L1 = 215, L2 = 205, LH = 88;
const ENTRY: P = [336, 772]; // nerve roots enter the lower cervical cord
const CORD: P[] = [[362, 590], [356, 650], [346, 730], ENTRY, [326, 900], [318, 1080], [318, 1260], [324, 1420]];
const BRAIN: P = [372, 500];
const cordTrack = mkTrack(CORD);
const upTrack = mkTrack([ENTRY, [346, 730], [356, 650], [364, 585], [372, 540], BRAIN]); // ascending route to the brain

/* p: 0 = arm reaching the pan handle, 1 = elbow flexed, hand pulled back */
const armPose = (p: number) => {
  const a1 = 40 + 36 * p, a2 = 3 - 86 * p;
  const d1 = dir(a1), d2 = dir(a2);
  const E = add(SH, d1, L1), Wr = add(E, d2, L2), FT = add(Wr, d2, LH);
  const n1 = front(d1), n2 = front(d2);
  const bic = add(lp(SH, E, 0.52), n1, 20), tri = add(lp(SH, E, 0.5), n1, -22);
  const nerve = mkTrack([FT, add(Wr, n2, -6), add(lp(Wr, E, 0.5), n2, -10), add(E, n1, -4), add(lp(E, SH, 0.5), n1, -12), add(SH, [0, 1], 34), [392, 800], ENTRY]);
  const motor = mkTrack([ENTRY, [392, 800], add(SH, [0, 1], 34), add(lp(SH, E, 0.3), n1, -6), add(lp(SH, E, 0.45), n1, 6), bic]);
  const motorT = mkTrack([ENTRY, [392, 800], add(SH, [0, 1], 34), add(lp(SH, E, 0.35), n1, -14), tri]);
  return {E, Wr, FT, d1, d2, n1, n2, bic, tri, nerve, motor, motorT};
};

/* pan on the stove */
const PAN = {x0: 905, x1: 1110, y0: 945, y1: 1010};
const HANDLE: [P, P] = [[905, 960], [800, 921]];

type WP = {
  f: number; p?: number; xray?: number; heat?: number;
  sens?: number; // 0..1 position of the leading sensory pulse along the arm (0 = fingertip, 1 = cord)
  mot?: number; // 0..1 motor pulse toward biceps
  inh?: number; // 0..1 inhibitory pulse toward triceps
  contract?: number; relax?: number;
  up?: number; // 0..1 ascending signal toward the brain
  brain?: number; // brain highlight 0..1
  pain?: number; // 0..1 pain flash in brain + perceived at the hand
  loop?: number; // glow of the spinal loop
  ask?: number; // "?" markers at brain + spine
  brainGrey?: number;
};
const World: React.FC<WP> = ({f, p = 0, xray = 1, heat = 0.8, sens = -1, mot = -1, inh = -1, contract = 0, relax = 0, up = -1, brain = 0.3, pain = 0, loop = 0, ask = 0, brainGrey = 0}) => {
  const A = armPose(p);
  const skin = 0.95 - xray * 0.55;
  const seg = (a: P, b: P, w: number) => (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.cyan} strokeOpacity={0.75} strokeWidth={w + 10} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.limb} strokeOpacity={skin} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  const pulse = (tr: ReturnType<typeof mkTrack>, u: number, col: string, k: string, r = 13) => {
    if (u < 0 || u > 1.02) return null;
    const [x, y] = tr.at(Math.min(1, u));
    return <circle key={k} cx={x} cy={y} r={r} fill={col} filter="url(#gl)" />;
  };
  const bicW = 22 + contract * 14, triW = 20 - relax * 6;
  const brainCol = pain > 0.05 ? C.coral : brainGrey > 0.5 ? C.grey : C.cyan;
  return (
    <svg width={1200} height={2000} viewBox="0 0 1200 2000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="gl" filterUnits="userSpaceOnUse" x={-200} y={-200} width={1600} height={2400}><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="big" filterUnits="userSpaceOnUse" x={-200} y={-200} width={1600} height={2400}><feGaussianBlur stdDeviation="18" /></filter>
        <linearGradient id="panG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c9d6e3" /><stop offset="100%" stopColor="#4a5d73" /></linearGradient>
      </defs>
      {/* stove + counter */}
      <rect x={640} y={1010} width={700} height={500} fill="#0a1c30" stroke={C.cyan} strokeOpacity={0.35} strokeWidth={4} />
      <rect x={640} y={1004} width={700} height={14} rx={6} fill="#24425f" />
      <ellipse cx={1008} cy={1014} rx={120} ry={16} fill={C.heat} opacity={0.35 + heat * 0.5} filter="url(#big)" />
      <ellipse cx={1008} cy={1012} rx={110} ry={9} fill={C.coral} opacity={0.5 + heat * 0.5} />
      {/* pan */}
      <path d={`M${PAN.x0} ${PAN.y0} L${PAN.x1} ${PAN.y0} L${PAN.x1 - 14} ${PAN.y1} L${PAN.x0 + 14} ${PAN.y1} Z`} fill="url(#panG)" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
      <rect x={PAN.x0 - 6} y={PAN.y0 - 8} width={PAN.x1 - PAN.x0 + 12} height={12} rx={6} fill="#dfe8f1" />
      <line x1={HANDLE[0][0]} y1={HANDLE[0][1]} x2={HANDLE[1][0]} y2={HANDLE[1][1]} stroke={C.steel} strokeWidth={20} strokeLinecap="round" />
      <line x1={HANDLE[0][0]} y1={HANDLE[0][1]} x2={HANDLE[1][0]} y2={HANDLE[1][1]} stroke={C.heat} strokeOpacity={0.35 + heat * 0.55} strokeWidth={8} strokeLinecap="round" filter="url(#gl)" />
      {/* heat shimmer */}
      {new Array(5).fill(0).map((_, k) => {
        const x0 = 925 + k * 40, ph = f * 0.22 + k;
        const dd = new Array(12).fill(0).map((_, i) => `${i ? 'L' : 'M'}${(x0 + Math.sin(ph + i * 0.8) * 10).toFixed(1)} ${(930 - i * 16 - ((f * 2 + k * 23) % 30)).toFixed(1)}`).join(' ');
        return <path key={k} d={dd} stroke={C.heat} strokeOpacity={0.25 + heat * 0.45} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
      {new Array(10).fill(0).map((_, k) => {
        const life = ((f + k * 11) % 60) / 60;
        const x = 930 + random('st' + k) * 160 + Math.sin(f * 0.05 + k) * 12, y = 925 - life * 260;
        return <circle key={'s' + k} cx={x} cy={y} r={10 + life * 22} fill="#dfefff" opacity={(1 - life) * 0.16} />;
      })}

      {/* torso, neck, head (translucent cutaway) */}
      <path d="M330 690 Q300 900 304 1150 Q310 1330 330 1460 L480 1460 Q470 1300 478 1150 Q492 960 486 860 Q478 760 430 712 Q400 690 330 690 Z" fill={C.limb} fillOpacity={skin} stroke={C.cyan} strokeOpacity={0.8} strokeWidth={6} />
      <path d="M330 600 L410 600 L432 716 L326 716 Z" fill={C.limb} fillOpacity={skin} stroke={C.cyan} strokeOpacity={0.7} strokeWidth={5} />
      <path d="M268 500 Q262 392 362 382 Q462 380 476 470 Q480 500 494 520 Q500 532 484 538 Q484 560 478 580 Q470 612 430 616 L340 622 Q276 600 268 500 Z" fill={C.limb} fillOpacity={skin} stroke={C.cyan} strokeOpacity={0.85} strokeWidth={6} />
      <circle cx={448} cy={488} r={7} fill={C.ice} opacity={0.9} />
      {/* brain */}
      <g opacity={0.25 + xray * 0.75}>
        <path d="M296 500 Q290 430 350 414 Q420 404 444 450 Q458 492 420 520 Q380 538 340 530 Q300 532 296 500 Z" fill={brainCol} fillOpacity={0.1 + brain * 0.3 + pain * 0.4} stroke={brainCol} strokeOpacity={0.4 + brain * 0.6} strokeWidth={5} filter={brain > 0.6 || pain > 0.3 ? 'url(#gl)' : undefined} />
        {[[316, 470, 360, 450], [340, 500, 400, 480], [372, 440, 420, 470], [330, 440, 336, 490]].map(([a, b, c, d], i) => (
          <path key={i} d={`M${a} ${b} Q${(a + c) / 2} ${(b + d) / 2 - 16} ${c} ${d}`} stroke={brainCol} strokeOpacity={0.35 + brain * 0.5} strokeWidth={3} fill="none" />
        ))}
        {pain > 0 && <circle cx={BRAIN[0]} cy={BRAIN[1] - 20} r={60 + pain * 50} fill={C.coral} opacity={pain * 0.45} filter="url(#big)" />}
      </g>
      {/* spine: vertebrae + cord */}
      <g opacity={0.2 + xray * 0.8}>
        {new Array(14).fill(0).map((_, k) => {const [x, y] = cordTrack.at(0.06 + k * 0.067); return <rect key={k} x={x - 30} y={y - 13} width={46} height={26} rx={7} fill={C.bone} fillOpacity={0.16} stroke={C.bone} strokeOpacity={0.4} strokeWidth={2} />;})}
        <path d={cordTrack.d} stroke={loop > 0 ? C.mint : C.ice} strokeOpacity={0.6 + loop * 0.4} strokeWidth={13} fill="none" strokeLinecap="round" filter={loop > 0.3 ? 'url(#gl)' : undefined} />
      </g>
      {/* far arm hint (left arm, behind torso) */}
      <line x1={400} y1={790} x2={360} y2={1050} stroke={C.cyan} strokeOpacity={0.25} strokeWidth={60} strokeLinecap="round" />

      {/* right arm */}
      {seg(SH, A.E, 92)}
      {seg(A.E, A.Wr, 70)}
      {/* hand */}
      <g>
        <line x1={A.Wr[0]} y1={A.Wr[1]} x2={A.FT[0]} y2={A.FT[1]} stroke={C.cyan} strokeOpacity={0.75} strokeWidth={62} strokeLinecap="round" />
        <line x1={A.Wr[0]} y1={A.Wr[1]} x2={A.FT[0]} y2={A.FT[1]} stroke={C.limb} strokeOpacity={skin} strokeWidth={52} strokeLinecap="round" />
        {(() => {const t = add(add(A.Wr, A.d2, 34), A.n2, 26); const t2 = add(t, A.d2, 30); return <line x1={t[0]} y1={t[1]} x2={t2[0]} y2={t2[1]} stroke={C.cyan} strokeOpacity={0.8} strokeWidth={22} strokeLinecap="round" />;})()}
      </g>
      {/* bones */}
      <g opacity={0.15 + xray * 0.6}>
        <line x1={SH[0]} y1={SH[1]} x2={A.E[0]} y2={A.E[1]} stroke={C.bone} strokeWidth={12} strokeLinecap="round" />
        <line x1={A.E[0]} y1={A.E[1]} x2={A.Wr[0]} y2={A.Wr[1]} stroke={C.bone} strokeWidth={8} strokeLinecap="round" />
        <circle cx={SH[0]} cy={SH[1]} r={20} fill="none" stroke={C.bone} strokeWidth={5} />
      </g>
      {/* muscles */}
      <g opacity={0.2 + xray * 0.8}>
        {(() => {const ang = Math.atan2(A.d1[1], A.d1[0]) * 180 / Math.PI; return (
          <>
            <ellipse cx={A.tri[0]} cy={A.tri[1]} rx={88} ry={triW} transform={`rotate(${ang} ${A.tri[0]} ${A.tri[1]})`} fill={relax > 0.1 ? C.ice : C.coral} fillOpacity={0.25 + 0.2 * (1 - relax)} stroke={relax > 0.1 ? C.ice : C.coral} strokeOpacity={0.7} strokeWidth={3} strokeDasharray={relax > 0.1 ? '10 8' : undefined} />
            <ellipse cx={A.bic[0]} cy={A.bic[1]} rx={84 - contract * 10} ry={bicW} transform={`rotate(${ang} ${A.bic[0]} ${A.bic[1]})`} fill={contract > 0.1 ? C.mint : C.coral} fillOpacity={0.3 + contract * 0.4} stroke={contract > 0.1 ? C.mint : C.coral} strokeOpacity={0.85} strokeWidth={3} filter={contract > 0.4 ? 'url(#gl)' : undefined} />
          </>
        );})()}
      </g>
      {/* nerve bundle (sensory cyan + motor mint fibres) */}
      <g opacity={0.25 + xray * 0.75}>
        <path d={A.nerve.d} stroke={C.cyan} strokeOpacity={0.85} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={A.motor.d} stroke={C.mint} strokeOpacity={0.7} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={A.motorT.d} stroke={C.ice} strokeOpacity={0.4} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* skin nerve endings at the fingertips */}
        {[-14, 0, 14].map((o, i) => {const b = add(A.FT, A.n2, o); const a = add(add(A.FT, A.d2, -30), A.n2, o * 0.3); return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.cyan} strokeWidth={3} strokeOpacity={0.8} />;})}
        {loop > 0 && <path d={A.nerve.d} stroke={C.mint} strokeOpacity={loop} strokeWidth={10} fill="none" strokeLinecap="round" filter="url(#gl)" />}
        {loop > 0 && <path d={A.motor.d} stroke={C.mint} strokeOpacity={loop} strokeWidth={10} fill="none" strokeLinecap="round" filter="url(#gl)" />}
        <path d={upTrack.d} stroke={C.cyan} strokeOpacity={0.35} strokeWidth={4} fill="none" strokeDasharray="8 10" />
        {sens >= 0 && sens <= 1 && <path d={A.nerve.sub(0, Math.max(0.001, sens))} stroke="#fff" strokeOpacity={0.9} strokeWidth={8} fill="none" strokeLinecap="round" filter="url(#gl)" />}
        {pulse(A.nerve, sens, '#fff', 'sp', 15)}
        {pulse(A.motor, mot, C.mint, 'mp', 15)}
        {pulse(A.motorT, inh, C.ice, 'ip', 13)}
        {up >= 0 && <path d={upTrack.sub(0, Math.max(0.001, Math.min(1, up)))} stroke={C.cyan} strokeOpacity={0.9} strokeWidth={8} fill="none" strokeLinecap="round" filter="url(#gl)" />}
        {pulse(upTrack, up, '#fff', 'up', 15)}
      </g>
      {/* "?" markers */}
      {ask > 0 && (
        <g opacity={ask}>
          <text x={240} y={430} fontFamily={sora} fontWeight={800} fontSize={90} fill={C.coral}>?</text>
          <text x={232} y={840} fontFamily={sora} fontWeight={800} fontSize={90} fill={C.coral}>?</text>
        </g>
      )}
      {/* perceived pain at the fingertips (felt only once the brain gets it) */}
      {pain > 0 && <circle cx={A.FT[0]} cy={A.FT[1]} r={40 + pain * 30} fill={C.coral} opacity={pain * 0.6} filter="url(#big)" />}
    </svg>
  );
};

/* ---------- skin close-up (nociceptors) ---------- */
const Skin: React.FC<{f: number; heat: number; fire: number}> = ({f, heat, fire}) => {
  const ends: [number, number][] = [[200, 640], [330, 600], [470, 650], [610, 610], [750, 640], [880, 600]];
  const fiber = mkTrack([[540, 1180], [560, 1300], [600, 1420], [700, 1520], [900, 1600], [1200, 1640]]);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="sg" filterUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300}><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="sb" filterUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300}><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      {/* hot metal above */}
      <rect x={0} y={300} width={W} height={180} fill="#55687e" />
      <rect x={0} y={420} width={W} height={60} fill={C.heat} opacity={0.4 + heat * 0.5} filter="url(#sb)" />
      <text x={60} y={400} fontFamily={sora} fontWeight={800} fontSize={44} fill="#fff" opacity={0.85} letterSpacing={4}>HOT PAN HANDLE</text>
      {/* epidermis + dermis */}
      <path d={`M0 500 ${new Array(13).fill(0).map((_, i) => `Q${i * 90 + 45} ${486 + (i % 2) * 18} ${(i + 1) * 90} 500`).join(' ')} L${W} 760 L0 760 Z`} fill="#24506e" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={4} />
      <rect x={0} y={760} width={W} height={700} fill="#16324c" />
      {new Array(16).fill(0).map((_, i) => <circle key={i} cx={(i * 137) % W} cy={560 + ((i * 53) % 150)} r={16} fill={C.cyan} opacity={0.08} />)}
      {/* heat waves pushing into the skin */}
      {new Array(6).fill(0).map((_, k) => {const y = 470 + (((f * 3 + k * 30) % 180) * heat); return <line key={k} x1={0} y1={y} x2={W} y2={y} stroke={C.heat} strokeOpacity={(1 - (y - 470) / 200) * 0.45 * heat} strokeWidth={6} />;})}
      {/* free nerve endings converge into one fibre */}
      {ends.map(([x, y], i) => {
        const dd = `M${x} ${y} Q${x + 20} ${y + 260} ${540 + (x - 540) * 0.25} 960 L540 1180`;
        return (
          <g key={i}>
            <path d={dd} stroke={C.cyan} strokeWidth={5} fill="none" strokeOpacity={0.9} />
            <path d={dd} stroke="#fff" strokeWidth={8} fill="none" strokeOpacity={fire * (0.6 + 0.4 * Math.sin(f * 0.9 + i))} filter="url(#sg)" />
            <circle cx={x} cy={y} r={10 + fire * 8} fill={fire > 0.1 ? '#fff' : C.cyan} filter="url(#sg)" />
          </g>
        );
      })}
      <path d={fiber.d} stroke={C.cyan} strokeWidth={14} fill="none" strokeLinecap="round" />
      {fire > 0 && new Array(5).fill(0).map((_, k) => {const u = ((f / 14 + k / 5) % 1); const [x, y] = fiber.at(u); return <circle key={k} cx={x} cy={y} r={14} fill="#fff" opacity={fire} filter="url(#sg)" />;})}
    </svg>
  );
};

/* ---------- spinal cord cross-section ---------- */
const Cord: React.FC<{f: number; inp: number; inter: number; out: number; short: number; up: number}> = ({f, inp, inter, out, short, up}) => {
  // dorsal = top of the image. The nerve arrives from the left (the arm's side).
  const tIn = mkTrack([[-60, 800], [110, 800], [170, 700], [230, 600], [330, 560], [420, 610], [455, 700]]);
  const tInt = mkTrack([[455, 700], [480, 780], [470, 860]]);
  const tOut = mkTrack([[470, 860], [430, 930], [320, 990], [200, 980], [150, 860], [110, 800], [-60, 800]]);
  const tUp = mkTrack([[455, 700], [560, 760], [700, 900]]);
  const seg = (tr: ReturnType<typeof mkTrack>, u: number, col: string, w = 12) => u > 0 ? <path d={tr.sub(0, Math.min(1, u))} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" filter="url(#cg)" /> : null;
  const dot = (tr: ReturnType<typeof mkTrack>, u: number, col: string) => (u > 0 && u < 1 ? (() => {const [x, y] = tr.at(u); return <circle cx={x} cy={y} r={20} fill={col} filter="url(#cg)" />;})() : null);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="cg" filterUnits="userSpaceOnUse" x={-300} y={-200} width={1700} height={2300}><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="cb" filterUnits="userSpaceOnUse" x={-300} y={-200} width={1700} height={2300}><feGaussianBlur stdDeviation="30" /></filter>
      </defs>
      {/* vertebra ring hint */}
      <ellipse cx={560} cy={800} rx={420} ry={360} fill="none" stroke={C.bone} strokeOpacity={0.18} strokeWidth={40} />
      {/* white matter */}
      <ellipse cx={560} cy={800} rx={330} ry={250} fill="#1c3f5c" stroke={C.ice} strokeOpacity={0.6} strokeWidth={5} />
      {/* grey matter butterfly */}
      <path d="M560 760 Q520 650 440 600 Q400 600 420 660 Q450 730 470 790 Q440 880 420 960 Q440 1000 490 960 Q530 880 560 850 Q590 880 630 960 Q680 1000 700 960 Q680 880 650 790 Q670 730 700 660 Q720 600 680 600 Q600 650 560 760 Z" fill="#3d6a7d" stroke={C.mint} strokeOpacity={0.5} strokeWidth={4} />
      <circle cx={560} cy={805} r={12} fill={C.bg} />
      {/* roots: dorsal (top) with ganglion, ventral (bottom) */}
      <path d="M-60 800 L110 800 Q170 700 230 600 Q280 565 330 560 L440 610" stroke={C.cyan} strokeOpacity={0.55} strokeWidth={26} fill="none" strokeLinecap="round" />
      <ellipse cx={230} cy={600} rx={52} ry={36} fill="#24506e" stroke={C.cyan} strokeOpacity={0.8} strokeWidth={4} transform="rotate(-38 230 600)" />
      <path d="M110 800 Q150 860 200 980 Q320 1000 430 940" stroke={C.mint} strokeOpacity={0.45} strokeWidth={22} fill="none" strokeLinecap="round" />
      {/* neurons */}
      <circle cx={230} cy={600} r={16} fill={C.cyan} opacity={0.9} />
      <circle cx={475} cy={780} r={16 + inter * 6} fill={inter > 0.1 ? '#fff' : C.ice} opacity={0.6 + inter * 0.4} filter={inter > 0.1 ? 'url(#cg)' : undefined} />
      <path d="M455 700 L480 780 L470 860" stroke={C.ice} strokeWidth={5} fill="none" strokeOpacity={0.7} />
      <circle cx={470} cy={872} r={24} fill={C.mint} opacity={0.55 + out * 0.45} filter={out > 0.1 ? 'url(#cg)' : undefined} />
      {/* signal */}
      {seg(tIn, inp, '#fff')}
      {seg(tInt, inter, '#fff')}
      {seg(tOut, out, C.mint, 14)}
      {seg(tUp, up, C.cyan, 8)}
      {dot(tIn, inp, '#fff')}
      {dot(tOut, out, C.mint)}
      {dot(tUp, up, C.cyan)}
      {/* shortcut U-turn arrow */}
      {short > 0 && (
        <g opacity={short}>
          <path d="M330 500 Q560 470 600 720 Q610 930 330 1080" stroke={C.mint} strokeWidth={10} fill="none" strokeDasharray="22 16" strokeDashoffset={-f * 3} filter="url(#cg)" />
          <path d="M350 1050 L320 1088 L372 1094" stroke={C.mint} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {up > 0 && <circle cx={700} cy={900} r={40 * up} fill={C.cyan} opacity={0.4} filter="url(#cb)" />}
    </svg>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = () => {
  const f = useCurrentFrame();
  const jerk = lerp(f, [5, 15], [0, 1], inOut);
  const hurt = W_('hook', 'hurt');
  const cam = mix(HOOKC, {...HOOKC, fx: 700, fy: 820, s: 1.4}, lerp(f, [6, 40], [0, 1]));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><World f={f} p={jerk} xray={0.15} heat={1} sens={lerp(f, [0, 6], [0, 1])} /></Focus>
      {/* motion streak of the pull */}
      <AbsoluteFill style={{opacity: lerp(f, [6, 10], [0, 0.6]) * lerp(f, [14, 22], [1, 0])}}>
        <svg width={W} height={H}><path d="M780 820 Q620 700 520 560" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeOpacity={0.5} /></svg>
      </AbsoluteFill>
      <Stamp text="PAIN: NOT YET" at={hurt - 6} x={120} y={1140} color={C.coral} size={58} rot={-5} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hand = W_('gap', 'hand'), burn = W_('gap', 'burn'), who = W_('gap', 'who');
  const rew = lerp(f, [0, 14], [1, 0], inOut); // rewind: arm back on the pan
  const pull = lerp(f, [hand + 4, burn], [0, 1], inOut);
  const cam = mix({...HOOKC, fx: 700, fy: 820, s: 1.4}, WIDE, pull);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <Focus {...cam}><World f={f} p={rew} xray={lerp(f, [hand, burn], [0.15, 1])} heat={lerp(f, [burn - 4, burn + 6], [0.7, 1.2])} ask={lerp(f, [who, who + 6], [0, 1])} brain={lerp(f, [who, who + 8], [0.3, 0.8])} /></Focus>
      <Hud label="REWIND" value="SLOW-MO REPLAY" x={70} y={200} color={C.ice} delay={1} size={52} out={who - 4} />
      <Stamp text="WHO GAVE THE ORDER?" at={who + 4} x={120} y={210} color={C.coral} size={54} rot={-3} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Sensors: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const heat = W_('sensors', 'heat'), sen = W_('sensors', 'sensors'), fire = W_('sensors', 'fire'), arm = W_('sensors', 'arm'), spine = W_('sensors', 'spine');
  const cut = fire + 16; // from skin close-up to the arm
  const skinO = lerp(f, [cut - 4, cut + 4], [1, 0]);
  const travel = lerp(f, [cut, spine + 6], [0, 1], inOut);
  const A0 = armPose(0);
  const startC: CamT = {fx: A0.FT[0] - 30, fy: A0.FT[1], s: 2.6, cy: 820};
  const cam = mix(startC, NECK, travel);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      {f >= cut - 4 && (
        <AbsoluteFill style={{opacity: lerp(f, [cut - 4, cut + 4], [0, 1])}}>
          <Focus {...cam}><World f={f} p={0} xray={1} heat={1} sens={lerp(f, [cut, spine + 4], [0.02, 1])} /></Focus>
        </AbsoluteFill>
      )}
      {skinO > 0 && (
        <AbsoluteFill style={{opacity: skinO, scale: String(lerp(f, [0, cut], [1.08, 0.9]))}}>
          <Skin f={f} heat={lerp(f, [heat - 4, heat + 8], [0.3, 1])} fire={lerp(f, [fire - 2, fire + 3], [0, 1])} />
        </AbsoluteFill>
      )}
      {skinO > 0 && <Tag text="NOCICEPTORS" x={540} y={1300} px={470} py={650} color={C.cyan} at={sen - 2} out={cut - 6} size={44} />}
      {skinO > 0 && <Hud label="IN YOUR SKIN" value="HEAT & PAIN SENSORS" x={60} y={170} color={C.cyan} delay={sen - 2} size={50} out={cut - 6} />}
      <Hud label="SIGNAL" value="UP THE ARM NERVE" x={60} y={170} color={C.ice} delay={cut + 4} size={50} out={spine - 2} />
      <Stamp text="SPINAL CORD" at={spine} x={110} y={210} color={C.mint} size={54} rot={-4} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sc_ = W_('reveal', 'shortcut'), relay = W_('reveal', 'relay'), str = W_('reveal', 'straight'), nerves = W_('reveal', 'nerves');
  const zoom = lerp(f, [0, 14], [0.35, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <AbsoluteFill style={{scale: String(zoom * lerp(f, [14, d], [1, 1.05])), opacity: lerp(f, [0, 6], [0, 1])}}>
        <Cord f={f} inp={lerp(f, [2, sc_ + 2], [0, 1])} inter={lerp(f, [relay - 4, relay + 10], [0, 1])} out={lerp(f, [str - 2, nerves + 4], [0, 1])} short={lerp(f, [sc_ - 2, sc_ + 6], [0, 1]) * lerp(f, [relay + 4, relay + 14], [1, 0.25])} up={lerp(f, [relay, d], [0, 0.35])} />
      </AbsoluteFill>
      <Hud label="CROSS-SECTION" value="SPINAL CORD" x={60} y={150} color={C.ice} delay={2} size={48} out={sc_ - 2} />
      <Stamp text="SHORTCUT" at={sc_} x={90} y={170} color={C.mint} size={62} rot={-5} out={relay - 2} />
      <Tag text="RELAY NERVE (INTERNEURON)" x={560} y={250} px={475} py={780} color="#fff" at={relay} size={40} />
      <Tag text="MOTOR NERVE → ARM" x={560} y={1300} px={200} py={980} color={C.mint} at={nerves - 4} size={44} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Muscles: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bic = W_('muscles', 'biceps'), con = W_('muscles', 'contracts'), tri = W_('muscles', 'triceps'), rel = W_('muscles', 'relax'), pull = W_('muscles', 'pull');
  const p = lerp(f, [con, pull + 4], [0, 1], inOut);
  const A = armPose(p);
  const [bx, by] = toS(ARMC, ...A.bic), [tx, ty] = toS(ARMC, ...A.tri);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...mix(mix(WIDE, ARMC, lerp(f, [0, 12], [0, 1])), {...ARMC, s: 1.5}, lerp(f, [12, d], [0, 1]))}>
        <World f={f} p={p} xray={1} heat={0.9} mot={lerp(f, [0, bic], [0, 1])} inh={lerp(f, [tri - 12, tri + 2], [0, 1])} contract={lerp(f, [con - 2, con + 8], [0, 1])} relax={lerp(f, [rel - 4, rel + 6], [0, 1])} />
      </Focus>
      <Tag text="BICEPS: CONTRACT" x={600} y={230} px={bx} py={by} color={C.mint} at={con - 2} size={44} />
      <Tag text="TRICEPS: RELAX" x={560} y={1290} px={tx} py={ty} color={C.ice} at={rel - 4} size={44} />
      <Stamp text="HAND OFF THE PAN" at={pull - 4} x={470} y={1170} color={C.coral} size={48} rot={-3} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const NoBrain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = W_('nobrain', 'thinking'), dec = W_('nobrain', 'decision'), br = W_('nobrain', 'brain');
  const [hx, hy] = toS(WIDE, ...BRAIN);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...mix(ARMC, WIDE, lerp(f, [0, 14], [0, 1], inOut))}><World f={f} p={1} xray={1} heat={0.8} loop={lerp(f, [th - 4, th + 8], [0, 1])} brainGrey={lerp(f, [dec - 2, dec + 4], [0, 1])} brain={0.15} /></Focus>
      <Stamp text="SPINAL REFLEX" at={th - 2} x={560} y={1110} color={C.mint} size={52} rot={-4} />
      <Tag text="BRAIN: NOT ASKED" x={620} y={190} px={hx + 40} py={hy - 20} color="#cfe8ff" at={br - 4} size={44} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = W_('question', 'brain'), when = W_('question', 'when');
  const cam = mix(NECK, HEAD, lerp(f, [0, br + 6], [0, 1], inOut));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <Focus {...cam}><World f={f} p={1} xray={1} heat={0.6} up={lerp(f, [0, d + 10], [0, 0.82])} brain={lerp(f, [br - 4, br + 6], [0.2, 0.5])} /></Focus>
      <Hud label="SAME SIGNAL" value="STILL CLIMBING" x={60} y={170} color={C.cyan} delay={4} size={52} out={when - 4} />
      <div style={{position: 'absolute', right: 90, top: 150, fontFamily: sora, fontWeight: 800, fontSize: 210, color: C.coral, opacity: lerp(f, [when - 2, when + 4], [0, 1]), scale: String(lerp(f, [when - 2, when + 8], [1.6, 1])), textShadow: `0 0 40px ${C.coral}`}}>?</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gone = W_('payoff', 'gone'), then = W_('payoff', 'then'), pain = W_('payoff', 'pain');
  const cam = mix(HEAD, WIDE, lerp(f, [0, 16], [0, 1], inOut));
  const A = armPose(1);
  const [hx, hy] = toS(WIDE, ...A.FT);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><World f={f} p={1} xray={1} heat={0.6} up={lerp(f, [0, then], [0.82, 1.01])} brain={0.5} pain={lerp(f, [then, pain + 2], [0, 1])} /></Focus>
      <Tag text="HAND: ALREADY SAFE" x={700} y={1180} px={hx + 10} py={hy + 30} color={C.mint} at={gone - 6} size={42} />
      <Stamp text="NOW IT HURTS" at={pain - 2} x={470} y={300} color={C.coral} size={60} rot={-5} />
      <Doctor at={2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sp = W_('loop', 'spine'), rep = W_('loop', 'brain', 0);
  const back = lerp(f, [rep + 14, d], [0, 1], inOut); // arm returns to the pan → frame 0
  const cam = mix(WIDE, HOOKC, back);
  const [bx, by] = toS(WIDE, ...BRAIN);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><World f={f} p={1 - back} xray={1 - back * 0.85} heat={0.6 + back * 0.4} loop={lerp(f, [sp - 2, sp + 6], [0, 1]) * (1 - back)} brain={lerp(f, [rep - 2, rep + 6], [0.3, 0.9])} pain={lerp(f, [0, 12], [0.7, 0.2])} /></Focus>
      <Hud label="REFLEX" value="SPINE SAVED IT" x={60} y={1150} align="right" color={C.mint} delay={sp - 2} size={54} out={rep + 12} />
      <Tag text="BRAIN: GOT THE REPORT" x={640} y={420} px={bx + 40} py={by - 20} color={C.cyan} at={rep - 2} out={rep + 14} size={42} />
      <div style={{opacity: 1 - back}}><Doctor at={-20} /></div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const ReflexVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, gap: Gap, sensors: Sensors, reveal: Reveal, muscles: Muscles, nobrain: NoBrain, question: Question, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1440} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['hurt', 'burn', 'order', 'sensors', 'spine', 'shortcut', 'relay', 'biceps', 'triceps', 'relax', 'thinking', 'brain', 'gone', 'pain', 'saved', 'report']} emphColor={C.mint}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const reflexFrames = Math.ceil(timing.duration * FPS);
