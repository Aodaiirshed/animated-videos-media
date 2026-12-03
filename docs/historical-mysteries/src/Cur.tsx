import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/cur_scenes.json';

// hm-curie — GUESSWHO arm (3 Dec 2026). New scenes for this story; Title/Tag/Stamp/ClueBadge follow Nwt.tsx.
const timing = T as unknown as Timing;
const C = {bg: '#0a0806', amber: '#e0a84a', fire: '#ff9a3c', ice: '#a9d3ea', ivory: '#efe6d2', blood: '#b3261e', fog: '#8a8478', gold: '#d8b25a', glow: '#8ff0d0'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

// ───────────── helpers ─────────────
const Title: React.FC<{text: string; sub?: string; y: number; f: number; inF?: number; color?: string; size?: number; band?: boolean}> = ({text, sub, y, f, inF = 0, color = C.ivory, size = 92, band = false}) => (
  <div style={{position: 'absolute', top: y, left: band ? 40 : 60, right: band ? 40 : 60, padding: band ? '18px 10px' : 0, background: band ? 'rgba(10,7,4,0.82)' : undefined, textAlign: 'center', opacity: lerp(f, [inF, inF + 8], [0, 1]), letterSpacing: lerp(f, [inF, inF + 30], [14, 4])}}>
    {sub && <div style={{fontFamily: 'Cinzel', fontSize: 34, color: C.amber, letterSpacing: 8, marginBottom: 12, textShadow: '0 3px 12px #000'}}>{sub}</div>}
    <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{text}</div>
  </div>
);

const Tag: React.FC<{text: string; f: number; inF?: number; x?: number; y?: number; color?: string}> = ({text, f, inF = 0, x = 70, y = 1190, color = C.ivory}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Cinzel', fontSize: 34, letterSpacing: 4, color, background: 'rgba(10,7,4,0.78)', border: `2px solid ${color}55`, padding: '6px 16px', opacity: lerp(f, [inF, inF + 8], [0, 0.96]), whiteSpace: 'nowrap'}}>{text}</div>
);

const Stamp: React.FC<{text: string; f: number; at: number; x: number; y: number; size?: number; rot?: number; color?: string}> = ({text, f, at, x, y, size = 96, rot = -10, color = C.blood}) => {
  const s = lerp(f, [at - 2, at + 4], [0, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, border: `9px solid ${color}`, color, fontFamily: 'Cinzel', fontWeight: 900, fontSize: size, padding: '0 24px', rotate: `${rot}deg`, opacity: s * 0.94, scale: String(interpolate(s, [0, 1], [2.1, 1])), background: 'rgba(15,8,4,0.55)', whiteSpace: 'nowrap'}}>{text}</div>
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

/** Illustrative 1914-style motor van carrying an X-ray set (generic, not a specific vehicle). */
const Van: React.FC<{x: number; y: number; s: number; f: number; tube: number}> = ({x, y, s, f, tube}) => {
  const spin = f * 14;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx},250)`}>
      <circle r={78} fill="#0a0705" stroke="#2a1e14" strokeWidth={10} />
      {new Array(10).fill(0).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(((spin + i * 36) * Math.PI) / 180) * 66} y2={Math.sin(((spin + i * 36) * Math.PI) / 180) * 66} stroke="#3a2c1e" strokeWidth={6} />)}
      <circle r={14} fill="#3a2c1e" />
    </g>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id="tubeg"><stop offset="0%" stopColor="#e8fbff" /><stop offset="40%" stopColor="#8fd8ff" stopOpacity={0.8} /><stop offset="100%" stopColor="#8fd8ff" stopOpacity={0} /></radialGradient>
        <linearGradient id="beam" x1="0" x2="1"><stop offset="0%" stopColor="#ffe2a8" stopOpacity={0.55} /><stop offset="100%" stopColor="#ffe2a8" stopOpacity={0} /></linearGradient>
      </defs>
      <g transform={`translate(${x},${y + Math.sin(f / 2.3) * 4}) scale(${s})`}>
        {/* headlamp beam */}
        <path d="M410 150 L900 70 L900 300 Z" fill="url(#beam)" />
        {/* body */}
        <path d="M-330 240 L-330 -60 Q-330 -90 -300 -90 L160 -90 Q190 -90 190 -60 L190 60 L330 80 Q400 90 410 150 L410 240 Z" fill="#14100c" stroke="#3a2c1e" strokeWidth={6} />
        <rect x={210} y={-10} width={120} height={80} fill="#2c3a44" opacity={0.85} />
        <rect x={-300} y={-60} width={450} height={260} fill="#1c1611" />
        {/* red cross panel (period ambulance marking) */}
        <rect x={-250} y={-30} width={150} height={150} fill="#e9dfcc" opacity={0.9} />
        <path d="M-195 -10 L-155 -10 L-155 25 L-120 25 L-120 65 L-155 65 L-155 100 L-195 100 L-195 65 L-230 65 L-230 25 L-195 25 Z" fill={C.blood} />
        {/* X-ray tube glowing through the rear hatch */}
        <circle cx={20} cy={50} r={150} fill="url(#tubeg)" opacity={tube} />
        <ellipse cx={20} cy={50} rx={56} ry={30} fill="#dff6ff" opacity={0.4 + 0.5 * tube} stroke="#9ad8f0" strokeWidth={4} />
        <circle cx={398} cy={150} r={18} fill="#ffe9b8" />
        {wheel(-200)}
        {wheel(270)}
      </g>
    </svg>
  );
};

/** Bluish X-ray plate: hand bones with a small metal fragment (schematic, non-graphic). */
const XrayPlate: React.FC<{f: number; o: number}> = ({f, o}) => {
  const sweep = ((f * 12) % 520) - 20;
  const bone = (x1: number, y1: number, x2: number, y2: number, w: number, k: number) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#dff1ff" strokeWidth={w} strokeLinecap="round" opacity={0.85} />;
  const fingers = [[-110, -40, -150, -250], [-40, -60, -55, -300], [30, -60, 40, -310], [95, -40, 125, -270], [-150, 70, -260, -40]];
  return (
    <div style={{position: 'absolute', left: 560, top: 360, width: 440, height: 560, background: 'linear-gradient(160deg,#0f2433,#06121c)', border: '6px solid #9fb8c8', boxShadow: '0 20px 60px rgba(0,0,0,0.8)', opacity: o, rotate: '4deg', overflow: 'hidden'}}>
      <svg width={440} height={560}>
        <g transform="translate(220,380)">
          <path d="M-140 40 Q-150 160 -90 200 L90 200 Q150 160 130 30 Q0 -20 -140 40 Z" fill="#7ea4bb" opacity={0.25} />
          {bone(-80, 170, -60, 40, 26, 0)}
          {bone(60, 170, 50, 40, 26, 1)}
          {fingers.map(([x1, y1, x2, y2], i) => bone(x1, y1, x2, y2, 18, i + 2))}
          <path d="M28 -170 l18 -8 l6 16 l-16 10 Z" fill="#ffffff" />
        </g>
        <rect x={0} y={sweep} width={440} height={30} fill="#bfe8ff" opacity={0.25} />
      </svg>
    </div>
  );
};

/** Stylised early-1900s woman's silhouette (illustrative; no real portrait). */
const Lady: React.FC<{x: number; y: number; s: number; rim: number; detail?: number}> = ({x, y, s, rim, detail = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <filter id={`lr${Math.round(rim * 100)}`} x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="0" stdDeviation={10 + rim * 14} floodColor={C.glow} floodOpacity={rim * 0.8} />
      </filter>
      <linearGradient id="ladyface" x1="0" x2="1"><stop offset="0%" stopColor="#2a3430" /><stop offset="100%" stopColor="#070908" /></linearGradient>
    </defs>
    <g transform={`translate(${x},${y}) scale(${s})`} filter={`url(#lr${Math.round(rim * 100)})`} fill="#050605">
      <path d="M-280 440 Q-270 260 -120 220 L-40 190 L40 190 L120 220 Q270 260 280 440 Z" />
      <rect x={-38} y={110} width={76} height={110} />
      <path d="M-40 150 L40 150 L46 215 L-46 215 Z" fill={detail ? '#d9d2c4' : '#050605'} opacity={detail ? 0.18 + 0.3 * detail : 1} />
      {/* head, gathered hair, top bun */}
      <ellipse cx={0} cy={20} rx={92} ry={118} fill={detail ? 'url(#ladyface)' : '#050605'} />
      <path d="M-100 10 Q-110 -110 0 -125 Q110 -110 100 10 Q80 -60 0 -70 Q-80 -60 -100 10 Z" />
      <ellipse cx={0} cy={-140} rx={60} ry={40} />
      {detail > 0 && (
        <g opacity={detail} fill="none" stroke={C.glow} strokeWidth={3}>
          <path d="M-90 -20 Q0 -110 90 -20" opacity={0.45} />
          <path d="M-50 -150 Q0 -180 50 -150" opacity={0.45} />
          <path d="M-120 240 L-40 200 M120 240 L40 200" opacity={0.4} />
        </g>
      )}
    </g>
  </svg>
);

/** Generic gold medal (laurel ring + inscription band; not the real Nobel die). */
const Medal: React.FC<{x: number; y: number; r: number; f: number; glint: number}> = ({x, y, r, f, glint}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <radialGradient id={`md${x}`} cx="35%" cy="30%" r="80%"><stop offset="0%" stopColor="#fff3c8" /><stop offset="45%" stopColor={C.gold} /><stop offset="100%" stopColor="#5a3d12" /></radialGradient>
    </defs>
    <g transform={`translate(${x},${y}) scale(${Math.max(0.15, Math.abs(Math.cos(f / 30)))},1)`}>
      <circle r={r} fill={`url(#md${x})`} stroke="#3a2608" strokeWidth={6} />
      <circle r={r * 0.78} fill="none" stroke="#7a5a1c" strokeWidth={4} />
      {new Array(14).fill(0).map((_, i) => {
        const a = Math.PI * 0.65 + (i / 13) * Math.PI * 1.7;
        return <ellipse key={i} cx={Math.cos(a) * r * 0.62} cy={Math.sin(a) * r * 0.62} rx={r * 0.09} ry={r * 0.045} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * r * 0.62} ${Math.sin(a) * r * 0.62})`} fill="#7a5a1c" />;
      })}
      <path d={`M${-r * 0.3} ${r * 0.05} L0 ${-r * 0.35} L${r * 0.3} ${r * 0.05} Z`} fill="none" stroke="#7a5a1c" strokeWidth={5} />
      <rect x={-r * 0.5} y={-r * 0.95} width={r * 0.3} height={r * 1.9} fill="#fff" opacity={0.35 * glint} transform={`translate(${(glint * 2 - 1) * r} 0) rotate(20)`} />
    </g>
  </svg>
);

// ───────────── scenes ─────────────
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const xr = wf('hook', 'X-ray');
  const ww = wf('hook', 'World');
  const rush = wf('hook', 'rushed');
  const front = wf('hook', 'front');
  const plate = lerp(f, [xr - 3, xr + 5, ww - 4, ww + 4], [0, 1, 1, 0]);
  const speed = lerp(f, [rush - 4, rush + 10], [0, 1]);
  const vanX = 360 + f * 2 + Math.max(0, f - rush) * 9 * speed;
  const flare = (t0: number) => lerp(f, [t0, t0 + 4, t0 + 26], [0, 1, 0]);
  const fl = Math.max(flare(0 - 6), flare(ww - 2), flare(front - 2));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{scale: String(lerp(f, [0, 14], [1.1, 1.0])), translate: `${Math.sin(f * 1.7) * 3 * speed}px ${Math.cos(f * 2.1) * 3 * speed}px`}}>
        <Cam d={d} from={1.0} to={1.06} x={[0, -40]}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#141a22" /><stop offset="55%" stopColor="#5a3a22" /><stop offset="75%" stopColor="#c8783a" /><stop offset="100%" stopColor="#2a1a10" /></linearGradient>
            </defs>
            <rect width={W} height={H} fill="url(#wsky)" />
            <circle cx={760} cy={480} r={18 + 30 * fl} fill="#fff2c8" opacity={0.3 + 0.7 * fl} />
            <ellipse cx={760} cy={520} rx={600} ry={360} fill="#ffcf8a" opacity={0.18 * fl} />
            {/* distant ruined skyline + trench line */}
            <path d="M0 1180 L80 1160 L90 1100 L110 1160 L260 1150 L270 1080 L300 1080 L310 1150 L520 1170 L700 1150 L720 1060 L740 1150 L1080 1170 L1080 1300 L0 1300 Z" fill="#120c08" />
            <path d="M0 1300 Q540 1260 1080 1300 L1080 1920 L0 1920 Z" fill="#1a110a" />
            <path d={`M0 1420 Q270 ${1400 + lerp(f, [front - 4, front + 8], [60, 0])} 540 1420 T1080 1420`} stroke="#0a0604" strokeWidth={40} fill="none" opacity={lerp(f, [front - 6, front + 6], [0.2, 1])} />
          </svg>
          <Particles n={22} color="#d8cfc0" seed="wfog" size={[60, 140]} speed={0.5} dir={[1, 0]} opacity={0.08} blur={24} />
          <Van x={vanX} y={1040} s={0.95} f={f * (1 + speed)} tube={0.55 + 0.45 * Math.sin(f / 3) ** 2} />
          {/* foreground barbed-wire posts (parallax) */}
          <svg width={W} height={H} style={{position: 'absolute', translate: `${-f * 6 * (1 + 2 * speed)}px 0px`}}>
            {new Array(6).fill(0).map((_, i) => (
              <g key={i} transform={`translate(${i * 420 + 100},1560)`}>
                <rect x={-12} y={-260} width={24} height={360} fill="#070504" rotate="6" />
                <path d="M0 -200 L420 -170 M0 -120 L420 -100" stroke="#0b0806" strokeWidth={5} strokeDasharray="14 10" />
              </g>
            ))}
          </svg>
        </Cam>
      </AbsoluteFill>
      {/* mud spray when it rushes */}
      {new Array(16).fill(0).map((_, i) => {
        const t = (f - rush - i * 2) % 30;
        if (f < rush || t < 0) return null;
        return <div key={i} style={{position: 'absolute', left: vanX * 0.95 - 120 - t * (6 + random(`m${i}`) * 8), top: 1300 - t * 9 + t * t * 0.45, width: 12, height: 12, borderRadius: 6, background: '#2a1a0e', opacity: 1 - t / 30}} />;
      })}
      <XrayPlate f={f} o={plate} />
      <Stamp text="WHO AM I?" f={f} at={-10} x={170} y={150} size={104} rot={-5} color={C.amber} />
      <Stamp text="1914" f={f} at={ww + 3} x={90} y={500} size={110} rot={-8} />
      <Tag text="MOBILE X-RAY CARS" f={f} inF={rush} x={70} y={1190} color={C.ice} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Townhouses: React.FC<{f: number; lit: number}> = ({f, lit}) => {
  const houses = [[0, 220, 520], [220, 200, 600], [420, 240, 560], [660, 200, 640], [860, 220, 540]];
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {houses.map(([x, w, h], i) => (
        <g key={i}>
          <path d={`M${x} 1500 L${x} ${1500 - h} L${x + w / 2} ${1500 - h - 120} L${x + w} ${1500 - h} L${x + w} 1500 Z`} fill={i % 2 ? '#0d0b0b' : '#121010'} stroke="#2a2420" strokeWidth={4} />
          {[0, 1, 2].map((r) => [0, 1].map((c) => {
            const target = i === 2 && r === 1 && c === 0;
            const on = target ? lit : 0.12 + 0.1 * random(`tw${i}${r}${c}`);
            return <rect key={`${r}${c}`} x={x + 40 + c * (w - 120)} y={1500 - h + 80 + r * 150} width={40} height={70} fill={target ? '#ffbf66' : '#e0a84a'} opacity={on * (target ? 0.9 + 0.1 * Math.sin(f / 3) : 1)} />;
          }))}
        </g>
      ))}
      <rect x={0} y={1500} width={W} height={420} fill="#0a0808" />
    </svg>
  );
};

const Clue1: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const war = wf('c1', 'Warsaw,');
  const sec = wf('c1', 'secret');
  const czar = wf('c1', "czar's");
  const pol = wf('c1', 'police.');
  const inside = lerp(f, [sec - 4, sec + 6, czar - 6, czar + 2], [0, 1, 1, 0]);
  const lamp = lerp(f, [pol, pol + 5], [1, 0.05]);
  const patrolX = lerp(f, [czar - 8, d], [-200, 520], inOut);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.14} origin="48% 64%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="nsky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#070a10" /><stop offset="100%" stopColor="#25303c" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#nsky2)" />
          <circle cx={820} cy={560} r={70} fill="#dfe8ee" opacity={0.85} />
          <circle cx={820} cy={560} r={160} fill="#dfe8ee" opacity={0.08} />
        </svg>
        <Townhouses f={f} lit={lamp} />
        {/* patrol with lantern (enters on "czar's") */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${patrolX},1500)`} opacity={f > czar - 10 ? 1 : 0}>
            <path d="M-40 0 L-30 -250 Q0 -290 30 -250 L40 0 Z" fill="#030303" />
            <circle cx={0} cy={-280} r={30} fill="#030303" />
            <rect x={-32} y={-318} width={64} height={18} fill="#030303" />
            <circle cx={60} cy={-150} r={14} fill="#ffcf7a" />
            <path d={`M60 -150 L${560} ${-420 + Math.sin(f / 6) * 80} L${560} ${-200 + Math.sin(f / 6) * 80} Z`} fill="#ffcf7a" opacity={0.22} />
          </g>
        </svg>
      </Cam>
      <Particles n={70} color="#eef4f8" seed="wsnow" size={[3, 7]} speed={0.6} dir={[0.2, 1]} opacity={0.7} />
      {/* cut-in: night class around one lamp */}
      <AbsoluteFill style={{opacity: inside, background: 'radial-gradient(circle at 50% 56%, rgba(120,76,34,0.97) 0%, rgba(10,7,4,0.98) 62%)', scale: String(lerp(f, [sec - 4, czar], [1.08, 1.0]))}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <ellipse cx={540} cy={1080} rx={420} ry={90} fill="#3a2414" />
          <rect x={510} y={880} width={60} height={160} fill="#c9a24a" />
          <circle cx={540} cy={860} r={60} fill="#ffd28a" opacity={0.9 + 0.1 * Math.sin(f / 3)} />
          {[[-320, 0], [-170, -60], [170, -60], [320, 0]].map(([dx, dy], i) => (
            <g key={i} transform={`translate(${540 + dx},${980 + dy})`} fill="#0b0705">
              <circle cx={0} cy={-120} r={46} />
              <ellipse cx={0} cy={-170} rx={34} ry={22} />
              <path d="M-80 60 Q-70 -60 0 -70 Q70 -60 80 60 Z" />
            </g>
          ))}
          {[[380, 1040], [640, 1050]].map(([x, y], i) => <rect key={i} x={x} y={y} width={120} height={22} fill="#e8dcc0" transform={`rotate(${i ? 6 : -5} ${x} ${y})`} />)}
        </svg>
        <Tag text="SECRET NIGHT CLASSES" f={f} inF={sec + 2} x={70} y={1190} color={C.amber} />
      </AbsoluteFill>
      <div style={{opacity: 1 - inside}}><Tag text="WARSAW · RUSSIAN EMPIRE" f={f} inF={war} x={70} y={1190} color={C.ivory} /></div>
      <Stamp text="FORBIDDEN" f={f} at={pol + 3} x={190} y={820} size={100} rot={-12} />
      <ClueBadge n={1} f={f} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Clue2: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gov = wf('c2', 'governess,');
  const pay = wf('c2', 'pay');
  const sis = wf('c2', "sister's");
  const par = wf('c2', 'Paris.');
  const toMap = lerp(f, [sis - 8, sis + 2], [0, 1]);
  const route = lerp(f, [sis, par + 4], [0, 1], inOut);
  const p = (t: number) => {
    const x0 = 820, y0 = 700, x1 = 230, y1 = 920, cx = 520, cy = 480;
    return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  };
  const [ex, ey] = p(route);
  return (
    <AbsoluteFill>
      {/* governess: slate lesson, then savings */}
      <AbsoluteFill style={{opacity: 1 - toMap}}>
        <Cam d={d} from={1.12} to={1.0} y={[20, 0]}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#1a120b" />
            <rect x={0} y={1080} width={W} height={840} fill="#3a2614" />
            <rect x={680} y={260} width={300} height={440} fill="#2b3a2e" opacity={0.6} stroke="#4a3624" strokeWidth={18} />
            {/* slate */}
            <g transform="translate(140,560) rotate(-3)">
              <rect width={560} height={400} fill="#2a2e30" stroke="#7a5a32" strokeWidth={26} />
              {['A', 'B', 'C'].map((ch, i) => (
                <text key={ch} x={70 + i * 170} y={260} fontFamily="Garamond" fontSize={190} fill="#e8e4dc" opacity={lerp(f, [i * 7 + 2, i * 7 + 8], [0, 0.9])}>{ch}</text>
              ))}
            </g>
            {/* savings tin */}
            <g transform="translate(800,1000)">
              <rect x={-110} y={-60} width={220} height={200} rx={14} fill="#5a4630" stroke="#8a6a40" strokeWidth={6} />
              <rect x={-50} y={-66} width={100} height={12} fill="#1a120b" />
            </g>
          </svg>
          {new Array(6).fill(0).map((_, i) => {
            const t = f - pay - i * 4;
            if (t < -2) return null;
            const y = Math.min(940, 600 + t * t * 1.2);
            return <div key={i} style={{position: 'absolute', left: 780, top: y, width: 44, height: 44, borderRadius: 22, background: 'radial-gradient(circle at 35% 30%, #fff2c4, #d8b25a 50%, #6a4a18)', opacity: y >= 940 ? 0 : 1}} />;
          })}
          <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 30%, rgba(255,190,110,0.25) 0%, rgba(0,0,0,0) 50%)'}} />
        </Cam>
        <Tag text="GOVERNESS" f={f} inF={gov - 4} x={70} y={1190} color={C.amber} />
      </AbsoluteFill>
      {/* map route Warsaw → Paris (no borders drawn) */}
      <AbsoluteFill style={{opacity: toMap}}>
        <Cam d={d} from={1.06} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#0e0a06" />
            <rect x={60} y={330} width={960} height={820} fill="#d6c39a" transform="rotate(-2 540 740)" />
            {new Array(12).fill(0).map((_, i) => <path key={i} d={`M${80 + random(`mx${i}`) * 900} ${360 + random(`my${i}`) * 760} q60 -20 120 10`} stroke="#a8916a" strokeWidth={3} fill="none" opacity={0.5} />)}
            <path d={`M820 700 Q520 480 230 920`} stroke="#6a140e" strokeWidth={8} fill="none" strokeDasharray="22 16" pathLength={1} strokeDashoffset={0} opacity={0.25} />
            {new Array(40).fill(0).map((_, i) => {
              const t = i / 40;
              if (t > route) return null;
              const [x, y] = p(t);
              return <circle key={i} cx={x} cy={y} r={7} fill="#6a140e" />;
            })}
            <circle cx={820} cy={700} r={16} fill="#2a1d0f" />
            <text x={760} y={780} fontFamily="Cinzel" fontWeight={700} fontSize={44} fill="#2a1d0f">WARSAW</text>
            <circle cx={230} cy={920} r={16 + 8 * lerp(f, [par, par + 6], [0, 1]) * Math.abs(Math.sin(f / 4))} fill="#6a140e" opacity={lerp(f, [par - 6, par], [0.3, 1])} />
            <text x={170} y={1000} fontFamily="Cinzel" fontWeight={700} fontSize={44} fill="#2a1d0f" opacity={lerp(f, [par - 6, par], [0, 1])}>PARIS</text>
            <g transform={`translate(${ex},${ey}) rotate(-12)`}>
              <rect x={-50} y={-32} width={100} height={64} fill="#efe6d2" stroke="#5a4428" strokeWidth={4} />
              <path d="M-50 -32 L0 8 L50 -32" stroke="#5a4428" strokeWidth={4} fill="none" />
            </g>
          </svg>
        </Cam>
        <Tag text="FOR HER SISTER'S MEDICAL STUDIES" f={f} inF={sis + 4} x={70} y={1190} color={C.ivory} />
      </AbsoluteFill>
      <ClueBadge n={2} f={f} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Clue3: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gl = wf('c3', 'glowed.');
  const faint = wf('c3', 'faint');
  const vials = [[230, 820], [360, 790], [500, 830], [640, 800], [780, 825], [300, 1010], [450, 1000], [600, 1020], [760, 1005]];
  const glowOf = (i: number) => lerp(f, [gl - 10 + i * 2, gl - 4 + i * 2], [0.12, 1]) * (0.8 + 0.2 * Math.sin(f / 5 + i));
  const fairy = lerp(f, [faint - 4, faint + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.12} origin="50% 52%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#07090a" />
          {/* shed planks and window */}
          {new Array(10).fill(0).map((_, i) => <rect key={i} x={i * 110} y={0} width={104} height={H} fill="#0e1110" />)}
          <rect x={700} y={250} width={260} height={320} fill="#1a2a3a" stroke="#1c1712" strokeWidth={20} />
          <line x1={830} y1={250} x2={830} y2={570} stroke="#1c1712" strokeWidth={14} />
          <circle cx={900} cy={330} r={30} fill="#dfe8ee" opacity={0.7} />
          <path d="M700 570 L420 1300 L980 1300 L960 570 Z" fill="#9fc0d8" opacity={0.06} />
          {/* shelves */}
          <rect x={150} y={880} width={780} height={20} fill="#2a2018" />
          <rect x={200} y={1070} width={680} height={20} fill="#2a2018" />
          <rect x={0} y={1300} width={W} height={620} fill="#100c09" />
        </svg>
        {vials.map(([x, y], i) => {
          const g = glowOf(i);
          return (
            <div key={i} style={{position: 'absolute', left: x - 22, top: y - 80, width: 44, height: 90}}>
              <div style={{position: 'absolute', left: -60, top: -40, width: 164, height: 164, borderRadius: '50%', background: `radial-gradient(circle, rgba(143,240,208,${0.55 * g}) 0%, rgba(143,240,208,0) 65%)`}} />
              <div style={{position: 'absolute', left: 6, top: 0, width: 32, height: 90, borderRadius: '6px 6px 16px 16px', border: '3px solid rgba(220,240,235,0.5)', background: `linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(160,255,220,${0.3 + 0.7 * g}) 41%)`, boxShadow: `0 0 ${20 * g}px rgba(143,240,208,${g})`}} />
            </div>
          );
        })}
      </Cam>
      <Particles n={70} color={C.glow} seed="fairy" size={[2, 6]} speed={0.35} area={[120, 600, 840, 600]} opacity={0.15 + 0.75 * fairy} />
      <Stamp text="NIGHT" f={f} at={6} x={600} y={420} size={70} rot={6} color={C.ice} />
      <Title text="“FAINT FAIRY LIGHTS”" sub="HER OWN DESCRIPTION" y={1130} f={f} inF={faint - 6} size={56} color={C.glow} band />
      <ClueBadge n={3} f={f} />
      <Vignette strength={0.62} />
    </AbsoluteFill>
  );
};

const Clue4: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const disc = wf('c4', 'discover');
  const el = wf('c4', 'element,');
  const nm = wf('c4', 'named');
  const home = wf('c4', 'homeland,');
  const tile = lerp(f, [el - 6, el + 8], [0, 1]);
  const flip = lerp(f, [nm - 4, nm + 6], [0, 1], inOut);
  const typed = 'POLONIUM'.slice(0, Math.max(0, Math.floor((f - nm) / 2)));
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.1} to={1.0} y={[30, 0]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0c0907" />
          <rect x={0} y={1180} width={W} height={740} fill="#2a1a0e" />
          <ellipse cx={540} cy={1000} rx={520} ry={420} fill="#ff9a3c" opacity={0.22 + 0.04 * Math.sin(f / 3)} style={{filter: "blur(80px)"}} />
          {/* crucible over a flame (discover) */}
          <g transform="translate(540,1080)" opacity={1 - 0.6 * tile}>
            <path d="M-150 -120 L150 -120 L110 60 L-110 60 Z" fill="#3a3230" stroke="#6a5a50" strokeWidth={6} />
            <ellipse cx={0} cy={-120} rx={150} ry={30} fill="#1a1412" />
            {new Array(10).fill(0).map((_, i) => <circle key={i} cx={-100 + random(`cr${i}`) * 200} cy={-125 + Math.sin(f / 4 + i) * 4} r={6 + random(`cs${i}`) * 6} fill={C.glow} opacity={lerp(f, [disc - 4, disc + 6], [0, 0.9])} />)}
            <path d={`M-40 120 Q0 ${40 + Math.sin(f / 2) * 10} 40 120 Z`} fill="#ff9a3c" />
          </g>
        </svg>
        <Particles n={40} color={C.fire} seed="cru" size={[2, 4]} speed={0.6} area={[300, 800, 480, 400]} opacity={0.6} />
      </Cam>
      {/* element tile */}
      <div style={{position: 'absolute', left: 290, top: 400, width: 500, height: 560, background: 'linear-gradient(160deg,#efe6d2,#cdbb92)', border: `10px solid ${C.amber}`, boxShadow: '0 30px 80px rgba(0,0,0,0.85)', opacity: tile, scale: String(interpolate(tile, [0, 1], [0.6, 1])), rotate: `${(1 - tile) * -20}deg`, transform: `rotateY(${interpolate(flip, [0, 0.5, 1], [0, 80, 0])}deg)`}}>
        <div style={{position: 'absolute', left: 34, top: 20, fontFamily: 'Cinzel', fontWeight: 700, fontSize: 64, color: '#2a1d0f'}}>84</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: 'Garamond', fontWeight: 800, fontSize: 250, color: '#2a1d0f', lineHeight: 1}}>{flip > 0.5 ? 'Po' : '?'}</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: 'Cinzel', fontWeight: 700, fontSize: 56, color: '#6a140e', letterSpacing: 4}}>{flip > 0.5 ? typed : ''}</div>
      </div>
      <Stamp text="1898" f={f} at={el + 2} x={720} y={360} size={86} rot={10} />
      <Tag text="NAMED AFTER POLAND" f={f} inF={home} x={70} y={1190} color={C.amber} />
      <ClueBadge n={4} f={f} />
      <Vignette strength={0.68} />
    </AbsoluteFill>
  );
};

