import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/tes_scenes.json';

// hm-tesla — GUESSWHO arm (11 Dec 2026). New scenes for this story; Title/Tag/Stamp/ClueBadge/flick/RimDef follow Cae.tsx.
// Red line: no name, no face, no coil-and-moustache portrait before the reveal scene. The car is generic (no logo).
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#c8bfae', gold: '#d8b25a', parch: '#d9bf8a', ink: '#3a2410', arc: '#cfe8ff', night: '#0d1420'};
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

const N_CLUES = 7;
const ClueBadge: React.FC<{n: number; f: number; last?: boolean}> = ({n, f, last}) => {
  const s = lerp(f, [0, 8], [0, 1]);
  return (
    <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s}}>
      <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 66, letterSpacing: 8, color: last ? C.fire : C.amber, background: 'rgba(10,7,4,0.8)', border: `3px solid ${last ? C.fire : C.amber}`, padding: '6px 34px', scale: String(interpolate(s, [0, 1], [1.4, 1])), textShadow: '0 4px 18px #000'}}>
        {last ? 'LAST CLUE' : `CLUE ${n}/${N_CLUES}`}
      </div>
      <div style={{display: 'flex', gap: 12, marginTop: 18}}>
        {new Array(N_CLUES).fill(0).map((_, i) => (
          <div key={i} style={{width: 42, height: 10, borderRadius: 5, background: i < n ? (last ? C.fire : C.amber) : 'rgba(239,230,210,0.25)', boxShadow: i === n - 1 ? `0 0 ${10 + 6 * Math.sin(f / 4)}px ${C.amber}` : undefined}} />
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

/** Jagged electric arc between two points; re-seeded every 2 frames so it crackles. */
const Arc: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; seed: string; amp?: number; w?: number; o?: number}> = ({x1, y1, x2, y2, f, seed, amp = 40, w = 5, o = 1}) => {
  const k = Math.floor(f / 2);
  const pts = new Array(11).fill(0).map((_, i) => {
    const t = i / 10;
    const j = i === 0 || i === 10 ? 0 : (random(`${seed}-${k}-${i}`) - 0.5) * amp * 2;
    return `${x1 + (x2 - x1) * t + j * 0.4},${y1 + (y2 - y1) * t + j}`;
  });
  return (
    <g opacity={o}>
      <polyline points={pts.join(' ')} stroke={C.arc} strokeWidth={w * 3} fill="none" opacity={0.25} />
      <polyline points={pts.join(' ')} stroke="#ffffff" strokeWidth={w} fill="none" />
    </g>
  );
};

/** Tall thin labourer in a long coat and cap (back/side silhouette), swinging a shovel. */
const Digger: React.FC<{x: number; y: number; s: number; swing: number; fill?: string}> = ({x, y, s, swing, fill = '#070504'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={fill}>
    <path d="M-70 0 L-62 -250 Q-40 -300 0 -305 Q40 -300 62 -250 L70 0 Z" />
    <rect x={-14} y={-335} width={28} height={34} />
    <ellipse cx={0} cy={-370} rx={34} ry={40} />
    <path d="M-42 -392 Q0 -430 42 -392 L56 -386 L-40 -382 Z" />
    <g transform={`translate(30,-250) rotate(${-40 + 95 * swing})`}>
      <rect x={-12} y={0} width={24} height={130} rx={10} />
      <g transform="translate(0,120) rotate(-90)">
        <rect x={-6} y={-10} width={12} height={240} fill="#1a120a" />
        <path d="M-46 228 L46 228 L36 320 Q0 345 -36 320 Z" fill="#5a5048" />
      </g>
    </g>
  </g>
);

/** Pigeon silhouette (wings 0..1 = folded..spread). */
const Pigeon: React.FC<{x: number; y: number; s: number; wing: number; flip?: boolean; fill?: string}> = ({x, y, s, wing, flip, fill = '#4c505a'}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill={fill}>
    <ellipse cx={0} cy={0} rx={46} ry={26} />
    <circle cx={40} cy={-24} r={16} />
    <path d="M54 -26 L70 -20 L54 -16 Z" fill="#c9a46a" />
    <path d="M-40 -4 L-86 -14 L-80 10 Z" />
    <path d={`M-10 -12 Q-30 ${-12 - 70 * wing} -70 ${-20 - 50 * wing} Q-40 -6 -10 0 Z`} fill="#6c707a" />
    <rect x={-6} y={20} width={4} height={18} fill="#a0503c" /><rect x={8} y={20} width={4} height={18} fill="#a0503c" />
  </g>
);

// ───────────── scenes ─────────────

/** HOOK: night street, a lone digger in a trench under the gas lamp; a telegraph wire overhead crackles with an arc. WHO AM I? already on frame 0. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gen = wf('hook', 'genius');
  const sur = wf('hook', 'survive.');
  const gue = wf('hook', 'Guess');
  const swing = 0.5 + 0.5 * Math.sin(f / 5.5);
  const flash = lerp(f, [gen - 1, gen + 2, gen + 10], [0, 1, 0.15]);
  const arcO = Math.max(0.25 + 0.2 * Math.sin(f / 3), flash);
  const dirt = Math.max(0, Math.sin(f / 5.5 - 1.2));
  const push = lerp(f, [gue - 4, gue + 14], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.14} to={1.0} x={[20, -24]} rot={[-1, 0.4]}>
        <AbsoluteFill style={{scale: String(1 + 0.08 * push), transformOrigin: '50% 60%'}}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="hsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0c1018" /><stop offset="45%" stopColor="#2b2230" /><stop offset="70%" stopColor="#7a4a26" /><stop offset="100%" stopColor="#1a0f08" /></linearGradient>
              <radialGradient id="hlamp"><stop offset="0%" stopColor="#ffe2a0" /><stop offset="40%" stopColor="#ffa24a" stopOpacity={0.55} /><stop offset="100%" stopColor="#ff8a30" stopOpacity={0} /></radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#hsk)" />
            {/* 1880s skyline with lit windows */}
            {[[0, 980, 170, 420], [150, 900, 140, 500], [280, 1010, 200, 390], [470, 860, 120, 540], [580, 960, 180, 440], [750, 900, 150, 500], [890, 1000, 190, 400]].map(([x, y, w, h], i) => (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} fill="#120c0a" />
                {new Array(8).fill(0).map((_, k) => (
                  <rect key={k} x={x + 18 + (k % 3) * (w / 3.4)} y={y + 40 + Math.floor(k / 3) * 90} width={18} height={30} fill="#ffc46a" opacity={random(`w${i}-${k}`) > 0.45 ? 0.75 * flick(f, `w${i}${k}`) : 0.08} />
                ))}
              </g>
            ))}
            {/* telegraph poles + wires with a live arc */}
            <rect x={110} y={560} width={18} height={860} fill="#0a0706" />
            <rect x={950} y={600} width={18} height={820} fill="#0a0706" />
            <rect x={70} y={580} width={100} height={12} fill="#0a0706" /><rect x={910} y={620} width={100} height={12} fill="#0a0706" />
            <path d="M120 586 Q540 700 960 626" stroke="#0a0706" strokeWidth={5} fill="none" />
            <path d="M120 600 Q540 730 960 640" stroke="#0a0706" strokeWidth={4} fill="none" />
            <Arc x1={430} y1={662} x2={610} y2={690} f={f} seed="ha" amp={34} w={4 + 3 * flash} o={arcO} />
            <circle cx={520} cy={676} r={90 + 160 * flash} fill={C.arc} opacity={0.1 + 0.35 * flash} style={{filter: 'blur(40px)'}} />
            {/* gas lamp */}
            <rect x={760} y={980} width={14} height={520} fill="#0a0706" />
            <circle cx={767} cy={960} r={260} fill="url(#hlamp)" opacity={flick(f, 'lamp')} />
            <path d="M740 930 L794 930 L786 990 L748 990 Z" fill="#ffd98a" />
            {/* street + trench */}
            <rect x={0} y={1180} width={W} height={740} fill="#1a110b" />
            <path d="M0 1180 L1080 1180 L1080 1220 L0 1220 Z" fill="#4a2e18" />
            <rect x={200} y={1210} width={640} height={720} fill="#060403" />
            <ellipse cx={560} cy={1040} rx={260} ry={340} fill="#ff9a3c" opacity={0.2 * flick(f, 'rim')} style={{filter: 'blur(60px)'}} />
            <Digger x={520} y={1400} s={1.45} swing={swing} fill="#0b0806" />
            {/* flying dirt */}
            {new Array(14).fill(0).map((_, i) => {
              const r = random(`dirt${i}`);
              return <circle key={i} cx={700 + r * 220 + dirt * 120} cy={1180 - dirt * (120 + r * 240) + r * 40} r={6 + r * 10} fill="#5a3a22" opacity={dirt} />;
            })}
            {/* dirt mound foreground */}
            <path d="M0 1560 Q200 1420 400 1500 Q520 1560 560 1920 L0 1920 Z" fill="#2a1a10" />
            <path d="M780 1920 Q840 1650 1080 1600 L1080 1920 Z" fill="#24160c" />
          </svg>
          <Particles n={50} color="#cfd6dc" seed="rain" size={[2, 4]} speed={3} dir={[0.2, 1]} opacity={0.35} />
        </AbsoluteFill>
      </Cam>
      <Stamp text="WHO AM I?" f={f} at={-10} x={210} y={250} size={104} rot={-6} color={C.amber} />
      <Tag text="A GENIUS, DIGGING DITCHES" f={f} inF={sur - 12} x={190} y={460} color={C.ice} size={36} />
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 12, opacity: push}}>
        {new Array(N_CLUES).fill(0).map((_, i) => <div key={i} style={{width: 42, height: 10, borderRadius: 5, background: 'rgba(239,230,210,0.35)'}} />)}
      </div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** CLUE 1: parchment map of the Austrian Empire; a pin drops on a mountain village; a modern border labelled TODAY: CROATIA draws over it. */
