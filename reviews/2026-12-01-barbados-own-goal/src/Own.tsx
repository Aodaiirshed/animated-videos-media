import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/sff_scenes.json';

// SecretFootFiles — Barbados v Grenada (27 Jan 1994): the deliberate own goal.
const timing = T as unknown as Timing;
const C = {bg: '#07080a', gold: '#f2c14e', paper: '#e9dfc8', red: '#d6342c', ink: '#151210', white: '#e8e8ee', chalk: '#e9efe6', slate: '#0f2a1b'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const BAR = C.gold, GRE = '#dfe3ea';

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

const Board: React.FC<{a: number; b: number; clock: string; sub?: string; f: number; flipF?: number; y?: number; scale?: number}> = ({a, b, clock, sub, f, flipF = -99, y = 210, scale = 1}) => {
  const fl = lerp(f, [flipF, flipF + 8], [0, 1]);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', scale: String(scale)}}>
      <div style={{background: 'rgba(4,5,8,0.88)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', fontFamily: 'Oswald', color: '#fff', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
        <div style={{fontFamily: 'Bebas', fontSize: 92, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 26, alignItems: 'center'}}>
          <span>BARBADOS</span>
          <span style={{color: C.gold, display: 'inline-block', rotate: `${(1 - fl) * (flipF > 0 ? 90 : 0) * (f >= flipF ? 1 : 0)}deg`, minWidth: 130}}>{a}–{b}</span>
          <span>GRENADA</span>
        </div>
        <div style={{fontSize: 34, letterSpacing: 6, color: C.gold, marginTop: 4}}>{clock}{sub ? <span style={{color: '#bbb'}}>{'  ·  ' + sub}</span> : null}</div>
      </div>
    </div>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const shot = 30, hit = 46;
  const runX = lerp(f, [0, shot], [930, 560], (t) => t);
  const bt = lerp(f, [shot, hit], [0, 1], (t) => t);
  const bx = f < shot ? runX - 70 : interpolate(bt, [0, 1], [490, 190]);
  const by = f < shot ? 1352 : interpolate(bt, [0, 0.5, 1], [1352, 1240, 1260]);
  const scored = f >= hit;
  const kT = lerp(f, [shot - 8, shot + 8], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[-40, 30]}>
        <Stadium f={f} flash={scored} />
        <Goal x={70} f={f} ripple={scored ? lerp(f, [hit, hit + 20], [1, 0]) : 0} />
        <Athlete x={lerp(f, [0, hit], [220, 330])} y={1372} s={0.95} dir={1} pose={{...standPose(f), sh: [-40, 60], el: [20, 20]}} shirt={BAR} label="OWN KEEPER" labelO={lerp(f, [4, 10], [0, 1])} />
        <Athlete x={f < shot ? runX : 560 - lerp(f, [shot, shot + 20], [0, 30])} y={1372} s={1.05} dir={-1} pose={f < shot - 8 ? runPose(f / 2.6) : kickPose(kT)} shirt={BAR} />
        <Ball x={bx} y={by} />
      </Cam>
      {scored && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [hit, hit + 8], [0.7, 0])}} />}
      <Stamp text="← THEIR OWN GOAL" x={90} y={250} inF={0} f={f} size={96} />
      <Stamp text="OWN GOAL. ON PURPOSE." x={90} y={360} inF={hit} f={f} color="#fff" size={84} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const islands = [
  {n: 'BARBADOS', x: 800, y: 760, r: 34, w: 'barbados'},
  {n: 'GRENADA', x: 330, y: 1050, r: 30, w: 'grenada'},
];
const Ctx: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const jan = wf('ctx', 'january');
  const tb = wf('ctx', 'barbados'), tg = wf('ctx', 'grenada');
  const line = lerp(f, [tg, tg + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#030a12'}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[...Array(24)].map((_, i) => <line key={i} x1={0} y1={300 + i * 50} x2={W} y2={300 + i * 50} stroke="#0f2236" strokeWidth={2} />)}
          {[...Array(12)].map((_, i) => <line key={'v' + i} x1={i * 100} y1={250} x2={i * 100} y2={1500} stroke="#0f2236" strokeWidth={2} />)}
          {/* other Lesser Antilles, faint */}
          {[[470, 560, 14], [520, 470, 10], [560, 380, 16], [430, 880, 10], [390, 960, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#18324a" />)}
          {islands.map((s, i) => {
            const t = i === 0 ? tb : tg;
            const on = lerp(f, [t - 3, t + 6], [0, 1]);
            return (
              <g key={s.n}>
                <circle cx={s.x} cy={s.y} r={s.r + 60 * on * (1 + 0.15 * Math.sin(f / 4))} fill={C.gold} opacity={0.12 * on} />
                <path d={`M${s.x - s.r} ${s.y} q${s.r * 0.4} ${-s.r * 1.3} ${s.r} ${-s.r} t${s.r} ${s.r * 0.6} q${-s.r * 0.3} ${s.r * 1.2} ${-s.r} ${s.r} t${-s.r} ${-s.r * 0.6}`} fill={on > 0.5 ? C.gold : '#25445f'} />
                <text x={s.x} y={s.y + (i === 0 ? -80 : 100)} textAnchor="middle" fontFamily="Bebas" fontSize={78} letterSpacing={6} fill="#fff" opacity={on}>{s.n}</text>
              </g>
            );
          })}
          <line x1={800} y1={760} x2={800 + (330 - 800) * line} y2={760 + (1050 - 760) * line} stroke={C.gold} strokeWidth={5} strokeDasharray="18 14" />
          <text x={565} y={890} textAnchor="middle" fontFamily="Bebas" fontSize={110} fill={C.gold} opacity={lerp(f, [tg + 6, tg + 12], [0, 1])}>VS</text>
        </svg>
      </Cam>
      <div style={{position: 'absolute', left: 80, right: 80, top: 230, background: C.paper, padding: '20px 30px', rotate: '-2deg', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', opacity: lerp(f, [jan - 4, jan + 4], [0, 1]), scale: String(lerp(f, [jan - 4, jan + 8], [1.35, 1]))}}>
        <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>CARIBBEAN CUP QUALIFIER · BRIDGETOWN</div>
        <div style={{fontFamily: 'Bebas', fontSize: 112, lineHeight: 1, color: C.ink, marginTop: 10}}>27 JANUARY 1994</div>
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

const Rule: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nd = wf('rule', 'no'), gg = wf('rule', 'golden'), two = wf('rule', 'two');
  const glow = lerp(f, [gg - 4, gg + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #2a2110, #050505 70%)'}}>
      <Particles n={40} color={C.gold} seed="rule" size={[2, 5]} speed={0.4} opacity={0.5} />
      <Cam d={d} from={1.04} to={1.12} rot={[-1, 1]}>
        <div style={{position: 'absolute', left: 110, right: 110, top: 300, height: 980, background: C.paper, rotate: '2deg', boxShadow: '0 40px 90px rgba(0,0,0,0.8)', padding: '50px 54px'}}>
          <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 8, color: '#5a4f3e'}}>1994 CARIBBEAN CUP</div>
          <div style={{fontFamily: 'Bebas', fontSize: 104, color: C.ink, borderBottom: '4px solid #3a3226', lineHeight: 1.05}}>TOURNAMENT RULES</div>
          {[...Array(4)].map((_, i) => <div key={i} style={{height: 14, background: '#cfc4ab', margin: '26px 0', width: `${90 - i * 12}%`}} />)}
          <div style={{fontFamily: 'Bebas', fontSize: 78, color: C.red, opacity: lerp(f, [nd - 3, nd + 4], [0, 1]), translate: `${lerp(f, [nd - 3, nd + 8], [-40, 0])}px 0px`}}>✕ NO DRAWS</div>
          <div style={{fontFamily: 'Bebas', fontSize: 72, color: C.ink, lineHeight: 1.05, marginTop: 14, opacity: lerp(f, [gg - 3, gg + 4], [0, 1])}}>GOLDEN GOAL IN EXTRA TIME</div>
          <div style={{fontFamily: 'Bebas', fontSize: 72, color: '#8a6a1c', lineHeight: 1.05, opacity: lerp(f, [two - 6, two + 2], [0, 1])}}>COUNTS AS TWO GOALS</div>
        </div>
      </Cam>
      <div style={{position: 'absolute', left: 640, top: 1120, opacity: glow, scale: String(lerp(f, [gg - 4, gg + 12], [0.3, 1])), rotate: `${f * 3}deg`}}>
        <svg width={260} height={260}><circle cx={130} cy={130} r={90} fill={C.gold} style={{filter: 'drop-shadow(0 0 40px rgba(242,193,78,0.9))'}} /><path d="M100 110 l30 -22 l30 22 l-11 34 l-38 0 Z" fill="#7a5a14" /></svg>
      </div>
      <Stamp text="× 2" x={700} y={940} inF={two - 2} f={f} size={170} color={C.gold} />
      <Vignette />
    </AbsoluteFill>
  );
};

const Need: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t2 = wf('need', 'two'), an = wf('need', 'anything'), thr = wf('need', 'through');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.08} to={1.0}>
        <Stadium f={f} warm={0.7} />
        <Athlete x={300} y={1372} s={1.1} dir={1} pose={standPose(f)} shirt={BAR} />
        <Athlete x={790} y={1372} s={1.1} dir={-1} pose={standPose(f + 13)} shirt={GRE} />
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 220, fontFamily: 'Bebas', color: '#fff'}}>
        <div style={{fontFamily: 'Oswald', fontSize: 32, letterSpacing: 8, color: '#aaa', opacity: lerp(f, [0, 6], [0, 1])}}>LAST GROUP GAME · ONE PLACE IN THE FINALS</div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(242,193,78,0.14)', border: `4px solid ${C.gold}`, padding: '14px 24px', marginTop: 20, opacity: lerp(f, [t2 - 8, t2], [0, 1]), translate: `${lerp(f, [t2 - 8, t2 + 4], [-60, 0])}px 0px`}}>
          <span style={{fontSize: 74}}>BARBADOS WIN BY 2+</span><span style={{fontSize: 74, color: C.gold}}>BARBADOS ✓</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.08)', border: '4px solid #888', padding: '14px 24px', marginTop: 18, opacity: lerp(f, [an - 4, an + 4], [0, 1]), translate: `${lerp(f, [an - 4, an + 8], [60, 0])}px 0px`}}>
          <span style={{fontSize: 74}}>ANYTHING LESS</span><span style={{fontSize: 74, color: GRE, scale: String(lerp(f, [thr - 4, thr + 4], [1, 1.12]))}}>GRENADA ✓</span>
        </div>
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

const Late: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lead = wf('late', 'barbados'), ne = wf('late', 'not');
  const sec = Math.floor(f / FPS * 9) % 60;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[30, -30]}>
        <Stadium f={f} flash />
        <Goal x={1010} flip f={f} ripple={lerp(f, [0, 25], [1, 0])} />
        <Athlete x={lerp(f, [0, d], [620, 300])} y={1372} s={1.05} dir={-1} pose={celebPose(f)} shirt={GRE} label="GRENADA 83'" labelO={lerp(f, [2, 8], [0, 1])} />
        <Athlete x={850} y={1372} s={0.95} dir={-1} pose={{...standPose(f), lean: 18, sh: [10, 10], el: [60, 60]}} shirt={BAR} />
      </Cam>
      <Board a={2} b={1} clock={`83:${String(sec).padStart(2, '0')}`} f={f} flipF={lead - 4} />
      <Stamp text="NOT ENOUGH" x={250} y={560} inF={ne - 2} f={f} color={C.red} size={120} rot={-6} box />
      <Vignette />
    </AbsoluteFill>
  );
};

