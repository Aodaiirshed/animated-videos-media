import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Baggio_scenes.json';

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
const Athlete: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; pose: Pose; shirt: string; label?: string; labelO?: number; ns?: boolean; tail?: boolean}> = ({x, y, s = 1, dir = 1, pose, shirt, label, labelO = 1, ns = false, tail = false}) => {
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
        {tail && <path d={`M${head.x - 22} ${head.y - 14} Q${head.x - 62} ${head.y + 4} ${head.x - 58} ${head.y + 46}`} stroke={rim} strokeWidth={20} strokeLinecap="round" fill="none" />}
        {tail && <path d={`M${head.x - 22} ${head.y - 14} Q${head.x - 62} ${head.y + 4} ${head.x - 58} ${head.y + 46}`} stroke={body} strokeWidth={12} strokeLinecap="round" fill="none" />}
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

/* ---------- Baggio: Florence 1990 → 6 April 1991 ----------
 Identity: BAGGIO = gold rim + ponytail; purple tint while at Fiorentina, white tint at Juventus (no numbers, no badges, no stripes).
 Fiorentina = purple, Juventus = white. Geography (1991 match): Juventus attack RIGHT, Fiorentina attack LEFT. */
const VIOLA = '#8e4fd6', JUVE = '#eeeeee', FIRE = '#ff7a1a';
const walkPose = (f: number, amp = 0.45): Pose => runPose(f / 4.5, amp);
const armsUp = (f: number, k = 0): Pose => ({lean: -4, hips: [6, -6], knees: [8, 8], sh: [150 + Math.sin(f / 3 + k) * 18, -150 - Math.sin(f / 3 + k) * 18], el: [20, -20]});
const throwPose = (f: number, k = 0): Pose => {const t = (f / 14 + k) % 1; return {lean: lerp(t, [0, 0.6, 1], [-14, 18, 4]), hips: [-10, 14], knees: [20, 8], sh: [lerp(t, [0, 0.6, 1], [200, 60, 20]), -40], el: [lerp(t, [0, 0.6], [60, 0]), 30]};};
const bendPose = (t: number): Pose => ({lean: lerp(t, [0, 1], [4, 35]), hips: [lerp(t, [0, 1], [4, 55]), lerp(t, [0, 1], [-4, 45])], knees: [lerp(t, [0, 1], [6, 100]), lerp(t, [0, 1], [6, 90])], sh: [lerp(t, [0, 1], [10, 15]), lerp(t, [0, 1], [-6, 5])], el: [10, 10]});
const risePose = (u: number): Pose => ({lean: lerp(u, [0, 1], [35, -6]), hips: [lerp(u, [0, 1], [55, 5]), lerp(u, [0, 1], [45, -5])], knees: [lerp(u, [0, 1], [100, 6]), lerp(u, [0, 1], [90, 6])], sh: [lerp(u, [0, 1], [15, 172]), lerp(u, [0, 1], [5, -172])], el: [10, -8]});
const raisePose = (f: number): Pose => ({lean: -6, hips: [5, -5], knees: [6, 6], sh: [172 + Math.sin(f / 9) * 3, -172 - Math.sin(f / 9) * 3], el: [8, -8]});

/** Florence at night: dome skyline, fire glow, smoke. heat 0..1 = riot light. */
const City: React.FC<{f: number; heat?: number; police?: number}> = ({f, heat = 1, police = 0}) => {
  const fl = 0.75 + 0.25 * Math.sin(f / 2.3) * Math.sin(f / 3.7);
  const blue = police * (Math.floor(f / 4) % 2 ? 0.35 : 0.05);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#05060c" /><stop offset="100%" stopColor="#2a1208" /></linearGradient>
        <radialGradient id="fireglow" cx="50%" cy="75%" r="60%"><stop offset="0%" stopColor={FIRE} stopOpacity={0.75 * heat * fl} /><stop offset="100%" stopColor={FIRE} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#nsky)" />
      {/* dome + tower skyline (generic Florence shapes) */}
      <path d="M0 900 L0 760 L120 760 L120 700 L210 700 L210 780 L300 780 L300 640 Q300 520 420 480 L420 440 L440 420 L460 440 L460 480 Q580 520 580 640 L580 780 L660 780 L660 470 L700 440 L740 470 L740 780 L860 780 L860 720 L1080 720 L1080 900 Z" fill="#0b0605" />
      <path d="M318 640 Q318 530 440 494 Q562 530 562 640" fill="none" stroke={FIRE} strokeWidth={3} opacity={0.35 * heat} />
      <rect width={W} height={H} fill="url(#fireglow)" />
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={(i * 260 + f * (1.2 + i * 0.2)) % 1300 - 100} cy={560 - i * 40} rx={260} ry={70} fill="#3a2618" opacity={0.25 * heat} />)}
      {heat > 0.6 && [...Array(9)].map((_, i) => {const hx = 40 + i * 125 + random('fx' + i) * 40, hh = (120 + random('fh' + i) * 160) * (0.8 + 0.25 * Math.sin(f / 2 + i * 1.7)); return <path key={i} d={`M${hx - 60} 905 Q${hx - 30} ${905 - hh * 0.6} ${hx + Math.sin(f / 3 + i) * 15} ${905 - hh} Q${hx + 30} ${905 - hh * 0.5} ${hx + 60} 905 Z`} fill={i % 2 ? '#ffb347' : FIRE} opacity={0.85 * heat} style={{filter: 'blur(3px) drop-shadow(0 0 30px #ff7a1a)'}} />;})}
      <rect y={900} width={W} height={1020} fill="#140b07" />
      <rect y={900} width={W} height={260} fill={FIRE} opacity={0.22 * heat * fl} />
      <rect width={W} height={H} fill="#2d6bff" opacity={blue} />
    </svg>
  );
};
/** Rows of backlit crowd silhouettes. mode riot = arms up / throwing; cheer = purple scarves swinging. */
const Crowd: React.FC<{f: number; mode: 'riot' | 'cheer'; y0?: number; n?: number}> = ({f, mode, y0 = 1250, n = 9}) => (
  <>
    {[0, 1].map((row) => [...Array(n)].map((_, i) => {
      const k = row * 17 + i;
      const x = -60 + i * (1200 / n) + random('cx' + k) * 60 + row * 50;
      const pose = mode === 'riot' ? (k % 3 === 0 ? throwPose(f, random('t' + k)) : armsUp(f, k)) : armsUp(f * 1.6, k);
      return <Athlete key={k} ns x={x} y={y0 + row * 330 + random('cy' + k) * 40} s={0.75 + row * 0.35} dir={k % 2 ? 1 : -1} pose={pose} shirt={mode === 'cheer' ? VIOLA : '#000'} />;
    }))}
  </>
);
/** Thrown objects arcing toward the background. */
const Throws: React.FC<{f: number; n?: number}> = ({f, n = 7}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {[...Array(n)].map((_, i) => {
      const t = ((f + i * 9) % 26) / 26;
      const x0 = 120 + random('tx' + i) * 840, x = lerp(t, [0, 1], [x0, x0 + (random('tdx' + i) - 0.5) * 400]);
      const y = lerp(t, [0, 1], [1250, 780]) - Math.sin(t * Math.PI) * 260;
      const fire = i % 3 === 0;
      return <g key={i} opacity={1 - t * 0.6}><rect x={x - 9} y={y - 9} width={18} height={14} fill={fire ? '#ffd27a' : '#6b5a4a'} rotate={t * 360} style={{filter: fire ? 'drop-shadow(0 0 16px #ff7a1a)' : 'none'}} /></g>;
    })}
  </svg>
);
/** Purple stands behind the pitch (Florence home end). */
const Viola: React.FC<{f: number; o?: number}> = ({f, o = 0.6}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <rect x={0} y={650} width={W} height={300} fill={VIOLA} opacity={0.18 * o} />
    {[...Array(120)].map((_, i) => <rect key={i} x={(i * 53) % 1080} y={680 + Math.floor(i / 20) * 42 + Math.sin(f / 4 + i) * 3} width={14} height={8} fill={VIOLA} opacity={o * (0.5 + random('v' + i) * 0.5)} />)}
  </svg>
);
const Penalty: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <path d="M560 1370 L1180 1370 L1180 1180" stroke={C.chalk} strokeWidth={4} fill="none" opacity={0.3} />
    <ellipse cx={640} cy={1440} rx={9} ry={5} fill={C.chalk} opacity={0.7} />
  </svg>
);
/** Purple scarf: a rippling band. */
const Scarf: React.FC<{x: number; y: number; f: number; rot?: number; len?: number; s?: number}> = ({x, y, f, rot = 0, len = 300, s = 1}) => {
  const pts = [...Array(13)].map((_, i) => [i * len / 12 - len / 2, Math.sin(f / 2.5 + i * 0.7) * 16 * (i / 12)]);
  const top = pts.map(([px, py]) => `${px},${py - 18}`).join(' '), bot = pts.slice().reverse().map(([px, py]) => `${px},${py + 18}`).join(' ');
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} style={{filter: 'drop-shadow(0 0 22px rgba(160,100,255,0.8))'}}>
        <polygon points={`${top} ${bot}`} fill={VIOLA} stroke="#d9c2ff" strokeWidth={3} />
        {pts.filter((_, i) => i % 3 === 1).map(([px, py], i) => <rect key={i} x={px - 6} y={py - 18} width={12} height={36} fill="#f2f2f2" opacity={0.85} />)}
        {[-1, 1].map((e) => [...Array(5)].map((_, j) => <line key={e + '' + j} x1={e * len / 2} y1={-14 + j * 7} x2={e * (len / 2 + 22)} y2={-14 + j * 7 + Math.sin(f / 2 + j) * 4} stroke={VIOLA} strokeWidth={4} />))}
      </g>
    </svg>
  );
};

