import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/nap_scenes.json';

// hm-napoleon — GUESSWHO arm (7 Dec 2026). New scenes for this story; Title/Tag/Stamp/ClueBadge/flick follow Cle.tsx.
// Red line: no bicorne, no face, no name before the reveal scene.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#c8bfae', gold: '#d8b25a', sea: '#0f2c3a', teal: '#5fb3b3', parch: '#d9bf8a', ink: '#3a2410'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [12, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; outF?: number; x?: number; y?: number; color?: string; size?: number}> = ({text, f, inF = 0, outF = 1e9, x = 70, y = 1190, color = C.ivory, size = 34}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Cinzel', fontSize: size, letterSpacing: 4, color, background: 'rgba(10,7,4,0.82)', border: `2px solid ${color}55`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]) * lerp(f, [outF, outF + 6], [1, 0]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.6)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** CLUE n/6 counter with progress pips. */
const ClueBadge: React.FC<{n: number; f: number; last?: boolean}> = ({n, f, last}) => {
  const s = lerp(f, [0, 8], [0, 1]);
  return (
    <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s}}>
      <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 66, letterSpacing: 8, color: last ? C.fire : C.amber, background: 'rgba(10,7,4,0.8)', border: `3px solid ${last ? C.fire : C.amber}`, padding: '6px 34px', scale: String(interpolate(s, [0, 1], [1.4, 1])), textShadow: '0 4px 18px #000'}}>
        {last ? 'LAST CLUE' : `CLUE ${n}/6`}
      </div>
      <div style={{display: 'flex', gap: 14, marginTop: 18}}>
        {new Array(6).fill(0).map((_, i) => (
          <div key={i} style={{width: 46, height: 10, borderRadius: 5, background: i < n ? (last ? C.fire : C.amber) : 'rgba(239,230,210,0.25)', boxShadow: i === n - 1 ? `0 0 ${10 + 6 * Math.sin(f / 4)}px ${C.amber}` : undefined}} />
        ))}
      </div>
    </div>
  );
};

const flick = (f: number, seed: string) => 0.8 + 0.2 * Math.sin(f / 2.7 + random(seed) * 6) * Math.sin(f / 4.1);

/** Generic hatless man in a long coat (back or side view, no face). */
const Man: React.FC<{x: number; y: number; s: number; rim?: number; fill?: string; id: string}> = ({x, y, s, rim = 0, fill = '#060403', id}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} filter={rim > 0 ? `url(#${id})` : undefined} fill={fill}>
    <path d="M-70 0 L-60 -230 Q-55 -290 0 -300 Q55 -290 60 -230 L70 0 L30 0 L22 -110 L-22 -110 L-30 0 Z" />
    <rect x={-16} y={-330} width={32} height={40} />
    <ellipse cx={0} cy={-370} rx={38} ry={46} />
  </g>
);
const RimDef: React.FC<{id: string; rim: number; color?: string}> = ({id, rim, color = C.fire}) => (
  <defs>
    <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="0" stdDeviation={6 + rim * 14} floodColor={color} floodOpacity={rim * 0.9} />
    </filter>
  </defs>
);

// ───────────── scenes ─────────────

/** HOOK: parchment map of North America; the Louisiana territory floods amber west of the Mississippi; the young US doubles. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dbl = wf('hook', 'doubled');
  const size = wf('hook', 'size.');
  const fill = lerp(f, [-30, dbl + 12], [0, 1], inOut);
  const two = lerp(f, [dbl, size + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.14} to={1.0} y={[40, 0]} rot={[-1.2, 0]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="hp" cx="50%" cy="50%" r="75%"><stop offset="0%" stopColor="#e4cb94" /><stop offset="70%" stopColor="#b08c52" /><stop offset="100%" stopColor="#3e2a12" /></radialGradient>
            <clipPath id="lou"><path d="M330 560 L560 540 Q600 700 590 820 Q610 960 600 1090 Q590 1170 620 1250 L470 1250 Q420 1150 360 1060 Q320 900 300 760 Z" /></clipPath>
            <linearGradient id="lfill" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#ff9a3c" /><stop offset="100%" stopColor="#e0a84a" /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="#140c06" />
          <rect x={20} y={260} width={1040} height={1400} rx={18} fill="url(#hp)" />
          {/* continent (schematic) */}
          <path d="M150 400 Q300 360 520 420 Q700 380 860 450 Q940 520 900 640 Q960 760 900 880 Q880 1000 820 1090 Q760 1180 700 1260 Q640 1300 560 1260 Q470 1270 420 1220 Q330 1150 280 1040 Q220 900 190 760 Q150 600 150 400 Z" fill="#b89660" stroke="#6a4a24" strokeWidth={5} />
          {/* gulf + ocean texture */}
          {new Array(9).fill(0).map((_, i) => <path key={i} d={`M${60 + (i % 3) * 330} ${1330 + Math.floor(i / 3) * 90} q30 -14 60 0 t60 0`} stroke="#6a5030" strokeWidth={3} fill="none" opacity={0.5} />)}
          {/* young USA east of the river */}
          <path d="M610 560 L840 520 Q900 640 880 780 Q860 920 800 1040 Q740 1130 660 1170 Q620 1100 615 960 Q620 760 610 560 Z" fill={C.ice} opacity={0.55} />
          {/* Louisiana flood */}
          <g clipPath="url(#lou)">
            <rect x={280} y={1260 - 720 * fill} width={360} height={720} fill="url(#lfill)" opacity={0.85} />
            <rect x={280} y={1250 - 720 * fill} width={360} height={14} fill="#fff1c8" opacity={0.8 * (1 - fill)} />
          </g>
          <path d="M330 560 L560 540 Q600 700 590 820 Q610 960 600 1090 Q590 1170 620 1250 L470 1250 Q420 1150 360 1060 Q320 900 300 760 Z" fill="none" stroke={C.blood} strokeWidth={6} strokeDasharray="18 10" strokeDashoffset={-f * 1.5} />
          {/* Mississippi */}
          <path d="M600 540 Q585 700 600 820 Q615 960 600 1090 Q590 1170 615 1250" fill="none" stroke="#2a5a7a" strokeWidth={8} />
          <text x={700} y={860} fontFamily="Cinzel" fontWeight={700} fontSize={40} fill="#1e3a4a" opacity={0.85}>U.S.</text>
        </svg>
        <Particles n={30} color="#e8d2a0" seed="hdust" size={[2, 5]} speed={0.5} dir={[1, -0.2]} opacity={0.5} />
      </Cam>
      <Stamp text="WHO AM I?" f={f} at={-10} x={200} y={130} size={104} rot={-5} color={C.amber} />
      <Title text="I SOLD THIS LAND" y={340} f={f} inF={-10} size={70} color={C.ivory} band />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: two, scale: String(lerp(two, [0, 1], [1.6, 1]))}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 92, color: C.amber, background: 'rgba(10,7,4,0.84)', padding: '4px 28px', textShadow: '0 0 24px rgba(255,150,60,0.5)'}}>U.S. SIZE ×2</span>
      </div>
      <Tag text="LOUISIANA · 1803" f={f} inF={-10} x={70} y={1090} color={C.amber} size={36} />
      <Tag text="$15 MILLION" f={f} inF={dbl - 4} x={720} y={1090} color={C.ivory} size={32} />
      <Tag text="MAP SCHEMATIC" f={f} inF={0} x={700} y={1650} color={C.fog} size={30} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** GUESS WHO + CLUE 1: night Mediterranean; an island rises; Genoa's banner falls, France's rises; 1768 → 1769, a window lights. */