const Clue1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const born = wf('c1', 'born');
  const yr = wf('c1', 'eighteen');
  const cro = wf('c1', "today's");
  const pin = lerp(f, [born, born + 8], [0, 1]);
  const border = lerp(f, [cro - 2, cro + 22], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.22} x={[0, 60]} y={[0, 40]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#21170e" />
          <g transform="rotate(-4,540,960)">
            <rect x={60} y={380} width={960} height={1200} fill={C.parch} />
            <rect x={60} y={380} width={960} height={1200} fill="none" stroke={C.ink} strokeWidth={6} />
            {/* stylised coastline (Adriatic) + rivers */}
            <path d="M60 980 Q240 900 330 1010 Q400 1100 520 1180 Q640 1270 720 1420 Q760 1500 820 1580 L60 1580 Z" fill="#8fa3a8" opacity={0.55} />
            <path d="M300 420 Q420 560 520 640 Q640 720 820 760 Q900 780 1020 820" stroke="#5a7a86" strokeWidth={6} fill="none" opacity={0.6} />
            {/* mountains (Velebit) */}
            {new Array(9).fill(0).map((_, i) => <path key={i} d={`M${330 + i * 42} ${1000 + i * 18} l22 -40 l22 40 Z`} fill={C.ink} opacity={0.55} />)}
            <text x={600} y={520} fontFamily="Cinzel" fontSize={42} fill={C.ink} opacity={0.75} textAnchor="middle">AUSTRIAN EMPIRE</text>
            <text x={250} y={1400} fontFamily="Garamond" fontStyle="italic" fontSize={40} fill="#3a4a50" opacity={0.8}>Adriatic Sea</text>
            {/* modern border */}
            <path d="M200 860 Q360 820 470 880 Q600 940 640 1060 Q700 1180 760 1300" stroke={C.blood} strokeWidth={7} strokeDasharray="22 14" fill="none" pathLength={1} strokeDashoffset={0} opacity={border} />
            {/* pin */}
            <g transform={`translate(470,${1010 - 120 * (1 - pin)})`} opacity={pin}>
              <circle r={70 * pin} fill={C.fire} opacity={0.25 * flick(f, 'pin')} />
              <path d="M0 0 L-22 -50 Q0 -86 22 -50 Z" fill={C.blood} />
              <circle cy={-56} r={12} fill={C.ivory} />
            </g>
          </g>
        </svg>
        <Particles n={30} color={C.gold} seed="m1" size={[2, 4]} speed={0.4} opacity={0.4} />
      </Cam>
      <ClueBadge n={1} f={f} />
      <Tag text="1856 · A MOUNTAIN VILLAGE" f={f} inF={yr} x={150} y={330} color={C.amber} size={38} />
      <Tag text="TODAY: CROATIA" f={f} inF={cro + 4} x={560} y={1220} color={C.ivory} size={40} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 2: dawn harbour, a steamship arrives; a hand opens on four coins; then a lamp-lit workshop where a row of bulbs switches on. */
const Clue2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const four = wf('c2', 'four');
  const boss = wf('c2', 'His');
  const ed = wf('c2', 'Edison.');
  const ship = lerp(f, [0, four], [-260, 0], inOut);
  const hand = lerp(f, [four - 4, four + 8], [0, 1]);
  const lab = lerp(f, [boss - 4, boss + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - lab}}>
        <Cam d={d} from={1.08} to={1.0} x={[-30, 20]}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="c2s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1c2430" /><stop offset="55%" stopColor="#b07a4a" /><stop offset="68%" stopColor="#f0c890" /><stop offset="100%" stopColor="#1a1410" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#c2s)" />
            {/* distant city */}
            {new Array(14).fill(0).map((_, i) => <rect key={i} x={i * 80} y={1100 - random(`nyc${i}`) * 160} width={70} height={300} fill="#3a2c26" opacity={0.75} />)}
            <rect x={0} y={1240} width={W} height={680} fill="#1c1a1c" />
            {new Array(9).fill(0).map((_, i) => <path key={i} d={`M0 ${1260 + i * 70} q135 ${Math.sin(f / 7 + i) * 8} 270 0 t270 0 t270 0 t270 0`} stroke="#d8a46a" strokeWidth={3} fill="none" opacity={0.35} />)}
            {/* steamship */}
            <g transform={`translate(${430 + ship},${1250 + Math.sin(f / 10) * 6})`} fill="#0b0908">
              <path d="M-340 0 L360 0 L300 110 L-300 110 Z" />
              <rect x={-200} y={-70} width={360} height={70} />
              <rect x={-120} y={-230} width={60} height={160} /><rect x={20} y={-230} width={60} height={160} />
              <rect x={-120} y={-230} width={60} height={24} fill={C.blood} /><rect x={20} y={-230} width={60} height={24} fill={C.blood} />
              {new Array(6).fill(0).map((_, i) => <circle key={i} cx={-170 + i * 60} cy={-36} r={9} fill="#ffcf80" opacity={0.8} />)}
            </g>
          </svg>
          <Particles n={40} color="#e8dcc8" seed="fog2" size={[30, 80]} speed={0.3} dir={[1, 0]} blur={18} opacity={0.15} area={[0, 1000, W, 400]} />
        </Cam>
        {/* hand with four coins */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: hand}}>
          <g transform={`translate(540,${1220 - 80 * hand})`}>
            <path d="M-260 140 Q-280 -10 -150 -40 L170 -40 Q290 -20 280 100 L240 200 L-220 200 Z" fill="#8a5a3c" />
            <path d="M-150 -40 Q-170 -90 -110 -96 L190 -96 Q240 -80 230 -40 Z" fill="#7a4e34" />
            {[-120, -40, 40, 120].map((x, i) => (
              <g key={i} transform={`translate(${x},${-70 - 14 * Math.sin(f / 6 + i)})`}>
                <circle r={40} fill="#b8743a" stroke="#6a3c1a" strokeWidth={5} />
                <text y={14} fontFamily="Cinzel" fontWeight={900} fontSize={38} fill="#5a2c10" textAnchor="middle">1¢</text>
              </g>
            ))}
          </g>
        </svg>
        <Tag text="NEW YORK · 1884" f={f} inF={4} x={70} y={360} color={C.ivory} size={38} />
        <Tag text="4 CENTS" f={f} inF={four + 4} x={400} y={880} color={C.amber} size={44} />
      </AbsoluteFill>
      {/* workshop with bulbs */}
      <AbsoluteFill style={{opacity: lab}}>
        <Cam d={d} from={1.18} to={1.04}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#140d08" />
            <rect x={0} y={1300} width={W} height={620} fill="#2a1a0e" />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const on = lerp(f, [boss + i * 4, boss + i * 4 + 3], [0, 1]);
              const x = 140 + i * 160;
              return (
                <g key={i}>
                  <line x1={x} y1={0} x2={x} y2={560 + (i % 2) * 60} stroke="#0a0706" strokeWidth={4} />
                  <circle cx={x} cy={620 + (i % 2) * 60} r={120} fill="#ffcf7a" opacity={0.25 * on * flick(f, `b${i}`)} />
                  <path d={`M${x - 34} ${600 + (i % 2) * 60} Q${x} ${520 + (i % 2) * 60} ${x + 34} ${600 + (i % 2) * 60} Q${x + 30} ${650 + (i % 2) * 60} ${x} ${660 + (i % 2) * 60} Q${x - 30} ${650 + (i % 2) * 60} ${x - 34} ${600 + (i % 2) * 60} Z`} fill={on > 0.5 ? '#fff0c0' : '#4a3a2a'} />
                </g>
              );
            })}
            {/* workbench with a generator */}
            <rect x={80} y={1240} width={920} height={60} fill="#3a2414" />
            <g transform="translate(540,1130)">
              <circle r={120} fill="#2a1e16" stroke={C.gold} strokeWidth={6} />
              <g transform={`rotate(${f * 6})`}>{new Array(8).fill(0).map((_, i) => <rect key={i} x={-8} y={-110} width={16} height={60} fill="#b8743a" transform={`rotate(${i * 45})`} />)}</g>
              <circle r={26} fill={C.gold} />
            </g>
          </svg>
        </Cam>
        <Title text="EDISON'S WORKS" sub="HIS FIRST BOSS" y={360} f={f} inF={ed - 4} size={74} color={C.amber} band />
      </AbsoluteFill>
      <ClueBadge n={2} f={f} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 3: a $50,000 promise note beside a dynamo → stamped A JOKE? → the door slams → match cut back to the night trench, $2 A DAY. */