/* ---------- scenes ---------- */
/** 0 s: Florence burning, crowd hurling objects; SOLD on "sold", RIOT on "rioted". */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const so = wf('hook', 'sold'), ri = wf('hook', 'rioted');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.18} to={1.05} y={[30, 0]}>
        <City f={f} heat={1} police={f >= ri ? 1 : 0.4} />
        <Throws f={f} />
        <Crowd f={f} mode="riot" />
      </Cam>
      <Label text="FLORENCE · MAY 1990" x={70} y={190} color="#fff" inF={-6} f={f} size={52} />
      <Stamp text="SOLD" x={70} y={262} inF={Math.min(so, 2) - 4} f={f} color={C.gold} size={190} rot={-3} box />
      <Stamp text="THE CITY RIOTED" x={70} y={560} inF={ri - 3} f={f} color={FIRE} size={110} rot={-2} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
/** The star: floodlit dribble in purple, ponytail. */
const Name: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rb = wf('name', 'roberto'), fv = wf('name', 'five');
  const x = lerp(f, [0, d], [200, 820], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.08} to={1.0} x={[50, -40]}>
        <Stadium f={f} flash warm={1} />
        <Viola f={f} o={0.7} />
        {[0, 1].map((k) => <Athlete key={k} x={560 + k * 220 - lerp(f, [0, d], [0, 60])} y={1430 + k * 150} s={0.85 + k * 0.12} dir={-1} pose={x > 560 + k * 220 ? {...standPose(f), lean: -18, sh: [-40, 60]} : runPose(f / 3 + k, 0.6)} shirt="#555" />)}
        <Athlete x={x} y={1520} s={1.12} dir={1} pose={runPose(f / 2.6, 1)} shirt={VIOLA} tail />
        <Ball x={x + 80 + Math.sin(f / 3) * 20} y={1505} r={18} />
      </Cam>
      <Stamp text="ROBERTO BAGGIO" x={70} y={190} inF={rb - 4} f={f} color={C.gold} size={128} rot={-2} box />
      <Label text="FIORENTINA · 5 YEARS" x={80} y={380} color="#c9a6ff" inF={fv - 2} f={f} size={58} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
