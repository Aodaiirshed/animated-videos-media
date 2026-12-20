import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, freeze} from './v5/fx';
import T from '../public/audio/Pan_scenes.json';

/* ---------- Panenka's chip: EURO 1976 final, Czechoslovakia 2–2 West Germany a.e.t., 5–3 on penalties, Belgrade, 20 June 1976 ----------
 Identity: generic tints only. No crests, no real kit designs, no shirt numbers, no real likenesses (generic faces).
 CZE (Panenka) = plain red top, white shorts; W.GER = plain white top, black shorts; keeper (Maier) = plain black.
 Screen direction is fixed: the taker always faces RIGHT / into the goal; the keeper always dives to SCREEN RIGHT (his left).
 Key colour of this video: teal floodlight night + gold. The decisive object (the ball) is gold-ringed whenever it matters. */
const timing = T as unknown as Timing;
const C = {bg: '#05100f', gold: '#d4a017', red: '#e0392f', teal: '#2fb5a8', paper: '#efe6cf', ink: '#151210'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const CZE = {kind: 'kit' as const, top: '#c8202c', trim: '#c8202c', bottom: '#f2f2f2', socks: '#c8202c', shoes: '#111'};
const GER = {kind: 'kit' as const, top: '#f1f1f1', trim: '#222', bottom: '#151515', socks: '#f1f1f1', shoes: '#111'};
const GK = {kind: 'kit' as const, top: '#1a1a1a', trim: '#3a3a3a', bottom: '#111', socks: '#1a1a1a', shoes: '#111'};
const CGK = {kind: 'tee' as const, top: '#2f7a4a', bottom: '#1b1b1b', shoes: '#111'};
const TRAIN = {kind: 'tee' as const, top: '#9c1c26', bottom: '#1b1b1b', shoes: '#111'};
const PAN = {skin: '#eec7a4', hair: 'curly' as const, hairColor: '#3a2416', rim: '#9ff0e6'};
const MAI = {skin: '#efc6a2', hair: 'swept' as const, hairColor: '#4a2e18', rim: '#9ff0e6'};
const HOE = {skin: '#f0c9a6', hair: 'swept' as const, hairColor: '#b8894a', rim: '#9ff0e6'};
const HRU = {skin: '#eac09a', hair: 'short' as const, hairColor: '#2a1c12', rim: '#ffd27a'};
const GLOW = 'rgba(150,240,225,0.35)';

/* ---------- sets ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number; day?: boolean}> = ({f, flash = false, warm = 1, day = false}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={day ? '#3a3020' : '#06181b'} /><stop offset="100%" stopColor={day ? '#a5733a' : '#1f5a58'} /></linearGradient>
      <radialGradient id="pflood"><stop offset="0%" stopColor="#f4fffd" /><stop offset="40%" stopColor="#c8fff6" stopOpacity={0.5} /><stop offset="100%" stopColor="#c8fff6" stopOpacity={0} /></radialGradient>
      <linearGradient id="ppitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={day ? '#3d7a34' : '#17704a'} /><stop offset="100%" stopColor="#06261a" /></linearGradient>
      <linearGradient id="pbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e9fffb" stopOpacity={0.22} /><stop offset="100%" stopColor="#e9fffb" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#psky)" />
    {!day && [150, 930].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 140 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#pbeam)" opacity={0.7 * warm} />
        <circle cx={x} cy={140} r={240} fill="url(#pflood)" opacity={0.55 * warm} />
        <rect x={x - 60} y={115} width={120} height={50} fill="#f4fffd" rx={6} />
      </g>
    ))}
    {!day && <path d="M0 520 L1080 520 L1080 800 L0 800 Z" fill="#0b2224" />}
    {!day && new Array(220).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('px' + i) * 20, y = 540 + Math.floor(i / 29) * 32 + random('py' + i) * 10;
      const fl = flash && random('pf' + i + Math.floor(f / 3)) > 0.95;
      return <circle key={i} cx={x} cy={y + Math.sin(f / 5 + i) * (flash ? 4 : 1)} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#1d3a3c' : '#8a7440'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 800 L1280 800 L1080 1920 L0 1920 Z" fill="url(#ppitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 800 L${-400 + i * 380} 1920`} stroke="#1f8a5a" strokeWidth={60} opacity={0.2} />)}
  </svg>
);

/** Goal seen front-on from behind the penalty spot. z = zoom (1 = wide). ripple shakes the net. */
type GoalGeo = {l: number; r: number; top: number; line: number};
const geo = (z: number): GoalGeo => ({l: 540 - 470 * z, r: 540 + 470 * z, top: 1140 - 320 * z, line: 1140 + (z - 1) * 120});
const GoalFront: React.FC<{f: number; z?: number; ripple?: number; rx?: number}> = ({f, z = 1, ripple = 0, rx = 540}) => {
  const g = geo(z);
  const depth = 70 * z;
  const wob = (i: number) => Math.sin(f * 1.4 + i) * 14 * ripple * Math.exp(-Math.abs((g.l + (i / 14) * (g.r - g.l)) - rx) / 260);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <path d={`M${g.l + depth} ${g.top + depth * 0.5} L${g.r - depth} ${g.top + depth * 0.5} L${g.r - depth} ${g.line - 6} L${g.l + depth} ${g.line - 6} Z`} fill="#03100e" opacity={0.55} />
      {[...Array(15)].map((_, i) => { const x = g.l + depth + (i / 14) * (g.r - g.l - 2 * depth); return <line key={i} x1={x + wob(i)} y1={g.top + depth * 0.5} x2={x + wob(i + 3)} y2={g.line} stroke="#fff" strokeWidth={2} opacity={0.28} />; })}
      {[...Array(6)].map((_, i) => { const y = g.top + depth * 0.5 + (i / 5) * (g.line - g.top - depth * 0.5); return <line key={'h' + i} x1={g.l + depth} y1={y + wob(i) * 0.4} x2={g.r - depth} y2={y + wob(i + 1) * 0.4} stroke="#fff" strokeWidth={2} opacity={0.24} />; })}
      <path d={`M${g.l} ${g.line} L${g.l} ${g.top} L${g.r} ${g.top} L${g.r} ${g.line}`} stroke="#f6f6f6" strokeWidth={14 * z} fill="none" />
      <line x1={-100} y1={g.line} x2={1180} y2={g.line} stroke="#f2f2f2" strokeWidth={6 * z} opacity={0.75} />
    </svg>
  );
};

