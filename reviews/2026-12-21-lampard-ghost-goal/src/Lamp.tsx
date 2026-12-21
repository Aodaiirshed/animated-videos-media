import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, freeze, SpeedLines} from './v5/fx';
import T from '../public/audio/Lamp_scenes.json';

/* ---------- Lampard's no-goal: Germany 4–1 England, World Cup last 16, Bloemfontein, 27 June 2010 ----------
 Identity: generic tints only. No crests, no real kit designs, no shirt numbers, no real likenesses (generic faces).
 ENG = plain white top, grey-blue shorts; GER = plain charcoal top; keeper = plain lime; referee = plain black.
 Screen direction is fixed: England attack to SCREEN RIGHT; the goal is always on the right; the goal line is always the white stripe at the post.
 Key colour: sodium-amber floodlight night + gold (Panenka 20 Dec was teal, Wenger crimson). The ball is gold-ringed whenever it is the evidence. */
const timing = T as unknown as Timing;
const C = {bg: '#120a03', gold: '#d4a017', amber: '#ff9a2e', red: '#e0392f', paper: '#efe6cf', ink: '#151210', sepia: '#c9a66b'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const ENG = {kind: 'kit' as const, top: '#f3f3f3', trim: '#f3f3f3', bottom: '#2c3a52', socks: '#f3f3f3', shoes: '#111'};
const GK = {kind: 'kit' as const, top: '#9fd13a', trim: '#6e9a1c', bottom: '#1b1b1b', socks: '#9fd13a', shoes: '#111'};
const REF = {kind: 'kit' as const, top: '#141414', trim: '#141414', bottom: '#141414', socks: '#141414', shoes: '#111'};
const OLD = {kind: 'kit' as const, top: '#e9dcc0', trim: '#e9dcc0', bottom: '#e9dcc0', socks: '#c43a2e', shoes: '#111'};
const LAM = {skin: '#f0c7a2', hair: 'short' as const, hairColor: '#5a3a1c', rim: '#ffc27a'};
const NEU = {skin: '#f2cdb0', hair: 'buzz' as const, hairColor: '#7a5a34', rim: '#ffc27a'};
const RFL = {skin: '#d9a77c', hair: 'bald' as const, hairColor: '#222', rim: '#ffc27a'};
const HUR = {skin: '#efc8a6', hair: 'swept' as const, hairColor: '#3a2614', rim: '#ffe0a0'};
const GLOW = 'rgba(255,190,110,0.42)';

/* ---------- sets ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number; sepia?: boolean}> = ({f, flash = false, warm = 1, sepia = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: sepia ? 'sepia(0.85) saturate(0.7) brightness(0.95)' : undefined}}>
    <defs>
      <linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a0d04" /><stop offset="100%" stopColor="#7a4614" /></linearGradient>
      <radialGradient id="lflood"><stop offset="0%" stopColor="#fff6e4" /><stop offset="40%" stopColor="#ffd59a" stopOpacity={0.55} /><stop offset="100%" stopColor="#ffd59a" stopOpacity={0} /></radialGradient>
      <linearGradient id="lpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3f7a2a" /><stop offset="100%" stopColor="#0e2a0c" /></linearGradient>
      <linearGradient id="lbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffe8c4" stopOpacity={0.24} /><stop offset="100%" stopColor="#ffe8c4" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#lsky)" />
    {[170, 910].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 150 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#lbeam)" opacity={0.75 * warm} />
        <circle cx={x} cy={150} r={250} fill="url(#lflood)" opacity={0.6 * warm} />
        <rect x={x - 60} y={125} width={120} height={50} fill="#fff6e4" rx={6} />
      </g>
    ))}
    <path d="M0 520 L1080 520 L1080 820 L0 820 Z" fill="#24140a" />
    {new Array(220).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('lx' + i) * 20, y = 540 + Math.floor(i / 29) * 34 + random('ly' + i) * 10;
      const fl = flash && random('lf' + i + Math.floor(f / 3)) > 0.95;
      return <circle key={i} cx={x} cy={y + Math.sin(f / 5 + i) * (flash ? 4 : 1)} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#4a2c14' : '#c89a4a'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 820 L1280 820 L1080 1920 L0 1920 Z" fill="url(#lpitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 820 L${-400 + i * 380} 1920`} stroke="#5aa03a" strokeWidth={60} opacity={0.16} />)}
  </svg>
);

/** Side-on goal (the replay angle). World units = cm: goal line at wx 0, ground at wy 0, bar underside at wy -244.
    Screen = (ox + wx*s, oy + wy*s). The net runs to the right (inside the goal). */
type View = {s: number; ox: number; oy: number};
const P = (v: View, wx: number, wy: number) => ({x: v.ox + wx * v.s, y: v.oy + wy * v.s});
const SideGoal: React.FC<{v: View; f: number; ripple?: number; lineGlow?: number; sepia?: boolean; plane?: number}> = ({v, f, ripple = 0, lineGlow = 0, sepia = false, plane = 0}) => {
  const bar = P(v, 0, -244), foot = P(v, 0, 0), back = P(v, 200, 0), backTop = P(v, 150, -230);
  const wob = (i: number) => Math.sin(f * 1.3 + i) * 10 * ripple;
  const post = 12 * v.s * 0.6;
  const white = sepia ? '#f0e4c8' : '#f6f6f6';
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {/* ground strip with depth */}
      <path d={`M-100 ${foot.y - 10 * v.s} L1200 ${foot.y - 10 * v.s} L1200 ${foot.y + 30 * v.s} L-100 ${foot.y + 30 * v.s} Z`} fill={sepia ? '#6b6a3a' : '#2f6a22'} opacity={0.55} />
      {/* net */}
      <path d={`M${bar.x} ${bar.y} L${backTop.x} ${backTop.y} L${back.x} ${back.y} L${foot.x} ${foot.y} Z`} fill="#000" opacity={0.28} />
      {[...Array(12)].map((_, i) => { const t = (i + 1) / 13; const a = {x: bar.x + (backTop.x - bar.x) * t, y: bar.y + (backTop.y - bar.y) * t}; const b = {x: foot.x + (back.x - foot.x) * t, y: foot.y}; return <line key={i} x1={a.x + wob(i)} y1={a.y} x2={b.x + wob(i + 2)} y2={b.y} stroke="#fff" strokeWidth={2} opacity={0.3} />; })}
      {[...Array(8)].map((_, i) => { const t = (i + 1) / 9; const a = {x: bar.x, y: bar.y + (foot.y - bar.y) * t}; const b = {x: backTop.x + (back.x - backTop.x) * t, y: backTop.y + (back.y - backTop.y) * t}; return <line key={'h' + i} x1={a.x + wob(i) * 0.5} y1={a.y} x2={b.x + wob(i + 1)} y2={b.y} stroke="#fff" strokeWidth={2} opacity={0.24} />; })}
      <path d={`M${backTop.x} ${backTop.y} L${back.x} ${back.y}`} stroke={white} strokeWidth={4} opacity={0.6} />
      {/* goal line: a white stripe receding on the ground at the post */}
      <path d={`M${foot.x - 14 * v.s} ${foot.y + 26 * v.s} L${foot.x + 14 * v.s} ${foot.y - 8 * v.s} L${foot.x + 20 * v.s} ${foot.y - 8 * v.s} L${foot.x - 6 * v.s} ${foot.y + 26 * v.s} Z`} fill={white} opacity={0.95} style={{filter: lineGlow > 0 ? `drop-shadow(0 0 ${30 * lineGlow}px ${C.gold})` : undefined}} />
      {plane > 0 && <rect x={foot.x - 2 * v.s} y={bar.y} width={6 * v.s} height={foot.y - bar.y} fill={C.gold} opacity={0.28 * plane} style={{filter: `drop-shadow(0 0 ${24 * plane}px ${C.gold})`}} />}
      {/* post + crossbar (end-on) */}
      <rect x={foot.x - post / 2} y={bar.y} width={post} height={foot.y - bar.y} fill={white} />
      <rect x={bar.x - post * 0.9} y={bar.y - post * 1.6} width={post * 1.8} height={post * 1.8} rx={post * 0.4} fill={white} />
    </svg>
  );
};

