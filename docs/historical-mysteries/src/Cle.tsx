import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/cle_scenes.json';

// hm-cleopatra — GUESSWHO arm (5 Dec 2026). New scenes for this story; Title/Tag/Stamp/ClueBadge follow Cur.tsx.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', gold: '#d8b25a', sea: '#0f3a44', teal: '#5fb3b3'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [12, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string; size?: number}> = ({text, f, inF = 0, x = 70, y = 1190, color = C.ivory, size = 34}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Cinzel', fontSize: size, letterSpacing: 4, color, background: 'rgba(10,7,4,0.8)', border: `2px solid ${color}55`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.55)', whiteSpace: 'nowrap'}}>{text}</div>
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

/** Torch flicker 0..1 */
const flick = (f: number, seed: string) => 0.8 + 0.2 * Math.sin(f / 2.7 + random(seed) * 6) * Math.sin(f / 4.1);

/** Hellenistic-style woman silhouette with a plain diadem band (illustrative; no real portrait, no uraeus). */
const Queen: React.FC<{x: number; y: number; s: number; rim: number; back?: boolean; detail?: number}> = ({x, y, s, rim, back = false, detail = 0}) => {
  const id = `q${Math.round(rim * 100)}${back ? 'b' : 'f'}`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="0" stdDeviation={8 + rim * 16} floodColor={C.fire} floodOpacity={rim * 0.85} />
        </filter>
      </defs>
      <g transform={`translate(${x},${y}) scale(${s})`} filter={`url(#${id})`} fill="#060403">
        {/* draped gown */}
        <path d="M-300 520 Q-280 270 -130 225 L-40 195 L40 195 L130 225 Q280 270 300 520 Z" />
        <rect x={-36} y={110} width={72} height={110} />
        {/* head + hair gathered into a low bun (melon-style hair, generic) */}
        <ellipse cx={0} cy={20} rx={88} ry={112} />
        <ellipse cx={back ? 0 : -70} cy={70} rx={52} ry={44} />
        {/* diadem band */}
        <path d="M-92 -40 Q0 -78 92 -40" fill="none" stroke={C.gold} strokeWidth={10} opacity={0.35 + 0.65 * rim} />
        <path d="M80 -40 L120 40 M90 -36 L136 30" stroke={C.gold} strokeWidth={6} opacity={0.3 + 0.5 * rim} />
        {detail > 0 && (
          <g fill="none" stroke={C.amber} strokeWidth={3} opacity={detail * 0.55}>
            <path d="M-80 -10 Q-60 -90 0 -96 Q60 -90 80 -10" />
            <path d="M-60 0 Q-70 -60 0 -70 Q70 -60 60 0" />
            <path d="M-140 250 Q0 300 140 250" />
          </g>
        )}
      </g>
    </svg>
  );
};

// ───────────── scenes ─────────────