/** The ball. ring = gold halo that marks it as the decisive object. */
const Ball: React.FC<{x: number; y: number; r?: number; ring?: number; spin?: number; ghost?: boolean}> = ({x, y, r = 24, ring = 0, spin = 0, ghost = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: ghost ? 0.45 : 1}}>
    <ellipse cx={x} cy={y + r * 1.1} rx={r * 0.9} ry={r * 0.25} fill="#000" opacity={0.25} />
    {ring > 0 && <circle cx={x} cy={y} r={r * 1.7} fill="none" stroke={C.gold} strokeWidth={Math.max(4, r * 0.07)} opacity={ring} style={{filter: `drop-shadow(0 0 18px ${C.gold})`}} />}
    <circle cx={x} cy={y} r={r} fill="#fff" stroke={ghost ? C.red : 'none'} strokeWidth={4} strokeDasharray={ghost ? '10 8' : undefined} style={{filter: `drop-shadow(0 0 ${ring ? 26 : 8}px ${ring ? 'rgba(255,214,120,0.9)' : 'rgba(255,255,255,0.6)'})`}} />
    <g transform={`rotate(${spin} ${x} ${y})`}>
      <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
      <path d={`M${x + r * 0.55} ${y + r * 0.35} l${r * 0.3} ${-r * 0.1} l${r * 0.05} ${r * 0.35} Z`} fill="#222" />
    </g>
  </svg>
);

/** The keeper in the goal, front-on. dive 0..1 = launched to SCREEN RIGHT (his left). bounce = on his toes. */
const Keeper: React.FC<{f: number; z?: number; dive: number; outfit?: typeof GK | typeof CGK; look?: typeof MAI; expr?: 'determined' | 'shock' | 'calm' | 'worry' | 'sad'; label?: string; labelO?: number}> = ({f, z = 1, dive, outfit = GK, look = MAI, expr = 'determined', label, labelO = 0}) => {
  const g = geo(z);
  const s = 0.56 * z;
  const x = 540 + dive * 280 * z;
  const y = g.line - Math.sin(Math.min(1, dive) * Math.PI) * 50 * z - (dive === 0 ? Math.abs(Math.sin(f / 4)) * 12 * z : 0) + dive * 60 * z;
  const rot = dive * 78;
  const cy = y - 280 * s;
  const pose: Pose = dive > 0 ? {lean: 0, hips: [20, -26], knees: [30, 10], sh: [150, -160], el: [10, -10], head: 4} : {lean: 6, hips: [14, -14], knees: [30, 30], sh: [40, -40], el: [40, -40]};
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: `${x}px ${cy}px`, rotate: `${rot}deg`}}>
      <Figure x={x} y={y} s={s} dir={-1} pose={pose} outfit={outfit} look={look} face={{expression: expr, gaze: [-0.3, 0.4]}} ambient={0.9} glow={GLOW} label={label} labelO={labelO} />
    </div>
  );
};