/** The ball at a screen position. ring = gold halo marking it as the evidence. */
const Ball: React.FC<{x: number; y: number; r?: number; ring?: number; spin?: number; sepia?: boolean}> = ({x, y, r = 24, ring = 0, spin = 0, sepia = false}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {ring > 0 && <circle cx={x} cy={y} r={r * 1.7} fill="none" stroke={C.gold} strokeWidth={Math.max(4, r * 0.08)} opacity={ring} style={{filter: `drop-shadow(0 0 18px ${C.gold})`}} />}
    <circle cx={x} cy={y} r={r} fill={sepia ? '#f4e6c4' : '#fff'} style={{filter: `drop-shadow(0 0 ${ring ? 26 : 8}px ${ring ? 'rgba(255,214,120,0.9)' : 'rgba(255,255,255,0.5)'})`}} />
    <g transform={`rotate(${spin} ${x} ${y})`}>
      {sepia ? <path d={`M${x - r} ${y} L${x + r} ${y} M${x} ${y - r} L${x} ${y + r}`} stroke="#5a3a18" strokeWidth={r * 0.08} /> : <>
        <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
        <path d={`M${x + r * 0.55} ${y + r * 0.35} l${r * 0.3} ${-r * 0.1} l${r * 0.05} ${r * 0.35} Z`} fill="#222" />
        <path d={`M${x - r * 0.85} ${y + r * 0.25} l${r * 0.25} ${r * 0.3} l${-r * 0.1} ${r * 0.2} Z`} fill="#222" /></>}
    </g>
  </svg>
);

