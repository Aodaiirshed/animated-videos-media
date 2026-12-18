import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, poses, mixPose, Pose} from './v5/Cast';
import {Face} from './v5/Face';
import {HookTitle} from './v5/Hook';
import {Hit, Flash, KeyLight, freeze} from './v5/fx';
import T from '../public/audio/Lehm_scenes.json';

/* ---------- Lehmann's note: Germany v Argentina, World Cup QF, Berlin, 30 Jun 2006 → charity sale, Dec 2006 ----------
 Identity: generic tints only. No crests, no real kit designs. Keeper = Lehmann (no. 1 is true for 2006). GER = white/black,
 ARG = plain sky-blue (no stripes). Key colour of this video: pencil-paper cream + emerald floodlight; red = "not on the note". */
const timing = T as unknown as Timing;
const C = {bg: '#06080a', gold: '#d4a017', paper: '#efe6cf', red: '#e0392f', ink: '#151210', pencil: '#4a4a52', em: '#1f9d63'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const GK = {kind: 'kit' as const, top: '#3e4a3f', trim: '#c9d2c0', bottom: '#1b1f1c', socks: '#e8e8e8', shoes: '#111', number: '1'};
const GKLOOK = {skin: '#efc6a2', hair: 'short' as const, hairColor: '#8a6a3a', rim: '#ffd27a'};
const GER = {kind: 'kit' as const, top: '#f2f2f2', trim: '#111', bottom: '#151515', socks: '#f2f2f2', shoes: '#111'};
const ARG = {kind: 'kit' as const, top: '#7fb8e6', trim: '#fff', bottom: '#14203a', socks: '#f2f2f2', shoes: '#111'};
const COACH = {kind: 'hoodie' as const, top: '#20242c', bottom: '#15181e', shoes: '#ddd'};
const GLOW = 'rgba(255,214,120,0.42)';
const NAMES = ['RIQUELME', 'CRESPO', 'HEINZE', 'AYALA', 'MESSI', 'AIMAR', 'RODRÍGUEZ'];

/* ---------- sets ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number; tint?: string}> = ({f, flash = false, warm = 1, tint = '#0f5a35'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#03060c" /><stop offset="100%" stopColor="#1a2b44" /></linearGradient>
      <radialGradient id="lflood"><stop offset="0%" stopColor="#fff6dc" /><stop offset="40%" stopColor="#ffe9a8" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient>
      <linearGradient id="lpitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={tint} /><stop offset="100%" stopColor="#06210f" /></linearGradient>
      <linearGradient id="lbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.24} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#lsky)" />
    {[150, 930].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 140 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#lbeam)" opacity={0.7 * warm} />
        <circle cx={x} cy={140} r={240} fill="url(#lflood)" opacity={0.55 * warm} />
        <rect x={x - 60} y={115} width={120} height={50} fill="#fffbe8" rx={6} />
      </g>
    ))}
    <path d="M0 640 L1080 640 L1080 960 L0 960 Z" fill="#0c1626" />
    {new Array(260).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('cx' + i) * 20, y = 665 + Math.floor(i / 29) * 32 + random('cy' + i) * 10;
      const fl = flash && random('fl' + i + Math.floor(f / 3)) > 0.96;
      return <circle key={i} cx={x} cy={y + Math.sin(f / 5 + i) * (flash ? 4 : 1)} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#2a3b58' : '#8a7440'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 960 L1280 960 L1080 1920 L0 1920 Z" fill="url(#lpitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 960 L${-400 + i * 380} 1920`} stroke="#13723b" strokeWidth={60} opacity={0.22} />)}
  </svg>
);

/** Goal seen from the front (behind the keeper's back is the net). */
const GoalFront: React.FC<{top?: number; base?: number; f: number; ripple?: number}> = ({top = 560, base = 1700, f, ripple = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {[...Array(16)].map((_, i) => <line key={'v' + i} x1={60 + i * 64 + Math.sin(f / 2 + i) * 8 * ripple} y1={top} x2={60 + i * 64} y2={base} stroke="#fff" strokeWidth={2} opacity={0.22} />)}
    {[...Array(12)].map((_, i) => <line key={'h' + i} x1={40} y1={top + i * 96 + Math.sin(f / 2 + i) * 8 * ripple} x2={1040} y2={top + i * 96} stroke="#fff" strokeWidth={2} opacity={0.22} />)}
    <path d={`M30 ${base} L30 ${top} L1050 ${top} L1050 ${base}`} stroke="#f6f6f6" strokeWidth={26} fill="none" />
  </svg>
);

/** Side-on goal (keeper's goal on the right). */
const GoalSide: React.FC<{x: number; f: number; ripple?: number}> = ({x, f, ripple = 0}) => {
  const w = 230, top = 1060, base = 1600;
  const wob = (i: number) => Math.sin(f * 1.3 + i) * 10 * ripple;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {[...Array(9)].map((_, i) => <line key={i} x1={x + i * w / 8 + wob(i)} y1={top + 20} x2={x + (i * w / 8) * 0.9 + wob(i + 2)} y2={base} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
      {[...Array(7)].map((_, i) => <line key={'h' + i} x1={x} y1={top + 20 + i * 80} x2={x + w} y2={top + 20 + i * 80 + wob(i)} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
      <path d={`M${x + w} ${base} L${x + w} ${top} L${x} ${top}`} stroke="#f4f4f4" strokeWidth={12} fill="none" />
      <line x1={x} y1={top} x2={x} y2={base} stroke="#f4f4f4" strokeWidth={14} />
    </svg>
  );
};

const Ball: React.FC<{x: number; y: number; r?: number; glow?: string}> = ({x, y, r = 22, glow}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <circle cx={x} cy={y} r={r} fill="#fff" style={{filter: `drop-shadow(0 0 ${glow ? 30 : 8}px ${glow ?? 'rgba(255,255,255,0.6)'})`}} />
    <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
  </svg>
);

/** Desk under a hanging lamp. */
const Desk: React.FC<{lamp?: number}> = ({lamp = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id="dlamp" cx="50%" cy="60%" r="60%"><stop offset="0%" stopColor="#ffe3a0" stopOpacity={0.5 * lamp} /><stop offset="100%" stopColor="#ffe3a0" stopOpacity={0} /></radialGradient>
      <linearGradient id="dwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3a2414" /><stop offset="100%" stopColor="#140b05" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="#0a0908" />
    <path d="M0 900 L1080 900 L1080 1920 L0 1920 Z" fill="url(#dwood)" />
    {[...Array(8)].map((_, i) => <path key={i} d={`M0 ${940 + i * 130} Q540 ${930 + i * 130 + 20} 1080 ${940 + i * 130}`} stroke="#0d0704" strokeWidth={4} fill="none" opacity={0.6} />)}
    <rect width={W} height={H} fill="url(#dlamp)" />
  </svg>
);

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, whiteSpace: 'nowrap', rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.45)' : 'none'}}>{text}</div>
);
const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number}> = ({text, x, y, color, inF, f, size = 60}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 5, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [-30, 0])}px 0px`, textShadow: '0 3px 14px #000', whiteSpace: 'nowrap'}}>{text}</div>
);
const Board: React.FC<{h: string; aw: string; a: string; b: string; sub: string; f: number; y?: number; fs?: number; subColor?: string}> = ({h, aw, a, b, sub, f, y = 210, fs = 92, subColor = C.gold}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center'}}>
    <div style={{background: 'rgba(4,5,8,0.9)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
      <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center', color: '#fff'}}>
        <span>{h}</span><span style={{color: C.gold, minWidth: 130}}>{a}–{b}</span><span>{aw}</span>
      </div>
      <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 6, color: subColor, marginTop: 4}}>{sub}</div>
    </div>
  </div>
);

/** The pencil note. Names only (as reported), everything else is illegible scribble. write: 0..1 how much is written; scan: index of the line being searched; miss: show the empty CAMBIASSO check. */
const Note: React.FC<{x: number; y: number; w?: number; rot?: number; write?: number; hi?: number; scan?: number; miss?: number; smudge?: number; s?: number; f: number}> = ({x, y, w = 560, rot = -4, write = 1, hi = -1, scan = -1, miss = 0, smudge = 0, s = 1, f}) => {
  const lh = 74;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, rotate: `${rot}deg`, scale: String(s), transformOrigin: '50% 50%', background: C.paper, boxShadow: '0 40px 80px rgba(0,0,0,0.65), inset 0 0 60px rgba(120,100,60,0.25)', padding: '26px 30px 30px', borderRadius: 6}}>
      <svg width={w - 60} height={NAMES.length * lh + 10} style={{position: 'absolute', left: 30, top: 26, opacity: 0.25}}>
        {NAMES.map((_, i) => <line key={i} x1={0} x2={w} y1={(i + 1) * lh - 6} y2={(i + 1) * lh - 6} stroke="#7aa0c8" strokeWidth={2} />)}
      </svg>
      {NAMES.map((n, i) => {
        const vis = interpolate(write * NAMES.length, [i, i + 1], [0, 1], clamp);
        const isHi = hi === i, isScan = scan === i;
        return (
          <div key={n} style={{position: 'relative', height: lh, display: 'flex', alignItems: 'center', gap: 22, background: isScan ? 'rgba(212,160,23,0.35)' : isHi ? 'rgba(212,160,23,0.45)' : 'transparent', borderRadius: 6, padding: '0 8px'}}>
            <span style={{fontFamily: 'Garamond', fontStyle: 'italic', fontWeight: 600, fontSize: 52, color: isHi ? C.ink : C.pencil, clipPath: `inset(0 ${(1 - vis) * 100}% 0 0)`, filter: smudge ? `blur(${smudge * 1.6}px)` : undefined, letterSpacing: 1}}>{n}</span>
            <svg width={190} height={40} style={{clipPath: `inset(0 ${(1 - vis) * 100}% 0 0)`, filter: smudge ? `blur(${smudge * 2.4}px)` : undefined}}>
              <path d={`M4 24 q 14 -${10 + (i % 3) * 4} 28 0 t 28 0 t 28 ${i % 2 ? -6 : 6} t 28 0 M130 ${12 + (i % 2) * 14} l 46 ${i % 2 ? 4 : -4}`} stroke={C.pencil} strokeWidth={4} fill="none" strokeLinecap="round" />
            </svg>
          </div>
        );
      })}
      {smudge > 0 && [...Array(6)].map((_, i) => <div key={i} style={{position: 'absolute', left: 40 + random('sm' + i) * (w - 140), top: 40 + random('smy' + i) * NAMES.length * lh * 0.9, width: 80 + random('smw' + i) * 70, height: 50, borderRadius: '50%', background: 'rgba(90,80,70,0.25)', filter: 'blur(10px)', opacity: smudge}} />)}
      {miss > 0 && (
        <div style={{position: 'relative', height: lh, display: 'flex', alignItems: 'center', gap: 18, padding: '0 8px', opacity: miss, border: `5px dashed ${C.red}`, borderRadius: 8, marginTop: 6}}>
          <span style={{fontFamily: 'Bebas', fontSize: 56, color: C.red, letterSpacing: 2}}>CAMBIASSO?</span>
          <svg width={60} height={60}><path d="M10 10 L50 50 M50 10 L10 50" stroke={C.red} strokeWidth={10} strokeLinecap="round" /></svg>
        </div>
      )}
    </div>
  );
};

/** Pose: crouched, near hand reaching to the sock (pulling the note). */
const reach = (t: number): Pose => ({lean: 30 + 6 * t, hips: [40, 22], knees: [70, 48], sh: [-8 - 6 * t, 12], el: [-60 + 30 * t, 10], head: 16});
const diveL = (t: number): Pose => ({lean: 8, hips: [interpolate(t, [0, 1], [8, -20], clamp), interpolate(t, [0, 1], [-8, 30], clamp)], knees: [12, 20], sh: [interpolate(t, [0, 1], [30, 175], clamp), interpolate(t, [0, 1], [-30, -165], clamp)], el: [6, -6], head: -6});
const ready = (f: number): Pose => ({lean: 14 + Math.sin(f / 4) * 3, hips: [30, -30], knees: [40, 40], sh: [50, -50], el: [30, -30], head: 4});

/* ---------- scenes ---------- */

/** 0 s: floodlit goalmouth, the keeper crouched, the note already sliding out of his sock. LEHMANN'S SECRET at frame 0. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const se = wf('hook', 'secret'), so = wf('hook', 'sock');
  const pull = lerp(f, [0, so + 6], [0.15, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#08120c'}}>
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Cam d={d} from={1.06} to={1.16} origin="45% 80%">
          <Stadium f={f} warm={1.3} />
          <GoalFront f={f} top={560} base={1560} />
          <KeyLight cx={520} cy={1300} r={760} color="255,226,170" strength={0.55} />
          <Figure x={600} y={1900} s={2.05} dir={-1} pose={reach(pull)} outfit={GK} look={GKLOOK} face={{expression: 'determined', gaze: [-0.4, 0.9]}} ambient={0.95} glow={GLOW} shadow={false} />
          {/* the note sliding up out of the sock (near leg, mid-shin) */}
          <div style={{position: 'absolute', left: 300, top: lerp(pull, [0, 1], [1700, 1500]), width: 150, height: 110, background: C.paper, rotate: `${lerp(pull, [0, 1], [-20, -8])}deg`, boxShadow: '0 0 40px rgba(255,236,190,0.9)', borderRadius: 4}}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{height: 4, width: 90 + (i % 2) * 30, background: C.pencil, margin: '16px 0 0 16px', opacity: 0.6}} />)}
          </div>
          <Particles n={30} color="#fff2cc" seed="h0" speed={0.6} size={[2, 5]} opacity={0.5} />
        </Cam>
      </Hit>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 26%, rgba(0,0,0,0) 36%)'}} />
      <HookTitle words={["LEHMANN'S", 'SECRET']} f={f} at={0} y={230} size={176} accentWords={[1]} accent={C.gold} font="Bebas" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontFamily: 'Oswald', fontWeight: 600, fontSize: 64, letterSpacing: 8, color: '#fff', opacity: lerp(f, [se, se + 6], [0, 1]), textShadow: '0 3px 14px #000'}}>IN HIS SOCK</div>
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/** The scrap, lit like an auction lot; a counter races to €1,000,000; gavel. */
const Million: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mo = wf('million', 'months'), so = wf('million', 'sold'), mi = wf('million', 'million');
  const v = Math.round(lerp(f, [so - 2, mi + 8], [0, 1000000], inOut) / 1000) * 1000;
  const gav = lerp(f, [mi - 6, mi, mi + 8], [-50, 8, -10]);
  return (
    <AbsoluteFill style={{background: '#0b0708'}}>
      <Cam d={d} from={1.0} to={1.08}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="spot" cx="50%" cy="55%" r="50%"><stop offset="0%" stopColor="#7a1a22" /><stop offset="100%" stopColor="#120608" /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#spot)" />
          <path d="M540 0 L180 1500 L900 1500 Z" fill="#fff2cc" opacity={0.1} />
          <ellipse cx={540} cy={1520} rx={380} ry={60} fill="#000" opacity={0.5} />
        </svg>
        <Note x={260} y={720} w={560} rot={lerp(f, [0, d], [-8, -3])} write={1} f={f} s={0.95} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(860 1360) rotate(${gav})`}>
            <rect x={-20} y={0} width={40} height={250} rx={12} fill="#5a3418" />
            <rect x={-90} y={-60} width={180} height={80} rx={18} fill="#7a4a24" stroke="#ffd27a" strokeWidth={3} />
          </g>
        </svg>
      </Cam>
      <Flash f={f} at={mi} color="#fff2cc" peak={0.35} />
      <Label text="MONTHS LATER" x={70} y={190} color={C.gold} inF={mo - 3} f={f} size={62} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: 'Bebas', fontSize: 190, color: '#fff', letterSpacing: 4, textShadow: '0 10px 40px #000', opacity: lerp(f, [so - 4, so], [0, 1]), scale: String(lerp(f, [mi, mi + 4, mi + 12], [1, 1.12, 1]))}}>€{v.toLocaleString('en-US')}</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Berlin, 2006: board 1–1 after extra time flips to PENALTIES; the ball on the spot, Argentina and Germany walk up. */
