import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/dhm_scenes.json';

// Historical Mysteries dry run 29 Nov 2026: the Voynich manuscript (illustrative reconstruction, not the real folios).
const timing = T as unknown as Timing;
const C = {bg: '#0b0805', amber: '#e0a84a', ice: '#a9d3ea', ivory: '#efe6d2', parch: '#d9c49a', ink: '#5b3a1e', uv: '#8f6bff', blood: '#b3261e', fog: '#8a8478'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));

/** An invented, deterministic pseudo-script: looped strokes that read as "a script" without imitating the real one. */
const Glyphs: React.FC<{x: number; y: number; w: number; rows: number; seed: string; prog?: number; color?: string; size?: number}> = ({x, y, w, rows, seed, prog = 1, color = C.ink, size = 26}) => {
  const per = Math.floor(w / (size * 1.1));
  const tot = rows * per;
  return (
    <g>
      {new Array(tot).fill(0).map((_, i) => {
        if (i / tot > prog) return null;
        const r = Math.floor(i / per), c = i % per;
        const gx = x + c * size * 1.1, gy = y + r * size * 1.9, k = random(`${seed}${i}`);
        const d = k < 0.3 ? `M${gx} ${gy} q${size * 0.5} ${-size} ${size * 0.8} 0 q-${size * 0.3} ${size * 0.6} -${size * 0.8} 0` :
          k < 0.55 ? `M${gx} ${gy - size * 0.6} l0 ${size * 0.6} q${size * 0.4} ${size * 0.3} ${size * 0.8} 0` :
          k < 0.8 ? `M${gx} ${gy} c${size * 0.2} ${-size} ${size * 0.9} ${-size} ${size * 0.6} 0 l-${size * 0.6} 0` :
          `M${gx + size * 0.4} ${gy} a${size * 0.35} ${size * 0.35} 0 1 1 0.1 0 m0 0 l0 ${-size * 0.9}`;
        return <path key={i} d={d} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

const Plant: React.FC<{x: number; y: number; s: number; draw: number; seed: string}> = ({x, y, s, draw, seed}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={0.95}>
    <path d="M0 0 C-10 -80 10 -160 0 -260" stroke="#3f6b3a" strokeWidth={8} fill="none" strokeDasharray={`${draw * 300} 300`} />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={(i % 2 ? 36 : -36)} cy={-70 - i * 50} rx={40} ry={16} fill="#5d8f4c" opacity={lerp(draw, [0.2 + i * 0.15, 0.35 + i * 0.15], [0, 0.9])} transform={`rotate(${i % 2 ? -25 : 25} ${(i % 2 ? 36 : -36)} ${-70 - i * 50})`} />)}
    <circle cx={0} cy={-270} r={34} fill="#8c3d5a" opacity={lerp(draw, [0.8, 1], [0, 0.9])} />
    {[0, 1, 2, 3, 4].map((i) => <path key={'r' + i} d={`M0 0 q${(random(`${seed}r${i}`) - 0.5) * 80} 30 ${(random(`${seed}q${i}`) - 0.5) * 120} 70`} stroke="#6b4a2b" strokeWidth={4} fill="none" opacity={lerp(draw, [0, 0.3], [0, 1])} />)}
  </g>
);

/** Open codex on a desk, candle-lit. */
const Codex: React.FC<{f: number; prog?: number; plant?: number; uv?: number; margin?: number; seed?: string}> = ({f, prog = 1, plant = 1, uv = 0, margin = 0, seed = 'c'}) => {
  const flick = 0.9 + 0.1 * Math.sin(f / 3) * Math.sin(f / 7);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="candle" cx="50%" cy="40%"><stop offset="0%" stopColor="#ffcf7a" stopOpacity={0.55 * flick} /><stop offset="70%" stopColor="#2a1708" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="#140d07" />
      <rect y={1250} width={W} height={670} fill="#2a1a0d" />
      <ellipse cx={540} cy={820} rx={760} ry={700} fill="url(#candle)" />
      <g transform="translate(90 420)">
        <path d="M0 40 Q220 0 450 30 L450 840 Q220 810 0 850 Z" fill={C.parch} />
        <path d="M450 30 Q680 0 900 40 L900 850 Q680 810 450 840 Z" fill="#e3cfa6" />
        <line x1={450} y1={30} x2={450} y2={840} stroke="#8a6a3d" strokeWidth={6} />
        <Glyphs x={40} y={120} w={380} rows={5} seed={seed + 'L'} prog={prog} />
        <Glyphs x={500} y={560} w={360} rows={6} seed={seed + 'R'} prog={prog} />
        <Plant x={225} y={760} s={1.1} draw={plant} seed={seed} />
        <g transform="translate(680 300)">
          <circle r={160} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.8} />
          {new Array(12).fill(0).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 12) * Math.PI * 2 + f / 120) * 160} y2={Math.sin((i / 12) * Math.PI * 2 + f / 120) * 160} stroke={C.ink} strokeWidth={2} opacity={0.7} />)}
          <circle r={40} fill="#c79a3c" opacity={0.8} />
        </g>
        {uv > 0 && <rect x={0} y={0} width={900} height={880} fill={C.uv} opacity={0.35 * uv} style={{mixBlendMode: 'screen'}} />}
        {margin > 0 && [0, 1, 2].map((col) => (
          <g key={col} opacity={margin}>
            {'ABCDEFGHIKLM'.split('').map((ch, i) => (
              <text key={i} x={360 + col * 28} y={110 + i * 46} fontFamily="Garamond" fontSize={34} fill="#e6dcff" style={{filter: 'drop-shadow(0 0 8px #b9a4ff)'}}>{i / 12 < margin ? ch.toLowerCase() : ''}</text>
            ))}
          </g>
        ))}
      </g>
      <g transform={`translate(930 ${1150})`}>
        <rect x={-30} y={0} width={60} height={160} fill="#efe2c4" />
        <path d={`M0 ${-10} q${8 * Math.sin(f / 4)} -40 0 -70 q-${8 * Math.sin(f / 5)} 30 0 70`} fill="#ffcf7a" style={{filter: 'drop-shadow(0 0 30px #ffb347)'}} />
      </g>
    </svg>
  );
};