/** The bounce: ball path in world cm for t 0..1. 0 = hits the underside of the bar, 0.45 = lands behind the line, 1 = back out under the bar. */
const RB = 16; // stylised ball radius (cm), a little larger than life so it reads on a phone
const bounce = (t: number) => {
  if (t < 0.45) { const u = t / 0.45; return {wx: lerp(u, [0, 1], [-8, 60], (q) => q), wy: lerp(u, [0, 1], [-244 + RB + 12, -RB], (q) => q * q)}; }
  const u = (t - 0.45) / 0.55;
  return {wx: lerp(u, [0, 1], [60, -70], (q) => q), wy: -RB - Math.sin(u * Math.PI * 0.9) * 150};
};

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.6)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number}> = ({text, x, y, color, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Board: React.FC<{h?: string; aw?: string; a: string; b: string; sub?: string; f: number; y?: number; fs?: number; subColor?: string; glow?: number; bColor?: string; shakeB?: number; sepia?: boolean}> = ({h = 'GER', aw = 'ENG', a, b, sub, f, y = 210, fs = 92, subColor = C.gold, glow = 0, bColor, shakeB = 0, sepia = false}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', filter: sepia ? 'sepia(0.7)' : undefined}}>
    <div style={{position: 'relative', background: 'rgba(8,5,2,0.9)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: `0 20px 60px rgba(0,0,0,0.7), 0 0 ${60 * glow}px rgba(212,160,23,${0.8 * glow})`}}>
      <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center', color: '#fff'}}>
        <span>{h}</span><span style={{color: C.gold, minWidth: 130}}>{a}–<span style={{display: 'inline-block', translate: `${Math.sin(f * 2.2) * 6 * shakeB}px 0px`, color: bColor ?? C.gold}}>{b}</span></span><span>{aw}</span>
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: subColor, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);
const Rewind: React.FC<{f: number; until: number}> = ({f, until}) => (f < until ? (
  <svg width={W} height={H} style={{position: 'absolute', opacity: 0.5}}>{[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={300 + k * 380 + (f * 40) % 380} x2={W} y2={300 + k * 380 + (f * 40) % 380} stroke="#ffe0b0" strokeWidth={6} />)}</svg>
) : null);

/* ---------- scenes ---------- */

/** Frame 0 = the evidence: replay angle, ball already down BEHIND the line, keeper turning back to it. 1.0 s: it spins back out (hit).
    "The referee" (~1.8 s): cut to the referee, arms out, waving play on. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const re = Math.round(wf('hook', 'referee')) - 2, wa = wf('hook', 'waved');
  const v: View = {s: 4.2, ox: 360, oy: 1480};
  const t = lerp(f, [0, 34], [0.45, 1], (q) => q);
  const b = bounce(t);
  const bp = P(v, b.wx, b.wy);
  const refShot = f >= re;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!refShot && (
        <Hit f={f} at={0} amp={10} zoom={0.05}>
          <Hit f={f} at={30} amp={8} zoom={0.03}>
            <Cam d={d} from={1.0} to={1.06} origin="45% 62%">
              <Stadium f={f} warm={1.3} />
              <KeyLight cx={520} cy={1150} r={820} color="255,220,170" strength={0.5} />
              <SideGoal v={v} f={f} ripple={lerp(f, [0, 20], [1, 0])} lineGlow={0.8} plane={lerp(f, [0, 24], [1, 0.4])} />
              {/* the keeper, off his line, turning back as it drops in */}
              <Figure x={lerp(f, [0, 40], [110, 190])} y={1510} s={1.75} dir={1} pose={mixPose(poses.run(f / 3, 0.6), {lean: -8, hips: [10, -20], knees: [20, 30], sh: [120, 60], el: [20, 20], head: -10}, lerp(f, [20, 40], [0, 1]))} outfit={GK} look={NEU} face={{expression: 'shock', gaze: [1, -0.4]}} ambient={0.95} glow={GLOW} />
              <Ball x={bp.x} y={bp.y} r={RB * v.s} ring={0.95} spin={-f * 5} />
              {/* how far over: gold gap between the line and the ball, frame 0 only */}
              <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [12, 20], [1, 0])}}>
                <line x1={v.ox + 6 * v.s} y1={v.oy + 40} x2={v.ox + 30 * v.s} y2={v.oy + 40} stroke={C.gold} strokeWidth={8} strokeDasharray="14 10" />
              </svg>
            </Cam>
          </Hit>
        </Hit>
      )}
      {refShot && (
        <Hit f={f} at={re} amp={8} zoom={0.04}>
          <Cam d={d} from={1.0} to={1.05} origin="50% 60%">
            <Stadium f={f} warm={1.1} />
            <KeyLight cx={540} cy={1000} r={700} color="255,220,170" strength={0.45} />
            <Figure x={560} y={1780} s={2.5} dir={-1} pose={mixPose(poses.stand(f), {lean: 2, hips: [4, -4], knees: [6, 6], sh: [lerp(f, [wa, wa + 6], [60, 92]) + Math.sin(f / 2.5) * 6, lerp(f, [wa, wa + 6], [-60, -88]) - Math.sin(f / 2.5) * 6], el: [10, -10]}, lerp(f, [re, wa], [0, 1]))} outfit={REF} look={RFL} face={{expression: 'determined', gaze: [-0.6, 0]}} ambient={0.95} glow={GLOW} />
          </Cam>
        </Hit>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 22%, rgba(0,0,0,0) 32%)'}} />
      <HookTitle words={['OVER', 'THE', 'LINE.']} f={f} at={0} y={200} size={160} accentWords={[2]} accent={C.gold} font="Bebas" />
      {refShot && <Stamp text="PLAY ON" x={300} y={430} inF={wa + 2} f={f} color={C.red} size={150} rot={-3} box />}
      <Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

/** The cost: scoreboard flips 2–1 → 2–2 on "two-all", Lampard's face goes joy → shock; "Gone": snaps back to 2–1, red. */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('cost', 'twoall'), go = wf('cost', 'gone'), wc = wf('cost', 'world');
  const level = f > tw && f < go;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Hit f={f} at={go} amp={14} zoom={0.05}>
        <Cam d={d} from={1.0} to={1.08} origin="50% 55%">
          <Stadium f={f + 40} warm={1.0} flash={level} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} />
          <KeyLight cx={540} cy={1060} r={640} color="255,220,170" strength={0.5} />
          <Face x={540} y={1080} size={720} expression="joy" to={f > go ? 'shock' : 'joy'} t={lerp(f, [go, go + 8], [0, 1])} gaze={[0.3, -0.5]} hair="short" skin={LAM.skin} hairColor={LAM.hairColor} rim="#ffc27a" shirt={ENG.top} />
        </Cam>
      </Hit>
      <Board a="2" b={level ? '2' : '1'} h="GER" aw="ENG" sub={f > go - 2 ? 'NO GOAL' : level ? 'LEVEL?' : 'BEFORE THE SHOT'} subColor={f > go - 2 ? C.red : C.gold} bColor={f > go - 2 ? C.red : undefined} f={f} y={200} fs={120} glow={level ? 1 : 0} shakeB={f > go - 2 ? 1 : 0} />
      {f > wc - 3 && <Label text="WORLD CUP · KNOCKOUT" x={70} y={480} color="#fff" inF={wc - 2} f={f} size={52} />}
      <Stamp text="GONE" x={620} y={1380} inF={go - 1} f={f} color={C.red} size={150} rot={-4} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Rewind. Wide side-on: Lampard (white) strikes from the left; the keeper is off his line; the ball loops over him toward the goal on the right. */
