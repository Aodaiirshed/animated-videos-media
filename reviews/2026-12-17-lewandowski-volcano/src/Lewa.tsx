import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Lewa_scenes.json';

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
      {label && <text x={x} y={y - 560 * s} textAnchor="middle" fontFamily="Bebas" fontSize={46} fill={'#fff'} opacity={labelO} letterSpacing={3} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 8}}>{label}</text>}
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
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.35)' : 'none'}}>{text}</div>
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

const INK = '#1d3fae';
const walk = (f: number, amp = 0.4): Pose => runPose(f / 4.5, amp);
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

/** Generic two-handled cup (not a replica of any real trophy). */
const Cup: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) scale(${s})`} style={{filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,214,120,0.9))`}}>
      <path d="M-90 -260 L90 -260 Q86 -120 30 -80 L18 -20 L50 0 L-50 0 L-18 -20 L-30 -80 Q-86 -120 -90 -260 Z" fill="#d9b24a" stroke="#fff3c0" strokeWidth={4} />
      <path d="M-88 -235 Q-190 -250 -170 -160 Q-150 -100 -48 -110" fill="none" stroke="#d9b24a" strokeWidth={16} />
      <path d="M88 -235 Q190 -250 170 -160 Q150 -100 48 -110" fill="none" stroke="#d9b24a" strokeWidth={16} />
      <rect x={-60} y={0} width={120} height={30} fill="#8a6a1e" />
    </g>
  </svg>
);

/* ---------- Lewandowski, Blackburn and the volcano (2010 → 2012) ----------
 Identity: tints only. No crests, no real kits, no shirt numbers. STR = the striker (neutral pale tint until Dortmund),
 BVB = yellow tint, BLK = Blackburn blue tint, BAY = red tint. */
const STR = '#c9d2de', BVB = '#f5c400', BLK = '#3b6fd6', BAY = '#d6342c', ASH = '#8d8a86';

/** Volcano on the horizon with a rolling ash plume and lava glow. k = eruption strength 0..1.5, spread = how far the plume reaches right. */
const Volcano: React.FC<{f: number; k: number; spread: number; x?: number; y?: number; s?: number}> = ({f, k, spread, x = 300, y = 1050, s = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <radialGradient id="lava" cx="50%" cy="100%" r="80%"><stop offset="0%" stopColor="#fff0a0" /><stop offset="30%" stopColor="#ff7a1a" /><stop offset="100%" stopColor="#ff3a00" stopOpacity={0} /></radialGradient>
      <radialGradient id="puff"><stop offset="0%" stopColor="#b9b4ad" stopOpacity={0.95} /><stop offset="70%" stopColor="#6d6964" stopOpacity={0.8} /><stop offset="100%" stopColor="#3c3a38" stopOpacity={0} /></radialGradient>
    </defs>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={-330} rx={230} ry={170 * k} fill="url(#lava)" opacity={0.75 * Math.min(1, k)} />
      {[...Array(26)].map((_, i) => {
        const r = (q: string) => random(`pl-${i}-${q}`);
        const age = ((f * (1.1 + r('v')) + r('o') * 120) % 120) / 120; // 0..1 life of the puff
        const px = age * spread * (0.7 + r('x') * 0.6) + Math.sin(f / 20 + i) * 20;
        const py = -360 - age * (520 + r('y') * 300) * Math.min(1.2, k);
        const rr = (60 + age * 220 + r('s') * 60) * (0.6 + 0.4 * k);
        return <circle key={i} cx={px} cy={py} r={rr} fill="url(#puff)" opacity={(1 - age * 0.55) * Math.min(1, k + 0.2)} />;
      })}
      {[...Array(16)].map((_, i) => {
        const r = (q: string) => random(`bomb-${i}-${q}`);
        const t = ((f * 1.6 + r('o') * 40) % 40) / 40;
        const vx = (r('x') - 0.5) * 340, vy = -420 - r('y') * 380;
        return <circle key={'b' + i} cx={vx * t} cy={-340 + vy * t + 620 * t * t} r={6 + r('s') * 6} fill="#ffb02e" opacity={k * (1 - t)} style={{filter: 'drop-shadow(0 0 10px #ff7a1a)'}} />;
      })}
      <path d="M-520 40 L-150 -330 Q0 -360 150 -330 L520 40 Z" fill="#0d0b0a" />
      <path d="M-150 -330 Q0 -360 150 -330 L120 -300 Q0 -320 -120 -300 Z" fill="#ff6a10" opacity={0.85 * Math.min(1, k)} />
      {[-60, 20, 70].map((o, i) => <path key={i} d={`M${o} -320 Q${o + 30} -200 ${o - 20 + i * 30} ${-60 + i * 30}`} stroke="#ff5a00" strokeWidth={6} fill="none" opacity={0.6 * Math.min(1, k)} />)}
    </g>
  </svg>
);

/** Plane silhouette, nose to the right. */
const Plane: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; color?: string}> = ({x, y, s = 1, rot = 0, o = 1, color = '#0b0c10'}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-200 -10 L160 -14 Q215 -10 222 4 Q214 16 160 16 L-200 12 Q-215 0 -200 -10 Z" fill={color} stroke="rgba(255,214,120,0.7)" strokeWidth={2.5} />
      <path d="M-20 4 L-90 120 L-50 120 L60 6 Z" fill={color} stroke="rgba(255,214,120,0.6)" strokeWidth={2} />
      <path d="M-170 -8 L-210 -90 L-180 -90 L-130 -10 Z" fill={color} stroke="rgba(255,214,120,0.6)" strokeWidth={2} />
      {[...Array(9)].map((_, i) => <rect key={i} x={-120 + i * 28} y={-5} width={12} height={8} rx={2} fill="#ffe9a8" opacity={0.55} />)}
    </g>
  </svg>
);

