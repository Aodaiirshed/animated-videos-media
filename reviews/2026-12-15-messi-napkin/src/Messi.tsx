import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Messi_scenes.json';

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
const walkPose = (f: number, amp = 0.45): Pose => runPose(f / 4.5, amp);
const armsUp = (f: number, k = 0): Pose => ({lean: -4, hips: [6, -6], knees: [8, 8], sh: [150 + Math.sin(f / 3 + k) * 18, -150 - Math.sin(f / 3 + k) * 18], el: [20, -20]});
const throwPose = (f: number, k = 0): Pose => {const t = (f / 14 + k) % 1; return {lean: lerp(t, [0, 0.6, 1], [-14, 18, 4]), hips: [-10, 14], knees: [20, 8], sh: [lerp(t, [0, 0.6, 1], [200, 60, 20]), -40], el: [lerp(t, [0, 0.6], [60, 0]), 30]};};
const bendPose = (t: number): Pose => ({lean: lerp(t, [0, 1], [4, 35]), hips: [lerp(t, [0, 1], [4, 55]), lerp(t, [0, 1], [-4, 45])], knees: [lerp(t, [0, 1], [6, 100]), lerp(t, [0, 1], [6, 90])], sh: [lerp(t, [0, 1], [10, 15]), lerp(t, [0, 1], [-6, 5])], el: [10, 10]});
const risePose = (u: number): Pose => ({lean: lerp(u, [0, 1], [35, -6]), hips: [lerp(u, [0, 1], [55, 5]), lerp(u, [0, 1], [45, -5])], knees: [lerp(u, [0, 1], [100, 6]), lerp(u, [0, 1], [90, 6])], sh: [lerp(u, [0, 1], [15, 172]), lerp(u, [0, 1], [5, -172])], el: [10, -8]});
const raisePose = (f: number): Pose => ({lean: -6, hips: [5, -5], knees: [6, 6], sh: [172 + Math.sin(f / 9) * 3, -172 - Math.sin(f / 9) * 3], el: [8, -8]});

/** Rows of backlit crowd. riot = arms up/throwing; banners optional. */
const Crowd: React.FC<{f: number; mode: 'riot' | 'calm' | 'wave'; y0?: number; n?: number; tint?: string; sc?: number}> = ({f, mode, y0 = 1250, n = 9, tint = '#000', sc = 1}) => (
  <>
    {[0, 1].map((row) => [...Array(n)].map((_, i) => {
      const k = row * 17 + i;
      const x = -60 + i * (1200 / n) + random('cx' + k) * 60 + row * 50;
      const pose = mode === 'riot' ? (k % 3 === 0 ? throwPose(f, random('t' + k)) : armsUp(f, k)) : mode === 'wave' ? armsUp(f * 1.4, k) : standPose(f + k * 7);
      return <Athlete key={k} ns x={x} y={y0 + row * 330 * sc + random('cy' + k) * 40 * sc} s={(0.75 + row * 0.35) * sc} dir={k % 2 ? 1 : -1} pose={pose} shirt={tint} />;
    }))}
  </>
);

/* ---------- Messi, the napkin, Barcelona 2000 ----------
 Identity: tints only (no crests, no real kits, no shirt numbers). BAR = garnet/blue tints. */
const GAR = '#b2334f', BLU = '#3b63c4', INK = '#1d3fae';
const walk = (f: number, amp = 0.4): Pose => runPose(f / 4.5, amp);
const juggle = (f: number): Pose => ({lean: 4, hips: [Math.sin(f / 4) > 0 ? -40 : 4, 4], knees: [Math.sin(f / 4) > 0 ? 50 : 6, 8], sh: [30, -30], el: [40, 40]});
const phonePose = (f: number): Pose => ({lean: 6 + Math.sin(f / 14) * 2, hips: [4, -4], knees: [6, 6], sh: [150, -10], el: [140, 20]});
const reachPose = (t: number): Pose => ({lean: lerp(t, [0, 1], [4, 26]), hips: [4, -4], knees: [6, 6], sh: [lerp(t, [0, 1], [10, 95]), -10], el: [lerp(t, [0, 1], [30, 0]), 20]});

