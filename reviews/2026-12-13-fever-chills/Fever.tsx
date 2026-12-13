import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderFever_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', fire: '#ff8a3d', gold: '#ffd27a', nerve: '#f3d98b', ice: '#bfe9ff', blood: '#d8394f', blanket: '#1f6f8b'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b), k = Math.max(0, Math.min(1, t));
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

/* ---------- shared helpers (from BrainFreeze/Spicy: Bg, Hud, Stamp, Focus, mixCam) ---------- */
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
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, background: 'rgba(6,18,31,0.8)', padding: '8px 18px 10px', borderRadius: 14, [align === 'left' ? 'borderLeft' : 'borderRight']: `6px solid ${color}`, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      {label ? <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.85, fontWeight: 600}}>{label}</div> : null}
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`}}>{value}</div>
    </div>
  );
};
const Stamp: React.FC<{text: string; at: number; color: string; x: number; y: number; rot?: number; size?: number; out?: number}> = ({text, at, color, x, y, rot = -6, size = 56, out = 1e9}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '4px 18px', borderRadius: 12, rotate: `${rot}deg`, background: 'rgba(6,18,31,0.78)', opacity: lerp(f, [at, at + 4], [0, 1]) * lerp(f, [out, out + 5], [1, 0]), scale: String(lerp(f, [at, at + 7], [1.6, 1])), boxShadow: `0 0 30px ${color}55`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Focus: React.FC<{fx: number; fy: number; s: number; cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy + 110}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
type Cm = [number, number, number, number, number];
const mixCam = (f: number, keys: number[], cams: Cm[]) => {
  const g = (k: number) => lerp(f, keys, cams.map((c) => c[k]), inOut);
  return {fx: g(0), fy: g(1), s: g(2), cx: g(3), cy: g(4)};
};

/* ---------- PERSON (front view, transparent body, blanket) — 1000x1000 local space ---------- */
const BODY = 'M500 120 C600 120 650 200 650 300 C650 370 625 420 590 450 L590 500 C700 520 800 560 840 640 L880 1000 L120 1000 L160 640 C200 560 300 520 410 500 L410 450 C375 420 350 370 350 300 C350 200 400 120 500 120 Z';
const TORSO = 'M410 500 C300 520 200 560 160 640 L120 1000 L880 1000 L840 640 C800 560 700 520 590 500 Z';
type PersonP = {f: number; shiver?: number; core?: number; set?: number; showSet?: number; cold?: number; warm?: number; sweat?: number; brain?: number; frost?: number};
/* core / set are 0..1 positions on the torso "temperature column" (concept only, no numbers) */
const colY = (v: number) => 960 - v * 360;
const Person: React.FC<PersonP> = ({f, shiver = 0, core = 0.3, set = 0.3, showSet = 0, cold = 0, warm = 0, sweat = 0, brain = 0, frost = 0}) => {
  const jx = shiver * (Math.sin(f * 2.3) * 5 + Math.sin(f * 3.7) * 3);
  const skin = mix(mix('#d9a48f', '#aebdd0', cold), '#ef8f7c', warm);
  const chat = shiver > 0.1 ? (Math.sin(f * 2.9) > 0 ? 6 : 1) : 2;
  return (
    <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="pglow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="pbig"><feGaussianBlur stdDeviation="22" /></filter>
        <clipPath id="torsoClip"><path d={TORSO} /></clipPath>
        <linearGradient id="coreG" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor={C.coral} stopOpacity={0.85} /><stop offset="100%" stopColor={C.fire} stopOpacity={0.55} /></linearGradient>
      </defs>
      <g transform={`translate(${jx} 0)`}>
        {/* warm aura when hot */}
        {warm > 0 && <path d={BODY} fill={C.coral} opacity={warm * 0.35} filter="url(#pbig)" />}
        {/* body */}
        <path d={BODY} fill={skin} fillOpacity={0.16} stroke={mix(C.cyan, C.coral, warm)} strokeWidth={5} strokeOpacity={0.85} />
        {/* face */}
        <ellipse cx={500} cy={300} rx={140} ry={172} fill={skin} fillOpacity={0.55} />
        {/* hair */}
        <path d="M362 260 C360 150 440 112 500 112 C580 112 646 160 640 262 C610 200 560 180 500 186 C440 180 392 205 362 260 Z" fill="#1b2c3d" stroke={mix(C.cyan, C.coral, warm)} strokeOpacity={0.5} strokeWidth={3} />
        <path d={shiver > 0.2 ? 'M430 285 q22 12 44 0 M526 285 q22 12 44 0' : 'M430 290 q22 -10 44 0 M526 290 q22 -10 44 0'} stroke="#13212f" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={shiver > 0.2 ? 'M425 250 l50 -14 M575 250 l-50 -14' : 'M425 245 l50 0 M525 245 l50 0'} stroke="#13212f" strokeWidth={6} strokeLinecap="round" />
        <rect x={462} y={368} width={76} height={10 + chat} rx={6} fill="#13212f" />
        {shiver > 0.2 && [470, 488, 506, 524].map((x) => <line key={x} x1={x} y1={370} x2={x} y2={374 + chat} stroke="#e8f6ff" strokeWidth={4} />)}
        {/* brain glow (thermostat) */}
        {brain > 0 && <g><ellipse cx={500} cy={215} rx={95} ry={60} fill={C.coral} opacity={brain * 0.45} filter="url(#pbig)" /><circle cx={500} cy={250} r={18 + Math.sin(f / 4) * 3} fill={C.coral} opacity={brain} filter="url(#pglow)" /></g>}
        {/* core temperature rising inside the torso */}
        <g clipPath="url(#torsoClip)">
          <rect x={100} y={colY(core) + Math.sin(f / 6) * 4} width={800} height={600} fill="url(#coreG)" />
          <path d={`M100 ${colY(core) + Math.sin(f / 6) * 4} q100 -18 200 0 t200 0 t200 0 t200 0`} stroke="#ffd2b8" strokeWidth={4} fill="none" opacity={0.8} />
        </g>
        {/* blanket draped over the shoulders */}
        <path d="M150 650 C190 560 300 515 400 505 C430 560 470 620 500 700 C530 620 570 560 600 505 C700 515 810 560 850 650 L885 1000 L640 1000 C600 860 560 760 500 700 C440 760 400 860 360 1000 L115 1000 Z" fill={C.blanket} fillOpacity={0.3 * (1 - warm * 0.7)} stroke="#7fd0e6" strokeOpacity={0.6} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${220 + i * 40} ${640 + i * 30} q${10 + i * 5} 140 ${-10} 300`} stroke="#9fe3f5" strokeOpacity={0.3 * (1 - warm)} strokeWidth={3} fill="none" />)}
        {[0, 1, 2, 3].map((i) => <path key={'r' + i} d={`M${780 - i * 40} ${640 + i * 30} q${-10 - i * 5} 140 ${10} 300`} stroke="#9fe3f5" strokeOpacity={0.3 * (1 - warm)} strokeWidth={3} fill="none" />)}
        {/* set-point line */}
        {showSet > 0 && <g opacity={showSet}>
          <line x1={150} y1={colY(set)} x2={850} y2={colY(set)} stroke={C.gold} strokeWidth={6} strokeDasharray="22 14" filter="url(#pglow)" />
          <circle cx={850} cy={colY(set)} r={12} fill={C.gold} />
        </g>}
        {/* sweat */}
        {sweat > 0 && [[420, 190], [585, 175], [370, 330], [632, 340], [500, 150]].map(([x, y], i) => {
          const ph = ((f / 40 + random('sw' + i)) % 1);
          return <path key={i} d={`M${x} ${y + ph * 60} q-12 20 0 30 q12 -10 0 -30`} fill="#bff3ff" stroke="#fff" strokeWidth={2} opacity={sweat * (1 - ph * 0.6)} filter="url(#pglow)" />;
        })}
      </g>
      {/* frost / shiver marks on the outline */}
      {frost > 0 && [[330, 230], [672, 260], [160, 700], [840, 690], [140, 850], [860, 860], [360, 400], [640, 410]].map(([x, y], i) => {
        const s = x < 500 ? -1 : 1;
        const k = 0.5 + 0.5 * Math.sin(f / 2 + i);
        return <g key={i} opacity={frost * (0.5 + 0.5 * k)} stroke={C.ice} strokeWidth={5} strokeLinecap="round">
          <line x1={x + s * 18} y1={y - 16} x2={x + s * 44} y2={y - 26} /><line x1={x + s * 20} y1={y} x2={x + s * 52} y2={y} /><line x1={x + s * 18} y1={y + 16} x2={x + s * 44} y2={y + 26} />
        </g>;
      })}
    </svg>
  );
};