/** Night sky with stars. */
const Sky: React.FC<{f: number; tint?: string}> = ({f, tint = '#0b1220'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#020308" /><stop offset="100%" stopColor={tint} /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#nsky)" />
    {[...Array(50)].map((_, i) => <circle key={i} cx={random('sx' + i) * W} cy={random('sy' + i) * 900} r={1.8} fill="#fff" opacity={0.2 + 0.5 * Math.abs(Math.sin(f / 11 + i))} />)}
  </svg>
);

const Big: React.FC<{text: string; top: number; f: number; inF: number; color?: string; size?: number}> = ({text, top, f, inF, color = '#fff', size = 170}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: 'Bebas', fontSize: size, color, lineHeight: 1, letterSpacing: 4, textShadow: '0 10px 40px #000', opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 10], [1.12, 1]))}}>{text}</div>
);

/** 0 s: the volcano is already erupting behind the backlit striker; LEWANDOWSKI + VOLCANO readable muted at frame 0. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vo = wf('hook', 'volcano'), er = wf('hook', 'erupted');
  const k = 0.75 + lerp(f, [vo - 2, er + 4], [0, 0.7]);
  const shake = f > vo && f < er + 14 ? Math.sin(f * 2.7) * 6 : 0;
  return (
    <AbsoluteFill style={{background: '#030306'}}>
      <Cam d={d} from={1.1} to={1.0} y={[-20, 10]} x={[shake, shake]} origin="50% 70%">
        <Sky f={f} tint="#2a1408" />
        <Volcano f={f + 60} k={k} spread={lerp(f, [0, d], [500, 900])} x={330} y={1180} s={1.05} />
        <Plane x={lerp(f, [0, d], [560, 760])} y={lerp(f, [0, d], [880, 860])} s={0.75} rot={-4} o={lerp(f, [er, er + 10], [1, 0.25])} />
        <svg width={W} height={H} style={{position: 'absolute'}}><rect y={1250} width={W} height={670} fill="#060507" /></svg>
        <Athlete x={760} y={1560} s={1.25} dir={-1} pose={standPose(f)} shirt={STR} />
        <Particles n={60} color="#9a948c" seed="ash0" speed={1.2} size={[3, 8]} dir={[0.6, 0.5]} opacity={0.5} />
      </Cam>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0) 42%)'}} />
      <Label text="BLACKBURN WANTED" x={76} y={170} color={C.gold} inF={-10} f={f} size={56} />
      <div style={{position: 'absolute', left: 64, top: 240, fontFamily: 'Bebas', fontSize: 168, color: '#fff', lineHeight: 1, letterSpacing: 3, textShadow: '0 8px 30px #000'}}>LEWANDOWSKI</div>
      <div style={{position: 'absolute', left: 70, top: 440, scale: String(lerp(f, [vo - 2, vo + 3, vo + 10], [1, 1.14, 1])), transformOrigin: '0% 50%'}}>
        <Stamp text="THEN… A VOLCANO" x={0} y={0} inF={-10} f={f} color={C.red} size={116} rot={-3} box />
      </div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** 2010: Lech Poznań, Poland. Year snaps in, age stamp, the striker strikes into a net. */