/** Chip trajectory from the spot to the middle of the net (t 0..1). */
const chipPath = (t: number, z = 1) => {
  const g = geo(z);
  const sx = 540, sy = 1450 + (z - 1) * 300, ex = 560, ey = g.line - (g.line - g.top) * 0.45;
  const x = sx + (ex - sx) * t;
  const y = sy + (ey - sy) * t - Math.sin(t * Math.PI) * 420 * z;
  return {x, y, r: lerp(t, [0, 1], [34 * z, 15 * z], (v) => v)};
};

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.55)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number}> = ({text, x, y, color, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
/** Scoreboard. */
const Board: React.FC<{h?: string; aw?: string; a: string; b: string; sub?: string; f: number; y?: number; fs?: number; subColor?: string; glow?: number; shakeB?: number}> = ({h = 'CZE', aw = 'W.GER', a, b, sub, f, y = 210, fs = 92, subColor = C.gold, glow = 0, shakeB = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center'}}>
    <div style={{position: 'relative', background: 'rgba(3,8,8,0.9)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: `0 20px 60px rgba(0,0,0,0.7), 0 0 ${60 * glow}px rgba(212,160,23,${0.8 * glow})`}}>
      <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center', color: '#fff'}}>
        {h && <span>{h}</span>}<span style={{color: C.gold, minWidth: 130}}>{a}–<span style={{display: 'inline-block', translate: `${Math.sin(f * 2.2) * 6 * shakeB}px 0px`, color: shakeB > 0 ? C.red : C.gold}}>{b}</span></span>{aw && <span>{aw}</span>}
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: subColor, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);

/* ---------- scenes ---------- */

/** 0 s: the decisive object first. Low behind the ball: it floats toward the middle of the goal while the keeper is already flying to screen right.
    1.0 s: it drops into the net (hit + ripple). 2.0 s, "Euros": flash + gold, the keeper lands. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const eu = wf('hook', 'euros'), ki = wf('hook', 'kick');
  const z = 1.4;
  const g = geo(z);
  const t = lerp(f, [0, 30], [0.42, 1], (v) => v);
  const p = {x: lerp(t, [0.42, 1], [500, 560], (v) => v), y: lerp(t, [0.42, 1], [1230, 980], (v) => v) - Math.sin(lerp(t, [0.42, 1], [0, Math.PI], (v) => v)) * 90};
  const net = 30;
  const bx = f < net ? p.x : 560 + Math.sin((f - net) / 3) * 4, by = f < net ? p.y : g.line - (g.line - g.top) * 0.3 + Math.min(40, (f - net) * 3);
  const br = f < net ? lerp(t, [0.42, 1], [160, 30], (v) => v) : 34;
  return (
    <AbsoluteFill style={{background: '#06181b'}}>
      <Flash f={f} at={eu} color="#fff2c8" peak={0.35} />
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Hit f={f} at={net} amp={12} zoom={0.05}>
          <Cam d={d} from={1.0} to={1.08} origin="52% 58%">
            <Stadium f={f} warm={1.3} flash={f > eu} />
            <KeyLight cx={560} cy={1050} r={820} color="200,255,245" strength={0.5} />
            <GoalFront f={f} z={z} ripple={f > net ? lerp(f, [net, net + 24], [1, 0]) : 0} rx={560} />
            <Keeper f={f} z={z} dive={lerp(f, [0, 36], [0.62, 1], (v) => v)} expr={f > net ? 'shock' : 'determined'} />
            <Ball x={bx} y={by} r={br} ring={f < net + 20 ? 0.95 : lerp(f, [net + 20, net + 34], [0.95, 0.3])} spin={f * 3} />
            {f > eu && <Particles n={70} color={C.gold} seed="hk" speed={1.6} size={[4, 9]} dir={[0.1, 1.4]} area={[0, 0, W, 1300]} />}
          </Cam>
        </Hit>
      </Hit>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 24%, rgba(0,0,0,0) 34%)'}} />
      <HookTitle words={['PANENKA', 'CHIPPED', 'IT']} f={f} at={0} y={230} size={170} accentWords={[1]} accent={C.gold} font="Bebas" />
      <Stamp text="TO WIN THE EUROS" x={150} y={1330} inF={ki + 2} f={f} color={C.gold} size={100} rot={-3} box />
      <Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

/** The cost: rewind to the spot. Board 4–3; "miss it" shows the ghost ball going wide; "back in the final": Germany's kick still to come. */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mi = wf('cost', 'miss'), ba = wf('cost', 'back');
  const rew = lerp(f, [0, 10], [1, 0], inOut);
  const p = chipPath(rew * 0.9);
  const gt = lerp(f, [mi + 2, mi + 22], [0, 1], (v) => v);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.06} to={1.0} origin="50% 70%">
        <Stadium f={f + 40} warm={1.1} />
        <KeyLight cx={540} cy={1300} r={700} color="200,255,245" strength={0.4} />
        <GoalFront f={f} />
        <Keeper f={f} dive={0} />
        {f < 12 && <svg width={W} height={H} style={{position: 'absolute', opacity: 0.5}}>{[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={300 + k * 380 + (f * 40) % 380} x2={W} y2={300 + k * 380 + (f * 40) % 380} stroke="#bff" strokeWidth={6} />)}</svg>}
        <Ball x={p.x} y={p.y} r={p.r * 1.15} ring={0.95} spin={-f * 6} />
        {f > mi + 2 && <Ball ghost x={lerp(gt, [0, 1], [540, 1080])} y={lerp(gt, [0, 0.5, 1], [1450, 1000, 760])} r={lerp(gt, [0, 1], [34, 16])} />}
      </Cam>
      <Board a="4" b="3" sub={f > ba - 4 ? 'GERMANY STILL TO KICK' : 'SHOOT-OUT'} subColor={f > ba - 4 ? C.red : C.gold} f={f} y={200} fs={110} shakeB={f > ba - 4 ? 1 : 0} />
      <Stamp text="MISS IT…" x={110} y={470} inF={mi - 1} f={f} color={C.red} size={150} rot={-4} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Hoeness (white) runs in from the left and blasts it over the bar of the goal on the right. Board 4–3 punches. */
const Hoeness: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ul = wf('hoeness', 'uli'), bl = wf('hoeness', 'blasted'), ba = wf('hoeness', 'bar'), fo = wf('hoeness', 'fourthree');
  const kick = lerp(f, [bl - 6, bl + 6], [0, 1]);
  const bt = lerp(f, [bl + 2, bl + 20], [0, 1], (v) => v);
  const close = f > ba + 6;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!close && (
        <Hit f={f} at={bl + 2} amp={12} zoom={0.05}>
          <Cam d={d} from={1.1} to={1.0} x={[20, -20]} origin="60% 70%">
            <Stadium f={f + 80} warm={1.1} />
            {/* goal side-on on the right */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              {[...Array(8)].map((_, i) => <line key={i} x1={880 + i * 26} y1={1120} x2={900 + i * 24} y2={1560} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
              <path d="M1080 1560 L860 1560 L860 1100 L1080 1100" stroke="#f4f4f4" strokeWidth={14} fill="none" />
              <line x1={-50} y1={1590} x2={1130} y2={1590} stroke="#f2f2f2" strokeWidth={5} opacity={0.5} />
            </svg>
            <Figure x={lerp(f, [0, bl], [120, 380])} y={1640} s={1.55} dir={1} pose={f < bl - 6 ? poses.run(f / 2.4, 0.8) : poses.kick(kick)} outfit={GER} look={HOE} face={{expression: f > bl + 10 ? 'shock' : 'determined', gaze: [1, -0.2]}} ambient={0.95} glow={GLOW} label="ULI HOENESS" labelO={lerp(f, [ul - 3, ul + 3], [0, 1])} />
            {f < bl + 22 && <Ball x={f < bl ? 520 : lerp(bt, [0, 1], [520, 1150])} y={f < bl ? 1610 : lerp(bt, [0, 1], [1610, 620])} r={30} ring={0.9} spin={f * 12} />}
            {f >= bl && <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [bl, bl + 30], [0.9, 0])}}><path d="M520 1610 L1150 620" stroke={C.gold} strokeWidth={8} strokeDasharray="20 14" /></svg>}
          </Cam>
        </Hit>
      )}
      {close && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 45%">
          <Stadium f={f + 80} warm={0.7} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.4)'}} />
          <KeyLight cx={540} cy={920} r={640} color="200,255,245" strength={0.45} />
          <Face x={540} y={940} size={680} expression="shock" to="worry" t={lerp(f, [ba + 6, fo + 10], [0, 1])} gaze={[0.2, -0.6]} hair="swept" skin={HOE.skin} hairColor={HOE.hairColor} rim="#9ff0e6" shirt={GER.top} />
        </Cam>
      )}
      <Stamp text="OVER THE BAR" x={90} y={440} inF={ba - 3} f={f} color={C.red} size={140} rot={-3} box />
      <Board a="4" b="3" sub="W.GER'S 4TH KICK MISSED" f={f} y={200} fs={100} glow={lerp(f, [fo, fo + 6], [0, 1])} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Split screen: Panenka (red) below, Maier (black) above, eye to eye. THE HOLDERS. */
const Keeper1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pa = wf('keeper', 'panenka'), se = wf('keeper', 'sepp'), ho = wf('keeper', 'holders');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.05} origin="50% 50%">
        <Stadium f={f + 120} warm={0.8} />
        <AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, overflow: 'hidden', translate: `${lerp(f, [se - 8, se + 4], [-1080, 0])}px 0px`}}>
          <KeyLight cx={540} cy={560} r={520} color="200,255,245" strength={0.45} />
          <Face x={540} y={590} size={560} expression="determined" gaze={[0, 0.5]} hair="swept" skin={MAI.skin} hairColor={MAI.hairColor} rim="#9ff0e6" shirt={GK.top} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, height: 960, overflow: 'hidden', translate: `${lerp(f, [pa - 8, pa + 4], [1080, 0])}px 0px`}}>
          <KeyLight cx={540} cy={520} r={520} color="255,226,170" strength={0.45} />
          <Face x={540} y={470} size={560} expression="calm" to="determined" t={lerp(f, [ho, ho + 12], [0, 0.4])} gaze={[0, -0.6]} hair="curly" skin={PAN.skin} hairColor={PAN.hairColor} rim="#ffd27a" shirt={CZE.top} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 952, height: 16, background: C.gold, opacity: lerp(f, [se, se + 6], [0, 1])}} />
      </Cam>
      <Label text="SEPP MAIER" x={60} y={160} color="#fff" inF={se - 3} f={f} size={64} />
      <Label text="THE HOLDERS' KEEPER" x={60} y={240} color={C.gold} inF={ho - 4} f={f} size={44} />
      <Label text="PANENKA" x={60} y={1010} color={C.gold} inF={pa - 3} f={f} size={64} />
      <Stamp text="V" x={480} y={900} inF={se} f={f} color={C.gold} size={150} box />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/** Chronology arrives now, riding on action: he places the ball on the spot. 20 JUNE 1976 · BELGRADE, 2–2 A.E.T., FIRST EURO FINAL SHOOT-OUT. */