/** Dark table under a hanging lamp; optional window onto a floodlit pitch behind. */
const Table: React.FC<{f: number; window?: boolean; lamp?: number}> = ({f, window = true, lamp = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id="lampT" cx="50%" cy="62%" r="55%"><stop offset="0%" stopColor="#ffe3a0" stopOpacity={0.42 * lamp} /><stop offset="100%" stopColor="#ffe3a0" stopOpacity={0} /></radialGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a1a10" /><stop offset="100%" stopColor="#120a05" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="#07070a" />
    {window && <rect x={90} y={150} width={900} height={640} fill="#0b1422" />}
    <path d="M0 980 L1080 980 L1080 1920 L0 1920 Z" fill="url(#wood)" />
    {[...Array(8)].map((_, i) => <path key={i} d={`M0 ${1010 + i * 120} Q540 ${1000 + i * 120 + 20} 1080 ${1010 + i * 120}`} stroke="#0d0704" strokeWidth={4} fill="none" opacity={0.6} />)}
    <rect width={W} height={H} fill="url(#lampT)" />
    <line x1={540} y1={0} x2={540} y2={60} stroke="#222" strokeWidth={6} />
    <path d="M470 60 L610 60 L640 110 L440 110 Z" fill="#2c2418" />
    <ellipse cx={540} cy={112} rx={100} ry={10} fill="#fff4cc" opacity={0.9 * lamp} />
  </svg>
);

/** The paper napkin, with blue ink written in as `w` (0..1) grows. */
const Napkin: React.FC<{x: number; y: number; s?: number; rot?: number; w?: number; lines?: string[]; sign?: number}> = ({x, y, s = 1, rot = -4, w = 1, lines = ['14 · XII · 2000', 'Lionel Messi', '— C. Rexach'], sign = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 620, height: 620, rotate: `${rot}deg`, scale: String(s), transformOrigin: 'center', background: '#f4f1ea', boxShadow: '0 40px 80px rgba(0,0,0,0.75)', borderRadius: 6, overflow: 'hidden'}}>
    <svg width={620} height={620} style={{position: 'absolute'}}>
      {[...Array(12)].map((_, i) => <line key={'a' + i} x1={0} y1={i * 52 + 26} x2={620} y2={i * 52 + 26} stroke="#e2ddd2" strokeWidth={2} />)}
      {[...Array(12)].map((_, i) => <line key={'b' + i} x1={i * 52 + 26} y1={0} x2={i * 52 + 26} y2={620} stroke="#e8e3d8" strokeWidth={2} />)}
      <rect x={18} y={18} width={584} height={584} fill="none" stroke="#ddd6c7" strokeWidth={6} strokeDasharray="4 10" />
    </svg>
    <div style={{position: 'absolute', left: 50, top: 70, right: 40, clipPath: `inset(0 ${100 - w * 100}% 0 0)`}}>
      {lines.map((l, i) => <div key={i} style={{fontFamily: 'Garamond', fontStyle: 'italic', fontWeight: 600, fontSize: i === 1 ? 92 : 56, color: INK, lineHeight: 1.3, rotate: '-2deg'}}>{l}</div>)}
    </div>
    <svg width={620} height={620} style={{position: 'absolute'}}>
      <path d="M330 520 C 360 460, 390 560, 420 500 S 480 470, 500 520 S 560 490, 590 505" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - sign)} />
    </svg>
  </div>
);

/** 0 s: lamp-lit table, a boy juggling on the floodlit pitch through the window, the napkin already sliding in. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sg = wf('hook', 'signed'), nk = wf('hook', 'napkin');
  const bob = Math.abs(Math.sin(f / 4)) * 90;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.1} to={1.0} y={[-20, 10]}>
        <Table f={f} />
        <AbsoluteFill style={{clipPath: 'inset(150px 90px 1130px 90px)'}}>
          <AbsoluteFill style={{translate: '0px -260px'}}><Stadium f={f} warm={1.1} /></AbsoluteFill>
          <Athlete x={lerp(f, [0, d], [500, 560])} y={770} s={0.5} dir={1} pose={juggle(f)} shirt={GAR} />
          <Ball x={lerp(f, [0, d], [545, 605])} y={740 - bob * 0.6} r={12} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect x={90} y={150} width={900} height={640} fill="none" stroke="#2a2a30" strokeWidth={14} /><line x1={540} y1={150} x2={540} y2={790} stroke="#2a2a30" strokeWidth={10} /></svg>
        <Napkin x={lerp(f, [0, 14], [360, 230], inOut)} y={lerp(f, [0, 14], [1080, 940], inOut)} rot={lerp(f, [0, 14], [8, -4])} w={lerp(f, [0, sg], [0.35, 1])} sign={lerp(f, [sg, nk], [0, 1])} />
      </Cam>
      <Stamp text="RECORD GOALSCORER" x={70} y={180} inF={-10} f={f} color={C.gold} size={124} rot={-2} />
      <Label text="FC BARCELONA · ALL-TIME" x={76} y={320} color="#fff" inF={-10} f={f} size={44} />
      <Stamp text="SIGNED ON A NAPKIN?" x={70} y={820} inF={-10} f={f} color="#fff" size={96} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** September 2000: calendar, Rosario → Barcelona flight arc, then a tiny boy among tall trialists. */