const Poznan: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('poznan', 'twentyten'), ag = wf('poznan', 'twentyoneyearold'), st = wf('poznan', 'striker'), le = wf('poznan', 'lech');
  const kick = lerp(f, [st - 4, st + 6], [0, 1]);
  const bx = kick < 1 ? lerp(kick, [0, 1], [610, 640]) : lerp(f, [st + 6, st + 16], [640, 930]);
  const by = kick < 1 ? 1560 : lerp(f, [st + 6, st + 16], [1560, 1260]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08} x={[0, -30]} origin="60% 75%">
        <Stadium f={f} flash={f > st + 16} warm={1.0} />
        <Goal x={830} ripple={f > st + 16 ? 1 : 0} f={f} />
        <Athlete x={500} y={1590} s={1.2} dir={1} pose={kick > 0 ? kickPose(kick) : runPose(f / 3, 0.7)} shirt={STR} />
        <Ball x={bx} y={by} r={22} glow={f > st + 6 ? '#f2c14e' : undefined} />
      </Cam>
      <Big text="2010" top={150} f={f} inF={tw - 3} color={C.gold} size={220} />
      <Stamp text="AGE 21" x={600} y={420} inF={ag - 2} f={f} color={C.gold} size={110} rot={3} />
      <Stamp text="STRIKER" x={70} y={400} inF={st - 2} f={f} color="#fff" size={130} rot={-2} box />
      <Label text="LECH POZNAŃ · POLAND" x={76} y={590} color={C.gold} inF={le - 3} f={f} size={58} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Allardyce's offer slides across the desk; then a boarding pass: he books the flight. */
const Offer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sa = wf('offer', 'sam'), of = wf('offer', 'offer'), bo = wf('offer', 'books'), cl = wf('offer', 'club');
  const slide = lerp(f, [sa - 2, of + 6], [0, 1], inOut);
  const pass = lerp(f, [bo - 4, bo + 10], [0, 1], inOut);
  const stampP = lerp(f, [cl - 2, cl + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#060506'}}>
      <Cam d={d} from={1.06} to={1.0}>
        <Table f={f} window={false} />
        <div style={{position: 'absolute', left: lerp(slide, [0, 1], [-720, 90]), top: 1010, width: 600, height: 470, background: C.paper, rotate: '-5deg', boxShadow: '0 40px 80px rgba(0,0,0,0.7)', padding: '28px 36px'}}>
          <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>BLACKBURN ROVERS · 2010</div>
          <div style={{fontFamily: 'Bebas', fontSize: 130, color: C.ink, marginTop: 18, lineHeight: 1}}>OFFER</div>
          <div style={{fontFamily: 'Oswald', fontSize: 36, color: '#3a3226', letterSpacing: 3, marginTop: 8}}>FOR: R. LEWANDOWSKI</div>
          <div style={{marginTop: 26, borderBottom: '3px dashed #3a3226', width: 360, fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 38, color: '#999'}}>signature</div>
        </div>
        <div style={{position: 'absolute', left: lerp(pass, [0, 1], [1200, 470]), top: 1270, width: 560, height: 250, background: '#f3f1ea', rotate: '6deg', borderRadius: 18, boxShadow: '0 30px 60px rgba(0,0,0,0.7)', overflow: 'hidden', opacity: pass > 0 ? 1 : 0}}>
          <div style={{background: C.gold, height: 62, fontFamily: 'Oswald', fontWeight: 600, fontSize: 32, letterSpacing: 6, color: '#111', padding: '10px 24px'}}>BOARDING PASS</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 24px', fontFamily: 'Bebas', fontSize: 84, color: '#111', lineHeight: 1}}>
            <span>POZNAŃ</span>
            <svg width={70} height={40}><path d="M4 20 L56 20 M44 8 L60 20 L44 32" stroke="#111" strokeWidth={6} fill="none" /></svg>
            <span>ENGLAND</span>
          </div>
          <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 4, color: '#555', paddingLeft: 24}}>VISIT · BLACKBURN ROVERS</div>
        </div>
      </Cam>
      <Label text="SAM ALLARDYCE'S BLACKBURN" x={70} y={170} color={C.gold} inF={sa - 3} f={f} size={54} />
      <Stamp text="AN OFFER" x={70} y={250} inF={of - 2} f={f} color="#fff" size={150} rot={-2} />
      <Stamp text="FLIGHT BOOKED" x={70} y={450} inF={bo - 1} f={f} color={C.gold} size={110} rot={-4} box />
      <div style={{position: 'absolute', left: 70, top: 640, fontFamily: 'Oswald', fontWeight: 600, fontSize: 46, letterSpacing: 6, color: '#fff', opacity: stampP, textShadow: '0 3px 14px #000'}}>TO SEE THE CLUB</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Schematic map (labelled points, no coastlines): Iceland erupts, the ash cloud rolls south-east over England and the flight route. */