/* ---------- side-view head cutaway (BrainFreeze geometry) + hypothalamus ---------- */
const HEAD = 'M300 1000 Q260 820 240 650 Q200 420 330 260 Q460 120 620 150 Q740 180 760 300 Q770 360 765 400 Q800 450 845 525 Q850 545 800 560 Q805 580 795 600 Q815 615 800 640 Q790 660 790 680 Q800 720 770 750 Q720 790 640 790 Q620 860 640 1000 Z';
const BRAIN = 'M300 520 Q285 330 440 250 Q580 190 690 280 Q745 340 732 420 Q722 470 660 482 L560 492 Q520 540 440 560 Q350 572 300 520 Z';
const CEREB = 'M340 555 Q390 540 440 560 Q460 600 420 625 Q370 635 345 605 Z';
const STEM = 'M480 495 Q520 500 528 540 L520 720 L480 720 L478 560 Q470 520 480 495 Z';
const HYPO = {x: 585, y: 466};
const DOWN = 'M585 470 Q540 480 505 520 L500 720 L500 1000';
const Head: React.FC<{f: number; hypo?: number; hot?: number; vessel?: number; sig?: number}> = ({f, hypo = 0, hot = 0, vessel = 0, sig = 0}) => (
  <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <filter id="hglow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      <filter id="hbig"><feGaussianBlur stdDeviation="16" /></filter>
    </defs>
    <path d={HEAD} fill={C.cyan} fillOpacity={0.06} stroke={C.cyan} strokeOpacity={0.75} strokeWidth={4} />
    <path d="M262 600 Q230 400 340 275 Q470 150 625 175 Q730 200 742 300 Q748 360 742 410" fill="none" stroke="#cfe8ff" strokeOpacity={0.18} strokeWidth={14} strokeLinecap="round" />
    <path d={BRAIN} fill={C.cyan} fillOpacity={0.1} stroke={C.cyan} strokeWidth={4} filter="url(#hglow)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${340 + i * 62} ${300 + (i % 2) * 26 + Math.abs(i - 2.5) * 18} q24 50 -6 ${90 + (i % 3) * 24}`} stroke={C.cyan} strokeOpacity={0.45} strokeWidth={3} fill="none" />)}
    <path d={CEREB} fill={C.cyan} fillOpacity={0.12} stroke={C.cyan} strokeWidth={3} />
    <path d={STEM} fill={C.cyan} fillOpacity={0.1} stroke={C.cyan} strokeWidth={3} />
    <ellipse cx={728} cy={398} rx={22} ry={15} fill="none" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={3} />
    {/* blood vessel feeding the base of the brain */}
    {vessel > 0 && <path d="M640 1000 Q630 800 640 640 Q650 540 600 490" stroke={C.blood} strokeWidth={14} fill="none" opacity={vessel} strokeLinecap="round" filter="url(#hglow)" />}
    {vessel > 0 && [0, 1, 2, 3, 4].map((i) => {
      const ph = ((f / 36) + i / 5) % 1;
      const y = 1000 - ph * 500;
      return <circle key={i} cx={lerp(y, [490, 640, 1000], [600, 640, 640])} cy={y} r={9} fill={C.mint} opacity={vessel * Math.sin(ph * Math.PI)} filter="url(#hglow)" />;
    })}
    {/* hypothalamus + pituitary */}
    <ellipse cx={HYPO.x} cy={HYPO.y} rx={30} ry={20} fill={hot > 0.5 ? C.coral : C.gold} opacity={0.35 + hypo * 0.6} filter="url(#hglow)" />
    <ellipse cx={HYPO.x + 8} cy={HYPO.y + 34} rx={10} ry={9} fill={C.gold} opacity={0.3 + hypo * 0.3} />
    {hypo > 0 && [0, 1].map((i) => {
      const ph = (f / 20 + i / 2) % 1;
      return <circle key={i} cx={HYPO.x} cy={HYPO.y} r={26 + ph * 90} fill="none" stroke={hot > 0.5 ? C.coral : C.gold} strokeWidth={4} opacity={hypo * (1 - ph) * 0.8} />;
    })}
    {/* orders sent down to the body */}
    {sig > 0 && <path d={DOWN} stroke={C.coral} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - sig * 1000} filter="url(#hglow)" />}
    {sig > 0.95 && <path d={DOWN} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="10 70" strokeDashoffset={-f * 14} opacity={0.85} />}
  </svg>
);

