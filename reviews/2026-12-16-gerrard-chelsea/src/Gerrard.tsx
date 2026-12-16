import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Gerrard_scenes.json';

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

/* ---------- Gerrard, Chelsea, 2005 → 2014 ----------
 Identity: tints only (no crests, no real kits, no shirt numbers). LIV = red tint, CHE = blue tint, CITY = sky tint. */
const LIV = '#d42a2a', CHE = '#4a7cf0', CITY = '#7fb6e8';

/** Flames: layered flickering tongues, seeded. h = height scale (0..1). */
const Flames: React.FC<{x: number; y: number; w: number; h: number; f: number}> = ({x, y, w, h, f}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', mixBlendMode: 'screen'}}>
    <defs>
      <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#fff2b0" /><stop offset="35%" stopColor="#ffb02e" /><stop offset="75%" stopColor="#e2401c" /><stop offset="100%" stopColor="#7a1206" stopOpacity={0} /></linearGradient>
    </defs>
    {[...Array(14)].map((_, i) => {
      const r = (k: string) => random(`fl-${i}-${k}`);
      const cx = x + (i / 13 - 0.5) * w + Math.sin(f / 3 + i) * 8;
      const hh = h * (180 + r('h') * 260) * (0.75 + 0.25 * Math.sin(f / (2 + r('s') * 2) + i));
      const ww = 40 + r('w') * 60;
      const sway = Math.sin(f / 4 + i * 1.7) * 26;
      return <path key={i} d={`M${cx - ww / 2} ${y} Q${cx - ww / 2 + sway} ${y - hh * 0.55} ${cx + sway * 1.4} ${y - hh} Q${cx + ww / 2 + sway} ${y - hh * 0.55} ${cx + ww / 2} ${y} Z`} fill="url(#fl)" opacity={0.85} />;
    })}
    <ellipse cx={x} cy={y - 40} rx={w * 0.7} ry={140 * h} fill="#ff8a2a" opacity={0.18 * h} />
  </svg>
);