const Lift: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = wf('lift', 'lampard'), li = wf('lift', 'lifts'), ne = wf('lift', 'neuer');
  const v: View = {s: 1.55, ox: 860, oy: 1560};
  const kick = lerp(f, [li - 6, li + 4], [0, 1]);
  const bt = lerp(f, [li, li + 40], [0, 1], (q) => q);
  const sx = 210, sy = 1520, ex = v.ox - 6, ey = v.oy - 244 * v.s + 40;
  const bx = f < li ? sx : sx + (ex - sx) * bt, by = f < li ? sy : sy + (ey - sy) * bt - Math.sin(bt * Math.PI) * 520;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Rewind f={f} until={14} />
      <Cam d={d} from={1.12} to={1.0} x={[-40, 40]} origin="55% 70%">
        <Stadium f={f + 60} warm={1.1} />
        <KeyLight cx={540} cy={1200} r={800} color="255,220,170" strength={0.4} />
        <SideGoal v={v} f={f} />
        <Figure x={lerp(f, [0, li - 6], [40, 150])} y={1600} s={1.45} dir={1} pose={f < li - 6 ? poses.run(f / 2.4, 0.8) : poses.kick(kick)} outfit={ENG} look={LAM} face={{expression: 'determined', gaze: [1, -0.3]}} ambient={0.95} glow={GLOW} label="LAMPARD" labelO={lerp(f, [la - 3, la + 3], [0, 1]) * lerp(f, [ne - 6, ne], [1, 0])} />
        <Figure x={lerp(f, [li, li + 30], [620, 560])} y={1590} s={1.4} dir={-1} pose={f < li + 8 ? poses.stand(f) : mixPose(poses.stand(f), {lean: -12, hips: [10, -10], knees: [20, 20], sh: [150, -150], el: [10, -10], head: -14}, lerp(f, [li + 8, li + 20], [0, 1]))} outfit={GK} look={NEU} face={{expression: f > li + 10 ? 'shock' : 'determined', gaze: [-0.4, -0.8]}} ambient={0.95} glow={GLOW} label="NEUER" labelO={lerp(f, [ne - 3, ne + 3], [0, 1])} />
        {f >= li && <svg width={W} height={H} style={{position: 'absolute', opacity: 0.8}}><path d={[...Array(21)].map((_, i) => { const q = i / 20 * bt; return `${i ? 'L' : 'M'}${sx + (ex - sx) * q} ${sy + (ey - sy) * q - Math.sin(q * Math.PI) * 520}`; }).join(' ')} stroke={C.gold} strokeWidth={7} strokeDasharray="18 14" fill="none" /></svg>}
        <Ball x={bx} y={by} r={30} ring={0.9} spin={f * 10} />
      </Cam>
      <Stamp text="REWIND" x={70} y={190} inF={-4} f={f} color="#fff" size={110} rot={-2} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Signature moment: the replay angle in slow motion. "bar" = contact (hit), "line" = FREEZE with the ball behind the glowing line, "out" = it spins back out. */