const Setup: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('setup', 'belgrade'), tw = wf('setup', 'twoall'), fi = wf('setup', 'first'), pe = wf('setup', 'penalties');
  const place = lerp(f, [fi - 20, fi], [0, 1], inOut);
  const close = f > fi - 24;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!close && (
        <Cam d={d} from={1.15} to={1.0} y={[60, 0]} origin="50% 40%">
          <Stadium f={f + 160} warm={1.2} flash />
          <GoalFront f={f} />
          <Keeper f={f} dive={0} />
          <Figure x={lerp(f, [0, fi - 24], [300, 430])} y={1700} s={1.3} dir={1} pose={poses.walk(f)} outfit={CZE} look={PAN} face={{expression: 'calm', gaze: [1, -0.3]}} ambient={0.9} glow={GLOW} />
          <Ball x={lerp(f, [0, fi - 24], [370, 500])} y={1520} r={28} ring={0.8} />
        </Cam>
      )}
      {close && (
        <Cam d={d} from={1.0} to={1.06} origin="50% 75%">
          <Stadium f={f + 160} warm={1.1} />
          <svg width={W} height={H} style={{position: 'absolute'}}><ellipse cx={540} cy={1420} rx={60} ry={16} fill="#f4f4f4" /></svg>
          <Figure x={380} y={1560} s={1.9} dir={1} pose={mixPose(poses.bend(1), poses.stand(f), place)} outfit={CZE} look={PAN} face={{expression: 'determined', gaze: [0.8, 0.8]}} ambient={0.95} glow={GLOW} />
          <Ball x={540} y={lerp(place, [0, 1], [1300, 1388])} r={40} ring={0.95} />
        </Cam>
      )}
      <Label text="20 JUNE 1976 · BELGRADE" x={70} y={170} color={C.gold} inF={be - 4} f={f} size={56} />
      <Label text="ANIMATED RECONSTRUCTION" x={70} y={240} color="#cfcfcf" inF={be - 4} f={f} size={34} />
      <Board a="2" b="2" sub="AFTER EXTRA TIME" f={f} y={310} fs={110} glow={lerp(f, [tw, tw + 6, tw + 30], [0, 1, 0.2])} />
      {f > fi - 3 && <Stamp text="FIRST EURO FINAL" x={90} y={590} inF={fi - 2} f={f} color="#fff" size={110} rot={-2} />}
      {f > pe - 3 && <Stamp text="ON PENALTIES" x={170} y={720} inF={pe - 2} f={f} color={C.red} size={120} rot={-3} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Wide from behind the spot: the long run-up; on "dives" Maier launches to screen right. Slow motion starts. */
const Runup: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ru = wf('runup', 'runs'), di = wf('runup', 'dives');
  const dive = lerp(f, [di - 2, di + 26], [0, 0.75], (v) => v);
  const reach = lerp(f, [0, di], [0, 1], (v) => v);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.18} origin="52% 62%">
        <Stadium f={f + 200} warm={1.2} />
        <KeyLight cx={540} cy={1200} r={760} color="200,255,245" strength={0.4} />
        <GoalFront f={f} />
        <Keeper f={f} dive={dive} label="MAIER" labelO={lerp(f, [di - 6, di], [0, 1]) * lerp(f, [di + 10, di + 16], [1, 0])} />
        <Ball x={540} y={1450} r={34} ring={0.95} />
        <Figure x={lerp(reach, [0, 1], [80, 330])} y={lerp(reach, [0, 1], [1800, 1540])} s={lerp(reach, [0, 1], [1.7, 1.35])} dir={1} pose={reach < 1 ? poses.run(f / 2.6, 0.85) : poses.kick(lerp(f, [di, di + 18], [0, 0.35]))} outfit={CZE} look={PAN} face={{expression: 'determined', gaze: [0.8, -0.4]}} ambient={0.95} glow={GLOW} />
      </Cam>
      <Label text="PANENKA RUNS UP" x={70} y={190} color={C.gold} inF={ru - 6} f={f} size={58} />
      <Board a="4" b="3" f={f} y={270} fs={84} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Signature moment: the chip in slow motion, freeze at the apex with the keeper on the floor; dashed arc; it drops into the middle. */
