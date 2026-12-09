import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/cae_scenes.json';

// hm-caesar — GUESSWHO arm (9 Dec 2026). New scenes for this story; Title/Tag/Stamp/ClueBadge/flick/RimDef follow Nap.tsx.
// Red line: no laurel wreath, no profile, no name before the reveal scene.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#c8bfae', gold: '#d8b25a', sea: '#0f2c3a', purple: '#5a2a5e', parch: '#d9bf8a', ink: '#3a2410', marble: '#d8d0c2'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; outF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, outF = 1e9, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]) * lerp(f, [outF, outF + 6], [1, 0]), letterSpacing: lerp(f, [inF, inF + 30], [12, 4])}}>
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

const N_CLUES = 6;
const ClueBadge: React.FC<{n: number; f: number; last?: boolean}> = ({n, f, last}) => {
  const s = lerp(f, [0, 8], [0, 1]);
  return (
    <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s}}>
      <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 66, letterSpacing: 8, color: last ? C.fire : C.amber, background: 'rgba(10,7,4,0.8)', border: `3px solid ${last ? C.fire : C.amber}`, padding: '6px 34px', scale: String(interpolate(s, [0, 1], [1.4, 1])), textShadow: '0 4px 18px #000'}}>
        {last ? 'LAST CLUE' : `CLUE ${n}/${N_CLUES}`}
      </div>
      <div style={{display: 'flex', gap: 14, marginTop: 18}}>
        {new Array(N_CLUES).fill(0).map((_, i) => (
          <div key={i} style={{width: 46, height: 10, borderRadius: 5, background: i < n ? (last ? C.fire : C.amber) : 'rgba(239,230,210,0.25)', boxShadow: i === n - 1 ? `0 0 ${10 + 6 * Math.sin(f / 4)}px ${C.amber}` : undefined}} />
        ))}
      </div>
    </div>
  );
};

const flick = (f: number, seed: string) => 0.8 + 0.2 * Math.sin(f / 2.7 + random(seed) * 6) * Math.sin(f / 4.1);

const RimDef: React.FC<{id: string; rim: number; color?: string}> = ({id, rim, color = C.fire}) => (
  <defs>
    <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="0" stdDeviation={6 + rim * 14} floodColor={color} floodOpacity={rim * 0.9} />
    </filter>
  </defs>
);