const MAPP = {ice: [230, 520], eng: [470, 1040], pol: [840, 1110]} as const;
const Ash: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vo = wf('ash', 'volcano'), ic = wf('ash', 'iceland'), er = wf('ash', 'erupts'), as = wf('ash', 'ash'), gr = wf('ash', 'grounds'), eu = wf('ash', 'europe');
  const spread = lerp(f, [er - 4, eu + 6], [0.15, 1], inOut);
  const route = lerp(f, [0, 14], [0, 1]);
  const burst = lerp(f, [er - 2, er + 6, er + 24], [0, 1, 0.6]);
  return (
    <AbsoluteFill style={{background: '#04060a'}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, -20]} y={[0, -30]} origin="40% 50%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#05080e" />
          {[...Array(14)].map((_, i) => <line key={'v' + i} x1={i * 80} y1={0} x2={i * 80} y2={H} stroke="#0f1a2a" strokeWidth={2} />)}
          {[...Array(24)].map((_, i) => <line key={'h' + i} x1={0} y1={i * 80} x2={W} y2={i * 80} stroke="#0f1a2a" strokeWidth={2} />)}
          <path d={`M${MAPP.pol[0]} ${MAPP.pol[1]} Q 680 900 ${MAPP.eng[0]} ${MAPP.eng[1]}`} stroke={C.gold} strokeWidth={8} fill="none" strokeDasharray="22 16" pathLength={1000} strokeDashoffset={1000 * (1 - route)} opacity={f > gr + 4 ? 0.35 : 1} />
          {f > gr + 4 && <g transform="translate(655 945)" opacity={lerp(f, [gr + 4, gr + 10], [0, 1])}><path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke={C.red} strokeWidth={16} strokeLinecap="round" /></g>}
          {Object.entries(MAPP).map(([k, p]) => <circle key={k} cx={p[0]} cy={p[1]} r={k === 'ice' ? 18 + burst * 14 : 14} fill={k === 'ice' ? '#ff6a10' : '#fff'} style={{filter: `drop-shadow(0 0 ${k === 'ice' ? 30 : 10}px ${k === 'ice' ? '#ff6a10' : '#fff'})`}} />)}
          {[...Array(34)].map((_, i) => {
            const r = (q: string) => random(`ac-${i}-${q}`);
            const t = r('t') * spread;
            const cx = MAPP.ice[0] + t * 820 + (r('x') - 0.5) * 240 * t + Math.sin(f / 25 + i) * 14;
            const cy = MAPP.ice[1] + t * 620 + (r('y') - 0.5) * 300 * t;
            return <circle key={i} cx={cx} cy={cy} r={(70 + r('s') * 110) * (0.5 + t)} fill={ASH} opacity={0.5} style={{filter: 'blur(10px)'}} />;
          })}
        </svg>
        <Plane x={lerp(f, [0, gr], [800, 690])} y={lerp(f, [0, gr], [1060, 990])} s={0.32} rot={-160} o={f > gr + 2 ? 0.3 : 1} color="#e8e8ee" />
      </Cam>
      <Label text="ICELAND" x={MAPP.ice[0] + 40} y={MAPP.ice[1] - 30} color="#ff9a4a" inF={ic - 3} f={f} size={52} />
      <Label text="ENGLAND" x={MAPP.eng[0] - 280} y={MAPP.eng[1] + 30} color="#fff" inF={0} f={f} size={46} />
      <Label text="POLAND" x={MAPP.pol[0] - 120} y={MAPP.pol[1] + 40} color="#fff" inF={0} f={f} size={46} />
      <Stamp text="ERUPTION" x={500} y={300} inF={er - 2} f={f} color={C.red} size={120} rot={-3} box />
      <Stamp text="ASH CLOUD" x={70} y={1300} inF={as - 2} f={f} color="#d8d4cc" size={110} rot={-2} />
      <Label text="FLIGHTS GROUNDED · NORTHERN EUROPE" x={76} y={1430} color={C.gold} inF={gr - 2} f={f} size={42} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Signature moment: departure board flips to CANCELLED; ash haze outside the gate window; the striker sits with his bag. */
