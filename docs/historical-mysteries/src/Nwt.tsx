import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/nwt_scenes.json';

// hm-newton — GUESSWHO arm (1 Dec 2026). New scenes for this story; helpers (Title/Tag/Stamp) follow Roa.tsx.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', gold: '#d8b25a', ink: '#1a120a'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [14, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string}> = ({text, f, inF = 0, x = 70, y = 1190, color = C.ivory}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Cinzel', fontSize: 34, letterSpacing: 4, color, background: 'rgba(10,7,4,0.78)', border: `2px solid ${color}55`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96])}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.45)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** CLUE n/6 counter with progress pips (top of frame). */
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

/** Stylised, original bust silhouette with a long 17th-century wig (illustrative; no real portrait). */
const Bust: React.FC<{x: number; y: number; s: number; rim: number; fill?: string; detail?: number}> = ({x, y, s, rim, fill = '#050403', detail = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <filter id={`rim${Math.round(rim * 100)}`} x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="0" stdDeviation={10 + rim * 12} floodColor={C.fire} floodOpacity={rim} />
      </filter>
      <linearGradient id="bustface" x1="0" x2="1"><stop offset="0%" stopColor="#3a2412" /><stop offset="100%" stopColor="#0a0604" /></linearGradient>
    </defs>
    <g transform={`translate(${x},${y}) scale(${s})`} filter={`url(#rim${Math.round(rim * 100)})`}>
      {/* shoulders + coat */}
      <path d="M-300 420 Q-290 250 -150 200 L150 200 Q290 250 300 420 Z" fill={fill} />
      {/* cravat */}
      <path d="M-40 190 L40 190 L25 300 L0 320 L-25 300 Z" fill={detail ? '#d8cfc0' : fill} opacity={detail ? 0.25 + 0.5 * detail : 1} />
      {/* wig: cascading curls */}
      {[[-150, 60, 75], [-165, 150, 70], [-140, 230, 62], [150, 60, 75], [165, 150, 70], [140, 230, 62], [-110, -60, 85], [110, -60, 85], [0, -110, 100], [-60, -120, 80], [60, -120, 80]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={fill} />
      ))}
      {/* face (three-quarter, stylised) */}
      <path d="M-70 -50 Q-80 60 -40 120 Q0 160 40 120 Q80 60 70 -50 Q0 -90 -70 -50 Z" fill={detail ? 'url(#bustface)' : fill} opacity={1} />
      {detail > 0 && (
        <g opacity={detail} stroke="#e0a84a" strokeWidth={3} fill="none">
          {[-150, 150].map((cx) => [40, 120, 200].map((cy) => <path key={`${cx}${cy}`} d={`M${cx - 40} ${cy} q40 -30 80 0`} opacity={0.5} />))}
          <path d="M-130 260 L-60 200 M130 260 L60 200" opacity={0.5} />
        </g>
      )}
    </g>
  </svg>
);

/** A struck coin (generic crown + shield design, not a real coin die). */
const Coin: React.FC<{x: number; y: number; r: number; f: number; spin?: number; tone?: string; crack?: number}> = ({x, y, r, f, spin = 0, tone = C.gold, crack = 0}) => {
  const sx = Math.max(0.08, Math.abs(Math.cos(spin)));
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id={`cg${x}${y}`} cx="38%" cy="32%" r="75%"><stop offset="0%" stopColor="#fff2c4" /><stop offset="45%" stopColor={tone} /><stop offset="100%" stopColor="#5a3d12" /></radialGradient>
      </defs>
      <g transform={`translate(${x},${y}) scale(${sx},1)`}>
        <circle r={r} fill={`url(#cg${x}${y})`} stroke="#3a2608" strokeWidth={r * 0.04} />
        {new Array(72).fill(0).map((_, i) => {
          const a = (i / 72) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * r * 0.93} y1={Math.sin(a) * r * 0.93} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke="#6b4a16" strokeWidth={r * 0.015} />;
        })}
        <circle r={r * 0.8} fill="none" stroke="#7a5a1c" strokeWidth={r * 0.02} />
        {/* crown */}
        <path d={`M${-r * 0.3} ${-r * 0.05} L${-r * 0.3} ${-r * 0.35} L${-r * 0.15} ${-r * 0.2} L0 ${-r * 0.42} L${r * 0.15} ${-r * 0.2} L${r * 0.3} ${-r * 0.35} L${r * 0.3} ${-r * 0.05} Z`} fill="#7a5a1c" />
        {/* shield */}
        <path d={`M${-r * 0.24} ${r * 0.02} L${r * 0.24} ${r * 0.02} L${r * 0.24} ${r * 0.3} Q0 ${r * 0.55} ${-r * 0.24} ${r * 0.3} Z`} fill="none" stroke="#7a5a1c" strokeWidth={r * 0.03} />
        <path d={`M0 ${r * 0.02} L0 ${r * 0.45} M${-r * 0.24} ${r * 0.2} L${r * 0.24} ${r * 0.2}`} stroke="#7a5a1c" strokeWidth={r * 0.025} />
        {crack > 0 && <path d={`M${-r * 0.7} ${-r * 0.5} L${-r * 0.2} ${-r * 0.1} L${-r * 0.3} ${r * 0.15} L${r * 0.25} ${r * 0.35} L${r * 0.6} ${r * 0.7}`} stroke="#1a0e04" strokeWidth={r * 0.03} fill="none" pathLength={1} strokeDasharray={`${crack} 1`} />}
      </g>
    </svg>
  );
};

