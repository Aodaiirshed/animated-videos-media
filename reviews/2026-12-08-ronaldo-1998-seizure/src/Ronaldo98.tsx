import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Ronaldo98_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#07080a', gold: '#f2c14e', paper: '#e9dfc8', red: '#d6342c', ink: '#151210', white: '#e8e8ee', chalk: '#e9efe6'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
/* ---------- environment ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number}> = ({f, flash = false, warm = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#020409" /><stop offset="100%" stopColor="#15243a" /></linearGradient>
      <radialGradient id="flood"><stop offset="0%" stopColor="#fff6dc" /><stop offset="40%" stopColor="#ffe9a8" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient>
      <linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0f522a" /><stop offset="100%" stopColor="#061c0d" /></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.22} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky)" />
    {[150, 930].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 140 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#beam)" opacity={0.6 * warm} />
        <circle cx={x} cy={140} r={240} fill="url(#flood)" opacity={0.5 * warm} />
        <rect x={x - 60} y={115} width={120} height={50} fill="#fffbe8" opacity={0.95} rx={6} />
      </g>
    ))}
    <path d="M0 640 L1080 640 L1080 960 L0 960 Z" fill="#0c1626" />
    {new Array(260).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('cx' + i) * 20, y = 665 + Math.floor(i / 29) * 32 + random('cy' + i) * 10;
      const fl = flash && random('fl' + i + Math.floor(f / 3)) > 0.97;
      const bob = Math.sin(f / 5 + i) * (flash ? 4 : 1);
      return <circle key={i} cx={x} cy={y + bob} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#2a3b58' : '#8a7440'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 960 L1280 960 L1080 1920 L0 1920 Z" fill="url(#pitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 960 L${-400 + i * 380} 1920`} stroke="#13632f" strokeWidth={60} opacity={0.22} />)}
    <path d="M60 1370 L1020 1370" stroke={C.chalk} strokeWidth={4} opacity={0.35} />
  </svg>
);

/** Side-on goal frame with net. */
const Goal: React.FC<{x: number; flip?: boolean; ripple?: number; f: number}> = ({x, flip = false, ripple = 0, f}) => {
  const w = 230, top = 1110, base = 1370, d = flip ? -1 : 1;
  const wob = (i: number) => Math.sin(f * 1.3 + i) * 10 * ripple;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <g opacity={0.95}>
        {[...Array(9)].map((_, i) => <line key={i} x1={x + d * (i * w / 8) + wob(i)} y1={top + 20} x2={x + d * (i * w / 8) * 0.9 + wob(i + 2)} y2={base} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
        {[...Array(6)].map((_, i) => <line key={'h' + i} x1={x} y1={top + 20 + i * 48} x2={x + d * w} y2={top + 20 + i * 48 + wob(i)} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
        <path d={`M${x + d * w} ${base} L${x + d * w} ${top} L${x} ${top}`} stroke="#f4f4f4" strokeWidth={12} fill="none" />
        <line x1={x + d * w} y1={top} x2={x + d * (w + 60)} y2={top + 40} stroke="#cfcfcf" strokeWidth={6} />
        <line x1={x} y1={top} x2={x} y2={base} stroke="#cfcfcf" strokeWidth={6} opacity={0.6} />
      </g>
    </svg>
  );
};

type Pose = {lean?: number; hips: [number, number]; knees: [number, number]; sh: [number, number]; el: [number, number]};
const runPose = (p: number, amp = 1): Pose => ({
  lean: 10 * amp,
  hips: [32 * amp * Math.sin(p), 32 * amp * Math.sin(p + Math.PI)],
  knees: [15 + 70 * amp * Math.max(0, Math.sin(p - 1.4)), 15 + 70 * amp * Math.max(0, Math.sin(p + Math.PI - 1.4))],
  sh: [-38 * amp * Math.sin(p), -38 * amp * Math.sin(p + Math.PI)],
  el: [80, 80],
});
const standPose = (f: number): Pose => ({lean: 2 + Math.sin(f / 18) * 1.5, hips: [4, -4], knees: [6, 6], sh: [8 + Math.sin(f / 20) * 3, -6], el: [20, 25]});
const kickPose = (t: number): Pose => ({
  lean: interpolate(t, [0, 0.5, 1], [16, -12, -4], clamp),
  hips: [interpolate(t, [0, 0.45, 1], [-45, 70, 40], clamp), -8],
  knees: [interpolate(t, [0, 0.45, 1], [95, 10, 20], clamp), 18],
  sh: [interpolate(t, [0, 1], [-30, 50], clamp), interpolate(t, [0, 1], [40, -60], clamp)],
  el: [30, 30],
});
const celebPose = (f: number): Pose => ({...runPose(f / 2.5, 0.8), sh: [170 + Math.sin(f / 3) * 8, -170 - Math.sin(f / 3) * 8], el: [10, -10]});

/** Articulated backlit footballer (generic: no number, no badge). Faces +x unless dir=-1. Origin = feet on the ground. */
const Athlete: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; pose: Pose; shirt: string; label?: string; labelO?: number; ns?: boolean}> = ({x, y, s = 1, dir = 1, pose, shirt, label, labelO = 1, ns = false}) => {
  const th = 112, sn = 108, ua = 78, fa = 74, torso = 150;
  const rad = (a: number) => (a * Math.PI) / 180;
  const lean = rad(pose.lean ?? 0);
  const hip = {x: 0, y: -(th + sn)};
  const sh = {x: hip.x + Math.sin(lean) * torso, y: hip.y - Math.cos(lean) * torso};
  const limb = (o: {x: number; y: number}, a: number, k: number, l1: number, l2: number, back = true) => {
    const m = {x: o.x + Math.sin(rad(a)) * l1, y: o.y + Math.cos(rad(a)) * l1};
    const a2 = back ? a - k : a + k;
    const e = {x: m.x + Math.sin(rad(a2)) * l2, y: m.y + Math.cos(rad(a2)) * l2};
    return `M${o.x} ${o.y} L${m.x} ${m.y} L${e.x} ${e.y}`;
  };
  const legs = [0, 1].map((i) => limb(hip, pose.hips[i], pose.knees[i], th, sn, true));
  const arms = [0, 1].map((i) => limb(sh, pose.sh[i], pose.el[i], ua, fa, false));
  const rim = 'rgba(255,214,120,0.95)';
  const body = '#0b0b0d';
  const head = {x: sh.x + Math.sin(lean) * 52, y: sh.y - Math.cos(lean) * 52};
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      {!ns && <ellipse cx={x} cy={y + 6} rx={90 * s} ry={14 * s} fill="#000" opacity={0.45} />}
      <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} style={{filter: 'drop-shadow(0 0 18px rgba(255,214,120,0.4))'}}>
        {[...arms, ...legs].map((p, i) => <path key={'r' + i} d={p} stroke={rim} strokeWidth={i < 2 ? 34 : 42} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        {[arms[1], legs[1]].map((p, i) => <path key={'b' + i} d={p} stroke="#16161a" strokeWidth={i ? 36 : 28} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <path d={`M${hip.x - 34} ${hip.y + 8} L${sh.x - 46} ${sh.y + 6} Q${sh.x} ${sh.y - 14} ${sh.x + 46} ${sh.y + 6} L${hip.x + 34} ${hip.y + 8} Z`} fill={body} stroke={rim} strokeWidth={3} />
        <path d={`M${hip.x - 34} ${hip.y - 30} L${sh.x - 46} ${sh.y + 6} Q${sh.x} ${sh.y - 14} ${sh.x + 46} ${sh.y + 6} L${hip.x + 34} ${hip.y - 30} Z`} fill={shirt} opacity={0.32} />
        {[legs[0], arms[0]].map((p, i) => <path key={'f' + i} d={p} stroke={body} strokeWidth={i ? 28 : 36} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <path d={arms[0]} stroke={shirt} strokeWidth={28} strokeDasharray="40 400" strokeLinecap="round" fill="none" opacity={0.35} />
        <circle cx={head.x} cy={head.y} r={34} fill={body} stroke={rim} strokeWidth={3} />
      </g>
      {label && <text x={x} y={y - 560 * s} textAnchor="middle" fontFamily="Bebas" fontSize={46} fill={shirt} opacity={labelO} letterSpacing={3} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 8}}>{label}</text>}
    </svg>
  );
};

const Ball: React.FC<{x: number; y: number; r?: number; glow?: string}> = ({x, y, r = 20, glow}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <circle cx={x} cy={y} r={r} fill="#fff" style={{filter: `drop-shadow(0 0 ${glow ? 30 : 8}px ${glow ?? 'rgba(255,255,255,0.6)'})`}} />
    <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
  </svg>
);

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.35)' : 'none'}}>{text}</div>
);

const Board: React.FC<{h?: string; aw?: string; a: number; b: number; clock: string; sub?: string; f: number; flipF?: number; y?: number; scale?: number; fs?: number}> = ({h = 'CARLISLE', aw = 'PLYMOUTH', a, b, clock, sub, f, flipF = -99, y = 210, scale = 1, fs = 84}) => {
  const fl = lerp(f, [flipF, flipF + 8], [0, 1]);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', scale: String(scale)}}>
      <div style={{background: 'rgba(4,5,8,0.88)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', fontFamily: 'Oswald', color: '#fff', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
        <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center'}}>
          <span>{h}</span>
          <span style={{color: C.gold, display: 'inline-block', rotate: `${(1 - fl) * (flipF > 0 ? 90 : 0) * (f >= flipF ? 1 : 0)}deg`, minWidth: 130}}>{a}–{b}</span>
          <span>{aw}</span>
        </div>
        <div style={{fontSize: 34, letterSpacing: 6, color: C.gold, marginTop: 4}}>{clock}{sub ? <span style={{color: '#bbb'}}>{'  ·  ' + sub}</span> : null}</div>
      </div>
    </div>
  );
};


const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number; align?: 'left' | 'right'}> = ({text, x, y, color, inF, f, size = 44, align = 'left'}) => (
  <div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? x : undefined, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 6, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [align === 'left' ? -30 : 30, 0])}px 0px`, textShadow: '0 3px 14px #000'}}>{text}</div>
);
/** Rotate any full-frame child around a point (for dives / tilted heads). */
const Rot: React.FC<{x: number; y: number; deg: number; children: React.ReactNode}> = ({x, y, deg, children}) => (
  <AbsoluteFill style={{transformOrigin: `${x}px ${y}px`, rotate: `${deg}deg`}}>{children}</AbsoluteFill>
);
const Paper: React.FC<{top: number; kicker: string; head: string; sub?: string; f: number; inF: number; subF?: number; rot?: number; size?: number}> = ({top, kicker, head, sub, f, inF, subF = 9999, rot = -2, size = 112}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top, background: C.paper, padding: '16px 26px 18px', rotate: `${rot}deg`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', opacity: lerp(f, [inF - 6, inF + 2], [0, 1]), scale: String(lerp(f, [inF - 6, inF + 6], [1.4, 1]))}}>
    <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>{kicker}</div>
    <div style={{fontFamily: 'Bebas', fontSize: size, lineHeight: 1, color: C.ink, marginTop: 8}}>{head}</div>
    {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226', opacity: lerp(f, [subF - 4, subF + 4], [0, 1])}}>{sub}</div>}
  </div>
);

/* ---------- Ronaldo 1998 → 2002 ----------
 Identity: RONALDO = gold rim + Brazil-yellow tint (no number, no badge). France = blue, Germany = white, staff = cold grey.
 Geography: Brazil always attacks RIGHT; the goal they score in is on the right. */
const BRA = '#f2c94c', FRA = '#2b5fbf', GER = '#f4f4f4', COLD = '#8aa0b8';
const walkPose = (f: number, amp = 0.45): Pose => runPose(f / 4.5, amp);
const sitPose = (f: number): Pose => ({lean: 28 + Math.sin(f / 20) * 2, hips: [82, 78], knees: [86, 82], sh: [35, 25], el: [70, 80]});
const armsUp = (f: number): Pose => ({lean: -4, hips: [6, -6], knees: [8, 8], sh: [165 + Math.sin(f / 2) * 10, -165 - Math.sin(f / 2) * 10], el: [20, -20]});
const liftPose = (f: number): Pose => ({lean: -6, hips: [5, -5], knees: [6, 6], sh: [178, -178], el: [10, -10]});
const headerPose = (t: number): Pose => ({lean: interpolate(t, [0, 0.5, 1], [-20, 30, 10], clamp), hips: [-10, 20], knees: [60, 40], sh: [-60, 60], el: [40, 40]});

/** Hotel room: window with afternoon light, bed, clock; lying figure. */
const Room: React.FC<{f: number; shake?: number; light?: number}> = ({f, shake = 0, light = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff1c8" /><stop offset="100%" stopColor="#d9a750" /></linearGradient>
      <radialGradient id="wglow" cx="70%" cy="30%" r="70%"><stop offset="0%" stopColor="#ffd98a" stopOpacity={0.35 * light} /><stop offset="100%" stopColor="#ffd98a" stopOpacity={0} /></radialGradient></defs>
    <rect width={W} height={H} fill="#120e0b" />
    <rect x={0} y={0} width={W} height={1150} fill="#1d1712" />
    <rect x={600} y={260} width={380} height={560} fill="url(#win)" opacity={0.55 * light} />
    <path d="M600 260 L980 260 L980 820 L600 820 Z M790 260 L790 820 M600 540 L980 540" stroke="#2a1d12" strokeWidth={16} fill="none" />
    <path d={`M560 240 Q${600 + Math.sin(f / 14) * 10} 540 580 860 L540 860 L540 240 Z`} fill="#4a2a1e" />
    <path d={`M1020 240 Q${985 + Math.sin(f / 16) * 10} 540 1000 860 L1060 860 L1060 240 Z`} fill="#4a2a1e" />
    <rect width={W} height={H} fill="url(#wglow)" />
    <rect x={0} y={1150} width={W} height={770} fill="#2a1d14" />
    <g transform={`translate(${shake * Math.sin(f * 2.7) * 6},${shake * Math.cos(f * 3.1) * 4})`}>
      <rect x={60} y={1020} width={760} height={90} rx={20} fill="#e8e0d0" />
      <rect x={40} y={1100} width={800} height={150} rx={14} fill="#3a2a20" />
      <rect x={60} y={900} width={40} height={360} fill="#2a1d14" />
      <rect x={110} y={980} width={170} height={60} rx={24} fill="#f4efe6" />
    </g>
  </svg>
);
/** Lying figure: an Athlete rotated 90° on the bed. */
const Lying: React.FC<{f: number; shake: number}> = ({f, shake}) => (
  <Rot x={640} y={1000} deg={-90 + shake * Math.sin(f * 3.3) * 3}>
    <AbsoluteFill style={{translate: `${shake * Math.sin(f * 4.1) * 8}px 0px`}}>
      <Athlete ns x={640} y={1000} s={0.8} dir={1} pose={{lean: 0, hips: [6 + shake * 14 * Math.sin(f * 2.3), -6 - shake * 14 * Math.sin(f * 2.9)], knees: [10, 10], sh: [20 + shake * 30 * Math.sin(f * 3.7), -20 - shake * 30 * Math.sin(f * 3.1)], el: [30, 30]}} shirt={BRA} />
    </AbsoluteFill>
  </Rot>
);
const Clock: React.FC<{x: number; y: number; r?: number; h: number; m: number}> = ({x, y, r = 70, h, m}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <circle cx={x} cy={y} r={r} fill="#e9dfc8" stroke="#3a2a18" strokeWidth={8} />
    {[...Array(12)].map((_, i) => <line key={i} x1={x + Math.sin(i * Math.PI / 6) * r * 0.8} y1={y - Math.cos(i * Math.PI / 6) * r * 0.8} x2={x + Math.sin(i * Math.PI / 6) * r * 0.92} y2={y - Math.cos(i * Math.PI / 6) * r * 0.92} stroke="#3a2a18" strokeWidth={4} />)}
    <line x1={x} y1={y} x2={x + Math.sin((h % 12 + m / 60) * Math.PI / 6) * r * 0.5} y2={y - Math.cos((h % 12 + m / 60) * Math.PI / 6) * r * 0.5} stroke="#151210" strokeWidth={8} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(m * Math.PI / 30) * r * 0.75} y2={y - Math.cos(m * Math.PI / 30) * r * 0.75} stroke={C.red} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/** 0 s: final-day hotel room, the room already shaking; red flash on "seizure". */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const se = wf('hook', 'seizure');
  const shake = lerp(f, [0, 6], [0.6, 1]);
  const flash = f >= se ? lerp(f, [se, se + 10], [0.45, 0.12]) : 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.6} to={1.3} y={[40, 0]} origin="42% 54%">
        <Room f={f} shake={shake} />
        <Lying f={f} shake={shake} />
        <Clock x={300} y={760} h={14} m={lerp(f, [0, d], [0, 12], (t) => t)} />
      </Cam>
      <AbsoluteFill style={{background: C.red, opacity: flash, mixBlendMode: 'multiply'}} />
      <Label text="FRANCE · 1998" x={70} y={190} color="#fff" inF={-6} f={f} size={52} />
      <Stamp text="WORLD CUP FINAL DAY" x={70} y={260} inF={-6} f={f} color={C.gold} size={104} rot={-2} />
      <Stamp text="SEIZURE" x={200} y={1300} inF={se} f={f} color={C.red} size={170} rot={-6} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Tunnel → floodlit pitch: he walks out anyway. */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pl = wf('twist', 'played');
  const out = lerp(f, [0, d], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.14} y={[0, -40]}>
        <Stadium f={f} flash warm={1.2} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M200 1920 L360 1230 L720 1230 L880 1920 Z" fill="#050608" />
          <path d="M360 1230 L720 1230 L700 1270 L380 1270 Z" fill="#fff" opacity={0.15} />
        </svg>
        <Athlete x={540} y={lerp(out, [0, 1], [1400, 1720])} s={lerp(out, [0, 1], [0.7, 1.2])} dir={1} pose={walkPose(f, 0.4)} shirt={BRA} />
      </Cam>
      <Stamp text="HE STILL PLAYED" x={70} y={230} inF={pl - 6} f={f} color={C.gold} size={130} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** The phenomenon: dribble on a floodlit pitch; name card. */
const Context: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ro = wf('context', 'ronaldo'), tw = wf('context', 'twentyoneyearold'), fr = wf('context', 'france');
  const x = lerp(f, [0, d], [220, 820], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.06} to={1.0} x={[60, -40]}>
        <Stadium f={f} warm={1} flash />
        {[0, 1].map((k) => <Athlete key={k} x={520 + k * 260 - lerp(f, [0, d], [0, 60])} y={1440 + k * 160} s={0.85 + k * 0.15} dir={-1} pose={x > 520 + k * 260 ? {...standPose(f), lean: -18, sh: [-40, 60]} : runPose(f / 3 + k, 0.6)} shirt={FRA} />)}
        <Athlete x={x} y={1500} s={1.1} dir={1} pose={runPose(f / 2.6, 1)} shirt={BRA} />
        <Ball x={x + 80 + Math.sin(f / 3) * 20} y={1490} r={18} />
      </Cam>
      <Stamp text="RONALDO" x={70} y={180} inF={ro - 4} f={f} color={C.gold} size={150} rot={-2} box />
      <Label text="BRAZIL · AGE 21" x={80} y={380} color="#fff" inF={tw - 2} f={f} size={60} />
      <Label text="FRANCE 1998" x={80} y={460} color={C.gold} inF={fr - 2} f={f} size={60} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** After lunch: 14:00 on the clock; the door bursts open, a team-mate shouting for help. */
const Hotel: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lu = wf('hotel', 'lunch'), rc = wf('hotel', 'roberto'), he = wf('hotel', 'help');
  const door = lerp(f, [rc - 6, rc + 4], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0e0b09" />
          <rect x={0} y={0} width={W} height={1300} fill="#1a1410" />
          {[...Array(5)].map((_, i) => <rect key={i} x={i * 240 - 40} y={0} width={12} height={1300} fill="#241b14" />)}
          <rect x={300} y={430} width={420} height={870} fill="#ffe9b0" opacity={0.85 * door} />
          <rect x={0} y={1300} width={W} height={620} fill="#3a1e18" />
          <path d="M300 1300 L720 1300 L1000 1920 L60 1920 Z" fill="#ffe9b0" opacity={0.18 * door} />
        </svg>
        {door > 0.05 && <Athlete x={510} y={1290} s={0.95} dir={1} pose={armsUp(f)} shirt={BRA} />}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(300,430) scale(${1 - door * 0.85},1)`}><rect x={0} y={0} width={420} height={870} fill="#4a2e1c" stroke="#2a1a10" strokeWidth={10} /><circle cx={380} cy={450} r={16} fill={C.gold} /><rect x={140} y={120} width={140} height={44} fill="#e9dfc8" /><text x={210} y={154} textAnchor="middle" fontFamily="Bebas" fontSize={38} fill="#151210">ROOM</text></g>
        </svg>
        <Clock x={880} y={330} r={80} h={14} m={lerp(f, [0, d], [0, 6], (t) => t)} />
      </Cam>
      <Label text="TEAM HOTEL · AFTER LUNCH" x={70} y={190} color="#fff" inF={lu - 4} f={f} size={50} />
      <Stamp text="ROBERTO CARLOS" x={70} y={1450} inF={rc} f={f} color={C.gold} size={110} rot={-2} />
      <Stamp text="HELP!" x={620} y={1230} inF={he - 3} f={f} color={C.red} size={150} rot={-8} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Team sheet; RONALDO is struck out, EDMUNDO written in. reinstate>0 reverses it. */