const Clue3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const acc = wf('c3', 'According');
  const fif = wf('c3', 'fifty');
  const joke = wf('c3', 'joke.');
  const quit = wf('c3', 'quit.');
  const later = wf('c3', 'later');
  const two = wf('c3', 'two');
  const note = lerp(f, [acc - 2, fif + 4], [0, 1], inOut);
  const door = lerp(f, [quit - 8, quit + 2], [0, 1], inOut);
  const trench = lerp(f, [later - 6, later + 4], [0, 1], inOut);
  const imp = wf('c3', 'improve');
  const del = wf('c3', 'delivered,');
  const spin = lerp(f, [imp - 2, imp + 6], [0, 1]);
  const punch = lerp(f, [imp - 1, imp + 3], [0, 1], inOut) * (1 - lerp(f, [del + 10, del + 30], [0, 0.6]));
  const swing = 0.5 + 0.5 * Math.sin(f / 5.5);
  const dirt = Math.max(0, Math.sin(f / 5.5 - 1.2));
  return (
    <AbsoluteFill>
      {/* desk scene */}
      <AbsoluteFill style={{opacity: 1 - trench}}>
        <Cam d={d} from={1.06} to={1.16} x={[0, -30]}>
          <AbsoluteFill style={{scale: String(1 + 0.12 * punch), transformOrigin: '50% 32%'}}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#1a110a" />
            <circle cx={540} cy={700} r={560} fill="#ffb060" opacity={0.16 * flick(f, 'desk')} />
            {/* big dynamo behind */}
            <g transform="translate(540,620) scale(0.8)">
              <rect x={-330} y={120} width={660} height={90} fill="#2a1a10" />
              <circle r={250} fill="#221812" stroke={C.gold} strokeWidth={10} />
              <g transform={`rotate(${f * 4 + spin * (f - imp) * 14})`}>{new Array(12).fill(0).map((_, i) => <rect key={i} x={-14} y={-232} width={28} height={110} fill="#b8743a" transform={`rotate(${i * 30})`} />)}</g>
              <circle r={70} fill="#3a2a1e" stroke={C.gold} strokeWidth={6} />
              <Arc x1={-250} y1={-40} x2={-380} y2={-160} f={f} seed="dy1" amp={26} w={3} o={0.5 + 0.5 * Math.sin(f / 2)} />
              <Arc x1={250} y1={-40} x2={400} y2={-200} f={f + 1} seed="dy2" amp={30} w={4} o={spin} />
              <Arc x1={-200} y1={-160} x2={-300} y2={-330} f={f + 2} seed="dy3" amp={30} w={4} o={spin} />
              <circle r={300} fill={C.arc} opacity={0.18 * spin * flick(f, 'dyn')} style={{filter: 'blur(50px)'}} />
            </g>
            {/* desk */}
            <rect x={0} y={1200} width={W} height={720} fill="#3a2414" />
            <rect x={0} y={1200} width={W} height={16} fill="#5a3a20" />
            {/* delivered: the bulbs come on across the shop */}
            {new Array(7).fill(0).map((_, i) => {
              const on = lerp(f, [del + i * 2, del + i * 2 + 3], [0, 1]);
              const x = 110 + i * 143;
              return (
                <g key={i}>
                  <line x1={x} y1={0} x2={x} y2={300} stroke="#0a0706" strokeWidth={3} />
                  <circle cx={x} cy={330} r={90} fill="#ffcf7a" opacity={0.3 * on * flick(f, `cb${i}`)} />
                  <ellipse cx={x} cy={330} rx={24} ry={32} fill={on > 0.5 ? '#fff0c0' : '#4a3a2a'} />
                </g>
              );
            })}
          </svg>
          </AbsoluteFill>
          {/* promise note */}
          <div style={{position: 'absolute', left: 150, top: 900 + 500 * (1 - note), width: 780, height: 410, rotate: '-3deg', background: '#e8d6ae', border: `5px solid ${C.ink}`, boxShadow: '0 20px 50px rgba(0,0,0,0.7)', opacity: note, padding: 30}}>
            <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.ink, letterSpacing: 6}}>PROMISED FOR A BETTER GENERATOR</div>
            <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 130, color: '#2a4a1e', marginTop: 20}}>$50,000</div>
            <div style={{fontFamily: 'Garamond', fontStyle: 'italic', fontSize: 34, color: C.ink, marginTop: 6}}>— by his own account</div>
          </div>
        </Cam>
        <AbsoluteFill style={{background: C.arc, opacity: lerp(f, [imp - 1, imp + 1, imp + 7], [0, 0.4, 0])}} />
        <Stamp text="A JOKE?" f={f} at={joke - 4} x={330} y={1010} size={118} rot={-12} />
        {/* door slam: two dark panels close from the sides */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W / 2, height: H, background: '#0b0705', translate: `${-W / 2 * (1 - door)}px 0`, borderRight: `6px solid ${C.gold}55`}} />
        <div style={{position: 'absolute', right: 0, top: 0, width: W / 2, height: H, background: '#0b0705', translate: `${W / 2 * (1 - door)}px 0`}} />
        <div style={{opacity: lerp(f, [quit - 2, quit + 4], [0, 1]) * (1 - trench)}}><Title text="HE QUIT" y={820} f={f} inF={quit - 2} size={120} color={C.amber} /></div>
      </AbsoluteFill>
      {/* match cut back to the trench (frame-0 image) */}
      <AbsoluteFill style={{opacity: trench}}>
        <Cam d={d} from={1.12} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="c3t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0c1018" /><stop offset="60%" stopColor="#4a3020" /><stop offset="100%" stopColor="#140c06" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#c3t)" />
            <circle cx={800} cy={900} r={300} fill="#ffa24a" opacity={0.25 * flick(f, 'l3')} />
            <rect x={0} y={1180} width={W} height={740} fill="#1a110b" />
            <rect x={160} y={1210} width={760} height={720} fill="#060403" />
            <Digger x={400} y={1400} s={1.4} swing={swing} fill="#0b0806" />
            <Digger x={780} y={1430} s={1.15} swing={1 - swing} fill="#120c08" />
            {new Array(12).fill(0).map((_, i) => {
              const r = random(`d3${i}`);
              return <circle key={i} cx={560 + r * 200 + dirt * 100} cy={1180 - dirt * (100 + r * 220)} r={6 + r * 9} fill="#5a3a22" opacity={dirt} />;
            })}
            <path d="M0 1720 Q220 1580 460 1660 Q560 1720 600 1920 L0 1920 Z" fill="#2a1a10" />
          </svg>
          <Particles n={40} color="#cfd6dc" seed="rain3" size={[2, 4]} speed={3} dir={[0.2, 1]} opacity={0.3} />
        </Cam>
        <Title text="$2 A DAY" sub="DIGGING DITCHES" y={330} f={f} inF={two - 2} size={128} color={C.amber} band />
      </AbsoluteFill>
      <ClueBadge n={3} f={f} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 4: a patent drawing of an alternating-current motor (inventor's name redacted); rotating field waves; SOLD · 1888 seal. */
const Clue4: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wh = wf('c4', 'Westinghouse');
  const ac = wf('c4', 'alternating');
  const seal = lerp(f, [wh + 6, wh + 14], [0, 1]);
  const wave = lerp(f, [ac - 4, ac + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.2} to={1.02} rot={[2, -1]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#1c140c" />
          <rect x={90} y={330} width={900} height={1020} fill="#e9dcbc" stroke={C.ink} strokeWidth={6} />
          <text x={540} y={450} fontFamily="Cinzel" fontWeight={700} fontSize={40} fill={C.ink} textAnchor="middle">LETTERS PATENT</text>
          <text x={540} y={500} fontFamily="Garamond" fontStyle="italic" fontSize={34} fill={C.ink} textAnchor="middle">Electro-Magnetic Motor</text>
          {/* motor drawing */}
          <g transform="translate(540,790) scale(0.85)" stroke={C.ink} fill="none" strokeWidth={4}>
            <circle r={260} /><circle r={200} />
            {new Array(4).fill(0).map((_, i) => <rect key={i} x={-40} y={-260} width={80} height={70} transform={`rotate(${i * 90})`} fill="#d4c4a0" />)}
            <g transform={`rotate(${f * 5})`}><circle r={130} fill="#d4c4a0" /><line x1={-130} y1={0} x2={130} y2={0} /><line x1={0} y1={-130} x2={0} y2={130} /></g>
            <circle r={30} fill={C.ink} />
          </g>
          {/* AC waves */}
          <g opacity={wave}>
            {[0, 1, 2].map((k) => (
              <path key={k} d={new Array(61).fill(0).map((_, i) => `${i ? 'L' : 'M'}${160 + i * 12.5} ${1100 + 40 * Math.sin(i / 6 + f / 5 + (k * 2 * Math.PI) / 3)}`).join(' ')} stroke={[C.blood, '#2a4a6a', '#3a5a2a'][k]} strokeWidth={5} fill="none" />
            ))}
          </g>
          <text x={160} y={1230} fontFamily="Garamond" fontSize={34} fill={C.ink}>Inventor:</text>
          <rect x={300} y={1200} width={380} height={40} fill="#111" />
          <text x={160} y={1300} fontFamily="Garamond" fontSize={30} fill={C.ink} opacity={0.75}>Fig. 1 — rotating magnetic field</text>
        </svg>
      </Cam>
      <ClueBadge n={4} f={f} />
      <Tag text="AC MOTOR" f={f} inF={ac} x={130} y={500} color={C.ink} size={40} />
      <div style={{position: 'absolute', left: 690, top: 470, width: 280, height: 280, borderRadius: '50%', background: '#8a1c16', border: '8px solid #5a0e0a', boxShadow: '0 10px 40px rgba(0,0,0,0.6)', opacity: seal, scale: String(interpolate(seal, [0, 1], [1.8, 1])), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', rotate: '-10deg'}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 52, color: '#f3d9b0'}}>SOLD</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 30, color: '#f3d9b0', letterSpacing: 3}}>WESTINGHOUSE</div>
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 44, color: '#f3d9b0'}}>1888</div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** CLUE 5: Niagara Falls at night; current runs along the line; Buffalo's skyline lights up block by block. */
const Clue5: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nia = wf('c5', 'Niagara');
  const buf = wf('c5', 'Buffalo');
  const yr = wf('c5', 'eighteen');
  const pan = lerp(f, [nia + 6, buf], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{translate: `${-560 * pan}px 0`}}>
        <svg width={W * 2} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="c5s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a1220" /><stop offset="60%" stopColor="#1e2c3c" /><stop offset="100%" stopColor="#0a0c10" /></linearGradient></defs>
          <rect width={W * 2} height={H} fill="url(#c5s)" />
          <circle cx={300} cy={420} r={50} fill="#e8eef2" opacity={0.85} />
          {/* falls */}
          <path d="M60 900 L620 900 L640 1500 L40 1500 Z" fill="#4a7088" />
          <path d="M40 890 Q340 860 640 890 L640 910 L40 910 Z" fill="#d8ecf4" opacity={0.8} />
          {new Array(26).fill(0).map((_, i) => (
            <rect key={i} x={60 + i * 22} y={900 + ((f * 18 + random(`fa${i}`) * 600) % 600)} width={12} height={160} fill="#e8f4fa" opacity={0.7} />
          ))}
          <ellipse cx={340} cy={1500} rx={420} ry={80} fill="#e8f2f6" opacity={0.35 + 0.1 * Math.sin(f / 4)} />
          <rect x={0} y={860} width={680} height={40} fill="#0c1410" />
          {/* powerhouse */}
          <rect x={660} y={1060} width={240} height={200} fill="#2a1e16" /><path d="M640 1060 L780 980 L920 1060 Z" fill="#1e1610" />
          {[0, 1, 2].map((i) => <rect key={i} x={690 + i * 70} y={1110} width={40} height={60} fill="#ffcf7a" opacity={0.8 * flick(f, `ph${i}`)} />)}
          {/* power line */}
          {[900, 1300, 1700].map((x, i) => <rect key={i} x={x} y={1000} width={14} height={400} fill="#0a0c10" />)}
          <path d="M780 1060 Q1100 1060 1300 1010 Q1500 1040 1707 1010 Q1900 1030 2000 1100" stroke="#0a0c10" strokeWidth={5} fill="none" />
          {/* travelling pulse */}
          {[0, 1, 2].map((k) => {
            const p = ((f / 40 + k / 3) % 1);
            const x = 780 + p * 1220;
            return <circle key={k} cx={x} cy={1040 - 20 * Math.sin(p * 9)} r={14} fill={C.amber} opacity={0.9} />;
          })}
          {/* Buffalo skyline */}
          {new Array(10).fill(0).map((_, i) => {
            const x = 1440 + i * 64, h = 220 + random(`bf${i}`) * 300;
            const on = lerp(f, [buf + i * 2, buf + i * 2 + 4], [0, 1]);
            return (
              <g key={i}>
                <rect x={x} y={1420 - h} width={56} height={h} fill="#14110f" />
                {new Array(Math.floor(h / 60)).fill(0).map((_, k) => <rect key={k} x={x + 12} y={1420 - h + 20 + k * 60} width={30} height={26} fill="#ffd27a" opacity={on * 0.9} />)}
              </g>
            );
          })}
          <rect x={0} y={1420} width={W * 2} height={500} fill="#0c0c0e" />
        </svg>
        <Particles n={50} color="#e8f2f6" seed="mist" size={[20, 60]} speed={0.6} blur={14} opacity={0.18} area={[0, 1300, 700, 300]} />
      </AbsoluteFill>
      <ClueBadge n={5} f={f} />
      <Tag text="1896" f={f} inF={yr} x={70} y={340} color={C.amber} size={50} />
      <Tag text="NIAGARA FALLS" f={f} inF={nia} outF={buf - 6} x={70} y={430} color={C.ice} size={38} />
      <Tag text="→ BUFFALO" f={f} inF={buf} x={600} y={430} color={C.amber} size={40} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** CLUE 6: a 1943 hotel room window, one bulb, an empty purse; then pigeons land on the sill as a man (back view) holds out his hand. */
const Clue6: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const died = wf('c6', 'died');
  const pen = wf('c6', 'penniless.');
  const pig = wf('c6', 'pigeons');
  const lastY = wf('c6', 'last');
  const birds = lerp(f, [lastY - 4, pig + 6], [0, 1], inOut);
  const inn = wf('c6', 'In');
  const zoom = lerp(f, [inn - 3, inn + 6], [0, 1], inOut);
  const flap = lerp(f, [pig - 2, pig + 2, pig + 14], [0, 1, 0]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.14} y={[0, -40]}>
        <AbsoluteFill style={{scale: String(1 + 0.3 * zoom), transformOrigin: '62% 58%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#1a1410" />
          {/* window */}
          <rect x={160} y={330} width={760} height={820} fill="#0e1622" stroke="#3a2a1e" strokeWidth={24} />
          {new Array(16).fill(0).map((_, i) => <rect key={i} x={190 + (i % 8) * 90} y={700 + Math.floor(i / 8) * 160 + random(`sky${i}`) * 80} width={60} height={300} fill="#151c28" />)}
          {new Array(30).fill(0).map((_, i) => <rect key={i} x={200 + random(`wl${i}`) * 680} y={720 + random(`wy${i}`) * 400} width={10} height={14} fill="#ffcf7a" opacity={0.6 * flick(f, `wl${i}`)} />)}
          <line x1={540} y1={330} x2={540} y2={1150} stroke="#3a2a1e" strokeWidth={14} />
          <line x1={160} y1={760} x2={920} y2={760} stroke="#3a2a1e" strokeWidth={14} />
          {/* sill */}
          <rect x={120} y={1140} width={840} height={50} fill="#4a3424" />
          <rect x={120} y={1190} width={840} height={730} fill="#21180f" />
          {/* bulb */}
          <line x1={880} y1={0} x2={880} y2={240} stroke="#0a0706" strokeWidth={4} />
          <circle cx={880} cy={270} r={180} fill="#ffcf7a" opacity={0.2 * flick(f, 'bulb')} />
          <circle cx={880} cy={262} r={26} fill="#fff0c0" />
          {/* old man silhouette (back view), hand out to the sill */}
          <g transform="translate(250,1820) scale(1.25)" fill="#050403">
            <path d="M-170 0 Q-180 -330 -100 -430 Q0 -470 100 -430 Q170 -330 160 0 Z" />
            <ellipse cx={0} cy={-500} rx={70} ry={82} />
            <g transform={`translate(120,-390) rotate(${-60 + 10 * birds})`}><rect x={-18} y={0} width={36} height={210} rx={16} /></g>
          </g>
          {/* pigeons */}
          {[[620, 1100, 1.4, 0], [810, 1106, 1.25, 1], [470, 1104, 1.15, 2], [900, 1094, 1.05, 3]].map(([x, y, s, i]) => {
            const land = lerp(f, [lastY + i * 6, lastY + i * 6 + 14], [0, 1], inOut);
            const wing = land < 1 ? 0.5 + 0.5 * Math.sin(f / 1.5 + i) : Math.max(0.1 * Math.max(0, Math.sin(f / 9 + i)), i === 0 ? flap * (0.6 + 0.4 * Math.sin(f / 1.2)) : 0);
            return <Pigeon key={i} x={x + (1 - land) * (300 - i * 120)} y={y - (1 - land) * 500} s={s} wing={wing} flip={i % 2 === 1} />;
          })}
          {/* grain on sill */}
          {new Array(16).fill(0).map((_, i) => <circle key={i} cx={420 + random(`gr${i}`) * 460} cy={1138} r={4} fill="#d8b25a" opacity={birds} />)}
        </svg>
        </AbsoluteFill>
        <Particles n={30} color={C.gold} seed="dust6" size={[2, 4]} speed={0.3} opacity={0.4} />
      </Cam>
      <ClueBadge n={6} f={f} />
      <Tag text="NEW YORK HOTEL · 1943" f={f} inF={died} x={70} y={330} color={C.ivory} size={38} />
      <div style={{opacity: 1 - birds}}><Stamp text="NEARLY PENNILESS" f={f} at={pen - 6} x={110} y={470} size={74} rot={-6} /></div>
      <Tag text="PIGEONS OVER PEOPLE" f={f} inF={pig} x={230} y={430} color={C.amber} size={44} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** LAST CLUE: a generic modern electric car glides past at night, light streaks, a charging spark; NAMED AFTER HIM. No logo. */
const Clue7: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const car = wf('c7', 'electric');
  const name = wf('c7', 'name.');
  const x = lerp(f, [0, d], [-420, 240], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="c7s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a0e16" /><stop offset="60%" stopColor="#1e2430" /><stop offset="100%" stopColor="#08080a" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#c7s)" />
          {new Array(12).fill(0).map((_, i) => <rect key={i} x={((i * 140 - f * 22) % 1400 + 1400) % 1400 - 160} y={1080 + (i % 3) * 30} width={180} height={6} fill={i % 2 ? '#ffcf7a' : '#e0f0ff'} opacity={0.5} />)}
          <rect x={0} y={1260} width={W} height={660} fill="#101014" />
          <rect x={0} y={1258} width={W} height={6} fill="#3a3a44" />
          {/* generic electric sedan */}
          <g transform={`translate(${540 + x},1250)`}>
            <path d="M-330 0 Q-340 -60 -280 -80 Q-180 -170 -40 -180 Q120 -184 220 -100 Q320 -90 340 -40 L340 0 Z" fill="#1e2a36" stroke="#8fb4cc" strokeWidth={3} />
            <path d="M-170 -100 Q-100 -160 -20 -164 Q90 -166 170 -104 Z" fill="#0c141c" />
            <circle cx={-190} cy={0} r={56} fill="#0a0a0c" stroke="#5a6a76" strokeWidth={8} />
            <circle cx={200} cy={0} r={56} fill="#0a0a0c" stroke="#5a6a76" strokeWidth={8} />
            <rect x={300} y={-70} width={40} height={14} rx={6} fill="#e8f4ff" />
            <path d="M340 -64 L700 -110 L700 -10 Z" fill="#e8f4ff" opacity={0.18} />
          </g>
          <Arc x1={540 + x - 340} y1={1190} x2={40} y2={1110} f={f} seed="c7" amp={22} w={3} o={lerp(f, [car - 4, car + 4], [0, 0.9])} />
        </svg>
      </Cam>
      <ClueBadge n={7} f={f} last />
      <Title text="NAMED AFTER HIM" sub="TODAY" y={420} f={f} inF={name - 10} size={86} color={C.ivory} band />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Reveal: stylised silhouette (illustrative) before a sparking coil; flash + name card on "Nikola". */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const n = wf('reveal', 'Nikola');
  const show = lerp(f, [n - 2, n + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#07090e" /></svg>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, rgba(170,210,255,${0.2 + 0.3 * show}) 0%, rgba(0,0,0,0) 55%)`}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <RimDef id="rv" rim={0.45 + 0.55 * show} color={C.arc} />
          {/* coil behind */}
          <g transform="translate(780,900)">
            <rect x={-40} y={-200} width={80} height={440} fill="#3a2a1e" />
            {new Array(18).fill(0).map((_, i) => <line key={i} x1={-40} y1={-190 + i * 24} x2={40} y2={-180 + i * 24} stroke={C.gold} strokeWidth={4} />)}
            <ellipse cx={0} cy={-250} rx={120} ry={60} fill="#5a5a60" />
          </g>
          {[0, 1, 2, 3].map((k) => <Arc key={k} x1={780} y1={650} x2={780 + [-420, -260, 120, 280][k]} y2={[300, 160, 220, 420][k]} f={f + k} seed={`rv${k}`} amp={50} w={4} o={0.6 + 0.4 * Math.sin(f / 2 + k)} />)}
          {/* figure: slim suit, centre-parted hair (stylised, no face) */}
          <g transform="translate(400,1060)" filter="url(#rv)" fill="#030304">
            <path d="M-200 520 Q-210 160 -120 80 Q0 40 120 80 Q210 160 200 520 Z" />
            <rect x={-30} y={20} width={60} height={70} />
            <ellipse cx={0} cy={-60} rx={86} ry={110} />
            <path d="M-90 -100 Q-60 -190 0 -168 Q60 -190 90 -100 Q60 -150 0 -140 Q-60 -150 -90 -100 Z" />
          </g>
        </svg>
      </Cam>
      <AbsoluteFill style={{background: '#eaf4ff', opacity: lerp(f, [n - 1, n + 2, n + 8], [0, 0.5, 0])}} />
      <Particles n={60} color={C.arc} seed="rvl" size={[2, 5]} speed={0.5} opacity={0.6} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1220, textAlign: 'center', background: 'rgba(10,7,4,0.86)', border: `4px solid ${C.amber}`, padding: '24px 0', opacity: show, scale: String(interpolate(show, [0, 1], [1.3, 1]))}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 104, color: C.amber, letterSpacing: 3, lineHeight: 1.05, textShadow: '0 0 30px rgba(255,150,60,0.6)'}}>NIKOLA<br />TESLA</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 36, color: C.ivory, letterSpacing: 8, marginTop: 12}}>1856 – 1943</div>
      </div>
      <Tag text="ILLUSTRATIVE" f={f} inF={n} x={70} y={1130} color={C.ivory} size={28} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// captions: reveal line excluded (the name card carries it); spoken numbers merged back to digits
const capWords = (() => {
  const ws = timing.words.filter((w) => w.s !== 'reveal');
  const out: typeof ws = [];
  const lw = (i: number) => (ws[i]?.w ?? '').toLowerCase().replace(/[^a-z-]/g, '');
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    const tail = (k: number) => ws[k].w.replace(/^[A-Za-z-]+/, '');
    if (lw(i) === 'eighteen' && /^(fifty-six|ninety-six)$/.test(lw(i + 1))) {
      out.push({...w, w: (lw(i + 1) === 'fifty-six' ? '1856' : '1896') + tail(i + 1), t1: ws[i + 1].t1});
      i += 1;
      continue;
    }
    if (lw(i) === 'fifty' && lw(i + 1) === 'thousand' && lw(i + 2) === 'dollars') {
      out.push({...w, w: '$50,000', t1: ws[i + 2].t1});
      i += 2;
      continue;
    }
    if (lw(i) === 'two' && lw(i + 1) === 'dollars') {
      out.push({...w, w: '$2', t1: ws[i + 1].t1});
      i += 1;
      continue;
    }
    out.push(w);
  }
  return out;
})();

const revealF = Math.round((timing.scenes[timing.scenes.length - 1].start - 0.12) * FPS);
const Band: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: lerp(f, [revealF, revealF + 6], [1, 0]), background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.8) 72%, rgba(10,7,4,0.8) 85%, rgba(0,0,0,0) 92%)'}} />;
};
export const TesVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, c1: Clue1, c2: Clue2, c3: Clue3, c4: Clue4, c5: Clue5, c6: Clue6, c7: Clue7, reveal: Reveal}} xfade={6} />
    <Band />
    <Captions words={capWords} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['genius', 'ditches', 'croatia', 'four', 'edison', '$50,000', 'joke', 'quit', '$2', 'westinghouse', 'niagara', 'buffalo', 'penniless', 'pigeons', 'electric', 'name']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const tesFrames = Math.ceil((timing.duration + 0.6) * FPS);