const Chip: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('chip', 'chips'), so = wf('chip', 'softly'), mi = wf('chip', 'middle');
  const land = mi - 2;
  const t = lerp(f, [ch - 6, land], [0, 1], (v) => v);
  const p = chipPath(t);
  const inNet = f > land;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={freeze(f, so, 16)}>
        <Hit f={f} at={land} amp={14} zoom={0.06}>
          <Cam d={d} from={1.18} to={1.3} origin="52% 55%">
            <Stadium f={f + 220} warm={1.3} flash={inNet} />
            <KeyLight cx={540} cy={1100} r={760} color="200,255,245" strength={0.45} />
            <GoalFront f={f} ripple={inNet ? lerp(f, [land, land + 24], [1, 0]) : 0} rx={560} />
            <Keeper f={f} dive={lerp(f, [-10, 20], [0.75, 1], (v) => v)} expr={inNet ? 'shock' : 'determined'} />
            <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [so - 4, so + 2], [0, 0.85])}}>
              <path d={[...Array(21)].map((_, i) => { const q = chipPath(i / 20); return `${i ? 'L' : 'M'}${q.x} ${q.y}`; }).join(' ')} stroke={C.gold} strokeWidth={7} strokeDasharray="18 14" fill="none" />
            </svg>
            <Figure x={330} y={1540} s={1.35} dir={1} pose={poses.kick(lerp(f, [ch - 8, ch + 6], [0.35, 0.8]))} outfit={CZE} look={PAN} face={{expression: 'calm', gaze: [0.8, -0.6]}} ambient={0.95} glow={GLOW} />
            {!inNet && <Ball x={p.x} y={p.y} r={p.r} ring={0.95} spin={f * 2} />}
            {inNet && <Ball x={560 + Math.sin(f / 3) * 3} y={1020 + Math.min(30, (f - land) * 2)} r={18} ring={0.8} />}
          </Cam>
        </Hit>
      </AbsoluteFill>
      <Flash f={f} at={land} color="#e9fffb" peak={0.4} />
      <Stamp text="SOFTLY" x={90} y={200} inF={so - 2} f={f} color="#fff" size={150} rot={-3} />
      <Stamp text="DOWN THE MIDDLE" x={90} y={360} inF={mi - 2} f={f} color={C.gold} size={110} rot={-3} box />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** Two years earlier, Bohemians training, warmer light: the club keeper keeps saving; the chocolate bar and the beer slide to his side. */
