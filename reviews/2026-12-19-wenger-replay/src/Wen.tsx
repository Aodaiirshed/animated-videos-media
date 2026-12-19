import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, freeze} from './v5/fx';
import T from '../public/audio/Wen_scenes.json';

/* ---------- Wenger's replay: Arsenal 2–1 Sheffield United, FA Cup 5th round, Highbury, 13 Feb 1999 → replay 23 Feb 1999, 2–1 again ----------
 Identity: generic tints only. No crests, no real kit designs, no shirt numbers, no real likenesses (generic faces).
 HOME (Arsenal) = plain deep red top, white shorts; AWAY (Sheffield United) = plain white top, black shorts; away keeper = plain green.
 Screen direction is fixed for the whole film: Arsenal attack RIGHT → LEFT, Sheffield United's goal is on the LEFT.
 Key colour of this video: crimson floodlight + gold. The decisive object (the ball) is gold-ringed whenever it matters. */
const timing = T as unknown as Timing;
const C = {bg: '#07060a', gold: '#d4a017', red: '#e0392f', crim: '#7a0f1c', paper: '#efe6cf', ink: '#151210'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const HOME = {kind: 'kit' as const, top: '#b3202a', trim: '#b3202a', bottom: '#f2f2f2', socks: '#b3202a', shoes: '#111'};
const AWAY = {kind: 'kit' as const, top: '#f1f1f1', trim: '#222', bottom: '#151515', socks: '#151515', shoes: '#111'};
const AGK = {kind: 'kit' as const, top: '#2f8a4a', trim: '#1b4d2a', bottom: '#151515', socks: '#2f8a4a', shoes: '#111'};
const COAT = {kind: 'shirt' as const, top: '#1d2130', trim: '#d9d9d9', bottom: '#14161d', shoes: '#111'};
const COAT2 = {kind: 'hoodie' as const, top: '#2a2420', bottom: '#151210', shoes: '#111'};
const BOSS = {skin: '#efc9a8', hair: 'short' as const, hairColor: '#8a8a8a', rim: '#ffd27a'};
const RIVAL = {skin: '#e9bb98', hair: 'buzz' as const, hairColor: '#3a2a1e', rim: '#ffd27a'};
const KANU = {skin: '#5a3a26', hair: 'buzz' as const, hairColor: '#111', rim: '#ffd27a'};
const THROWER = {skin: '#efc6a2', hair: 'swept' as const, hairColor: '#b88a4a', rim: '#ffd27a'};
const WINGER = {skin: '#e8c09c', hair: 'short' as const, hairColor: '#2a1c12', rim: '#ffd27a'};
const GLOW = 'rgba(255,214,120,0.42)';

/* ---------- sets ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number; tint?: string; dusk?: boolean}> = ({f, flash = false, warm = 1, tint = '#14603a', dusk = true}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={dusk ? '#120a1a' : '#03060c'} /><stop offset="100%" stopColor={dusk ? '#4a1e2a' : '#1a2b44'} /></linearGradient>
      <radialGradient id="wflood"><stop offset="0%" stopColor="#fff6dc" /><stop offset="40%" stopColor="#ffe9a8" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient>
      <linearGradient id="wpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={tint} /><stop offset="100%" stopColor="#06210f" /></linearGradient>
      <linearGradient id="wbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.24} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#wsky)" />
    {[150, 930].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 140 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#wbeam)" opacity={0.7 * warm} />
        <circle cx={x} cy={140} r={240} fill="url(#wflood)" opacity={0.55 * warm} />
        <rect x={x - 60} y={115} width={120} height={50} fill="#fffbe8" rx={6} />
      </g>
    ))}
    <path d="M0 640 L1080 640 L1080 960 L0 960 Z" fill="#1a0e16" />
    {new Array(260).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('wx' + i) * 20, y = 665 + Math.floor(i / 29) * 32 + random('wy' + i) * 10;
      const fl = flash && random('wf' + i + Math.floor(f / 3)) > 0.96;
      return <circle key={i} cx={x} cy={y + Math.sin(f / 5 + i) * (flash ? 4 : 1)} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#3a2433' : '#8a7440'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 960 L1280 960 L1080 1920 L0 1920 Z" fill="url(#wpitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 960 L${-400 + i * 380} 1920`} stroke="#13723b" strokeWidth={60} opacity={0.22} />)}
  </svg>
);

/** Touchline (white) running across the pitch at y. */
const Touch: React.FC<{y?: number}> = ({y = 1180}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}><path d={`M-100 ${y} L1180 ${y - 40}`} stroke="#f4f4f4" strokeWidth={10} opacity={0.85} /></svg>
);