/** HOOK: night seabed off the Egyptian coast, divers' torches + sonar sweep over sunken columns; empty niche. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const two = wf('hook', 'Two');
  const arch = wf('hook', 'archaeologists');
  const sweepX = ((f * 22) % 1500) - 210;
  const count = Math.round(lerp(f, [two - 2, two + 18], [0, 2000]));
  const beam = (bx: number, by: number, ph: number, o: number) => {
    const a = Math.sin(f / 18 + ph) * 18;
    return <path d={`M${bx} ${by} L${bx - 260 + a * 6} ${by + 900} L${bx + 260 + a * 6} ${by + 900} Z`} fill="url(#dbeam)" opacity={o} />;
  };
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0} y={[30, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="seag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1f5a62" /><stop offset="45%" stopColor="#0f3a44" /><stop offset="100%" stopColor="#081c22" /></linearGradient>
            <linearGradient id="dbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff1c8" stopOpacity={0.7} /><stop offset="100%" stopColor="#fff1c8" stopOpacity={0} /></linearGradient>
            <linearGradient id="sonar" x1="0" x2="1"><stop offset="0%" stopColor={C.teal} stopOpacity={0} /><stop offset="80%" stopColor="#a8f0e8" stopOpacity={0.55} /><stop offset="100%" stopColor="#ffffff" stopOpacity={0.9} /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#seag)" />
          {/* caustic light bands */}
          {new Array(7).fill(0).map((_, i) => (
            <path key={i} d={`M${i * 170 - 60 + Math.sin(f / 20 + i) * 40} 0 L${i * 170 + 40 + Math.sin(f / 20 + i) * 40} 0 L${i * 170 + 220} 1300 L${i * 170 + 120} 1300 Z`} fill="#bfe9e6" opacity={0.05 + 0.03 * Math.sin(f / 9 + i)} />
          ))}
          {/* seabed */}
          <path d="M0 1240 Q300 1200 560 1250 T1080 1230 L1080 1920 L0 1920 Z" fill="#2a2a20" />
          <path d="M0 1320 Q400 1290 700 1330 T1080 1320 L1080 1920 L0 1920 Z" fill="#1c1b14" />
          {/* fallen columns + amphorae */}
          <g fill="#4a4434" stroke="#6a604a" strokeWidth={3}>
            <rect x={90} y={1180} width={360} height={70} rx={30} transform="rotate(-6 270 1215)" />
            <rect x={640} y={1060} width={70} height={240} rx={10} />
            <rect x={620} y={1040} width={110} height={30} />
            <path d="M840 1290 q-30 -60 0 -120 l10 -30 l20 0 l10 30 q30 60 0 120 Z" />
            <path d="M520 1300 q-40 -30 -20 -90 l12 -20 l18 6 l0 24 q30 40 -10 80 Z" />
          </g>
          {/* empty stone niche (no sarcophagus) */}
          <g transform="translate(300,860)">
            <path d="M0 330 L0 60 Q110 -20 220 60 L220 330 Z" fill="#14130e" stroke="#7a6c4e" strokeWidth={8} />
            <text x={110} y={250} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={150} fill={C.amber} opacity={0.55 + 0.35 * Math.sin(f / 6)}>?</text>
          </g>
          {/* sonar sweep */}
          <rect x={sweepX} y={0} width={210} height={1340} fill="url(#sonar)" opacity={0.6} />
          {beam(900, 560, 0, lerp(f, [0, 4], [0.7, 0.85]))}
          {beam(170, 640, 2, lerp(f, [arch - 6, arch + 6], [0, 0.85]))}
        </svg>
        {/* diver silhouettes */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[[900, 560, 0], [170, 640, 1]].map(([x, y, k], i) => (
            <g key={i} transform={`translate(${x + Math.sin(f / 15 + i) * 14},${y + Math.cos(f / 17 + i) * 10}) rotate(${k ? 160 : 200})`} opacity={i === 1 ? lerp(f, [arch - 8, arch + 4], [0, 1]) : 1} fill="#06100f">
              <ellipse cx={0} cy={-70} rx={34} ry={90} />
              <circle cx={0} cy={-180} r={30} />
              <path d={`M-20 20 L${-50 + Math.sin(f / 4) * 20} 150 L-10 140 Z M20 20 L${50 - Math.sin(f / 4) * 20} 150 L10 140 Z`} />
              <circle cx={0} cy={6} r={12} fill="#fff1c8" />
            </g>
          ))}
        </svg>
        <Particles n={40} color="#d8f4f0" seed="bub" size={[4, 12]} speed={1.1} dir={[0.1, -1]} opacity={0.5} />
        <Particles n={30} color="#c8bfa0" seed="silt" size={[2, 5]} speed={0.4} dir={[1, 0.2]} opacity={0.45} />
      </Cam>
      <Stamp text="WHO AM I?" f={f} at={-10} x={190} y={140} size={104} rot={-5} color={C.amber} />
      <Title text="HER TOMB: NEVER FOUND" y={380} f={f} inF={-10} size={74} color={C.ivory} band />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: lerp(f, [two - 3, two + 4], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 96, color: C.amber, background: 'rgba(10,7,4,0.75)', padding: '4px 28px', textShadow: '0 0 24px rgba(255,150,60,0.5)'}}>{count.toLocaleString('en-US')}+ YEARS</span>
      </div>
      <Tag text="STILL SEARCHING · 2025" f={f} inF={arch} x={300} y={1120} color={C.ice} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 1: torch-lit throne hall; a young silhouette walks to the throne; diadem descends; AGE ≈ 18 counter. */