/** Contract on the desk: timeline to the World Cup, pen signs, shirt tint flips purple → white on "Juventus". */
const Sale: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const my = wf('sale', 'may'), wk = wf('sale', 'weeks'), ri = wf('sale', 'rivals'), ju = wf('sale', 'juventus');
  const sign = lerp(f, [ri - 6, ju], [0, 1], (t) => t);
  const flip = lerp(f, [ju - 2, ju + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#0d0a08'}}>
      <Cam d={d} from={1.0} to={1.08} y={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="lamp" cx="50%" cy="55%" r="55%"><stop offset="0%" stopColor="#ffd98a" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffd98a" stopOpacity={0} /></radialGradient></defs>
          <rect y={900} width={W} height={1020} fill="#3a2414" />
          <rect width={W} height={H} fill="url(#lamp)" />
          <g transform="translate(540 1230) rotate(-4)">
            <rect x={-330} y={-300} width={660} height={560} fill={C.paper} />
            <text x={0} y={-220} textAnchor="middle" fontFamily="Bebas" fontSize={70} fill={C.ink} letterSpacing={6}>TRANSFER AGREEMENT</text>
            {[...Array(7)].map((_, i) => <rect key={i} x={-280} y={-170 + i * 46} width={i % 3 === 2 ? 380 : 560} height={14} fill="#b7ab95" />)}
            <path d={`M-260 190 ${[...Array(10)].map((_, i) => `Q${-240 + i * 44} ${170 + (i % 2) * 50} ${-218 + i * 44} 190`).join(' ')}`} stroke="#14204a" strokeWidth={6} fill="none" strokeDasharray={1200} strokeDashoffset={1200 * (1 - sign)} />
          </g>
          <g transform={`translate(${-260 + 440 * sign + 540} ${1420 - 20 * Math.sin(sign * 30)}) rotate(-35)`}><rect x={-10} y={-180} width={20} height={180} rx={8} fill="#111" stroke={C.gold} strokeWidth={3} /></g>
        </svg>
        <Athlete x={850} y={880} s={0.85} dir={-1} pose={standPose(f)} shirt={flip > 0.5 ? JUVE : VIOLA} tail />
      </Cam>
      {/* timeline: May 1990 → World Cup */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 200, height: 6, background: '#333'}}>
        <div style={{width: `${lerp(f, [wk, wk + 20], [8, 100])}%`, height: 6, background: C.gold}} />
      </div>
      <Label text="MAY 1990" x={70} y={225} color={C.gold} inF={my - 3} f={f} size={54} />
      <Label text="WORLD CUP ›" x={70} y={225} color="#fff" inF={wk + 6} f={f} size={54} align="right" />
      <Stamp text="BITTER RIVALS" x={70} y={330} inF={ri - 4} f={f} color="#fff" size={96} rot={-2} />
      <Stamp text="JUVENTUS" x={70} y={440} inF={ju - 2} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
const Fee: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0d0a08'}}>
      <Cam d={d} from={1.12} to={1.0}>
        <City f={f} heat={0.5} />
      </Cam>
      <Cam d={d} from={1.0} to={1.06}><Throws f={f + 10} n={5} /><Crowd f={f + 30} mode="riot" y0={1350} n={8} /></Cam>
      <Paper top={420} kicker="MAY 1990 · TRANSFER NEWS" head="WORLD-RECORD FEE" sub="Fiorentina sell Baggio to Juventus" f={f} inF={2} subF={14} rot={-3} size={140} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Club headquarters under siege: facade, fire, police lights; DOZENS INJURED. */
const Riot: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hq = wf('riot', 'headquarters'), dz = wf('riot', 'dozens');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} x={[30, -30]}>
        <City f={f} heat={1.2} police={1} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={160} y={520} width={760} height={520} fill="#1c120c" stroke="#4a2e1a" strokeWidth={6} />
          {[...Array(12)].map((_, i) => {const lit = random('w' + i) > 0.5; return <rect key={i} x={210 + (i % 4) * 180} y={570 + Math.floor(i / 4) * 150} width={120} height={100} fill={lit ? '#ffb057' : '#0a0705'} opacity={lit ? 0.5 + 0.3 * Math.sin(f / 3 + i) : 1} />;})}
          <rect x={470} y={880} width={140} height={160} fill="#0a0705" />
          <text x={540} y={505} textAnchor="middle" fontFamily="Oswald" fontSize={40} letterSpacing={10} fill="#c9a6ff" opacity={0.8}>CLUB HQ</text>
          {[0, 1, 2].map((i) => <ellipse key={i} cx={280 + i * 260} cy={1080 - Math.abs(Math.sin(f / 3 + i)) * 20} rx={70} ry={110 + Math.sin(f / 2 + i) * 20} fill={FIRE} opacity={0.55} style={{filter: 'blur(14px)'}} />)}
        </svg>
        <Throws f={f + 40} n={9} />
        <Crowd f={f + 20} mode="riot" y0={1300} />
      </Cam>
      <Stamp text="SIEGE" x={70} y={190} inF={hq - 4} f={f} color={FIRE} size={150} rot={-3} box />
      <Stamp text="DOZENS INJURED" x={70} y={380} inF={dz - 2} f={f} color="#fff" size={104} rot={-2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** April 1991: he walks out of the Florence tunnel in white; purple stands. */
const Return: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ap = wf('return', 'april'), sh = wf('return', 'shirt');
  const out = lerp(f, [0, d], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.14} y={[0, -40]}>
        <Stadium f={f} flash warm={1.1} />
        <Viola f={f} o={1} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M200 1920 L360 1230 L720 1230 L880 1920 Z" fill="#050608" />
          <path d="M360 1230 L720 1230 L700 1270 L380 1270 Z" fill="#fff" opacity={0.15} />
        </svg>
        <Athlete x={540} y={lerp(out, [0, 1], [1400, 1720])} s={lerp(out, [0, 1], [0.7, 1.2])} dir={1} pose={walkPose(f, 0.4)} shirt={JUVE} tail />
      </Cam>
      <Label text="6 APRIL 1991" x={70} y={190} color="#fff" inF={ap - 3} f={f} size={54} />
      {f >= wf('return', 'florence') - 3 && <div style={{opacity: lerp(f, [wf('return', 'florence') - 3, wf('return', 'florence') + 3], [0, 1])}}><Board h="FIORENTINA" aw="JUVENTUS" a={0} b={0} clock="FLORENCE · KICK-OFF" f={f} y={270} fs={70} /></div>}
      <Stamp text="BACK… IN WHITE" x={70} y={470} inF={sh - 8} f={f} color={C.gold} size={120} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Fiorentina score first: purple free kick into the LEFT goal. */
const GoalScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sc = wf('goal', 'scored');
  const t = lerp(f, [sc - 10, sc + 2], [0, 1], (x) => x);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.05} to={1.12}>
        <Stadium f={f} flash warm={1.2} />
        <Viola f={f} o={1} />
        <Goal x={290} flip f={f} ripple={f > sc ? 1 : 0} />
        <Rot x={170} y={1360} deg={lerp(t, [0.6, 1], [0, 70])}><Athlete x={170} y={1360} s={0.75} dir={1} pose={standPose(f)} shirt="#9a9a9a" /></Rot>
        {[0, 1, 2].map((k) => <Athlete key={k} x={430 + k * 70} y={1450} s={0.8} dir={1} pose={standPose(f + k * 5)} shirt={JUVE} />)}
        <Athlete x={860} y={1600} s={1.1} dir={-1} pose={kickPose(lerp(f, [sc - 18, sc - 10], [0, 1]))} shirt={VIOLA} />
        <Ball x={lerp(t, [0, 1], [780, 140])} y={lerp(t, [0, 1], [1590, 1180], (x) => x * (2 - x)) - Math.sin(t * Math.PI) * 220} r={18} glow={t > 0.9 ? '#c9a6ff' : undefined} />
      </Cam>
      <Board h="FIORENTINA" aw="JUVENTUS" a={f > sc ? 1 : 0} b={0} clock="SERIE A · 1991" f={f} flipF={sc} y={190} fs={78} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Whistle: penalty to Juventus (right-hand goal). */
const PenScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pe = wf('penalty', 'penalty');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, -40]}>
        <Stadium f={f} flash warm={1.1} />
        <Viola f={f} o={1} />
        <Goal x={850} f={f} />
        <Penalty />
        <Athlete x={420} y={1560} s={1.05} dir={1} pose={{...standPose(f), sh: [lerp(f, [pe - 6, pe], [10, 95]), -10], el: [0, 20]}} shirt="#222" />
        <Ball x={640} y={1430} r={16} />
      </Cam>
      <Board h="FIORENTINA" aw="JUVENTUS" a={1} b={0} clock="SECOND HALF" f={f} y={190} fs={78} />
      <Stamp text="PENALTY" x={110} y={420} inF={pe - 3} f={f} color={C.gold} size={170} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** He stands over the ball… steps back, head shakes: refuses. The keeper looks at him. */