/** Goal seen side-on, on the LEFT (Sheffield United's goal). */
const GoalLeft: React.FC<{f: number; ripple?: number; x?: number}> = ({f, ripple = 0, x = 20}) => {
  const w = 220, top = 1080, base = 1620;
  const wob = (i: number) => Math.sin(f * 1.3 + i) * 12 * ripple;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {[...Array(9)].map((_, i) => <line key={i} x1={x + i * w / 8 + wob(i)} y1={top + 20} x2={x + (i * w / 8) * 0.9 + wob(i + 2)} y2={base} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
      {[...Array(7)].map((_, i) => <line key={'h' + i} x1={x} y1={top + 20 + i * 80 + wob(i)} x2={x + w} y2={top + 20 + i * 80} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
      <path d={`M${x} ${base} L${x} ${top} L${x + w} ${top}`} stroke="#f4f4f4" strokeWidth={12} fill="none" />
      <line x1={x + w} y1={top} x2={x + w} y2={base} stroke="#f4f4f4" strokeWidth={14} />
    </svg>
  );
};

/** The match ball. ring = gold halo that marks it as the decisive object. */
const Ball: React.FC<{x: number; y: number; r?: number; ring?: number; spin?: number}> = ({x, y, r = 24, ring = 0, spin = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {ring > 0 && <circle cx={x} cy={y} r={r * 1.9} fill="none" stroke={C.gold} strokeWidth={6} opacity={ring} style={{filter: `drop-shadow(0 0 18px ${C.gold})`}} />}
    <circle cx={x} cy={y} r={r} fill="#fff" style={{filter: `drop-shadow(0 0 ${ring ? 26 : 8}px ${ring ? 'rgba(255,214,120,0.9)' : 'rgba(255,255,255,0.6)'})`}} />
    <g transform={`rotate(${spin} ${x} ${y})`}>
      <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
    </g>
  </svg>
);

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.5)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number}> = ({text, x, y, color, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
/** Scoreboard. strike 0..1 draws a red line through the score. */
const Board: React.FC<{h?: string; aw?: string; a: string; b: string; sub?: string; f: number; y?: number; fs?: number; subColor?: string; strike?: number; glow?: number}> = ({h = 'ARSENAL', aw = 'SHEFF UTD', a, b, sub, f, y = 210, fs = 92, subColor = C.gold, strike = 0, glow = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center'}}>
    <div style={{position: 'relative', background: 'rgba(4,5,8,0.9)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: `0 20px 60px rgba(0,0,0,0.7), 0 0 ${60 * glow}px rgba(212,160,23,${0.8 * glow})`}}>
      <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center', color: '#fff'}}>
        {h && <span>{h}</span>}<span style={{color: C.gold, minWidth: 130}}>{a}–{b}</span>{aw && <span>{aw}</span>}
      </div>
      {sub && <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: subColor, marginTop: 4}}>{sub}</div>}
      {strike > 0 && <div style={{position: 'absolute', left: 10, top: '42%', height: 14, width: `calc(${strike * 100}% - 20px)`, background: C.red, rotate: '-4deg', boxShadow: '0 0 20px rgba(224,57,47,0.8)'}} />}
    </div>
  </div>
);

/* ---------- poses ---------- */
/** Holding something out in both hands at chest height (t = how far the arms reach). */
const offer = (t: number): Pose => ({lean: 4 + 4 * t, hips: [4, -4], knees: [6, 6], sh: [lerp(t, [0, 1], [40, 84]), lerp(t, [0, 1], [30, 76])], el: [lerp(t, [0, 1], [70, 10]), lerp(t, [0, 1], [76, 14])], head: 2});
/** Two-handed throw-in: arms behind the head → forward. */
const throwIn = (t: number): Pose => ({lean: lerp(t, [0, 0.5, 1], [-14, -18, 14]), hips: [12, -12], knees: [14, 22], sh: [lerp(t, [0, 0.55, 1], [175, 170, 95]), lerp(t, [0, 0.55, 1], [-178, -172, -100])], el: [lerp(t, [0, 0.5, 1], [-80, -90, 0]), lerp(t, [0, 0.5, 1], [80, 90, 0])], head: -6, nearArmBack: t < 0.5});
/** Arm sweeping toward the tunnel: "off!" */
const wave = (f: number): Pose => ({lean: 6, hips: [10, -6], knees: [8, 6], sh: [80 + Math.sin(f / 3) * 40, -20], el: [-10, 30], head: 4});
/** On the ground holding the shin. */

/* ---------- the boss holding the ball (hook + loop) ---------- */
const BossWithBall: React.FC<{f: number; reach: number; expr?: 'determined' | 'calm' | 'relief' | 'worry'; s?: number; x?: number}> = ({f, reach, expr = 'calm', s = 2.25, x = 470}) => {
  const y = 1960;
  const bx = x + 150 * s * lerp(reach, [0, 1], [0.45, 0.95]);
  const by = y - 335 * s + lerp(reach, [0, 1], [26, -6]) * s;
  return (
    <>
      <Figure x={x} y={y} s={s} dir={1} pose={offer(reach)} outfit={COAT} look={BOSS} face={{expression: expr, gaze: [0.8, 0.2]}} ambient={0.95} glow={GLOW} shadow={false} />
      <Ball x={bx} y={by} r={84} ring={0.9 + Math.sin(f / 5) * 0.1} spin={f * 1.5} />
    </>
  );
};

/* ---------- scenes ---------- */

/** 0 s: the decisive object first. The boss already holding the ball out (mid-motion); the 2–1 board above him; WENGER WON on frame 0.
    On "gave" the score is struck through and the ball travels out of his hands to the right. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ga = wf('hook', 'gave'), ba = wf('hook', 'back'), ti = wf('hook', 'tie');
  const reach = lerp(f, [0, ga + 4], [0.55, 1], inOut);
  const give = lerp(f, [0, ga - 14, ba + 8], [0.3, 0.45, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#140812'}}>
      <Flash f={f} at={ti} color="#ffe2b0" peak={0.25} />
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Cam d={d} from={1.04} to={1.12} origin="55% 60%">
          <Stadium f={f} warm={1.35} />
          <KeyLight cx={600} cy={1150} r={780} color="255,214,170" strength={0.55} />
          {/* the rival's open hands entering from the right on "gave" */}
          <div style={{position: 'absolute', inset: 0, translate: `${lerp(give, [0, 1], [260, 0])}px 0px`}}>
            <Figure x={1060} y={1960} s={2.25} dir={-1} pose={offer(0.8)} outfit={COAT2} look={RIVAL} face={{expression: 'shock'}} ambient={0.85} glow={GLOW} shadow={false} />
          </div>
          <div style={{position: 'absolute', inset: 0, translate: `${give * 40}px 0px`}}>
            <BossWithBall f={f} reach={reach} expr={give > 0.55 ? 'relief' : 'calm'} />
          </div>
          <Particles n={30} color="#ffe2b0" seed="h0" speed={0.6} size={[2, 5]} opacity={0.5} />
        </Cam>
      </Hit>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.25) 28%, rgba(0,0,0,0) 38%)'}} />
      <HookTitle words={['WENGER', 'WON']} f={f} at={0} y={250} size={176} accentWords={[1]} accent={C.gold} font="Bebas" />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [ti - 2, ti + 3, ti + 12], [1, 1.12, 1])), transformOrigin: '50% 560px'}}>
        <Board h="" aw="" a="2" b="1" sub={f >= 24 ? 'FULL TIME' : undefined} f={f} y={470} fs={150} strike={lerp(f, [ga, ga + 8], [0, 1])} glow={lerp(f, [ti, ti + 6, ga], [0, 1, 0.3])} />
      </div>
      <Stamp text="GAVE IT BACK" x={40} y={1250} inF={ga} f={f} color={C.red} size={104} rot={-3} box />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/** The cost: what he was handing back. FA CUP · 5TH ROUND, ARSENAL 2–1, the ball spinning on a pedestal of light; RISKED ON PURPOSE. */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('cost', 'fifthround'), wi = wf('cost', 'win'), ri = wf('cost', 'risked'), pu = wf('cost', 'purpose');
  return (
    <AbsoluteFill style={{background: '#0b0608'}}>
      <Cam d={d} from={1.0} to={1.1} origin="50% 55%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="cspot" cx="50%" cy="60%" r="55%"><stop offset="0%" stopColor="#5a1220" /><stop offset="100%" stopColor="#0a0508" /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#cspot)" />
          <path d="M540 0 L200 1500 L880 1500 Z" fill="#fff2cc" opacity={0.1} />
          <ellipse cx={540} cy={1500} rx={300} ry={50} fill="#000" opacity={0.55} />
        </svg>
        <Ball x={540} y={1250 + Math.sin(f / 8) * 14} r={150} ring={0.85} spin={f * 2} />
      </Cam>
      <Label text="FA CUP · 5TH ROUND" x={70} y={190} color={C.gold} inF={fi - 6} f={f} size={60} />
      <Board a="2" b="1" sub="WON" f={f} y={290} fs={96} glow={lerp(f, [wi, wi + 6], [0, 1])} strike={lerp(f, [ri, ri + 8], [0, 1])} />
      <Stamp text="RISKED" x={150} y={520} inF={ri - 1} f={f} color={C.red} size={150} rot={-4} box />
      <Stamp text="ON PURPOSE" x={440} y={740} inF={pu - 1} f={f} color="#fff" size={90} rot={-2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Chronology arrives only now: 13 FEB 1999 · HIGHBURY, 1–1. Sheffield United's keeper (left goal) kicks the ball out over the touchline for a teammate down injured. */
const Kickout: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const on = wf('kickout', 'oneall'), ke = wf('kickout', 'keeper'), ki = wf('kickout', 'kicks'), inj = wf('kickout', 'injured');
  const kick = lerp(f, [ki - 6, ki + 6], [0, 1]);
  const bt = lerp(f, [ki + 2, ki + 26], [0, 1], (x) => x);
  const bx = lerp(bt, [0, 1], [330, 860]), by = lerp(bt, [0, 0.5, 1], [1560, 1000, 1140]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.08} to={1.0} x={[20, -20]} origin="40% 75%">
        <Stadium f={f} warm={1.1} />
        <Touch y={1180} />
        <GoalLeft f={f} />
        {/* injured player, down, near the box */}
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [inj - 10, inj], [0.65, 1])}}>
          <Figure x={850} y={1700} s={1.15} dir={-1} pose={mixPose(poses.bend(1), poses.bend(0.85), 0.5 + Math.sin(f / 6) * 0.5)} outfit={AWAY} look={{skin: '#efc6a2', hair: 'short', hairColor: '#3a2614', rim: '#ffd27a'}} face={{expression: 'pain'}} ambient={0.85} glow={GLOW} />
        </div>
        <Figure x={300} y={1640} s={1.35} dir={1} pose={kick > 0 ? poses.kick(kick) : poses.stand(f)} outfit={AGK} look={{skin: '#efc6a2', hair: 'swept', hairColor: '#5a3a1e', rim: '#ffd27a'}} face={{expression: 'worry', gaze: [1, 0.3]}} ambient={0.9} glow={GLOW} label="SHEFF UTD KEEPER" labelO={lerp(f, [ke - 3, ke + 3], [0, 1])} />
        {f < ki + 28 && <Ball x={f < ki ? 360 : bx} y={f < ki ? 1620 : by} r={24} spin={f * 8} ring={lerp(f, [ki, ki + 6], [0, 0.9])} />}
      </Cam>
      <Label text="13 FEB 1999 · HIGHBURY" x={70} y={170} color={C.gold} inF={-6} f={f} size={56} />
      <Label text="ANIMATED RECONSTRUCTION" x={70} y={380} color="#cfcfcf" inF={-6} f={f} size={36} />
      <Board a="1" b="1" f={f} y={250} fs={88} />
      <Stamp text="OUT FOR TREATMENT" x={90} y={460} inF={inj - 2} f={f} color="#fff" size={96} rot={-2} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Touchline: the Arsenal player throws the ball back LEFT toward the keeper, the custom. */