const Clue1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c1 = wf('c1', 'Clue');
  const thr = wf('c1', 'throne');
  const eig = wf('c1', 'eighteen.');
  const walk = lerp(f, [0, thr + 4], [0, 1], inOut);
  const crown = lerp(f, [thr - 4, eig + 2], [0, 1]);
  const age = Math.round(lerp(f, [thr, eig + 6], [1, 18]));
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.18} to={1.0} y={[60, 0]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1008" /><stop offset="60%" stopColor="#4a2a12" /><stop offset="100%" stopColor="#120a05" /></linearGradient>
            <radialGradient id="tglow"><stop offset="0%" stopColor="#ffcf7a" stopOpacity={0.9} /><stop offset="100%" stopColor="#ff9a3c" stopOpacity={0} /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#hall)" />
          {/* receding columns */}
          {[[-10, 1], [190, 0.78], [330, 0.6], [690, 0.6], [830, 0.78], [990, 1]].map(([x, sc], i) => (
            <g key={i} transform={`translate(${x},${1500 - 1250 * sc}) scale(${sc})`}>
              <rect x={0} y={0} width={110} height={1250} fill={i % 2 ? '#2a1a0e' : '#33200f'} />
              {new Array(5).fill(0).map((_, k) => <rect key={k} x={12 + k * 20} y={0} width={6} height={1250} fill="#1a1008" />)}
              <rect x={-20} y={-30} width={150} height={40} fill="#3e2714" />
            </g>
          ))}
          {/* torches */}
          {[[150, 760], [930, 760]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={180 * flick(f, `t${i}`)} fill="url(#tglow)" />
              <path d={`M${x - 16} ${y + 10} Q${x} ${y - 70 * flick(f + 3, `h${i}`)} ${x + 16} ${y + 10} Z`} fill="#ffd38a" />
              <rect x={x - 8} y={y + 10} width={16} height={90} fill="#1a0f06" />
            </g>
          ))}
          {/* dais + throne */}
          <path d="M240 1500 L840 1500 L780 1420 L300 1420 Z" fill="#2a1a0c" stroke="#6a4a24" strokeWidth={4} />
          <g transform="translate(540,1420)">
            <path d="M-130 0 L-130 -380 Q-130 -440 -70 -440 L70 -440 Q130 -440 130 -380 L130 0 Z" fill="#160d06" stroke={C.gold} strokeWidth={6} />
            <path d="M-170 0 L-170 -170 L170 -170 L170 0" fill="none" stroke={C.gold} strokeWidth={10} />
            <circle cx={0} cy={-340} r={40} fill="none" stroke={C.gold} strokeWidth={5} opacity={0.7} />
          </g>
          <rect x={0} y={1500} width={W} height={420} fill="#0f0905" />
          <path d="M440 1500 L640 1500 L760 1920 L320 1920 Z" fill="#6a1c14" opacity={0.75} />
        </svg>
        <div style={{position: 'absolute', inset: 0, translate: `0px ${lerp(walk, [0, 1], [380, 0])}px`, scale: String(lerp(walk, [0, 1], [1.35, 1]))}}>
          <Queen x={540} y={1060} s={0.62} rim={0.35 + 0.3 * flick(f, 'qr')} back />
        </div>
        {/* diadem descending */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(540,${lerp(crown, [0, 1], [520, 1018])})`} opacity={crown > 0.01 ? 1 : 0}>
            <path d="M-58 0 Q0 -24 58 0" fill="none" stroke="#ffe08a" strokeWidth={10} />
            <circle cx={0} cy={-12} r={8 + 4 * Math.sin(f / 3)} fill="#fff3c8" opacity={0.9} />
          </g>
        </svg>
      </Cam>
      <Particles n={40} color="#ffcf8a" seed="emb1" size={[2, 5]} speed={0.8} dir={[0.2, -1]} opacity={0.6} />
      <ClueBadge n={1} f={f} />
      <Title text="GUESS WHO" sub="BEFORE THE END" y={380} f={f} inF={-4} size={88} color={C.ivory} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: lerp(f, [thr - 2, thr + 6], [0, 1])}}>
        <span style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 88, color: C.amber, background: 'rgba(10,7,4,0.8)', padding: '4px 30px'}}>QUEEN AT ≈{age}</span>
      </div>
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

/** CLUE 2: parchment map, route from Macedonia south over the sea to a "?" pin; general's helmet + family branches. */
const Clue2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c2', 'Clue');
  const loc = wf('c2', 'locals.');
  const gr = wf('c2', 'Greeks,');
  const alex = wf('c2', 'Alexander');
  const gen = wf('c2', 'generals.');
  const route = lerp(f, [4, gr + 10], [0, 1], inOut);
  const helm = lerp(f, [alex - 6, alex + 6], [0, 1]);
  const tree = lerp(f, [gen - 4, gen + 16], [0, 1]);
  const P = [[330, 560], [420, 760], [520, 960], [640, 1180], [760, 1330]];
  const path = `M${P[0][0]} ${P[0][1]} C 380 760, 600 900, 640 1180 S 740 1300, 760 1330`;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} origin="55% 60%" rot={[-1.5, 0.5]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="parch" cx="50%" cy="45%" r="75%"><stop offset="0%" stopColor="#d9bf8a" /><stop offset="70%" stopColor="#a8854e" /><stop offset="100%" stopColor="#4a3218" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="#1a1008" />
          <rect x={30} y={240} width={1020} height={1400} rx={20} fill="url(#parch)" />
          {/* stylised coast: northern landmass, sea, southern coast (schematic, not to scale) */}
          <path d="M30 240 L1050 240 L1050 520 Q880 600 760 520 Q640 470 560 560 Q470 650 380 600 Q260 520 160 600 Q90 650 30 620 Z" fill="#8a6a3a" opacity={0.55} />
          <path d="M30 1640 L30 1360 Q200 1300 380 1340 Q560 1390 700 1330 Q880 1260 1050 1320 L1050 1640 Z" fill="#8a6a3a" opacity={0.55} />
          {new Array(8).fill(0).map((_, i) => <path key={i} d={`M${100 + i * 120} ${900 + (i % 3) * 90} q30 -14 60 0 t60 0`} stroke="#6a5030" strokeWidth={3} fill="none" opacity={0.5} />)}
          <text x={300} y={420} fontFamily="Cinzel" fontWeight={700} fontSize={54} fill="#3a2410">MACEDONIA</text>
          <path d={path} fill="none" stroke={C.blood} strokeWidth={10} strokeDasharray={2000} strokeDashoffset={2000 * (1 - route)} strokeLinecap="round" />
          <circle cx={P[0][0]} cy={P[0][1]} r={18} fill={C.blood} />
          <g transform={`translate(760,1330) scale(${lerp(route, [0.85, 1], [0, 1])})`}>
            <circle r={52} fill={C.blood} />
            <text y={26} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={74} fill={C.ivory}>?</text>
          </g>
        </svg>
      </Cam>
      {/* general's crested helmet (generic Hellenistic) + family branches */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(800,${lerp(helm, [0, 1], [700, 640])}) scale(${0.9 + 0.1 * helm})`} opacity={helm}>
          <circle r={150} fill="rgba(10,7,4,0.75)" stroke={C.gold} strokeWidth={4} />
          <path d="M-80 60 Q-90 -60 0 -80 Q90 -60 80 60 L60 60 L55 0 L20 0 L20 80 L-20 80 L-20 0 L-55 0 L-60 60 Z" fill={C.gold} />
          <path d={`M-70 -70 Q0 -170 ${70 + Math.sin(f / 5) * 6} -70`} stroke={C.blood} strokeWidth={26} fill="none" />
        </g>
        <g stroke={C.gold} strokeWidth={6} fill="none" opacity={tree}>
          <path d={`M800 790 L800 ${790 + 140 * tree}`} />
          <path d={`M800 930 L${800 - 150 * tree} 1010 M800 930 L${800 + 150 * tree} 1010`} />
          {[650, 800, 950].map((x, i) => <circle key={i} cx={x} cy={1010 + (i === 1 ? -80 : 0)} r={20 * tree} fill={C.gold} />)}
        </g>
      </svg>
      <ClueBadge n={2} f={f - c} />
      <Tag text="NOT LOCALS · GREEK, FROM MACEDONIA" f={f} inF={loc - 2} x={70} y={1150} color={C.amber} />
      <Tag text="ONE OF ALEXANDER'S GENERALS" f={f} inF={alex + 2} x={70} y={1230} color={C.ivory} size={32} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 3: an ancient writer's scroll; illustrative scripts float up as "many languages"; row of kings with sealed lips. */