/** Top-down chalk tactics board. Pitch y from 230 to 1330. */
const PT = 230, PB = 1330, PL = 110, PR = 970;
const Pitch: React.FC<{flashTop?: number; flashBot?: number}> = ({flashTop = 0, flashBot = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <rect x={PL - 30} y={PT - 30} width={PR - PL + 60} height={PB - PT + 60} fill={C.slate} rx={18} />
    {[...Array(8)].map((_, i) => <rect key={i} x={PL} y={PT + i * (PB - PT) / 8} width={PR - PL} height={(PB - PT) / 16} fill="#133523" opacity={0.6} />)}
    <g stroke={C.chalk} strokeWidth={5} fill="none" opacity={0.85}>
      <rect x={PL} y={PT} width={PR - PL} height={PB - PT} />
      <line x1={PL} y1={(PT + PB) / 2} x2={PR} y2={(PT + PB) / 2} />
      <circle cx={540} cy={(PT + PB) / 2} r={100} />
      <rect x={330} y={PT} width={420} height={170} /><rect x={330} y={PB - 170} width={420} height={170} />
      <rect x={430} y={PT} width={220} height={60} /><rect x={430} y={PB - 60} width={220} height={60} />
    </g>
    <rect x={470} y={PT - 26} width={140} height={26} fill={flashTop ? '#fff' : '#ccc'} opacity={0.6 + 0.4 * flashTop} />
    <rect x={470} y={PB} width={140} height={26} fill={flashBot ? '#fff' : '#ccc'} opacity={0.6 + 0.4 * flashBot} />
    {flashBot > 0 && <circle cx={540} cy={PB + 10} r={160 * flashBot} fill="#fff" opacity={0.25 * flashBot} />}
  </svg>
);
const Marker: React.FC<{x: number; y: number; c: string; label?: string; lo?: number; r?: number}> = ({x, y, c, label, lo = 1, r = 30}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <circle cx={x} cy={y + 6} r={r} fill="#000" opacity={0.35} />
    <circle cx={x} cy={y} r={r} fill={c} stroke="#000" strokeWidth={4} />
    {label && <text x={x + r + 14} y={y + 14} fontFamily="Bebas" fontSize={44} fill={c} opacity={lo} letterSpacing={2} style={{paintOrder: 'stroke', stroke: '#06140c', strokeWidth: 8}}>{label}</text>}
  </svg>
);
const kf = (f: number, fs: number[], xs: number[]) => interpolate(f, fs, xs, {...clamp, easing: inOut});

const Og: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m87 = wf('og', 'eightyseventh'), sc = wf('og', 'scores'), pur = wf('og', 'on');
  // Sealey (S) and keeper Stoute (K) pass between themselves near Barbados goal (bottom), then Sealey scores in it.
  const S = {x: kf(f, [0, sc - 10], [420, 600]), y: kf(f, [0, sc - 10], [1060, 1150])};
  const K = {x: kf(f, [0, sc], [540, 700]), y: 1270};
  const passes = [0, 14, 28, 42];
  let bx = S.x, by = S.y;
  if (f < sc - 6) {
    const k = passes.findIndex((p, i) => f >= p && (passes[i + 1] === undefined || f < passes[i + 1]));
    const p0 = passes[Math.max(0, k)], t = Math.min(1, (f - p0) / 12);
    const fromS = k % 2 === 0;
    const a = fromS ? S : K, b = fromS ? K : S;
    bx = a.x + (b.x - a.x) * t; by = a.y + (b.y - a.y) * t;
  } else {
    const t = lerp(f, [sc - 6, sc + 4], [0, 1], (v) => v);
    bx = S.x + (540 - S.x) * t; by = S.y + (PB + 14 - S.y) * t;
  }
  const goal = f >= sc + 4;
  const greX = [300, 760, 520, 860], greY = [860, 900, 720, 1040];
  return (
    <AbsoluteFill style={{background: '#040806'}}>
      <Cam d={d} from={1.0} to={1.14} origin="50% 75%" rot={[0, -1.5]}>
        <Pitch flashBot={goal ? lerp(f, [sc + 4, sc + 24], [1, 0]) : 0} />
        {greX.map((x, i) => <Marker key={i} x={x + Math.sin(f / 9 + i) * 10} y={greY[i]} c={GRE} label={i === 0 ? 'GRENADA' : undefined} lo={lerp(f, [4, 10], [0, 1])} />)}
        <Marker x={K.x} y={K.y} c={BAR} label="STOUTE (GK)" lo={lerp(f, [6, 12], [0, 1])} />
        <Marker x={S.x} y={S.y} c={BAR} label="SEALEY" lo={lerp(f, [0, 6], [0, 1])} r={34} />
        <svg width={W} height={H} style={{position: 'absolute'}}><circle cx={bx} cy={by} r={14} fill="#fff" style={{filter: 'drop-shadow(0 0 10px #fff)'}} /></svg>
      </Cam>
      <Stamp text="87'" x={800} y={250} inF={m87 - 4} f={f} size={90} box />
      <Stamp text="OWN GOAL" x={150} y={250} inF={sc + 2} f={f} size={90} color="#fff" box />
      <Stamp text="ON PURPOSE" x={240} y={470} inF={pur - 2} f={f} size={130} color={C.red} rot={-8} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Why: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ex = wf('why', 'extra'), gg = wf('why', 'golden'), two = wf('why', 'two');
  const g = lerp(f, [gg - 6, gg + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #2b2008, #030303 65%)'}}>
      <AbsoluteFill style={{opacity: 0.55}}>
        <Cam d={d} from={1.1} to={1.0} y={[0, 20]}>
          <Stadium f={f} warm={0.6} />
          <Athlete x={260} y={1372} s={0.95} dir={1} pose={{...standPose(f), lean: 22, sh: [25, 25], el: [70, 70]}} shirt={BAR} />
          <Athlete x={820} y={1372} s={0.95} dir={-1} pose={{...standPose(f + 9), sh: [150, -150], el: [40, -40]}} shirt={GRE} />
        </Cam>
      </AbsoluteFill>
      <Particles n={60} color={C.gold} seed="why" size={[2, 6]} speed={0.6} opacity={0.6} />
      <Board a={2} b={2} clock={f < ex ? "87'" : 'EXTRA TIME'} sub={f < ex ? undefined : 'NEXT GOAL WINS'} f={f} flipF={2} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540,${lerp(f, [gg - 6, gg + 14], [1250, 860])}) scale(${0.4 + g * 0.6}) rotate(${f * 2})`} style={{filter: 'drop-shadow(0 0 60px rgba(242,193,78,0.9))'}} opacity={g}>
          <circle r={190} fill={C.gold} />
          <path d="M-60 -40 l60 -44 l60 44 l-22 70 l-76 0 Z" fill="#7a5a14" />
          {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -84 L0 -190" stroke="#7a5a14" strokeWidth={10} transform={`rotate(${a})`} />)}
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1130, width: '100%', textAlign: 'center', fontFamily: 'Bebas', fontSize: 120, color: C.gold, letterSpacing: 6, opacity: lerp(f, [two - 4, two + 3], [0, 1]), scale: String(lerp(f, [two - 4, two + 8], [1.5, 1])), textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>GOLDEN GOAL = 2</div>
      <Vignette />
    </AbsoluteFill>
  );
};

const Chaos: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const both = wf('chaos', 'both'), eit = wf('chaos', 'either');
  const go = lerp(f, [both - 10, both + 30], [0, 1], inOut);
  const gre = [[420, 780, -1], [620, 820, 1], [300, 700, -1], [760, 720, 1], [520, 640, -1], [560, 900, 1]];
  const bar = [[460, 520], [640, 560], [420, 1100], [660, 1060]];
  return (
    <AbsoluteFill style={{background: '#040806'}}>
      <Cam d={d} from={1.06} to={1.0}>
        <Pitch flashTop={Math.max(0, Math.sin(f / 3)) * go * 0.5} flashBot={Math.max(0, Math.sin(f / 3 + 1.5)) * go * 0.5} />
        {gre.map(([x, y, dir], i) => {
          const ty = dir < 0 ? PT + 120 + (i % 3) * 30 : PB - 120 - (i % 3) * 30;
          const yy = y + (ty - y) * go + Math.sin(f / 4 + i) * 8;
          return (
            <React.Fragment key={i}>
              <svg width={W} height={H} style={{position: 'absolute'}}>
                <line x1={x} y1={y} x2={x} y2={yy} stroke={GRE} strokeWidth={6} strokeDasharray="14 12" opacity={0.5 * go} />
              </svg>
              <Marker x={x + Math.sin(f / 6 + i) * 14} y={yy} c={GRE} />
            </React.Fragment>
          );
        })}
        {bar.map(([x, y], i) => <Marker key={'b' + i} x={x + (540 - x) * go * 0.6} y={y + ((i < 2 ? PT + 70 : PB - 70) - y) * go} c={BAR} />)}
      </Cam>
      <Stamp text="GRENADA GOAL · 2–3" x={140} y={130} inF={eit - 4} f={f} size={70} color={GRE} />
      <Stamp text="OWN GOAL · 3–2" x={140} y={1352} inF={eit + 2} f={f} size={64} color={C.gold} />
      <Stamp text="EITHER END = GRENADA THROUGH" x={80} y={735} inF={eit + 4} f={f} size={64} color={C.gold} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Defend: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = Math.min(90, 87 + Math.floor(f / d * 3.2));
  const sw = Math.sin(f / 10);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.1} to={1.0} x={[sw * 10, -sw * 10]}>
        <Stadium f={f} flash />
        <Goal x={40} f={f} />
        <Goal x={1040} flip f={f} />
        <Athlete x={200} y={1372} s={0.9} dir={1} pose={{...standPose(f), lean: 14, sh: [40, -40], el: [10, 10]}} shirt={BAR} />
        <Athlete x={880} y={1372} s={0.9} dir={-1} pose={{...standPose(f + 7), lean: 14, sh: [40, -40], el: [10, 10]}} shirt={BAR} />
        <Athlete x={540 + Math.sin(f / 14) * 200} y={1372} s={1.0} dir={Math.cos(f / 14) > 0 ? 1 : -1} pose={runPose(f / 2.4)} shirt={GRE} />
        <Athlete x={430 - Math.sin(f / 14) * 160} y={1360} s={0.85} dir={Math.cos(f / 14) > 0 ? -1 : 1} pose={runPose(f / 2.4 + 1)} shirt={GRE} />
      </Cam>
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', fontFamily: 'Bebas', color: '#fff'}}>
        <div style={{fontSize: 210, lineHeight: 1, color: m >= 90 ? C.gold : '#fff'}}>{m}'</div>
        <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 8, color: '#bbb'}}>BARBADOS DEFEND BOTH ENDS</div>
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sc = wf('reveal', 'scores'), fx = wf('reveal', 'fourtwo'), thr = wf('reveal', 'through');
  const shot = sc - 6, hit = sc + 6;
  const bt = lerp(f, [shot, hit], [0, 1], (t) => t);
  const runX = lerp(f, [0, shot], [220, 600], (t) => t);
  const bx = f < shot ? runX + 70 : interpolate(bt, [0, 1], [680, 900]);
  const by = f < shot ? 1352 : interpolate(bt, [0, 0.5, 1], [1352, 1200, 1180]);
  const goal = f >= hit;
  const kT = lerp(f, [shot - 8, shot + 8], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} x={[40, -60]}>
        <Stadium f={f} flash={goal} warm={goal ? 1.3 : 1} />
        <Goal x={1010} flip f={f} ripple={goal ? lerp(f, [hit, hit + 24], [1, 0]) : 0} />
        <Athlete x={lerp(f, [0, hit], [900, 960])} y={1372} s={0.95} dir={-1} pose={f < shot ? standPose(f) : {...runPose(0.5, 0.3), lean: -20, sh: [120, 40], el: [10, 10]}} shirt={GRE} />
        <Athlete x={f < shot ? runX : 600 + lerp(f, [shot, shot + 20], [0, 40])} y={1372} s={1.08} dir={1} pose={f < shot - 8 ? runPose(f / 2.5) : f < hit + 6 ? kickPose(kT) : celebPose(f)} shirt={BAR} label="TREVOR THORNE" labelO={lerp(f, [4, 10], [0, 1])} />
        <Ball x={bx} y={by} glow={f > shot ? 'rgba(242,193,78,0.9)' : undefined} />
      </Cam>
      {goal && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [hit, hit + 8], [0.75, 0])}} />}
      <Stamp text="EXTRA TIME · GOLDEN GOAL" x={90} y={130} inF={0} f={f} size={62} color="#ddd" />
      {f >= fx - 4 ? <Board a={4} b={2} clock="A.E.T." sub="GOLDEN GOAL = 2" f={f} flipF={fx - 4} y={220} /> : <Board a={2} b={2} clock="EXTRA TIME" f={f} y={220} />}
      <Stamp text="BARBADOS QUALIFY" x={170} y={560} inF={thr - 6} f={f} size={120} color={C.gold} rot={-4} box />
      <Vignette />
    </AbsoluteFill>
  );
};

const Quote: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const jm = wf('quote', 'james'), q = wf('quote', 'the'), mh = wf('quote', 'madhouse');
  const nod = Math.sin(f / 12) * 2;
  const flashOn = (k: number) => random('fl' + k + Math.floor(f / 5)) > 0.9;
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <Cam d={d} from={1.12} to={1.0} origin="50% 70%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="spot" cx="50%" cy="30%"><stop offset="0%" stopColor="#fff1cf" stopOpacity={0.35} /><stop offset="100%" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#08090c" />
          <rect x={160} y={960} width={760} height={420} fill="#11141b" />
          {[...Array(6)].map((_, i) => <rect key={i} x={180 + i * 125} y={980} width={100} height={60} fill="#1a1f29" />)}
          <ellipse cx={540} cy={1000} rx={520} ry={600} fill="url(#spot)" />
          {/* coach silhouette at the table */}
          <g transform={`translate(540,${1180 + nod}) rotate(${nod * 0.6})`} style={{filter: 'drop-shadow(0 0 24px rgba(255,214,120,0.55))'}}>
            <path d="M-170 160 Q-160 -10 -60 -40 L60 -40 Q160 -10 170 160 Z" fill="#0a0a0c" stroke="rgba(255,214,120,0.9)" strokeWidth={3} />
            <rect x={-26} y={-80} width={52} height={50} fill="#0a0a0c" />
            <ellipse cx={0} cy={-125} rx={58} ry={66} fill="#0a0a0c" stroke="rgba(255,214,120,0.9)" strokeWidth={3} />
          </g>
          {/* table + mics */}
          <rect x={90} y={1330} width={900} height={60} fill="#1a140c" />
          <rect x={90} y={1390} width={900} height={530} fill="#0e0b07" />
          {[380, 470, 600, 690].map((x, i) => <g key={i}><line x1={x} y1={1330} x2={x + (540 - x) * 0.3} y2={1200} stroke="#333" strokeWidth={8} /><rect x={x + (540 - x) * 0.3 - 14} y={1178} width={28} height={40} rx={10} fill="#222" /></g>)}
          {[[120, 700], [960, 760], [80, 1100], [1000, 1050]].map(([x, y], i) => flashOn(i) ? <circle key={i} cx={x} cy={y} r={140} fill="#fff" opacity={0.5} style={{filter: 'blur(20px)'}} /> : null)}
        </svg>
      </Cam>
      <div style={{position: 'absolute', left: 80, right: 80, top: 230, opacity: lerp(f, [q - 8, q + 4], [0, 1]), translate: `0px ${lerp(f, [q - 8, q + 10], [40, 0])}px`}}>
        <div style={{fontFamily: 'Bebas', fontSize: 200, lineHeight: 0.6, color: C.gold}}>“</div>
        <div style={{fontFamily: 'Oswald', fontWeight: 500, fontSize: 66, lineHeight: 1.15, color: '#fff'}}>
          The person who came up with these rules must be a candidate for a <span style={{color: f >= mh - 2 ? C.gold : '#fff', fontWeight: 700}}>madhouse</span>.”
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1610, textAlign: 'center', fontFamily: 'Bebas', fontSize: 60, letterSpacing: 6, color: '#bbb', opacity: lerp(f, [mh + 14, mh + 22], [0, 1])}}>BARBADOS 4–2 GRENADA · 27 JAN 1994</div>
      <div style={{position: 'absolute', left: 80, top: 870, fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: C.gold, opacity: lerp(f, [jm - 4, jm + 4], [0, 1])}}>— JAMES CLARKSON, GRENADA MANAGER · 1994</div>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

export const OwnVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 1.0}} map={{hook: Hook, ctx: Ctx, rule: Rule, need: Need, late: Late, og: Og, why: Why, chaos: Chaos, defend: Defend, reveal: Reveal, quote: Quote}} />
    <Captions words={timing.words} top={1450} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['themselves', 'own', 'purpose', 'two', 'golden', 'both', 'fourtwo', 'madhouse', 'through']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 104, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const ownFrames = Math.ceil((timing.duration + 1.0) * FPS);