/** Back of a plain red shirt with a nameplate (no number, no crest). burn = 0..1 how much is charred from the bottom. */
const Shirt: React.FC<{x: number; y: number; s?: number; rot?: number; burn?: number; name?: string; color?: string}> = ({x, y, s = 1, rot = 0, burn = 0, name = 'GERRARD', color = LIV}) => (
  <div style={{position: 'absolute', left: x - 300, top: y - 330, width: 600, height: 660, scale: String(s), rotate: `${rot}deg`}}>
    <svg width={600} height={660} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="char" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#0a0604" /><stop offset={`${Math.max(0, burn * 100 - 8)}%`} stopColor="#1a0d06" /><stop offset={`${burn * 100}%`} stopColor="#1a0d06" stopOpacity={0} /></linearGradient>
        <linearGradient id="fold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#000" stopOpacity={0.35} /><stop offset="50%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.4} /></linearGradient>
      </defs>
      <path d="M180 20 Q300 70 420 20 L580 110 L520 250 L470 225 L470 640 L130 640 L130 225 L80 250 L20 110 Z" fill={color} stroke="#5a0d0d" strokeWidth={6} />
      <path d="M180 20 Q300 70 420 20 L580 110 L520 250 L470 225 L470 640 L130 640 L130 225 L80 250 L20 110 Z" fill="url(#fold)" />
      <path d="M180 20 Q300 70 420 20 L580 110 L520 250 L470 225 L470 640 L130 640 L130 225 L80 250 L20 110 Z" fill="url(#char)" />
      <text x={300} y={190} textAnchor="middle" fontFamily="Oswald" fontWeight={600} fontSize={64} letterSpacing={6} fill="#fff" opacity={1 - Math.max(0, burn - 0.6) * 2.5}>{name}</text>
    </svg>
  </div>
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

/** 0 s: night outside a floodlit stadium; fans around a red GERRARD shirt already in flames. Inset flash: the cup, 6 weeks earlier. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const li = wf('hook', 'lifted'), si = wf('hook', 'six');
  const cup = lerp(f, [si - 4, si + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} y={[-30, 10]} origin="50% 60%">
        <AbsoluteFill style={{translate: '0px -380px', opacity: 0.85}}><Stadium f={f} warm={0.8} /></AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect y={1080} width={W} height={840} fill="#08070a" /></svg>
        <Shirt x={540} y={1130} s={0.95} rot={lerp(f, [0, d], [-3, 2])} burn={lerp(f, [0, d], [0.18, 0.45])} />
        <Flames x={540} y={1470} w={460} h={lerp(f, [0, 20], [0.8, 1.05]) + lerp(f, [li - 2, li + 4, li + 20], [0, 0.45, 0.15])} f={f} />
        <Particles n={50} color="#ffb347" seed="emb" speed={2.2} size={[3, 7]} area={[250, 700, 580, 800]} dir={[0.2, -1.4]} />
        <Crowd f={f} mode="riot" y0={1420} n={7} />
      </Cam>
      <Stamp text="BURNED" x={70} y={170} inF={-10} f={f} color={C.red} size={190} rot={-3} box />
      <Label text="STEVEN GERRARD'S SHIRT" x={76} y={410} color="#fff" inF={-10} f={f} size={54} />
      <div style={{position: 'absolute', right: 60, top: 520, width: 360, height: 420, background: '#0b0a08', border: `4px solid ${C.gold}`, overflow: 'hidden', opacity: cup, scale: String(lerp(f, [si - 4, si + 8], [0.6, 1]) * lerp(f, [li - 2, li + 4, li + 12], [1, 1.12, 1.04])), boxShadow: '0 20px 60px rgba(0,0,0,0.8)'}}>
        <AbsoluteFill style={{scale: '0.34', transformOrigin: '0 0'}}><Stadium f={f} flash warm={1.3} /></AbsoluteFill>
        <Cup x={180} y={340} s={0.8} glow={1 + Math.sin(f / 4) * 0.3} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: 'Bebas', fontSize: 52, color: C.gold, letterSpacing: 3}}>6 WEEKS EARLIER</div>
      </div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** May 2005, Istanbul: half-time scoreboard 3–0, flips to 3–3; captain silhouette lifts the cup under gold confetti. */
const Istanbul: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ma = wf('istanbul', 'may'), is = wf('istanbul', 'istanbul'), th = wf('istanbul', 'threenil'), cb = wf('istanbul', 'back'), wi = wf('istanbul', 'win');
  const b = f < cb ? 0 : Math.min(3, Math.floor(lerp(f, [cb, cb + 18], [1, 3.99], (x) => x)));
  const lift = lerp(f, [wi - 4, wi + 10], [0, 1], inOut);
  const ht = wf('istanbul', 'halftime'), lv = wf('istanbul', 'liverpool');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[0, -20]} origin="50% 70%">
        <Stadium f={f} flash={f > cb} warm={1.1} />
        {[200, 360, 720, 880].map((x, k) => <Athlete key={k} x={x} y={1540} s={0.9} dir={k < 2 ? 1 : -1} pose={f > wi ? armsUp(f, k) : f > ht && f < cb ? bendPose(lerp(f, [ht, ht + 8], [0, 0.3])) : f >= cb ? runPose(f / 3 + k, 0.6) : standPose(f + k * 7)} shirt={LIV} />)}
        <Athlete x={540} y={lerp(f, [lv - 4, lv + 10], [1580, 1640])} s={lerp(f, [lv - 4, lv + 10], [1.15, 1.3])} dir={1} pose={lift > 0 ? risePose(lift) : f > ht && f < lv ? bendPose(0.3) : standPose(f)} shirt={LIV} label="CAPTAIN" labelO={lerp(f, [lv - 2, lv + 4], [0, 1]) * (1 - lift)} />
        {lift > 0 && <Cup x={540} y={lerp(lift, [0, 1], [1300, 1075])} s={0.55} />}
        {f > wi && <Particles n={90} color={C.gold} seed="conf" speed={2} size={[5, 11]} dir={[0.1, 1.6]} area={[0, 0, W, 1500]} />}
      </Cam>
      <Label text={'MAY 2005'} x={70} y={170} color={C.gold} inF={ma - 4} f={f} size={60} />
      <Stamp text="ISTANBUL" x={70} y={240} inF={is - 3} f={f} color="#fff" size={120} rot={-2} />
      <Board h="AC MILAN" aw="LIVERPOOL" a={3} b={b} clock={b < 3 ? 'HALF-TIME' : 'WON ON PENALTIES'} f={f} y={400} fs={82} flipF={cb} />
      {f < cb && <Stamp text="3–0 DOWN" x={560} y={640} inF={th - 2} f={f} color={C.red} size={110} rot={4} box />}
      <Stamp text="THE COMEBACK" x={70} y={640} inF={wi - 2} f={f} color={C.gold} size={120} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** July: contract slides across a desk, £100,000 a week rolls up; on "no" the pen goes down and REJECTED stamps. */
