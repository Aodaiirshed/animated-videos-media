import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/wonderhic_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', air: '#bff6ff', amber: '#ffd27a', lung: '#2a7ea0', stom: '#ff9aa8', fold: '#f3e9ff'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- shared pieces (Bg / Focus / Tag / Callout pattern from the WonderSynapse kit) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #17577a 0%, ${C.ink} 45%, ${C.bg} 85%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode; shake?: number}> = ({fx, fy, s, cx = 540, cy = 820, children, shake = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1400, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy - shake * 14}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 820) + c.s * (y - c.fy)];

const Tag: React.FC<{x: number; y: number; color: string; text: string; o: number; size?: number}> = ({x, y, color, text, o, size = 46}) => (
  <div style={{position: 'absolute', left: x, top: y - 34, opacity: o, scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '6px 18px', border: `4px solid ${color}`, borderRadius: 14, background: 'rgba(6,18,31,0.82)', boxShadow: `0 0 22px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>
);

const Callout: React.FC<{p: number[]; lx: number; ly: number; text: string; color: string; o: number; size?: number; right?: boolean}> = ({p, lx, ly, text, color, o, size = 40, right = false}) => (
  <>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
      <circle cx={p[0]} cy={p[1]} r={10} fill={color} />
      <circle cx={p[0]} cy={p[1]} r={20} fill="none" stroke={color} strokeWidth={3} />
      <polyline points={`${p[0]},${p[1]} ${lx},${ly} ${lx + (right ? -60 : 60)},${ly}`} fill="none" stroke={color} strokeWidth={3} />
    </svg>
    <div style={{position: 'absolute', [right ? 'right' : 'left']: right ? W - lx + 70 : lx + 70, top: ly - size * 0.75, opacity: o, fontFamily: sora, fontWeight: 800, fontSize: size, letterSpacing: 2, color, textShadow: `0 0 18px ${color}, 0 2px 0 #000`, whiteSpace: 'nowrap'}}>{text}</div>
  </>
);

const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 150, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', padding: '14px 10px', borderRadius: 18, background: 'rgba(6,18,31,0.85)', border: `2px solid ${C.cyan}`, opacity: o}}>
    Hiccups lasting over 2 days? Talk to a doctor.
  </div>
);

const Burst: React.FC<{f: number; at: number; p: number[]; color?: string; big?: boolean}> = ({f, at, p, color = C.coral, big = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {[0, 4, 8].map((k) => {
      const q = interpolate(f, [at + k, at + k + 16], [0, 1], clamp);
      return q > 0 && q < 1 ? <circle key={k} cx={p[0]} cy={p[1]} r={20 + q * (big ? 280 : 170)} fill="none" stroke={k ? color : '#fff'} strokeWidth={12 * (1 - q)} opacity={1 - q} /> : null;
    })}
  </svg>
);

/* the "HIC!" stamp that pops out of the mouth */
const HicStamp: React.FC<{f: number; at: number; x: number; y: number; size?: number; until?: number}> = ({f, at, x, y, size = 150, until = 1e9}) => {
  const q = f >= until ? 0 : interpolate(f, [at - 1, at + 3, at + 26, at + 34], [0, 1, 1, 0], clamp);
  if (q <= 0) return null;
  const s = interpolate(f, [at - 1, at + 6], [1.8, 1], {...clamp});
  return <div style={{position: 'absolute', left: x, top: y, opacity: q, scale: String(s), rotate: '-8deg', fontFamily: sora, fontWeight: 900, fontSize: size, color: C.coral, textShadow: `0 0 40px ${C.coral}, 0 6px 0 #000`, whiteSpace: 'nowrap'}}>HIC!</div>;
};

/* ---------- the anatomy: side (sagittal) view, person faces RIGHT ---------- */
const BODY = 'M470 70 C570 66 628 120 634 180 L668 244 L640 258 L642 288 L652 300 L638 314 L640 336 C630 362 604 372 576 376 L572 430 C650 452 712 490 724 570 L742 900 C746 1000 734 1110 708 1240 L330 1240 C304 1110 292 1000 296 900 L304 570 C312 490 352 452 412 432 L404 362 C344 342 320 290 320 230 C320 130 380 72 470 70 Z';
const AIRWAY = 'M640 300 C600 300 566 306 548 330 L540 410 L534 560';
const VAGUS = 'M432 318 C452 380 478 430 492 520 C500 620 520 760 560 850 C580 890 590 910 600 930';
const PHRENIC = 'M420 330 C440 400 452 470 452 560 C452 660 448 740 446 810';
const VAGUS_UP = 'M600 930 C590 910 580 890 560 850 C520 760 500 620 492 520 C478 430 452 380 432 318';

type BodyP = {f: number; jerk?: number; glottis?: number; inflow?: number; wall?: number; lungs?: number; dia?: number; vagus?: number; phrenic?: number; stretch?: number; fizz?: number; nerves?: number; folds?: number; brain?: number};
const Body: React.FC<BodyP> = ({f, jerk = 0, glottis = 1, inflow = 0, wall = 0, lungs = 0.5, dia = 0, vagus = 0, phrenic = 0, stretch = 0, fizz = 0, nerves = 0, folds = 0.7, brain = 0.5}) => {
  // diaphragm dome: peak moves DOWN as it contracts (jerk 0..1)
  const py = 770 + jerk * 70;
  const DIA = `M300 ${880 + jerk * 10} C380 ${py - 10} 640 ${py - 10} 736 ${870 + jerk * 10}`;
  const lr = 1 + jerk * 0.06 + inflow * 0.02;
  const gw = 2 + glottis * 14; // airway opening at the vocal cords
  const sx = 1 + stretch * 0.35;
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="hg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <radialGradient id="bd" cx="55%" cy="40%" r="70%"><stop offset="0%" stopColor="#2a7fa3" stopOpacity={0.4} /><stop offset="100%" stopColor="#0b2a3a" stopOpacity={0.2} /></radialGradient>
        <radialGradient id="lg" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#4fc4ea" stopOpacity={0.55} /><stop offset="100%" stopColor={C.lung} stopOpacity={0.25} /></radialGradient>
      </defs>
      {/* transparent body */}
      <path d={BODY} fill="url(#bd)" stroke={C.cyan} strokeWidth={5} filter="url(#hg)" />
      {/* eye + brow + ear (profile cues) */}
      <path d="M560 196 Q584 186 604 196" stroke={C.cyan} strokeWidth={4} fill="none" opacity={0.7} />
      <ellipse cx={584} cy={214} rx={12} ry={8} fill={C.bone} opacity={0.9} />
      <path d="M420 200 C396 196 388 236 396 260 C404 282 424 286 432 270" stroke={C.cyan} strokeWidth={4} fill="#123b50" opacity={0.8} />
      {/* brain + brainstem (faint) */}
      <path d="M380 210 C380 120 520 100 580 150 C610 180 600 230 560 250 C520 268 470 262 440 280 C420 290 392 260 380 210 Z" fill="#1d5d78" opacity={0.35 * brain + 0.1} stroke={C.cyan} strokeWidth={2} />
      <path d="M440 276 C440 300 432 316 432 330" stroke={C.cyan} strokeWidth={14} strokeLinecap="round" opacity={0.25 + brain * 0.4} />
      {/* lungs (side view, one lung shape) */}
      <g style={{transformOrigin: '510px 690px', scale: String(lr)}}>
        <path d="M520 540 C430 540 360 600 352 700 C346 780 360 840 380 858 C450 846 560 846 690 856 C704 790 700 700 660 620 C630 570 580 540 520 540 Z" fill="url(#lg)" stroke={C.cyan} strokeWidth={3} opacity={0.45 + lungs * 0.55} />
      </g>
      {/* airway: mouth -> throat -> windpipe */}
      <path d={AIRWAY} stroke="#0a3550" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={AIRWAY} stroke={C.air} strokeWidth={3} fill="none" opacity={0.5} />
      {/* larynx + vocal cords (side view): two lips closing across the airway */}
      <g>
        <rect x={516} y={388} width={50} height={46} rx={12} fill="none" stroke={C.bone} strokeWidth={4} opacity={0.6} />
        <path d={`M522 410 L${541 - gw / 2} 410`} stroke={C.fold} strokeWidth={10} strokeLinecap="round" opacity={folds} filter="url(#hg)" />
        <path d={`M560 410 L${541 + gw / 2} 410`} stroke={C.fold} strokeWidth={10} strokeLinecap="round" opacity={folds} filter="url(#hg)" />
      </g>
      {/* air flowing in (down the airway) and piling up at the shut cords */}
      {inflow > 0 && new Array(12).fill(0).map((_, i) => {
        const p = ((f / 16) + i / 12) % 1;
        const stopAt = wall > 0 ? 0.42 : 1.0;
        const q = Math.min(p, stopAt + (p - stopAt) * (1 - wall));
        const pts = [[640, 300], [570, 306], [548, 330], [540, 410], [534, 560]];
        const seg = q * 4; const k = Math.min(3, Math.floor(seg)); const t = seg - k;
        const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t + Math.sin(i * 3) * 6 * (1 - wall);
        const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t - (wall > 0 && q >= stopAt - 0.01 ? (i % 4) * 7 : 0);
        return <circle key={i} cx={x} cy={y} r={6} fill={C.air} opacity={inflow * (0.5 + 0.5 * Math.sin(p * Math.PI))} filter="url(#hg)" />;
      })}
      {/* stomach (below the diaphragm, front) */}
      <g style={{transformOrigin: '600px 960px', scale: `${sx} ${1 + stretch * 0.25}`}}>
        <path d="M560 900 C620 880 690 900 700 960 C708 1020 660 1060 600 1050 C560 1044 540 1020 548 990 C556 960 520 930 560 900 Z" fill={stretch > 0 ? '#5a2a3a' : '#3a2a3a'} stroke={C.stom} strokeWidth={4} opacity={0.85} />
        {fizz > 0 && new Array(14).fill(0).map((_, i) => {
          const r = (k: string) => random(`fz-${i}-${k}`);
          const yy = 1040 - ((f * (1.2 + r('s')) + r('y') * 120) % 120);
          return <circle key={i} cx={566 + r('x') * 120} cy={yy} r={3 + r('r') * 5} fill="none" stroke={C.air} strokeWidth={2} opacity={fizz * 0.9} />;
        })}
      </g>
      {/* diaphragm */}
      <path d={DIA} stroke={dia > 0 ? C.coral : '#d98a8a'} strokeWidth={14 + dia * 6} fill="none" strokeLinecap="round" opacity={0.6 + dia * 0.4} filter={dia > 0.2 ? 'url(#hg)' : undefined} />
      {/* nerves */}
      <path d={VAGUS} stroke={C.mint} strokeWidth={4} fill="none" opacity={nerves * 0.55} />
      <path d={PHRENIC} stroke={C.amber} strokeWidth={4} fill="none" opacity={nerves * 0.55} />
      {vagus > 0 && <path d={VAGUS_UP} stroke={C.mint} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${vagus} 1`} filter="url(#hg)" />}
      {phrenic > 0 && <path d={PHRENIC} stroke={C.amber} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${phrenic} 1`} filter="url(#hg)" />}
    </svg>
  );
};

