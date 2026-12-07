import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Bosman_scenes.json';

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
const Athlete: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; pose: Pose; shirt: string; label?: string; labelO?: number}> = ({x, y, s = 1, dir = 1, pose, shirt, label, labelO = 1}) => {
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
      <ellipse cx={x} cy={y + 6} rx={90 * s} ry={14 * s} fill="#000" opacity={0.45} />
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



/* ---------- Bosman story ----------
 Identity: BOSMAN = gold rim, Liège-red shirt (no crest/number). Officials/court = cold blue-grey. Real Madrid walkout = plain white.
 Geography: map north-up, France below/left of the border, Belgium right. */
const LIE = '#c8302a', COLD = '#8aa0b8', MAD = '#f4f4f4';
const sitPose = (f: number): Pose => ({lean: 28 + Math.sin(f / 20) * 2, hips: [82, 78], knees: [86, 82], sh: [35, 25], el: [70, 80]});
const gripPose = (f: number): Pose => ({lean: 6, hips: [4, -4], knees: [6, 6], sh: [150 + Math.sin(f / 9) * 4, 140], el: [-30, -20]});
const walkPose = (f: number, amp = 0.45): Pose => runPose(f / 4.5, amp);

/** Foreground bars; open 0..1 slides them apart. */
const Gate: React.FC<{open: number; y0?: number}> = ({open, y0 = 640}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {[0, 1].map((side) => (
      <g key={side} transform={`translate(${side ? 540 + open * 540 : -open * 540},0)`}>
        <rect x={0} y={y0 + 60} width={540} height={16} fill="#3a3a40" /><rect x={0} y={y0 + 800} width={540} height={16} fill="#3a3a40" />
        {[...Array(9)].map((_, i) => <rect key={i} x={18 + i * 62} y={y0} width={18} height={880} fill="#121216" stroke="#6a6a70" strokeWidth={2} />)}
      </g>
    ))}
  </svg>
);

/** Desk under a lamp with a contract page; wage bar shrinks from 100% to 25%. */
const WageDesk: React.FC<{f: number; cut: number; seventy: number; pull?: number}> = ({f, cut, seventy, pull = 0}) => {
  const w = lerp(f, [seventy - 4, seventy + 14], [1, 0.25], inOut);
  const pen = lerp(f, [0, cut], [0, 1], (t) => t);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="desklamp" cx="50%" cy="10%" r="90%"><stop offset="0%" stopColor="#ffe2a0" stopOpacity={0.55} /><stop offset="100%" stopColor="#ffe2a0" stopOpacity={0} /></radialGradient></defs>
        <rect width={W} height={H} fill="#0b0907" />
        {/* office back wall + doorway, a backlit figure waiting in it */}
        <rect x={0} y={0} width={W} height={760} fill="#14100c" />
        <rect x={640} y={60} width={300} height={700} fill="#f6dfa0" opacity={0.22} />
        <rect x={640} y={60} width={300} height={700} fill="none" stroke="#3a2a18" strokeWidth={14} />
        <rect x={0} y={760} width={W} height={1160} fill="#2a1a10" />
        <path d="M0 760 L1080 760" stroke="#5a3d26" strokeWidth={10} />
        <path d="M120 0 L960 0 L1180 1920 L-100 1920 Z" fill="url(#desklamp)" />
      </svg>
      <Athlete x={790} y={760} s={0.62} dir={-1} pose={standPose(f)} shirt={LIE} />
      <div style={{position: 'absolute', left: 120, right: 120, top: 820 - pull * 40, height: 620, background: C.paper, rotate: '-4deg', boxShadow: '0 40px 80px rgba(0,0,0,0.7)', padding: '28px 40px', fontFamily: 'Oswald', color: '#3a3226'}}>
        <div style={{fontSize: 40, letterSpacing: 8, borderBottom: '3px solid #3a3226'}}>NEW CONTRACT OFFER</div>
        <div style={{fontSize: 34, marginTop: 30, letterSpacing: 4}}>MONTHLY WAGE</div>
        <div style={{position: 'relative', height: 90, marginTop: 14, background: '#d8cfb6'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${w * 100}%`, background: w < 0.99 ? C.red : '#2f6b3a'}} />
          <div style={{position: 'absolute', right: 16, top: 6, fontFamily: 'Bebas', fontSize: 80, color: '#3a3226'}}>{Math.round(w * 100)}%</div>
        </div>
        {[0, 1, 2].map((i) => <div key={i} style={{height: 12, background: '#cfc6ae', marginTop: 34, width: `${88 - i * 14}%`}} />)}
        <div style={{marginTop: 50, fontSize: 30}}>SIGNED: ____________</div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${lerp(pen, [0, 1], [980, 700])},${lerp(pen, [0, 1], [1480, 1040]) + Math.sin(f / 2) * 6}) rotate(-35)`}>
          <rect x={-14} y={-200} width={28} height={200} fill="#111" stroke={C.gold} strokeWidth={3} />
          <path d="M-14 0 L0 36 L14 0 Z" fill={C.red} />
        </g>
      </svg>
    </>
  );
};

/** 0 s: the offer on the desk, wage bar already full, pen moving; on "seventy-five" it collapses to 25%. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cu = wf('hook', 'cut'), se = wf('hook', 'seventyfive');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.02} y={[30, 0]}>
        <WageDesk f={f} cut={cu} seventy={se} />
      </Cam>
      <Label text="RFC LIÈGE · BELGIUM · 1990" x={70} y={200} color="#fff" inF={-6} f={f} size={48} />
      <Stamp text="WAGES CUT" x={70} y={270} inF={-6} f={f} color={C.gold} size={120} rot={-2} />
      <Stamp text="−75%" x={90} y={410} inF={se + 6} f={f} color={C.red} size={170} rot={-6} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Courthouse at night; he climbs the steps; two writs slam in: SUED: RFC LIÈGE, then SUED: UEFA. */
const Courthouse: React.FC<{f: number; lit?: number}> = ({f, lit = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#03050a" /><stop offset="100%" stopColor="#1a2436" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#csky)" />
    <path d="M90 760 L540 560 L990 760 Z" fill="#2a2f3a" stroke={COLD} strokeWidth={4} opacity={0.9} />
    <rect x={110} y={760} width={860} height={40} fill="#323845" />
    {[...Array(6)].map((_, i) => (
      <g key={i}>
        <rect x={150 + i * 150} y={800} width={56} height={560} fill="#3a4150" />
        <rect x={150 + i * 150} y={800} width={14} height={560} fill="#fff" opacity={0.08 * lit} />
      </g>
    ))}
    <rect x={110} y={1360} width={860} height={30} fill="#323845" />
    {[...Array(7)].map((_, i) => <rect key={'s' + i} x={60 - i * 20} y={1390 + i * 50} width={960 + i * 40} height={50} fill={i % 2 ? '#262b36' : '#2c3240'} />)}
    <path d="M300 820 L780 820 L1000 1900 L80 1900 Z" fill="#ffe9b0" opacity={0.06 * lit} />
    {[...Array(30)].map((_, i) => <circle key={'st' + i} cx={(i * 131) % 1080} cy={(i * 67) % 480 + 40} r={2} fill="#fff" opacity={0.3 + 0.3 * Math.sin(f / 10 + i)} />)}
  </svg>
);
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const s1 = wf('twist', 'sued', 0), s2 = wf('twist', 'sued', 1), ue = wf('twist', 'uefa');
  const climb = lerp(f, [0, d], [0, 1], (t) => t);
  const shake = (t0: number) => (f > t0 && f < t0 + 6 ? Math.sin(f * 3) * 10 : 0);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -40]} origin="50% 70%">
        <AbsoluteFill style={{translate: `${shake(s1 + 2) + shake(s2 + 2)}px 0px`}}>
          <Courthouse f={f} />
          <Athlete x={540} y={lerp(climb, [0, 1], [1840, 1480])} s={0.75} dir={1} pose={walkPose(f)} shirt={LIE} />
        </AbsoluteFill>
      </Cam>
      <Paper top={190} kicker="1990" head="SUED: RFC LIÈGE" f={f} inF={s1 + 2} rot={-3} size={120} />
      <Paper top={470} kicker="AND THEN" head="SUED: UEFA" f={f} inF={ue - 2} rot={2} size={140} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Floodlit pitch, he stands alone; name card; the contract slides in and its time bar drains. */