const Offer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ju = wf('offer', 'july'), re = wf('offer', 'clubrecord'), po = wf('offer', 'pounds'), no = wf('offer', 'no');
  const slide = lerp(f, [ju - 6, ju + 10], [0, 1], inOut);
  const n = Math.round(lerp(f, [re - 4, po + 4], [0, 100000], (x) => 1 - Math.pow(1 - x, 3)) / 1000) * 1000;
  const turn = f > no;
  return (
    <AbsoluteFill style={{background: '#060506'}}>
      <Cam d={d} from={1.06} to={1.0}>
        <Table f={f} window={false} />
        <Athlete x={lerp(f, [no, no + 14], [820, 900])} y={1000} s={1.0} dir={turn ? 1 : -1} pose={turn ? walk(f, 0.35) : standPose(f)} shirt={LIV} />
        <div style={{position: 'absolute', left: lerp(slide, [0, 1], [-700, 120]), top: 1080, width: 620, height: 520, background: C.paper, rotate: '-4deg', boxShadow: '0 40px 80px rgba(0,0,0,0.7)', padding: '30px 40px'}}>
          <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>LIVERPOOL · NEW CONTRACT</div>
          <div style={{fontFamily: 'Bebas', fontSize: 120, color: C.ink, marginTop: 20, lineHeight: 1}}>£{n.toLocaleString('en-GB')}</div>
          <div style={{fontFamily: 'Oswald', fontSize: 40, color: '#3a3226', letterSpacing: 4}}>PER WEEK</div>
          <div style={{marginTop: 40, borderBottom: '3px dashed #3a3226', width: 360, fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 40, color: '#999'}}>signature</div>
        </div>
      </Cam>
      <Label text="JULY 2005 · THE OFFER" x={70} y={170} color={C.gold} inF={ju - 4} f={f} size={56} />
      <Stamp text="CLUB RECORD" x={70} y={250} inF={re - 2} f={f} color="#fff" size={140} rot={-2} />
      <Stamp text="HE SAYS NO" x={110} y={1180} inF={no - 2} f={f} color={C.red} size={150} rot={-10} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Chelsea's record bid: blue-lit newspaper splash, £32m ticker over a blue stadium. */
const Bid: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('bid', 'chelsea'), th = wf('bid', 'thirtytwo'), br = wf('bid', 'british');
  const n = lerp(f, [th - 4, th + 14], [0, 32], (x) => 1 - Math.pow(1 - x, 3));
  return (
    <AbsoluteFill style={{background: '#04060c'}}>
      <Cam d={d} from={1.0} to={1.1} x={[20, -20]}>
        <Stadium f={f} warm={1.0} /><AbsoluteFill style={{background: 'rgba(30,70,200,0.28)', mixBlendMode: 'color'}} />
        <Athlete x={lerp(f, [0, d], [700, 640])} y={1600} s={1.3} dir={-1} pose={standPose(f)} shirt={CHE} />
        <Ball x={lerp(f, [0, d], [560, 520])} y={1590} r={22} />
      </Cam>
      <Paper top={170} kicker="JULY 2005 · TRANSFER NEWS" head="CHELSEA BID FOR GERRARD" f={f} inF={ch - 2} size={104} rot={-2} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: 'Bebas', fontSize: 260, color: '#fff', textShadow: '0 10px 40px #000', opacity: lerp(f, [th - 6, th], [0, 1])}}>£{n.toFixed(0)}M</div>
      <Label text="REPORTED" x={0} y={830} color="#bbb" inF={th + 6} f={f} size={44} align="right" />
      <Stamp text="BRITISH RECORD" x={70} y={900} inF={br - 2} f={f} color={C.gold} size={120} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** The callback: closer on the shirt; fans' arms up; flames climb; FANS BURN HIS SHIRT. */