/* glottis seen from above (inset): two vocal folds in a V */
const GlottisInset: React.FC<{open: number; o: number; x?: number; y?: number; r?: number; f: number; label?: boolean}> = ({open, o, x = 760, y = 440, r = 210, f, label = true}) => {
  const a = 4 + open * 20; // half-angle of the V in degrees
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, scale: String(0.8 + 0.2 * o)}}>
      <svg width={2 * r} height={2 * r} style={{overflow: 'visible'}}>
        <circle cx={r} cy={r} r={r - 4} fill="#3b1626" stroke={C.cyan} strokeWidth={5} />
        <circle cx={r} cy={r} r={r - 4} fill="none" stroke={C.cyan} strokeWidth={14} opacity={0.15} />
        {/* dark airway gap */}
        <path d={`M${r} ${r - r * 0.6} L${r - Math.tan((a * Math.PI) / 180) * r * 1.2} ${r + r * 0.6} L${r + Math.tan((a * Math.PI) / 180) * r * 1.2} ${r + r * 0.6} Z`} fill="#05070c" />
        {/* folds */}
        <g style={{transformOrigin: `${r}px ${r - r * 0.6}px`, rotate: `${a}deg`}}><rect x={r - 14} y={r - r * 0.6} width={22} height={r * 1.25} rx={11} fill={C.fold} /></g>
        <g style={{transformOrigin: `${r}px ${r - r * 0.6}px`, rotate: `${-a}deg`}}><rect x={r - 8} y={r - r * 0.6} width={22} height={r * 1.25} rx={11} fill={C.fold} /></g>
      </svg>
      {label && <div style={{position: 'absolute', top: 2 * r + 12, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 36, color: C.fold, letterSpacing: 2, textShadow: '0 2px 0 #000', whiteSpace: 'nowrap', marginLeft: -100, width: 2 * r + 200}}>VOCAL CORDS · TOP VIEW</div>}
    </div>
  );
};

