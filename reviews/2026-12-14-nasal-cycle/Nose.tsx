import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderNose_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', gold: '#ffd27a', nerve: '#f3d98b', bone: '#efe3c8', blood: '#d8394f', virus: '#9bea5a'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b), k = Math.max(0, Math.min(1, t));
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

/* ---------- shared helpers (Bg, Hud, Stamp, Focus, mixCam — from BrainFreeze/Fever) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #0f3346 0%, ${C.ink} 36%, ${C.bg} 78%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
const Hud: React.FC<{label: string; value: string; x: number; y: number; color?: string; delay?: number; size?: number; align?: 'left' | 'right'; out?: number}> = ({label, value, x, y, color = C.cyan, delay = 0, size = 56, align = 'left', out = 1e9}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [delay, delay + 8], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  return (
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, background: 'rgba(6,18,31,0.82)', padding: '8px 18px 10px', borderRadius: 14, [align === 'left' ? 'borderLeft' : 'borderRight']: `6px solid ${color}`, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      {label ? <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.85, fontWeight: 600}}>{label}</div> : null}
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`}}>{value}</div>
    </div>
  );
};
const Stamp: React.FC<{text: string; at: number; color: string; x: number; y: number; rot?: number; size?: number; out?: number}> = ({text, at, color, x, y, rot = -6, size = 56, out = 1e9}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '4px 18px', borderRadius: 12, rotate: `${rot}deg`, background: 'rgba(6,18,31,0.8)', opacity: lerp(f, [at, at + 4], [0, 1]) * lerp(f, [out, out + 5], [1, 0]), scale: String(lerp(f, [at, at + 7], [1.6, 1])), boxShadow: `0 0 30px ${color}55`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Focus: React.FC<{fx: number; fy: number; s: number; cx?: number; cy?: number; rot?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, rot = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy + 110}px) rotate(${rot}deg) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
type Cm = [number, number, number, number, number];
const mixCam = (f: number, keys: number[], cams: Cm[]) => {
  const g = (k: number) => lerp(f, keys, cams.map((c) => c[k]), inOut);
  return {fx: g(0), fy: g(1), s: g(2), cx: g(3), cy: g(4)};
};

/* ---------- FACE: front (coronal) cutaway of the nasal cavity — 1000x1000 local space ----------
   Septum in the midline; on each lateral wall three turbinates (superior, middle, inferior) curl
   down and inward. sw = swelling of that side's turbinates (0 = emptied/open airway, 1 = filled/narrow). */