const Burn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fa = wf('burn', 'fans'), fi = wf('burn', 'fire');
  const ig = lerp(f, [fa - 4, fi + 6], [0.5, 1.25]);
  return (
    <AbsoluteFill style={{background: '#050304'}}>
      <Cam d={d} from={1.0} to={1.14} origin="50% 55%" rot={[1, -1]}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#0a0506" /><rect y={1300} width={W} height={620} fill="#060405" /></svg>
        <Shirt x={540} y={980} s={1.25} rot={lerp(f, [0, d], [2, -4])} burn={lerp(f, [0, d], [0.35, 0.8])} />
        <Flames x={540} y={1430} w={620} h={ig} f={f} />
        <Particles n={70} color="#ffb347" seed="emb2" speed={2.6} size={[3, 8]} area={[180, 500, 720, 950]} dir={[-0.2, -1.5]} />
        <Crowd f={f} mode="riot" y0={1480} n={6} sc={1.1} />
      </Cam>
      <Label text="LIVERPOOL FANS" x={70} y={170} color="#fff" inF={-4} f={f} size={60} />
      <Stamp text="SET IT ON FIRE" x={70} y={250} inF={fi - 3} f={f} color={C.red} size={140} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** That same night: moonlit window, the contract comes back, the pen signs; 4-YEAR DEAL, HE STAYS; a clean red shirt. */
const Night: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ni = wf('night', 'night'), mi = wf('night', 'mind'), fo = wf('night', 'fouryear'), st = wf('night', 'stays');
  const sign = lerp(f, [fo - 4, fo + 12], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#04050a'}}>
      <Cam d={d} from={1.08} to={1.0} y={[0, 20]}>
        <Table f={f} window lamp={0.8} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={780} cy={330} r={70} fill="#f3f0dc" opacity={0.85} style={{filter: 'drop-shadow(0 0 40px #f3f0dc)'}} />
          {[...Array(40)].map((_, i) => <circle key={i} cx={120 + random('s' + i) * 840} cy={170 + random('t' + i) * 580} r={2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 9 + i))} />)}
          <rect x={90} y={150} width={900} height={640} fill="none" stroke="#2a2a30" strokeWidth={14} />
          <line x1={540} y1={150} x2={540} y2={790} stroke="#2a2a30" strokeWidth={10} />
        </svg>
        <Athlete x={lerp(f, [mi - 6, mi + 14], [880, 760])} y={1000} s={1.0} dir={f > mi ? -1 : 1} pose={f > mi ? walk(f, 0.3) : standPose(f)} shirt={LIV} />
        <div style={{position: 'absolute', left: 120, top: 1080, width: 620, height: 470, background: C.paper, rotate: '-3deg', boxShadow: '0 40px 80px rgba(0,0,0,0.7)', padding: '30px 40px', opacity: lerp(f, [mi - 4, mi + 4], [0, 1])}}>
          <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>LIVERPOOL · NEW CONTRACT</div>
          <div style={{fontFamily: 'Bebas', fontSize: 120, color: C.ink, marginTop: 20, lineHeight: 1}}>4 YEARS</div>
          <svg width={420} height={120}><path d="M10 80 C 60 10, 90 110, 140 50 S 220 20, 260 70 S 340 40, 400 60" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - sign)} /></svg>
        </div>
      </Cam>
      <Label text="THAT SAME NIGHT" x={70} y={170} color={C.gold} inF={ni - 4} f={f} size={60} />
      <Stamp text="U-TURN" x={70} y={250} inF={mi - 3} f={f} color="#fff" size={150} rot={-2} />
      <Stamp text="HE STAYS" x={560} y={860} inF={st - 2} f={f} color={C.gold} size={110} rot={-6} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Nine years later: league table, LIVERPOOL top; three ball icons for games left. */