const Clue1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c1', 'Clue');
  const isl = wf('c1', 'island');
  const fr = wf('c1', 'French');
  const yb = wf('c1', 'year');
  const rise = lerp(f, [c - 10, isl + 4], [0, 1], inOut);
  const swap = lerp(f, [fr - 6, fr + 10], [0, 1], inOut);
  const born = lerp(f, [yb - 4, yb + 8], [0, 1]);
  const yr = f < yb ? 1768 : 1769;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} origin="50% 58%" x={[0, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#05080f" /><stop offset="55%" stopColor="#1a2230" /><stop offset="70%" stopColor="#3a2a1c" /><stop offset="100%" stopColor="#06090c" /></linearGradient>
            <radialGradient id="moonG"><stop offset="0%" stopColor="#fff3d8" /><stop offset="100%" stopColor="#fff3d8" stopOpacity={0} /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#nsky)" />
          {new Array(50).fill(0).map((_, i) => <circle key={i} cx={random(`n${i}`) * W} cy={random(`m${i}`) * 900} r={1 + random(`o${i}`) * 2} fill="#fff" opacity={0.25 + 0.4 * Math.sin(f / 7 + i)} />)}
          <circle cx={820} cy={520} r={160} fill="url(#moonG)" opacity={0.5} />
          <circle cx={820} cy={520} r={54} fill="#f4ead2" />
          {/* island */}
          <g transform={`translate(540,${1240 - 170 * rise})`}>
            <path d="M-300 120 Q-260 -20 -150 -60 Q-90 -160 -20 -150 Q40 -240 110 -170 Q200 -120 230 -40 Q300 20 320 120 Z" fill="#1c1a14" stroke="#4a4030" strokeWidth={4} />
            <path d="M-60 -150 L-20 -150 L40 -240 L70 -200 Z" fill="#2a281e" />
            {/* house with window */}
            <rect x={120} y={-80} width={70} height={60} fill="#120f0a" />
            <path d="M110 -80 L155 -115 L200 -80 Z" fill="#120f0a" />
            <rect x={140} y={-64} width={24} height={24} fill="#ffcf7a" opacity={born * flick(f, 'win')} />
            <circle cx={152} cy={-52} r={90} fill="#ffb05a" opacity={0.25 * born} />
            {/* flagpole: Genoa (red cross on white) lowers, French royal white banner with gold lilies rises */}
            <rect x={-120} y={-360} width={8} height={230} fill="#2a2016" />
            <g transform={`translate(-112,${-350 + 200 * swap})`} opacity={1 - swap}>
              <rect width={130} height={86} fill="#efe6d2" />
              <rect x={52} width={26} height={86} fill={C.blood} />
              <rect y={30} width={130} height={26} fill={C.blood} />
            </g>
            <g transform={`translate(-112,${-150 - 200 * swap}) skewY(${Math.sin(f / 6) * 4})`} opacity={swap}>
              <rect width={130} height={86} fill="#f4efe2" />
              {[[30, 26], [92, 26], [61, 60]].map(([x, y], i) => <text key={i} x={x} y={y + 12} textAnchor="middle" fontSize={34} fill={C.gold}>⚜</text>)}
            </g>
          </g>
          {/* sea */}
          <rect x={0} y={1300} width={W} height={620} fill="#081420" />
          {new Array(8).fill(0).map((_, i) => <path key={i} d={`M0 ${1320 + i * 70} q135 ${-12 + Math.sin(f / 7 + i) * 8} 270 0 t270 0 t270 0 t270 0`} stroke="#2a4458" strokeWidth={4} fill="none" opacity={0.7} />)}
          <path d={`M720 ${1320} L920 1320 L880 1900 L760 1900 Z`} fill="#f4ead2" opacity={0.06 + 0.03 * Math.sin(f / 5)} />
        </svg>
      </Cam>
      <Title text="GUESS WHO" sub="BEFORE THE END" y={300} f={f} inF={-4} size={88} color={C.ivory} />
      <div style={{opacity: f >= c - 2 ? 1 : 0}}>
        <ClueBadge n={1} f={f - c + 2} />
      </div>
      <Tag text="AN ISLAND · MEDITERRANEAN" f={f} inF={isl - 4} outF={fr - 4} x={70} y={1090} color={C.ice} />
      <Tag text="GENOA → FRANCE · 1768" f={f} inF={fr} x={70} y={1090} color={C.amber} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center', opacity: lerp(f, [fr + 4, fr + 10], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 84, color: born > 0.5 ? C.fire : C.ivory, background: 'rgba(10,7,4,0.82)', padding: '4px 26px'}}>{yr === 1769 ? 'BORN 1769' : '1768'}</span>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 2: candle-lit desk; age 26; a quill writes a love story; the pages are locked away unpublished. */
const Clue2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c2', 'Clue');
  const tw = wf('c2', 'twenty-six,');
  const rom = wf('c2', 'romance');
  const sol = wf('c2', 'soldier');
  const nev = wf('c2', 'never');
  const write = lerp(f, [rom - 10, sol + 10], [0, 1]);
  const lock = lerp(f, [nev - 8, nev + 8], [0, 1], inOut);
  const age = Math.round(lerp(f, [tw - 4, tw + 10], [1, 26]));
  const qx = 300 + 480 * ((write * 3) % 1);
  const qy = 760 + 70 * Math.floor(Math.min(2.99, write * 3));
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0} y={[30, -10]} rot={[1, -0.5]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="cand" cx="72%" cy="40%" r="70%"><stop offset="0%" stopColor="#7a4a1c" /><stop offset="100%" stopColor="#0c0704" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#cand)" />
          {/* desk */}
          <rect x={0} y={1180} width={W} height={740} fill="#2a1608" />
          <rect x={0} y={1180} width={W} height={18} fill="#4a2a10" />
          {/* manuscript page */}
          <g transform={`translate(540,${880 + lock * 520}) rotate(${-3 + lock * 8}) scale(${1 - lock * 0.35})`}>
            <rect x={-330} y={-280} width={660} height={560} fill="#e6d3a8" stroke="#8a6a3a" strokeWidth={4} />
            <text x={0} y={-200} textAnchor="middle" fontFamily="Garamond" fontStyle="italic" fontWeight={700} fontSize={52} fill={C.ink}>Clisson et Eugénie</text>
            {[0, 1, 2].map((r) => <rect key={r} x={-240} y={-110 + r * 70} width={480 * Math.max(0, Math.min(1, write * 3 - r))} height={8} fill="#5a3e1e" opacity={0.65} />)}
            {/* tiny vignette: soldier + lady, heart between */}
            <g opacity={lerp(f, [sol - 6, sol + 4], [0, 1])} transform="translate(0,170)">
              <path d="M-120 60 L-110 -40 Q-100 -70 -80 -70 Q-60 -70 -55 -40 L-45 60 Z" fill={C.ink} />
              <circle cx={-82} cy={-92} r={20} fill={C.ink} />
              <path d="M40 60 Q60 -30 80 -50 Q100 -30 120 60 Z" fill={C.ink} />
              <circle cx={80} cy={-72} r={18} fill={C.ink} />
              <path d={`M0 ${-40 - 6 * Math.sin(f / 4)} c-14 -22 -44 -4 0 26 c44 -30 14 -48 0 -26`} fill={C.blood} />
            </g>
          </g>
          {/* quill */}
          <g transform={`translate(${qx},${qy}) rotate(-35)`} opacity={(1 - lock) * lerp(f, [rom - 12, rom - 4], [0, 1])}>
            <path d="M0 0 L8 -26 Q40 -170 10 -260 Q-30 -170 -6 -26 Z" fill="#efe6d2" stroke="#8a7a5a" strokeWidth={2} />
          </g>
          {/* candle */}
          <g transform="translate(900,1180)">
            <rect x={-26} y={-180} width={52} height={180} fill="#e8dcc0" />
            <path d={`M0 -180 Q-18 ${-230 - 30 * flick(f, 'cnd')} 0 ${-270 - 20 * flick(f + 2, 'cn2')} Q18 -230 0 -180 Z`} fill="#ffd38a" />
            <circle cx={0} cy={-230} r={200} fill="#ffb05a" opacity={0.16 * flick(f + 1, 'cg')} />
          </g>
          {/* chest lid closing */}
          <g opacity={lock} transform="translate(540,1560)">
            <rect x={-300} y={-80} width={600} height={260} fill="#3a2010" stroke={C.gold} strokeWidth={6} />
            <rect x={-30} y={-30} width={60} height={70} fill={C.gold} />
          </g>
        </svg>
      </Cam>
      <ClueBadge n={2} f={f - c} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: lerp(f, [tw - 4, tw + 4], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 84, color: C.amber, background: 'rgba(10,7,4,0.8)', padding: '4px 28px'}}>AGE {age} · 1795</span>
      </div>
      <Tag text="A ROMANCE STORY" f={f} inF={rom} outF={nev - 6} x={70} y={1220} color={C.ivory} />
      <Tag text="A SOLDIER IN LOVE" f={f} inF={sol} outF={nev - 6} x={520} y={1290} color={C.amber} size={32} />
      <Stamp text="UNPUBLISHED" f={f} at={nev + 4} x={170} y={1180} size={84} rot={-7} />
      <Tag text="PRINTED IN FULL ONLY IN 2007" f={f} inF={nev + 14} x={150} y={1640} color={C.fog} size={30} />
      <Vignette strength={0.62} />
    </AbsoluteFill>
  );
};