const Clue5: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cen = wf('c5', 'century');
  const nb = wf('c5', 'notebooks');
  const tr = wf('c5', 'traces');
  const ra = wf('c5', 'radium');
  const toDesk = lerp(f, [nb - 8, nb + 2], [0, 1]);
  const probe = lerp(f, [nb + 2, tr + 6], [0, 1], inOut);
  const needle = lerp(f, [tr - 2, tr + 6], [-50, 35]) + Math.sin(f * 1.3) * 6 * lerp(f, [tr, tr + 4], [0, 1]);
  return (
    <AbsoluteFill>
      {/* archive stacks */}
      <AbsoluteFill style={{opacity: 1 - toDesk}}>
        <Cam d={d} from={1.0} to={1.25}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#0b0907" />
            {[0, 1].map((side) => new Array(7).fill(0).map((_, i) => {
              const k = i / 7, x = side ? 1080 - (40 + k * 420) : 40 + k * 420, w = 120 * (1 - k * 0.8);
              return <g key={`${side}${i}`}>
                <rect x={side ? x - w : x} y={300 + k * 380} width={w} height={1300 - k * 760} fill="#1e150d" stroke="#3a2a1a" strokeWidth={3} />
                {new Array(8).fill(0).map((_, r) => <rect key={r} x={side ? x - w : x} y={320 + k * 380 + r * (1300 - k * 760) / 8} width={w} height={(1300 - k * 760) / 8 - 8} fill={['#5a2a1a', '#2a3a4a', '#4a3a1a', '#3a1a1a'][(i + r + side) % 4]} opacity={0.75} />)}
              </g>;
            }))}
            <ellipse cx={540} cy={880} rx={140} ry={260} fill="#e0a84a" opacity={0.12} />
          </svg>
        </Cam>
        <Title text="100+ YEARS LATER" y={420} f={f} inF={cen - 6} size={96} color={C.amber} />
      </AbsoluteFill>
      {/* open notebook + detector */}
      <AbsoluteFill style={{opacity: toDesk}}>
        <Cam d={d} from={1.08} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#0d0a08" />
            <rect x={0} y={980} width={W} height={940} fill="#2c1c10" />
            <g transform="translate(540,860)">
              <path d="M-420 -220 L0 -190 L0 260 L-420 230 Z" fill="#e2d4b4" />
              <path d="M420 -220 L0 -190 L0 260 L420 230 Z" fill="#d8c9a6" />
              {new Array(9).fill(0).map((_, i) => <path key={i} d={`M-380 ${-160 + i * 44} q90 -8 ${150 + random(`nl${i}`) * 180} 4`} stroke="#3a2a16" strokeWidth={4} fill="none" opacity={0.6} />)}
              {new Array(9).fill(0).map((_, i) => <path key={`r${i}`} d={`M40 ${-150 + i * 44} q90 -8 ${150 + random(`nr${i}`) * 180} 4`} stroke="#3a2a16" strokeWidth={4} fill="none" opacity={0.6} />)}
              {/* faint traces show under the probe */}
              {new Array(26).fill(0).map((_, i) => <circle key={`g${i}`} cx={-360 + random(`gx${i}`) * 720} cy={-170 + random(`gy${i}`) * 400} r={4 + random(`gr${i}`) * 5} fill={C.glow} opacity={lerp(f, [tr - 2, tr + 8], [0, 0.85]) * (0.5 + 0.5 * Math.sin(f / 3 + i))} />)}
            </g>
          </svg>
          {/* detector wand (modern instrument) */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <g transform={`translate(${lerp(probe, [0, 1], [980, 600], inOut)},${700 + Math.sin(f / 6) * 20})`}>
              <rect x={-60} y={-40} width={260} height={90} rx={20} fill="#c8c2b0" stroke="#3a3630" strokeWidth={6} />
              <rect x={200} y={-12} width={160} height={34} fill="#3a3630" />
            </g>
          </svg>
        </Cam>
        {/* meter dial */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform="translate(840,420)">
            <circle r={130} fill="rgba(10,7,4,0.85)" stroke={C.amber} strokeWidth={6} />
            <path d="M-95 20 A100 100 0 0 1 95 20" stroke={C.ivory} strokeWidth={6} fill="none" opacity={0.6} />
            <line x1={0} y1={30} x2={Math.sin((needle * Math.PI) / 180) * 100} y2={30 - Math.cos((needle * Math.PI) / 180) * 100} stroke={C.blood} strokeWidth={8} strokeLinecap="round" />
            <circle cy={30} r={12} fill={C.amber} />
          </g>
        </svg>
        <Title text="RADIUM-226 HALF-LIFE ≈ 1,600 YEARS" y={1150} f={f} inF={ra - 2} size={46} color={C.ivory} band />
      </AbsoluteFill>
      <ClueBadge n={5} f={f} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Clue6: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const only = wf('c6', 'only');
  const nob = wf('c6', 'Nobel');
  const two = wf('c6', 'two');
  const sci = wf('c6', 'sciences.');
  const fade = lerp(f, [only - 2, only + 14], [0, 1]);
  const drop = (t0: number) => lerp(f, [t0 - 4, t0 + 8], [-160, 0]);
  const mo = (t0: number) => lerp(f, [t0 - 4, t0 + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.1} y={[0, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0a0806" />
          <path d="M440 0 L640 0 L900 1500 L180 1500 Z" fill="#e0a84a" opacity={0.12 + 0.06 * Math.sin(f / 6)} />
          <rect x={0} y={1500} width={W} height={420} fill="#140d08" />
          {/* row of figures; all but one fade away */}
          {new Array(9).fill(0).map((_, i) => {
            const cx = 80 + i * 115;
            const keep = i === 4;
            const o = keep ? 1 : 1 - fade;
            return (
              <g key={i} transform={`translate(${cx},1500)`} opacity={o} fill={keep ? '#020202' : '#1c140e'}>
                <circle cx={0} cy={-300} r={36} />
                <path d="M-50 0 L-40 -250 Q0 -270 40 -250 L50 0 Z" />
              </g>
            );
          })}
        </svg>
      </Cam>
      <div style={{position: 'absolute', inset: 0, opacity: mo(nob), translate: `0px ${drop(nob)}px`}}><Medal x={300} y={700} r={150} f={f} glint={lerp(f, [two - 4, two + 10], [0, 1])} /></div>
      <div style={{position: 'absolute', inset: 0, opacity: mo(nob + 8), translate: `0px ${drop(nob + 8)}px`}}><Medal x={780} y={700} r={150} f={f + 15} glint={lerp(f, [two, two + 14], [0, 1])} /></div>
      <Tag text="PHYSICS · 1903" f={f} inF={nob + 4} x={140} y={890} color={C.amber} />
      <Tag text="CHEMISTRY · 1911" f={f} inF={nob + 12} x={590} y={890} color={C.amber} />
      <Title text="TWO SCIENCES" y={1150} f={f} inF={sci - 6} size={70} color={C.ivory} band />
      <ClueBadge n={6} f={f} last />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = wf('reveal', 'Marie');
  const show = lerp(f, [m - 2, m + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#06090a" /></svg>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(143,240,208,${0.18 + 0.3 * show}) 0%, rgba(0,0,0,0) 55%)`}} />
        <Lady x={540} y={700} s={1.25} rim={0.45 + 0.55 * show} detail={show} />
      </Cam>
      <AbsoluteFill style={{background: '#e8fff6', opacity: lerp(f, [m - 1, m + 2, m + 8], [0, 0.5, 0])}} />
      <Particles n={60} color={C.glow} seed="rvl" size={[2, 5]} speed={0.5} opacity={0.6} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 1180, textAlign: 'center', background: 'rgba(10,7,4,0.86)', border: `4px solid ${C.amber}`, padding: '24px 0', opacity: show, scale: String(interpolate(show, [0, 1], [1.3, 1]))}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 900, fontSize: 100, color: C.amber, letterSpacing: 4, lineHeight: 1, textShadow: '0 0 30px rgba(255,150,60,0.6)'}}>MARIE CURIE</div>
        <div style={{fontFamily: 'Cinzel', fontSize: 36, color: C.ivory, letterSpacing: 8, marginTop: 12}}>1867 – 1934</div>
      </div>
      <Tag text="ILLUSTRATIVE" f={f} inF={m} x={70} y={1070} color={C.ivory} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// captions: the reveal line is left out so no caption shows the name before it is spoken (the name card carries it)
const capWords = timing.words.filter((w) => w.s !== 'reveal').map((w) => ({...w, w: w.w.replace(/^One,$/, 'One,')}));

export const CurVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} map={{hook: Hook, c1: Clue1, c2: Clue2, c3: Clue3, c4: Clue4, c5: Clue5, c6: Clue6, reveal: Reveal}} xfade={6} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(10,7,4,0.8) 72%, rgba(10,7,4,0.8) 85%, rgba(0,0,0,0) 92%)'}} />
    <Captions words={capWords} top={1420} active={C.ivory} inactive="#a39a8a" maxWords={4} emph={['xray', 'war', 'warsaw', 'secret', 'police', 'governess', 'paris', 'glowed', 'fairy', 'poland', 'radium', 'nobel', 'two']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 700, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 22px rgba(0,0,0,0.95)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const curFrames = Math.ceil((timing.duration + 0.6) * FPS);