/* ---------- set-point scale (concept HUD: only the sourced 37 °C label) ---------- */
const SetScale: React.FC<{x: number; y: number; set: number; body?: number; showBody?: number; o?: number; label37?: number; tag?: number}> = ({x, y, set, body = 0.3, showBody = 0, o = 1, label37 = 1, tag = 1}) => {
  const h = 560, Y = (v: number) => y + h - v * h;
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      <rect x={x - 14} y={y} width={28} height={h} rx={14} fill="rgba(6,18,31,0.85)" stroke="#7fd0e6" strokeWidth={3} />
      <rect x={x - 8} y={Y(body)} width={16} height={h - (Y(body) - y) - 6} rx={8} fill={C.coral} opacity={showBody} />
      <g transform={`translate(${x} ${Y(set)})`}>
        <path d="M-40 0 L-18 -16 L-18 16 Z" fill={C.gold} /><path d="M40 0 L18 -16 L18 16 Z" fill={C.gold} />
        <line x1={-60} y1={0} x2={60} y2={0} stroke={C.gold} strokeWidth={5} />
      </g>
      <text x={x - 70} y={Y(set) + 14} textAnchor="end" fill={C.gold} fontFamily={sora} fontWeight={800} fontSize={40} stroke="#06121f" strokeWidth={8} paintOrder="stroke" opacity={tag}>SET POINT</text>
      <text x={x - 70} y={Y(0.3) + 64} textAnchor="end" fill="#cfe8ff" fontFamily={sora} fontWeight={700} fontSize={36} opacity={label37} stroke="#06121f" strokeWidth={8} paintOrder="stroke">NORMAL ≈ 37 °C</text>
    </svg>
  );
};