const Bets: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('bets', 'two'), bo = wf('bets', 'bohemians'), ch = wf('bets', 'chocolate'), be = wf('bets', 'beer'), lo = wf('bets', 'losing');
  const shots = [bo + 6, ch + 8, lo - 8];
  const k = shots.filter((s) => f > s).length;
  const last = shots[Math.max(0, k - 1)];
  const dv = k ? lerp(f, [last, last + 12], [0, 0.6], (v) => v) : 0;
  const dirSign = k % 2 ? 1 : -1;
  return (
    <AbsoluteFill style={{background: '#1a140c'}}>
      <Cam d={d} from={1.0} to={1.08} origin="50% 60%">
        <Stadium f={f} day />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, rgba(255,200,120,0.25), rgba(0,0,0,0) 60%)'}} />
        <GoalFront f={f} />
        <div style={{position: 'absolute', inset: 0, scale: dirSign > 0 ? '1 1' : '-1 1'}}>
          <Keeper f={f} dive={dv} outfit={CGK} look={HRU} expr={k ? 'determined' : 'calm'} />
        </div>
        {k > 0 && <Ball x={540 + dirSign * lerp(f, [last, last + 12], [0, 280])} y={lerp(f, [last, last + 12], [1450, 1020])} r={lerp(f, [last, last + 12], [32, 18])} />}
        <Figure x={430} y={1540} s={1.35} dir={1} pose={k && f < last + 10 ? poses.kick(lerp(f, [last - 6, last + 4], [0, 1])) : poses.stand(f)} outfit={TRAIN} look={{...PAN, rim: '#ffd27a'}} face={{expression: k >= 2 ? 'worry' : 'determined', gaze: [0.8, -0.4]}} ambient={0.95} glow="rgba(255,214,120,0.35)" />
        {/* the stakes on an upturned crate by the post */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={860} y={1290} width={170} height={90} fill="#6a4a2a" stroke="#2a1a0a" strokeWidth={4} />
          <g style={{translate: `${lerp(f, [ch + 30, ch + 44], [0, -720])}px 0px`, opacity: f > ch - 2 ? 1 : 0}}><rect x={880} y={1248} width={70} height={40} rx={4} fill="#5a2c14" /><rect x={880} y={1248} width={70} height={14} fill="#c9a24a" /></g>
          <g style={{translate: `${lerp(f, [lo, lo + 14], [0, -760])}px 0px`, opacity: f > be - 2 ? 1 : 0}}><path d="M968 1210 L1012 1210 L1006 1288 L974 1288 Z" fill="#e2a52a" /><rect x={968} y={1200} width={44} height={16} rx={6} fill="#fff8e8" /></g>
        </svg>
      </Cam>
      <Label text="2 YEARS EARLIER" x={70} y={170} color={C.gold} inF={tw - 4} f={f} size={60} />
      <Label text="BOHEMIANS · AFTER TRAINING" x={70} y={250} color="#fff" inF={bo - 4} f={f} size={46} />
      <Stamp text="SAVED" x={560} y={420} inF={shots[0] + 10} f={f} color="#fff" size={100} rot={4} />
      {f > ch - 4 && <Label text="CHOCOLATE OR BEER" x={360} y={1440} color={C.gold} inF={ch - 2} f={f} size={44} />}
      <Stamp text="KEPT LOSING" x={90} y={560} inF={lo - 2} f={f} color={C.red} size={130} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** The idea: freeze the run-up, wait for the dive (dive arrow), then the chip; the club keeper ends up sitting down. */
const Learn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wa = wf('learn', 'wait'), di = wf('learn', 'dive');
  const dv = lerp(f, [wa - 4, di], [0, 1], (v) => v);
  const t = lerp(f, [di - 4, di + 22], [0, 1], (v) => v);
  const p = chipPath(t);
  return (
    <AbsoluteFill style={{background: '#1a140c'}}>
      <Cam d={d} from={1.06} to={1.16} origin="50% 60%">
        <Stadium f={f} day />
        <GoalFront f={f} ripple={t >= 1 ? lerp(f, [di + 22, di + 40], [1, 0]) : 0} />
        <Keeper f={f} dive={dv} outfit={CGK} look={HRU} expr={t >= 1 ? 'shock' : 'determined'} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [wa - 2, wa + 4], [0, 0.9]) * lerp(f, [di, di + 6], [1, 0.3])}}>
          <path d="M600 1040 Q760 980 880 1100" stroke={C.red} strokeWidth={10} strokeDasharray="22 14" fill="none" />
          <path d="M880 1100 l-6 -46 l-34 30 Z" fill={C.red} />
        </svg>
        <Figure x={440} y={1540} s={1.35} dir={1} pose={f < di - 4 ? poses.run(0.6, 0.5) : poses.kick(lerp(f, [di - 6, di + 6], [0.3, 0.8]))} outfit={TRAIN} look={{...PAN, rim: '#ffd27a'}} face={{expression: 'determined', gaze: [0.8, -0.5]}} ambient={0.95} glow="rgba(255,214,120,0.35)" />
        <Ball x={t > 0 ? p.x : 540} y={t > 0 ? p.y : 1450} r={t > 0 ? p.r : 34} ring={0.95} />
      </Cam>
      <Stamp text="WAIT" x={90} y={200} inF={wa - 2} f={f} color="#fff" size={170} rot={-3} />
      <Stamp text="FOR THE DIVE" x={90} y={380} inF={di - 2} f={f} color={C.gold} size={120} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** What a miss could have meant: grey factory gates, Panenka's face goes from calm to worry. Paraphrase card (no quote marks). */