/** CLUE 3: Egyptian desert at dusk, soldiers digging at a fort; a dark slab with three bands of script surfaces. */
const Clue3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c3', 'Clue');
  const eg = wf('c3', 'Egypt,');
  const sold = wf('c3', 'soldiers');
  const ros = wf('c3', 'Rosetta');
  const dig = Math.sin(f / 3.2);
  const up = lerp(f, [sold - 2, ros + 6], [0, 1], inOut);
  const glow = lerp(f, [ros - 2, ros + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.14} origin="50% 62%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a1408" /><stop offset="45%" stopColor="#c06a2a" /><stop offset="62%" stopColor="#e8a85a" /><stop offset="100%" stopColor="#5a3416" /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#dsk)" />
          <circle cx={540} cy={1010} r={140} fill="#ffd38a" opacity={0.75} />
          {/* distant pyramids appear on 'Egypt' */}
          <g opacity={lerp(f, [eg - 6, eg + 6], [0, 1])} fill="#7a4420">
            <path d="M120 1120 L260 960 L400 1120 Z" />
            <path d="M330 1120 L420 1020 L510 1120 Z" />
          </g>
          {/* fort walls */}
          <path d="M600 1120 L600 960 L640 960 L640 990 L680 990 L680 960 L720 960 L720 990 L760 990 L760 960 L800 960 L800 990 L840 990 L840 960 L880 960 L880 1120 Z" fill="#5a3010" />
          <rect x={0} y={1120} width={W} height={800} fill="#a8703a" />
          <path d="M0 1180 Q300 1150 560 1190 T1080 1170 L1080 1920 L0 1920 Z" fill="#8a5a2a" />
          {/* trench */}
          <path d="M260 1420 Q540 1380 820 1420 L780 1560 Q540 1600 300 1560 Z" fill="#3a2010" />
          {/* the stone rising from the trench */}
          <g transform={`translate(540,${1560 - 300 * up})`}>
            <path d="M-170 0 L-170 -300 Q-160 -360 -60 -380 L120 -360 Q170 -330 170 -280 L170 0 Z" fill="#1c1a1c" stroke="#4a4448" strokeWidth={5} />
            {[0, 1, 2].map((b) => (
              <g key={b} opacity={0.3 + 0.7 * glow}>
                {new Array(5).fill(0).map((_, r) => (
                  <rect key={r} x={-140 + (b === 0 ? 20 : 0)} y={-330 + b * 105 + r * 18} width={b === 0 ? 240 : 280} height={6} fill={b === 0 ? C.amber : b === 1 ? '#e8c890' : '#f4ead2'} strokeDasharray={b === 0 ? '14 10' : b === 1 ? '6 4' : undefined} opacity={0.75} rx={b === 0 ? 3 : 1} />
                ))}
              </g>
            ))}
            <circle cx={0} cy={-180} r={320} fill="#ffcf7a" opacity={0.18 * glow} />
          </g>
          {/* diggers (hatless silhouettes) */}
          {[[250, 1440, 1, 0], [830, 1440, -1, 2]].map(([x, y, dir, ph], i) => (
            <g key={i} transform={`translate(${x},${y}) scale(${dir as number},1)`} fill="#120a04" opacity={lerp(f, [sold - 10, sold], [0.0, 1])}>
              <path d="M-40 0 L-30 -150 Q-20 -190 10 -190 Q40 -180 40 -150 L45 0 Z" transform={`rotate(${8 + 8 * Math.sin(f / 3.2 + (ph as number))} 0 0)`} />
              <circle cx={18} cy={-216} r={26} />
              <g transform={`rotate(${20 + 25 * Math.sin(f / 3.2 + (ph as number))} 10 -150)`}>
                <rect x={8} y={-150} width={10} height={210} fill="#3a2410" />
                <path d="M-6 60 L32 60 L26 100 L0 100 Z" fill="#6a6a6a" />
              </g>
            </g>
          ))}
        </svg>
        <Particles n={40} color="#f4d8a0" seed="sand3" size={[2, 5]} speed={0.8 + 0.3 * Math.abs(dig)} dir={[1, -0.3]} opacity={0.55} />
      </Cam>
      <ClueBadge n={3} f={f - c} />
      <Tag text="EGYPT CAMPAIGN · 1799" f={f} inF={eg - 2} x={70} y={420} color={C.amber} />
      <Title text="THE ROSETTA STONE" y={500} f={f} inF={ros - 2} size={74} color={C.ivory} band />
      <Tag text="FOUND BY A FRENCH SOLDIER" f={f} inF={sold} x={170} y={1700} color={C.ivory} size={30} />
      <Tag text="SCRIPT ILLUSTRATIVE" f={f} inF={ros + 6} x={600} y={650} color={C.fog} size={30} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 4: cathedral nave with light shafts; age 35; a crown lifted by his own hands onto his own head (back view, no face). */
const Clue4: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c4', 'Clue');
  const tf = wf('c4', 'thirty-five,');
  const cr = wf('c4', 'crown');
  const hd = wf('c4', 'head.');
  const lift = lerp(f, [tf + 4, cr + 4], [0, 1], inOut);
  const place = lerp(f, [cr + 4, hd + 4], [0, 1], inOut);
  const flash = lerp(f, [hd, hd + 3, hd + 12], [0, 0.55, 0]);
  const age = Math.round(lerp(f, [tf - 4, tf + 10], [1, 35]));
  const crownY = 1040 - 260 * lift + 190 * place;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.16} to={1.0} y={[60, 0]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="nave" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0e0a10" /><stop offset="60%" stopColor="#2a1c14" /><stop offset="100%" stopColor="#0a0604" /></linearGradient>
            <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffe8b0" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe8b0" stopOpacity={0} /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#nave)" />
          {/* gothic arches */}
          {[[-60, 1], [200, 0.75], [880, 0.75], [1140, 1]].map(([x, s], i) => (
            <g key={i} transform={`translate(${x},${1600 - 1500 * (s as number)}) scale(${s})`}>
              <path d="M-90 1500 L-90 400 Q-90 80 0 0 Q90 80 90 400 L90 1500" fill="none" stroke="#3a2a1e" strokeWidth={40} />
            </g>
          ))}
          {/* rose window */}
          <g transform="translate(540,420)" opacity={0.7}>
            <circle r={150} fill="#2a1a30" stroke="#6a4a2a" strokeWidth={8} />
            {new Array(12).fill(0).map((_, i) => <path key={i} d={`M0 0 L${Math.cos((i / 12) * 6.28) * 140} ${Math.sin((i / 12) * 6.28) * 140}`} stroke="#8a6a3a" strokeWidth={5} />)}
            {new Array(12).fill(0).map((_, i) => <circle key={i} cx={Math.cos((i / 12) * 6.28 + 0.26) * 95} cy={Math.sin((i / 12) * 6.28 + 0.26) * 95} r={26} fill={i % 3 ? '#7a2a2a' : '#2a4a7a'} opacity={0.6 + 0.3 * Math.sin(f / 8 + i)} />)}
          </g>
          {/* light shafts */}
          {[0, 1, 2].map((i) => <path key={i} d={`M${440 + i * 70} 520 L${300 + i * 140 + Math.sin(f / 20 + i) * 20} 1900 L${420 + i * 140 + Math.sin(f / 20 + i) * 20} 1900 L${480 + i * 70} 520 Z`} fill="url(#shaft)" opacity={0.35 + 0.15 * Math.sin(f / 9 + i)} />)}
          {/* altar steps */}
          <path d="M140 1560 L940 1560 L880 1480 L200 1480 Z" fill="#1e140c" stroke="#6a4a24" strokeWidth={3} />
          <rect x={0} y={1560} width={W} height={360} fill="#0e0905" />
          <path d="M470 1560 L610 1560 L720 1920 L360 1920 Z" fill="#5a1410" opacity={0.7} />
        </svg>
        {/* man from behind with long cloak; arms raised holding the crown */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <RimDef id="r4" rim={0.5 + 0.5 * place} />
          <g filter="url(#r4)" fill="#050302">
            <path d="M540 1095 L455 1125 Q425 1180 415 1300 L400 1560 L680 1560 L665 1300 Q655 1180 625 1125 Z" />
            <path d="M455 1125 Q380 1300 360 1560 L420 1560 Z M625 1125 Q700 1300 720 1560 L660 1560 Z" fill="#1a0c08" />
            <ellipse cx={540} cy={1040} rx={52} ry={62} />
            {/* arms */}
            <path d={`M480 1140 L${470 - 10 * (1 - lift)} ${crownY + 60} L${495} ${crownY + 60} L510 1150 Z`} />
            <path d={`M600 1140 L${610 + 10 * (1 - lift)} ${crownY + 60} L${585} ${crownY + 60} L570 1150 Z`} />
          </g>
          {/* laurel crown (generic gold wreath) */}
          <g transform={`translate(540,${crownY})`}>
            <ellipse rx={64} ry={20} fill="none" stroke="#ffe08a" strokeWidth={10} />
            {new Array(10).fill(0).map((_, i) => <ellipse key={i} cx={Math.cos((i / 10) * 6.28) * 64} cy={Math.sin((i / 10) * 6.28) * 20 - 8} rx={14} ry={7} fill="#e8c050" transform={`rotate(${(i / 10) * 360} ${Math.cos((i / 10) * 6.28) * 64} ${Math.sin((i / 10) * 6.28) * 20 - 8})`} />)}
            <circle r={60 + 10 * Math.sin(f / 4)} fill="#ffd38a" opacity={0.18} />
          </g>
        </svg>
        <Particles n={40} color="#ffe8b0" seed="dust4" size={[2, 4]} speed={0.4} dir={[0.2, 1]} opacity={0.5} area={[300, 500, 480, 1400]} />
      </Cam>
      <AbsoluteFill style={{background: '#fff2d8', opacity: flash}} />
      <ClueBadge n={4} f={f - c} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: lerp(f, [tf - 4, tf + 4], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 84, color: C.amber, background: 'rgba(10,7,4,0.8)', padding: '4px 28px'}}>AGE {age} · 1804</span>
      </div>
      <Stamp text="SELF-CROWNED" f={f} at={hd + 2} x={140} y={680} size={82} rot={-6} color={C.gold} />
      <Tag text="NOTRE-DAME, PARIS" f={f} inF={cr - 6} x={560} y={1640} color={C.ivory} size={30} />
      <Vignette strength={0.62} />
    </AbsoluteFill>
  );
};