/* ---------- prostaglandin E2 (cyclopentane ring + two chains) ---------- */
const PGE2: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => {
  const pent = new Array(5).fill(0).map((_, i) => `${22 * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5)},${22 * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5)}`).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <polygon points={pent} fill="rgba(255,107,107,0.28)" stroke={C.coral} strokeWidth={5} />
      <path d="M20 -8 l18 -10 l18 10 l18 -10 l18 10 l18 -10" stroke={C.coral} strokeWidth={5} fill="none" strokeLinejoin="round" />
      <path d="M14 18 l18 10 l18 -10 l18 10 l18 -10 l18 10" stroke={C.coral} strokeWidth={5} fill="none" strokeLinejoin="round" />
      <circle cx={0} cy={-22} r={6} fill={C.coral} />
    </g>
  );
};

/* ---------- brain capillary + neuron (tissue scale, screen space) ---------- */
const VY = 560;
const Capillary: React.FC<{f: number; cyto?: number; bind?: number; make?: number; dock?: number; neuron?: number}> = ({f, cyto = 0, bind = 0, make = 0, dock = 0, neuron = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <filter id="cglow"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    </defs>
    {/* vessel */}
    <rect x={-20} y={VY - 150} width={1120} height={300} fill="#4a1324" opacity={0.75} />
    <path d={`M-20 ${VY - 150} H1100 M-20 ${VY + 150} H1100`} stroke="#ff8fa3" strokeWidth={6} />
    {/* endothelial cells lining the wall */}
    {new Array(7).fill(0).map((_, i) => <ellipse key={i} cx={80 + i * 160} cy={VY + 136} rx={72} ry={16} fill="#ffb3c2" opacity={0.35 + (i === 3 ? bind * 0.5 : 0)} stroke={i === 3 && bind > 0.5 ? C.coral : 'none'} strokeWidth={4} />)}
    {/* red cells */}
    {new Array(9).fill(0).map((_, i) => {
      const x = ((i * 140 + f * 7) % 1240) - 80;
      const y = VY - 60 + (i % 3) * 50;
      return <ellipse key={i} cx={x} cy={y} rx={42} ry={22} fill={C.blood} stroke="#ff8a9b" strokeWidth={3} opacity={0.9} />;
    })}
    {/* immune signals (cytokines) flowing in; one binds to the wall */}
    {cyto > 0 && new Array(10).fill(0).map((_, i) => {
      const bound = i === 0;
      const x = bound ? lerp(bind, [0, 1], [((i * 120 + f * 9) % 1240) - 80, 560]) : ((i * 120 + f * 9) % 1240) - 80;
      const y = bound ? lerp(bind, [0, 1], [VY - 20, VY + 112]) : VY - 100 + (i % 4) * 55;
      return <g key={i} opacity={cyto} transform={`translate(${x} ${y})`}><g filter="url(#cglow)"><circle cx={-9} cy={-4} r={9} fill={C.mint} /><circle cx={9} cy={-6} r={7} fill={C.mint} /><circle cx={2} cy={9} r={8} fill={C.mint} /></g></g>;
    })}
    {/* neuron below the vessel */}
    <g opacity={neuron}>
      <path d={`M560 1300 Q520 1100 600 980 Q640 920 700 900`} stroke={C.gold} strokeWidth={18} fill="none" strokeLinecap="round" />
      <circle cx={560} cy={1340} r={70} fill="rgba(255,210,122,0.18)" stroke={C.gold} strokeWidth={6} />
      <path d="M500 1380 q-60 60 -140 70 M620 1390 q50 60 140 60 M560 1410 v80" stroke={C.gold} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* receptor */}
      <path d="M682 886 l-10 -26 M700 880 v-28 M718 886 l10 -26" stroke={dock > 0.9 ? C.coral : C.cyan} strokeWidth={8} strokeLinecap="round" filter="url(#cglow)" />
      {dock > 0.9 && [0, 1].map((i) => {
        const ph = (f / 14 + i / 2) % 1;
        return <circle key={i} cx={560} cy={1340} r={70 + ph * 130} fill="none" stroke={C.coral} strokeWidth={5} opacity={(1 - ph) * 0.8} />;
      })}
    </g>
    {/* PGE2 made at the wall, drifting to the neuron */}
    {make > 0 && [0, 1, 2].map((k) => {
      const p = Math.max(0, Math.min(1, dock * 1.0 - k * 0.15));
      const sx = 560 + (k - 1) * 70, sy = VY + 175;
      const tx = k === 1 ? 700 : 700 + (k - 1) * 110, ty = k === 1 ? 830 : 860 + k * 30;
      return <PGE2 key={k} x={lerp(p, [0, 1], [sx, tx]) + Math.sin(f / 8 + k) * (1 - p) * 10} y={lerp(p, [0, 1], [sy, ty])} s={1.6} rot={lerp(p, [0, 1], [k * 40, 90])} o={make} />;
    })}
  </svg>
);