const Grounded: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ne = wf('grounded', 'never', 0), tr = wf('grounded', 'trip'), ha = wf('grounded', 'happens');
  const flip = lerp(f, [ne - 2, ne + 8], [0, 1]);
  const rows = [['08:40', 'WARSAW'], ['09:15', 'ENGLAND'], ['09:50', 'BERLIN'], ['10:30', 'OSLO']];
  return (
    <AbsoluteFill style={{background: '#040406'}}>
      <Cam d={d} from={1.0} to={1.07} origin="50% 40%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#07070a" />
          <rect x={0} y={760} width={W} height={560} fill="#4a4743" />
          {[...Array(30)].map((_, i) => <circle key={i} cx={(random('hz' + i) * W + f * 2) % W} cy={780 + random('hy' + i) * 500} r={60 + random('hr' + i) * 80} fill="#77726c" opacity={0.25} style={{filter: 'blur(14px)'}} />)}
        </svg>
        <Plane x={650} y={1150} s={1.0} rot={0} o={0.8} color="#1a1a1f" />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 270 - 10} y={740} width={24} height={600} fill="#0c0c0f" />)}
          <rect x={0} y={1320} width={W} height={600} fill="#0b0a0c" />
        </svg>
        <Athlete x={200} y={1530} s={1.15} dir={1} pose={bendPose(lerp(f, [tr - 4, tr + 10], [0.2, 0.55]))} shirt={STR} />
        <svg width={W} height={H} style={{position: 'absolute'}}><rect x={330} y={1420} width={150} height={110} rx={14} fill="#16161a" stroke="rgba(255,214,120,0.6)" strokeWidth={3} /><path d="M370 1420 Q405 1380 440 1420" stroke="#16161a" strokeWidth={10} fill="none" /></svg>
      </Cam>
      <div style={{position: 'absolute', left: 60, right: 60, top: 150, background: '#0a0a0a', border: `3px solid ${C.gold}`, padding: '14px 24px', boxShadow: '0 20px 60px #000'}}>
        <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 34, letterSpacing: 8, color: C.gold, borderBottom: '2px solid #333', paddingBottom: 8}}>DEPARTURES · POZNAŃ</div>
        {rows.map(([t, dst], i) => {
          const isOurs = i === 1;
          const t0 = ne - 2 + (isOurs ? 0 : 6 + i * 3);
          const st = f > t0 ? 'CANCELLED' : 'BOARDING';
          const rot = lerp(f, [t0, t0 + 6], [90, 0]);
          return (
            <div key={i} style={{display: 'flex', fontFamily: 'Bebas', fontSize: isOurs ? 78 : 62, lineHeight: 1.15, color: isOurs ? '#fff' : '#8a8a8a', gap: 26}}>
              <span style={{width: isOurs ? 170 : 140}}>{t}</span>
              <span style={{flex: 1}}>{dst}</span>
              <span style={{color: st === 'CANCELLED' ? C.red : '#5fd16a', display: 'inline-block', rotate: `x ${f > t0 ? rot : 0}deg`}}>{st}</span>
            </div>
          );
        })}
      </div>
      <Stamp text="NEVER TAKES OFF" x={70} y={620} inF={ne - 1} f={f} color={C.red} size={120} rot={-4} box />
      <Label text="THE TRIP NEVER HAPPENS" x={76} y={820} color="#fff" inF={ha - 6} f={f} size={54} />
      <Vignette strength={0.45} />
      <AbsoluteFill style={{opacity: flip * 0}} />
    </AbsoluteFill>
  );
};