const Sheet: React.FC<{f: number; strike: number; reinstate?: number; top?: number}> = ({f, strike, reinstate = 0, top = 560}) => {
  const rows = [...Array(10).fill(''), 'RONALDO'];
  return (
    <div style={{position: 'absolute', left: 150, right: 150, top, background: C.paper, padding: '24px 40px', rotate: '-3deg', fontFamily: 'Oswald', color: '#3a3226', boxShadow: '0 40px 80px rgba(0,0,0,0.7)'}}>
      <div style={{fontSize: 40, letterSpacing: 8, borderBottom: '3px solid #3a3226'}}>BRAZIL · TEAM SHEET</div>
      {rows.map((r, i) => {
        const last = i === rows.length - 1;
        return (
          <div key={i} style={{position: 'relative', fontSize: last ? 56 : 40, letterSpacing: 4, marginTop: 6, color: last ? '#151210' : '#5a5040', fontWeight: last ? 700 : 400, display: 'flex', alignItems: 'center', gap: 16}}>
            {i + 1}. {last ? r : <span style={{display: 'inline-block', height: 12, width: 220 + ((i * 53) % 160), background: '#cfc6ae'}} />}
            {last && <div style={{position: 'absolute', left: 50, top: 32, height: 8, background: C.red, width: `${strike * (1 - reinstate) * 260}px`}} />}
            {last && <span style={{position: 'absolute', left: 340, top: -6, fontFamily: 'Bebas', fontSize: 64, color: C.red, rotate: '-6deg', opacity: strike * (1 - reinstate), whiteSpace: 'nowrap'}}>EDMUNDO</span>}
          </div>
        );
      })}
    </div>
  );
};
const SheetScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wo = wf('sheet', 'without');
  const strike = lerp(f, [wo - 6, wo + 6], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#0b0907'}}>
      <Cam d={d} from={1.12} to={1.0} y={[-40, 0]}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #3a2a14 0%, #0b0907 70%)'}} />
        <Sheet f={f} strike={strike} />
      </Cam>
      <Stamp text="WITHOUT HIM" x={70} y={230} inF={wo - 2} f={f} color={C.gold} size={140} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Paris clinic: scanner bed, monitor ticks each test clear. */
const Clinic: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pa = wf('clinic', 'paris'), no = wf('clinic', 'nothing');
  const tests = ['TEST 1', 'TEST 2', 'TEST 3'];
  return (
    <AbsoluteFill style={{background: '#06090c'}}>
      <Cam d={d} from={1.0} to={1.08}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0a1218" />
          <path d="M0 1350 L1080 1350 L1080 1920 L0 1920 Z" fill="#12202a" />
          <ellipse cx={540} cy={1150} rx={300} ry={300} fill="none" stroke="#9fc4d8" strokeWidth={60} opacity={0.35} />
          <ellipse cx={540} cy={1150} rx={300} ry={300} fill="none" stroke="#dff2ff" strokeWidth={4} opacity={0.5} />
          <rect x={200} y={1260} width={680} height={50} rx={14} fill="#cfe2ea" opacity={0.6} />
          <rect x={lerp(f, [0, d], [640, 420], inOut)} y={1220} width={300} height={40} rx={18} fill="#0b0b0d" stroke="rgba(255,214,120,0.9)" strokeWidth={3} />
        </svg>
        <div style={{position: 'absolute', left: 140, right: 140, top: 430, background: 'rgba(4,10,14,0.92)', border: '3px solid #6fb3d2', padding: '16px 30px', fontFamily: 'Oswald', color: '#cfe8f4'}}>
          {tests.map((t, i) => {
            const on = lerp(f, [8 + i * 12, 14 + i * 12], [0, 1]);
            return <div key={t} style={{display: 'flex', justifyContent: 'space-between', fontSize: 46, letterSpacing: 6, opacity: 0.4 + on * 0.6}}><span>{t}</span><span style={{color: '#7fe08a'}}>{on > 0.5 ? 'CLEAR' : '· · ·'}</span></div>;
          })}
        </div>
      </Cam>
      <Label text="PARIS CLINIC" x={70} y={220} color="#fff" inF={pa - 4} f={f} size={60} />
      <Stamp text="NOTHING FOUND" x={110} y={780} inF={no - 2} f={f} color={C.gold} size={130} rot={-4} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** At the stadium he tells the coach he's fine; the sheet flips back. */
const Zagallo: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const co = wf('zagallo', 'coach'), fi = wf('zagallo', 'fine'), ba = wf('zagallo', 'back');
  const re = lerp(f, [ba - 4, ba + 8], [0, 1], inOut);
  const sheet = lerp(f, [ba - 10, ba - 2], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0c0e12" />
          <rect x={0} y={0} width={W} height={1250} fill="#161a22" />
          {[...Array(7)].map((_, i) => <g key={i}><rect x={40 + i * 150} y={520} width={120} height={600} fill="#1e2430" stroke="#2c3446" strokeWidth={4} /><circle cx={100 + i * 150} cy={580} r={10} fill={C.gold} opacity={0.5} /></g>)}
          <rect x={0} y={1250} width={W} height={670} fill="#262a33" />
          <path d="M200 0 L880 0 L1000 1920 L80 1920 Z" fill="#fff4cf" opacity={0.05} />
        </svg>
        <Athlete x={lerp(f, [0, co], [180, 380])} y={1560} s={1.05} dir={1} pose={f < co ? walkPose(f, 0.35) : standPose(f)} shirt={BRA} />
        <Athlete x={760} y={1560} s={1.05} dir={-1} pose={standPose(f + 30)} shirt={COLD} />
      </Cam>
      <Label text="AT THE STADIUM" x={70} y={190} color="#fff" inF={co - 6} f={f} size={48} />
      <Stamp text={"“I'M FINE”"} x={70} y={260} inF={fi - 3} f={f} color="#fff" size={130} rot={-2} />
      <AbsoluteFill style={{opacity: sheet, scale: String(0.5), translate: '0px -330px'}}>
        <Sheet f={f} strike={1} reinstate={re} top={600} />
      </AbsoluteFill>
      <Stamp text="BACK IN" x={560} y={1220} inF={ba + 2} f={f} color={C.gold} size={140} rot={-6} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** The final: two headers from corners, the board ticks to 3–0; he stands still. */
const Final98: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = wf('final', 'threenil'), zi = wf('final', 'zidane'), tw = wf('final', 'twice');
  const goals = f < th - 30 ? 0 : f < th ? 2 : 3;
  const hd = (f % 24) / 24;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08}>
        <Stadium f={f} warm={0.9} flash={f > th} />
        <Goal x={790} f={f} ripple={f > th ? 1 : 0.3} />
        <Athlete x={640} y={1370} s={0.8} dir={1} pose={headerPose(hd)} shirt={FRA} />
        <Ball x={lerp(hd, [0, 0.5, 1], [420, 650, 900])} y={lerp(hd, [0, 0.5, 1], [900, 880, 1240])} r={16} />
        <Athlete x={260} y={1700} s={1.2} dir={1} pose={standPose(f)} shirt={BRA} />
      </Cam>
      <Board h="FRANCE" aw="BRAZIL" a={goals} b={0} clock="FINAL · 1998" f={f} flipF={th} y={200} fs={96} />
      <Stamp text="ZIDANE ×2" x={110} y={500} inF={zi} f={f} color={C.gold} size={140} rot={-4} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** 1999: mid-sprint, freeze; the knee glows red and cracks. */
const Knee: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const kn = wf('knee', 'knee'), gv = wf('knee', 'gave');
  const frozen = f >= kn ? kn : f;
  const crack = lerp(f, [gv - 2, gv + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.25} origin="45% 75%">
        <Stadium f={f} warm={lerp(f, [kn, kn + 8], [1, 0.4])} />
        <AbsoluteFill style={{background: '#000', opacity: lerp(f, [kn, kn + 8], [0, 0.45])}} />
        <Athlete x={lerp(frozen, [0, d], [300, 620], (t) => t)} y={1600} s={1.25} dir={1} pose={runPose(frozen / 2.6, 1)} shirt={BRA} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [kn - 2, kn + 4], [0, 1])}}>
          <circle cx={lerp(kn, [0, d], [300, 620], (t) => t) + 30} cy={1600 - 140} r={70 + Math.sin(f / 2) * 8} fill={C.red} opacity={0.35} style={{filter: 'blur(10px)'}} />
          {[...Array(5)].map((_, i) => <path key={i} d={`M${lerp(kn, [0, d], [300, 620], (t) => t) + 30} ${1460} l${Math.cos(i * 1.3) * 90 * crack} ${Math.sin(i * 1.3) * 90 * crack}`} stroke="#fff" strokeWidth={5} opacity={crack} />)}
        </svg>
      </Cam>
      <Label text="INTER MILAN · NOVEMBER 1999" x={70} y={200} color="#fff" inF={-4} f={f} size={50} />
      <Stamp text="KNEE GONE" x={70} y={270} inF={gv - 2} f={f} color={C.red} size={150} rot={-3} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Comeback: a match clock runs 0' → 7', then it goes again — he falls. */