/* ---------- skin cross-section: vessel squeezes ---------- */
const Skin: React.FC<{f: number; squeeze?: number; pale?: number; open?: number}> = ({f, squeeze = 0, pale = 0, open = 0}) => {
  const r = 95 * (1 - squeeze * 0.68) + open * 20;
  const top = mix(mix('#c97b80', '#9fb4c8', pale), '#ff8f7a', open);
  const heat = Math.max(0.15, 1 - squeeze) * (1 + open);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="sglow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={top} stopOpacity={0.85} /><stop offset="40%" stopColor="#5a2a44" stopOpacity={0.6} /><stop offset="100%" stopColor="#1a1830" stopOpacity={0.9} /></linearGradient>
      </defs>
      <text x={70} y={470} fill="#cfe8ff" fontFamily={sora} fontWeight={700} fontSize={36} letterSpacing={4}>OUTSIDE AIR</text>
      <path d={`M0 560 ${new Array(28).fill(0).map((_, i) => `L${i * 40} ${560 + Math.sin(i / 1.7) * 10}`).join(' ')} L1080 1920 L0 1920 Z`} fill="url(#skinG)" stroke={top} strokeWidth={6} />
      {new Array(6).fill(0).map((_, rr) => new Array(12).fill(0).map((__, c) => <ellipse key={rr + '-' + c} cx={c * 96 + (rr % 2) * 48 + 20} cy={600 + rr * 26} rx={40} ry={11} fill="none" stroke="#ffd1dc" strokeOpacity={0.16} strokeWidth={2} />))}
      {/* the vessel */}
      <rect x={-20} y={950 - r} width={1120} height={2 * r} rx={r} fill={C.blood} opacity={0.85} stroke="#ff9aa9" strokeWidth={5} />
      {new Array(8).fill(0).map((_, i) => {
        const x = ((i * 150 + f * (10 - squeeze * 6)) % 1240) - 80;
        return <ellipse key={i} cx={x} cy={950} rx={Math.min(40, r * 0.7)} ry={Math.min(22, r * 0.4)} fill="#ff6f82" stroke="#ffc0ca" strokeWidth={2} />;
      })}
      {/* squeezing smooth-muscle rings */}
      {[200, 440, 680, 920].map((x) => <path key={x} d={`M${x} ${950 - r - 14} v${2 * r + 28}`} stroke={squeeze > 0.2 ? C.cyan : '#9fd8ea'} strokeWidth={squeeze > 0.2 ? 10 : 5} opacity={0.8} strokeLinecap="round" filter={squeeze > 0.2 ? 'url(#sglow)' : undefined} />)}
      {/* heat leaving through the skin */}
      {new Array(10).fill(0).map((_, i) => {
        const ph = ((f / 30) + i / 10) % 1;
        const x = 60 + i * 100 + Math.sin(f / 10 + i) * 10;
        const y = 900 - ph * 560;
        return <path key={i} d={`M${x} ${y} q10 -14 0 -28 q-10 -14 0 -28`} stroke={C.fire} strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.min(1, heat) * Math.sin(ph * Math.PI) * 0.9} />;
      })}
      {/* sweat beads when open */}
      {open > 0 && [150, 420, 700, 930].map((x, i) => <path key={i} d={`M${x} ${548 - open * 30} q-16 26 0 40 q16 -14 0 -40`} fill="#bff3ff" stroke="#fff" strokeWidth={2} opacity={open} filter="url(#sglow)" />)}
    </svg>
  );
};