const Trial: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const se = wf('trial', 'september'), ti = wf('trial', 'tiny'), ro = wf('trial', 'rosario'), tr = wf('trial', 'trial');
  const arc = lerp(f, [ro - 6, ro + 16], [0, 1], inOut);
  const pitch = lerp(f, [ti - 4, ti + 4], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <AbsoluteFill style={{opacity: 1 - pitch * 0.85}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#06101c" />
          {[...Array(30)].map((_, i) => <line key={i} x1={0} y1={i * 70} x2={W} y2={i * 70} stroke="#0d1d33" strokeWidth={2} />)}
          <path d="M120 1350 Q 300 1250 260 1600 Q 200 1750 140 1700 Z" fill="#12263f" stroke={C.gold} strokeWidth={2} opacity={0.8} />
          <path d="M760 900 Q 900 850 980 960 Q 940 1050 800 1040 Z" fill="#12263f" stroke={C.gold} strokeWidth={2} opacity={0.8} />
          <circle cx={230} cy={1480} r={14} fill={C.gold} />
          <circle cx={850} cy={960} r={14} fill={C.gold} />
          <path d="M230 1480 Q 420 900 850 960" fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="20 14" pathLength={1000} style={{strokeDashoffset: 0}} opacity={arc} />
          <circle cx={lerp(arc, [0, 1], [230, 850])} cy={lerp(arc, [0, 0.5, 1], [1480, 1100, 960])} r={20} fill="#fff" opacity={arc > 0 && arc < 1 ? 1 : 0} />
          <text x={250} y={1540} fontFamily="Oswald" fontSize={44} fill="#fff" letterSpacing={4} opacity={lerp(f, [ro - 4, ro + 2], [0, 1])}>ROSARIO</text>
          <text x={700} y={890} fontFamily="Oswald" fontSize={44} fill="#fff" letterSpacing={4} opacity={arc}>BARCELONA</text>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: pitch}}>
        <Cam d={d} from={1.0} to={1.08} x={[0, -30]}>
          <Stadium f={f} warm={0.9} />
          {[0, 1, 2].map((k) => <Athlete key={k} x={[170, 700, 930][k]} y={1560} s={1.15} dir={k === 2 ? -1 : 1} pose={standPose(f + k * 9)} shirt={k === 1 ? '#666' : BLU} />)}
          <Athlete x={lerp(f, [ti, d], [330, 480])} y={1580} s={0.68} dir={1} pose={runPose(f / 2.6, 0.9)} shirt={GAR} label="AGE 13" labelO={lerp(f, [ti + 2, ti + 8], [0, 1])} />
          <Ball x={lerp(f, [ti, d], [380, 530])} y={1570} r={18} />
        </Cam>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 70, top: 180, width: 330, background: C.paper, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', opacity: lerp(f, [se - 6, se], [0, 1])}}>
        <div style={{background: GAR, color: '#fff', fontFamily: 'Oswald', fontSize: 32, letterSpacing: 6, textAlign: 'center', padding: 6}}>2000</div>
        <div style={{fontFamily: 'Bebas', fontSize: 84, color: C.ink, textAlign: 'center', lineHeight: 1.1}}>SEPTEMBER</div>
      </div>
      <Stamp text="TRIAL" x={470} y={200} inF={tr - 3} f={f} color={C.gold} size={150} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Height chart on the wall; the small silhouette against it; a night of injections ticks across a week strip. */