const Again: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cb = wf('again', 'back'), se = wf('again', 'seven'), ag = wf('again', 'again');
  const mins = Math.min(7, Math.floor(lerp(f, [cb, se + 6], [0, 7], (t) => t)));
  const fall = lerp(f, [ag - 4, ag + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.05} to={1.0}>
        <Stadium f={f} warm={1 - fall * 0.5} flash={f < ag} />
        <Rot x={560} y={1600} deg={fall * 80}>
          <Athlete x={560} y={1600} s={1.2} dir={1} pose={fall > 0.1 ? {lean: 20, hips: [40, -20], knees: [80, 10], sh: [120, -60], el: [40, 30]} : runPose(f / 2.8, 0.9)} shirt={BRA} />
        </Rot>
      </Cam>
      <Label text="APRIL 2000 · THE COMEBACK" x={70} y={190} color="#fff" inF={-4} f={f} size={50} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: 'Bebas', fontSize: 260, color: mins >= 7 ? C.red : '#fff', textShadow: '0 10px 40px #000'}}>{mins}'</div>
      <Stamp text="IT WENT AGAIN" x={110} y={620} inF={ag - 2} f={f} color={C.red} size={130} rot={-4} box />
      <AbsoluteFill style={{background: C.red, opacity: f >= ag ? lerp(f, [ag, ag + 8], [0.4, 0]) : 0}} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Two lost years: he sits alone in an empty, dark stadium; calendar flips 1999 → 2001. */