const Factory: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = wf('factory', 'later'), mi = wf('factory', 'miss'), fa = wf('factory', 'factory');
  return (
    <AbsoluteFill style={{background: '#0d0f10'}}>
      <Cam d={d} from={1.0} to={1.08} origin="50% 50%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a2e30" /><stop offset="100%" stopColor="#5d6264" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#fsky)" />
          {[120, 300, 760, 920].map((x, i) => <rect key={i} x={x} y={620 + (i % 2) * 80} width={70} height={600} fill="#16191a" />)}
          {[120, 300, 760, 920].map((x, i) => [...Array(5)].map((_, j) => <circle key={i + '-' + j} cx={x + 35 + Math.sin(f / 12 + j) * 20 + j * 14} cy={600 + (i % 2) * 80 - ((f * 2 + j * 70) % 360)} r={30 + j * 10} fill="#8a8f92" opacity={0.18} />))}
          <path d="M0 1050 L380 900 L380 1220 L700 1220 L700 900 L1080 1050 L1080 1920 L0 1920 Z" fill="#1d2123" />
          <rect x={380} y={1220} width={320} height={700} fill="#0b0c0d" />
        </svg>
      </Cam>
      <AbsoluteFill style={{opacity: lerp(f, [mi - 4, mi + 4], [0, 1])}}>
        <KeyLight cx={540} cy={1060} r={560} color="255,226,170" strength={0.35} />
        <Face x={540} y={1080} size={600} expression="calm" to="worry" t={lerp(f, [mi, fa + 6], [0, 1])} gaze={[-0.4, 0.3]} hair="curly" skin={PAN.skin} hairColor={PAN.hairColor} rim="#ffd27a" shirt={CZE.top} />
      </AbsoluteFill>
      <Label text="HE LATER SAID" x={70} y={180} color={C.gold} inF={la - 4} f={f} size={58} />
      <Stamp text="A MISS" x={70} y={270} inF={mi - 2} f={f} color="#fff" size={130} rot={-2} />
      <Stamp text="= THE FACTORY" x={70} y={420} inF={fa - 4} f={f} color={C.red} size={120} rot={-2} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Payoff: Belgrade erupts, board 5–3 gold, arms up, a generic trophy raised. FIRST MAJOR TROPHY. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cz = wf('payoff', 'czechoslovakia'), tr = wf('payoff', 'trophy'), fv = wf('payoff', 'fivethree');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={freeze(f, fv, 14)}>
        <Hit f={f} at={fv} amp={14} zoom={0.07}>
          <Cam d={d} from={1.04} to={1.12} origin="50% 70%">
            <Stadium f={f + 360} warm={1.4} flash />
            {[250, 540, 830].map((x, k) => <Figure key={k} x={x} y={1700 + (k === 1 ? 40 : 0)} s={k === 1 ? 1.6 : 1.25} dir={k === 2 ? -1 : 1} pose={poses.armsUp(f, k)} outfit={CZE} look={[{...PAN, hair: 'short' as const}, PAN, {...PAN, hair: 'swept' as const, hairColor: '#6a4a2a'}][k]} face={{expression: 'joy'}} ambient={0.95} glow={GLOW} />)}
            <svg width={W} height={H} style={{position: 'absolute', translate: `0px ${lerp(f, [tr - 6, tr + 6], [120, 0])}px`, opacity: lerp(f, [tr - 6, tr], [0, 1])}}>
              <path d="M470 760 Q470 900 540 930 Q610 900 610 760 Z" fill={C.gold} stroke="#fff3c0" strokeWidth={4} />
              <path d="M470 780 Q420 790 430 840 Q440 870 480 860" stroke={C.gold} strokeWidth={12} fill="none" />
              <path d="M610 780 Q660 790 650 840 Q640 870 600 860" stroke={C.gold} strokeWidth={12} fill="none" />
              <rect x={515} y={930} width={50} height={60} fill={C.gold} /><rect x={490} y={990} width={100} height={26} fill="#8a6a10" />
            </svg>
            <Particles n={90} color={C.gold} seed="conf" speed={2.2} size={[5, 10]} dir={[0.1, 1.6]} area={[0, 0, W, 1500]} />
          </Cam>
        </Hit>
      </AbsoluteFill>
      <Flash f={f} at={fv} color="#fff2cc" peak={0.45} />
      <Label text="CZECHOSLOVAKIA" x={70} y={170} color="#fff" inF={cz - 4} f={f} size={64} />
      <Stamp text="FIRST MAJOR TROPHY" x={70} y={250} inF={tr - 3} f={f} color={C.gold} size={104} rot={-2} box />
      <Board a="5" b="3" sub="PENALTIES · 20 JUNE 1976" f={f} y={420} fs={110} glow={lerp(f, [fv, fv + 6], [0, 1])} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Loop: a dictionary card, panenka (n.): a chipped penalty. Then a hard cut back to the frame-0 image. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('loop', 'chipped'), na = wf('loop', 'name');
  const back = f > na + 8;
  return (
    <AbsoluteFill style={{background: '#08100f'}}>
      {!back && (
        <Cam d={d} from={1.0} to={1.08}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #18302c, #040908 75%)'}} />
          <div style={{position: 'absolute', left: 90, top: 600, width: 900, height: 560, background: C.paper, borderRadius: 10, boxShadow: '0 40px 90px rgba(0,0,0,0.7)', padding: '50px 60px', rotate: `${-2 + Math.sin(f / 14)}deg`}}>
            <div style={{fontFamily: 'Bebas', fontSize: 150, color: C.ink, lineHeight: 1, opacity: lerp(f, [na - 8, na], [0, 1])}}>PANENKA</div>
            <div style={{fontFamily: 'Oswald', fontSize: 44, color: '#6a5a40', letterSpacing: 3, marginTop: 6}}>(noun)</div>
            <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 60, color: C.ink, marginTop: 24, lineHeight: 1.15, opacity: lerp(f, [ch - 4, ch + 4], [0, 1])}}>A penalty chipped softly down the middle.</div>
          </div>
          <Ball x={lerp(f, [0, na], [150, 880])} y={540 - Math.sin(lerp(f, [0, na], [0, 1]) * Math.PI) * 220} r={46} ring={0.95} spin={f * 4} />
        </Cam>
      )}
      {back && (
        <Cam d={d} from={1.0} to={1.04} origin="52% 58%">
          <Stadium f={f} warm={1.3} />
          <KeyLight cx={560} cy={1050} r={820} color="200,255,245" strength={0.5} />
          <GoalFront f={f} z={1.4} />
          <Keeper f={f} z={1.4} dive={0.62} />
          <Ball x={500} y={1230} r={160} ring={0.95} />
        </Cam>
      )}
      <Label text="SINCE 1976" x={70} y={190} color={C.gold} inF={-4} f={f} size={60} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'four-three.': '4–3.', 'two-all': '2–2', 'nineteen': '1976.', 'seventy-six.': '', 'five-three.': '5–3.'};
export const PanVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, cost: Cost, hoeness: Hoeness, keeper: Keeper1, setup: Setup, runup: Runup, chip: Chip, bets: Bets, learn: Learn, factory: Factory, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1630} active="#ffffff" inactive="#8a8a8a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['panenka', 'chipped', 'miss', 'bar', 'maier', 'penalties', 'chips', 'middle', 'losing', 'dive', 'factory', 'trophy', 'name']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
export const panFrames = Math.ceil((timing.duration + 0.5) * FPS);