const Refuse: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rf = wf('refuse', 'refused'), kp = wf('refuse', 'keeper'), wl = wf('refuse', 'well');
  const back = lerp(f, [rf - 2, rf + 14], [0, 1], inOut);
  const zoom = lerp(f, [kp - 4, kp + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.15} to={1.25} origin={`${lerp(zoom, [0, 1], [45, 82])}% 62%`}>
        <Stadium f={f} warm={0.9} />
        <Viola f={f} o={1} />
        <Goal x={850} f={f} />
        <Penalty />
        <Athlete x={930} y={1370} s={0.8} dir={-1} pose={{...standPose(f), sh: [60, -60], el: [30, 30]}} shirt={VIOLA} />
        <Ball x={640} y={1430} r={16} />
        <Rot x={lerp(back, [0, 1], [560, 360])} y={1560} deg={0}>
          <Athlete x={lerp(back, [0, 1], [560, 360])} y={1560} s={1.15} dir={back > 0.3 ? -1 : 1} pose={back > 0 && back < 1 ? walkPose(f, 0.4) : standPose(f)} shirt={JUVE} tail />
        </Rot>
      </Cam>
      <Stamp text="HE REFUSED" x={70} y={190} inF={rf - 3} f={f} color={C.gold} size={150} rot={-3} box />
      <Label text="THE KEEPER KNEW HIM" x={70} y={390} color="#fff" inF={kp - 2} f={f} size={64} />
      <Label text="TOO WELL" x={70} y={470} color={C.gold} inF={wl - 4} f={f} size={64} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** A team-mate (white, no name) shoots; the purple keeper dives: SAVED. */
const Save: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sv = wf('save', 'saved');
  const t = lerp(f, [sv - 9, sv], [0, 1], (x) => x);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08} x={[0, -30]}>
        <Stadium f={f} flash warm={1.1} />
        <Viola f={f} o={1} />
        <Goal x={850} f={f} />
        <Penalty />
        <Rot x={890} y={1360 - lerp(t, [0.3, 1], [0, 70])} deg={lerp(t, [0.4, 1], [0, 22])}><Athlete x={890} y={1360 - lerp(t, [0.3, 1], [0, 70])} s={0.8} dir={-1} pose={{...standPose(f), sh: [t > 0.5 ? 170 : 60, t > 0.5 ? -170 : -60], el: [10, 10]}} shirt={VIOLA} /></Rot>
        <Athlete x={520} y={1570} s={1.1} dir={1} pose={kickPose(lerp(f, [sv - 16, sv - 8], [0, 1]))} shirt={JUVE} />
        <Ball x={f < sv + 2 ? lerp(t, [0, 1], [640, 975]) : lerp(f, [sv + 2, sv + 16], [975, 760])} y={f < sv + 2 ? lerp(t, [0, 1], [1430, 1200]) : lerp(f, [sv + 2, sv + 16], [1200, 1480], (x) => x * x)} r={16} />
        <Athlete x={170} y={1640} s={1.0} dir={1} pose={standPose(f)} shirt={JUVE} tail />
      </Cam>
      <Label text="A TEAM-MATE STEPS UP" x={70} y={200} color="#fff" inF={2} f={f} size={58} />
      <Stamp text="SAVED" x={120} y={360} inF={sv - 2} f={f} color="#c9a6ff" size={200} rot={-5} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Substitution: he walks toward the touchline. */