const Out: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('out', 'two');
  const yr = Math.round(lerp(f, [4, d - 6], [1999, 2001], (t) => t));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} y={[-40, 0]}>
        <Stadium f={f} warm={0.15} />
        <AbsoluteFill style={{background: '#000', opacity: 0.45}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={300} y={1440} width={480} height={30} fill="#3a3a40" /><rect x={320} y={1470} width={20} height={80} fill="#2a2a30" /><rect x={740} y={1470} width={20} height={80} fill="#2a2a30" />
        </svg>
        <Athlete x={540} y={1440 + 112} s={0.9} dir={1} pose={sitPose(f)} shirt={BRA} />
        <Particles n={110} color="#9fb3c8" seed="rain" size={[1, 3]} speed={9} opacity={0.4} dir={[0.15, 1]} />
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: 'Bebas', fontSize: 240, color: '#fff', opacity: 0.85, textShadow: '0 10px 40px #000'}}>{yr}</div>
      <Stamp text="TWO YEARS" x={70} y={220} inF={tw - 3} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** 2002: lights blaze; a goal counter ticks to 8, a golden boot drops in. */
const Wc2002: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const y2 = wf('wc2002', '2002'), ei = wf('wc2002', 'eight'), gb = wf('wc2002', 'golden');
  const n = Math.min(8, Math.floor(lerp(f, [ei - 12, ei + 6], [0, 8], (t) => t)));
  const boot = lerp(f, [gb - 6, gb + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{background: '#fff', opacity: f >= y2 ? lerp(f, [y2, y2 + 8], [0.5, 0]) : 0}} />
      <Cam d={d} from={1.0} to={1.1}>
        <Stadium f={f} flash warm={1.4} />
        <Athlete x={540} y={1650} s={1.2} dir={1} pose={celebPose(f)} shirt={BRA} />
      </Cam>
      <Stamp text="2002" x={70} y={180} inF={y2 - 2} f={f} color={C.gold} size={150} rot={-2} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 380, display: 'flex', gap: 14, flexWrap: 'wrap'}}>
        {[...Array(8)].map((_, i) => <div key={i} style={{width: 98, height: 98, borderRadius: 49, background: i < n ? '#fff' : 'rgba(255,255,255,0.12)', boxShadow: i < n ? '0 0 24px #fff' : 'none', scale: String(i < n ? 1 : 0.8), fontFamily: 'Bebas', fontSize: 64, color: '#151210', textAlign: 'center', lineHeight: '104px'}}>{i < n ? i + 1 : ''}</div>)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', opacity: boot, translate: `0px ${(1 - boot) * -200}px`}}>
        <svg width={360} height={220}><path d="M40 40 L150 40 L170 120 Q260 120 320 160 Q340 200 300 205 L40 205 Z" fill={C.gold} stroke="#fff3c0" strokeWidth={5} /><path d="M60 205 L60 215 M120 205 L120 215 M200 205 L200 215 M270 205 L270 215" stroke="#fff3c0" strokeWidth={10} /></svg>
      </div>
      <Stamp text="GOLDEN BOOT" x={250} y={880} inF={gb + 2} f={f} color={C.gold} size={110} rot={-4} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** The 2002 final: Brazil attack right; two strikes, board flips 0–0 → 2–0. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ge = wf('payoff', 'germany'), sc = wf('payoff', 'scored'), bo = wf('payoff', 'both');
  const g = f < sc ? 0 : f < bo + 4 ? 1 : 2;
  const shot = (t0: number) => lerp(f, [t0 - 8, t0], [0, 1], (t) => t);
  const s1 = shot(sc), s2 = shot(bo + 4);
  const cur = f < sc + 6 ? s1 : s2;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, -40]}>
        <Stadium f={f} flash warm={1.3} />
        <Goal x={790} f={f} ripple={(f > sc && f < sc + 14) || (f > bo + 4 && f < bo + 18) ? 1 : 0} />
        <Rot x={900} y={1360} deg={lerp(cur, [0.6, 1], [0, -70])}><Athlete x={900} y={1360} s={0.75} dir={-1} pose={standPose(f)} shirt={GER} /></Rot>
        <Athlete x={380} y={1560} s={1.15} dir={1} pose={kickPose(lerp(f, [(f < sc + 6 ? sc : bo + 4) - 14, (f < sc + 6 ? sc : bo + 4) - 6], [0, 1]))} shirt={BRA} />
        <Ball x={lerp(cur, [0, 1], [470, 960])} y={lerp(cur, [0, 1], [1540, 1230], (t) => t * (2 - t))} r={18} glow={cur > 0.9 ? '#ffd27a' : undefined} />
      </Cam>
      <Board h="BRAZIL" aw="GERMANY" a={g} b={0} clock="FINAL · 2002" f={f} flipF={g === 2 ? bo + 4 : sc} y={200} fs={88} />
      <Stamp text={g === 2 ? 'BOTH GOALS' : 'GOAL'} x={140} y={500} inF={g === 2 ? bo + 4 : sc} f={f} color={C.gold} size={150} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Signature match-cut: the 1998 hotel room dissolves into the trophy lift. */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ho = wf('reveal', 'hotel'), ch = wf('reveal', 'champion'), wo = wf('reveal', 'world');
  const mix = lerp(f, [ho + 4, wo - 2], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{opacity: 1 - mix}}>
        <Cam d={d} from={1.04} to={1.12} origin="40% 55%">
          <Room f={f} light={0.6} />
          <Lying f={f} shake={0} />
        </Cam>
        <Label text="1998" x={70} y={200} color="#fff" inF={-4} f={f} size={70} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: mix}}>
        <Cam d={d} from={1.1} to={1.0} y={[40, 0]}>
          <Stadium f={f} flash warm={1.5} />
          <Athlete x={540} y={1700} s={1.3} dir={1} pose={liftPose(f)} shirt={BRA} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <g transform={`translate(540,${1700 - 1.3 * 560}) `} style={{filter: 'drop-shadow(0 0 30px #f2c14e)'}}>
              <path d="M-60 -200 Q-70 -80 -20 -40 L-14 0 L-40 20 L40 20 L14 0 L20 -40 Q70 -80 60 -200 Z" fill={C.gold} stroke="#fff3c0" strokeWidth={4} />
              <path d="M-60 -180 Q-110 -170 -95 -120 Q-85 -95 -50 -100" fill="none" stroke={C.gold} strokeWidth={12} />
              <path d="M60 -180 Q110 -170 95 -120 Q85 -95 50 -100" fill="none" stroke={C.gold} strokeWidth={12} />
            </g>
          </svg>
          <Particles n={90} color="#f2c14e" seed="conf" size={[4, 10]} speed={4} opacity={0.8} dir={[0.1, 1]} />
        </Cam>
        <Label text="2002" x={70} y={200} color={C.gold} inF={wo - 4} f={f} size={70} />
      </AbsoluteFill>
      <Stamp text="WORLD CHAMPION" x={70} y={300} inF={ch - 4} f={f} color={C.gold} size={130} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const Ronaldo98Video: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.4}} map={{hook: Hook, twist: Twist, context: Context, hotel: Hotel, sheet: SheetScene, clinic: Clinic, zagallo: Zagallo, final: Final98, knee: Knee, again: Again, out: Out, wc2002: Wc2002, payoff: Payoff, reveal: Reveal}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['seizure', 'played', 'ronaldo', 'help', 'without', 'nothing', 'fine', 'threenil', 'twice', 'knee', 'again', 'two', 'eight', 'golden', 'both', 'champion']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const ronaldo98Frames = Math.ceil((timing.duration + 0.4) * FPS);