const Bar: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ba = wf('bar', 'bar'), dr = wf('bar', 'drops'), li = wf('bar', 'line'), ou = wf('bar', 'out');
  const v: View = {s: 3.3, ox: 400, oy: 1500};
  const pre = f < ba;
  const t = pre ? 0 : lerp(f, [ba, li, ou + 6], [0, 0.45, 1], (q) => q);
  const b = pre ? {wx: lerp(f, [0, ba], [-140, -8]), wy: lerp(f, [0, ba], [-300, -244 + RB + 12])} : bounce(t);
  const bp = P(v, b.wx, b.wy);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={freeze(f, li + 2, 18)}>
        <Hit f={f} at={ba} amp={12} zoom={0.05}>
          <Hit f={f} at={li} amp={10} zoom={0.05}>
            <Cam d={d} from={1.0} to={1.1} origin="45% 60%">
              <Stadium f={f + 100} warm={1.3} />
              <KeyLight cx={520} cy={1120} r={820} color="255,220,170" strength={0.5} />
              <SideGoal v={v} f={f} ripple={f > li ? lerp(f, [li, li + 20], [1, 0]) : 0} lineGlow={lerp(f, [li - 4, li + 2], [0, 1])} plane={lerp(f, [li - 6, li], [0, 1])} />
              <Ball x={bp.x} y={bp.y} r={RB * v.s} ring={0.95} spin={-f * 4} />
              {f > li - 2 && f < ou + 2 && (
                <svg width={W} height={H} style={{position: 'absolute'}}>
                  <line x1={v.ox + 8 * v.s} y1={bp.y} x2={bp.x - RB * v.s} y2={bp.y} stroke={C.gold} strokeWidth={10} strokeDasharray="16 10" />
                  <path d={`M${v.ox + 8 * v.s} ${bp.y - 20} l0 40 M${bp.x - RB * v.s} ${bp.y - 20} l0 40`} stroke={C.gold} strokeWidth={8} />
                </svg>
              )}
            </Cam>
          </Hit>
        </Hit>
      </AbsoluteFill>
      <Flash f={f} at={li} color="#fff2cc" peak={0.35} />
      <Label text="THE REPLAY ANGLE" x={70} y={170} color="#cfcfcf" inF={-4} f={f} size={42} />
      <Stamp text="HITS THE BAR" x={70} y={250} inF={ba - 2} f={f} color="#fff" size={120} rot={-2} />
      <Stamp text="OVER THE LINE" x={70} y={400} inF={li - 2} f={f} color={C.gold} size={120} rot={-2} box />
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

/** Neuer grabs it on the line and plays on before anyone reacts: close face (determined, gaze away from the referee), then the throw-out with speed lines. FAST. */
const Grab: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gr = wf('grab', 'grabs'), pl = wf('grab', 'plays'), fa = wf('grab', 'fast');
  const thrown = f > pl;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!thrown && (
        <Hit f={f} at={gr} amp={10} zoom={0.05}>
          <Cam d={d} from={1.0} to={1.06} origin="50% 55%">
            <Stadium f={f + 140} warm={1.1} />
            <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
            <KeyLight cx={540} cy={980} r={640} color="255,220,170" strength={0.5} />
            <Face x={540} y={900} size={620} expression="determined" gaze={[-0.7, 0.4]} hair="buzz" skin={NEU.skin} hairColor={NEU.hairColor} rim="#ffc27a" shirt={GK.top} />
            <Ball x={540} y={lerp(f, [gr - 6, gr + 4], [1700, 1460])} r={110} ring={0.95} spin={f * 2} />
            <svg width={W} height={H} style={{position: 'absolute'}}>
              {[-1, 1].map((k) => <ellipse key={k} cx={540 + k * 120} cy={lerp(f, [gr - 6, gr + 4], [1740, 1490])} rx={70} ry={95} fill={GK.top} stroke="#4e6e10" strokeWidth={6} opacity={lerp(f, [gr - 4, gr], [0, 1])} />)}
            </svg>
          </Cam>
        </Hit>
      )}
      {thrown && (
        <Hit f={f} at={pl + 1} amp={14} zoom={0.06}>
          <Cam d={d} from={1.06} to={1.0} x={[0, -60]} origin="40% 70%">
            <Stadium f={f + 140} warm={1.2} />
            <SpeedLines f={f} cx={200} cy={1200} n={50} color="#ffe6c0" opacity={0.3} inner={280} />
            <Figure x={820} y={1640} s={1.7} dir={-1} pose={poses.kick(lerp(f, [pl, pl + 10], [0.3, 1]))} outfit={GK} look={NEU} face={{expression: 'determined', gaze: [-1, -0.2]}} ambient={0.95} glow={GLOW} />
            <Ball x={lerp(f, [pl + 2, pl + 20], [700, -100])} y={lerp(f, [pl + 2, pl + 20], [1500, 900])} r={34} spin={f * 14} />
          </Cam>
        </Hit>
      )}
      <Stamp text="GRABS IT" x={70} y={200} inF={gr - 2} f={f} color="#fff" size={120} rot={-2} />
      <Stamp text="PLAYS ON. FAST." x={70} y={350} inF={pl - 2} f={f} color={C.gold} size={110} rot={-2} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** After the match: dark tunnel, a microphone, the keeper's face calm; the verified quote typed on a paper card with attribution. */