/** CLUE 5 (myth-buster, signature): a tiny silhouette grows to stand level with a row of average men by a height wall; then a British cartoon shrinks him. */
const Clue5: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c5', 'Clue');
  const tiny = wf('c5', 'tiny.');
  const fact = wf('c5', 'fact,');
  const avg = wf('c5', 'average');
  const brit = wf('c5', 'British');
  const shr = wf('c5', 'shrink');
  const grow = lerp(f, [fact - 2, avg + 10], [0, 1], inOut);
  const cart = lerp(f, [brit - 8, brit + 6], [0, 1], inOut);
  const squash = lerp(f, [shr - 2, shr + 10], [0, 1], inOut);
  const hS = interpolate(grow, [0, 1], [0.42, 1]);
  const peers = lerp(f, [fact, avg], [0, 1]);
  // wall scale: y at floor 1500, 1 m = 560 px
  const Y = (m: number) => 1500 - m * 560;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08} origin="50% 70%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="wall5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a120c" /><stop offset="70%" stopColor="#4a3220" /><stop offset="100%" stopColor="#120c08" /></linearGradient>
          </defs>
          <RimDef id="r5" rim={0.4 + 0.4 * grow} color={C.amber} />
          <rect width={W} height={H} fill="url(#wall5)" />
          {/* measuring wall */}
          <g opacity={0.9}>
            {[1.4, 1.5, 1.6, 1.7, 1.8].map((m) => (
              <g key={m}>
                <rect x={60} y={Y(m)} width={960} height={3} fill={C.ivory} opacity={0.35} />
                <text x={70} y={Y(m) - 8} fontFamily="Cinzel" fontSize={30} fill={C.ivory} opacity={0.75}>{m.toFixed(1)} m</text>
              </g>
            ))}
            <rect x={60} y={Y(1.68)} width={960} height={6} fill={C.amber} opacity={grow} />
          </g>
          <rect x={0} y={1500} width={W} height={420} fill="#0c0805" />
          {/* peers: average men of his time */}
          {[[230, 1.66], [400, 1.64], [760, 1.67], [920, 1.63]].map(([x, h], i) => (
            <g key={i} opacity={0.25 + 0.6 * peers}>
              <Man x={x as number} y={1500} s={((h as number) * 560) / 416} fill="#2a1e14" id={`p${i}`} />
            </g>
          ))}
          {/* him */}
          <g transform={`translate(580,1500) scale(${1 - 0.55 * squash},${1 - 0.55 * squash}) translate(-580,-1500)`}>
            <Man x={580} y={1500} s={(1.68 * 560 * hS) / 416} rim={0.6} id="r5" fill="#050302" />
          </g>
        </svg>
        {/* British cartoon broadsheet slides in */}
        <div style={{position: 'absolute', left: 30, top: 990, width: 400, height: 330, translate: `${(1 - cart) * -600}px 0px`, rotate: '-4deg', background: '#efe2c0', border: '6px solid #6a4a24', boxShadow: '0 10px 40px #000'}}>
          <svg width={460} height={330}>
            <text x={230} y={50} textAnchor="middle" fontFamily="Garamond" fontStyle="italic" fontWeight={700} fontSize={34} fill={C.ink}>London print, 1803</text>
            <path d="M60 300 Q100 120 150 300" fill="#2a1a10" />
            <circle cx={105} cy={150} r={26} fill="#2a1a10" />
            <g transform={`translate(330,300) scale(${1 - 0.6 * squash})`}>
              <path d="M-24 0 L-18 -60 Q0 -80 18 -60 L24 0 Z" fill="#2a1a10" />
              <circle cx={0} cy={-80} r={14} fill="#2a1a10" />
            </g>
            <path d={`M250 ${120 + 40 * squash} Q300 ${100 + 40 * squash} 380 ${150 + 40 * squash}`} stroke={C.blood} strokeWidth={5} fill="none" markerEnd="" opacity={squash} />
          </svg>
        </div>
      </Cam>
      <ClueBadge n={5} f={f - c} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: lerp(f, [tiny - 8, tiny], [0, 1]) * lerp(f, [fact - 2, fact + 4], [1, 0])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 100, color: C.ivory, background: 'rgba(10,7,4,0.82)', padding: '4px 30px'}}>TINY?</span>
      </div>
      <Stamp text="MYTH" f={f} at={fact + 2} x={380} y={300} size={100} rot={-8} />
      <Tag text="≈1.68 m · 5′6″–5′7″" f={f} inF={avg} x={260} y={470} color={C.amber} size={40} />
      <Tag text="AVERAGE FOR HIS TIME" f={f} inF={avg + 10} outF={brit - 8} x={270} y={560} color={C.ivory} size={30} />
      <Tag text="BRITISH CARTOONS" f={f} inF={brit} x={340} y={560} color={C.fire} size={34} />
      <Tag text="“5 FT 2” = FRENCH INCHES" f={f} inF={avg + 16} x={70} y={1640} color={C.fog} size={30} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** LAST CLUE: a map voyage — island exile (chains break, a boat slips away) → Waterloo fog, a standard falls → a lone rock in the Atlantic. */