/** Warm workshop/tavern backdrop with fire glow from below. */
const Firelit: React.FC<{f: number; glow?: number; seed?: string; hue?: string}> = ({f, glow = 1, seed = 'w', hue = '#7a3f14'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id={`fg${seed}`} cx="50%" cy="70%" r="70%"><stop offset="0%" stopColor={hue} stopOpacity={0.7 * glow * (0.9 + 0.1 * Math.sin(f / 3))} /><stop offset="100%" stopColor="#050403" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="#0b0806" />
    {new Array(10).fill(0).map((_, i) => (
      <rect key={i} x={0} y={i * 200 + 20} width={W} height={8} fill="#1a120b" opacity={0.6} />
    ))}
    {new Array(8).fill(0).map((_, i) => (
      <rect key={`b${i}`} x={random(`${seed}x${i}`) * W} y={0} width={60} height={H} fill="#120c08" opacity={0.6} />
    ))}
    <rect width={W} height={H} fill={`url(#fg${seed})`} />
  </svg>
);

const Skyline: React.FC<{f: number; y: number; rise: number; gallows?: number}> = ({f, y, rise, gallows = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', translate: `0px ${(1 - rise) * 400}px`}}>
    <g fill="#060403">
      <path d={`M0 ${y} L0 ${y - 120} L60 ${y - 120} L60 ${y - 180} L100 ${y - 220} L140 ${y - 180} L140 ${y - 140} L220 ${y - 140} L220 ${y - 200} L250 ${y - 200} L250 ${y - 360} L262 ${y - 420} L274 ${y - 360} L274 ${y - 200} L330 ${y - 200} L330 ${y - 150} L420 ${y - 150} L450 ${y - 190} L480 ${y - 150} L560 ${y - 150} L560 ${y - 250} L600 ${y - 250} L600 ${y - 160} L700 ${y - 160} L700 ${y - 300} L712 ${y - 360} L724 ${y - 300} L724 ${y - 170} L820 ${y - 170} L850 ${y - 210} L880 ${y - 170} L960 ${y - 170} L960 ${y - 120} L1080 ${y - 120} L1080 ${H} L0 ${H} Z`} />
    </g>
    {new Array(14).fill(0).map((_, i) => (
      <rect key={i} x={30 + random(`win${i}`) * 1000} y={y - 60 - random(`wy${i}`) * 80} width={14} height={20} fill={C.fire} opacity={(0.4 + 0.5 * random(`wo${i}`)) * (0.85 + 0.15 * Math.sin(f / 5 + i))} />
    ))}
    {/* distant empty gallows on a hill (non-graphic) */}
    <g opacity={gallows} transform={`translate(860,${y - 470})`} fill="none" stroke="#050403" strokeWidth={12} strokeLinecap="square">
      <path d="M-120 210 Q0 150 140 210" fill="#060403" stroke="none" />
      <path d="M0 180 L0 0 L110 0 M0 40 L40 0" />
      <path d="M100 0 L100 40" strokeWidth={4} />
    </g>
  </svg>
);

// ───────────── scenes ─────────────
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cf = wf('hook', 'counterfeiters.');
  const lon = wf('hook', "London's");
  const gal = wf('hook', 'gallows.');
  const lens = lerp(f, [0, cf + 6], [-260, 60], inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{scale: String(lerp(f, [0, 16], [1.12, 1.0])), translate: `0px ${lerp(f, [0, 16], [-40, 0])}px`}}>
        <Cam d={d} from={1.04} to={1.0}>
          <Firelit f={f} glow={1.7} seed="h" />
          <Skyline f={f} y={1500} rise={lerp(f, [lon - 6, lon + 10], [0, 1])} gallows={lerp(f, [gal - 6, gal + 6], [0, 1])} />
          <div style={{position: 'absolute', inset: 0, translate: `0px ${lerp(f, [lon - 6, lon + 12], [0, -260])}px`, scale: String(lerp(f, [lon - 6, lon + 12], [1, 0.72]))}}>
            <Coin x={540} y={860} r={290} f={f} spin={f / 22} crack={lerp(f, [cf + 2, cf + 14], [0, 1])} />
            {/* magnifying lens sweeping the coin */}
            <svg width={W} height={H} style={{position: 'absolute'}}>
              <g transform={`translate(${540 + lens},${820 + Math.sin(f / 9) * 20})`}>
                <circle r={170} fill="rgba(255,230,180,0.10)" stroke="#2a1a0c" strokeWidth={26} />
                <circle r={170} fill="none" stroke={C.amber} strokeWidth={4} opacity={0.7} />
                <path d="M120 120 L280 290" stroke="#2a1a0c" strokeWidth={42} strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </Cam>
      </AbsoluteFill>
      {/* falling coins */}
      {new Array(7).fill(0).map((_, i) => {
        const y = ((f * (9 + i * 2) + random(`fy${i}`) * 1900) % 2200) - 200;
        return <Coin key={i} x={80 + random(`fx${i}`) * 920} y={y} r={34 + random(`fr${i}`) * 30} f={f} spin={f / 6 + i} />;
      })}
      <Particles n={60} color={C.fire} seed="emb" size={[2, 5]} speed={0.8} opacity={0.8} />
      <Stamp text="WHO AM I?" f={f} at={-10} x={170} y={150} size={104} rot={-5} color={C.amber} />
      <Stamp text="COUNTERFEIT" f={f} at={cf + 4} x={190} y={760} size={84} rot={-14} />
      <Tag text="LONDON · 1690s" f={f} inF={lon} x={70} y={1190} color={C.ivory} />
      <Vignette strength={0.78} />
    </AbsoluteFill>
  );
};