/* ---------- muscle fibres shivering ---------- */
const Muscle: React.FC<{f: number; shake?: number}> = ({f, shake = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><filter id="mglow"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
    {new Array(6).fill(0).map((_, i) => {
      const y = 560 + i * 120;
      const c = shake * (0.5 + 0.5 * Math.sin(f * 1.9 + i * 1.3));
      const sx = 1 - c * 0.08;
      return (
        <g key={i} transform={`translate(540 ${y}) scale(${sx} ${1 + c * 0.12}) translate(-540 0)`}>
          <rect x={60} y={-46} width={960} height={92} rx={46} fill="#7a2638" stroke={c > 0.5 ? C.coral : '#ff9aa9'} strokeWidth={4} />
          {new Array(24).fill(0).map((__, k) => <line key={k} x1={100 + k * 38} y1={-40} x2={100 + k * 38} y2={40} stroke="#ffc0ca" strokeOpacity={0.35} strokeWidth={4} />)}
        </g>
      );
    })}
    {shake > 0 && new Array(22).fill(0).map((_, i) => {
      const ph = ((f / 18) + random('hs' + i)) % 1;
      const x = 80 + random('hx' + i) * 920;
      const y = 560 + Math.floor(random('hy' + i) * 6) * 120 - ph * 140;
      return <circle key={i} cx={x} cy={y} r={7 + ph * 8} fill={C.fire} opacity={shake * Math.sin(ph * Math.PI)} filter="url(#mglow)" />;
    })}
  </svg>
);

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const why = wf('hook', 'why');
  const cam = mixCam(f, [0, d], [[500, 520, 1.25, 540, 780], [500, 560, 1.4, 540, 800]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.ice} />
      <Focus {...cam}><Person f={f} shiver={1} core={lerp(f, [0, d], [0.45, 0.55])} cold={0.8} frost={1} /></Focus>
      <Particles n={30} color={C.ice} seed="hk" speed={0.5} size={[3, 7]} opacity={0.45} dir={[0.4, 1]} />
      <Hud label="BODY" value="FEVER" x={60} y={150} color={C.coral} delay={-8} size={72} />
      <Hud label="FEELS" value="FREEZING" x={60} y={150} color={C.ice} delay={why - 4} size={72} align="right" />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const skin = wf('gap', 'skin');
  const inside = wf('gap', 'inside');
  const climb = wf('gap', 'climbing');
  const cam = mixCam(f, [0, inside, d], [[500, 560, 1.4, 540, 800], [500, 760, 1.9, 540, 760], [500, 780, 2.0, 540, 760]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Person f={f} shiver={1} core={lerp(f, [inside, climb + 20], [0.4, 0.8], inOut)} cold={1} frost={lerp(f, [skin - 4, skin + 6], [0.4, 1])} /></Focus>
      <Hud label="SKIN" value="ICY COLD" x={60} y={150} color={C.ice} delay={skin - 2} size={66} />
      <Hud label="INSIDE" value="RISING" x={60} y={150} color={C.coral} delay={inside - 2} size={66} align="right" />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Thermo: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const brain = wf('thermo', 'brain');
  const hyp = wf('thermo', 'hypothalamus');
  const ther = wf('thermo', 'thermostat');
  const deg = wf('thermo', 'degrees');
  const cam = mixCam(f, [0, brain + 4, hyp + 6, d], [[520, 380, 3.2, 540, 760], [520, 420, 1.45, 540, 700], [585, 466, 2.6, 380, 640], [585, 466, 2.75, 380, 640]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.gold} />
      <Focus {...cam}><Head f={f} hypo={lerp(f, [hyp - 4, hyp + 8], [0, 1])} /></Focus>
      <SetScale x={860} y={560} set={0.3} body={0.3} showBody={0} o={lerp(f, [ther - 4, ther + 8], [0, 1])} label37={lerp(f, [deg - 14, deg], [0, 1])} />
      <Hud label="DEEP IN THE BRAIN" value="HYPOTHALAMUS" x={60} y={150} color={C.gold} delay={hyp - 4} size={66} />
      <Stamp text="THERMOSTAT" at={ther - 2} color={C.cyan} x={80} y={1180} rot={-4} size={54} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Immune: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const inf = wf('immune', 'infection');
  const sig = wf('immune', 'signals');
  const blood = wf('immune', 'blood');
  const head = lerp(f, [blood - 4, blood + 10], [1, 0]);
  const cam = mixCam(f, [0, sig], [[585, 560, 1.6, 540, 760], [600, 520, 2.4, 540, 760]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <AbsoluteFill style={{opacity: head}}><Focus {...cam}><Head f={f} hypo={0.7} vessel={lerp(f, [inf - 6, inf + 6], [0, 1])} /></Focus></AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - head, scale: String(lerp(f, [blood - 4, d], [1.25, 1.05], inOut)), transformOrigin: '50% 40%'}}>
        <Capillary f={f} cyto={1} neuron={0.6} />
      </AbsoluteFill>
      <Hud label="FIGHTING" value="AN INFECTION" x={60} y={150} color={C.coral} delay={inf - 4} size={62} out={sig - 4} />
      <Hud label="IMMUNE SIGNALS" value="CYTOKINES" x={60} y={150} color={C.mint} delay={sig - 2} size={70} />
      <Stamp text="VIA THE BLOOD" at={blood - 2} color={C.blood} x={560} y={330} rot={5} size={46} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mol = wf('reveal', 'molecule');
  const pg = wf('reveal', 'prostaglandin');
  const turns = wf('reveal', 'turns');
  const up = wf('reveal', 'up');
  const bind = lerp(f, [0, mol], [0.3, 1], inOut);
  const dock = lerp(f, [pg, turns + 2], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.05, 1.18], inOut)), transformOrigin: '50% 55%'}}>
        <Capillary f={f} cyto={1} bind={bind} make={lerp(f, [mol - 6, mol + 4], [0, 1])} dock={dock} neuron={1} />
      </AbsoluteFill>
      <SetScale x={990} y={820} set={lerp(f, [turns, up + 8], [0.3, 0.75], inOut)} body={0.3} showBody={0} o={lerp(f, [turns - 8, turns], [0, 1])} label37={0} tag={0} />
      <Hud label="THE MOLECULE" value="PROSTAGLANDIN E2" x={60} y={150} color={C.coral} delay={pg - 4} size={64} />
      <Stamp text="SETTING ↑" at={turns} color={C.gold} x={60} y={1020} rot={-4} size={58} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Cold: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const normal = wf('cold', 'normal');
  const too = wf('cold', 'too');
  const orders = wf('cold', 'orders');
  const cam = mixCam(f, [0, 20, d], [[585, 466, 3.0, 400, 700], [540, 560, 1.3, 400, 640], [530, 620, 1.2, 400, 640]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.ice} />
      <Focus {...cam}><Head f={f} hypo={1} hot={1} sig={lerp(f, [orders - 4, orders + 16], [0, 1])} /></Focus>
      <SetScale x={880} y={620} set={0.75} body={0.3} showBody={lerp(f, [normal - 4, normal + 4], [0, 1])} label37={0} />
      <Hud label="YOUR NORMAL" value="TOO COLD" x={60} y={150} color={C.ice} delay={too - 2} size={70} />
      <Stamp text="ORDER: HEAT" at={orders - 2} color={C.coral} x={540} y={1250} rot={-4} size={58} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Vessels: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sq = wf('vessels', 'squeeze');
  const pale = wf('vessels', 'pale');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.15, 1.0], inOut)), transformOrigin: '50% 50%'}}>
        <Skin f={f} squeeze={lerp(f, [sq - 4, sq + 14], [0, 1], inOut)} pale={lerp(f, [pale - 8, pale + 6], [0, 1])} />
      </AbsoluteFill>
      <Hud label="SKIN VESSELS" value="SQUEEZE" x={60} y={150} color={C.cyan} delay={sq - 4} size={70} out={pale - 6} />
      <Hud label="LESS HEAT LOST" value="PALE + COLD" x={60} y={150} color={C.ice} delay={pale - 2} size={70} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Shiver: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mus = wf('shiver', 'muscles');
  const heat = wf('shiver', 'heat');
  const shake = lerp(f, [mus, mus + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.fire} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.0, 1.12], inOut)), translate: `${shake * Math.sin(f * 2.1) * 4}px 0px`}}>
        <Muscle f={f} shake={shake} />
      </AbsoluteFill>
      <Hud label="MUSCLES" value="SHIVERING" x={60} y={150} color={C.coral} delay={mus - 2} size={70} />
      <Stamp text="HEAT MADE" at={heat - 2} color={C.fire} x={560} y={330} rot={5} size={54} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Climb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const chill = wf('climb', 'chill');
  const reach = wf('climb', 'reach');
  const core = lerp(f, [0, reach + 8], [0.45, 0.8], inOut);
  const sh = lerp(f, [reach + 2, reach + 14], [1, 0]);
  const cam = mixCam(f, [0, d], [[500, 640, 1.2, 540, 860], [500, 600, 1.3, 540, 880]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.gold} />
      <Focus {...cam}><Person f={f} shiver={sh} core={core} set={0.8} showSet={lerp(f, [0, 10], [0, 1])} cold={sh} frost={sh} brain={0.8} /></Focus>
      <Stamp text="THE CHILL" at={chill - 2} color={C.ice} x={80} y={160} rot={-5} size={62} out={reach - 6} />
      <Hud label="REACHED" value="NEW SETTING" x={60} y={150} color={C.gold} delay={reach} size={66} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Break: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = wf('break', 'breaks');
  const drops = wf('break', 'drops');
  const warm = wf('break', 'warm');
  const sweat = wf('break', 'sweat');
  const skin = lerp(f, [sweat - 10, sweat], [0, 1]);
  const cam = mixCam(f, [0, d], [[500, 600, 1.35, 540, 780], [500, 420, 1.6, 540, 820]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{opacity: 1 - skin}}>
        <Focus {...cam}><Person f={f} shiver={0} core={0.8} set={lerp(f, [drops - 6, drops + 10], [0.8, 0.35], inOut)} showSet={1} warm={lerp(f, [warm - 8, warm + 6], [0, 1])} sweat={lerp(f, [warm, warm + 10], [0, 1])} /></Focus>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: skin, scale: String(lerp(f, [sweat - 10, d], [1.2, 1.05])), transformOrigin: '50% 40%'}}>
        <Skin f={f} open={lerp(f, [sweat - 8, sweat + 8], [0, 1])} />
      </AbsoluteFill>
      <Hud label="FEVER BREAKS" value="SETTING ↓" x={60} y={150} color={C.gold} delay={br - 2} size={66} out={warm - 4} />
      <Hud label="NOW TOO WARM" value="VESSELS OPEN" x={60} y={150} color={C.coral} delay={warm - 2} size={62} out={sweat - 4} />
      <Stamp text="SWEAT" at={sweat - 2} color={C.ice} x={80} y={160} rot={-5} size={66} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cold = wf('loop', 'cold');
  const brain = wf('loop', 'brain');
  const up = wf('loop', 'up');
  const cam = mixCam(f, [0, brain, d], [[500, 520, 1.45, 540, 800], [500, 400, 1.6, 540, 820], [500, 520, 1.25, 540, 780]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.ice} />
      <Focus {...cam}><Person f={f} shiver={1} core={0.55} cold={0.8} frost={1} brain={lerp(f, [brain - 6, brain + 4], [0, 1])} /></Focus>
      <Particles n={24} color={C.ice} seed="lp" speed={0.5} size={[3, 7]} opacity={0.4} dir={[0.4, 1]} />
      <Stamp text="NOT FROM COLD" at={cold - 4} color={C.ice} x={80} y={160} rot={-4} size={54} out={brain - 4} />
      <Stamp text="HEAT TURNED UP" at={up - 4} color={C.coral} x={80} y={160} rot={-4} size={60} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1290, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', opacity: lerp(f, [2, 12], [0, 1]), background: 'rgba(6,18,31,0.7)', padding: '10px 14px', borderRadius: 14}}>High or lasting fever? Talk to a doctor.</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const FeverVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, gap: Gap, thermo: Thermo, immune: Immune, reveal: Reveal, cold: Cold, vessels: Vessels, shiver: Shiver, climb: Climb, break: Break, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['burning', 'shivering', 'cold', 'icy', 'climbing', 'hypothalamus', 'thermostat', 'infection', 'immune', 'blood', 'prostaglandin', 'e2', 'setting', 'heat', 'squeeze', 'pale', 'shaking', 'chill', 'fever', 'sweat', 'warm']} emphColor={C.coral}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const feverFrames = Math.ceil(timing.duration * FPS);