const Sub: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tk = wf('sub', 'taken');
  const x = lerp(f, [0, d], [620, 260], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.08} to={1.0}>
        <Stadium f={f} warm={0.9} />
        <Viola f={f} o={1} />
        <Athlete x={x} y={1560} s={1.1} dir={-1} pose={walkPose(f, 0.35)} shirt={JUVE} tail />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={90} y={1080} width={200} height={120} rx={10} fill="#111" stroke={C.gold} strokeWidth={4} opacity={lerp(f, [tk - 6, tk], [0, 1])} />
          <path d="M140 1120 L190 1120 L190 1105 L220 1132 L190 1158 L190 1144 L140 1144 Z" fill="#3cd070" opacity={lerp(f, [tk - 6, tk], [0, 1])} />
          <path d="M240 1160 L190 1160 L190 1175 L160 1148 L190 1122" fill="none" />
        </svg>
      </Cam>
      <Stamp text="SUBSTITUTED" x={70} y={200} inF={tk - 3} f={f} color={C.gold} size={130} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
/** Signature, slow motion: a purple scarf arcs out of the stand and lands at his feet. */
const ScarfScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pu = wf('scarf', 'purple'), ft = wf('scarf', 'feet');
  const t = lerp(f, [pu - 10, ft], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} origin="50% 60%">
        <Stadium f={f} warm={0.8} />
        <Viola f={f} o={1} />
        <Athlete x={560} y={1470} s={1.25} dir={-1} pose={walkPose(f / 2.5, 0.25)} shirt={JUVE} tail />
        <Scarf x={lerp(t, [0, 1], [980, 420])} y={lerp(t, [0, 1], [760, 1455]) - Math.sin(t * Math.PI) * 260} f={f / 2} rot={lerp(t, [0, 1], [-40, 0])} s={lerp(t, [0, 1], [0.6, 1.0])} len={300} />
      </Cam>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 82%, rgba(142,79,214,0.25), transparent 55%)'}} />
      <Stamp text="A PURPLE SCARF" x={70} y={200} inF={pu - 3} f={f} color="#c9a6ff" size={120} rot={-2} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};