const Top: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ni = wf('top', 'nine'), to = wf('top', 'top'), th = wf('top', 'three'), le = wf('top', 'left');
  const yr = Math.round(lerp(f, [ni - 2, ni + 18], [2005, 2014], (x) => x));
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <Cam d={d} from={1.0} to={1.06}>
        <Stadium f={f} warm={0.9} />
        {[260, 820].map((x, k) => <Athlete key={k} x={x} y={1600} s={1.0} dir={k ? -1 : 1} pose={runPose(f / 2.8 + k, 0.8)} shirt={LIV} />)}
        <Ball x={lerp(f % 45, [0, 45], [300, 780])} y={1590} r={20} />
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: 'Bebas', fontSize: 200, color: C.gold, textShadow: '0 10px 40px #000'}}>{yr}</div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 420, background: 'rgba(4,5,8,0.9)', border: `3px solid ${C.gold}`, opacity: lerp(f, [to - 8, to], [0, 1])}}>
        <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: C.gold, padding: '10px 26px', borderBottom: '2px solid #333'}}>LEAGUE TABLE · APRIL 2014</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, padding: '14px 26px', background: 'rgba(242,193,78,0.16)', fontFamily: 'Bebas', fontSize: 100, color: '#fff', lineHeight: 1}}>
          <span style={{color: C.gold}}>1</span><span>LIVERPOOL</span>
        </div>
        {[2, 3].map((p) => <div key={p} style={{display: 'flex', gap: 30, padding: '8px 26px', fontFamily: 'Bebas', fontSize: 64, color: '#555', lineHeight: 1}}><span>{p}</span><span>· · ·</span></div>)}
      </div>
      <div style={{position: 'absolute', left: 90, top: 900, display: 'flex', gap: 30, alignItems: 'center', opacity: lerp(f, [th - 4, th + 2], [0, 1])}}>
        {[0, 1, 2].map((k) => <svg key={k} width={100} height={100} style={{scale: String(lerp(f, [th + k * 3, th + k * 3 + 6], [0.3, 1]))}}><circle cx={50} cy={50} r={42} fill="#fff" /><path d="M35 40 l15 -12 l15 12 l-6 18 l-18 0 Z" fill="#222" /></svg>)}
        <div style={{fontFamily: 'Bebas', fontSize: 90, color: '#fff', marginLeft: 10, opacity: lerp(f, [le - 4, le + 2], [0, 1])}}>GAMES LEFT</div>
      </div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Tunnel: the visitors walk out toward the light in blue. */
const Visitors: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('visitors', 'chelsea');
  return (
    <AbsoluteFill style={{background: '#020204'}}>
      <Cam d={d} from={1.0} to={1.18} origin="50% 55%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="tl" cx="50%" cy="52%" r="30%"><stop offset="0%" stopColor="#fff8e0" /><stop offset="60%" stopColor="#ffe9a8" stopOpacity={0.4} /><stop offset="100%" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#030305" />
          {[...Array(7)].map((_, i) => { const k = 1 - i / 7; return <rect key={i} x={540 - 520 * k} y={1000 - 760 * k} width={1040 * k} height={1300 * k} rx={60 * k} fill="none" stroke="#1d1d24" strokeWidth={30 * k} />; })}
          <rect x={410} y={780} width={260} height={420} rx={20} fill="url(#tl)" />
          <ellipse cx={540} cy={990} rx={420} ry={360} fill="url(#tl)" opacity={0.5} />
        </svg>
        {[0, 1, 2, 3].map((k) => <Athlete key={k} ns x={[380, 700, 470, 610][k]} y={lerp(f, [0, d], [1720, 1560]) - k * 60} s={1.1 - k * 0.12} dir={k % 2 ? -1 : 1} pose={walk(f + k * 6, 0.4)} shirt={CHE} />)}
      </Cam>
      <Label text="27 APRIL 2014 · ANFIELD" x={70} y={170} color={C.gold} inF={-4} f={f} size={56} />
      <Label text="THE VISITORS…" x={70} y={250} color="#fff" inF={0} f={f} size={60} />
      <Stamp text="CHELSEA" x={70} y={340} inF={ch - 2} f={f} color={CHE} size={200} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Signature moment, slow motion: the red captain slips, the ball runs loose, a blue striker runs through and scores. */
const Slip: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ha = wf('slip', 'halftime'), sl = wf('slip', 'slips'), ru = wf('slip', 'runs'), sc = wf('slip', 'scores');
  const fall = lerp(f, [sl - 2, sl + 10], [0, 1], inOut);
  const run = lerp(f, [ru - 6, sc + 2], [0, 1], inOut);
  const shot = lerp(f, [sc - 2, sc + 8], [0, 1]);
  const bx = shot > 0 ? lerp(shot, [0, 1], [700, 900]) : lerp(f, [sl - 2, ru], [470, 560]) + run * 140;
  const by = shot > 0 ? lerp(shot, [0, 1], [1500, 1250]) : 1510;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[40, -60]} origin="40% 75%">
        <Stadium f={f} flash={f > sc} warm={1.1} />
        <Goal x={820} ripple={f > sc + 6 ? 1 : 0} f={f} />
        <Rot x={430} y={1560} deg={lerp(fall, [0, 1], [0, -38])}>
          <Athlete x={430} y={1560} s={1.1} dir={1} pose={fall > 0 ? {...runPose(f / 6, 0.4), hips: [lerp(fall, [0, 1], [10, 80]), -20], sh: [lerp(fall, [0, 1], [10, 140]), -120], el: [10, 10]} : runPose(f / 4, 0.5)} shirt={LIV} label="GERRARD" labelO={1 - fall} />
        </Rot>
        <Athlete x={lerp(run, [0, 1], [180, 680])} y={1580} s={1.15} dir={1} pose={shot > 0 ? kickPose(shot) : runPose(f / 2.2, run > 0 ? 1 : 0.3)} shirt={CHE} label="DEMBA BA" labelO={lerp(f, [ru - 4, ru + 2], [0, 1])} />
        <Ball x={bx} y={by} r={20} glow={shot > 0 ? '#f2c14e' : undefined} />
      </Cam>
      <Board h="LIVERPOOL" aw="CHELSEA" a={0} b={f > sc + 4 ? 1 : 0} clock="45+ · FIRST HALF" f={f} y={170} fs={86} flipF={sc + 4} />
      <Stamp text="HE SLIPS" x={70} y={450} inF={sl - 2} f={f} color={C.red} size={170} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Full-time 0–2, then the title: MAN CITY champions, by 2 points. */