/** That summer: yellow-lit stadium, a four-year contract signs itself; INSTEAD. */
const Dortmund: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const su = wf('dortmund', 'summer'), bo = wf('dortmund', 'borussia'), si = wf('dortmund', 'signed'), ins = wf('dortmund', 'instead');
  const sign = lerp(f, [si - 2, si + 12], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#070602'}}>
      <Cam d={d} from={1.08} to={1.0} y={[0, 10]}>
        <Stadium f={f} warm={1.2} />
        <AbsoluteFill style={{background: 'rgba(245,196,0,0.22)', mixBlendMode: 'color'}} />
        <Athlete x={lerp(f, [0, d], [880, 780])} y={1600} s={1.25} dir={-1} pose={walk(f, 0.35)} shirt={BVB} />
        <div style={{position: 'absolute', left: 80, top: 1030, width: 560, height: 430, background: C.paper, rotate: '-4deg', boxShadow: '0 40px 80px rgba(0,0,0,0.7)', padding: '26px 34px', opacity: lerp(f, [bo - 6, bo + 2], [0, 1]), scale: String(lerp(f, [bo - 6, bo + 4], [1.3, 1]))}}>
          <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 5, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>BORUSSIA DORTMUND</div>
          <div style={{fontFamily: 'Bebas', fontSize: 104, color: C.ink, marginTop: 16, lineHeight: 1}}>4-YEAR CONTRACT</div>
          <svg width={420} height={120}><path d="M10 80 C 60 10, 90 110, 140 50 S 220 20, 260 70 S 340 40, 400 60" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - sign)} /></svg>
        </div>
      </Cam>
      <Label text="SUMMER 2010" x={70} y={170} color={C.gold} inF={su - 4} f={f} size={60} />
      <Stamp text="DORTMUND" x={70} y={250} inF={bo - 2} f={f} color={BVB} size={170} rot={-2} />
      <Stamp text="INSTEAD" x={520} y={480} inF={ins - 2} f={f} color="#fff" size={120} rot={-6} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** May 2012, rain: a late header, Blackburn 0–1 Wigan, full-time; heads down; RELEGATED. */
const Relegated: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('relegated', 'two'), ma = wf('relegated', 'may'), bl = wf('relegated', 'blackburn'), lo = wf('relegated', 'lose'), wi = wf('relegated', 'wigan'), re = wf('relegated', 'relegated');
  const yr = Math.round(lerp(f, [tw - 2, ma], [2010, 2012], (x) => x));
  const hd = lerp(f, [bl, lo + 6], [0, 1]);
  const sc = f > lo + 6 ? 1 : 0;
  const bx = lerp(hd, [0, 0.7, 1], [120, 560, 900]), by = lerp(hd, [0, 0.7, 1], [1050, 1330, 1240]);
  return (
    <AbsoluteFill style={{background: '#04060a'}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, 20]} origin="50% 70%">
        <Stadium f={f} warm={0.55} flash={f > lo + 6 && f < lo + 30} />
        <AbsoluteFill style={{background: 'rgba(40,60,110,0.3)', mixBlendMode: 'multiply'}} />
        <Goal x={830} ripple={f > lo + 6 ? 1 : 0} f={f} />
        {[200, 450, 680].map((x, k) => <Athlete key={k} x={x} y={1590 + k * 10} s={1.0} dir={k === 2 ? -1 : 1} pose={f > re - 6 ? bendPose(lerp(f, [re - 6, re + 8], [0.1, 0.8])) : f > wi ? bendPose(0.25) : runPose(f / 3.4 + k, 0.4)} shirt={BLK} />)}
        {hd > 0 && hd < 1 && <Ball x={bx} y={by} r={20} glow="#f2c14e" />}
        <Particles n={140} color="#a9c2ff" seed="rain" speed={6} size={[2, 3]} dir={[-0.15, 3]} opacity={0.45} />
      </Cam>
      <Big text={String(yr)} top={150} f={f} inF={tw - 3} color={C.gold} size={180} />
      <Label text="7 MAY 2012 · EWOOD PARK" x={90} y={330} color="#fff" inF={ma - 2} f={f} size={46} />
      <Board h="BLACKBURN" aw="WIGAN" a={0} b={sc} clock={f > wi ? 'FULL-TIME' : 'PREMIER LEAGUE'} f={f} y={410} fs={88} flipF={lo + 6} />
      <Stamp text="RELEGATED" x={70} y={660} inF={re - 2} f={f} color={C.red} size={170} rot={-4} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Five days later, the cup final: three goal beats, HAT-TRICK. */