/* a periodic hiccup: returns 0..1 jerk pulse around frame `at` */
const pulse = (f: number, at: number) => interpolate(f, [at - 3, at, at + 10], [0, 1, 0], clamp);

/* ---------- scenes ---------- */
const WIDE: Cam = {fx: 520, fy: 560, s: 1.25};

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hic = wf('hook', 'hic');
  // frame 0 = a hiccup already happening; second hiccup on the spoken "hic"
  const j = Math.max(pulse(f, 2), pulse(f, hic));
  const cam: Cam = {fx: lerp(f, [0, d], [600, 600], inOut), fy: lerp(f, [0, d], [420, 400], inOut), s: lerp(f, [0, d], [1.45, 1.6], inOut)};
  const g = 1 - Math.max(interpolate(f, [0, 3, 8], [0, 1, 0], clamp), interpolate(f, [hic, hic + 3, hic + 9], [0, 1, 0], clamp));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam} shake={j}><Body f={f} jerk={j} dia={j} glottis={g} inflow={0.6} lungs={0.6} /></Focus>
      <Burst f={f} at={hic} p={toS(cam, 650, 300)} />
      <HicStamp f={f} at={-3} x={670} y={560} size={115} until={hic - 1} />
      <HicStamp f={f} at={hic} x={670} y={560} size={115} />
      <Tag x={70} y={1300} color={C.stom} text="STOMACH?" o={lerp(f, [hic + 6, hic + 14], [0, 1])} size={46} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vc = wf('reveal', 'vocal'), sl = wf('reveal', 'slamming');
  const cam: Cam = {fx: lerp(f, [0, vc + 6], [540, 545], inOut), fy: lerp(f, [0, vc + 6], [400, 410], inOut), s: lerp(f, [0, vc + 6, d], [1.6, 3.2, 3.4], inOut)};
  const shut = interpolate(f, [sl, sl + 4], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><Body f={f} glottis={shut} folds={1} inflow={0.4} brain={0.2} /></Focus>
      <Tag x={70} y={300} color={C.coral} text="✕ STOMACH" o={lerp(f, [0, 6, vc - 4, vc], [1, 1, 1, 0])} size={50} />
      <Callout p={toS(cam, 541, 410)} lx={700} ly={1240} right text="VOCAL CORDS" color={C.fold} o={lerp(f, [vc - 2, vc + 6], [0, 1])} size={50} />
      <GlottisInset f={f} open={shut} o={lerp(f, [vc, vc + 8], [0, 1])} x={760} y={430} r={190} label={false} />
      <Burst f={f} at={sl + 3} p={[760, 430]} color={C.fold} />
      <Tag x={70} y={300} color={C.fold} text="SLAM" o={lerp(f, [sl + 2, sl + 6], [0, 1])} size={64} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Diaphragm: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const di = wf('diaphragm', 'diaphragm'), dome = wf('diaphragm', 'dome'), lungs = wf('diaphragm', 'lungs');
  const jerks = wf('diaphragm', 'jerks'), gulp = wf('diaphragm', 'gulp');
  // camera travels down the body from throat to diaphragm, then pulls wide on "gulp"
  const cam: Cam = {fx: lerp(f, [0, di + 8, lungs, gulp], [540, 520, 520, 530], inOut), fy: lerp(f, [0, di + 8, lungs, gulp], [420, 820, 720, 560], inOut), s: lerp(f, [0, di + 8, lungs, gulp], [3.0, 2.0, 1.6, 1.3], inOut)};
  const j = interpolate(f, [jerks - 2, jerks + 3], [0, 1], clamp) * interpolate(f, [gulp + 20, gulp + 40], [1, 0.3], clamp);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam} shake={pulse(f, jerks + 1) * 0.6}>
        <Body f={f} dia={lerp(f, [di - 4, di + 4], [0, 1])} lungs={lerp(f, [lungs - 4, lungs + 6], [0.3, 1])} jerk={j} inflow={lerp(f, [gulp - 6, gulp + 4], [0, 1])} glottis={1} />
      </Focus>
      <Callout p={toS(cam, 518, 772 + j * 70)} lx={120} ly={1310} text="DIAPHRAGM" color={C.coral} o={lerp(f, [di - 2, di + 6, jerks + 10, jerks + 16], [0, 1, 1, 0])} size={54} />
      <Tag x={110} y={300} color={C.coral} text="DOME OF MUSCLE" o={lerp(f, [dome - 2, dome + 6, lungs + 4, lungs + 10], [0, 1, 1, 0])} size={50} />
      <Callout p={toS(cam, 520, 640)} lx={960} ly={300} right text="LUNGS" color={C.cyan} o={lerp(f, [lungs - 2, lungs + 6, jerks - 2, jerks + 4], [0, 1, 1, 0])} size={50} />
      <Tag x={70} y={300} color={C.coral} text="JERKS DOWN ↓" o={lerp(f, [jerks - 1, jerks + 4, gulp - 6, gulp], [0, 1, 1, 0])} size={56} />
      <Tag x={70} y={300} color={C.air} text="AIR RUSHES IN" o={lerp(f, [gulp - 2, gulp + 6], [0, 1])} size={52} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const split = wf('payoff', 'split'), gap = wf('payoff', 'gap'), snaps = wf('payoff', 'snaps');
  const wall = wf('payoff', 'wall'), hic = wf('payoff', 'hic');
  const cam: Cam = {fx: lerp(f, [0, gap], [530, 541], inOut), fy: lerp(f, [0, gap], [560, 405], inOut), s: lerp(f, [0, gap, d], [1.3, 3.4, 3.6], inOut)};
  const open = interpolate(f, [snaps - 1, snaps + 3], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.fold} />
      <Focus {...cam} shake={pulse(f, hic) * 0.8}><Body f={f} glottis={open} folds={1} inflow={1} wall={interpolate(f, [snaps, snaps + 6], [0, 1], clamp)} lungs={0.8} jerk={lerp(f, [0, 10], [1, 0.6])} dia={0.6} /></Focus>
      <Tag x={70} y={300} color={C.cyan} text="A SPLIT SECOND LATER" o={lerp(f, [split - 2, split + 6, gap - 2, gap + 4], [0, 1, 1, 0])} size={50} />
      <GlottisInset f={f} open={open} o={lerp(f, [gap - 4, gap + 6], [0, 1])} x={540} y={400} r={200} />
      <Burst f={f} at={snaps + 2} p={[540, 400]} color={C.fold} />
      <Tag x={70} y={1250} color={C.air} text="AIR HITS A WALL" o={lerp(f, [wall - 4, wall + 4], [0, 1])} size={52} />
      <HicStamp f={f} at={hic} x={110} y={930} size={160} />
      <Burst f={f} at={hic} p={[540, 820]} big />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const reflex = wf('loop', 'reflex'), vagus = wf('loop', 'vagus'), chest = wf('loop', 'chest');
  const phrenic = wf('loop', 'phrenic'), fires = wf('loop', 'fires'), dia = wf('loop', 'diaphragm');
  const irr = wf('loop', 'irritation'), stom = wf('loop', 'stomach');
  const cam: Cam = {fx: lerp(f, [0, vagus, phrenic, d], [520, 520, 500, 500], inOut), fy: lerp(f, [0, vagus, phrenic, d], [560, 640, 600, 640], inOut), s: lerp(f, [0, vagus, d], [1.2, 1.3, 1.35], inOut)};
  const j = pulse(f, dia + 2);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam} shake={j * 0.6}>
        <Body f={f} nerves={lerp(f, [reflex - 6, reflex + 6], [0, 1])} vagus={lerp(f, [vagus - 2, chest + 6], [0, 1])} phrenic={lerp(f, [phrenic, fires + 8], [0, 1])} jerk={j} dia={j + 0.2} brain={lerp(f, [chest, chest + 10], [0.4, 1])} glottis={1 - j} />
      </Focus>
      <Tag x={70} y={300} color={C.mint} text="REFLEX LOOP" o={lerp(f, [reflex - 2, reflex + 6, vagus - 4, vagus], [0, 1, 1, 0])} size={56} />
      <Callout p={toS(cam, 500, 600)} lx={1040} ly={700} right text="VAGUS NERVE" color={C.mint} o={lerp(f, [vagus - 2, vagus + 6], [0, 1])} size={40} />
      <Tag x={70} y={300} color={C.coral} text="IRRITATION" o={lerp(f, [irr - 2, irr + 6, phrenic - 4, phrenic], [0, 1, 1, 0])} size={52} />
      <Burst f={f} at={irr + 2} p={toS(cam, 640, 930)} color={C.coral} />
      <Burst f={f} at={stom} p={toS(cam, 610, 960)} color={C.stom} />
      <Burst f={f} at={chest + 10} p={toS(cam, 436, 300)} color={C.mint} />
      <Callout p={toS(cam, 452, 640)} lx={120} ly={1260} text="PHRENIC NERVE" color={C.amber} o={lerp(f, [phrenic - 2, phrenic + 6], [0, 1])} size={46} />
      <Burst f={f} at={dia + 2} p={toS(cam, 518, 800)} color={C.amber} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Stomach: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const str = wf('stomach', 'stretched'), fast = wf('stomach', 'fast'), fizzy = wf('stomach', 'fizzy'), off = wf('stomach', 'off');
  const cam: Cam = {fx: lerp(f, [0, str + 6, off], [520, 610, 560], inOut), fy: lerp(f, [0, str + 6, off], [640, 930, 880], inOut), s: lerp(f, [0, str + 6, off], [1.35, 2.5, 2.1], inOut)};
  const j = pulse(f, off + 2);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.stom} />
      <Focus {...cam} shake={j * 0.6}><Body f={f} stretch={lerp(f, [str - 2, str + 12], [0, 1])} fizz={lerp(f, [fizzy - 4, fizzy + 4], [0, 1])} jerk={j} dia={0.3 + j} glottis={1 - j} /></Focus>
      <Tag x={70} y={300} color={C.stom} text="STRETCHED STOMACH" o={lerp(f, [str - 2, str + 6, fast - 4, fast], [0, 1, 1, 0])} size={50} />
      <Tag x={70} y={300} color={C.air} text="EATING FAST · FIZZY DRINKS" o={lerp(f, [fast - 2, fast + 6, off - 4, off], [0, 1, 1, 0])} size={44} />
      <HicStamp f={f} at={off + 2} x={300} y={300} size={140} />
      <Burst f={f} at={off + 2} p={toS(cam, 518, 790)} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* womb: stylised curled fetus in the amniotic sac, small hiccup jolts */