/** Draped figure in a toga (no face, no wreath). */
const Toga: React.FC<{x: number; y: number; s: number; fill?: string; arm?: number; flip?: boolean}> = ({x, y, s, fill = '#070504', arm = 0, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill={fill}>
    <path d="M-80 0 Q-90 -150 -62 -240 Q-40 -300 0 -305 Q40 -300 62 -240 Q86 -160 80 0 Z" />
    <path d="M-62 -240 Q10 -200 70 -120 L60 -100 Q0 -170 -66 -210 Z" fill="#000" opacity={0.35} />
    <rect x={-14} y={-330} width={28} height={30} />
    <ellipse cx={0} cy={-362} rx={34} ry={40} />
    <g transform={`translate(50,-230) rotate(${-20 - 70 * arm})`}>
      <rect x={-12} y={0} width={24} height={110} rx={10} />
      <path d="M-4 108 L4 108 L2 150 L-2 150 Z" fill="#cfd6dc" opacity={arm} />
    </g>
  </g>
);

/** Legionary silhouette: crested helmet, rectangular shield, spear. */
const Legion: React.FC<{x: number; y: number; s: number; step: number; fill?: string}> = ({x, y, s, step, fill = '#0a0806'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={fill}>
    <rect x={-22} y={-60 + Math.abs(Math.sin(step)) * 4} width={14} height={60} transform={`rotate(${Math.sin(step) * 12})`} />
    <rect x={8} y={-60 + Math.abs(Math.cos(step)) * 4} width={14} height={60} transform={`rotate(${-Math.sin(step) * 12})`} />
    <path d="M-34 -60 L34 -60 L30 -170 L-30 -170 Z" />
    <circle cx={0} cy={-196} r={26} />
    <path d="M-28 -210 Q0 -246 28 -210 L26 -200 L-26 -200 Z" />
    <path d="M-6 -236 Q0 -268 40 -250 Q14 -240 6 -230 Z" fill={C.blood} />
    <rect x={-70} y={-160} width={56} height={96} rx={8} fill="#2a1408" stroke="#5a3010" strokeWidth={3} />
    <rect x={40} y={-300} width={6} height={260} />
    <path d="M37 -300 L43 -330 L49 -300 Z" fill="#9aa4ac" />
  </g>
);

// ───────────── scenes ─────────────

/** HOOK: sunset Aegean, a pirate galley with a bound captive (back view); ancient scroll; ransom 20 → 50 talents. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const kid = wf('hook', 'kidnapped');
  const acc = wf('hook', 'According');
  const big = wf('hook', 'bigger');
  const scroll = lerp(f, [acc - 6, acc + 10], [0, 1], inOut);
  const swap = lerp(f, [big - 2, big + 8], [0, 1]);
  const bob = Math.sin(f / 9) * 10;
  const rope = lerp(f, [kid - 4, kid + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0} x={[30, -20]} rot={[-1, 0.5]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a1630" /><stop offset="35%" stopColor="#a8452a" /><stop offset="55%" stopColor="#f0a24a" /><stop offset="62%" stopColor="#ffd08a" /><stop offset="100%" stopColor="#3a2010" /></linearGradient>
            <radialGradient id="hsun"><stop offset="0%" stopColor="#fff3c8" /><stop offset="100%" stopColor="#ffb050" stopOpacity={0} /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#hsky)" />
          <circle cx={300} cy={1120} r={300} fill="url(#hsun)" opacity={0.9} />
          <circle cx={300} cy={1120} r={90} fill="#fff1c4" />
          {/* distant island */}
          <path d="M620 1180 Q700 1080 800 1110 Q900 1060 1080 1150 L1080 1190 L620 1190 Z" fill="#5a2a1a" opacity={0.7} />
          {/* sea */}
          <rect x={0} y={1180} width={W} height={740} fill="#2a1a14" />
          <path d="M180 1190 L420 1190 L560 1900 L40 1900 Z" fill="#ffc070" opacity={0.18 + 0.05 * Math.sin(f / 6)} />
          {new Array(10).fill(0).map((_, i) => <path key={i} d={`M0 ${1210 + i * 70} q135 ${-10 + Math.sin(f / 6 + i) * 8} 270 0 t270 0 t270 0 t270 0`} stroke="#c87a40" strokeWidth={3} fill="none" opacity={0.45} />)}
          {/* pirate galley */}
          <g transform={`translate(560,${1270 + bob}) rotate(${Math.sin(f / 11) * 2})`}>
            <path d="M-420 0 Q-380 90 -260 110 L300 110 Q420 80 470 -30 L380 -10 L-360 -10 Z" fill="#120a06" />
            {new Array(9).fill(0).map((_, i) => <rect key={i} x={-300 + i * 70} y={60} width={8} height={160} fill="#120a06" transform={`rotate(${22 + Math.sin(f / 5 + i * 0.4) * 14},${-296 + i * 70},60)`} />)}
            <rect x={-30} y={-560} width={16} height={560} fill="#120a06" />
            <path d={`M-14 -540 Q${150 + Math.sin(f / 8) * 14} -400 -14 -230 Z`} fill="#3a1c12" stroke="#120a06" strokeWidth={6} />
            <path d="M-22 -560 L60 -540 L-22 -520 Z" fill={C.blood} />
            {/* lanterns */}
            {[[-320, -60], [360, -70]].map(([x, y], i) => (
              <g key={i}><circle cx={x} cy={y} r={60} fill="#ffb050" opacity={0.3 * flick(f, `l${i}`)} /><rect x={x - 10} y={y - 14} width={20} height={28} fill="#ffd38a" /></g>
            ))}
            {/* pirates (silhouettes) */}
            {[[-250, -10, 0.55], [180, -10, 0.6], [300, -10, 0.52]].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x},${y}) scale(${s})`} fill="#0a0604">
                <path d="M-60 0 L-50 -210 Q0 -240 50 -210 L60 0 Z" /><circle cx={0} cy={-250} r={36} />
                <rect x={50} y={-200} width={10} height={150} transform={`rotate(${-30 + 10 * Math.sin(f / 7 + i)},55,-200)`} />
              </g>
            ))}
            {/* captive at the mast, back view, hands bound */}
            <g transform="translate(40,-10) scale(0.66)" fill="#060403">
              <path d="M-70 0 Q-80 -150 -55 -240 Q0 -270 55 -240 Q80 -150 70 0 Z" />
              <ellipse cx={0} cy={-290} rx={38} ry={44} />
            </g>
            <path d="M-20 -150 Q20 -140 60 -150 M-20 -110 Q20 -100 60 -110" stroke="#c9a46a" strokeWidth={6} fill="none" opacity={rope} />
          </g>
          <rect x={0} y={1440} width={W} height={480} fill="#140c08" opacity={0.5} />
        </svg>
        <Particles n={30} color="#ffd9a0" seed="hsp" size={[2, 5]} speed={0.7} dir={[0.6, -0.6]} opacity={0.55} />
      </Cam>
      {/* ancient account scroll with ransom */}
      <div style={{position: 'absolute', left: 140, right: 140, top: 520, height: 330 * scroll, overflow: 'hidden', background: 'linear-gradient(180deg,#e4cb94,#c9a66a)', border: `4px solid ${C.ink}`, borderRadius: 10, boxShadow: '0 20px 60px rgba(0,0,0,0.7)', opacity: scroll > 0.02 ? 1 : 0}}>
        <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.ink, textAlign: 'center', marginTop: 26, letterSpacing: 6}}>RANSOM DEMANDED</div>
        <div style={{position: 'relative', height: 160, marginTop: 10}}>
          <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 96, color: C.ink, opacity: 1 - 0.55 * swap}}>20 TALENTS</div>
          <div style={{position: 'absolute', left: 90, right: 90, top: 70, height: 10, background: C.blood, scale: `${swap} 1`, transformOrigin: 'left', rotate: '-4deg'}} />
        </div>
        <div style={{fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 34, color: C.ink, textAlign: 'center'}}>PLUTARCH · ANCIENT ACCOUNT</div>
      </div>
      <Stamp text="50 TALENTS" f={f} at={big + 4} x={230} y={890} size={94} rot={-7} color={C.blood} />
      <Stamp text="WHO AM I?" f={f} at={-10} x={200} y={160} size={104} rot={-5} color={C.amber} />
      <Tag text="AEGEAN SEA · c. 75 BC" f={f} inF={-10} x={70} y={1010} color={C.amber} size={36} />
      <Tag text="CAPTIVE · AGE ~25" f={f} inF={kid} x={640} y={1010} color={C.ivory} size={30} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** GUESS WHO + CLUE 1: lamp-lit Roman room; "C-SECTION?" scroll gets MYTH; a mother's timeline runs ~46 years. */
const Clue1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c1', 'Clue');
  const born = wf('c1', 'born');
  const myth = wf('c1', 'myth.');
  const mom = wf('c1', 'mother');
  const fifty = wf('c1', 'fifty');
  const roll = lerp(f, [born - 6, born + 10], [0, 1], inOut);
  const tl = lerp(f, [mom - 4, fifty + 26], [0, 1], inOut);
  const yrs = Math.round(46 * tl);
  const momIn = lerp(f, [mom - 8, mom + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} origin="50% 55%" x={[0, -24]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="lamp" cx="30%" cy="55%" r="70%"><stop offset="0%" stopColor="#8a4a1a" /><stop offset="55%" stopColor="#2a1408" /><stop offset="100%" stopColor="#0a0604" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#lamp)" />
          {/* fresco wall band + columns */}
          <rect x={0} y={420} width={W} height={60} fill="#7a2a1a" opacity={0.7} />
          <rect x={0} y={480} width={W} height={10} fill="#d8b25a" opacity={0.5} />
          {[110, 970].map((x, i) => <g key={i}><rect x={x - 45} y={380} width={90} height={1000} fill="#3a2816" /><rect x={x - 60} y={360} width={120} height={30} fill="#4a3420" />{[0, 1, 2, 3].map((k) => <rect key={k} x={x - 35 + k * 22} y={400} width={6} height={960} fill="#2a1c0e" />)}</g>)}
          {/* floor */}
          <rect x={0} y={1380} width={W} height={540} fill="#1a0f08" />
          {new Array(7).fill(0).map((_, i) => <path key={i} d={`M${i * 180} 1380 L${i * 220 - 200} 1920`} stroke="#2a1c10" strokeWidth={3} />)}
          {/* oil lamp */}
          <g transform="translate(300,1240)">
            <ellipse cx={0} cy={0} rx={70} ry={22} fill="#5a3a18" />
            <path d={`M50 -8 Q${62 + Math.sin(f / 3) * 4} -60 58 -80 Q${46 + Math.sin(f / 2.3) * 5} -40 44 -8 Z`} fill="#ffd38a" />
            <circle cx={55} cy={-40} r={140} fill="#ffb050" opacity={0.18 * flick(f, 'lmp')} />
          </g>
          {/* cradle */}
          <g transform="translate(560,1300)" opacity={1 - momIn * 0.6}>
            <path d="M-150 0 Q0 90 150 0 L130 -60 L-130 -60 Z" fill="#3a2410" stroke="#6a4420" strokeWidth={4} />
            <ellipse cx={0} cy={-62} rx={70} ry={30} fill="#d9c9a8" opacity={0.85} />
          </g>
          {/* seated mother (back view, stola) */}
          <g transform={`translate(${780 - 40 * momIn},1330) scale(0.95)`} fill="#060403" opacity={0.35 + 0.65 * momIn}>
            <path d="M-110 0 Q-120 -160 -70 -260 Q-30 -300 0 -300 Q40 -300 70 -260 Q110 -160 110 0 Z" />
            <path d="M-60 -300 Q0 -390 60 -300 Q30 -320 0 -322 Q-30 -320 -60 -300 Z" />
            <ellipse cx={0} cy={-340} rx={34} ry={40} />
          </g>
        </svg>
        <Particles n={26} color="#ffcf8a" seed="dust1" size={[2, 4]} speed={0.3} dir={[0.2, -1]} opacity={0.45} />
      </Cam>
      <Title text="GUESS WHO" sub="BEFORE THE END" y={330} f={f} inF={-4} outF={c - 6} size={88} color={C.ivory} />
      <div style={{opacity: f >= c - 2 ? 1 : 0}}><ClueBadge n={1} f={f - c + 2} /></div>
      {/* scroll: C-SECTION? */}
      <div style={{position: 'absolute', left: 160, right: 160, top: 420, height: 250 * roll, overflow: 'hidden', background: 'linear-gradient(180deg,#e4cb94,#c9a66a)', border: `4px solid ${C.ink}`, borderRadius: 10, opacity: roll > 0.02 ? lerp(f, [mom - 8, mom - 1], [1, 0]) : 0}}>
        <div style={{fontFamily: 'Cinzel', fontSize: 30, color: C.ink, textAlign: 'center', marginTop: 24, letterSpacing: 6}}>BORN BY</div>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 92, color: C.ink, textAlign: 'center'}}>C-SECTION?</div>
      </div>
      <div style={{opacity: lerp(f, [mom - 8, mom - 1], [1, 0])}}><Stamp text="MYTH" f={f} at={myth} x={330} y={560} size={120} rot={-12} /></div>
      {/* timeline birth → mother's death */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, opacity: lerp(f, [mom - 4, mom + 6], [0, 1])}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Cinzel', fontSize: 32, color: C.ivory, letterSpacing: 3}}><span style={{background: 'rgba(10,7,4,0.8)', padding: '4px 12px'}}>HIS BIRTH · 100 BC</span><span style={{background: 'rgba(10,7,4,0.8)', padding: '4px 12px'}}>54 BC</span></div>
        <div style={{height: 18, marginTop: 16, background: 'rgba(239,230,210,0.2)', borderRadius: 9}}><div style={{height: 18, width: `${tl * 100}%`, background: `linear-gradient(90deg, ${C.amber}, ${C.fire})`, borderRadius: 9, boxShadow: `0 0 20px ${C.fire}`}} /></div>
        <div style={{textAlign: 'center', marginTop: 26}}><span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 96, color: C.amber, background: 'rgba(10,7,4,0.84)', padding: '2px 28px'}}>{yrs} YEARS</span></div>
        <div style={{textAlign: 'center', marginTop: 16, fontFamily: 'Cinzel', fontSize: 34, color: C.ivory, letterSpacing: 4}}><span style={{background: 'rgba(10,7,4,0.8)', padding: '4px 14px'}}>HIS MOTHER LIVED ON</span></div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 2: dawn fog; a legion fords a river left → right; the sky turns red: CIVIL WAR. */
const Clue2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const army = wf('c2', 'army');
  const riv = wf('c2', 'river,');
  const war = wf('c2', 'civil');
  const march = lerp(f, [army - 20, d], [0, 1]);
  const red = lerp(f, [war - 4, war + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0} x={[-30, 30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={red > 0.5 ? '#3a0a08' : '#2a3440'} /><stop offset="50%" stopColor={red > 0.5 ? '#b3261e' : '#c8a070'} /><stop offset="64%" stopColor={red > 0.5 ? '#ff7a3c' : '#efd2a0'} /><stop offset="100%" stopColor="#14100c" /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#dsky)" />
          <rect width={W} height={H} fill="#b3261e" opacity={0.25 * red} />
          {/* far hills */}
          <path d="M0 1000 Q200 900 400 960 Q600 880 820 950 Q960 900 1080 940 L1080 1100 L0 1100 Z" fill="#4a3a30" opacity={0.8} />
          {/* river */}
          <path d="M0 1180 Q300 1150 540 1190 Q800 1230 1080 1180 L1080 1380 Q800 1420 540 1380 Q300 1340 0 1370 Z" fill="#3a5a6a" />
          {new Array(6).fill(0).map((_, i) => <path key={i} d={`M${-200 + ((f * 3 + i * 220) % 1400)} ${1230 + (i % 3) * 40} q40 -8 80 0`} stroke="#a9d3ea" strokeWidth={4} fill="none" opacity={0.6} />)}
          {/* banks */}
          <rect x={0} y={1360} width={W} height={560} fill="#1a140e" />
          <rect x={0} y={1080} width={W} height={110} fill="#2a2016" opacity={0.9} />
          {/* legion crossing (two ranks) */}
          {new Array(9).fill(0).map((_, i) => {
            const x = -300 + i * 150 + march * 700;
            const inWater = x > 150 && x < 900;
            return <Legion key={i} x={x} y={(i % 2 ? 1340 : 1290) + (inWater ? 20 : 0)} s={i % 2 ? 1.0 : 0.82} step={f / 4 + i} />;
          })}
          {/* eagle standard */}
          <g transform={`translate(${-80 + march * 700},1080)`}>
            <rect x={-5} y={-260} width={10} height={300} fill="#120a06" />
            <path d="M0 -300 L-50 -270 L-20 -280 L0 -250 L20 -280 L50 -270 Z" fill={C.gold} />
          </g>
          {/* splashes */}
          {new Array(8).fill(0).map((_, i) => <circle key={i} cx={200 + i * 90 + Math.sin(f + i) * 10} cy={1330 + Math.sin(f / 2 + i) * 6} r={6 + 4 * Math.abs(Math.sin(f / 3 + i))} fill="#e6f3fa" opacity={0.6 * Math.min(1, march * 3)} />)}
        </svg>
        <Particles n={40} color="#e8e0d0" seed="fog2" size={[30, 70]} speed={0.4} dir={[1, 0]} opacity={0.12} blur={18} />
      </Cam>
      <ClueBadge n={2} f={f} />
      <Tag text="A RIVER · ITALY'S NORTHERN BORDER" f={f} inF={riv - 6} outF={war - 2} x={70} y={1090} color={C.ice} size={32} />
      <Stamp text="CIVIL WAR" f={f} at={war + 2} x={210} y={560} size={110} rot={-8} />
      <Tag text="49 BC" f={f} inF={war + 2} x={70} y={1090} color={C.amber} size={40} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 3: a bronze calendar wheel spins up to 365 days; four year pips fill and a leap day ignites. */
const Clue3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cal = wf('c3', 'calendar');
  const days = wf('c3', 'days,');
  const leap = wf('c3', 'leap');
  const four = wf('c3', 'four');
  const n = Math.round(lerp(f, [cal - 4, days + 6], [1, 365], inOut));
  const rot = lerp(f, [0, days + 6], [-200, 0], inOut) + Math.sin(f / 20) * 2;
  const pips = lerp(f, [leap - 4, four + 14], [0, 4]);
  const ign = lerp(f, [four + 10, four + 20], [0, 1]);
  const months = ['IAN', 'FEB', 'MAR', 'APR', 'MAI', 'IVN', 'QVIN', 'SEXT', 'SEP', 'OCT', 'NOV', 'DEC'];
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.14} to={1.0} y={[40, 0]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="bz" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#4a3018" /><stop offset="100%" stopColor="#0c0704" /></radialGradient>
            <radialGradient id="disc"><stop offset="0%" stopColor="#e8c88a" /><stop offset="70%" stopColor="#a87a3a" /><stop offset="100%" stopColor="#5a3a14" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#bz)" />
          {/* stone tablet behind */}
          <rect x={90} y={500} width={900} height={900} rx={30} fill="#3a2c1e" stroke="#5a4630" strokeWidth={6} />
          <g transform={`translate(540,950) rotate(${rot})`}>
            <circle r={400} fill="url(#disc)" stroke="#3a2410" strokeWidth={8} />
            <circle r={300} fill="none" stroke="#3a2410" strokeWidth={4} />
            {months.map((m, i) => (
              <g key={m} transform={`rotate(${i * 30})`}>
                <line x1={0} y1={-300} x2={0} y2={-400} stroke="#3a2410" strokeWidth={4} />
                <text x={0} y={-340} transform="rotate(15)" textAnchor="middle" fontFamily="Cinzel" fontWeight={700} fontSize={34} fill="#2a1808">{m}</text>
              </g>
            ))}
            {new Array(73).fill(0).map((_, i) => <line key={i} x1={0} y1={-286} x2={0} y2={-270} stroke="#3a2410" strokeWidth={2} transform={`rotate(${i * (360 / 73)})`} />)}
          </g>
          <circle cx={540} cy={950} r={250} fill="#1a1008" opacity={0.85} />
          {/* pointer */}
          <path d="M540 520 L515 470 L565 470 Z" fill={C.fire} />
        </svg>
        <Particles n={24} color="#ffd9a0" seed="cal" size={[2, 4]} speed={0.4} opacity={0.4} />
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center'}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 140, color: n >= 365 ? C.amber : C.ivory, lineHeight: 1, textShadow: '0 0 30px rgba(255,150,60,0.5)'}}>{n}</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 38, letterSpacing: 8, color: C.ivory}}>DAYS</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', gap: 22, opacity: lerp(f, [leap - 6, leap + 2], [0, 1])}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 34, color: pips > i + 0.5 ? (i === 3 ? C.fire : C.amber) : '#8a7a62', border: `3px solid ${pips > i + 0.5 ? (i === 3 ? C.fire : C.amber) : '#5a4a32'}`, background: 'rgba(10,7,4,0.85)', padding: '6px 16px', boxShadow: i === 3 && ign > 0 ? `0 0 ${30 * ign}px ${C.fire}` : undefined}}>YR {i + 1}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1210, textAlign: 'center', opacity: ign, scale: String(lerp(ign, [0, 1], [1.5, 1]))}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 64, color: C.fire, background: 'rgba(10,7,4,0.86)', padding: '6px 26px', border: `3px solid ${C.fire}`}}>+1 LEAP DAY</span>
      </div>
      <ClueBadge n={3} f={f} />
      <Tag text="IN USE FROM 45 BC" f={f} inF={days} x={340} y={385} color={C.amber} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 4: marble hall, an empty throne: EMPEROR? → NEVER; a second figure climbs the steps: FIRST EMPEROR · 27 BC. */
const Clue4: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const emp = wf('c4', 'emperor.');
  const nev = wf('c4', 'never');
  const first = wf('c4', 'first');
  const after = wf('c4', 'after');
  const fig1 = lerp(f, [emp - 10, emp + 4], [0, 1]);
  const away = lerp(f, [nev + 4, first], [0, 1], inOut);
  const fig2 = lerp(f, [first - 4, after + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} origin="50% 52%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1410" /><stop offset="60%" stopColor="#4a3a2a" /><stop offset="100%" stopColor="#120c08" /></linearGradient>
            <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffe3b0" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe3b0" stopOpacity={0} /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#hall)" />
          {[70, 290, 790, 1010].map((x, i) => <g key={i}><rect x={x - 50} y={300} width={100} height={1100} fill={C.marble} opacity={0.22 + (i % 2) * 0.08} />{[0, 1, 2, 3].map((k) => <rect key={k} x={x - 38 + k * 24} y={320} width={6} height={1060} fill="#000" opacity={0.15} />)}</g>)}
          <path d={`M380 200 L700 200 L860 1500 L220 1500 Z`} fill="url(#shaft)" opacity={0.5 + 0.1 * Math.sin(f / 9)} />
          {/* steps */}
          {[0, 1, 2, 3].map((k) => <rect key={k} x={200 - k * 40} y={1260 + k * 50} width={680 + k * 80} height={50} fill={k % 2 ? '#5a4a3a' : '#6a5a48'} />)}
          {/* throne + purple drape */}
          <g transform="translate(540,1260)">
            <rect x={-130} y={-360} width={260} height={360} fill="#2a1c10" stroke={C.gold} strokeWidth={6} />
            <rect x={-150} y={-120} width={300} height={40} fill="#3a2614" stroke={C.gold} strokeWidth={4} />
            <path d="M-120 -350 Q0 -300 120 -350 L110 -130 L-110 -130 Z" fill={C.purple} />
          </g>
          {/* figure 1: steps away from the throne (dictator) */}
          <g opacity={fig1 * (1 - 0.6 * away)}><Toga x={300 - 120 * away} y={1310} s={0.95} /></g>
          {/* figure 2: rises up the steps (first emperor) */}
          <g opacity={fig2}><Toga x={760 - 200 * fig2} y={1420 - 160 * fig2} s={0.9} fill="#0a0604" flip /></g>
        </svg>
        <Particles n={30} color="#ffe6c0" seed="hall" size={[2, 4]} speed={0.3} dir={[0.1, 1]} opacity={0.4} />
      </Cam>
      <ClueBadge n={4} f={f} />
      <div style={{opacity: 1 - fig2}}>
        <Title text="EMPEROR?" y={420} f={f} inF={emp - 10} size={110} color={C.ivory} />
        <Stamp text="NEVER" f={f} at={nev + 2} x={330} y={600} size={110} rot={-9} />
        <Tag text="DICTATOR · ROME STILL A REPUBLIC" f={f} inF={nev + 10} x={70} y={1090} color={C.amber} size={30} />
      </div>
      <div style={{opacity: fig2}}>
        <Title text="ROME'S FIRST EMPEROR" sub="CAME LATER" y={430} f={f} inF={first - 4} size={78} color={C.amber} band />
        <Tag text="27 BC · NOT HIM" f={f} inF={after} x={600} y={1090} color={C.ivory} size={32} />
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 5: summer fields; month tablets flip; QUINTILIS is struck out and the new name is hidden behind a "?". */
const Clue5: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sum = wf('c5', 'summer');
  const named = wf('c5', 'named');
  const flip = lerp(f, [sum - 6, named], [0, 1], inOut);
  const strike = lerp(f, [named, named + 8], [0, 1]);
  const q = lerp(f, [named + 6, named + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08} y={[0, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a4a6a" /><stop offset="55%" stopColor="#f0c070" /><stop offset="100%" stopColor="#8a5a1a" /></linearGradient>
            <radialGradient id="ssun"><stop offset="0%" stopColor="#fff6d0" /><stop offset="100%" stopColor="#ffd070" stopOpacity={0} /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#ssky)" />
          <circle cx={820} cy={760} r={260} fill="url(#ssun)" />
          <circle cx={820} cy={760} r={80} fill="#fff4cc" />
          <rect x={0} y={1200} width={W} height={720} fill="#a87a2a" />
          {new Array(40).fill(0).map((_, i) => {
            const x = (i * 29) % W, y = 1220 + (i % 8) * 80;
            return <path key={i} d={`M${x} ${y + 120} Q${x + 6 + Math.sin(f / 8 + i) * 10} ${y + 40} ${x + 4 + Math.sin(f / 8 + i) * 16} ${y}`} stroke="#e8c070" strokeWidth={5} fill="none" opacity={0.8} />;
          })}
          {/* cypress silhouettes */}
          {[120, 220, 960].map((x, i) => <path key={i} d={`M${x} 1210 Q${x - 30} 1050 ${x} 880 Q${x + 30} 1050 ${x} 1210 Z`} fill="#2a3a1a" />)}
        </svg>
        <Particles n={30} color="#fff2c0" seed="pol" size={[2, 4]} speed={0.4} dir={[1, -0.3]} opacity={0.6} />
      </Cam>
      {/* month tablet: flips JUNIVS → QVINTILIS (old name of the 7th month) */}
      <div style={{position: 'absolute', left: 150, right: 150, top: 470, height: 360, perspective: 1200}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#e6dccb,#bfb29a)', border: '6px solid #6a5a44', borderRadius: 12, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `rotateX(${flip < 0.5 ? flip * 180 : (flip - 1) * 180}deg)`}}>
          <div style={{fontFamily: 'Cinzel', fontSize: 34, letterSpacing: 6, color: '#4a3a2a'}}>{flip < 0.5 ? 'MONTH 6' : 'MONTH 7 · OLD NAME'}</div>
          <div style={{position: 'relative', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 96, color: '#2a1c10'}}>
            {flip < 0.5 ? 'IVNIVS' : 'QVINTILIS'}
            {flip >= 0.5 && <div style={{position: 'absolute', left: -10, right: -10, top: 54, height: 12, background: C.blood, scale: `${strike} 1`, transformOrigin: 'left'}} />}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', opacity: q, scale: String(lerp(q, [0, 1], [1.6, 1]))}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 120, color: C.amber, background: 'rgba(10,7,4,0.86)', padding: '0 40px', border: `4px solid ${C.amber}`}}>RENAMED ?</span>
      </div>
      <ClueBadge n={5} f={f} />
      <Tag text="RENAMED IN HIS HONOUR · 44 BC" f={f} inF={named + 8} x={70} y={1090} color={C.ink === '' ? C.ivory : C.ivory} size={30} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** LAST CLUE: senate hall, senators close in (no blood); IDES OF MARCH; the famous line gets NO EVIDENCE; a Shakespeare stage. */
const Clue6: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sen = wf('c6', 'Senators');
  const ides = wf('c6', 'Ides');
  const ev = wf('c6', 'evidence');
  const et = wf('c6', 'Et');
  const sh = wf('c6', 'Shakespeare');
  const close = lerp(f, [sen - 6, ides + 14], [0, 1], inOut);
  const quote = lerp(f, [ev - 2, ev + 6], [0, 1]);
  const idesOut = lerp(f, [ev - 10, ev - 3], [1, 0]);
  const stage = lerp(f, [sh - 8, sh + 6], [0, 1], inOut);
  const ring = [-1, 1].flatMap((side) => [0, 1, 2].map((k) => ({side, k})));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - stage}}>
        <Cam d={d} from={1.0} to={1.16} origin="50% 60%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs>
              <radialGradient id="sh6" cx="50%" cy="60%" r="70%"><stop offset="0%" stopColor="#6a3a1a" /><stop offset="60%" stopColor="#2a160a" /><stop offset="100%" stopColor="#0a0604" /></radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#sh6)" />
            {[90, 300, 780, 990].map((x, i) => <rect key={i} x={x - 45} y={280} width={90} height={1150} fill="#5a4a3a" opacity={0.45} />)}
            <rect x={0} y={1430} width={W} height={490} fill="#1a100a" />
            {/* the lone figure at the centre, back view */}
            <g transform="translate(540,1470) scale(1.1)" fill="#050302"><path d="M-80 0 Q-90 -150 -62 -240 Q-40 -300 0 -305 Q40 -300 62 -240 Q86 -160 80 0 Z" /><rect x={-14} y={-330} width={28} height={30} /><ellipse cx={0} cy={-362} rx={34} ry={40} /></g>
            {ring.map(({side, k}) => (
              <Toga key={`${side}${k}`} x={540 + side * (480 - 150 * close - k * 40 + k * 90)} y={1430 + k * 50} s={0.9 - k * 0.06} flip={side > 0} arm={lerp(f, [ides - 6 + k * 2, ides + 6 + k * 2], [0, 1])} fill="#0c0806" />
            ))}
          </svg>
          <Particles n={30} color="#ffcf8a" seed="dust6" size={[2, 4]} speed={0.3} opacity={0.4} />
        </Cam>
      </AbsoluteFill>
      {/* Globe-style stage for Shakespeare */}
      <AbsoluteFill style={{opacity: stage}}>
        <Cam d={d} from={1.1} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#140a06" />
            <rect x={60} y={380} width={960} height={980} fill="#2a1a10" />
            {[0, 1, 2].map((k) => <rect key={k} x={60} y={420 + k * 120} width={960} height={14} fill="#4a3020" />)}
            <path d={`M60 380 Q${300 - 140 * stage} 900 ${220 - 120 * stage} 1360 L60 1360 Z`} fill="#6a1a14" />
            <path d={`M1020 380 Q${780 + 140 * stage} 900 ${860 + 120 * stage} 1360 L1020 1360 Z`} fill="#6a1a14" />
            <rect x={40} y={1360} width={1000} height={70} fill="#5a3a20" />
            <circle cx={540} cy={900} r={260} fill="#ffcf8a" opacity={0.18 * stage} />
            {/* quill + folio */}
            <g transform="translate(540,1140) rotate(-6)">
              <rect x={-190} y={-150} width={380} height={250} fill="#e6d6b0" stroke={C.ink} strokeWidth={4} />
              {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-160} y={-120 + k * 40} width={250 + (k % 2) * 60} height={6} fill={C.ink} opacity={0.6} />)}
              <path d="M150 -260 Q230 -330 260 -420 Q200 -330 160 -230 Z" fill="#efe6d2" />
            </g>
          </svg>
        </Cam>
      </AbsoluteFill>
      <ClueBadge n={6} f={f} last />
      <div style={{opacity: idesOut}}>
        <Title text="IDES OF MARCH" sub="15 MARCH · 44 BC" y={420} f={f} inF={ides - 6} size={86} color={C.ivory} band />
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 420, textAlign: 'center', opacity: quote * (1 - 0.5 * stage)}}>
        <div style={{fontFamily: 'Garamond', fontStyle: 'italic', fontWeight: 700, fontSize: 104, color: C.ivory, background: 'rgba(10,7,4,0.82)', padding: '10px 0', textShadow: '0 4px 20px #000'}}>“Et tu, Brute?”</div>
      </div>
      <div style={{opacity: 1 - stage}}><Stamp text="NO EVIDENCE" f={f} at={et + 6} x={170} y={620} size={88} rot={-7} /></div>
      <Title text="SHAKESPEARE · 1599" sub="A PLAY, 16 CENTURIES LATER" y={640} f={f} inF={sh} size={66} color={C.amber} band />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Reveal: rim-lit stylised profile with laurel wreath (illustrative); flash + name card on "Julius". */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const n = wf('reveal', 'Julius');
  const show = lerp(f, [n - 2, n + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#0b0705" /></svg>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,154,60,${0.25 + 0.35 * show}) 0%, rgba(0,0,0,0) 55%)`}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <RimDef id="rv" rim={0.45 + 0.55 * show} />
          {/* coin-style generic profile bust (stylised) */}
          <g transform="translate(540,800)" filter="url(#rv)">
            <circle r={330} fill="none" stroke={C.gold} strokeWidth={10} opacity={0.35 + 0.5 * show} />
            <g fill="#050302">
              <path d="M-40 -230 Q60 -250 110 -170 Q130 -120 120 -80 L150 -30 L120 -10 Q130 20 110 40 Q120 70 90 90 Q60 120 20 110 L10 190 L-140 190 Q-110 120 -120 40 Q-170 -40 -140 -140 Q-110 -220 -40 -230 Z" />
              <path d="M-170 190 Q-60 150 60 190 L90 300 L-200 300 Z" />
            </g>
            {/* laurel wreath */}
            {new Array(9).fill(0).map((_, i) => {
              const a = (-200 + i * 22) * Math.PI / 180;
              const x = Math.cos(a) * 150 - 20, y = Math.sin(a) * 150 - 60;
              return <ellipse key={i} cx={x} cy={y} rx={30} ry={12} fill={C.gold} opacity={0.5 + 0.5 * show} transform={`rotate(${(a * 180) / Math.PI + 60},${x},${y})`} />;
            })}
          </g>
        </svg>
      </Cam>
      <AbsoluteFill style={{background: '#fff2d8', opacity: lerp(f, [n - 1, n + 2, n + 8], [0, 0.5, 0])}} />
      <Particles n={60} color={C.gold} seed="rvl" size={[2, 5]} speed={0.5} opacity={0.6} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1200, textAlign: 'center', background: 'rgba(10,7,4,0.86)', border: `4px solid ${C.amber}`, padding: '24px 0', opacity: show, scale: String(interpolate(show, [0, 1], [1.3, 1]))}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 100, color: C.amber, letterSpacing: 3, lineHeight: 1.05, textShadow: '0 0 30px rgba(255,150,60,0.6)'}}>JULIUS<br />CAESAR</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 36, color: C.ivory, letterSpacing: 8, marginTop: 12}}>100 – 44 BC</div>
      </div>
      <Tag text="ILLUSTRATIVE" f={f} inF={n} x={70} y={1120} color={C.ivory} size={28} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// captions: reveal line excluded (the name card carries it); spoken numbers merged back to digits