const Title: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lo = wf('title', 'lose'), ci = wf('title', 'city'), tw = wf('title', 'two');
  const cut = f > ci - 4;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08}>
        <Stadium f={f} warm={cut ? 1.2 : 0.6} flash={cut} />
        {!cut && <Athlete x={540} y={1600} s={1.25} dir={1} pose={bendPose(lerp(f, [lo - 4, lo + 10], [0, 1]))} shirt={LIV} />}
        {cut && [260, 540, 820].map((x, k) => <Athlete key={k} x={x} y={1600} s={1.05} dir={k === 2 ? -1 : 1} pose={armsUp(f, k)} shirt={CITY} />)}
        {cut && <Particles n={80} color={CITY} seed="cityc" speed={2} size={[5, 10]} dir={[0.1, 1.6]} area={[0, 0, W, 1500]} />}
      </Cam>
      {!cut && <Board h="LIVERPOOL" aw="CHELSEA" a={0} b={2} clock="FULL-TIME" f={f} y={170} fs={86} />}
      {cut && <Label text="2013–14 · CHAMPIONS" x={70} y={170} color={C.gold} inF={ci - 4} f={f} size={56} />}
      {cut && <Stamp text="MANCHESTER CITY" x={70} y={250} inF={ci - 3} f={f} color={CITY} size={140} rot={-2} />}
      <Stamp text="BY 2 POINTS" x={70} y={430} inF={tw - 2} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Loop: hard cut back to the burning shirt of frame 0; the payoff lines. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ne = wf('loop', 'never'), be = wf('loop', 'beat'), sa = wf('loop', 'said');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d + 30} from={1.0} to={1.12} y={[10, -20]} origin="50% 60%">
        <AbsoluteFill style={{translate: '0px -380px', opacity: 0.85}}><Stadium f={f} warm={0.8} /></AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect y={1080} width={W} height={840} fill="#08070a" /></svg>
        <Shirt x={540} y={1130} s={0.95} rot={lerp(f, [0, d], [2, -2])} burn={lerp(f, [0, d], [0.2, 0.32])} />
        <Flames x={540} y={1470} w={460} h={1.0} f={f} />
        <Particles n={50} color="#ffb347" seed="emb" speed={2.2} size={[3, 7]} area={[250, 700, 580, 800]} dir={[0.2, -1.4]} />
        <Crowd f={f} mode="riot" y0={1420} n={7} />
      </Cam>
      <Stamp text="NEVER WON THE LEAGUE" x={70} y={170} inF={ne - 2} f={f} color="#fff" size={110} rot={-2} />
      <Label text="BEATEN THAT DAY BY…" x={76} y={320} color={C.gold} inF={be - 4} f={f} size={52} />
      <Stamp text="THE CLUB HE SAID NO TO" x={70} y={400} inF={sa - 4} f={f} color={CHE} size={100} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

export const GerrardVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, istanbul: Istanbul, offer: Offer, bid: Bid, burn: Burn, night: Night, top: Top, visitors: Visitors, slip: Slip, title: Title, loop: Loop}} cuts={['burn', 'visitors', 'loop']} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['burned', 'gerrards', 'gerrard', 'istanbul', 'threenil', 'clubrecord', 'no', 'chelsea', 'record', 'fire', 'stays', 'top', 'slips', 'ba', 'scores', 'twonil', 'points', 'never']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const gerrardFrames = Math.ceil((timing.duration + 0.5) * FPS);