const Final: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('final', 'five'), le = wf('final', 'lewandowski'), sc = wf('final', 'scores'), ha = wf('final', 'hattrick'), cu = wf('final', 'final');
  const goals = [sc - 4, ha - 2, ha + 8];
  const g = goals.filter((t) => f >= t).length;
  const last = goals[Math.max(0, g - 1)];
  const sh = lerp(f, [last, last + 8], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[30, -30]} origin="55% 75%">
        <Stadium f={f} flash={g > 0} warm={1.3} />
        <AbsoluteFill style={{background: 'rgba(245,196,0,0.12)', mixBlendMode: 'color'}} />
        <Goal x={830} ripple={g > 0 && f > last + 6 ? 1 : 0} f={f} />
        <Athlete x={lerp(f, [0, d], [460, 560])} y={1590} s={1.25} dir={1} pose={g > 0 && f < last + 10 ? kickPose(sh) : g > 0 ? celebPose(f) : runPose(f / 2.6, 0.8)} shirt={BVB} label="LEWANDOWSKI" labelO={lerp(f, [le - 3, le + 3], [0, 1])} />
        {g > 0 && f < last + 12 && <Ball x={lerp(sh, [0, 1], [640, 960])} y={lerp(sh, [0, 1], [1570, 1250])} r={22} glow="#f2c14e" />}
      </Cam>
      <Label text="5 DAYS LATER · 12 MAY 2012" x={70} y={170} color={C.gold} inF={fi - 4} f={f} size={54} />
      <Label text="GERMAN CUP FINAL" x={70} y={240} color="#fff" inF={cu - 4} f={f} size={60} />
      <div style={{position: 'absolute', left: 70, top: 330, display: 'flex', gap: 24}}>
        {[0, 1, 2].map((k) => <svg key={k} width={120} height={120} style={{opacity: g > k ? 1 : 0.18, scale: String(g > k ? lerp(f, [goals[k], goals[k] + 6], [1.6, 1]) : 1)}}><circle cx={60} cy={60} r={50} fill="#fff" style={{filter: g > k ? 'drop-shadow(0 0 16px #f2c14e)' : 'none'}} /><path d="M42 48 l18 -14 l18 14 l-7 22 l-22 0 Z" fill="#222" /></svg>)}
      </div>
      <Stamp text="HAT-TRICK" x={70} y={500} inF={ha - 2} f={f} color={BVB} size={190} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Dortmund 5–2 Bayern; two trophies; THE DOUBLE under yellow confetti. */