const SEPT = 12; // half-width of septum
const wall = (s: number) => `M${500 + s * 30} 250 Q${500 + s * 95} 330 ${500 + s * 128} 430 Q${500 + s * 160} 520 ${500 + s * 168} 600 L${500 + s * 170} 740 L${500 + s * SEPT} 740`;
const turbW = (sw: number) => 66 + 80 * sw; // inferior turbinate width; gap to septum = 158 - SEPT - w
const Turbinate: React.FC<{s: number; ax: number; ay: number; w: number; h: number; sw: number; f: number; glow?: number; bone?: number; seed: string; sinus?: number}> = ({s, ax, ay, w, h, sw, f, glow = 0, bone = 0.55, seed, sinus = 1}) => {
  // scroll-shaped soft-tissue body attached to the lateral wall at (ax, ay), projecting medially (−s) and curling down
  const tip = ax - s * w;
  const body = `M${ax} ${ay - h * 0.45} C${ax - s * w * 0.55} ${ay - h * 0.62} ${tip - s * 6} ${ay - h * 0.2} ${tip} ${ay + h * 0.15} C${tip + s * 4} ${ay + h * 0.55} ${tip + s * w * 0.35} ${ay + h * 0.62} ${ax - s * w * 0.15} ${ay + h * 0.5} L${ax} ${ay + h * 0.42} Z`;
  // curled bony core (thin scroll)
  const bw = 34 + w * 0.12;
  const boneP = `M${ax} ${ay - 6} C${ax - s * bw * 0.6} ${ay - 22} ${ax - s * bw * 1.25} ${ay - 4} ${ax - s * bw * 1.15} ${ay + 18} C${ax - s * bw * 1.05} ${ay + 34} ${ax - s * bw * 0.65} ${ay + 30} ${ax - s * bw * 0.72} ${ay + 16}`;
  const fill = mix('#7a4a66', C.coral, sw);
  return (
    <g>
      <path d={body} fill={fill} fillOpacity={0.35 + 0.4 * sw} stroke={mix('#d9a3b8', '#ff9a9a', sw)} strokeWidth={4} filter={glow > 0 ? 'url(#tglow)' : undefined} />
      {glow > 0 && <path d={body} fill="none" stroke="#fff" strokeOpacity={glow * 0.9} strokeWidth={6} />}
      {/* venous sinusoids ("spongy" tissue) */}
      {new Array(7).fill(0).map((_, i) => {
        const rx = random(`${seed}x${i}`), ry = random(`${seed}y${i}`);
        const px = ax - s * (12 + rx * w * 0.7);
        const py = ay - h * 0.3 + ry * h * 0.7;
        const r = (3 + 8 * sw) * (0.7 + random(`${seed}r${i}`) * 0.6) * (1 + 0.06 * Math.sin(f / 9 + i));
        return <circle key={i} cx={px} cy={py} r={r} fill={C.blood} opacity={sinus * (0.25 + 0.65 * sw)} />;
      })}
      <path d={boneP} fill="none" stroke={C.bone} strokeOpacity={bone} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

type FaceP = {f: number; sL: number; sR: number; flow?: number; glowT?: number[]; boneHi?: number; sinus?: number; nerve?: number; virus?: number; face?: number; moist?: number};
const Face: React.FC<FaceP> = ({f, sL, sR, flow = 1, glowT = [0, 0, 0], boneHi = 0.55, sinus = 1, nerve = 0, virus = 0, face = 1, moist = 0}) => {
  const side = (s: number, sw: number) => {
    const wI = turbW(sw), wM = 46 + 40 * sw, wS = 30 + 16 * sw;
    const gapI = 170 - SEPT - wI; // open airway width at the inferior turbinate
    const open = Math.max(0, Math.min(1, gapI / 92));
    const n = Math.round(4 + 30 * open * flow);
    return (
      <g key={s}>
        <path d={wall(s)} fill="none" stroke={C.cyan} strokeWidth={5} strokeOpacity={0.85} filter="url(#tglow)" />
        {/* maxillary sinus + orbit outlines (context) */}
        <path d={`M${500 + s * 190} 470 Q${500 + s * 300} 450 ${500 + s * 320} 560 Q${500 + s * 320} 690 ${500 + s * 200} 700 Q${500 + s * 178} 600 ${500 + s * 190} 470 Z`} fill={C.cyan} fillOpacity={0.04} stroke={C.cyan} strokeOpacity={0.3} strokeWidth={3} />
        <ellipse cx={500 + s * 190} cy={300} rx={112} ry={92} fill="none" stroke={C.cyan} strokeOpacity={0.35} strokeWidth={4} />
        {/* air streaming up through the open passage (density ∝ openness) */}
        {new Array(n).fill(0).map((_, i) => {
          const ph = ((f * (0.022 + 0.02 * open)) + random(`a${s}${i}`)) % 1;
          const y = 790 - ph * 560;
          const xin = 500 + s * (SEPT + 6 + random(`ax${s}${i}`) * Math.max(8, gapI - 10));
          const xMeat = 500 + s * (SEPT + 10 + random(`am${s}${i}`) * 60);
          const x = y > 540 ? xin : lerp(y, [300, 540], [500 + s * (SEPT + 8 + random(`at${s}${i}`) * 20), xMeat]);
          return <circle key={i} cx={x} cy={y} r={5 + random(`az${s}${i}`) * 5} fill={C.cyan} opacity={Math.sin(ph * Math.PI) * (0.35 + 0.6 * open)} filter="url(#tglow)" />;
        })}
        <Turbinate s={s} ax={500 + s * 112} ay={370} w={wS} h={34} sw={sw} f={f} glow={glowT[0]} bone={boneHi} seed={`s${s}`} sinus={sinus * 0.6} />
        <Turbinate s={s} ax={500 + s * 148} ay={490} w={wM} h={62} sw={sw} f={f} glow={glowT[1]} bone={boneHi} seed={`m${s}`} sinus={sinus} />
        <Turbinate s={s} ax={500 + s * 168} ay={640} w={wI} h={88 + 26 * sw} sw={sw} f={f} glow={glowT[2]} bone={boneHi} seed={`i${s}`} sinus={sinus} />
        {/* moisture beading on a resting lining */}
        {moist > 0 && new Array(6).fill(0).map((_, i) => <circle key={'m' + i} cx={500 + s * (168 - wI * (0.3 + i * 0.11))} cy={640 + 50 + (i % 2) * 14} r={5 + moist * 5} fill={C.mint} opacity={moist * 0.9} filter="url(#tglow)" />)}
        {/* autonomic nerve fibres along the lateral wall; pulses stronger on the emptying side */}
        {nerve > 0 && (
          <g opacity={nerve}>
            <path d={`M${500 + s * 150} 210 Q${500 + s * 180} 400 ${500 + s * 178} 640`} stroke={C.nerve} strokeWidth={6} fill="none" filter="url(#tglow)" />
            {[0, 1, 2].map((k) => {
              const ph = ((f / (18 + 30 * sw)) + k / 3) % 1;
              const t = ph;
              const x = 500 + s * (150 + 30 * Math.sin(t * Math.PI) * 0.9);
              return <circle key={k} cx={x} cy={210 + t * 430} r={10} fill="#fff" opacity={(1 - sw * 0.75) * Math.sin(ph * Math.PI)} filter="url(#tglow)" />;
            })}
          </g>
        )}
      </g>
    );
  };
  return (
    <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="tglow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <radialGradient id="skinF" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#1b4a63" stopOpacity={0.5} /><stop offset="100%" stopColor="#0b2a3a" stopOpacity={0.1} /></radialGradient>
      </defs>
      {/* transparent face */}
      <g opacity={face}>
        <path d="M500 -120 C700 -120 820 40 830 260 C840 470 800 700 720 840 C660 940 580 990 500 990 C420 990 340 940 280 840 C200 700 160 470 170 260 C180 40 300 -120 500 -120 Z" fill="url(#skinF)" stroke={C.cyan} strokeOpacity={0.5} strokeWidth={4} />
        {/* external nose + nostrils */}
        <path d="M470 200 Q455 520 400 720 Q392 790 440 800 Q470 812 500 800 Q530 812 560 800 Q608 790 600 720 Q545 520 530 200" fill="none" stroke="#cfe8ff" strokeOpacity={0.35} strokeWidth={4} />
        <ellipse cx={452} cy={790} rx={30} ry={13} fill="#06121f" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={3} />
        <ellipse cx={548} cy={790} rx={30} ry={13} fill="#06121f" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={3} />
        <path d="M410 905 Q500 935 590 905" stroke="#cfe8ff" strokeOpacity={0.3} strokeWidth={5} fill="none" />
      </g>
      {/* hard palate (floor) */}
      <path d="M320 746 Q500 770 680 746" stroke={C.bone} strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* septum */}
      <path d={`M${500 - SEPT} 230 L${500 - SEPT} 742 L${500 + SEPT} 742 L${500 + SEPT} 230 Z`} fill={C.bone} fillOpacity={0.28} stroke={C.bone} strokeOpacity={0.7} strokeWidth={3} />
      {side(-1, sL)}
      {side(1, sR)}
      {/* cold viruses drifting in */}
      {virus > 0 && new Array(9).fill(0).map((_, i) => {
        const x = 330 + random(`v${i}`) * 340 + Math.sin(f / 14 + i) * 12;
        const y = 820 - ((f * 1.6 + random(`vy${i}`) * 600) % 620);
        return (
          <g key={'v' + i} transform={`translate(${x} ${y}) rotate(${f * 2 + i * 40})`} opacity={virus * 0.95}>
            <circle r={13} fill={C.virus} fillOpacity={0.35} stroke={C.virus} strokeWidth={3} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <line key={k} x1={0} y1={-13} x2={0} y2={-21} stroke={C.virus} strokeWidth={3} transform={`rotate(${k * 45})`} />)}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- tissue scale: a turbinate cross-section, sinusoids filling with blood ---------- */
const Tissue: React.FC<{f: number; fill: number; bulge?: number; inflow?: number; moist?: number; flowAir?: number}> = ({f, fill, bulge = 0, inflow = 0, moist = 0, flowAir = 0}) => {
  const cx = 540, cy = 760;
  const R = 330 + bulge * 70;
  const outline = new Array(48).fill(0).map((_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const rr = R * (1 + 0.04 * Math.sin(a * 5 + f / 20));
    return `${i ? 'L' : 'M'}${cx + Math.cos(a) * rr * 1.05} ${cy + Math.sin(a) * rr * 0.92}`;
  }).join(' ') + 'Z';
  const lakes = new Array(16).fill(0).map((_, i) => {
    const a = random(`la${i}`) * Math.PI * 2, d = 0.42 + random(`ld${i}`) * 0.42;
    return {x: cx + Math.cos(a) * R * d, y: cy + Math.sin(a) * R * d * 0.88, r: 18 + random(`lr${i}`) * 16, k: i};
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="xglow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <radialGradient id="mucosa" cx="50%" cy="50%" r="55%"><stop offset="0%" stopColor="#5a3150" /><stop offset="100%" stopColor={mix('#7a4a66', '#b24a5c', fill)} /></radialGradient>
      </defs>
      {/* air passing over the surface */}
      {flowAir > 0 && new Array(14).fill(0).map((_, i) => {
        const ph = ((f / 40) + i / 14) % 1;
        return <line key={i} x1={-100 + ph * 1300} y1={300 + (i % 4) * 40} x2={-20 + ph * 1300} y2={300 + (i % 4) * 40} stroke={C.cyan} strokeWidth={5} strokeLinecap="round" opacity={flowAir * Math.sin(ph * Math.PI) * 0.7} />;
      })}
      <path d={outline} fill="url(#mucosa)" stroke="#ffb3c1" strokeWidth={6} />
      {/* surface lining with cilia */}
      {new Array(40).fill(0).map((_, i) => {
        const a = (i / 40) * Math.PI * 2;
        const x = cx + Math.cos(a) * R * 1.05, y = cy + Math.sin(a) * R * 0.92;
        const wv = Math.sin(f / 4 + i) * 0.25;
        return <line key={i} x1={x} y1={y} x2={x + Math.cos(a + wv) * 26} y2={y + Math.sin(a + wv) * 26} stroke={C.mint} strokeOpacity={0.6} strokeWidth={3} />;
      })}
      {/* mucus / moisture film recovering */}
      {moist > 0 && <path d={outline} fill="none" stroke={C.mint} strokeWidth={10 + moist * 26} strokeOpacity={0.25 + moist * 0.35} filter="url(#xglow)" />}
      {moist > 0 && new Array(10).fill(0).map((_, i) => {
        const a = -Math.PI * (0.15 + i * 0.07);
        const x = cx + Math.cos(a) * (R * 1.05 + 30), y = cy + Math.sin(a) * (R * 0.92 + 30);
        return <path key={i} d={`M${x} ${y - 22 * moist} q-14 22 0 34 q14 -12 0 -34`} fill="#bff3ff" opacity={moist * lerp(i, [0, 9], [1, 0.6])} filter="url(#xglow)" />;
      })}
      {/* curled bone core */}
      <path d={`M${cx - 200} ${cy - 30} C${cx - 80} ${cy - 120} ${cx + 160} ${cy - 90} ${cx + 170} ${cy + 20} C${cx + 175} ${cy + 110} ${cx + 40} ${cy + 120} ${cx + 30} ${cy + 40} C${cx + 25} ${cy - 10} ${cx + 100} ${cy - 10} ${cx + 95} ${cy + 35}`} fill="none" stroke={C.bone} strokeWidth={26} strokeLinecap="round" opacity={0.9} />
      {/* artery feeding in */}
      <path d={`M${cx - 520} ${cy + 240} Q${cx - 300} ${cy + 200} ${cx - 200} ${cy + 110}`} stroke={C.blood} strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.9} />
      {inflow > 0 && new Array(6).fill(0).map((_, i) => {
        const ph = ((f / 22) + i / 6) % 1;
        const x = lerp(ph, [0, 1], [cx - 520, cx - 200], (t) => t), y = lerp(ph, [0, 0.6, 1], [cy + 240, cy + 190, cy + 110], (t) => t);
        return <ellipse key={i} cx={x} cy={y} rx={12} ry={8} fill="#ff8a9a" opacity={inflow} />;
      })}
      {/* venous sinusoids (blood lakes) */}
      {lakes.map((l) => {
        const r = l.r * (0.55 + fill * 0.95) * (1 + 0.05 * Math.sin(f / 8 + l.k));
        return (
          <g key={l.k}>
            <ellipse cx={l.x} cy={l.y} rx={r * 1.3} ry={r} fill={mix('#3a1a2c', C.blood, fill)} stroke="#ff9aa9" strokeOpacity={0.6} strokeWidth={3} />
            {fill > 0.3 && <circle cx={l.x + Math.sin(f / 7 + l.k) * r * 0.5} cy={l.y} r={5} fill="#ffb0bc" opacity={fill} />}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- HUD schematic: two passages merge, total stays steady (no numbers) ---------- */
const TotalHud: React.FC<{f: number; a: number; o: number}> = ({f, a, o}) => {
  const x = 540, y = 160;
  const wl = 6 + 22 * a, wr = 6 + 22 * (1 - a);
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      <rect x={x - 300} y={y - 30} width={600} height={340} rx={22} fill="rgba(6,18,31,0.85)" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={3} />
      <path d={`M${x - 200} ${y + 240} L${x - 200} ${y + 170} Q${x - 200} ${y + 120} ${x - 10} ${y + 110}`} stroke={C.cyan} strokeWidth={wl} fill="none" strokeLinecap="round" />
      <path d={`M${x + 200} ${y + 240} L${x + 200} ${y + 170} Q${x + 200} ${y + 120} ${x + 10} ${y + 110}`} stroke={C.cyan} strokeWidth={wr} fill="none" strokeLinecap="round" />
      <path d={`M${x} ${y + 112} L${x} ${y + 20}`} stroke={C.mint} strokeWidth={30} strokeLinecap="round" />
      <text x={x - 200} y={y + 280} textAnchor="middle" fill={C.cyan} fontFamily={sora} fontWeight={700} fontSize={34}>SIDE 1</text>
      <text x={x + 200} y={y + 280} textAnchor="middle" fill={C.cyan} fontFamily={sora} fontWeight={700} fontSize={34}>SIDE 2</text>
      {[0, 1, 2].map((k) => <circle key={k} cx={x} cy={y + 112 - (((f / 14) + k / 3) % 1) * 92} r={7} fill="#fff" />)}
      <text x={x + 40} y={y + 50} fill={C.mint} fontFamily={sora} fontWeight={800} fontSize={40} stroke="#06121f" strokeWidth={6} paintOrder="stroke">TOTAL ≈ SAME</text>
    </svg>
  );
};

/* ---------- SCENES ---------- */
// frame-0 cutaway: left side filled (resting), right side open (working)
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const harder = wf('hook', 'harder');
  const cam = mixCam(f, [0, d], [[500, 510, 1.62, 540, 700], [500, 510, 1.72, 540, 700]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Face f={f + 40} sL={1} sR={0} /></Focus>
      <Hud label="AIRFLOW" value="WORKING" x={60} y={170} color={C.cyan} delay={-8} size={64} align="right" />
      <Hud label="AIRFLOW" value="RESTING" x={60} y={170} color={C.coral} delay={-8} size={64} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hours = wf('gap', 'hours');
  const sw = wf('gap', 'switch');
  const k = lerp(f, [sw - 4, sw + 22], [0, 1], inOut);
  const cam = mixCam(f, [0, d], [[500, 510, 1.72, 540, 700], [500, 520, 1.8, 540, 700]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Face f={f + 120} sL={1 - k} sR={k} /></Focus>
      <Hud label="EVERY" value="FEW HOURS" x={60} y={170} color={C.gold} delay={hours - 6} size={64} out={sw - 6} />
      <Stamp text="⇄ SWITCH" at={sw - 3} color={C.mint} x={330} y={180} rot={-3} size={70} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Inside: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const turb = wf('inside', 'turbinates');
  const curled = wf('inside', 'curled');
  const spongy = wf('inside', 'spongy');
  const cam = mixCam(f, [0, turb, d], [[500, 520, 1.8, 540, 700], [610, 520, 2.5, 520, 700], [640, 600, 3.0, 500, 700]]);
  const g = (o: number) => lerp(f, [turb + o, turb + o + 6, turb + o + 26], [0, 1, 0.35]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Face f={f + 200} sL={0} sR={0.55} glowT={[g(0), g(5), g(10)]} boneHi={lerp(f, [curled - 2, curled + 6], [0.55, 1])} sinus={lerp(f, [spongy - 4, spongy + 6], [0.3, 1])} /></Focus>
      <Hud label="" value="TURBINATES" x={60} y={170} color={C.coral} delay={turb - 4} size={68} />
      <Hud label="CORE" value="CURLED BONE" x={60} y={300} color={C.bone} delay={curled - 4} size={52} align="right" out={spongy - 6} />
      <Hud label="COVER" value="SPONGY TISSUE" x={60} y={300} color={C.coral} delay={spongy - 2} size={52} align="right" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const veins = wf('reveal', 'veins');
  const blood = wf('reveal', 'blood');
  const sponge = wf('reveal', 'sponge');
  const fill = lerp(f, [veins, blood + 10, sponge + 24], [0.05, 0.6, 1]);
  const s = lerp(f, [0, 12, d], [1.35, 1, 0.94]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{scale: String(s)}}><Tissue f={f} fill={fill} bulge={lerp(f, [sponge - 2, sponge + 30], [0, 1], inOut)} inflow={lerp(f, [blood - 8, blood], [0, 1])} /></AbsoluteFill>
      <Hud label="PACKED WITH" value="VEINS" x={60} y={170} color={C.coral} delay={veins - 4} size={64} />
      <Stamp text="FILL WITH BLOOD" at={blood - 2} color={C.blood} x={60} y={330} rot={-3} size={54} out={sponge - 6} />
      <Stamp text="LIKE A SPONGE" at={sponge - 2} color={C.gold} x={60} y={330} rot={-3} size={54} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Swap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const swells = wf('swap', 'swells');
  const empties = wf('swap', 'empties');
  const sR = lerp(f, [swells - 4, swells + 18], [0.45, 1], inOut);
  const sL = lerp(f, [empties - 4, empties + 18], [0.45, 0], inOut);
  const cam = mixCam(f, [0, 14, d], [[500, 560, 2.4, 540, 700], [500, 510, 1.72, 540, 700], [500, 510, 1.78, 540, 700]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Face f={f + 300} sL={sL} sR={sR} /></Focus>
      <Stamp text="SWELLS · NARROWS" at={swells - 2} color={C.coral} x={300} y={190} rot={3} size={50} />
      <Stamp text="EMPTIES · OPENS" at={empties - 2} color={C.cyan} x={60} y={320} rot={-3} size={50} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Control: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const auto = wf('control', 'autonomic');
  const cam = mixCam(f, [0, d], [[500, 510, 1.78, 540, 700], [500, 450, 1.85, 540, 720]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.gold} />
      <Focus {...cam}><Face f={f + 360} sL={0} sR={1} nerve={lerp(f, [auto - 6, auto + 6], [0, 1])} /></Focus>
      <Hud label="CONTROL" value="AUTONOMIC NERVES" x={60} y={170} color={C.nerve} delay={auto - 4} size={58} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Total: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tot = wf('total', 'total');
  const rarely = wf('total', 'rarely');
  const a = 0.5 + 0.5 * Math.cos((f / d) * Math.PI * 2); // 1 → 0 → 1: swap there and back
  const cam = mixCam(f, [0, d], [[500, 520, 1.55, 540, 790], [500, 520, 1.5, 540, 790]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Face f={f + 420} sL={1 - a} sR={a} nerve={lerp(f, [0, 10], [1, 0])} /></Focus>
      <TotalHud f={f} a={a} o={lerp(f, [tot - 6, tot + 4], [0, 1])} />
      <Stamp text="YOU RARELY NOTICE" at={rarely - 3} color={C.gold} x={200} y={500} rot={-3} size={48} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const Why: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sci = wf('why', 'scientists');
  const rest = wf('why', 'rest');
  const moist = wf('why', 'moisture');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.08, 0.96], inOut))}}>
        <Tissue f={f} fill={0.85} bulge={0.6} moist={lerp(f, [rest, moist + 14], [0, 1])} flowAir={lerp(f, [0, rest], [0.25, 0.05])} />
      </AbsoluteFill>
      <Hud label="" value="WHY TAKE TURNS?" x={60} y={150} color={C.gold} delay={-6} size={60} out={sci - 6} />
      <Hud label="SCIENTISTS THINK" value="REST + RECOVER" x={60} y={150} color={C.mint} delay={rest - 4} size={60} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Side: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lie = wf('side', 'side');
  const lower = wf('side', 'lower');
  const fill = wf('side', 'fill');
  const rot = lerp(f, [0, lie + 6], [0, 90], inOut);
  const sR = lerp(f, [lower, fill + 16], [0.5, 1], inOut); // right (s=+1) ends up lowest when turned clockwise
  const sL = lerp(f, [lower, fill + 16], [0.5, 0], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      {/* pillow under the head */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1225, height: 200, borderRadius: '80px 80px 0 0', background: 'linear-gradient(#24546b, #12384b)', opacity: lerp(f, [lie - 6, lie + 6], [0, 0.9]), boxShadow: '0 -10px 40px rgba(56,225,255,0.2)'}} />
      <Focus fx={500} fy={520} s={lerp(f, [0, lie + 6], [1.6, 1.18], inOut)} cx={540} cy={lerp(f, [0, lie + 6], [700, 735], inOut)} rot={rot}><Face f={f + 480} sL={sL} sR={sR} /></Focus>
      <Stamp text="LOWER SIDE FILLS" at={fill - 3} color={C.coral} x={170} y={190} rot={-3} size={56} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Cold: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cold = wf('cold', 'cold');
  const big = wf('cold', 'bigger');
  const feel = wf('cold', 'feel');
  const amp = lerp(f, [big - 4, big + 10], [0.5, 1.12]);
  const a = 0.5 + 0.5 * Math.sin((f - big) / 9);
  const sR = 0.5 + (a - 0.5) * amp * 2 * 0.5 + (f > big ? 0 : 0);
  const blocked = lerp(f, [feel - 8, feel + 4], [0, 1]);
  const R = Math.min(1.16, sR * (1 - blocked) + 1.16 * blocked);
  const L = Math.max(-0.1, (1 - sR) * (1 - blocked) - 0.1 * blocked);
  const cam = mixCam(f, [0, d], [[500, 510, 1.62, 540, 700], [500, 520, 1.75, 540, 700]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.virus} />
      <Focus {...cam}><Face f={f + 540} sL={L} sR={R} virus={lerp(f, [cold - 6, cold + 6], [0, 1])} /></Focus>
      <Hud label="A COLD" value="BIGGER SWINGS" x={60} y={170} color={C.virus} delay={big - 6} size={60} out={feel - 6} />
      <Stamp text="NOW YOU FEEL IT" at={feel - 2} color={C.coral} x={190} y={180} rot={-3} size={58} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const broken = wf('loop', 'broken');
  const turn = wf('loop', 'turn');
  const k = lerp(f, [turn - 8, turn + 14], [0, 1], inOut);
  const cam = mixCam(f, [0, d], [[500, 520, 1.8, 540, 700], [500, 510, 1.62, 540, 700]]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Face f={f + 40} sL={k} sR={1 - k} /></Focus>
      <Stamp text="NOT BROKEN" at={broken - 3} color={C.coral} x={80} y={170} rot={-4} size={60} out={turn - 8} />
      <Stamp text="TAKING ITS TURN" at={turn - 6} color={C.mint} x={80} y={170} rot={-4} size={60} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', opacity: lerp(f, [2, 12], [0, 1]), background: 'rgba(6,18,31,0.78)', padding: '10px 14px', borderRadius: 14}}>Always blocked on one side? Talk to a doctor.</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const NoseVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, gap: Gap, inside: Inside, reveal: Reveal, swap: Swap, control: Control, total: Total, why: Why, side: Side, cold: Cold, loop: Loop}} />
    <Captions words={timing.words} top={1440} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['nostril', 'harder', 'switch', 'turbinates', 'spongy', 'veins', 'blood', 'sponge', 'swells', 'narrows', 'empties', 'opens', 'autonomic', 'total', 'rest', 'moisture', 'lower', 'cold', 'bigger', 'blocked', 'turn']} emphColor={C.coral}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const noseFrames = Math.ceil(timing.duration * FPS);