const Hormone: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gr = wf('hormone', 'growth'), inj = wf('hormone', 'injections'), ni = wf('hormone', 'night');
  const nights = Math.floor(lerp(f, [inj - 4, d - 10], [0, 7.99], (x) => x));
  return (
    <AbsoluteFill style={{background: '#08080b'}}>
      <Cam d={d} from={1.06} to={1.0} y={[0, 20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="wl" cx="45%" cy="55%" r="55%"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.22} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#121016" /><rect width={W} height={H} fill="url(#wl)" />
          <rect x={560} y={560} width={110} height={1060} fill={C.paper} opacity={0.92} />
          {[...Array(27)].map((_, i) => <line key={i} x1={560} y1={580 + i * 38} x2={560 + (i % 5 === 0 ? 70 : 36)} y2={580 + i * 38} stroke={C.ink} strokeWidth={4} />)}
          <rect y={1620} width={W} height={300} fill="#0a090c" />
          <line x1={420} y1={lerp(f, [gr - 6, gr + 8], [1620, 1205], inOut)} x2={720} y2={lerp(f, [gr - 6, gr + 8], [1620, 1205], inOut)} stroke={C.red} strokeWidth={6} strokeDasharray="16 10" />
        </svg>
        <Athlete x={460} y={1620} s={0.68} dir={1} pose={standPose(f)} shirt={GAR} />
      </Cam>
      <Stamp text="GROWTH HORMONE" x={70} y={180} inF={gr - 4} f={f} color="#fff" size={118} rot={-2} />
      <Label text="DEFICIENCY · DIAGNOSED AS A CHILD" x={76} y={310} color={C.gold} inF={gr + 4} f={f} size={42} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 400, display: 'flex', gap: 12, opacity: lerp(f, [inj - 6, inj], [0, 1])}}>
        {[...Array(7)].map((_, i) => (
          <div key={i} style={{flex: 1, height: 120, background: i < nights ? 'rgba(242,193,78,0.18)' : 'rgba(255,255,255,0.05)', border: `3px solid ${i < nights ? C.gold : '#444'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={60} height={60}><path d="M40 10 A22 22 0 1 0 50 44 A17 17 0 1 1 40 10 Z" fill={i < nights ? C.gold : '#555'} /></svg>
          </div>
        ))}
      </div>
      <Stamp text="INJECTIONS EVERY NIGHT" x={70} y={560} inF={ni - 4} f={f} color={C.gold} size={82} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Barcelona hesitate: boardroom silhouettes shrug; calendar pages tear away OCT → NOV → DEC. */
const Wait: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const he = wf('wait', 'hesitate'), we = wf('wait', 'weeks'), mo = wf('wait', 'months');
  const months = ['SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const pg = lerp(f, [we - 4, mo + 10], [0, 3], (x) => x);
  const cur = Math.min(3, Math.floor(pg)), fr = pg - cur;
  return (
    <AbsoluteFill style={{background: '#060506'}}>
      <Cam d={d} from={1.0} to={1.06}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="lampW" cx="50%" cy="25%" r="60%"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.3} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#060506" /><rect width={W} height={H} fill="url(#lampW)" />
          <rect x={40} y={1460} width={1000} height={80} fill="#22180f" stroke={C.gold} strokeWidth={3} />
        </svg>
        {[220, 540, 860].map((x, k) => <Athlete key={k} ns x={x} y={1470} s={0.8} dir={k === 2 ? -1 : 1} pose={{...standPose(f + k * 11), sh: [f > he ? 60 + Math.sin(f / 6 + k) * 20 : 20, f > he ? -60 - Math.sin(f / 6 + k) * 20 : -20], el: [90, 90]}} shirt={k === 1 ? GAR : BLU} />)}
      </Cam>
      <Label text="FC BARCELONA" x={70} y={180} color="#fff" inF={-4} f={f} size={56} />
      <Stamp text="UNDECIDED" x={70} y={260} inF={he - 3} f={f} color={C.red} size={150} rot={-3} box />
      <div style={{position: 'absolute', left: 300, top: 560, width: 480, height: 400}}>
        {months.map((m, i) => i < cur ? null : (
          <div key={m} style={{position: 'absolute', inset: 0, background: C.paper, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', zIndex: 10 - i, opacity: lerp(f, [we - 8, we - 2], [0, 1]), transformOrigin: 'top center', rotate: i === cur ? `${fr * 30}deg` : '0deg', translate: i === cur ? `${fr * 300}px ${fr * 500}px` : '0px 0px'}}>
            <div style={{background: GAR, color: '#fff', fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, textAlign: 'center', padding: 8}}>2000</div>
            <div style={{fontFamily: 'Bebas', fontSize: 110, color: C.ink, textAlign: 'center', lineHeight: 1.6}}>{m}</div>
          </div>
        ))}
      </div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** The family's ultimatum: a father silhouette on the phone by a packed suitcase; ARGENTINA on a departures board. */
const Patience: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pa = wf('patience', 'patience'), th = wf('patience', 'threaten'), aw = wf('patience', 'away');
  const leave = lerp(f, [aw - 4, d], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#050507'}}>
      <Cam d={d} from={1.08} to={1.0} x={[20, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.3} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient></defs>
          <rect width={W} height={H} fill="#07070a" />
          <rect x={700} y={600} width={260} height={1020} fill="url(#dw)" />
          <rect x={700} y={600} width={260} height={1020} fill="none" stroke="#2a2a30" strokeWidth={10} />
          <rect y={1620} width={W} height={300} fill="#0c0b0e" />
          <rect x={lerp(leave, [0, 1], [420, 760])} y={1440} width={200} height={180} rx={14} fill="#2a2016" stroke={C.gold} strokeWidth={4} />
          <rect x={lerp(leave, [0, 1], [490, 830])} y={1400} width={60} height={44} rx={8} fill="none" stroke={C.gold} strokeWidth={6} />
        </svg>
        <Athlete x={lerp(leave, [0, 1], [300, 640])} y={1620} s={1.15} dir={1} pose={leave > 0 ? walk(f, 0.42) : phonePose(f)} shirt="#777"  />
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 180, background: '#0b0b0d', border: `3px solid ${C.gold}`, padding: '14px 26px', fontFamily: 'Bebas', fontSize: 70, color: '#ffd27a', letterSpacing: 4, display: 'flex', justifyContent: 'space-between'}}>
        <span>DEPARTURES</span><span style={{opacity: f > th ? (Math.floor(f / 6) % 2 ? 1 : 0.55) : 0}}>ARGENTINA</span>
      </div>
      <Label text="HIS FAMILY" x={76} y={340} color={C.gold} inF={pa - 6} f={f} size={52} />
      <Stamp text="ULTIMATUM" x={70} y={420} inF={th - 3} f={f} color={C.red} size={150} rot={-3} box />
      <Label text="THREATEN TO TAKE HIM HOME" x={76} y={560} color="#fff" inF={aw - 6} f={f} size={50} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** 14 December 2000: night tennis courts under lights; a ball bounces; the clubhouse window glows. */
const Club: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = wf('club', 'fourteenth'), te = wf('club', 'tennis');
  const bx = lerp(f % 40, [0, 40], [200, 880]), by = 1450 - Math.abs(Math.sin((f % 40) / 40 * Math.PI * 2)) * 220;
  return (
    <AbsoluteFill style={{background: '#04060a'}}>
      <Cam d={d} from={1.0} to={1.12} y={[0, -40]} origin="50% 40%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="fl2"><stop offset="0%" stopColor="#fff6dc" /><stop offset="100%" stopColor="#fff6dc" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#03050a" />
          {[120, 960].map((x, i) => <g key={i}><line x1={x} y1={300} x2={x} y2={1100} stroke="#333" strokeWidth={10} /><circle cx={x} cy={300} r={160} fill="url(#fl2)" opacity={0.55} /></g>)}
          <rect x={300} y={720} width={480} height={300} fill="#141018" />
          {[0, 1, 2].map((k) => <rect key={k} x={340 + k * 150} y={790} width={110} height={120} fill="#ffd27a" opacity={0.75} />)}
          <path d="M260 720 L540 600 L820 720 Z" fill="#1c1620" />
          <path d="M-100 1100 L1180 1100 L1080 1920 L0 1920 Z" fill="#7a3a24" />
          <path d="M60 1180 L1020 1180 L1060 1850 L20 1850 Z" fill="none" stroke="#f0e6d8" strokeWidth={6} opacity={0.8} />
          <line x1={540} y1={1180} x2={540} y2={1850} stroke="#f0e6d8" strokeWidth={4} opacity={0.6} />
          <rect x={0} y={1480} width={W} height={10} fill="#ddd" />
          {[...Array(20)].map((_, i) => <line key={i} x1={i * 56} y1={1380} x2={i * 56} y2={1480} stroke="#aaa" strokeWidth={2} opacity={0.5} />)}
          <line x1={0} y1={1380} x2={W} y2={1380} stroke="#eee" strokeWidth={8} />
          <circle cx={bx} cy={by} r={16} fill="#d8f04a" style={{filter: 'drop-shadow(0 0 10px #d8f04a)'}} />
        </svg>
      </Cam>
      <Paper top={180} kicker="THURSDAY" head="14 DECEMBER 2000" f={f} inF={fo - 2} size={110} rot={-2} />
      <Label text="A TENNIS CLUB · BARCELONA" x={76} y={460} color={C.gold} inF={te - 4} f={f} size={52} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Inside: Rexach's silhouette reaches across the table, finds no paper, takes the napkin. */
const NapkinScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const re = wf('napkin', 'rexach'), gr = wf('napkin', 'grabs'), pa = wf('napkin', 'paper'), nk = wf('napkin', 'napkin');
  const reach = lerp(f, [gr - 4, pa + 4], [0, 1], inOut);
  const pull = lerp(f, [nk - 4, nk + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} origin="50% 70%">
        <Table f={f} window={false} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={120} y={1140} width={180} height={18} rx={9} fill="#b8b8c0" />
          <ellipse cx={850} cy={1160} rx={110} ry={40} fill="#e9e9ef" opacity={0.85} />
          <ellipse cx={850} cy={1150} rx={70} ry={22} fill="#3a2a1c" />
        </svg>
        <Athlete x={190} y={1130} s={1.05} dir={1} pose={reachPose(reach)} shirt="#888" />
        <Napkin x={lerp(pull, [0, 1], [520, 230])} y={lerp(pull, [0, 1], [1120, 1050])} s={lerp(pull, [0, 1], [0.55, 0.9])} rot={lerp(pull, [0, 1], [12, -3])} w={0} sign={0} />
      </Cam>
      <Stamp text="CARLES REXACH" x={70} y={170} inF={re - 4} f={f} color="#fff" size={120} rot={-2} />
      <Label text="BARCELONA'S SPORTING DIRECTOR" x={76} y={300} color={C.gold} inF={re} f={f} size={42} />
      <Label text="THE NEAREST PAPER…" x={76} y={370} color="#ddd" inF={pa - 4} f={f} size={46} />
      <Stamp text="A NAPKIN" x={70} y={450} inF={nk - 2} f={f} color={C.gold} size={170} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Signature moment: top-down napkin, blue ink writes the commitment line by line; three signatures. */
const Ink: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bl = wf('ink', 'blue'), li = wf('ink', 'lionel'), re = wf('ink', 'regardless'), op = wf('ink', 'opinions');
  const lines = ['…agrees, under his', 'responsibility, to sign', 'the player LIONEL MESSI', 'regardless of any', 'dissenting opinions…'];
  const at = [bl - 4, bl + 10, li - 6, re - 4, re + 12];
  return (
    <AbsoluteFill style={{background: '#0a0806'}}>
      <Cam d={d} from={1.0} to={1.12} origin="50% 55%" rot={[-1, 1]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#140c06" />
          <defs><radialGradient id="lampI" cx="50%" cy="50%" r="60%"><stop offset="0%" stopColor="#ffe3a0" stopOpacity={0.35} /><stop offset="100%" stopColor="#ffe3a0" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#lampI)" />
        </svg>
        <div style={{position: 'absolute', left: 80, top: 480, width: 920, height: 940, background: '#f4f1ea', rotate: '-2deg', boxShadow: '0 40px 80px rgba(0,0,0,0.75)', overflow: 'hidden'}}>
          <svg width={920} height={940} style={{position: 'absolute'}}>
            {[...Array(18)].map((_, i) => <line key={'a' + i} x1={0} y1={i * 52 + 26} x2={920} y2={i * 52 + 26} stroke="#e4dfd4" strokeWidth={2} />)}
            {[...Array(18)].map((_, i) => <line key={'b' + i} x1={i * 52 + 26} y1={0} x2={i * 52 + 26} y2={940} stroke="#e9e4da" strokeWidth={2} />)}
          </svg>
          <div style={{position: 'absolute', left: 60, top: 60, right: 40}}>
            {lines.map((l, i) => (
              <div key={i} style={{fontFamily: 'Garamond', fontStyle: 'italic', fontWeight: 600, fontSize: i === 2 ? 74 : 66, color: INK, lineHeight: 1.45, clipPath: `inset(0 ${100 - lerp(f, [at[i], at[i] + 14], [0, 100], (x) => x)}% 0 0)`, background: i >= 3 && f > op ? 'rgba(242,193,78,0.35)' : 'none'}}>{l}</div>
            ))}
          </div>
          <svg width={920} height={940} style={{position: 'absolute'}}>
            {[0, 1, 2].map((k) => {
              const s0 = op + 2 + k * 6;
              return <path key={k} d={`M${80 + k * 280} ${800 + (k % 2) * 30} c 30 -60, 60 50, 90 -10 s 70 -30, 110 10`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - lerp(f, [s0, s0 + 8], [0, 1]))} />;
            })}
          </svg>
        </div>
        <div style={{position: 'absolute', left: lerp(f, [li - 6, re + 12, d], [620, 700, 760]), top: lerp(f, [li - 6, re + 12, d], [720, 1020, 1300]), width: 22, height: 330, background: 'linear-gradient(90deg,#1b2a6a,#3550b8)', rotate: '28deg', borderRadius: 8, boxShadow: '0 20px 30px rgba(0,0,0,0.5)'}} />
      </Cam>
      <Label text="THE NAPKIN · 14 DEC 2000 (TRANSLATED)" x={70} y={190} color={C.gold} inF={-6} f={f} size={42} />
      <Stamp text="IN BLUE INK" x={70} y={260} inF={bl - 3} f={f} color="#9fb6ff" size={110} rot={-2} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Match-cut: the boy grows into a man on a floodlit pitch; a goal counter rolls to 672. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bo = wf('payoff', 'boy'), sc = wf('payoff', 'scored'), go = wf('payoff', 'goals'), ev = wf('payoff', 'ever');
  const grow = lerp(f, [bo - 2, sc + 6], [0, 1], inOut);
  const n = Math.round(lerp(f, [sc - 2, go + 4], [0, 672], (x) => 1 - Math.pow(1 - x, 3)));
  const cyc = (f % 16) / 16;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.15} to={1.02} x={[30, -30]} origin="50% 75%">
        <Stadium f={f} flash={f > sc} warm={1.2} />
        <Goal x={820} ripple={f > sc && cyc < 0.5 ? 1 - cyc * 2 : 0} f={f} />
        <Athlete x={grow < 1 ? 420 : lerp(cyc, [0, 1], [300, 560])} y={1520} s={lerp(grow, [0, 1], [0.68, 1.2])} dir={1} pose={grow < 1 ? standPose(f) : cyc < 0.6 ? runPose(f / 2.4, 1) : kickPose(lerp(cyc, [0.6, 0.9], [0, 1]))} shirt={GAR} />
        <Ball x={grow < 1 ? 470 : cyc < 0.7 ? lerp(cyc, [0, 0.7], [380, 620]) : lerp(cyc, [0.7, 1], [620, 930])} y={grow < 1 ? 1510 : cyc < 0.7 ? 1510 : lerp(cyc, [0.7, 1], [1510, 1220])} r={20} glow={grow >= 1 && cyc > 0.7 ? '#f2c14e' : undefined} />
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: 'Bebas', fontSize: 300, lineHeight: 1, color: C.gold, textShadow: '0 10px 40px rgba(0,0,0,0.9)', opacity: lerp(f, [sc - 6, sc], [0, 1])}}>{n}</div>
      <Label text="GOALS FOR BARCELONA" x={0} y={480} color="#fff" inF={go - 4} f={f} size={60} />
      <Stamp text="MORE THAN ANYONE. EVER." x={70} y={580} inF={ev - 6} f={f} color={C.gold} size={92} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Auction room: napkin in a glass case under a spotlight; paddles rise; price climbs; gavel; SOLD. */
const Auction: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const y2 = wf('auction', '2024'), au = wf('auction', 'auction'), po = wf('auction', 'pounds'), th = wf('auction', 'thousand');
  const price = Math.round(lerp(f, [au - 2, th], [300000, 762400], (x) => 1 - Math.pow(1 - x, 2)) / 100) * 100;
  const gav = lerp(f, [po - 6, po, po + 4], [0, 1, 0.6]);
  return (
    <AbsoluteFill style={{background: '#060507'}}>
      <Cam d={d} from={1.0} to={1.08}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="spA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.4} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient></defs>
          <rect width={W} height={H} fill="#0a080c" />
          <path d="M440 0 L640 0 L820 1250 L260 1250 Z" fill="url(#spA)" />
          <rect x={330} y={1030} width={420} height={260} fill="#1a1418" stroke={C.gold} strokeWidth={4} />
          <rect x={360} y={740} width={360} height={290} fill="rgba(200,230,255,0.08)" stroke="#9fc4e0" strokeWidth={3} />
          <rect y={1500} width={W} height={420} fill="#0e0c10" />
        </svg>
        <Napkin x={232} y={575} s={0.44} rot={-3} w={1} sign={1} />
        {[...Array(9)].map((_, i) => {
          const up = f > au + i * 4 && i % 3 !== 2;
          const x = 90 + i * 115;
          return (
            <React.Fragment key={i}>
              <Athlete ns x={x} y={1780} s={0.7} dir={i % 2 ? 1 : -1} pose={up ? {...standPose(f + i), sh: [170, -10], el: [10, 20]} : standPose(f + i * 5)} shirt="#555" />
              {up && <div style={{position: 'absolute', left: x - 24 + (i % 2 ? 50 : -50) * 0.1, top: 1260, width: 50, height: 60, background: C.gold, borderRadius: 25}} />}
            </React.Fragment>
          );
        })}
      </Cam>
      <Label text="AUCTION · MAY 2024" x={70} y={180} color={C.gold} inF={y2 - 6} f={f} size={56} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', fontFamily: 'Bebas', fontSize: 210, color: '#fff', textShadow: '0 10px 40px #000', opacity: lerp(f, [au - 6, au], [0, 1])}}>£{price.toLocaleString('en-GB')}</div>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(860,${1000}) rotate(${-40 + gav * 40})`}><rect x={-10} y={0} width={20} height={170} fill="#6b4a2a" /><rect x={-60} y={-30} width={120} height={60} rx={10} fill="#8a5c33" /></g>
      </svg>
      <Stamp text="SOLD" x={620} y={540} inF={po - 2} f={f} color={C.red} size={170} rot={-8} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Loop: back to the frame-0 table; the napkin, the boy through the window. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bob = Math.abs(Math.sin(f / 4)) * 90;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d + 30} from={1.04} to={1.1} y={[0, -10]}>
        <Table f={f} />
        <AbsoluteFill style={{clipPath: 'inset(150px 90px 1130px 90px)'}}>
          <AbsoluteFill style={{translate: '0px -260px'}}><Stadium f={f} warm={1.1} /></AbsoluteFill>
          <Athlete x={560} y={770} s={0.5} dir={1} pose={juggle(f)} shirt={GAR} />
          <Ball x={605} y={740 - bob * 0.6} r={12} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect x={90} y={150} width={900} height={640} fill="none" stroke="#2a2a30" strokeWidth={14} /><line x1={540} y1={150} x2={540} y2={790} stroke="#2a2a30" strokeWidth={10} /></svg>
        <Napkin x={230} y={940} rot={-4} w={1} sign={1} />
      </Cam>
      <Stamp text="NOT BAD" x={70} y={180} inF={2} f={f} color="#fff" size={150} rot={-2} />
      <Stamp text="FOR A NAPKIN" x={70} y={340} inF={10} f={f} color={C.gold} size={110} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

export const MessiVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, trial: Trial, hormone: Hormone, wait: Wait, patience: Patience, club: Club, napkin: NapkinScene, ink: Ink, payoff: Payoff, auction: Auction, loop: Loop}} cuts={['payoff', 'loop']} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['record', 'napkin', 'rosario', 'thirteenyearold', 'injections', 'months', 'patience', 'december', 'rexach', 'blue', 'messi', 'opinions', 'seventytwo', 'ever', 'sold', 'pounds']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const messiFrames = Math.ceil((timing.duration + 0.5) * FPS);