const Double: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('double', 'beat'), fv = wf('double', 'fivetwo'), le = wf('double', 'league'), cu = wf('double', 'cup'), db = wf('double', 'double');
  const a = Math.min(5, Math.floor(lerp(f, [be, fv + 6], [0, 5.99], (x) => x)));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08}>
        <Stadium f={f} flash warm={1.3} />
        <AbsoluteFill style={{background: 'rgba(245,196,0,0.14)', mixBlendMode: 'color'}} />
        {[260, 820].map((x, k) => <Athlete key={k} x={x} y={1600} s={1.05} dir={k ? -1 : 1} pose={armsUp(f, k)} shirt={BVB} />)}
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [le - 4, le + 4], [0, 1])}}><Cup x={430} y={1400} s={0.85} glow={1.2} /></div>
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [cu - 4, cu + 4], [0, 1])}}><Cup x={650} y={1400} s={0.85} glow={1.2} /></div>
        {f > db - 4 && <Particles n={110} color={BVB} seed="conf2" speed={2.2} size={[5, 11]} dir={[0.1, 1.6]} area={[0, 0, W, 1500]} />}
      </Cam>
      <Board h="DORTMUND" aw="BAYERN" a={a} b={2} clock="FULL-TIME · CUP FINAL" f={f} y={170} fs={86} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', gap: 60, fontFamily: 'Oswald', fontWeight: 600, fontSize: 52, letterSpacing: 8}}>
        <span style={{color: '#fff', opacity: lerp(f, [le - 4, le + 2], [0, 1])}}>LEAGUE</span>
        <span style={{color: C.gold, opacity: lerp(f, [cu - 4, cu + 2], [0, 1])}}>+</span>
        <span style={{color: '#fff', opacity: lerp(f, [cu - 4, cu + 2], [0, 1])}}>CUP</span>
      </div>
      <Stamp text="THE DOUBLE" x={150} y={560} inF={db - 2} f={f} color={C.gold} size={170} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Loop: split — rain and DOWN for Blackburn, gold and UP for the striker; then hard back to the frame-0 volcano with the grounded plane. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dn = wf('loop', 'down'), tk = wf('loop', 'took'), st = wf('loop', 'started'), nv = wf('loop', 'never');
  const back = f > st - 4;
  const split = lerp(f, [0, 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#030306'}}>
      {!back && (
        <>
          <AbsoluteFill style={{clipPath: `inset(0 ${50 + (1 - split) * 50}% 0 0)`}}>
            <Stadium f={f} warm={0.45} />
            <AbsoluteFill style={{background: 'rgba(40,60,110,0.35)', mixBlendMode: 'multiply'}} />
            <Athlete x={270} y={1580} s={1.1} dir={1} pose={bendPose(0.8)} shirt={BLK} />
            <Particles n={70} color="#a9c2ff" seed="rain2" speed={6} size={[2, 3]} dir={[-0.15, 3]} opacity={0.45} area={[0, 0, 540, H]} />
            <div style={{position: 'absolute', left: 60, top: 560, fontFamily: 'Bebas', fontSize: 150, color: C.red, lineHeight: 1, textShadow: '0 6px 30px #000', opacity: lerp(f, [dn - 6, dn], [0, 1])}}>DOWN ↓</div>
            <div style={{position: 'absolute', left: 60, top: 470, fontFamily: 'Oswald', fontWeight: 600, fontSize: 44, letterSpacing: 6, color: '#fff'}}>BLACKBURN</div>
          </AbsoluteFill>
          <AbsoluteFill style={{clipPath: `inset(0 0 0 ${50 + (1 - split) * 50}%)`}}>
            <Stadium f={f} warm={1.4} flash />
            <AbsoluteFill style={{background: 'rgba(245,196,0,0.16)', mixBlendMode: 'color'}} />
            <Athlete x={810} y={1580} s={1.1} dir={-1} pose={raisePose(f)} shirt={BVB} />
            <div style={{position: 'absolute', left: 580, top: 560, fontFamily: 'Bebas', fontSize: 150, color: C.gold, lineHeight: 1, textShadow: '0 6px 30px #000', opacity: lerp(f, [tk - 6, tk], [0, 1])}}>UP ↑</div>
            <div style={{position: 'absolute', left: 580, top: 470, fontFamily: 'Oswald', fontWeight: 600, fontSize: 44, letterSpacing: 6, color: '#fff'}}>LEWANDOWSKI</div>
          </AbsoluteFill>
          <svg width={W} height={H} style={{position: 'absolute'}}><line x1={540} y1={0} x2={540} y2={H} stroke={C.gold} strokeWidth={6} opacity={split} /></svg>
        </>
      )}
      {back && (
        <>
          <Cam d={d} from={1.0} to={1.1} origin="50% 70%">
            <Sky f={f} tint="#2a1408" />
            <Volcano f={f + 60} k={1.1} spread={800} x={330} y={1180} s={1.05} />
            <Plane x={700} y={1230} s={0.75} rot={0} o={0.9} />
            <svg width={W} height={H} style={{position: 'absolute'}}><rect y={1250} width={W} height={670} fill="#060507" /></svg>
            <Particles n={60} color="#9a948c" seed="ash0" speed={1.2} size={[3, 8]} dir={[0.6, 0.5]} opacity={0.5} />
          </Cam>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 28%, rgba(0,0,0,0) 40%)'}} />
          <Label text="AND IT STARTED WITH" x={76} y={170} color={C.gold} inF={st - 3} f={f} size={56} />
          <Stamp text="A FLIGHT THAT" x={70} y={250} inF={st + 2} f={f} color="#fff" size={130} rot={-2} />
          <Stamp text="NEVER TOOK OFF" x={70} y={400} inF={nv - 3} f={f} color={C.red} size={130} rot={-3} box />
        </>
      )}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'twenty-ten.': '2010.', 'twenty-one-year-old': '21-YEAR-OLD', 'five-two,': '5–2,'};
export const LewaVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, poznan: Poznan, offer: Offer, ash: Ash, grounded: Grounded, dortmund: Dortmund, relegated: Relegated, final: Final, double: Double, loop: Loop}} cuts={['grounded', 'relegated', 'final', 'loop']} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['lewandowski', 'volcano', 'offer', 'flight', 'iceland', 'ash', 'never', 'dortmund', 'relegated', 'hattrick', '2010', 'double', 'down', 'off']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const lewaFrames = Math.ceil((timing.duration + 0.5) * FPS);