const Admit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ad = wf('admit', 'admitted'), re = wf('admit', 'realised'), li = wf('admit', 'line');
  const quote = 'I REALISED IT WAS OVER THE LINE.';
  const shown = Math.round(lerp(f, [re - 6, li - 2], [0, quote.length], (q) => q));
  return (
    <AbsoluteFill style={{background: '#0b0704'}}>
      <Cam d={d} from={1.0} to={1.07} origin="50% 40%">
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #3a2412 0%, #0b0704 70%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[...Array(7)].map((_, i) => <rect key={i} x={i * 160 - 20} y={0} width={110} height={900} fill="#1a1008" opacity={0.6} />)}
        </svg>
        <KeyLight cx={540} cy={640} r={520} color="255,220,170" strength={0.45} />
        <Face x={540} y={640} size={560} expression="calm" to="worry" t={lerp(f, [re, li + 10], [0, 0.35])} talk={f > re - 4 && f < li + 10 ? 0.6 : 0} gaze={[0.2, 0.1]} hair="buzz" skin={NEU.skin} hairColor={NEU.hairColor} rim="#ffc27a" shirt="#2a2a2a" />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={700} y={880} width={34} height={140} rx={14} fill="#333" transform="rotate(-24 717 950)" />
          <circle cx={680} cy={880} r={34} fill="#555" />
        </svg>
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1080, background: C.paper, padding: '36px 44px 30px', boxShadow: '0 30px 80px rgba(0,0,0,0.7)', rotate: '-1.5deg', opacity: lerp(f, [ad - 6, ad], [0, 1]), translate: `0px ${lerp(f, [ad - 6, ad + 4], [80, 0])}px`}}>
        <div style={{fontFamily: 'Bebas', fontSize: 96, color: C.ink, lineHeight: 1.0, minHeight: 200}}>“{quote.slice(0, shown)}{shown >= quote.length ? '”' : ''}</div>
        <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#7a5a20', letterSpacing: 3, marginTop: 10}}>MANUEL NEUER · AFTER THE MATCH, 2010</div>
      </div>
      <Label text="AFTER THE MATCH" x={70} y={170} color={C.gold} inF={-4} f={f} size={58} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Chronology arrives now: WORLD CUP 2010 · LAST 16. The referee shakes his head (NO GOAL), then GER 4–1 ENG as the England player holds his head. */
const Result: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = wf('result', 'last'), ne = wf('result', 'never'), ge = wf('result', 'germany'), fo = wf('result', 'fourone');
  const late = f > ge - 6;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!late && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 50%">
          <Stadium f={f + 200} warm={0.9} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
          <KeyLight cx={540} cy={1000} r={620} color="255,220,170" strength={0.45} />
          <Face x={540} y={1020} size={640} expression="determined" yaw={f > ne ? Math.sin((f - ne) / 3) * 0.5 * lerp(f, [ne, ne + 24], [1, 0]) : 0} gaze={[0, 0]} hair="bald" skin={RFL.skin} hairColor={RFL.hairColor} rim="#ffc27a" shirt={REF.top} />
        </Cam>
      )}
      {late && (
        <Hit f={f} at={fo} amp={12} zoom={0.05}>
          <Cam d={d} from={1.04} to={1.0} origin="50% 70%">
            <Stadium f={f + 200} warm={0.8} />
            <AbsoluteFill style={{background: 'rgba(0,0,0,0.25)'}} />
            <Figure x={540} y={1760} s={2.3} dir={1} pose={poses.holdHead(lerp(f, [ge - 4, ge + 10], [0, 1]))} outfit={ENG} look={LAM} face={{expression: 'sad', gaze: [0, 0.6]}} ambient={0.95} glow={GLOW} />
          </Cam>
        </Hit>
      )}
      <Label text="WORLD CUP 2010 · LAST 16" x={70} y={170} color={C.gold} inF={la - 4} f={f} size={56} />
      <Label text="ANIMATED RECONSTRUCTION" x={70} y={240} color="#cfcfcf" inF={la - 4} f={f} size={34} />
      {!late && <Stamp text="NO GOAL" x={540} y={420} inF={ne - 2} f={f} color={C.red} size={130} rot={3} box />}
      {late && <Board a="4" b="1" sub="FULL TIME" f={f} y={320} fs={130} glow={lerp(f, [fo, fo + 6], [0, 1])} />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Match cut to 1966 (sepia, same replay angle): the ball hits the bar and comes down; the flag says GIVEN; ENG 4–2 W.GER; a generic trophy rises. */
const Hurst: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = wf('hurst', 'fortyfour'), ge = wf('hurst', 'geoff'), ba = wf('hurst', 'bar'), gi = wf('hurst', 'given'), wo = wf('hurst', 'won');
  const v: View = {s: 3.3, ox: 400, oy: 1500};
  const t = lerp(f, [ba - 4, ba + 6, gi], [0, 0.4, 1], (q) => q);
  const b = f < ba - 4 ? {wx: lerp(f, [0, ba - 4], [-160, -8]), wy: lerp(f, [0, ba - 4], [-320, -244 + RB + 12])} : {wx: lerp(t, [0, 0.4, 1], [-8, 0, -50], (q) => q), wy: t < 0.4 ? lerp(t, [0, 0.4], [-244 + RB + 12, -RB], (q) => q) : -RB - Math.sin((t - 0.4) / 0.6 * Math.PI * 0.9) * 170};
  const bp = P(v, b.wx, b.wy);
  const trophy = f > wo - 8;
  return (
    <AbsoluteFill style={{background: '#1a140c'}}>
      <AbsoluteFill style={{filter: 'sepia(0.9) saturate(0.75)'}}>
        {!trophy && (
          <Hit f={f} at={ba} amp={10} zoom={0.05}>
            <Cam d={d} from={1.0} to={1.08} origin="45% 60%">
              <Stadium f={f} warm={0.8} sepia />
              <SideGoal v={v} f={f} sepia />
              <Ball x={bp.x} y={bp.y} r={RB * v.s} ring={0.9} spin={-f * 4} sepia />
              {/* the linesman's flag goes up on "given" */}
              <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [gi - 6, gi], [0, 1])}}>
                <line x1={940} y1={lerp(f, [gi - 6, gi], [1500, 900])} x2={940} y2={lerp(f, [gi - 6, gi], [1700, 1100])} stroke="#3a2a18" strokeWidth={10} />
                <rect x={940} y={lerp(f, [gi - 6, gi], [1500, 900])} width={90} height={64} fill="#c43a2e" />
              </svg>
            </Cam>
          </Hit>
        )}
        {trophy && (
          <Cam d={d} from={1.0} to={1.08} origin="50% 60%">
            <Stadium f={f + 60} warm={1.2} flash sepia />
            {[290, 790].map((x, k) => <Figure key={k} x={x} y={1720} s={1.5} dir={k ? -1 : 1} pose={poses.armsUp(f, k)} outfit={OLD} look={k ? HUR : {...HUR, hair: 'short' as const}} face={{expression: 'joy'}} ambient={0.9} glow="rgba(255,226,170,0.4)" />)}
            <svg width={W} height={H} style={{position: 'absolute', translate: `0px ${lerp(f, [wo - 8, wo + 6], [160, 0])}px`}}>
              <path d="M470 760 Q470 900 540 930 Q610 900 610 760 Z" fill={C.gold} stroke="#fff3c0" strokeWidth={4} />
              <rect x={515} y={930} width={50} height={60} fill={C.gold} /><rect x={490} y={990} width={100} height={26} fill="#8a6a10" />
            </svg>
            <Particles n={70} color={C.gold} seed="h66" speed={1.8} size={[4, 9]} dir={[0.1, 1.4]} area={[0, 0, W, 1400]} />
          </Cam>
        )}
      </AbsoluteFill>
      <Label text="1966 · WORLD CUP FINAL" x={70} y={170} color={C.sepia} inF={fo - 2} f={f} size={56} />
      <Label text="44 YEARS EARLIER" x={70} y={240} color="#fff" inF={fo + 6} f={f} size={44} />
      {!trophy && <Label text="GEOFF HURST" x={70} y={310} color={C.sepia} inF={ge - 3} f={f} size={54} />}
      {!trophy && <Stamp text="GIVEN" x={600} y={420} inF={gi - 2} f={f} color={C.gold} size={140} rot={3} box />}
      {trophy && <Board h="ENG" aw="W.GER" a="4" b="2" sub="ENGLAND WIN THE WORLD CUP" f={f} y={340} fs={110} sepia />}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Two days later: a file marked GOAL-LINE TECHNOLOGY slides out of a drawer, stamped REOPENED; date card 29 JUNE 2010; FIFA SAYS SORRY. */