const NUM: Record<string, string> = {fifty: '50'};
const capWords = (() => {
  const ws = timing.words.filter((w) => w.s !== 'reveal');
  const out: typeof ws = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    if (/^three$/i.test(w.w) && /^hundred$/i.test(ws[i + 1]?.w ?? '')) {
      // "three hundred and sixty-five days," → "365 days,"
      out.push({...w, w: '365', t1: ws[i + 3].t1});
      i += 3;
      continue;
    }
    out.push({...w, w: NUM[w.w.toLowerCase()] ?? w.w});
  }
  return out;
})();

const revealF = Math.round((timing.scenes[timing.scenes.length - 1].start - 0.12) * FPS);
const Band: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: lerp(f, [revealF, revealF + 6], [1, 0]), background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.8) 72%, rgba(10,7,4,0.8) 85%, rgba(0,0,0,0) 92%)'}} />;
};
export const CaeVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, c1: Clue1, c2: Clue2, c3: Clue3, c4: Clue4, c5: Clue5, c6: Clue6, reveal: Reveal}} xfade={6} />
    <Band />
    <Captions words={capWords} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['pirates', 'ransom', 'myth', 'mother', 'army', 'river', 'war', 'calendar', 'leap', 'emperor', 'never', 'summer', 'senators', 'march', 'evidence', 'shakespeare']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const caeFrames = Math.ceil((timing.duration + 0.6) * FPS);