const Throw: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ra = wf('throw', 'ray'), th = wf('throw', 'throws'), al = wf('throw', 'always');
  const t = lerp(f, [th - 10, th + 6], [0, 1], inOut);
  const bt = lerp(f, [th + 4, th + 40], [0, 1], (x) => x);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08} x={[0, 30]} origin="70% 65%">
        <Stadium f={f + 60} warm={1.1} />
        <Touch y={1300} />
        <Figure x={800} y={1360} s={1.75} dir={-1} pose={throwIn(t)} outfit={HOME} look={THROWER} face={{expression: 'calm', gaze: [-1, 0.1]}} ambient={0.95} glow={GLOW} label="RAY PARLOUR" labelO={lerp(f, [ra - 3, ra + 3], [0, 1])} />
        {f > th + 4 && <Ball x={lerp(bt, [0, 1], [700, -60])} y={lerp(bt, [0, 0.5, 1], [660, 520, 900])} r={26} spin={-f * 6} ring={0.9} />}
        {f <= th + 4 && <Ball x={lerp(t, [0, 1], [870, 720])} y={lerp(t, [0, 1], [580, 660])} r={26} ring={0.6} />}
        {/* ghost arrow: where the ball is meant to go (back to the keeper, off-screen left) */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [al - 6, al], [0, 0.85])}}>
          <path d="M640 760 Q380 640 90 860" stroke={C.gold} strokeWidth={8} strokeDasharray="22 18" fill="none" />
          <path d="M90 860 l40 -10 l-20 36 Z" fill={C.gold} />
        </svg>
      </Cam>
      <Stamp text="THROWN BACK" x={70} y={190} inF={th - 2} f={f} color="#fff" size={130} rot={-2} />
      <Label text="THE CUSTOM: GIVE IT BACK" x={70} y={340} color={C.gold} inF={al - 4} f={f} size={52} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Kanu steps into the ball's path (moving left, same direction). Freeze on the touch: DEBUT, 10 MINS. */