const Apology: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('apology', 'two'), ap = wf('apology', 'apologised'), ro = wf('apology', 'reopened'), te = wf('apology', 'technology');
  const open = lerp(f, [ro - 6, ro + 8], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#0d0905'}}>
      <Cam d={d} from={1.0} to={1.08} origin="50% 60%">
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a2e14 0%, #0d0905 75%)'}} />
        <KeyLight cx={540} cy={1000} r={700} color="255,220,170" strength={0.4} />
        {/* filing drawer */}
        <div style={{position: 'absolute', left: 140, top: 1180, width: 800, height: 520, background: '#3a3530', border: '6px solid #1c1915', borderRadius: 10, boxShadow: '0 30px 60px rgba(0,0,0,0.7)'}}>
          <div style={{position: 'absolute', left: 330, top: 40, width: 140, height: 30, background: '#8a8478', borderRadius: 6}} />
        </div>
        {/* the file rises out of the drawer and opens */}
        <div style={{position: 'absolute', left: 170, top: lerp(f, [0, ap], [1250, 760], inOut), width: 740, height: 520, background: '#d9b56a', borderRadius: '8px 8px 4px 4px', boxShadow: '0 30px 70px rgba(0,0,0,0.6)', rotate: `${-3 + open * 3}deg`}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, background: '#b89350', transformOrigin: '50% 100%', scale: `1 ${1 - open}`, opacity: 1 - open * 0.9, borderRadius: 8}} />
          <div style={{position: 'absolute', left: 40, top: 40, fontFamily: 'Bebas', fontSize: 92, color: C.ink, lineHeight: 0.95}}>GOAL-LINE<br />TECHNOLOGY</div>
          <div style={{position: 'absolute', left: 40, bottom: 40, fontFamily: 'Oswald', fontSize: 40, color: '#3a2a10', letterSpacing: 4, opacity: 1 - open}}>FILE CLOSED</div>
        </div>
      </Cam>
      <Label text="2 DAYS LATER · 29 JUNE 2010" x={70} y={170} color={C.gold} inF={tw - 4} f={f} size={52} />
      <Stamp text="FIFA SAYS SORRY" x={70} y={260} inF={ap - 2} f={f} color="#fff" size={120} rot={-2} />
      <Stamp text="REOPENED" x={470} y={1040} inF={te - 4} f={f} color={C.red} size={120} rot={-8} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Payoff: APPROVED · 5 JULY 2012; then 2014: cameras ring the goal, beams converge on a ball over the line, and a GOAL check lights. Proof + consequence. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('payoff', 'twentytwelve'), ap = wf('payoff', 'approved'), ne = wf('payoff', 'next'), ca = wf('payoff', 'cameras'), li = wf('payoff', 'line');
  const v: View = {s: 3.0, ox: 420, oy: 1480};
  const cams = f > ne - 8;
  const cps = [[90, 520], [300, 330], [760, 330], [980, 520], [60, 900], [1010, 900]];
  const target = P(v, 52, -RB);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!cams && (
        <Hit f={f} at={ap} amp={14} zoom={0.06}>
          <Cam d={d} from={1.0} to={1.06} origin="50% 55%">
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #4a2e14 0%, #0d0905 75%)'}} />
            <div style={{position: 'absolute', left: 170, top: 760, width: 740, height: 520, background: '#d9b56a', borderRadius: 8, boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}}>
              <div style={{position: 'absolute', left: 40, top: 40, fontFamily: 'Bebas', fontSize: 92, color: C.ink, lineHeight: 0.95}}>GOAL-LINE<br />TECHNOLOGY</div>
            </div>
          </Cam>
        </Hit>
      )}
      {cams && (
        <Hit f={f} at={li} amp={10} zoom={0.05}>
          <Cam d={d} from={1.06} to={1.0} origin="45% 60%">
            <Stadium f={f + 300} warm={1.4} flash={f > li} />
            <KeyLight cx={520} cy={1100} r={820} color="255,220,170" strength={0.5} />
            <SideGoal v={v} f={f} lineGlow={lerp(f, [li - 4, li + 2], [0, 1])} plane={lerp(f, [li - 6, li], [0, 1])} />
            <Ball x={target.x} y={target.y} r={RB * v.s} ring={0.95} />
            <svg width={W} height={H} style={{position: 'absolute'}}>
              {cps.map(([x, y], k) => {
                const on = lerp(f, [ca - 2 + k * 3, ca + 4 + k * 3], [0, 1]);
                return (
                  <g key={k} opacity={on}>
                    <line x1={x} y1={y} x2={lerp(on, [0, 1], [x, target.x])} y2={lerp(on, [0, 1], [y, target.y])} stroke={C.amber} strokeWidth={4} opacity={0.75} strokeDasharray="12 8" />
                    <rect x={x - 56} y={y - 36} width={112} height={72} rx={12} fill="#1b1b1b" stroke={C.gold} strokeWidth={5} />
                    <circle cx={x + (target.x > x ? 56 : -56)} cy={y} r={22} fill="#333" stroke={C.gold} strokeWidth={3} />
                  </g>
                );
              })}
            </svg>
          </Cam>
        </Hit>
      )}
      <Flash f={f} at={li} color="#fff2cc" peak={0.35} />
      {!cams && <Stamp text="APPROVED" x={240} y={1330} inF={ap - 2} f={f} color={C.gold} size={150} rot={-6} box />}
      {!cams && <Label text="5 JULY 2012 · THE RULE-MAKERS" x={70} y={170} color={C.gold} inF={tw - 4} f={f} size={50} />}
      {cams && <Label text="2014 WORLD CUP" x={70} y={170} color={C.gold} inF={ne - 6} f={f} size={60} />}
      {cams && <Stamp text="GOAL ✓" x={560} y={900} inF={li - 2} f={f} color={C.gold} size={130} rot={-3} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Loop: Lampard's face, hands to his head; "never counted": hard cut back to the frame-0 replay angle, ball behind the line. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ch = wf('loop', 'changed'), ne = wf('loop', 'never');
  const back = f > ne - 2;
  const v: View = {s: 4.2, ox: 360, oy: 1480};
  const bp = P(v, 52, -RB);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!back && (
        <Cam d={d} from={1.0} to={1.1} origin="50% 50%">
          <Stadium f={f + 400} warm={0.9} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
          <KeyLight cx={540} cy={1000} r={640} color="255,220,170" strength={0.5} />
          <Figure x={540} y={1900} s={2.9} dir={1} pose={poses.holdHead(lerp(f, [0, 16], [0.2, 1]))} outfit={ENG} look={LAM} face={{expression: 'sad', to: 'worry', t: lerp(f, [0, 40], [0, 1]), gaze: [0, -0.3]}} ambient={0.95} glow={GLOW} />
        </Cam>
      )}
      {back && (
        <Cam d={d} from={1.0} to={1.03} origin="45% 62%">
          <Stadium f={f} warm={1.3} />
          <KeyLight cx={520} cy={1150} r={820} color="255,220,170" strength={0.5} />
          <SideGoal v={v} f={f} lineGlow={0.8} plane={1} />
          <Figure x={110} y={1510} s={1.75} dir={1} pose={poses.run(0, 0.6)} outfit={GK} look={NEU} face={{expression: 'shock', gaze: [1, -0.4]}} ambient={0.95} glow={GLOW} />
          <Ball x={bp.x} y={bp.y} r={RB * v.s} ring={0.95} />
        </Cam>
      )}
      {!back && <Stamp text="THE RULES CHANGED" x={70} y={190} inF={ch - 2} f={f} color={C.gold} size={120} rot={-2} box />}
      <Vignette strength={0.42} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'two-all': '2–2', 'four-one.': '4–1.', 'forty-four': '44', 'twenty-ten.': '2010.', 'twenty-twelve,': '2012,', 'sixteen,': '16,', "fifa's": "FIFA's"};
export const LampVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes xfade={5} timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, cost: Cost, lift: Lift, bar: Bar, grab: Grab, admit: Admit, result: Result, hurst: Hurst, apology: Apology, payoff: Payoff, loop: Loop}} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1630} active="#ffffff" inactive="#8a8a8a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['lampard', 'waved', 'gone', 'neuer', 'bar', 'line', 'fast', 'never', 'given', 'apologised', 'approved', 'cameras', 'counted']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
export const lampFrames = Math.ceil((timing.duration + 0.5) * FPS);