const Title: React.FC<{t: string; sub?: string; y: number; at?: number; color?: string; size?: number}> = ({t, sub, y, at = 0, color = C.ivory, size = 84}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: 'Cinzel', color, opacity: lerp(f, [at, at + 10], [0, 1]), letterSpacing: 4}}>
      {sub && <div style={{fontFamily: 'Garamond', fontSize: 36, letterSpacing: 8, color: C.amber}}>{sub}</div>}
      <div style={{fontSize: size, fontWeight: 700, textShadow: '0 4px 24px #000'}}>{t}</div>
    </div>
  );
};

const Stamp: React.FC<{t: string; at: number; x: number; y: number; color?: string; rot?: number}> = ({t, at, x, y, color = C.blood, rot = -8}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, rotate: `${rot}deg`, scale: String(lerp(f, [at, at + 6], [1.8, 1])), opacity: lerp(f, [at, at + 3], [0, 0.95]),
      border: `8px solid ${color}`, color, padding: '8px 26px', fontFamily: 'Cinzel', fontWeight: 900, fontSize: 64, letterSpacing: 6}}>{t}</div>
  );
};

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.32} to={1.42} origin="30% 35%"><Codex f={f} prog={0.55 + f / 120} plant={1} seed="h" /></Cam>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const flips = Math.floor(lerp(f, [0, wf('gap', 'alphabet')], [0, 6]));
  const turn = (f % 10) / 10;
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.08}><Codex f={f} prog={1} plant={lerp(f, [wf('gap', 'plants') - 10, wf('gap', 'plants') + 20], [0, 1])} seed={'g' + flips} /></Cam>
      {f < wf('gap', 'alphabet') && <svg width={W} height={H} style={{position: 'absolute'}}><path d={`M540 450 Q${540 + 400 * (1 - turn)} ${420 + 60 * turn} ${990 - 900 * turn} 460 L${990 - 900 * turn} 1270 Q${540 + 400 * (1 - turn)} 1230 540 1260 Z`} fill="#eadbb8" opacity={0.9} /></svg>}
      <Title t="240 PAGES" sub="UNKNOWN SCRIPT" y={180} />
      <Stamp t="NO KNOWN LANGUAGE" at={wf('gap', 'nowhere') - 4} x={90} y={1300} rot={-4} />
      <Stamp t="STAR CHARTS" at={wf('gap', 'star')} x={560} y={300} color={C.amber} rot={6} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const DateScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const a = wf('date', 'fourteen-oh-four'), b = wf('date', 'thirty-eight');
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1d2a33 0%, #070a0d 75%)'}}>
      <Cam d={d} from={1.0} to={1.1}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M300 640 L780 610 L800 1040 L280 1070 Z" fill={C.parch} />
          <Glyphs x={340} y={700} w={420} rows={6} seed="d" />
          <rect x={620} y={940} width={150} height={70} fill="#0b0805" opacity={lerp(f, [10, 30], [0, 1])} />
          <circle cx={540} cy={1250} r={lerp(f, [20, 40], [0, 120])} fill="none" stroke={C.ice} strokeWidth={6} />
          <text x={540} y={1268} textAnchor="middle" fontFamily="Garamond" fontSize={48} fill={C.ice}>¹⁴C</text>
        </svg>
      </Cam>
      <Stamp t="2009 · ARIZONA LAB" at={wf('date', 'scientists') - 4} x={120} y={1380} color={C.ice} rot={-3} />
      <Title t={f >= b ? '1404 – 1438' : f >= a ? '1404 –' : ''} sub="PARCHMENT DATED (2009)" y={260} size={110} at={a - 14} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Real: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.15} to={1.05} x={[40, 0]}><Codex f={f} seed="r" /></Cam>
      <Stamp t="MEDIEVAL ✓" at={wf('real', 'medieval') - 4} x={140} y={300} color={C.amber} />
      <AbsoluteFill style={{background: 'rgba(224,168,74,0.18)', opacity: lerp(f, [wf('real', 'writing') - 2, wf('real', 'writing') + 3, wf('real', 'writing') + 12], [0, 1, 0])}} />
      <Stamp t="WRITING: ?" at={wf('real', 'writing') - 2} x={600} y={300} color={C.ivory} rot={4} />
      <Stamp t="UNREAD" at={wf('real', 'mystery') - 4} x={560} y={1300} rot={8} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Prague: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cold = wf('prague', 'cold');
  return (
    <AbsoluteFill style={{background: '#1a140c'}}>
      <Cam d={d} from={1.0} to={1.18} origin="55% 45%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#cdb78a" opacity={0.92} />
          {new Array(9).fill(0).map((_, i) => <path key={i} d={`M${-50 + i * 140} 0 Q${30 + i * 150} 900 ${-80 + i * 140} 1920`} stroke="#8d7449" strokeWidth={3} fill="none" opacity={0.5} />)}
          <path d="M120 980 Q360 760 600 860 T1000 700" stroke="#6b5130" strokeWidth={8} fill="none" strokeDasharray="20 16" />
          <circle cx={600} cy={860} r={lerp(f, [0, 12], [0, 26])} fill={C.blood} />
          <text x={630} y={850} fontFamily="Cinzel" fontWeight={700} fontSize={66} fill="#3a2612">PRAGUE</text>
          <text x={630} y={910} fontFamily="Garamond" fontSize={44} fill="#3a2612">1660s</text>
        </svg>
      </Cam>
      <Title t="A DOCTOR'S DESK" sub="OWNER" y={240} color="#2b1a0c" at={wf('prague', 'doctor') - 6} />
      <Stamp t="📖" at={wf('prague', 'book') - 2} x={470} y={700} color="#3a2612" rot={0} />
      <Stamp t="TRAIL LOST" at={wf('prague', 'trail') - 2} x={300} y={1150} color="#3a2612" rot={-5} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(160,150,135,0.95), rgba(160,150,135,0.0))', opacity: lerp(f, [cold - 18, cold + 6], [0, 1])}} />
      <Particles n={40} color="#e9e2d4" seed="fog" speed={0.6} size={[30, 90]} blur={20} opacity={lerp(f, [cold - 18, cold], [0, 0.5])} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Dealer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cb = wf('dealer', 'codebreakers');
  return (
    <AbsoluteFill style={{background: '#0d0a07'}}>
      <Cam d={d} from={1.05} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(540 760) rotate(${lerp(f, [0, cb], [-8, 4])})`} opacity={lerp(f, [0, 10], [0, 1])}>
            <rect x={-260} y={-150} width={520} height={300} fill="#e8dcc0" />
            <text x={0} y={-50} textAnchor="middle" fontFamily="Garamond" fontSize={50} fill="#3a2612">SOLD · 1912</text>
            <text x={0} y={40} textAnchor="middle" fontFamily="Cinzel" fontWeight={700} fontSize={64} fill="#3a2612">W. VOYNICH</text>
          </g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${220 + i * 320} 1260) rotate(${(f * (i % 2 ? -2 : 3) * lerp(f, [cb - 6, cb], [0, 1]))})`} opacity={lerp(f, [cb - 8, cb], [0, 1])}>
              <circle r={120} fill="none" stroke={C.amber} strokeWidth={6} />
              {new Array(16).fill(0).map((_, k) => <text key={k} x={Math.cos(k / 16 * 6.283) * 92} y={Math.sin(k / 16 * 6.283) * 92 + 10} textAnchor="middle" fontFamily="Garamond" fontSize={30} fill={C.amber}>{String.fromCharCode(65 + k)}</text>)}
            </g>
          ))}
          {[0, 1, 2].map((i) => <path key={'x' + i} d={`M${140 + i * 320} 1180 l160 160 M${300 + i * 320} 1180 l-160 160`} stroke={C.blood} strokeWidth={14} opacity={lerp(f, [cb + 20 + i * 10, cb + 26 + i * 10], [0, 1])} />)}
        </svg>
      </Cam>
      <Title t="CODEBREAKERS FAILED" y={220} size={70} at={cb + 14} />
      <Stamp t="BOUGHT" at={wf('dealer', 'bought') - 2} x={600} y={500} rot={10} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const light = wf('reveal', 'light'), cols = wf('reveal', 'columns');
  const sweep = lerp(f, [light - 6, light + 30], [-200, 1300]);
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.0} to={1.5} origin="45% 30%"><Codex f={f} seed="h" uv={lerp(f, [light - 4, light + 10], [0, 1])} margin={lerp(f, [cols - 16, cols + 12], [0, 1])} /></Cam>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(0,0,0,0) ${sweep - 120}px, rgba(160,120,255,0.55) ${sweep}px, rgba(0,0,0,0) ${sweep + 120}px)`}} />
      <Title t="MULTISPECTRAL SCAN" sub="2024" y={170} size={64} color="#e6dcff" at={wf('reveal', '2024') - 6} />
      <Stamp t="PAGE ONE" at={wf('reveal', 'page') - 2} x={90} y={330} color="#e6dcff" rot={-4} />
      <Stamp t="MARGIN" at={wf('reveal', 'margin') - 4} x={640} y={330} color={C.uv} rot={5} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Theory: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = wf('theory', 'match');
  return (
    <AbsoluteFill style={{background: '#120c07'}}>
      <Cam d={d} from={1.0} to={1.08}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={90} y={520} width={900} height={760} fill={C.parch} />
          {[0, 1, 2, 3, 4].map((i) => {
            const y = 620 + i * 130, on = lerp(f, [m - 10 + i * 6, m + i * 6], [0, 1]);
            return (
              <g key={i}>
                <Glyphs x={180} y={y + 20} w={60} rows={1} seed={'t' + i} size={44} />
                <path d={`M290 ${y} L${290 + 360 * on} ${y}`} stroke={C.blood} strokeWidth={5} strokeDasharray="14 10" />
                <text x={700} y={y + 18} fontFamily="Garamond" fontSize={70} fill="#3a2612" opacity={on}>{'abcde'[i]} ?</text>
              </g>
            );
          })}
          <path d={`M${820 - lerp(f, [0, d], [0, 260])} ${1180 - lerp(f, [0, d], [0, 420])} l120 -200`} stroke="#2a1a0c" strokeWidth={14} strokeLinecap="round" />
        </svg>
      </Cam>
      <Stamp t="THEORY" at={wf('theory', 'thinks') - 4} x={640} y={1320} color={C.amber} rot={-6} />
      <Stamp t="PRAGUE DOCTOR?" at={wf('theory', 'Prague') - 2} x={90} y={300} color={C.ivory} rot={4} />
      <AbsoluteFill style={{background: 'rgba(179,38,30,0.2)', opacity: lerp(f, [wf('theory', 'alphabet') - 2, wf('theory', 'alphabet') + 3, wf('theory', 'alphabet') + 14], [0, 1, 0])}} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const say = wf('end', 'say');
  return (
    <AbsoluteFill>
      <Cam d={d} from={1.25} to={1.32} origin="30% 35%"><Codex f={f} seed="h" prog={1} /></Cam>
      <AbsoluteFill style={{background: 'rgba(0,0,0,0.45)', opacity: lerp(f, [say - 30, say], [0, 1])}} />
      <svg width={W} height={H} style={{position: 'absolute'}}><path d={`M90 ${700} L300 820 L420 760 L640 900 L990 840`} stroke={C.blood} strokeWidth={10} fill="none" strokeDasharray={`${lerp(f, [wf('end', 'cracked') - 4, wf('end', 'cracked') + 8], [0, 1200])} 1200`} /></svg>
      <Stamp t="UNCRACKED" at={wf('end', 'nobody') - 2} x={300} y={420} rot={-6} />
      <Title t="WHAT DOES IT SAY?" y={760} size={96} at={say - 16} />
      <Particles n={50} color="#e9e2d4" seed="efog" speed={0.4} size={[20, 70]} blur={18} opacity={0.35} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

export const DryHistVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} map={{hook: Hook, gap: Gap, date: DateScene, real: Real, prague: Prague, dealer: Dealer, reveal: Reveal, theory: Theory, end: End}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1440, height: 240, background: 'linear-gradient(0deg, rgba(0,0,0,0), rgba(0,0,0,0.55) 30%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0))'}} />
    <Captions words={timing.words} top={1490} active="#fff3d6" inactive="#bba98a" maxWords={3} emph={['book', 'alphabet', 'parchment', 'medieval', 'Prague', 'Voynich', 'hidden', 'letters', 'expert', 'say']} emphColor={C.amber}
      style={{fontFamily: 'Garamond', fontWeight: 800, fontSize: 80, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.08} />
  </AbsoluteFill>
);
export const dryHistFrames = Math.ceil(timing.duration * FPS) + 6;