/** He bends, picks it up, raises it to the purple end. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pk = wf('payoff', 'picked');
  const b = lerp(f, [pk - 14, pk - 4], [0, 1], inOut), up = lerp(f, [pk, pk + 12], [0, 1], inOut);
  const pose = up > 0 ? (up < 1 ? risePose(up) : raisePose(f)) : bendPose(b);
  const handY = lerp(up, [0, 1], [1450, 1480 - 1.25 * 530], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.15} to={1.0} y={[60, 0]}>
        <Stadium f={f} flash={up > 0.5} warm={1 + up * 0.4} />
        <Viola f={f} o={1 + up} />
        <Athlete x={540} y={1480} s={1.25} dir={-1} pose={pose} shirt={JUVE} tail />
        <Scarf x={lerp(up, [0, 1], [440, 540])} y={handY} f={f} s={1.0} len={320} rot={0} />
      </Cam>
      <Stamp text="HE PICKED IT UP" x={70} y={200} inF={pk - 2} f={f} color={C.gold} size={130} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Match-cut back to frame 0: the same Florence crowd, now cheering with purple scarves. Final score. */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ly = wf('reveal', 'loyalty');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.05} to={1.18} y={[0, 30]}>
        <City f={f} heat={0.35} />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, rgba(142,79,214,0.45), transparent 65%)'}} />
        <Crowd f={f} mode="cheer" />
        {[0, 1, 2, 3].map((k) => <Scarf key={k} x={160 + k * 250} y={1000 + (k % 2) * 60} f={f + k * 7} s={0.55} len={260} rot={-10 + k * 7} />)}
      </Cam>
      <Board h="FIORENTINA" aw="JUVENTUS" a={1} b={0} clock="FULL TIME · 6 APRIL 1991" f={f} y={190} fs={78} />
      <Stamp text="LOYALTY" x={140} y={470} inF={ly - 3} f={f} color={C.gold} size={190} rot={-4} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

export const BaggioVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.4}} map={{hook: Hook, name: Name, sale: Sale, fee: Fee, riot: Riot, return: Return, goal: GoalScene, penalty: PenScene, refuse: Refuse, save: Save, sub: Sub, scarf: ScarfScene, payoff: Payoff, reveal: Reveal}} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['sold', 'rioted', 'baggio', 'juventus', 'worldrecord', 'dozens', 'florence', 'penalty', 'refused', 'saved', 'purple', 'picked', 'onenil', 'loyalty']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const baggioFrames = Math.ceil((timing.duration + 0.4) * FPS);