const Kanu: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ka = wf('kanu', 'kanu'), de = wf('kanu', 'debut'), kn = wf('kanu', 'know'), cu = wf('kanu', 'custom');
  const close = f > kn - 6;
  const bt = lerp(f, [0, ka + 10], [0, 1], (x) => x);
  const touch = f >= ka + 10;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!close && (
        <AbsoluteFill style={freeze(f, ka + 10, 14)}>
          <Hit f={f} at={ka + 10} amp={10} zoom={0.06}>
            <Cam d={d} from={1.1} to={1.2} origin="45% 70%">
              <Stadium f={f + 90} warm={1.15} />
              <Figure x={lerp(f, [0, ka + 10], [700, 560])} y={1500} s={1.7} dir={-1} pose={touch ? poses.kick(0.6) : poses.run(f / 2.4, 0.8)} outfit={HOME} look={KANU} face={{expression: 'determined', gaze: [-0.6, 0.4]}} ambient={0.95} glow={GLOW} label="KANU" labelO={lerp(f, [ka - 3, ka + 3], [0, 1])} />
              <Ball x={touch ? 400 - (f - ka - 10) * 6 : lerp(bt, [0, 1], [1100, 420])} y={touch ? 1465 : lerp(bt, [0, 1], [900, 1465])} r={32} ring={0.95} spin={-f * 7} />
            </Cam>
          </Hit>
        </AbsoluteFill>
      )}
      {close && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 45%">
          <Stadium f={f + 90} warm={0.8} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.4)'}} />
          <KeyLight cx={540} cy={900} r={640} color="255,226,170" strength={0.45} />
          <Face x={540} y={900} size={700} expression="determined" to="calm" t={lerp(f, [kn, cu + 6], [0, 1])} gaze={[lerp(f, [kn, cu], [-0.8, 0.3]), 0.2]} hair="buzz" skin={KANU.skin} hairColor={KANU.hairColor} rim="#ffd27a" shirt={HOME.top} />
        </Cam>
      )}
      <Stamp text="HIS DEBUT" x={70} y={190} inF={de - 3} f={f} color={C.gold} size={140} rot={-2} box />
      <Label text="10 MINUTES IN" x={80} y={390} color="#fff" inF={de} f={f} size={60} />
      {close && <Stamp text="DOESN'T KNOW" x={330} y={1360} inF={kn - 2} f={f} color={C.red} size={120} rot={3} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** He runs on down the right, squares it; a team-mate turns it into the LEFT goal. 2–1, 76'. */
const Goal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ru = wf('goal', 'runs'), ov = wf('goal', 'overmars'), sc = wf('goal', 'scores'), tw = wf('goal', 'twoone');
  const cross = ov - 10;
  const bt1 = lerp(f, [0, cross], [0, 1], (x) => x);
  const bt2 = lerp(f, [cross, sc], [0, 1], (x) => x);
  const bt3 = lerp(f, [sc, sc + 8], [0, 1], (x) => x);
  const bx = f < cross ? lerp(bt1, [0, 1], [900, 620]) : f < sc ? lerp(bt2, [0, 1], [620, 380]) : lerp(bt3, [0, 1], [380, 120]);
  const by = f < cross ? 1500 : f < sc ? lerp(bt2, [0, 1], [1500, 1440]) : lerp(bt3, [0, 1], [1440, 1380]);
  const goal = f >= sc + 8;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Hit f={f} at={sc + 8} amp={16} zoom={0.08}>
        <Cam d={d} from={1.0} to={1.1} x={[0, 40]} origin="30% 70%">
          <Stadium f={f + 120} warm={1.2} flash={goal} />
          <GoalLeft f={f} ripple={goal ? lerp(f, [sc + 8, sc + 30], [1, 0]) : 0} />
          <Figure x={lerp(f, [0, cross], [980, 700])} y={1580} s={1.25} dir={-1} pose={f < cross ? poses.run(f / 2.4, 0.8) : poses.kick(lerp(f, [cross - 4, cross + 6], [0, 1]))} outfit={HOME} look={KANU} face={{expression: 'determined'}} ambient={0.9} glow={GLOW} />
          <Figure x={lerp(f, [0, sc], [640, 440])} y={1520} s={1.3} dir={-1} pose={goal ? poses.celebrate(f) : f > sc - 6 ? poses.kick(lerp(f, [sc - 6, sc + 4], [0, 1])) : poses.run(f / 2.4, 0.8)} outfit={HOME} look={WINGER} face={{expression: goal ? 'joy' : 'determined'}} ambient={0.9} glow={GLOW} label="OVERMARS" labelO={goal ? 0 : lerp(f, [ov - 3, ov + 3], [0, 1])} />
          <Figure x={170} y={1560} s={1.25} dir={1} pose={lerp(f, [sc, sc + 8], [0, 1]) > 0 ? {lean: 20, hips: [40, -10], knees: [30, 20], sh: [120, 90], el: [10, 10], head: -4} : poses.stand(f)} outfit={AGK} look={{skin: '#efc6a2', hair: 'swept', hairColor: '#5a3a1e', rim: '#ffd27a'}} face={{expression: goal ? 'shock' : 'worry'}} ambient={0.85} glow={GLOW} />
          {f < sc + 10 && <Ball x={bx} y={by} r={24} ring={0.9} spin={-f * 9} />}
        </Cam>
      </Hit>
      <Flash f={f} at={sc + 8} color="#fff" peak={0.55} />
      <Board a={goal ? '2' : '1'} b="1" sub={goal ? "76' · OVERMARS" : undefined} f={f} y={190} fs={92} glow={goal ? 1 : 0} />
      {goal && <Stamp text="GOAL" x={330} y={480} inF={sc + 8} f={f} color={C.gold} size={210} rot={-4} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Fury: away players surround the referee; their manager on the touchline waves his team off toward the tunnel (left). */
const Fury: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ma = wf('fury', 'manager'), ca = wf('fury', 'call'), of = wf('fury', 'off');
  const mgr = f > ma - 4;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!mgr && (
        <Cam d={d} from={1.1} to={1.16} origin="50% 70%">
          <Stadium f={f + 150} warm={1.0} flash />
          <Figure x={540} y={1640} s={1.4} dir={1} pose={poses.stand(f)} outfit={{kind: 'kit', top: '#111', trim: '#111', bottom: '#111', socks: '#111', shoes: '#111'}} look={{skin: '#efc6a2', hair: 'bald', hairColor: '#222', rim: '#ffd27a'}} face={{expression: 'worry'}} ambient={0.85} glow={GLOW} label="REFEREE" labelO={1} />
          {[200, 360, 720, 880].map((x, k) => <Figure key={k} x={x} y={1660 + (k % 2) * 30} s={1.3} dir={x < 540 ? 1 : -1} pose={poses.point(lerp(f, [k * 3, k * 3 + 10], [0, 1]))} outfit={AWAY} look={{skin: k % 2 ? '#e3b48a' : '#efc6a2', hair: (['short', 'curly', 'buzz', 'swept'] as const)[k], hairColor: '#3a2614', rim: '#ffd27a'}} face={{expression: 'shock'}} ambient={0.8} glow={GLOW} />)}
        </Cam>
      )}
      {mgr && (
        <Cam d={d} from={1.0} to={1.08} origin="40% 60%">
          <Stadium f={f + 150} warm={0.9} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <path d="M0 980 L260 980 L260 1340 L0 1400 Z" fill="#050407" />
            <path d="M0 980 L260 980 L260 1000 L0 1000 Z" fill={C.gold} opacity={0.6} />
          </svg>
          <Label text="TUNNEL" x={30} y={1030} color={C.gold} inF={ma} f={f} size={44} />
          <Figure x={600} y={1780} s={2.1} dir={-1} pose={wave(f)} outfit={COAT2} look={RIVAL} face={{expression: 'shock', to: 'determined', t: 0.5}} ambient={0.9} glow={GLOW} shadow={false} />
          <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [of - 6, of], [0, 0.9])}}>
            <path d="M560 760 Q400 700 300 900" stroke={C.red} strokeWidth={10} strokeDasharray="24 16" fill="none" />
            <path d="M300 900 l2 -48 l34 30 Z" fill={C.red} />
          </svg>
        </Cam>
      )}
      <Label text="SHEFFIELD UNITED'S MANAGER" x={70} y={180} color={C.gold} inF={ma - 3} f={f} size={48} />
      {mgr && <Stamp text="OFF THE PITCH" x={110} y={300} inF={ca - 2} f={f} color={C.red} size={130} rot={-3} box />}
      {!mgr && <Stamp text="FURY" x={300} y={360} inF={-6} f={f} color={C.red} size={190} rot={-4} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Signature decision: close on the boss, then he holds the ball out to the rival manager. PLAY IT AGAIN. */
const Offer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const of = wf('offer', 'offer'), pl = wf('offer', 'play'), ag = wf('offer', 'again');
  const two = f > of + 4;
  const reach = lerp(f, [of + 4, pl + 6], [0.3, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#0d0710'}}>
      {!two && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 45%">
          <Stadium f={f + 200} warm={0.9} />
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.42)'}} />
          <KeyLight cx={540} cy={900} r={660} color="255,214,170" strength={0.5} />
          <Face x={540} y={900} size={720} expression="calm" to="determined" t={lerp(f, [0, of], [0, 1])} gaze={[0.6, 0.1]} hair="short" skin={BOSS.skin} hairColor={BOSS.hairColor} rim="#ffd27a" shirt={COAT.top} />
        </Cam>
      )}
      {two && (
        <Cam d={d} from={1.06} to={1.0} origin="50% 65%">
          <Stadium f={f + 200} warm={1.2} />
          <KeyLight cx={540} cy={1200} r={700} color="255,214,170" strength={0.45} />
          <Figure x={330} y={1900} s={1.9} dir={1} pose={offer(reach)} outfit={COAT} look={BOSS} face={{expression: 'calm', gaze: [1, 0]}} ambient={0.95} glow={GLOW} shadow={false} />
          <Figure x={850} y={1900} s={1.9} dir={-1} pose={offer(lerp(f, [pl, ag + 6], [0, 0.8]))} outfit={COAT2} look={RIVAL} face={{expression: 'shock', to: 'relief', t: lerp(f, [pl, ag + 4], [0, 1]), gaze: [1, 0]}} ambient={0.9} glow={GLOW} shadow={false} />
          <Ball x={lerp(reach, [0, 1], [430, 590])} y={lerp(reach, [0, 1], [1290, 1250])} r={56} ring={0.95} spin={f} />
        </Cam>
      )}
      <Label text="AFTER THE FINAL WHISTLE" x={70} y={180} color={C.gold} inF={-4} f={f} size={50} />
      {two && <Stamp text="PLAY IT AGAIN" x={110} y={280} inF={pl - 2} f={f} color="#fff" size={150} rot={-3} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** The FA agrees: the 2–1 is struck out; WIPED OUT stamp. */
const Void: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fa = wf('void', 'fa'), ag = wf('void', 'agrees'), wi = wf('void', 'wiped');
  return (
    <AbsoluteFill style={{background: '#0a0709'}}>
      <Hit f={f} at={wi} amp={12} zoom={0.05}>
        <Cam d={d} from={1.12} to={1.0} origin="50% 40%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><radialGradient id="vspot" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#2a1a20" /><stop offset="100%" stopColor="#060405" /></radialGradient></defs>
            <rect width={W} height={H} fill="url(#vspot)" />
          </svg>
          <Board a="2" b="1" sub="13 FEB 1999" f={f} y={760} fs={130} strike={lerp(f, [wi - 2, wi + 6], [0, 1])} />
        </Cam>
      </Hit>
      <Label text="THE FA" x={70} y={200} color={C.gold} inF={fa - 4} f={f} size={70} />
      <Stamp text="AGREES" x={70} y={290} inF={ag - 2} f={f} color="#fff" size={150} rot={-2} />
      <Stamp text="WIPED OUT" x={200} y={1180} inF={wi} f={f} color={C.red} size={170} rot={-5} box />
      <Flash f={f} at={wi} color="#ff9a8a" peak={0.3} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Calendar: 13 FEB flips through to 23 FEB 1999; kick-off again. */
const Replay: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const te = wf('replay', 'ten'), fe = wf('replay', 'february'), pl = wf('replay', 'play');
  const day = Math.min(23, 13 + Math.max(0, Math.floor(lerp(f, [te, fe + 6], [0, 10.99], (x) => x))));
  const kick = f > pl - 6;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!kick && (
        <Cam d={d} from={1.0} to={1.08}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #2a1a22, #060405 70%)'}} />
          <div style={{position: 'absolute', left: 290, top: 640, width: 500, height: 560, background: C.paper, borderRadius: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.7)', overflow: 'hidden', rotate: `${Math.sin(f / 10) * 1.5}deg`}}>
            <div style={{height: 120, background: C.crim, color: '#fff', fontFamily: 'Bebas', fontSize: 92, textAlign: 'center', lineHeight: '130px', letterSpacing: 6}}>FEB 1999</div>
            <div key={day} style={{fontFamily: 'Bebas', fontSize: 360, color: C.ink, textAlign: 'center', lineHeight: '420px', translate: `0px ${lerp(f % 3, [0, 2], [-12, 0])}px`}}>{day}</div>
          </div>
        </Cam>
      )}
      {kick && (
        <Cam d={d} from={1.1} to={1.0} origin="50% 75%">
          <Stadium f={f + 300} warm={1.3} flash />
          <Figure x={420} y={1640} s={1.45} dir={1} pose={poses.kick(lerp(f, [pl - 2, pl + 10], [0, 1]))} outfit={HOME} look={WINGER} face={{expression: 'determined'}} ambient={0.9} glow={GLOW} />
          <Figure x={780} y={1620} s={1.3} dir={-1} pose={poses.stand(f)} outfit={AWAY} look={{skin: '#efc6a2', hair: 'short', hairColor: '#3a2614', rim: '#ffd27a'}} face={{expression: 'determined'}} ambient={0.85} glow={GLOW} />
          <Ball x={lerp(f, [pl + 2, pl + 14], [560, 760])} y={1630} r={26} ring={0.8} spin={f * 6} />
        </Cam>
      )}
      <Label text="10 DAYS LATER" x={70} y={190} color={C.gold} inF={te - 3} f={f} size={62} />
      {kick && <Stamp text="THE REPLAY" x={70} y={280} inF={pl - 6} f={f} color="#fff" size={150} rot={-2} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Payoff: the replay board ticks 1–0, 2–0, 2–1 → full time; arms up. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ar = wf('payoff', 'arsenal'), sa = wf('payoff', 'same'), tw = wf('payoff', 'twoone');
  const step = f < ar + 4 ? 0 : f < ar + 14 ? 1 : f < sa ? 2 : 3;
  const sc = [['0', '0'], ['1', '0'], ['2', '0'], ['2', '1']][step];
  const fin = f > tw - 4;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={freeze(f, tw, 14)}>
        <Hit f={f} at={tw} amp={14} zoom={0.07}>
          <Cam d={d} from={1.04} to={1.12} origin="50% 70%">
            <Stadium f={f + 360} warm={1.4} flash={fin} />
            {[250, 540, 830].map((x, k) => <Figure key={k} x={x} y={1680 + (k === 1 ? 30 : 0)} s={k === 1 ? 1.5 : 1.2} dir={k === 2 ? -1 : 1} pose={fin ? poses.armsUp(f, k) : poses.run(f / 2.6 + k, 0.5)} outfit={HOME} look={[WINGER, KANU, THROWER][k]} face={{expression: fin ? 'joy' : 'determined'}} ambient={0.9} glow={GLOW} />)}
            {fin && <Particles n={80} color="#ffffff" seed="conf" speed={2.2} size={[5, 10]} dir={[0.1, 1.6]} area={[0, 0, W, 1500]} />}
          </Cam>
        </Hit>
      </AbsoluteFill>
      <Flash f={f} at={tw} color="#fff2cc" peak={0.45} />
      <Board a={sc[0]} b={sc[1]} sub={fin ? '23 FEB 1999 · FULL TIME' : 'THE REPLAY'} f={f} y={190} fs={96} glow={fin ? 1 : 0} />
      <Stamp text="SAME SCORE" x={160} y={480} inF={sa - 2} f={f} color={C.gold} size={170} rot={-4} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Loop: split screen, two identical boards: 13 FEB (struck) and 23 FEB (gold). Then hard back to the frame-0 boss with the ball. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const on = wf('loop', 'only'), no = wf('loop', 'nobody'), ba = wf('loop', 'back');
  const back = f > ba + 2;
  return (
    <AbsoluteFill style={{background: '#0a0709'}}>
      {!back && (
        <Cam d={d} from={1.0} to={1.08}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #261820, #060405 75%)'}} />
          <Board h="" aw="" a="2" b="1" sub="13 FEB · WIPED" subColor={C.red} f={f} y={560} fs={170} strike={1} />
          <Board h="" aw="" a="2" b="1" sub="23 FEB · STANDS" f={f} y={1020} fs={170} glow={lerp(f, [on, on + 8], [0, 1])} />
        </Cam>
      )}
      {back && (
        <Cam d={d} from={1.04} to={1.1} origin="55% 60%">
          <Stadium f={f} warm={1.35} />
          <KeyLight cx={600} cy={1150} r={780} color="255,214,170" strength={0.55} />
          <BossWithBall f={f} reach={0.55} />
        </Cam>
      )}
      <Stamp text="SAME SCORE" x={70} y={190} inF={-4} f={f} color={C.gold} size={150} rot={-2} />
      {!back && <Label text="THIS TIME, NOBODY GAVE IT BACK" x={60} y={1450} color="#fff" inF={no - 3} f={f} size={50} />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'two-one.': '2–1.', 'one-all': '1–1', 'nineteen': '1999', 'ninety-nine,': '', 'ten': '10', 'fifth-round': '5th-round'};
export const WenVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, cost: Cost, kickout: Kickout, throw: Throw, kanu: Kanu, goal: Goal, fury: Fury, offer: Offer, void: Void, replay: Replay, payoff: Payoff, loop: Loop}} cuts={['cost', 'goal', 'offer', 'void', 'payoff']} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1630} active="#ffffff" inactive="#8a8a8a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['wenger', 'back', 'risked', 'purpose', 'kanu', 'debut', 'custom', 'overmars', 'off', 'again', 'wiped', 'same']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
export const wenFrames = Math.ceil((timing.duration + 0.5) * FPS);