const Clue6: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ex = wf('c6', 'exiled');
  const es = wf('c6', 'escaped.');
  const wat = wf('c6', 'Waterloo,');
  const die = wf('c6', 'died');
  const isl = wf('c6', 'island,');
  const brk = lerp(f, [es - 4, es + 4], [0, 1]);
  const riseA = lerp(f, [ex - 8, ex + 6], [0, 1], inOut);
  const drop = lerp(f, [isl - 6, isl + 3], [0, 1]);
  const boat = lerp(f, [es - 2, wat - 6], [0, 1], inOut);
  const bat = lerp(f, [wat - 10, wat - 2], [0, 1]);
  const fall = lerp(f, [wat + 2, wat + 18], [0, 1], inOut);
  const rock = lerp(f, [die - 12, die - 2], [0, 1]);
  const dim = lerp(f, [die + 6, die + 40], [1, 0.25]);
  return (
    <AbsoluteFill>
      {/* panel A: island exile + escape */}
      <AbsoluteFill style={{opacity: 1 - bat}}>
        <Cam d={d} from={1.06} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="els" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a1018" /><stop offset="55%" stopColor="#3a3028" /><stop offset="100%" stopColor="#081018" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#els)" />
            <g transform={`translate(0,${220 * (1 - riseA)})`}>
              <path d="M120 1180 Q260 1000 420 1060 Q520 980 640 1080 Q760 1100 820 1180 Z" fill="#1a1a14" />
              <circle cx={470} cy={1060} r={200} fill="#ffcf7a" opacity={0.12 * riseA} />
            </g>
            <rect x={0} y={1180} width={W} height={740} fill="#0a1820" />
            {new Array(8).fill(0).map((_, i) => <path key={i} d={`M0 ${1200 + i * 70} q135 ${-12 + Math.sin(f / 6 + i) * 8} 270 0 t270 0 t270 0 t270 0`} stroke="#2a4458" strokeWidth={4} fill="none" opacity={0.7} />)}
            {/* chain across the frame, snapping */}
            <g stroke={C.fog} strokeWidth={12} fill="none" transform={`translate(0,${-500 * (1 - drop)})`} opacity={drop}>
              {new Array(7).fill(0).map((_, i) => {
                const left = i < 3.5;
                const off = brk * (left ? -1 : 1) * (60 + i * 20);
                return <ellipse key={i} cx={240 + i * 100 + off} cy={760 + brk * 140 * Math.abs(i - 3)} rx={50} ry={28} transform={`rotate(${brk * (left ? -20 : 20)} ${240 + i * 100} 760)`} />;
              })}
            </g>
            {/* boat slipping away */}
            <g transform={`translate(${520 + 520 * boat},${1260 - 40 * boat}) scale(${1 - 0.4 * boat})`} opacity={lerp(f, [es - 6, es], [0, 1])}>
              <path d="M-110 0 L110 0 L80 40 L-80 40 Z" fill="#0a0604" />
              <rect x={-4} y={-170} width={8} height={170} fill="#0a0604" />
              <path d="M4 -160 L90 -50 L4 -50 Z" fill="#d8c8a0" />
            </g>
          </svg>
        </Cam>
      </AbsoluteFill>
      {/* panel B: Waterloo, fog + cannon smoke + falling standard */}
      <AbsoluteFill style={{opacity: bat * (1 - rock)}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a2622" /><stop offset="60%" stopColor="#6a5a48" /><stop offset="100%" stopColor="#1a1612" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#wsky)" />
          <path d="M0 1200 Q300 1150 600 1200 T1080 1180 L1080 1920 L0 1920 Z" fill="#2a2a1a" />
          {new Array(10).fill(0).map((_, i) => <circle key={i} cx={(i * 130 + f * 2) % 1300 - 100} cy={1150 + (i % 3) * 40} r={120 + (i % 4) * 30} fill="#cfc6b4" opacity={0.18} />)}
          {/* infantry line silhouettes */}
          {new Array(14).fill(0).map((_, i) => (
            <g key={i} transform={`translate(${60 + i * 72},1300)`} fill="#120e0a">
              <rect x={-10} y={-90} width={20} height={90} />
              <circle cx={0} cy={-104} r={12} />
              <rect x={8} y={-150} width={4} height={70} />
            </g>
          ))}
          {/* standard falling */}
          <g transform={`translate(540,1320) rotate(${-80 * fall})`}>
            <rect x={-6} y={-520} width={12} height={520} fill="#2a1a08" />
            <path d="M0 -540 L-40 -580 L-15 -560 L0 -600 L15 -560 L40 -580 Z" fill={C.gold} />
            <g transform={`skewY(${Math.sin(f / 5) * 6})`}>
              <rect x={6} y={-500} width={70} height={130} fill="#2a3a8a" />
              <rect x={76} y={-500} width={70} height={130} fill="#efe6d2" />
              <rect x={146} y={-500} width={70} height={130} fill={C.blood} />
            </g>
          </g>
          {/* muzzle flashes */}
          {[[200, 1170], [880, 1160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={40} fill="#ffd38a" opacity={Math.max(0, Math.sin(f / 3 + i * 2)) * 0.8} />)}
        </svg>
        <Particles n={30} color="#d8d0c0" seed="smk" size={[8, 22]} speed={0.6} dir={[1, -0.2]} opacity={0.35} blur={4} />
      </AbsoluteFill>
      {/* panel C: lone island in the South Atlantic, a window dims */}
      <AbsoluteFill style={{opacity: rock}}>
        <Cam d={d} from={1.0} to={1.1} origin="50% 60%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="sth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#060a12" /><stop offset="60%" stopColor="#1e2a36" /><stop offset="100%" stopColor="#05080c" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#sth)" />
            <path d="M200 1240 L320 1000 L420 1060 L520 880 L640 1020 L760 980 L880 1240 Z" fill="#14161a" stroke="#2a3038" strokeWidth={4} />
            <rect x={560} y={1060} width={90} height={60} fill="#0a0a0c" />
            <rect x={590} y={1074} width={26} height={24} fill="#ffcf7a" opacity={dim * flick(f, 'sh')} />
            <circle cx={603} cy={1086} r={80} fill="#ffb05a" opacity={0.2 * dim} />
            <rect x={0} y={1240} width={W} height={680} fill="#060c12" />
            {new Array(8).fill(0).map((_, i) => <path key={i} d={`M0 ${1260 + i * 80} q135 ${-14 + Math.sin(f / 7 + i) * 10} 270 0 t270 0 t270 0 t270 0`} stroke="#1e3040" strokeWidth={4} fill="none" />)}
          </svg>
          <Particles n={40} color="#c8d8e8" seed="rain6" size={[2, 3]} speed={2} dir={[-0.3, 1]} opacity={0.4} />
        </Cam>
      </AbsoluteFill>
      <ClueBadge n={6} f={f} last />
      <Tag text="EXILE · ELBA · 1814" f={f} inF={ex - 4} outF={es + 2} x={70} y={420} color={C.ice} />
      <div style={{opacity: 1 - bat}}><Stamp text="ESCAPED · 1815" f={f} at={es + 2} x={150} y={420} size={74} rot={-6} color={C.amber} /></div>
      <div style={{opacity: bat * (1 - rock)}}>
        <Title text="WATERLOO · 1815" y={420} f={f} inF={wat - 6} size={80} color={C.ivory} band />
        <Stamp text="DEFEAT" f={f} at={wat + 12} x={300} y={620} size={90} rot={-8} />
      </div>
      <div style={{opacity: rock}}>
        <Title text="ST HELENA · DIED 1821" sub="SOUTH ATLANTIC" y={420} f={f} inF={die - 10} size={66} color={C.ice} band />
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Reveal: rim-lit stylised silhouette with bicorne (illustrative), flash + name card on the name. */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const n = wf('reveal', 'Napoleon');
  const show = lerp(f, [n - 2, n + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#0b0705" /></svg>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,154,60,${0.2 + 0.35 * show}) 0%, rgba(0,0,0,0) 55%)`}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <RimDef id="rv" rim={0.45 + 0.55 * show} />
          <g transform="translate(540,1010) scale(1.3)" filter="url(#rv)" fill="#050302">
            {/* coat with tails, one hand tucked in the waistcoat (stylised, generic pose) */}
            <path d="M-210 200 Q-200 -40 -120 -110 L-40 -150 L40 -150 L120 -110 Q200 -40 210 200 Z" />
            <path d="M-30 -40 Q0 -20 30 -40 L20 20 L-20 20 Z" fill="#1a120a" opacity={show} />
            <rect x={-30} y={-210} width={60} height={70} />
            <ellipse cx={0} cy={-270} rx={70} ry={84} />
            {/* bicorne, worn sideways */}
            <path d="M-200 -300 Q-150 -350 -60 -380 Q0 -470 60 -380 Q150 -350 200 -300 Q100 -335 0 -325 Q-100 -335 -200 -300 Z" />
            <circle cx={60} cy={-370} r={18} fill={C.blood} opacity={0.4 + 0.6 * show} />
          </g>
        </svg>
      </Cam>
      <AbsoluteFill style={{background: '#fff2d8', opacity: lerp(f, [n - 1, n + 2, n + 8], [0, 0.5, 0])}} />
      <Particles n={60} color={C.gold} seed="rvl" size={[2, 5]} speed={0.5} opacity={0.6} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1180, textAlign: 'center', background: 'rgba(10,7,4,0.86)', border: `4px solid ${C.amber}`, padding: '24px 0', opacity: show, scale: String(interpolate(show, [0, 1], [1.3, 1]))}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 92, color: C.amber, letterSpacing: 3, lineHeight: 1.05, textShadow: '0 0 30px rgba(255,150,60,0.6)'}}>NAPOLEON<br />BONAPARTE</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 36, color: C.ivory, letterSpacing: 8, marginTop: 12}}>1769 – 1821</div>
      </div>
      <Tag text="ILLUSTRATIVE" f={f} inF={n} x={70} y={1090} color={C.ivory} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// captions: reveal line excluded (the name card carries it); spoken numbers merged back to digits
const capWords = timing.words
  .filter((w) => w.s !== 'reveal')
  .map((w) => ({...w, w: w.w.replace(/^twenty-six,$/i, '26,').replace(/^thirty-five,$/i, '35,')}));

const revealF = Math.round((timing.scenes[timing.scenes.length - 1].start - 0.12) * FPS);
const Band: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: lerp(f, [revealF, revealF + 6], [1, 0]), background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.8) 72%, rgba(10,7,4,0.8) 85%, rgba(0,0,0,0) 92%)'}} />;
};
export const NapVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, c1: Clue1, c2: Clue2, c3: Clue3, c4: Clue4, c5: Clue5, c6: Clue6, reveal: Reveal}} xfade={6} />
    <Band />
    <Captions words={capWords} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['america', 'size', 'island', 'french', 'romance', 'published', 'egypt', 'rosetta', 'crown', 'tiny', 'average', 'british', 'exiled', 'escaped', 'waterloo']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const napFrames = Math.ceil((timing.duration + 0.6) * FPS);