const Berlin: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ar = wf('berlin', 'argentina'), dr = wf('berlin', 'drag'), ho = wf('berlin', 'hosts'), pe = wf('berlin', 'penalties');
  const pens = f > pe - 2;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[40, -20]} origin="50% 75%">
        <Stadium f={f} warm={1.1} flash={pens} />
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [ar - 4, ar + 6], [0, 1])}}>
          <Figure x={330} y={1640} s={1.35} dir={1} pose={poses.walk(f, 0.4)} outfit={ARG} look={{skin: '#d9a87e', hair: 'curly', hairColor: '#1d140c', rim: '#ffd27a'}} face={{expression: 'determined'}} ambient={0.8} glow={GLOW} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [ho - 4, ho + 6], [0, 1])}}>
          <Figure x={760} y={1660} s={1.35} dir={-1} pose={poses.walk(f + 9, 0.4)} outfit={GER} look={{skin: '#efc6a2', hair: 'buzz', hairColor: '#4a3420', rim: '#ffd27a'}} face={{expression: 'worry'}} ambient={0.8} glow={GLOW} />
        </div>
        <Ball x={545} y={1500} r={24} glow={pens ? '#d4a017' : undefined} />
      </Cam>
      <Label text="WORLD CUP 2006 · BERLIN" x={70} y={170} color={C.gold} inF={-6} f={f} size={58} />
      <Board h="GERMANY" aw="ARGENTINA" a="1" b="1" sub={pens ? 'PENALTIES' : 'AFTER EXTRA TIME'} subColor={pens ? C.red : C.gold} f={f} y={260} fs={86} />
      <Stamp text="PENALTIES" x={180} y={590} inF={pe - 1} f={f} color={C.red} size={150} rot={-3} box />
      <Stamp text="QUARTER-FINAL" x={70} y={470} inF={dr - 2} f={f} color="#fff" size={70} />
      <div style={{position: 'absolute', inset: 0, opacity: f > pe - 1 ? 0 : 1}} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Köpke at a desk: the pencil writes seven names down a slip; arrows scribbled beside each. */
const NoteScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const go = wf('note', 'goalkeeping'), ko = wf('note', 'köpke'), pe = wf('note', 'pencilled'), sh = wf('note', 'shoot');
  const write = lerp(f, [pe - 8, sh + 18], [0, 0.72], (x) => x);
  const px = 190 + ((write * 7) % 1) * 300, py = 930 + Math.floor(write * 7) * 74;
  return (
    <AbsoluteFill style={{background: '#0a0908'}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -40]} origin="50% 55%">
        <Desk />
        <Figure x={900} y={1560} s={1.75} dir={-1} pose={{lean: 30, hips: [60, 50], knees: [90, 85], sh: [70, 40], el: [70, 60], head: 18}} outfit={COACH} look={{skin: '#efc6a2', hair: 'short', hairColor: '#6a5030', rim: '#ffd27a'}} face={{expression: 'determined', gaze: [-0.8, 0.7]}} ambient={0.7} glow={GLOW} shadow={false} />
        <Note x={60} y={860} w={540} rot={-3} write={write} f={f} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${px} ${py}) rotate(30)`}>
            <rect x={-10} y={-260} width={22} height={260} fill="#e8b830" stroke="#222" strokeWidth={2} />
            <path d="M-10 0 L1 34 L12 0 Z" fill="#e9cfa0" /><path d="M-3 22 L1 34 L5 22 Z" fill="#333" />
          </g>
        </svg>
      </Cam>
      <Label text="GOALKEEPING COACH" x={70} y={180} color={C.gold} inF={go - 3} f={f} size={56} />
      <Stamp text="ANDREAS KÖPKE" x={70} y={260} inF={ko - 3} f={f} color="#fff" size={124} rot={-2} />
      <Stamp text="IN PENCIL" x={560} y={430} inF={pe - 1} f={f} color={C.gold} size={96} rot={4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Seven names tick up; MESSI highlights; cut to an empty-handed sub on the bench: NEVER CAME ON. */
const Messi: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const se = wf('messi', 'seven'), me = wf('messi', 'messis'), ne = wf('messi', 'never');
  const n = Math.min(7, Math.max(0, Math.floor(lerp(f, [se - 4, se + 14], [0, 7.99], (x) => x))));
  const bench = f > ne - 6;
  return (
    <AbsoluteFill style={{background: '#0a0908'}}>
      {!bench && (
        <Cam d={d} from={1.15} to={1.3} y={[0, -60]} origin="40% 60%">
          <Desk lamp={1.2} />
          <Note x={250} y={700} w={580} rot={-2} write={1} hi={f > me - 3 ? 4 : -1} f={f} />
        </Cam>
      )}
      {bench && (
        <Cam d={d} from={1.08} to={1.0} origin="50% 70%">
          <Stadium f={f} warm={0.9} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <path d="M40 1180 Q540 1050 1040 1180 L1040 1260 L40 1260 Z" fill="#1c2633" stroke="#8fb0d0" strokeWidth={4} opacity={0.95} />
            <rect x={60} y={1430} width={960} height={34} rx={10} fill="#2a2f38" />
          </svg>
          {[200, 860].map((x, k) => <Figure key={k} x={x} y={1640} s={1.1} dir={k ? -1 : 1} pose={{lean: 4, hips: [80, 80], knees: [95, 95], sh: [20, 10], el: [40, 30], head: 6}} outfit={{...ARG, kind: 'hoodie', top: '#2a3a56'}} look={{skin: '#d9a87e', hair: k ? 'short' : 'curly', hairColor: '#1d140c', rim: '#ffd27a'}} face={{expression: 'calm'}} ambient={0.7} glow={GLOW} />)}
          <Figure x={530} y={1640} s={1.25} dir={1} pose={{lean: 10, hips: [80, 80], knees: [95, 95], sh: [30, 20], el: [60, 50], head: 10}} outfit={{...ARG, kind: 'hoodie', top: '#2a3a56'}} look={{skin: '#e3b48a', hair: 'short', hairColor: '#3a2614', rim: '#ffd27a'}} face={{expression: 'sad', gaze: [0.6, -0.2]}} ambient={0.85} glow="rgba(212,160,23,0.7)" />
        </Cam>
      )}
      <Stamp text={`${n} NAMES`} x={70} y={190} inF={se - 3} f={f} color="#fff" size={150} rot={-2} />
      {!bench && <Stamp text="EVEN MESSI" x={500} y={420} inF={me - 4} f={f} color={C.gold} size={110} rot={4} box />}
      {bench && <Stamp text="NEVER CAME ON" x={110} y={420} inF={ne - 3} f={f} color={C.red} size={120} rot={-3} box />}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Goal line: the keeper pulls the note from his sock and reads it; close on the sweat-smudged pencil. */
const Sock: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('sock', 'before'), pu = wf('sock', 'pulls'), pe = wf('sock', 'pencil'), sm = wf('sock', 'smudged');
  const close = f > pe - 4;
  const p = lerp(f, [pu - 10, pu + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!close && (
        <Cam d={d} from={1.0} to={1.12} origin="50% 80%">
          <Stadium f={f} warm={1.2} />
          <GoalFront f={f} top={700} base={1680} />
          <KeyLight cx={540} cy={1350} r={700} color="255,226,170" strength={0.4} />
          <Figure x={560} y={1800} s={1.7} dir={1} pose={mixPose(reach(1), {lean: 4, hips: [4, -4], knees: [8, 8], sh: [60, -6], el: [80, 20], head: 22}, p)} outfit={GK} look={GKLOOK} face={{expression: 'determined', gaze: [0.5, 0.9]}} ambient={0.95} glow={GLOW} shadow={false} />
          <div style={{position: 'absolute', left: lerp(p, [0, 1], [610, 690]), top: lerp(p, [0, 1], [1560, 1140]), width: 120, height: 90, background: C.paper, rotate: `${lerp(p, [0, 1], [10, -12])}deg`, boxShadow: '0 0 30px rgba(255,236,190,0.9)', borderRadius: 4}} />
        </Cam>
      )}
      {close && (
        <Cam d={d} from={1.0} to={1.06}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #2c2a22, #050505 70%)'}} />
          <Note x={230} y={640} w={620} rot={-6} write={1} smudge={lerp(f, [sm - 4, sm + 10], [0.2, 1])} s={1.12} f={f} />
          {[...Array(7)].map((_, i) => { const t = ((f + i * 9) % 40) / 40; return <div key={i} style={{position: 'absolute', left: 280 + random('dr' + i) * 520, top: 700 + t * 700, width: 16, height: 24, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: 'rgba(200,230,255,0.75)', opacity: f > sm - 4 ? 1 - t : 0}} />; })}
        </Cam>
      )}
      <Label text="BEFORE EACH KICK" x={70} y={180} color={C.gold} inF={be - 3} f={f} size={60} />
      {!close && <Stamp text="OUT OF THE SOCK" x={70} y={260} inF={pu - 2} f={f} color="#fff" size={120} rot={-2} />}
      {close && <Stamp text="SMUDGED" x={540} y={300} inF={sm - 2} f={f} color={C.red} size={130} rot={5} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** A penalty from the side: taker runs, strikes; keeper dives; SAVED. */
const Pen: React.FC<{f: number; strikeF: number; name: string; nameF: number; saveF: number; shirtTop?: string}> = ({f, strikeF, name, nameF, saveF}) => {
  const run = lerp(f, [strikeF - 26, strikeF], [0, 1]);
  const kick = lerp(f, [strikeF - 6, strikeF + 6], [0, 1]);
  const ballT = lerp(f, [strikeF, saveF], [0, 1], (x) => x);
  const dive = lerp(f, [strikeF - 2, saveF + 2], [0, 1], inOut);
  const saved = f >= saveF;
  const bx = saved ? lerp(f, [saveF, saveF + 14], [760, 520]) : lerp(ballT, [0, 1], [440, 760]);
  const by = saved ? lerp(f, [saveF, saveF + 7, saveF + 14], [1330, 1180, 1560]) : lerp(ballT, [0, 1], [1600, 1330]);
  return (
    <>
      <Stadium f={f} warm={1.2} flash={saved} />
      <GoalSide x={830} f={f} ripple={0} />
      <Figure x={lerp(run, [0, 1], [130, 360])} y={1640} s={1.35} dir={1} pose={kick > 0 ? poses.kick(kick) : poses.run(f / 2.6, 0.7)} outfit={ARG} look={{skin: '#d9a87e', hair: 'short', hairColor: '#1d140c', rim: '#ffd27a'}} face={{expression: saved ? 'shock' : 'determined'}} ambient={0.8} glow={GLOW} label={name} labelO={lerp(f, [nameF - 3, nameF + 3], [0, 1])} />
      <AbsoluteFill style={{transformOrigin: '880px 1620px', rotate: `${-80 * dive}deg`, translate: `0px ${-120 * Math.sin(dive * Math.PI)}px`}}>
        <Figure x={880} y={1620} s={1.35} dir={-1} pose={dive > 0 ? diveL(dive) : ready(f)} outfit={GK} look={GKLOOK} face={{expression: saved ? 'joy' : 'determined'}} ambient={0.9} glow={GLOW} />
      </AbsoluteFill>
      {f > strikeF - 8 && f < saveF + 16 && <Ball x={bx} y={by} r={22} glow={saved ? '#d4a017' : undefined} />}
      {f < strikeF - 6 && <Ball x={440} y={1600} r={22} />}
    </>
  );
};

const Ayala: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ro = wf('ayala', 'roberto'), sa = wf('ayala', 'saved');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Hit f={f} at={sa - 4} amp={14} zoom={0.07}>
        <Cam d={d} from={1.05} to={1.12} x={[0, -30]} origin="70% 75%">
          <Pen f={f} strikeF={sa - 10} name="AYALA" nameF={ro} saveF={sa - 4} />
        </Cam>
      </Hit>
      <Flash f={f} at={sa - 4} color="#fff" peak={0.5} />
      <Board h="GER" aw="ARG" a="1" b="0" sub="PENALTIES · ARGENTINA'S FIRST" f={f} y={170} fs={80} />
      <Stamp text="SAVED" x={300} y={470} inF={sa - 3} f={f} color={C.gold} size={200} rot={-4} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Signature: the last taker walks up; the finger runs down the note… no CAMBIASSO. */
const Cambiasso: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const es = wf('cambiasso', 'esteban'), na = wf('cambiasso', 'name'), no = wf('cambiasso', 'note');
  const scan = Math.floor(lerp(f, [na - 14, no - 2], [0, 6.99], (x) => x));
  const missing = lerp(f, [no - 4, no + 4], [0, 1]);
  const onNote = f > na - 18;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!onNote && (
        <Cam d={d} from={1.0} to={1.1} origin="30% 75%">
          <Stadium f={f} warm={1.0} />
          <Figure x={lerp(f, [0, na], [200, 380])} y={1660} s={1.6} dir={1} pose={poses.walk(f, 0.42)} outfit={ARG} look={{skin: '#e6b98f', hair: 'bald', hairColor: '#222', rim: '#ffd27a'}} face={{expression: 'determined', gaze: [1, 0]}} ambient={0.85} glow={GLOW} label="CAMBIASSO" labelO={lerp(f, [es - 3, es + 3], [0, 1])} />
          <Ball x={700} y={1640} r={26} />
        </Cam>
      )}
      {onNote && (
        <Cam d={d} from={1.0} to={1.08} origin="50% 60%">
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #2c2a22, #050505 72%)'}} />
          <Note x={250} y={560} w={580} rot={-3} write={1} scan={f < no - 2 ? scan : -1} miss={missing} smudge={0.3} f={f} />
        </Cam>
      )}
      <Label text="THE LAST TAKER" x={70} y={180} color={C.gold} inF={-4} f={f} size={56} />
      {onNote && <Stamp text="NOT ON THE NOTE" x={60} y={1360} inF={no - 1} f={f} color={C.red} size={128} rot={-3} box />}
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Close-up: Lehmann reads it anyway, then lifts his eyes to the taker. */
const Reads: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = wf('reads', 'studies'), an = wf('reads', 'anyway');
  const up = lerp(f, [an, an + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#070a08'}}>
      <Cam d={d} from={1.0} to={1.12} origin="50% 45%">
        <Stadium f={f} warm={0.8} />
        <AbsoluteFill style={{background: 'rgba(0,0,0,0.45)'}} />
        <KeyLight cx={540} cy={900} r={640} color="255,226,170" strength={0.45} />
        <Face x={540} y={860} size={680} expression="determined" to="calm" t={up * 0.4} gaze={[0, lerp(up, [0, 1], [0.9, -0.1])]} tilt={lerp(up, [0, 1], [8, 0])} hair="short" skin={GKLOOK.skin} hairColor={GKLOOK.hairColor} rim="#ffd27a" shirt={GK.top} />
        <div style={{position: 'absolute', left: 300, top: 1330, width: 420, height: 240, background: C.paper, rotate: '-6deg', boxShadow: '0 30px 60px rgba(0,0,0,0.7)', borderRadius: 6, translate: `0px ${up * 160}px`, padding: 20}}>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{height: 5, width: 200 + (i % 3) * 60, background: C.pencil, margin: '18px 0 0 6px', opacity: 0.6, filter: 'blur(1px)'}} />)}
        </div>
      </Cam>
      <Stamp text="READS IT ANYWAY" x={70} y={190} inF={st - 2} f={f} color="#fff" size={124} rot={-2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** The save, freeze-punched; 4–2; arms up. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sa = wf('payoff', 'saved'), ge = wf('payoff', 'germany'), fo = wf('payoff', 'fourtwo');
  const celeb = f > ge - 4;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {!celeb && (
        <AbsoluteFill style={freeze(f, sa, 16)}>
          <Hit f={f} at={sa} amp={16} zoom={0.08}>
            <Cam d={d} from={1.12} to={1.18} origin="75% 70%">
              <Pen f={f} strikeF={sa - 6} name="CAMBIASSO" nameF={-20} saveF={sa} />
            </Cam>
          </Hit>
        </AbsoluteFill>
      )}
      {celeb && (
        <Cam d={d} from={1.06} to={1.0}>
          <Stadium f={f} warm={1.4} flash />
          {[250, 540, 830].map((x, k) => <Figure key={k} x={x} y={1640 + (k === 1 ? 30 : 0)} s={k === 1 ? 1.5 : 1.2} dir={k === 2 ? -1 : 1} pose={poses.armsUp(f, k)} outfit={k === 1 ? GK : GER} look={k === 1 ? GKLOOK : {skin: '#efc6a2', hair: k ? 'buzz' : 'swept', hairColor: '#4a3420', rim: '#ffd27a'}} face={{expression: 'joy'}} ambient={0.9} glow={GLOW} />)}
          <Particles n={90} color="#ffffff" seed="conf" speed={2.2} size={[5, 10]} dir={[0.1, 1.6]} area={[0, 0, W, 1500]} />
        </Cam>
      )}
      <Flash f={f} at={sa} color="#fff" peak={0.6} />
      <Stamp text="SAVED" x={280} y={480} inF={sa} f={f} color={C.gold} size={210} rot={-4} box />
      {celeb && <Board h="GERMANY" aw="ARGENTINA" a="4" b="2" sub="ON PENALTIES · INTO THE SEMI-FINALS" f={f} y={190} fs={84} />}
      <Vignette strength={0.45} />
      <div style={{opacity: fo * 0}} />
    </AbsoluteFill>
  );
};

/** Charity TV appeal, Dec 2006: the slip under glass, the bid board hits €1,000,000; then a museum plaque in Bonn. */
const Auction: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const de = wf('auction', 'december'), po = wf('auction', 'power'), mi = wf('auction', 'million'), ch = wf('auction', 'childrens');
  const v = Math.round(lerp(f, [po, mi + 6], [0, 1000000], inOut) / 1000) * 1000;
  return (
    <AbsoluteFill style={{background: '#0b0608'}}>
      <Cam d={d} from={1.1} to={1.0} y={[0, 20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="tv" cx="50%" cy="58%" r="55%"><stop offset="0%" stopColor="#3a1a4a" /><stop offset="100%" stopColor="#09050c" /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#tv)" />
          {[...Array(9)].map((_, i) => <circle key={i} cx={60 + i * 120} cy={1820} r={120} fill="#000" opacity={0.6} />)}
          {[...Array(14)].map((_, i) => <circle key={'l' + i} cx={40 + i * 78} cy={120 + Math.sin(f / 6 + i) * 8} r={10} fill={i % 2 ? '#ffd27a' : '#ff8ad2'} opacity={0.8} style={{filter: 'drop-shadow(0 0 12px #ffd27a)'}} />)}
          <rect x={270} y={760} width={540} height={640} rx={12} fill="none" stroke="#cfe9ff" strokeWidth={6} opacity={0.7} />
          <rect x={270} y={760} width={540} height={640} rx={12} fill="#cfe9ff" opacity={0.06} />
        </svg>
        <Note x={300} y={790} w={480} rot={-2} write={1} s={0.82} f={f} />
      </Cam>
      <Label text="DECEMBER 2006 · TV CHARITY APPEAL" x={70} y={180} color={C.gold} inF={de - 3} f={f} size={44} />
      <Stamp text="POWER COMPANY BID" x={70} y={250} inF={po - 2} f={f} color="#fff" size={96} rot={-2} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 390, textAlign: 'center', fontFamily: 'Bebas', fontSize: 180, color: C.gold, letterSpacing: 4, textShadow: '0 10px 40px #000', opacity: lerp(f, [po - 2, po + 4], [0, 1]), scale: String(lerp(f, [mi, mi + 4, mi + 12], [1, 1.12, 1]))}}>€{v.toLocaleString('en-US')}</div>
      <Label text="FOR CHILDREN'S CHARITY" x={210} y={1480} color="#fff" inF={ch - 3} f={f} size={50} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Loop: the case in Bonn, then the list again with the empty slot, then hard back to the frame-0 sock. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fo = wf('loop', 'for'), ne = wf('loop', 'never'), be = wf('loop', 'beat');
  const back = f > be + 6;
  return (
    <AbsoluteFill style={{background: '#08080a'}}>
      {!back && (
        <Cam d={d} from={1.0} to={1.14} origin="50% 70%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="mus" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1c1d22" /><stop offset="100%" stopColor="#0a0a0c" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#mus)" />
            <path d="M540 0 L250 1300 L830 1300 Z" fill="#fff6dc" opacity={0.09} />
            <rect x={240} y={1330} width={600} height={500} fill="#15161b" stroke="#333" strokeWidth={4} />
          </svg>
          <Note x={270} y={700} w={540} rot={0} write={1} miss={lerp(f, [ne - 6, ne + 4], [0, 1])} s={0.9} f={f} />
          <div style={{position: 'absolute', left: 330, top: 1380, width: 420, padding: 16, background: '#d8d2c2', fontFamily: 'Oswald', fontSize: 30, letterSpacing: 3, color: '#222', textAlign: 'center'}}>HISTORY MUSEUM · BONN</div>
        </Cam>
      )}
      {back && (
        <Cam d={d} from={1.06} to={1.12} origin="45% 80%">
          <Stadium f={f + 200} warm={1.3} />
          <GoalFront f={f} top={560} base={1560} />
          <KeyLight cx={520} cy={1300} r={760} color="255,226,170" strength={0.55} />
          <Figure x={600} y={1900} s={2.05} dir={-1} pose={reach(0.15)} outfit={GK} look={GKLOOK} face={{expression: 'determined', gaze: [-0.4, 0.9]}} ambient={0.95} glow={GLOW} shadow={false} />
          <div style={{position: 'absolute', left: 300, top: 1700, width: 150, height: 110, background: C.paper, rotate: '-20deg', boxShadow: '0 0 40px rgba(255,236,190,0.9)', borderRadius: 4}} />
        </Cam>
      )}
      <Stamp text="€1,000,000" x={70} y={180} inF={-4} f={f} color={C.gold} size={150} rot={-2} />
      <Label text="FOR A NOTE THAT NEVER NAMED" x={70} y={360} color="#fff" inF={fo - 3} f={f} size={52} />
      <Stamp text="THE MAN HE BEAT" x={70} y={470} inF={ne + 4} f={f} color={C.red} size={140} rot={-3} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const DISPLAY: Record<string, string> = {'four-two.': '4–2.', 'köpke,': 'KÖPKE,'};
export const LehmVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, million: Million, berlin: Berlin, note: NoteScene, messi: Messi, sock: Sock, ayala: Ayala, cambiasso: Cambiasso, reads: Reads, payoff: Payoff, auction: Auction, loop: Loop}} cuts={['million', 'ayala', 'cambiasso', 'payoff', 'loop']} />
    <AbsoluteFill style={{top: 1560, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1630} active="#ffffff" inactive="#8a8a8a" maxWords={3} strip={(s) => DISPLAY[s.toLowerCase()] ?? s}
      emph={['lehmann', 'secret', 'sock', 'million', 'penalties', 'köpke', 'pencilled', 'messis', 'saved', 'cambiasso', 'isnt', 'anyway', 'beat']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.09} />
  </AbsoluteFill>
);
export const lehmFrames = Math.ceil((timing.duration + 0.5) * FPS);