const Clue3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c3', 'Clue');
  const anc = wf('c3', 'ancient');
  const many = wf('c3', 'languages.');
  const kings = wf('c3', 'kings');
  const local = wf('c3', 'local');
  const unroll = lerp(f, [anc - 6, anc + 12], [0, 1], inOut);
  const scripts = ['ΧΑΙΡΕ', 'SALVE', 'ΛΟΓΟΣ', 'ϢⲀϪⲈ', 'VERBA', 'ΦΩΝΗ'];
  const kingIn = lerp(f, [kings - 6, kings + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.06} to={1.0} x={[20, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="lamp3" cx="50%" cy="55%" r="70%"><stop offset="0%" stopColor="#7a4a1c" /><stop offset="100%" stopColor="#0d0805" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#lamp3)" />
          {/* scroll */}
          <g transform="translate(540,1000)">
            <rect x={-420 * unroll} y={-170} width={840 * unroll} height={340} fill="#d6bc88" stroke="#8a6a3a" strokeWidth={4} />
            {new Array(6).fill(0).map((_, i) => <rect key={i} x={-380 * unroll} y={-130 + i * 48} width={(700 - (i % 2) * 120) * unroll} height={10} fill="#5a3e1e" opacity={0.55} />)}
            <rect x={-440 * unroll - 30} y={-190} width={40} height={380} rx={14} fill="#5a3a1a" />
            <rect x={420 * unroll - 10} y={-190} width={40} height={380} rx={14} fill="#5a3a1a" />
          </g>
          {/* oil lamp */}
          <g transform="translate(860,1330)">
            <ellipse cx={0} cy={0} rx={90} ry={30} fill="#3a2410" />
            <path d={`M70 -10 Q90 ${-70 * flick(f, 'lamp')} 110 -10 Z`} fill="#ffd38a" />
            <circle cx={90} cy={-30} r={120} fill="#ffb05a" opacity={0.15 * flick(f + 2, 'lg')} />
          </g>
        </svg>
      </Cam>
      {/* floating scripts */}
      {scripts.map((s, i) => {
        const t0 = anc + 8 + i * 5;
        const o = lerp(f, [t0, t0 + 6], [0, 1]) * lerp(f, [kings, kings + 8], [1, 0.25]);
        const y = 640 + Math.floor(i / 3) * 110 - Math.min(40, (f - t0) * 1.2);
        return <div key={i} style={{position: 'absolute', left: 80 + (i % 3) * 330 + (Math.floor(i / 3) ? 120 : 0), top: y, fontFamily: 'Garamond', fontWeight: 700, fontSize: 64, color: C.amber, opacity: f > t0 ? o : 0, textShadow: '0 0 18px rgba(255,160,60,0.7)', rotate: `${(i % 2 ? 1 : -1) * 6}deg`}}>{s}</div>;
      })}
      {/* row of crowned king silhouettes, lips sealed */}
      <svg width={W} height={H} style={{position: 'absolute'}} opacity={kingIn}>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${140 + i * 200},${lerp(f, [kings - 6 + i * 2, kings + 6 + i * 2], [1700, 1480])})`} fill="#060403">
            <path d="M-80 260 Q-70 120 0 110 Q70 120 80 260 Z" />
            <circle cx={0} cy={50} r={60} />
            <path d="M-50 0 L-40 -40 L-15 -10 L0 -50 L15 -10 L40 -40 L50 0 Z" fill={C.gold} opacity={0.8} />
            <rect x={-26} y={70} width={52} height={10} fill={C.blood} opacity={lerp(f, [local - 4 + i * 2, local + 2 + i * 2], [0, 1])} />
          </g>
        ))}
      </svg>
      <ClueBadge n={3} f={f - c} />
      <Tag text="ANCIENT ACCOUNT · PLUTARCH" f={f} inF={anc} x={70} y={420} color={C.ivory} />
      <Title text="MANY LANGUAGES" y={500} f={f} inF={many - 4} size={78} color={C.amber} />
      <Stamp text="NEVER LEARNED IT" f={f} at={local + 2} x={110} y={1120} size={70} rot={-6} />
      <Tag text="SCRIPTS ILLUSTRATIVE" f={f} inF={anc + 10} x={640} y={1650} color={C.fog} size={26} />
      <Vignette strength={0.62} />
    </AbsoluteFill>
  );
};

/** CLUE 4 (myth-buster): a bronze mirror stays fogged; FAMOUS BEAUTY struck out; her voice ripples to a turning crowd. */
const Clue4: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c4', 'Clue');
  const beauty = wf('c4', 'beauty');
  const stun = wf('c4', 'stunned');
  const conv = wf('c4', 'conversation,');
  const voice = wf('c4', 'voice.');
  const strike = lerp(f, [stun - 2, stun + 8], [0, 1]);
  const talk = lerp(f, [conv - 6, conv + 4], [0, 1]);
  const turn = lerp(f, [conv, voice + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} origin="50% 40%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="mir" cx="40%" cy="35%" r="70%"><stop offset="0%" stopColor="#f2d9a2" /><stop offset="60%" stopColor="#b8873e" /><stop offset="100%" stopColor="#5a3a14" /></radialGradient>
            <radialGradient id="room4" cx="50%" cy="40%" r="80%"><stop offset="0%" stopColor="#5a3416" /><stop offset="100%" stopColor="#0c0704" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#room4)" />
          {/* bronze hand mirror, fogged (no face shown) */}
          <g transform={`translate(540,${760 - talk * 120}) rotate(${Math.sin(f / 20) * 4}) scale(${1 - 0.35 * talk})`}>
            <rect x={-26} y={240} width={52} height={300} rx={20} fill="#6a4a1c" />
            <circle r={270} fill="url(#mir)" stroke="#8a6224" strokeWidth={14} />
            <circle r={250} fill="#efe6d2" opacity={0.35 + 0.1 * Math.sin(f / 8)} />
            {new Array(12).fill(0).map((_, i) => <circle key={i} cx={Math.cos(i + f / 40) * 120} cy={Math.sin(i * 1.7 + f / 50) * 120} r={70} fill="#ffffff" opacity={0.08} />)}
          </g>
        </svg>
      </Cam>
      {/* voice rings */}
      <svg width={W} height={H} style={{position: 'absolute'}} opacity={talk}>
        {new Array(5).fill(0).map((_, i) => {
          const r = ((f * 6 + i * 70) % 350) + 40;
          return <circle key={i} cx={540} cy={640} r={r} fill="none" stroke={C.amber} strokeWidth={6} opacity={(1 - r / 390) * 0.9} />;
        })}
        {/* listeners turning toward her */}
        {[[120, 1, -1], [300, 0.85, -1], [780, 0.85, 1], [960, 1, 1]].map(([x, s, dir], i) => (
          <g key={i} transform={`translate(${x},1560) scale(${s * (1 - 0.25 * turn * (dir as number) * (dir as number))},${s})`} fill="#050302">
            <path d="M-80 0 L-60 -300 Q0 -340 60 -300 L80 0 Z" />
            <circle cx={(dir as number) * -18 * turn} cy={-340} r={46} />
          </g>
        ))}
      </svg>
      <ClueBadge n={4} f={f - c} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center', opacity: lerp(f, [beauty - 4, beauty + 4], [0, 1])}}>
        <span style={{position: 'relative', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 76, color: C.ivory, background: 'rgba(10,7,4,0.8)', padding: '4px 26px'}}>
          FAMOUS BEAUTY?
          <span style={{position: 'absolute', left: 14, top: '50%', height: 10, width: `${strike * 94}%`, background: C.blood}} />
        </span>
      </div>
      <Title text="HER VOICE" sub="ANCIENT ACCOUNT" y={1230} f={f} inF={voice - 4} size={92} color={C.amber} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 5 (signature): a time ruler — Great Pyramid ~2560 BC | her ~30 BC | Moon landing 1969 — the bars race. */
const Clue5: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = wf('c5', 'Clue');
  const moon = wf('c5', 'Moon');
  const pyr = wf('c5', 'Pyramid.');
  const x0 = 110, x1 = 970; // -2560 .. 1969
  const X = (yr: number) => x0 + ((yr + 2560) / (1969 + 2560)) * (x1 - x0);
  const right = lerp(f, [moon - 6, moon + 14], [0, 1], inOut);
  const left = lerp(f, [pyr - 18, pyr + 6], [0, 1], inOut);
  const her = X(-30);
  const ty = 860;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.08} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="dusk5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a0d16" /><stop offset="55%" stopColor="#3a2414" /><stop offset="100%" stopColor="#0c0805" /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#dusk5)" />
          {new Array(60).fill(0).map((_, i) => <circle key={i} cx={random(`s${i}`) * W} cy={random(`t${i}`) * 600} r={1 + random(`r${i}`) * 2} fill="#fff" opacity={0.3 + 0.4 * Math.sin(f / 8 + i)} />)}
          {/* pyramid (left) */}
          <g transform={`translate(${X(-2560) + 40},${ty - 60}) scale(${0.85 + 0.15 * left})`}>
            <path d="M-130 0 L0 -190 L130 0 Z" fill="#c8964e" />
            <path d="M0 -190 L130 0 L40 0 Z" fill="#8a5a24" />
          </g>
          {/* moon + lander (right) */}
          <g transform={`translate(${X(1969) - 50},${ty - 120})`} opacity={lerp(f, [moon - 6, moon + 2], [0, 1])}>
            <circle r={90} fill="#d8d8d0" />
            <circle cx={-30} cy={-20} r={18} fill="#b8b8b0" />
            <circle cx={30} cy={30} r={12} fill="#b8b8b0" />
            <g transform={`translate(0,${-150 - Math.sin(f / 6) * 8})`} fill="#e8e0c8">
              <path d="M-30 0 L30 0 L22 -40 L-22 -40 Z" />
              <path d="M-30 0 L-50 34 M30 0 L50 34" stroke="#e8e0c8" strokeWidth={5} />
            </g>
          </g>
          {/* ruler */}
          <rect x={x0} y={ty + 40} width={x1 - x0} height={10} fill={C.ivory} opacity={0.5} />
          {/* bar: her → moon */}
          <rect x={her} y={ty + 90} width={(X(1969) - her) * right} height={60} fill={C.ice} />
          {/* bar: pyramid → her */}
          <rect x={her - (her - X(-2560)) * left} y={ty + 220} width={(her - X(-2560)) * left} height={60} fill={C.amber} />
          {/* her marker */}
          <g transform={`translate(${her},${ty + 45})`}>
            <path d={`M0 ${-20 - 6 * Math.sin(f / 4)} L-22 -60 L22 -60 Z`} fill={C.fire} />
            <rect x={-4} y={-10} width={8} height={300} fill={C.fire} />
          </g>
        </svg>
      </Cam>
      <ClueBadge n={5} f={f - c} />
      <Tag text="HER · c. 30 BC" f={f} inF={0} x={X(-30) - 140} y={640} color={C.fire} />
      <Tag text="≈2,000 YRS → MOON 1969" f={f} inF={moon} x={560} y={1020} color={C.ice} size={30} />
      <Tag text="PYRAMID c. 2560 BC · ≈2,500 YRS" f={f} inF={pyr - 10} x={90} y={1150} color={C.amber} size={30} />
      <Title text="CLOSER TO THE MOON LANDING" y={300} f={f} inF={moon - 2} size={68} color={C.ivory} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** LAST CLUE: two Roman profiles on coins (generic, illustrative), then burning fleet at sea + eagle standard. */
const Clue6: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const caes = wf('c6', 'Caesar.');
  const mark = wf('c6', 'Mark');
  const lost = wf('c6', 'lost');
  const emp = wf('c6', 'emperor.');
  const coin = (t0: number) => lerp(f, [t0 - 6, t0 + 4], [0, 1]);
  const sea = lerp(f, [lost - 8, lost + 4], [0, 1]);
  const Coin: React.FC<{x: number; t0: number; label: string}> = ({x, t0, label}) => {
    const s = coin(t0);
    return (
      <div style={{position: 'absolute', inset: 0, opacity: s * (1 - sea), translate: `0px ${(1 - s) * -200}px`}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${x},640) scale(${Math.max(0.2, Math.abs(Math.cos((f - t0) / 22)))},1)`}>
            <circle r={170} fill="#c9a24e" stroke="#6a4a14" strokeWidth={8} />
            <circle r={150} fill="none" stroke="#8a6a24" strokeWidth={4} strokeDasharray="6 8" />
            {/* generic laurelled male profile */}
            <path d="M-40 110 L-40 60 Q-90 40 -80 -20 Q-70 -100 10 -100 Q70 -95 70 -30 L95 0 L70 10 L80 40 L60 50 Q50 90 0 80 L0 110 Z" fill="#7a5a1c" />
            <path d="M-70 -60 Q-10 -120 60 -70" stroke="#3e7a2a" strokeWidth={10} fill="none" strokeDasharray="12 6" />
          </g>
        </svg>
        <Tag text={label} f={f} inF={t0} x={x - 150} y={840} color={C.gold} />
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} y={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="sky6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#120a08" /><stop offset="60%" stopColor="#6a2a10" /><stop offset="100%" stopColor="#1a0c06" /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#sky6)" />
          <g opacity={sea}>
            <rect x={0} y={1200} width={W} height={720} fill="#0a1418" />
            {new Array(6).fill(0).map((_, i) => <path key={i} d={`M0 ${1240 + i * 60} q135 ${-14 + Math.sin(f / 6 + i) * 8} 270 0 t270 0 t270 0 t270 0`} stroke="#2a3a40" strokeWidth={4} fill="none" />)}
            {[[200, 1230, 1], [520, 1260, 0.8], [830, 1225, 1.1]].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x},${y + Math.sin(f / 9 + i) * 6}) scale(${s})`}>
                <path d="M-120 0 L120 0 L90 40 L-90 40 Z" fill="#0a0604" />
                <rect x={-4} y={-160} width={8} height={160} fill="#0a0604" />
                <path d="M4 -150 L80 -60 L4 -60 Z" fill="#2a1a10" />
                <path d={`M-40 0 Q-20 ${-140 * flick(f, `fl${i}`)} 0 0 Q20 ${-120 * flick(f + 5, `fm${i}`)} 40 0 Z`} fill={C.fire} opacity={0.9} />
                <circle cx={0} cy={-40} r={160} fill="#ff7a2a" opacity={0.15} />
              </g>
            ))}
          </g>
        </svg>
      </Cam>
      <Particles n={50} color="#ffb060" seed="ash6" size={[2, 6]} speed={1} dir={[0.3, -1]} opacity={0.7} />
      <Coin x={300} t0={2} label="JULIUS CAESAR" />
      <Coin x={780} t0={mark} label="MARK ANTONY" />
      {/* eagle standard rising */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540,${lerp(f, [emp - 14, emp + 4], [1500, 980])})`} opacity={lerp(f, [emp - 14, emp - 4], [0, 1])}>
          <rect x={-8} y={0} width={16} height={600} fill="#2a1a08" />
          <path d="M0 -10 L-130 -90 L-60 -60 L-110 -130 L-30 -80 L0 -150 L30 -80 L110 -130 L60 -60 L130 -90 Z" fill={C.gold} />
        </g>
      </svg>
      <ClueBadge n={6} f={f} last />
      <Tag text="ACTIUM · 31 BC" f={f} inF={lost} x={70} y={640} color={C.fire} />
      <Tag text="OCTAVIAN → AUGUSTUS" f={f} inF={emp - 2} x={560} y={640} color={C.ivory} size={30} />
      <Tag text="COINS ILLUSTRATIVE" f={f} inF={caes} x={680} y={420} color={C.fog} size={26} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = wf('reveal', 'Cleopatra.');
  const show = lerp(f, [m - 2, m + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#0b0705" /></svg>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(255,154,60,${0.2 + 0.35 * show}) 0%, rgba(0,0,0,0) 55%)`}} />
        <Queen x={540} y={640} s={1.25} rim={0.45 + 0.55 * show} detail={show} />
      </Cam>
      <AbsoluteFill style={{background: '#fff2d8', opacity: lerp(f, [m - 1, m + 2, m + 8], [0, 0.5, 0])}} />
      <Particles n={60} color={C.gold} seed="rvl" size={[2, 5]} speed={0.5} opacity={0.6} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 1180, textAlign: 'center', background: 'rgba(10,7,4,0.86)', border: `4px solid ${C.amber}`, padding: '24px 0', opacity: show, scale: String(interpolate(show, [0, 1], [1.3, 1]))}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 104, color: C.amber, letterSpacing: 4, lineHeight: 1, textShadow: '0 0 30px rgba(255,150,60,0.6)'}}>CLEOPATRA VII</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 36, color: C.ivory, letterSpacing: 8, marginTop: 12}}>c. 69 – 30 BC</div>
      </div>
      <Tag text="ILLUSTRATIVE" f={f} inF={m} x={70} y={1070} color={C.ivory} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// captions: reveal line excluded (the name card carries it); spoken numbers merged back to digits
const capWords = (() => {
  const ws = timing.words.filter((w) => w.s !== 'reveal');
  const out: typeof ws = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    if (/^two$/i.test(w.w) && ws[i + 1] && /^thousand$/i.test(ws[i + 1].w)) { out.push({...w, w: '2,000', t1: ws[i + 1].t1}); i++; continue; }
    out.push({...w, w: w.w.replace(/^eighteen\.$/i, '18.')});
  }
  return out;
})();

export const CleVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, c1: Clue1, c2: Clue2, c3: Clue3, c4: Clue4, c5: Clue5, c6: Clue6, reveal: Reveal}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.8) 72%, rgba(10,7,4,0.8) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['tomb', 'throne', '18', 'greeks', 'alexander', 'languages', 'local', 'beauty', 'voice', 'moon', 'pyramid', 'caesar', 'antony', 'emperor']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const cleFrames = Math.ceil((timing.duration + 0.6) * FPS);