const Womb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const early = wf('womb', 'early'), babies = wf('womb', 'babies'), womb = wf('womb', 'womb'), breath = wf('womb', 'breath');
  const what = wf('womb', 'what'), sci = wf('womb', 'scientists');
  const hics = [babies + 6, babies + 30, womb + 22, breath + 14];
  const j = Math.max(...hics.map((h) => pulse(f, h)));
  const s = lerp(f, [0, d], [1.15, 1.35], inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #3a2440 0%, #1a1530 45%, ${C.bg} 85%)`}} />
      <AbsoluteFill style={{scale: String(s), opacity: lerp(f, [0, 8], [0, 1])}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <filter id="wg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <radialGradient id="sac" cx="50%" cy="45%" r="55%"><stop offset="0%" stopColor="#ff9aa8" stopOpacity={0.25} /><stop offset="100%" stopColor="#ff6b6b" stopOpacity={0.05} /></radialGradient>
          </defs>
          <ellipse cx={540} cy={820} rx={360} ry={430} fill="url(#sac)" stroke={C.stom} strokeWidth={5} opacity={0.9} filter="url(#wg)" />
          {/* umbilical cord */}
          <path d="M520 860 C430 980 600 1060 520 1200 C480 1260 500 1300 540 1250" stroke={C.coral} strokeWidth={14} fill="none" opacity={0.7} />
          <g style={{transformOrigin: '540px 820px', translate: `0 ${-j * 16}px`}}>
            {/* curled fetus: head, back, knees */}
            <circle cx={600} cy={620} r={120} fill="#2b6f8d" stroke={C.cyan} strokeWidth={5} opacity={0.9} />
            <path d="M500 640 C400 720 400 900 470 990 C540 1070 660 1050 690 960 C710 900 660 860 640 820 C620 780 640 740 660 720" fill="#2b6f8d" stroke={C.cyan} strokeWidth={5} opacity={0.9} />
            <path d="M650 900 C620 960 560 980 520 960" stroke={C.cyan} strokeWidth={5} fill="none" opacity={0.8} />
            <path d="M640 760 C600 800 580 840 600 870" stroke={C.cyan} strokeWidth={5} fill="none" opacity={0.8} />
            <path d="M640 640 Q660 650 676 640" stroke={C.bone} strokeWidth={4} fill="none" opacity={0.8} />
            {/* tiny diaphragm glow on each hiccup */}
            <path d="M500 800 Q580 760 660 800" stroke={C.coral} strokeWidth={8} fill="none" opacity={0.3 + j * 0.7} filter="url(#wg)" />
          </g>
          {/* ripple rings on each hiccup */}
          {hics.map((h, k) => {
            const q = interpolate(f, [h, h + 20], [0, 1], clamp);
            return q > 0 && q < 1 ? <ellipse key={k} cx={540} cy={820} rx={200 + q * 180} ry={240 + q * 200} fill="none" stroke={C.stom} strokeWidth={8 * (1 - q)} opacity={1 - q} /> : null;
          })}
        </svg>
      </AbsoluteFill>
      <Particles8 f={f} />
      <Tag x={70} y={300} color={C.stom} text="IN THE WOMB" o={lerp(f, [babies - 2, babies + 6, breath - 8, breath - 4], [0, 1, 1, 0])} size={52} />
      <Tag x={70} y={300} color={C.cyan} text="BEFORE THE FIRST BREATH" o={lerp(f, [breath - 4, breath + 4, what - 4, what], [0, 1, 1, 0])} size={44} />
      <div style={{position: 'absolute', left: 760, right: 0, top: 380, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 220, color: C.cyan, textShadow: `0 0 40px ${C.cyan}, 0 6px 0 #000`, opacity: lerp(f, [what - 2, what + 4], [0, 1]), scale: String(lerp(f, [what - 2, what + 8], [1.6, 1]))}}>?</div>
      <Tag x={190} y={1250} color={C.mint} text="PURPOSE: STILL UNKNOWN" o={lerp(f, [sci - 2, sci + 6], [0, 1])} size={48} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
const Particles8: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
    {new Array(30).fill(0).map((_, i) => {
      const r = (k: string) => random(`wp-${i}-${k}`);
      const y = ((r('y') * H - f * (0.4 + r('s'))) % H + H) % H;
      return <circle key={i} cx={r('x') * W + Math.sin(f / 30 + i) * 10} cy={y} r={2 + r('r') * 4} fill={C.stom} opacity={0.25 + 0.25 * Math.sin(f / 12 + i)} />;
    })}
  </svg>
);

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hic = wf('end', 'hic'), throat = wf('end', 'throat'), sl = wf('end', 'slamming'), door = wf('end', 'door');
  // callback to frame 0: the same profile, now with the vocal cords lit
  const cam: Cam = {fx: lerp(f, [0, throat, d], [600, 560, 560], inOut), fy: lerp(f, [0, throat], [420, 405], inOut), s: lerp(f, [0, throat, d], [1.45, 1.9, 2.1], inOut)};
  const j = pulse(f, hic);
  const shut = 1 - Math.max(interpolate(f, [hic, hic + 3, hic + 9], [0, 1, 0], clamp), interpolate(f, [sl, sl + 3], [0, 1], clamp));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam} shake={j}><Body f={f} jerk={j} dia={j} glottis={shut} folds={1} inflow={0.8} wall={interpolate(f, [sl, sl + 6], [0, 1], clamp)} lungs={0.6} /></Focus>
      <HicStamp f={f} at={hic} x={670} y={560} size={115} />
      <Callout p={toS(cam, 541, 410)} lx={110} ly={1250} text="THE DOOR: VOCAL CORDS" color={C.fold} o={lerp(f, [throat - 2, throat + 6], [0, 1])} size={44} />
      <Burst f={f} at={sl + 3} p={toS(cam, 541, 410)} color={C.fold} />
      <Doctor o={1} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [door, door + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const HicVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} xfade={6} map={{hook: Hook, reveal: Reveal, diaphragm: Diaphragm, payoff: Payoff, loop: Loop, stomach: Stomach, womb: Womb, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['hic', 'stomach', 'vocal', 'cords', 'slamming', 'diaphragm', 'dome', 'lungs', 'jerks', 'air', 'snaps', 'closed', 'wall', 'reflex', 'loop', 'vagus', 'phrenic', 'stretched', 'fizzy', 'womb', 'hiccup', 'breath', 'sure', 'throat', 'door']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const hicFrames = Math.ceil((timing.duration + 0.6) * FPS);