const Guess: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0}>
        <Firelit f={f} glow={0.9} seed="g" />
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(224,168,74,0.35) 0%, rgba(0,0,0,0) 45%)`}} />
        <Bust x={540} y={760} s={1.25} rim={0.7} />
        <div style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 300, color: C.amber, opacity: lerp(f, [2, 10], [0, 0.9]), textShadow: '0 0 40px rgba(255,150,60,0.8)'}}>?</div>
      </Cam>
      <Particles n={30} color="#d8cfc0" seed="fogg" size={[40, 110]} speed={0.4} dir={[1, 0]} opacity={0.07} blur={22} />
      <Stamp text="WHO AM I?" f={f} at={-10} x={170} y={150} size={104} rot={-5} color={C.amber} />
      <div style={{position: 'absolute', top: 1170, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16}}>
        {['I', 'II', 'III', 'IV', 'V', 'VI'].map((r, i) => (
          <div key={r} style={{width: 120, height: 76, border: `3px solid ${C.amber}`, background: 'rgba(10,7,4,0.8)', color: C.amber, fontFamily: 'Cinzel', fontWeight: 700, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: lerp(f, [i * 3, i * 3 + 6], [0, 1]), translate: `0px ${lerp(f, [i * 3, i * 3 + 6], [40, 0])}px`}}>{r}</div>
        ))}
      </div>
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

const Clue1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const born = wf('c1', 'born');
  const tiny = wf('c1', 'tiny');
  const mug = wf('c1', 'mug.');
  const cut = lerp(f, [tiny - 4, tiny + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} origin="62% 52%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06090f" /><stop offset="100%" stopColor="#1b2633" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#nsky)" />
          <circle cx={860} cy={640} r={64} fill="#dfe8ee" opacity={0.85} />
          <path d="M0 1250 Q300 1180 600 1230 Q860 1270 1080 1210 L1080 1920 L0 1920 Z" fill="#c9d6df" />
          {/* stone farmhouse (illustrative) */}
          <g transform="translate(300,860)">
            <path d="M0 140 L210 0 L420 140 Z" fill="#2b2622" />
            <path d="M0 140 L210 0 L420 140" stroke="#e8eef2" strokeWidth={18} fill="none" />
            <rect x={20} y={140} width={380} height={260} fill="#4a4036" />
            <rect x={60} y={200} width={80} height={90} fill="#ffb35c" opacity={0.85 + 0.15 * Math.sin(f / 4)} />
            <rect x={270} y={200} width={80} height={90} fill="#ffb35c" opacity={0.75 + 0.2 * Math.sin(f / 5)} />
            <rect x={170} y={270} width={80} height={130} fill="#1a1410" />
            <rect x={320} y={-40} width={44} height={110} fill="#2b2622" />
          </g>
          <ellipse cx={400} cy={1130} rx={300} ry={60} fill="#ffb35c" opacity={0.12} />
        </svg>
      </Cam>
      <Particles n={90} color="#eef4f8" seed="snow" size={[3, 8]} speed={0.7} dir={[0.2, 1]} opacity={0.8} />
      {/* cut-in: pewter quart mug with a swaddled bundle for scale */}
      <AbsoluteFill style={{opacity: cut, background: `radial-gradient(circle at 50% 50%, rgba(80,50,25,0.95) 0%, rgba(8,6,4,0.97) 70%)`, scale: String(lerp(f, [tiny - 4, d], [1.08, 1.0]))}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="pew" x1="0" x2="1"><stop offset="0%" stopColor="#3c3f42" /><stop offset="45%" stopColor="#b9bec2" /><stop offset="100%" stopColor="#4a4e52" /></linearGradient></defs>
          <g transform="translate(540,880)">
            <path d="M-170 -260 L170 -260 L190 260 L-190 260 Z" fill="url(#pew)" />
            <ellipse cx={0} cy={-260} rx={170} ry={34} fill="#5a5e62" stroke="#c9ced2" strokeWidth={6} />
            <path d="M175 -170 Q330 -150 320 20 Q310 160 185 160" stroke="url(#pew)" strokeWidth={42} fill="none" />
            <rect x={-190} y={190} width={380} height={18} fill="#2c2f32" opacity={0.6} />
            <path d={`M${-120 + ((f - mug) * 18) % 400} -240 l40 0 l-60 480 l-40 0 Z`} fill="#fff" opacity={lerp(f, [mug - 4, mug + 4, mug + 14], [0, 0.35, 0], inOut)} />
          </g>
          {/* swaddled bundle silhouette, scale reference */}
          <g transform="translate(540,580)" opacity={lerp(f, [tiny + 4, tiny + 14], [0, 1])}>
            <ellipse cx={0} cy={0} rx={150} ry={70} fill="#e8dcc4" />
            <circle cx={-120} cy={-10} r={46} fill="#e0b48c" />
            <path d="M-60 -60 Q0 -20 60 -60 M-40 50 Q20 10 90 40" stroke="#b8a98c" strokeWidth={6} fill="none" />
          </g>
        </svg>
        <Tag text="FAMILY STORY" f={f} inF={mug - 6} x={70} y={1190} color={C.amber} />
      </AbsoluteFill>
      <Stamp text="CHRISTMAS 1642" f={f} at={born + 2} x={120} y={330} size={72} rot={-6} color="#7a1c14" />
      <ClueBadge n={1} f={f} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Gate: React.FC<{close: number; f: number}> = ({close, f}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <rect width={W} height={H} fill="#0d0b0a" />
    <rect x={0} y={1350} width={W} height={570} fill="#1a1612" />
    {/* gothic arch */}
    <path d="M140 1350 L140 700 Q140 380 540 300 Q940 380 940 700 L940 1350 L860 1350 L860 720 Q860 470 540 400 Q220 470 220 720 L220 1350 Z" fill="#3b342c" stroke="#5a5046" strokeWidth={6} />
    <rect x={60} y={300} width={80} height={1050} fill="#2a241e" />
    <rect x={940} y={300} width={80} height={1050} fill="#2a241e" />
    {/* plague-light through the arch */}
    <path d="M220 1350 L220 720 Q220 470 540 400 Q860 470 860 720 L860 1350 Z" fill="#8a6a3a" opacity={0.6} />
    <ellipse cx={540} cy={1000} rx={260} ry={420} fill="#c89a50" opacity={0.18} />
    {/* iron gates swinging shut */}
    {[0, 1].map((side) => {
      const sx = side ? 860 : 220;
      const openW = 320 * (1 - close) + 0 * close;
      const w = 320 - openW * 0.85;
      return (
        <g key={side}>
          {new Array(8).fill(0).map((_, i) => {
            const x = side ? sx - (i / 7) * w : sx + (i / 7) * w;
            return <rect key={i} x={x - 5} y={560} width={10} height={790} fill="#0a0806" />;
          })}
          <rect x={side ? sx - w : sx} y={700} width={w} height={14} fill="#0a0806" />
          <rect x={side ? sx - w : sx} y={1100} width={w} height={14} fill="#0a0806" />
        </g>
      );
    })}
  </svg>
);

const Clue2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const closed = wf('c2', 'closed');
  const yr = wf('c2', '1665,');
  const kept = wf('c2', 'kept');
  const toDesk = lerp(f, [kept - 10, kept + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - toDesk}}>
        <Cam d={d} from={1.15} to={1.0} y={[-40, 0]}>
          <Gate close={lerp(f, [closed - 6, closed + 12], [0, 1], inOut)} f={f} />
          <div style={{position: 'absolute', left: 330, top: 820, width: 420, height: 300, background: '#d9c79f', rotate: '3deg', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', padding: 26, fontFamily: 'Garamond', color: '#2a1d0f', opacity: lerp(f, [closed + 2, closed + 10], [0, 1]), scale: String(lerp(f, [closed + 2, closed + 10], [1.3, 1]))}}>
            <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 50, color: '#6a140e'}}>PLAGUE</div>
            <div style={{fontSize: 44, lineHeight: 1.2, marginTop: 10}}>The University is closed until further notice.</div>
          </div>
        </Cam>
        <Particles n={40} color="#cfc4ae" seed="dust2" size={[2, 5]} speed={0.4} opacity={0.5} />
        <Stamp text="1665" f={f} at={yr + 3} x={600} y={360} size={110} rot={8} color="#7a1c14" />
      </AbsoluteFill>
      {/* home: candlelit desk, quill writing */}
      <AbsoluteFill style={{opacity: toDesk}}>
        <Cam d={d} from={1.1} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#0b0806" />
            <rect x={620} y={260} width={330} height={420} fill="#101a26" stroke="#3a2a1a" strokeWidth={20} />
            <circle cx={800} cy={380} r={36} fill="#dfe8ee" opacity={0.7} />
            <path d="M620 610 Q780 560 950 600 L950 680 L620 680 Z" fill="#0a0f14" />
            <rect x={0} y={1060} width={W} height={860} fill="#3a2614" />
            <rect x={140} y={1000} width={620} height={420} fill="#e2d2ad" rotate="-4" transform="rotate(-4 450 1210)" />
            {new Array(9).fill(0).map((_, i) => (
              <rect key={i} x={190} y={1050 + i * 40} width={Math.max(0, Math.min(520, (f - kept - i * 3) * 40))} height={6} fill="#3a2a16" opacity={0.7} transform="rotate(-4 450 1210)" />
            ))}
            <rect x={840} y={780} width={56} height={260} fill="#efe3c8" />
            <path d={`M868 ${700 + Math.sin(f / 2) * 6} Q840 750 868 780 Q896 750 868 ${700 + Math.sin(f / 2) * 6} Z`} fill="#ffb347" />
          </svg>
          <AbsoluteFill style={{background: `radial-gradient(circle at 80% 42%, rgba(255,170,80,${0.35 + 0.05 * Math.sin(f / 3)}) 0%, rgba(0,0,0,0) 45%)`}} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <g transform={`translate(${200 + ((f * 9) % 480)},${1070 + Math.floor(f / 53) * 40 % 320}) rotate(-35)`}>
              <path d="M0 0 Q30 -200 120 -360 Q60 -180 8 6 Z" fill="#efe6d2" />
              <line x1={0} y1={0} x2={70} y2={-260} stroke="#9a8c70" strokeWidth={3} />
            </g>
          </svg>
        </Cam>
        <Tag text="WORKING ALONE AT HOME" f={f} inF={kept} x={70} y={1190} color={C.amber} />
      </AbsoluteFill>
      <ClueBadge n={2} f={f} />
      <Vignette strength={0.72} />
    </AbsoluteFill>
  );
};

const Clue3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sun = wf('c3', 'sunlight');
  const pr = wf('c3', 'prism,');
  const show = wf('c3', 'showed');
  const col = wf('c3', 'colours.');
  const beam = lerp(f, [0, sun - 6, sun + 10], [0.15, 0.3, 1]);
  const prism = lerp(f, [0, pr - 4, pr + 6], [0.35, 0.35, 1]);
  const fan = lerp(f, [show - 2, col + 6], [0, 1], inOut);
  const px = 560, py = 820;
  const cols = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#0a84ff', '#3a3aff', '#8e44ff'];
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} x={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0e0a07" />
          <rect x={880} y={300} width={200} height={1100} fill="#2a2016" />
          <rect x={0} y={1000} width={W} height={920} fill="#1e140c" />
          <ellipse cx={120} cy={560} rx={380} ry={300} fill="#5a3a1a" opacity={0.35} style={{filter: "blur(70px)"}} />
          {/* shutter wall with hole */}
          <rect x={0} y={0} width={90} height={H} fill="#1d140c" />
          <circle cx={90} cy={560} r={14} fill="#fff4d6" opacity={0.4 + 0.6 * beam} />
          {/* beam */}
          <path d={`M90 548 L${90 + (px - 90) * beam} ${548 + (py - 548) * beam - 18} L${90 + (px - 90) * beam} ${548 + (py - 548) * beam + 18} L90 572 Z`} fill="#fff4d6" opacity={0.75} />
          {/* spectrum fan onto far wall */}
          {cols.map((c, i) => {
            const a0 = -0.05 + (i / 7) * 0.5 * fan, a1 = -0.05 + ((i + 1) / 7) * 0.5 * fan;
            const L = 520 * Math.min(1, fan * 1.6);
            return <path key={i} d={`M${px + 30} ${py} L${px + 30 + Math.cos(a0) * L} ${py + Math.sin(a0) * L * 1.2 + 80} L${px + 30 + Math.cos(a1) * L} ${py + Math.sin(a1) * L * 1.2 + 80} Z`} fill={c} opacity={0.82 * Math.min(1, fan * 2)} />;
          })}
          {/* prism */}
          <g transform={`translate(${px},${py}) rotate(${(1 - prism) * 40}) scale(${0.6 + 0.4 * prism})`} opacity={prism}>
            <path d="M0 -130 L115 70 L-115 70 Z" fill="rgba(200,230,255,0.32)" stroke="#e8f4ff" strokeWidth={6} />
            <path d="M0 -130 L30 70" stroke="#ffffff" strokeWidth={3} opacity={0.6} />
          </g>
        </svg>
      </Cam>
      <Particles n={60} color="#fff4d6" seed="beamdust" size={[2, 4]} speed={0.3} area={[90, 520, 480, 320]} opacity={0.7 * beam} />
      <Title text="WHITE LIGHT = ALL COLOURS" y={1150} f={f} inF={col - 4} size={52} color={C.ivory} band />
      <ClueBadge n={3} f={f} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Clue4: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mil = wf('c4', 'million');
  const alc = wf('c4', 'alchemy.');
  const n = Math.round(interpolate(f, [mil - 14, mil + 18], [0, 1000000], {...cl, easing: inOut}) / 1000) * 1000;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.12} to={1.0} y={[30, 0]}>
        <Firelit f={f} glow={2.2} seed="a" hue="#a8481a" />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* furnace */}
          <path d="M300 1500 L300 1050 Q540 900 780 1050 L780 1500 Z" fill="#2a1a10" stroke="#4a3020" strokeWidth={8} />
          <path d="M420 1380 L420 1240 Q540 1180 660 1240 L660 1380 Z" fill="#ff8a2a" opacity={0.8 + 0.2 * Math.sin(f / 2)} />
          {/* flask */}
          <g transform="translate(540,880)">
            <circle cx={0} cy={60} r={120} fill="rgba(120,220,160,0.25)" stroke="#d8efe0" strokeWidth={6} />
            <path d="M-30 -60 L-30 -200 L30 -200 L30 -60" fill="rgba(120,220,160,0.15)" stroke="#d8efe0" strokeWidth={6} />
            <path d="M-110 90 Q0 140 110 90 Q100 170 0 180 Q-100 170 -110 90 Z" fill="#5fd18a" opacity={0.7} />
            {new Array(8).fill(0).map((_, i) => {
              const t = ((f * 2 + i * 13) % 60) / 60;
              return <circle key={i} cx={-60 + random(`bub${i}`) * 120} cy={150 - t * 220} r={6 + random(`bs${i}`) * 8} fill="#d8ffe6" opacity={1 - t} />;
            })}
          </g>
        </svg>
        {/* manuscript pages swirling */}
        {new Array(10).fill(0).map((_, i) => {
          const a = f / 20 + (i / 10) * Math.PI * 2;
          const r = 360 + 40 * Math.sin(f / 15 + i);
          return (
            <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * r - 60, top: 820 + Math.sin(a) * r * 0.55 - 80, width: 120, height: 160, background: '#dccbaa', rotate: `${a * 40}deg`, opacity: lerp(f, [i * 2, i * 2 + 8], [0, 0.9]), boxShadow: '0 10px 30px rgba(0,0,0,0.6)', padding: 10}}>
              {new Array(6).fill(0).map((_, k) => <div key={k} style={{height: 4, background: '#5a4428', marginBottom: 16, width: `${60 + random(`ln${i}${k}`) * 40}%`}} />)}
            </div>
          );
        })}
      </Cam>
      <div style={{position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 118, color: C.amber, textShadow: '0 6px 30px #000', opacity: lerp(f, [mil - 16, mil - 8], [0, 1])}}>
        {n >= 1000000 ? '1,000,000+' : n.toLocaleString('en-US')}
        <div style={{fontFamily: 'Cinzel', fontSize: 44, letterSpacing: 10, color: C.ivory}}>WORDS ON ALCHEMY</div>
      </div>
      <Tag text="KEPT LARGELY PRIVATE" f={f} inF={alc} x={70} y={1190} color={C.ivory} />
      <ClueBadge n={4} f={f} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Clue5: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const kn = wf('c5', 'knighted,');
  const mint = wf('c5', 'Royal');
  const died = wf('c5', 'died.');
  const toMint = lerp(f, [mint - 8, mint + 2], [0, 1]);
  const press = Math.max(0, Math.sin((f - mint) / 5));
  return (
    <AbsoluteFill>
      {/* knighting silhouette */}
      <AbsoluteFill style={{opacity: 1 - toMint}}>
        <Cam d={d} from={1.0} to={1.12}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><linearGradient id="hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3a1c10" /><stop offset="100%" stopColor="#d07a32" /></linearGradient></defs>
            <rect width={W} height={H} fill="url(#hall)" />
            {[180, 420, 660, 900].map((x) => <rect key={x} x={x - 40} y={200} width={80} height={1200} fill="#200f08" opacity={0.6} />)}
            <rect x={0} y={1350} width={W} height={570} fill="#140a05" />
            {/* kneeling figure */}
            <g transform="translate(420,1350)" fill="#0a0503">
              <circle cx={0} cy={-330} r={52} />
              <circle cx={-40} cy={-300} r={40} /><circle cx={40} cy={-300} r={40} />
              <path d="M-70 -280 L70 -280 L90 -120 L160 -110 L160 0 L-90 0 Z" />
            </g>
            {/* standing figure with sword */}
            <g transform="translate(760,1350)" fill="#0a0503">
              <circle cx={0} cy={-560} r={50} />
              <path d="M-80 -500 L80 -500 L120 0 L-120 0 Z" />
              <g transform={`translate(-60,-420) rotate(${lerp(f, [kn - 8, kn + 4], [-60, 15])})`}>
                <rect x={-6} y={-10} width={12} height={-30} />
                <rect x={-30} y={-6} width={60} height={12} />
                <path d="M-6 6 L6 6 L4 300 L0 320 L-4 300 Z" fill="#cfd4d8" />
              </g>
            </g>
          </svg>
        </Cam>
        <Stamp text="KNIGHTED · 1705" f={f} at={kn + 3} x={110} y={360} size={76} rot={-6} color={C.amber} />
      </AbsoluteFill>
      {/* the Mint: screw press striking coins */}
      <AbsoluteFill style={{opacity: toMint}}>
        <Firelit f={f} glow={1.2} seed="m" />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* screw press (illustrative): heavy frame, threaded screw, swinging weighted bar */}
          <path d="M300 420 L780 420 L780 560 L700 560 L700 1080 L380 1080 L380 560 L300 560 Z" fill="#241a12" stroke="#4a3624" strokeWidth={6} />
          <rect x={420} y={560} width={240} height={520} fill="#0c0806" />
          <g transform={`translate(0,${press * 120})`}>
            <rect x={515} y={300} width={50} height={560} fill="#4a3a2c" />
            {new Array(12).fill(0).map((_, i) => <rect key={i} x={512} y={310 + i * 26 + ((f * 3) % 26)} width={56} height={8} fill="#2a1e16" />)}
            <rect x={490} y={850} width={100} height={60} fill="#6a5a4a" />
            <g transform={`translate(540,330) scale(${Math.cos((f - mint) / 7)},1)`}>
              <rect x={-380} y={-14} width={760} height={28} fill="#3a2c22" />
              <circle cx={-380} r={44} fill="#5a4636" /><circle cx={380} r={44} fill="#5a4636" />
            </g>
          </g>
          <rect x={470} y={1000} width={140} height={40} fill="#6a5a4a" />
        </svg>
        {new Array(6).fill(0).map((_, i) => {
          const t = Math.max(0, f - mint - i * 5);
          return <Coin key={i} x={540 + (i % 2 ? 1 : -1) * t * (6 + i)} y={1050 + t * t * 0.25 - t * 10} r={40} f={f} spin={t / 4} />;
        })}
        <Title text="MASTER OF THE ROYAL MINT" sub="UNTIL HIS DEATH · 1727" y={1170} f={f} inF={died - 10} size={54} color={C.ivory} band />
      </AbsoluteFill>
      <ClueBadge n={5} f={f} />
      <Vignette strength={0.72} />
    </AbsoluteFill>
  );
};

const Tree: React.FC<{f: number}> = ({f}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <path d="M380 1500 Q400 1200 360 980 Q330 860 250 800 M370 1000 Q480 880 640 860" stroke="#120a05" strokeWidth={50} fill="none" strokeLinecap="round" />
    {new Array(16).fill(0).map((_, i) => (
      <circle key={i} cx={200 + random(`lf${i}`) * 560} cy={560 + random(`lfy${i}`) * 360} r={110 + random(`lr${i}`) * 60} fill="#140c06" opacity={0.95} />
    ))}
    {[[260, 820], [600, 780], [480, 700], [700, 900]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y + Math.sin(f / 10 + i) * 3} r={20} fill="#7a1a12" />
    ))}
  </svg>
);

const Clue6: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ap = wf('c6', 'apple');
  const head = wf('c6', 'head.');
  const fall = wf('c6', 'fall');
  const grav = wf('c6', 'gravity.');
  const myth = lerp(f, [ap, head + 14], [0, 1]);
  const t = Math.max(0, f - fall + 4);
  const ay = Math.min(1440, 900 + 0.9 * t * t);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} y={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1426" /><stop offset="60%" stopColor="#c86a2a" /><stop offset="100%" stopColor="#f0b060" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#dusk)" />
          <path d="M0 1460 Q540 1400 1080 1460 L1080 1920 L0 1920 Z" fill="#0f0905" />
        </svg>
        <Tree f={f} />
        {/* seated figure under the tree */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform="translate(620,1460)" fill="#0b0704">
            <circle cx={0} cy={-300} r={46} /><circle cx={-34} cy={-270} r={36} /><circle cx={34} cy={-270} r={36} />
            <path d="M-60 -250 L60 -250 L80 -60 L220 -50 L230 0 L-70 0 Z" />
          </g>
          {/* falling apple: lands on the grass, not on his head */}
          {f >= fall - 6 && <circle cx={830} cy={ay} r={22} fill="#b3261e" />}
          <path d="M830 760 L830 1440" stroke={C.ivory} strokeWidth={4} strokeDasharray="10 14" opacity={lerp(f, [grav - 6, grav + 4], [0, 0.8])} />
          <path d="M810 1400 L830 1440 L850 1400" stroke={C.ivory} strokeWidth={5} fill="none" opacity={lerp(f, [grav - 6, grav + 4], [0, 0.8])} />
        </svg>
      </Cam>
      {/* myth panel: apple bonking a head, crossed out */}
      <div style={{position: 'absolute', left: 160, top: 330, width: 760, height: 380, background: 'rgba(220,203,170,0.95)', rotate: '-3deg', boxShadow: '0 20px 50px rgba(0,0,0,0.7)', opacity: myth > 0 ? lerp(f, [ap - 2, ap + 6, fall - 8, fall], [0, 1, 1, 0]) : 0}}>
        <svg width={760} height={380} style={{position: 'absolute'}}>
          <circle cx={380} cy={260} r={70} fill="#2a1d0f" />
          <circle cx={340} cy={290} r={50} fill="#2a1d0f" /><circle cx={420} cy={290} r={50} fill="#2a1d0f" />
          <circle cx={380} cy={lerp(f, [ap, head], [40, 170])} r={26} fill="#b3261e" />
          <path d="M300 160 L270 130 M460 160 L490 130 M380 150 L380 110" stroke="#2a1d0f" strokeWidth={6} opacity={lerp(f, [head - 2, head + 2], [0, 1])} />
        </svg>
        <div style={{position: 'absolute', left: 30, top: 20, fontFamily: 'Cinzel', fontWeight: 700, fontSize: 36, color: '#2a1d0f'}}>THE POPULAR VERSION</div>
      </div>
      <div style={{opacity: lerp(f, [fall - 8, fall], [1, 0])}}><Stamp text="MYTH" f={f} at={head + 2} x={360} y={420} size={120} rot={-12} /></div>
      <Title text="GRAVITY" y={1150} f={f} inF={grav - 4} size={80} color={C.amber} band />
      <ClueBadge n={6} f={f} last />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const isaac = wf('reveal', 'Isaac');
  const show = lerp(f, [isaac - 2, isaac + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <Firelit f={f} glow={1.4} seed="r" />
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(224,168,74,${0.25 + 0.4 * show}) 0%, rgba(0,0,0,0) 55%)`}} />
        <Bust x={540} y={720} s={1.2} rim={0.5 + 0.5 * show} fill="#0a0604" detail={show} />
      </Cam>
      <AbsoluteFill style={{background: '#fff2cc', opacity: lerp(f, [isaac - 1, isaac + 2, isaac + 8], [0, 0.55, 0])}} />
      <Particles n={50} color={C.fire} seed="embr" size={[2, 5]} speed={0.8} opacity={0.7} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 1180, textAlign: 'center', background: 'rgba(10,7,4,0.86)', border: `4px solid ${C.amber}`, padding: '24px 0', opacity: show, scale: String(interpolate(show, [0, 1], [1.3, 1]))}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 94, color: C.amber, letterSpacing: 4, lineHeight: 1, textShadow: '0 0 30px rgba(255,150,60,0.6)'}}>ISAAC NEWTON</div>
      </div>
      <Tag text="ILLUSTRATIVE" f={f} inF={isaac} x={70} y={1070} color={C.ivory} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// captions: the reveal line is left out so no caption ever shows the name before it is spoken (the name card carries it)
const capWords = timing.words.filter((w) => w.s !== 'reveal');

export const NwtVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, guess: Guess, c1: Clue1, c2: Clue2, c3: Clue3, c4: Clue4, c5: Clue5, c6: Clue6, reveal: Reveal}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.8) 72%, rgba(10,7,4,0.8) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['counterfeiters', 'gallows', 'tiny', 'plague', 'prism', 'alchemy', 'mint', 'apple', 'gravity', 'myth']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const nwtFrames = Math.ceil((timing.duration + 0.6) * FPS);