const Context: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bo = wf('context', 'bosman'), be = wf('context', 'belgium'), co = wf('context', 'contract'), ru = wf('context', 'running');
  const drain = lerp(f, [ru - 4, d - 6], [0.35, 0], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.08} to={1.0} x={[40, -20]}>
        <Stadium f={f} warm={0.8} />
        <Athlete x={lerp(f, [0, d], [380, 560], (t) => t)} y={1500} s={1.05} dir={1} pose={walkPose(f, 0.35)} shirt={LIE} />
        <Ball x={lerp(f, [0, d], [480, 660], (t) => t)} y={1490} r={18} />
      </Cam>
      <Stamp text="JEAN-MARC BOSMAN" x={70} y={180} inF={bo - 4} f={f} color={C.gold} size={112} rot={-2} box />
      <Label text="BELGIUM · 1990" x={80} y={340} color="#fff" inF={be - 2} f={f} size={56} />
      <div style={{position: 'absolute', left: 80, width: 600, top: 440, background: C.paper, padding: '18px 26px', rotate: '-2deg', fontFamily: 'Oswald', color: '#3a3226', opacity: lerp(f, [co - 6, co], [0, 1]), translate: `${lerp(f, [co - 8, co + 2], [-500, 0])}px 0px`, boxShadow: '0 20px 50px rgba(0,0,0,0.6)'}}>
        <div style={{fontSize: 34, letterSpacing: 6}}>CONTRACT · RFC LIÈGE</div>
        <div style={{height: 34, background: '#d8cfb6', marginTop: 12, position: 'relative'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${drain * 100}%`, background: drain < 0.12 ? C.red : '#a07a20'}} /></div>
        <div style={{fontSize: 30, marginTop: 8, color: drain < 0.12 ? C.red : '#3a3226'}}>{drain < 0.02 ? 'EXPIRED' : 'TIME LEFT'}</div>
      </div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Map, north up. Projection lon/lat → px. */
const P = (lon: number, lat: number): [number, number] => [540 + (lon - 4) * 230, 960 - (lat - 50.5) * 330];
const pts = (a: [number, number][]) => a.map(([lo, la]) => P(lo, la).join(',')).join(' ');
const MapBase: React.FC<{f: number}> = ({f}) => {
  const coast: [number, number][] = [[-1, 50.8], [1.6, 50.87], [1.85, 50.95], [2.37, 51.04], [2.55, 51.09], [2.92, 51.23], [3.3, 51.36], [3.9, 51.42], [4.3, 51.45], [4.3, 53]];
  const frbe: [number, number][] = [[2.55, 51.09], [2.65, 50.82], [3.15, 50.78], [3.7, 50.32], [4.2, 50.27], [4.85, 50.15], [4.85, 49.8], [5.4, 49.62], [5.85, 49.5]];
  const east: [number, number][] = [[3.4, 51.37], [4.4, 51.45], [5.1, 51.45], [5.85, 51.1], [6.05, 50.75], [6.4, 50.3], [6.1, 50.05], [5.85, 49.5]];
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#0d1a14" />
      <polygon points={pts([[-1, 50.8], ...coast.slice(1), [-1, 53]])} fill="#06101c" />
      {[...Array(14)].map((_, i) => <path key={i} d={`M${-40 + (i % 4) * 90 + Math.sin(f / 20 + i) * 10} ${200 + i * 40} q20 -8 40 0`} stroke="#2a4a6a" strokeWidth={3} fill="none" opacity={0.5} />)}
      <polyline points={pts(coast)} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.7} />
      <polyline points={pts(frbe)} fill="none" stroke="#e8e0c8" strokeWidth={5} strokeDasharray="16 10" />
      <polyline points={pts(east)} fill="none" stroke="#e8e0c8" strokeWidth={3} strokeDasharray="8 10" opacity={0.5} />
      {[...Array(18)].map((_, i) => <line key={'g' + i} x1={i * 64} y1={0} x2={i * 64} y2={H} stroke="#fff" opacity={0.03} />)}
      <text x={P(2.3, 49.95)[0]} y={P(2.3, 49.95)[1]} fontFamily="Bebas" fontSize={90} fill="#ffffff" opacity={0.35} letterSpacing={10}>FRANCE</text>
      <text x={P(3.75, 50.4)[0]} y={P(3.75, 50.4)[1]} fontFamily="Bebas" fontSize={90} fill="#ffffff" opacity={0.35} letterSpacing={10}>BELGIUM</text>
    </svg>
  );
};
const Dunkirk: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('dunkirk', 'french'), du = wf('dunkirk', 'dunkirk'), wa = wf('dunkirk', 'wanted');
  const L = P(5.57, 50.63), D = P(2.37, 51.03);
  const t = lerp(f, [du - 2, wa + 6], [0, 1], inOut);
  const mx = (L[0] + D[0]) / 2, my = Math.min(L[1], D[1]) - 220;
  const bez = (u: number) => [(1 - u) ** 2 * L[0] + 2 * (1 - u) * u * mx + u * u * D[0], (1 - u) ** 2 * L[1] + 2 * (1 - u) * u * my + u * u * D[1]];
  const path = [...Array(40)].map((_, i) => bez((i / 39) * t).join(',')).join(' ');
  const head = bez(t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.15} to={1.0} x={[-60, 0]} y={[0, 0]}>
        <MapBase f={f} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={L[0]} cy={L[1]} r={16 + Math.sin(f / 4) * 4} fill={LIE} stroke="#fff" strokeWidth={4} />
          <text x={L[0] - 30} y={L[1] + 70} textAnchor="middle" fontFamily="Bebas" fontSize={60} fill="#fff">LIÈGE</text>
          <polyline points={path} fill="none" stroke={C.gold} strokeWidth={8} strokeDasharray="22 14" />
          {t > 0.02 && <circle cx={head[0]} cy={head[1]} r={14} fill={C.gold} style={{filter: 'drop-shadow(0 0 16px #f2c14e)'}} />}
          <circle cx={D[0]} cy={D[1]} r={16 * lerp(f, [du - 4, du + 4], [0, 1])} fill="#2b5fbf" stroke="#fff" strokeWidth={4} />
          <text x={D[0] + 10} y={D[1] + 75} fontFamily="Bebas" fontSize={60} fill="#fff" opacity={lerp(f, [du - 2, du + 4], [0, 1])}>DUNKIRK</text>
        </svg>
      </Cam>
      <Label text="A FRENCH CLUB" x={70} y={200} color="#fff" inF={fr - 2} f={f} size={60} />
      <Stamp text="WANTED HIM" x={70} y={280} inF={wa - 2} f={f} color={C.gold} size={130} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Coin stack ×1 (what they paid) → ×4 (what they demanded); then the transfer form tears in two. */
const Coins: React.FC<{x: number; y: number; h: number; f: number}> = ({x, y, h, f}) => (
  <g>
    {[...Array(Math.max(0, Math.round(h)))].map((_, i) => <g key={i}><ellipse cx={x} cy={y - i * 22} rx={70} ry={20} fill="#8a6a1a" /><ellipse cx={x} cy={y - i * 22 - 6} rx={70} ry={20} fill={C.gold} stroke="#fff3c0" strokeOpacity={0.4} strokeWidth={2} /></g>)}
  </g>
);
const Block: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = wf('block', 'four'), pa = wf('block', 'paid'), co = wf('block', 'collapsed');
  const grow = (k: number) => lerp(f, [fo - 2 + k * 3, fo + 8 + k * 3], [0, 9], inOut);
  const tear = lerp(f, [co - 2, co + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#0b0907'}}>
      <Cam d={d} from={1.0} to={1.08} y={[0, 30]}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #3a2a14 0%, #0b0907 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: 1 - tear * 0.6}}>
          <Coins x={180} y={1380} h={9} f={f} />
          {[0, 1, 2, 3].map((k) => <Coins key={k} x={400 + k * 170} y={1380} h={grow(k)} f={f} />)}
          <text x={180} y={1450} textAnchor="middle" fontFamily="Oswald" fontSize={40} fill="#ccc" letterSpacing={4}>PAID</text>
          <text x={655} y={1450} textAnchor="middle" fontFamily="Oswald" fontSize={40} fill={C.gold} letterSpacing={4} opacity={lerp(f, [fo, fo + 6], [0, 1])}>DEMANDED</text>
        </svg>
        {[0, 1].map((side) => (
          <div key={side} style={{position: 'absolute', left: 160, width: 760, top: 760, height: 380, overflow: 'hidden', clipPath: side ? 'polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 50% 60%, 47% 35%)' : 'polygon(0 0, 52% 0, 47% 35%, 50% 60%, 46% 100%, 0 100%)', translate: `${(side ? 1 : -1) * tear * 160}px ${tear * 120}px`, rotate: `${(side ? 1 : -1) * tear * 9}deg`}}>
            <div style={{position: 'absolute', inset: 0, background: C.paper, padding: '24px 36px', fontFamily: 'Oswald', color: '#3a3226'}}>
              <div style={{fontSize: 40, letterSpacing: 8, borderBottom: '3px solid #3a3226'}}>TRANSFER</div>
              <div style={{fontFamily: 'Bebas', fontSize: 110, marginTop: 30, color: C.ink, textAlign: 'center'}}>LIÈGE → DUNKIRK</div>
            </div>
          </div>
        ))}
      </Cam>
      <Stamp text="4× WHAT THEY PAID" x={70} y={200} inF={fo - 2} f={f} color={C.gold} size={116} rot={-2} />
      <Stamp text="DEAL OFF" x={330} y={620} inF={co + 4} f={f} color={C.red} size={150} rot={-8} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Night stadium seen through bars; he grips them; gate locks; floodlights go out one by one. */
const Suspend: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const su = wf('suspend', 'suspended'), pl = wf('suspend', 'play');
  const shut = lerp(f, [su - 8, su + 2], [0.5, 0], inOut);
  const warm = lerp(f, [pl - 4, pl + 10], [1, 0.15]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} origin="50% 55%">
        <Stadium f={f} warm={warm} />
        <AbsoluteFill style={{background: '#000', opacity: (1 - warm) * 0.5}} />
        <Ball x={lerp(f, [pl - 10, d], [140, 900], (t) => t)} y={1330} r={14} />
        <Gate open={shut} y0={700} />
        <Athlete x={540} y={1720} s={1.25} dir={-1} pose={gripPose(f)} shirt={LIE} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [su, su + 4], [0, 1])}}>
          <rect x={500} y={1080} width={80} height={70} rx={8} fill="#8a7440" stroke="#2a2a2a" strokeWidth={4} />
          <path d="M515 1080 Q540 1030 565 1080" fill="none" stroke="#bbb" strokeWidth={10} />
        </svg>
      </Cam>
      <Stamp text="SUSPENDED" x={90} y={230} inF={su - 2} f={f} color={C.red} size={160} rot={-5} box />
      <Label text="HE COULDN'T PLAY" x={90} y={460} color="#fff" inF={pl - 6} f={f} size={60} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Five years: the year counter flips 1990 → 1995 while case files pile up. */
const Court: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('court', 'five'), co = wf('court', 'court', 0);
  const yr = Math.round(lerp(f, [fi - 2, d - 4], [1990, 1995], (t) => t));
  const files = lerp(f, [0, d], [2, 16], (t) => t);
  return (
    <AbsoluteFill style={{background: '#08090c'}}>
      <Cam d={d} from={1.04} to={1.0} rot={[-1, 1]}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #2a3040 0%, #08090c 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[...Array(Math.floor(files))].map((_, i) => <g key={i} transform={`translate(${300 + (i % 2) * 260 + Math.sin(i) * 20},${1640 - Math.floor(i / 2) * 60}) rotate(${Math.sin(i * 3) * 4})`}><rect x={-140} y={-50} width={280} height={56} fill={i % 3 ? '#d8cfb6' : '#c9bb94'} stroke="#3a3226" strokeWidth={3} /><rect x={-120} y={-40} width={80} height={12} fill={C.red} opacity={0.6} /></g>)}
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: 'Bebas', fontSize: 300, color: '#fff', letterSpacing: 10, textShadow: '0 10px 40px #000'}}>{yr}</div>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[1990, 1991, 1992, 1993, 1994, 1995].map((y, i) => <g key={y}><circle cx={140 + i * 160} cy={1100} r={y <= yr ? 18 : 10} fill={y <= yr ? C.gold : '#444'} /><text x={140 + i * 160} y={1160} textAnchor="middle" fontFamily="Oswald" fontSize={34} fill={y <= yr ? '#ddd' : '#555'}>{y}</text></g>)}
          <line x1={140} y1={1100} x2={140 + Math.max(0, yr - 1990) * 160} y2={1100} stroke={C.gold} strokeWidth={6} />
        </svg>
      </Cam>
      <Stamp text="FIVE YEARS" x={70} y={220} inF={fi - 2} f={f} color={C.gold} size={150} rot={-3} box />
      <Label text="IN COURT" x={90} y={420} color="#fff" inF={co - 2} f={f} size={64} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** 15 Dec 1995: the gavel falls, flash, the front page lands. */
const Ruling: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('ruling', 'fifteenth'), eu = wf('ruling', 'european'), ru = wf('ruling', 'ruled');
  const swing = lerp(f, [ru - 8, ru], [-55, 8], (t) => t * t);
  const hit = f >= ru;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="bench" cx="50%" cy="20%" r="80%"><stop offset="0%" stopColor="#3a4258" /><stop offset="100%" stopColor="#07080c" /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#bench)" />
          {[...Array(5)].map((_, i) => <rect key={i} x={70 + i * 200} y={560} width={140} height={600} fill="#1a1e2a" stroke="#2c3244" strokeWidth={4} />)}
          {[...Array(5)].map((_, i) => { const on = lerp(f, [eu - 4 + i * 2, eu + 2 + i * 2], [0, 1]); return <g key={'j' + i} opacity={on}><path d={`M${140 + i * 200 - 70} 560 L${140 + i * 200 + 70} 560 L${140 + i * 200 + 200} 1160 L${140 + i * 200 - 200} 1160 Z`} fill="#fff4cf" opacity={0.08} /><circle cx={140 + i * 200} cy={900} r={40} fill="#07080c" stroke={COLD} strokeWidth={3} /><path d={`M${140 + i * 200 - 80} 1160 Q${140 + i * 200} 930 ${140 + i * 200 + 80} 1160 Z`} fill="#07080c" stroke={COLD} strokeWidth={3} /></g>; })}
          <rect x={0} y={1160} width={W} height={760} fill="#3a2414" /><rect x={0} y={1160} width={W} height={20} fill="#6a4426" />
          <ellipse cx={560} cy={1460} rx={130} ry={34} fill="#2a1a10" /><rect x={430} y={1400} width={260} height={60} rx={10} fill="#5a3a20" />
          <g transform={`translate(700,1330) rotate(${swing})`}>
            <rect x={-230} y={-16} width={240} height={30} rx={8} fill="#7a4a24" />
            <rect x={-330} y={-60} width={110} height={120} rx={18} fill="#8a5a2c" stroke="#c08a4a" strokeWidth={4} />
          </g>
        </svg>
      </Cam>
      {hit && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [ru, ru + 8], [0.6, 0])}} />}
      <Paper top={170} kicker={'15 DECEMBER 1995'} head="EUROPEAN COURT OF JUSTICE" f={f} inF={fi} rot={-2} size={96} />
      <Stamp text="RULED FOR BOSMAN" x={70} y={520} inF={ru + 2} f={f} color={C.gold} size={118} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Signature: the chain around the contract snaps on "free"; then the team board floods with players. */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ov = wf('reveal', 'over'), fr = wf('reveal', 'free'), li = wf('reveal', 'limits'), eu = wf('reveal', 'eu');
  const snap = lerp(f, [fr - 2, fr + 10], [0, 1], inOut);
  const board = lerp(f, [li - 10, li], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{opacity: 1 - board}}>
        <Cam d={d} from={1.0} to={1.12}>
          <Stadium f={f} warm={lerp(f, [fr, fr + 10], [0.6, 1.4])} flash={f > fr} />
          <Athlete x={lerp(f, [fr, li], [540, 600], (t) => t)} y={lerp(f, [fr, li], [1500, 1620], (t) => t)} s={lerp(f, [fr, li], [1.0, 1.3], (t) => t)} dir={1} pose={f > fr ? walkPose(f, 0.5) : standPose(f)} shirt={LIE} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            {[...Array(9)].map((_, i) => {
              const a = (i / 8) * Math.PI;
              const side = i < 4 ? -1 : 1;
              return <ellipse key={i} cx={540 + Math.cos(a) * 180 + side * snap * (200 + i * 30)} cy={1230 + Math.sin(a) * 40 + snap * (i * 40)} rx={34} ry={20} fill="none" stroke="#b8b8c0" strokeWidth={12} opacity={1 - snap * 0.8} />;
            })}
          </svg>
        </Cam>
        <Label text="CONTRACT OVER?" x={70} y={210} color="#fff" inF={ov - 4} f={f} size={64} />
        <Stamp text="YOU LEAVE FOR FREE" x={70} y={300} inF={fr - 2} f={f} color={C.gold} size={116} rot={-3} box />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: board}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0d3a1e" />
          <rect x={90} y={560} width={900} height={1200} fill="none" stroke={C.chalk} strokeWidth={6} opacity={0.6} />
          <line x1={90} y1={1160} x2={990} y2={1160} stroke={C.chalk} strokeWidth={5} opacity={0.5} />
          <circle cx={540} cy={1160} r={110} fill="none" stroke={C.chalk} strokeWidth={5} opacity={0.5} />
          {[...Array(22)].map((_, i) => {
            const t = lerp(f, [eu - 8 + i * 0.8, eu + 2 + i * 0.8], [0, 1], inOut);
            const tx = 170 + (i % 6) * 150, ty = 660 + Math.floor(i / 6) * 260;
            return <g key={i} opacity={t}><circle cx={lerp(t, [0, 1], [tx, tx], (x) => x)} cy={ty - (1 - t) * 300} r={34} fill={['#f2c14e', '#e8e8ee', '#c8302a', '#2b5fbf'][i % 4]} stroke="#000" strokeWidth={4} /></g>;
          })}
        </svg>
        <Stamp text="NO LIMIT ON EU PLAYERS" x={60} y={250} inF={li - 4} f={f} color={C.gold} size={100} rot={-2} box />
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Tunnel walk-out into a white-lit bowl; the fee board flips to €0. */
const Mbappe: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mb = wf('mbappe', 'mbappé'), re = wf('mbappe', 'real'), fr = wf('mbappe', 'free');
  const out = lerp(f, [0, d], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -40]}>
        <Stadium f={f} flash warm={1.3} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M260 1920 L380 1250 L700 1250 L820 1920 Z" fill="#050608" />
          <path d="M380 1250 L700 1250 L680 1290 L400 1290 Z" fill="#fff" opacity={0.15} />
        </svg>
        <Athlete x={540} y={lerp(out, [0, 1], [1420, 1700])} s={lerp(out, [0, 1], [0.7, 1.15])} dir={1} pose={walkPose(f, 0.4)} shirt={MAD} />
      </Cam>
      <Label text="2024" x={70} y={190} color="#ccc" inF={mb - 6} f={f} size={52} />
      <Stamp text="MBAPPÉ → REAL MADRID" x={70} y={250} inF={re - 4} f={f} color="#fff" size={100} rot={-2} />
      <div style={{position: 'absolute', left: 120, right: 120, top: 420, background: 'rgba(4,5,8,0.9)', border: `4px solid ${C.gold}`, padding: '14px 20px', textAlign: 'center', opacity: lerp(f, [mb, mb + 6], [0, 1])}}>
        <div style={{fontFamily: 'Oswald', fontSize: 36, letterSpacing: 8, color: C.gold}}>TRANSFER FEE</div>
        <div style={{fontFamily: 'Bebas', fontSize: 170, color: '#fff', lineHeight: 1, rotate: `x ${f < fr - 6 ? lerp(f, [fr - 14, fr - 6], [0, 90]) : lerp(f, [fr - 6, fr + 2], [90, 0])}deg`, color: f >= fr - 6 ? '#fff' : '#777'}}>{f >= fr - 6 ? '€0' : '???'}</div>
      </div>
      <Stamp text="FREE TRANSFER" x={300} y={760} inF={fr + 4} f={f} color={C.gold} size={110} rot={-5} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Coins rain on everyone else; he sits alone on an empty bench as the lights die. */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bo = wf('cost', 'bosmans'), ne = wf('cost', 'never'), rc = wf('cost', 'recovered');
  const dark = lerp(f, [ne - 4, rc + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} y={[-40, 0]}>
        <Stadium f={f} warm={1 - dark * 0.9} />
        <AbsoluteFill style={{background: '#000', opacity: dark * 0.55}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={300} y={1440} width={480} height={30} fill="#3a3a40" /><rect x={320} y={1470} width={20} height={80} fill="#2a2a30" /><rect x={740} y={1470} width={20} height={80} fill="#2a2a30" />
        </svg>
        <Athlete x={540} y={1440 + 112} s={0.9} dir={1} pose={sitPose(f)} shirt={LIE} />
        {[...Array(26)].map((_, i) => {
          const t0 = (i * 5) % 40, t = ((f + t0) % 40) / 40;
          const x = i % 2 ? 60 + (i * 37) % 200 : 820 + (i * 29) % 220;
          return <svg key={i} width={W} height={H} style={{position: 'absolute', opacity: 1 - dark * 0.3}}><ellipse cx={x} cy={-40 + t * 1700} rx={22 * Math.abs(Math.cos(f / 5 + i))+4} ry={22} fill={C.gold} /></svg>;
        })}
      </Cam>
      <Label text="EVERYONE ELSE GOT RICH" x={70} y={200} color={C.gold} inF={-4} f={f} size={56} />
      <Stamp text="BOSMAN" x={70} y={295} inF={bo - 2} f={f} color="#fff" size={130} rot={-2} />
      <Stamp text="NEVER RECOVERED" x={110} y={440} inF={rc - 2} f={f} color={C.red} size={120} rot={-4} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** His own words over the empty bench in the rain. */
const Quote: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const words = ['EVERYONE', 'MADE', 'MONEY,', 'EXCEPT', 'ME.'];
  const keys = ['everyone', 'made', 'money', 'except', 'me'];
  const at = keys.map((k) => wf('quote', k));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} origin="50% 70%">
        <Stadium f={f} warm={0.12} />
        <AbsoluteFill style={{background: '#000', opacity: 0.5}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={300} y={1440} width={480} height={30} fill="#3a3a40" /><rect x={320} y={1470} width={20} height={80} fill="#2a2a30" /><rect x={740} y={1470} width={20} height={80} fill="#2a2a30" />
        </svg>
        <Athlete x={540} y={1440 + 112} s={0.9} dir={1} pose={sitPose(f)} shirt={LIE} />
        <Particles n={140} color="#9fb3c8" seed="rain" size={[1, 3]} speed={9} opacity={0.45} dir={[0.15, 1]} />
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 210, fontFamily: 'Bebas', fontSize: 130, lineHeight: 1.0, color: '#fff', textShadow: '0 4px 24px #000'}}>
        <span style={{color: C.gold, fontSize: 160, lineHeight: 0.5}}>“</span>
        {[[0, 3], [3, 5]].map(([a, b], li) => <div key={li} style={{whiteSpace: 'nowrap'}}>{words.slice(a, b).map((w, j) => { const i = a + j; return <span key={i} style={{opacity: lerp(f, [at[i] - 3, at[i] + 2], [0, 1]), color: i >= 3 ? C.gold : '#fff', marginRight: 22}}>{w}{i === 4 ? '”' : ''}</span>; })}</div>)}
      </div>
      <Label text="— JEAN-MARC BOSMAN, LE SOIR, 2015" x={80} y={630} color="#ccc" inF={at[4] + 2} f={f} size={40} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Loop: back to the desk; the contract now reads OUT OF CONTRACT; pen hovers as at frame 0. */
const Cta: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ou = wf('cta', 'out');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.02} to={1.12} y={[0, 30]}>
        <WageDesk f={f} cut={9999} seventy={9999} />
      </Cam>
      <Stamp text="OUT OF CONTRACT" x={170} y={1000} inF={ou - 2} f={f} color={C.gold} size={110} rot={-8} box />
      <Label text="SEND THIS TO A MATE" x={70} y={220} color="#fff" inF={0} f={f} size={60} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

export const BosmanVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.35}} map={{hook: Hook, twist: Twist, context: Context, dunkirk: Dunkirk, block: Block, suspend: Suspend, court: Court, ruling: Ruling, reveal: Reveal, mbappe: Mbappe, cost: Cost, quote: Quote, cta: Cta}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['seventyfive', 'uefa', 'bosman', 'liège', 'dunkirk', 'four', 'collapsed', 'suspended', 'five', 'court', '1995', 'free', 'eu', 'mbappé', 'never', 'except', 'me', 'contract']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const bosmanFrames = Math.ceil((timing.duration + 0.35) * FPS);
