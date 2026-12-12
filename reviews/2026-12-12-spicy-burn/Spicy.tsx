import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderSpicy_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', fire: '#ff8a3d', gold: '#ffd27a', nerve: '#f3d98b', tongue: '#d76b86', chili: '#e8343a'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers reused from BrainFreeze / Tears (Bg, Hud, Stamp, Focus, mixCam) ---------- */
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
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, background: 'rgba(6,18,31,0.78)', padding: '8px 18px 10px', borderRadius: 14, borderLeft: `6px solid ${color}`, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.85, fontWeight: 600}}>{label}</div>
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`}}>{value}</div>
    </div>
  );
};

const Stamp: React.FC<{text: string; at: number; color: string; x: number; y: number; rot?: number; size?: number; out?: number}> = ({text, at, color, x, y, rot = -6, size = 56, out = 1e9}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '4px 18px', borderRadius: 12, rotate: `${rot}deg`, background: 'rgba(6,18,31,0.75)', opacity: lerp(f, [at, at + 4], [0, 1]) * lerp(f, [out, out + 5], [1, 0]), scale: String(lerp(f, [at, at + 7], [1.6, 1])), boxShadow: `0 0 30px ${color}55`, whiteSpace: 'nowrap'}}>{text}</div>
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

/* ---------- side-view head cutaway (geometry from BrainFreeze; new layers for this story) ---------- */
const HEAD = 'M300 1000 Q260 820 240 650 Q200 420 330 260 Q460 120 620 150 Q740 180 760 300 Q770 360 765 400 Q800 450 845 525 Q850 545 800 560 Q805 580 795 600 Q815 615 800 640 Q790 660 790 680 Q800 720 770 750 Q720 790 640 790 Q620 860 640 1000 Z';
const BRAIN = 'M300 520 Q285 330 440 250 Q580 190 690 280 Q745 340 732 420 Q722 470 660 482 L560 492 Q520 540 440 560 Q350 572 300 520 Z';
const CEREB = 'M340 555 Q390 540 440 560 Q460 600 420 625 Q370 635 345 605 Z';
const STEM = 'M480 495 Q520 500 528 540 L520 720 L480 720 L478 560 Q470 520 480 495 Z';
const PALATE = 'M592 585 Q700 568 788 585';
const TONGUE = 'M600 650 Q690 612 776 628 Q770 660 700 668 Q640 672 600 650 Z';
/* tongue (anterior) -> lingual nerve -> mandibular branch V3 -> trigeminal ganglion -> brainstem -> cortex */
const PATH = 'M745 640 Q690 652 630 662 Q585 668 570 630 Q560 570 540 500 Q515 505 500 530 Q470 480 470 420 Q480 360 560 340';
const FLAMES = [0, 1, 2, 3, 4, 5].map((i) => ({x: 640 + i * 24, h: 46 + random('fh' + i) * 40, w: 16 + random('fw' + i) * 8, ph: random('fp' + i) * 6}));

type HeadP = {f: number; chili?: number; flames?: number; fake?: number; sig?: number; alarm?: number; drip?: number; heat?: number; nerve?: number; brainHot?: number};
const Head: React.FC<HeadP> = ({f, chili = 0, flames = 0, fake = 0, sig = 0, alarm = 0, drip = 0, heat = 0, nerve = 0.4, brainHot = 0}) => (
  <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <filter id="hglow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      <filter id="hbig"><feGaussianBlur stdDeviation="14" /></filter>
      <radialGradient id="hbf" cx="60%" cy="40%"><stop offset="0%" stopColor={brainHot > 0.5 ? C.coral : C.cyan} stopOpacity={0.45} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0.08} /></radialGradient>
      <clipPath id="hclip"><path d={HEAD} /></clipPath>
    </defs>
    {/* body-heat shimmer around the head */}
    {heat > 0 && [0, 1, 2].map((i) => {
      const ph = (f / 26 + i / 3) % 1;
      return <path key={i} d={HEAD} fill="none" stroke={C.fire} strokeWidth={6} opacity={heat * (1 - ph) * 0.6} transform={`translate(540 560) scale(${1 + ph * 0.12}) translate(-540 -560)`} />;
    })}
    <path d={HEAD} fill={C.cyan} fillOpacity={0.06} stroke={heat > 0.3 ? C.fire : C.cyan} strokeOpacity={0.75} strokeWidth={4} />
    <path d="M262 600 Q230 400 340 275 Q470 150 625 175 Q730 200 742 300 Q748 360 742 410" fill="none" stroke="#cfe8ff" strokeOpacity={0.18} strokeWidth={14} strokeLinecap="round" />
    {/* brain */}
    <g>
      <path d={BRAIN} fill="url(#hbf)" stroke={brainHot > 0.5 ? C.coral : C.cyan} strokeWidth={4} filter="url(#hglow)" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${340 + i * 62} ${300 + (i % 2) * 26 + Math.abs(i - 2.5) * 18} q24 50 -6 ${90 + (i % 3) * 24}`} stroke={C.cyan} strokeOpacity={0.5} strokeWidth={3} fill="none" />)}
      <path d={CEREB} fill={C.cyan} fillOpacity={0.12} stroke={C.cyan} strokeWidth={3} />
      <path d={STEM} fill={C.cyan} fillOpacity={0.1} stroke={C.cyan} strokeWidth={3} />
      {alarm > 0 && [0, 1, 2].map((i) => {
        const ph = (f / 14 + i / 3) % 1;
        return <circle key={i} cx={530} cy={370} r={40 + ph * 190} fill="none" stroke={C.coral} strokeWidth={7} opacity={alarm * (1 - ph) * 0.85} clipPath="url(#hclip)" />;
      })}
    </g>
    {/* nasal cavity, eye */}
    <path d="M612 470 Q700 450 770 500 Q790 540 785 572 L600 575 Z" fill={C.cyan} fillOpacity={0.05} stroke={C.cyan} strokeOpacity={0.3} strokeWidth={2} />
    <ellipse cx={728} cy={398} rx={22} ry={15} fill="none" stroke={C.cyan} strokeOpacity={0.6} strokeWidth={3} />
    <circle cx={738} cy={398} r={6} fill={C.cyan} opacity={0.7} />
    {/* sensory nerve route */}
    <path d={PATH} stroke={C.nerve} strokeOpacity={0.25 + nerve * 0.6} strokeWidth={6} fill="none" strokeLinecap="round" />
    <ellipse cx={540} cy={500} rx={16} ry={11} fill={C.nerve} opacity={0.4 + nerve * 0.5} />
    {sig > 0 && <path d={PATH} stroke={C.coral} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - sig * 1000} filter="url(#hglow)" />}
    {sig > 0.98 && <path d={PATH} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="12 88" strokeDashoffset={-f * 16} opacity={0.85} />}
    {/* palate + tongue */}
    <path d={PALATE} stroke="#ffc2cf" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d={TONGUE} fill={C.tongue} fillOpacity={0.6} stroke="#ff9db2" strokeWidth={3} />
    {/* chili pepper resting on the tongue tip */}
    {chili > 0 && (
      <g opacity={chili} transform={`translate(${lerp(chili, [0, 1], [880, 728])} ${lerp(chili, [0, 1], [560, 606])}) rotate(-14) scale(1.45)`}>
        <path d="M-58 4 Q-40 -16 0 -14 Q40 -12 62 -2 Q30 14 -10 14 Q-44 16 -58 4 Z" fill={C.chili} stroke="#ff9b8e" strokeWidth={2} />
        <path d="M-40 -6 Q-10 -12 30 -6" stroke="#ffb3a8" strokeWidth={3} fill="none" opacity={0.7} strokeLinecap="round" />
        <path d="M60 -2 Q72 -10 74 -22" stroke="#4fbf6b" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    )}
    {/* the "fire" the brain perceives: real flames -> revealed as fake wireframe */}
    {flames > 0 && FLAMES.map((fl, i) => {
      const k = 0.75 + 0.25 * Math.sin(f / 3 + fl.ph);
      const h = fl.h * k * flames;
      const d = `M${fl.x - fl.w} 630 Q${fl.x - fl.w} ${630 - h * 0.6} ${fl.x + Math.sin(f / 4 + fl.ph) * 6} ${630 - h} Q${fl.x + fl.w} ${630 - h * 0.6} ${fl.x + fl.w} 630 Z`;
      return (
        <g key={i}>
          <path d={d} fill={C.fire} opacity={(1 - fake) * 0.85} filter="url(#hglow)" />
          <path d={d} fill="#ffe08a" opacity={(1 - fake) * 0.6} transform={`translate(${fl.x} 630) scale(0.55) translate(${-fl.x} -630)`} />
          <path d={d} fill="none" stroke={C.cyan} strokeWidth={3} strokeDasharray="8 8" opacity={fake} />
        </g>
      );
    })}
    {/* runny nose */}
    {drip > 0 && (
      <g>
        <ellipse cx={720} cy={530} rx={70} ry={26} fill={C.cyan} opacity={drip * 0.25} filter="url(#hbig)" />
        <path d={`M802 558 q-12 ${18 + drip * 40} 0 ${30 + drip * 48} q12 -10 0 ${-30 - drip * 48}`} fill="#bff3ff" stroke="#fff" strokeWidth={2} opacity={drip} filter="url(#hglow)" />
      </g>
    )}
  </svg>
);

/* ---------- tongue tissue cross-section (screen space) ---------- */
const SURF = (x: number) => 560 + Math.sin(x / 70) * 22 + Math.sin(x / 31) * 8;
const BUDS = [220, 560, 880];
const ENDINGS = [120, 300, 400, 680, 760, 960].map((x, i) => ({x, top: SURF(x) + 30 + random('et' + i) * 30, ph: random('ep' + i) * 6}));
const Tissue: React.FC<{f: number; buds?: number; budX?: number; endings?: number; fire?: number; caps?: number; gate?: number; zoomTip?: number}> = ({f, buds = 1, budX = 0, endings = 0, fire = 0, caps = 0, gate = 0}) => {
  const surf = 'M0 1920 L' + new Array(28).fill(0).map((_, i) => `${i * 40} ${SURF(i * 40)}`).join(' L') + ' L1080 1920 Z';
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="tglow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="tis" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c45d7a" stopOpacity={0.75} /><stop offset="35%" stopColor="#5a2a44" stopOpacity={0.7} /><stop offset="100%" stopColor="#1a1830" stopOpacity={0.9} /></linearGradient>
      </defs>
      <path d={surf} fill="url(#tis)" stroke="#ff9db2" strokeWidth={4} />
      {/* epithelium cell rows */}
      {new Array(9).fill(0).map((_, r) => new Array(12).fill(0).map((__, c) => {
        const x = c * 96 + (r % 2) * 48 + 20;
        return <ellipse key={r + '-' + c} cx={x} cy={SURF(x) + 30 + r * 26} rx={40} ry={11} fill="none" stroke="#ffb3c6" strokeOpacity={0.16} strokeWidth={2} />;
      }))}
      {/* taste buds */}
      {BUDS.map((x, i) => {
        const y = SURF(x) + 40;
        return (
          <g key={i} opacity={buds} transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={70} rx={56} ry={86} fill={C.mint} fillOpacity={0.14 + budX * 0.0} stroke={C.mint} strokeWidth={4} filter="url(#tglow)" />
            {[-30, -12, 6, 24].map((dx) => <path key={dx} d={`M${dx} 140 Q${dx * 0.5} 70 ${dx * 0.2} 2`} stroke={C.mint} strokeOpacity={0.6} strokeWidth={3} fill="none" />)}
            {budX > 0 && <g opacity={budX}><line x1={-50} y1={20} x2={50} y2={120} stroke={C.coral} strokeWidth={10} strokeLinecap="round" /><line x1={50} y1={20} x2={-50} y2={120} stroke={C.coral} strokeWidth={10} strokeLinecap="round" /></g>}
          </g>
        );
      })}
      {/* pain nerve: bundle at the bottom, free endings branching up into the epithelium */}
      <g opacity={endings}>
        <path d="M-20 1180 Q540 1120 1100 1190" stroke={C.nerve} strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.8} />
        {ENDINGS.map((e, i) => {
          const grow = Math.max(0, Math.min(1, endings * 1.4 - i * 0.07));
          const y0 = 1150 + Math.sin(e.x / 200) * 12;
          const yt = y0 - (y0 - e.top) * grow;
          const d = `M${e.x} ${y0} Q${e.x + 30} ${(y0 + yt) / 2} ${e.x - 6} ${yt}`;
          const hot = fire * (0.7 + 0.3 * Math.sin(f / 3 + e.ph));
          return (
            <g key={i}>
              <path d={d} stroke={hot > 0.05 ? C.coral : C.nerve} strokeWidth={8} fill="none" strokeLinecap="round" filter={hot > 0.05 ? 'url(#tglow)' : undefined} />
              <path d={`M${e.x - 6} ${yt} l-22 -26 M${e.x - 6} ${yt} l18 -30 M${e.x - 6} ${yt} l-2 -34`} stroke={hot > 0.05 ? C.coral : C.nerve} strokeWidth={5} strokeLinecap="round" opacity={grow} />
              {hot > 0.05 && <circle cx={e.x - 6} cy={yt - 18} r={20 + hot * 16} fill={C.coral} opacity={hot * 0.35} filter="url(#tglow)" />}
            </g>
          );
        })}
        {/* gates on one ending */}
        {gate > 0 && <g transform={`translate(394 ${ENDINGS[2].top - 18})`} opacity={gate}>
          <circle r={34 + Math.sin(f / 5) * 3} fill="none" stroke={C.cyan} strokeWidth={5} filter="url(#tglow)" />
          <rect x={-14} y={-22} width={10} height={44} rx={5} fill={C.cyan} /><rect x={4} y={-22} width={10} height={44} rx={5} fill={C.cyan} />
        </g>}
      </g>
      {/* chili flakes + capsaicin drifting in */}
      {caps > 0 && new Array(26).fill(0).map((_, i) => {
        const x = 40 + random('cx' + i) * 1000;
        const sy = SURF(x) - 30 - random('cy' + i) * 120;
        const y = sy + caps * (90 + random('cd' + i) * 160) + Math.sin(f / 9 + i) * 6;
        return <g key={i} opacity={Math.min(1, caps * 2)}><polygon points={hexPts(x, y, 9)} fill="none" stroke={C.fire} strokeWidth={3} /><line x1={x + 9} y1={y} x2={x + 30} y2={y + 6} stroke={C.fire} strokeWidth={3} /></g>;
      })}
    </svg>
  );
};
const hexPts = (x: number, y: number, r: number) => new Array(6).fill(0).map((_, i) => `${x + r * Math.cos((i * Math.PI) / 3)},${y + r * Math.sin((i * Math.PI) / 3)}`).join(' ');

/* ---------- membrane + TRPV1 channel (molecular level, screen space) ---------- */
const MEM_Y = 900;
const Capsaicin: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <polygon points={hexPts(0, 0, 22)} fill="rgba(255,138,61,0.25)" stroke={C.fire} strokeWidth={5} />
    <circle cx={0} cy={0} r={8} fill="none" stroke={C.fire} strokeWidth={3} />
    <path d="M22 0 l18 10 l18 -10 l18 10 l18 -10 l18 10 l16 -6" stroke={C.fire} strokeWidth={5} fill="none" strokeLinejoin="round" />
  </g>
);
const Membrane: React.FC<{f: number; open: number; heat?: number; ions?: number; caps?: number; dock?: number; glow?: string}> = ({f, open, heat = 0, ions = 0, caps = 0, dock = 0, glow = C.cyan}) => {
  const gap = 10 + open * 46;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="mglow"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="sub" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#1d6c86" /><stop offset="50%" stopColor="#4fd6f2" /><stop offset="100%" stopColor="#1d6c86" /></linearGradient>
      </defs>
      <text x={60} y={MEM_Y - 250} fill="#9fd8ea" fontFamily={sora} fontSize={34} fontWeight={600} letterSpacing={4}>OUTSIDE</text>
      <text x={60} y={MEM_Y + 290} fill="#9fd8ea" fontFamily={sora} fontSize={34} fontWeight={600} letterSpacing={4}>INSIDE THE NERVE</text>
      {/* lipid bilayer */}
      {new Array(30).fill(0).map((_, i) => {
        const x = i * 38 + 6;
        if (x > 540 - gap - 110 && x < 540 + gap + 110) return null;
        const wob = Math.sin(f / 12 + i) * 2;
        return (
          <g key={i}>
            <circle cx={x} cy={MEM_Y - 92 + wob} r={15} fill="#7fd0e6" opacity={0.85} />
            <path d={`M${x - 5} ${MEM_Y - 76 + wob} q-4 30 0 60 M${x + 5} ${MEM_Y - 76 + wob} q4 30 0 60`} stroke="#7fd0e6" strokeOpacity={0.5} strokeWidth={3} fill="none" />
            <circle cx={x} cy={MEM_Y + 92 - wob} r={15} fill="#7fd0e6" opacity={0.85} />
            <path d={`M${x - 5} ${MEM_Y + 76 - wob} q-4 -30 0 -60 M${x + 5} ${MEM_Y + 76 - wob} q4 -30 0 -60`} stroke="#7fd0e6" strokeOpacity={0.5} strokeWidth={3} fill="none" />
          </g>
        );
      })}
      {/* TRPV1: two of its four subunits shown in section, pore between them */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${540 + sd * (gap + 52)} ${MEM_Y}) rotate(${sd * open * 8})`}>
          <rect x={-52} y={-150} width={104} height={300} rx={46} fill="url(#sub)" stroke={glow} strokeWidth={5} filter="url(#mglow)" />
          <rect x={-30} y={-120} width={60} height={240} rx={28} fill="none" stroke="#c9f6ff" strokeOpacity={0.5} strokeWidth={3} />
        </g>
      ))}
      {/* pore glow when open */}
      {open > 0.2 && <rect x={540 - gap + 4} y={MEM_Y - 160} width={Math.max(0, 2 * gap - 8)} height={320} fill={C.coral} opacity={(open - 0.2) * 0.35} filter="url(#mglow)" />}
      {/* heat waves from above */}
      {heat > 0 && [0, 1, 2, 3].map((i) => {
        const ph = (f / 20 + i / 4) % 1;
        const y = MEM_Y - 520 + ph * 300;
        return <path key={i} d={`M240 ${y} q50 -26 100 0 t100 0 t100 0 t100 0 t100 0 t100 0`} stroke={C.coral} strokeWidth={7} fill="none" opacity={heat * Math.sin(ph * Math.PI)} strokeLinecap="round" />;
      })}
      {/* ions streaming through the open pore */}
      {ions > 0 && new Array(14).fill(0).map((_, i) => {
        const ph = ((f / 22) + i / 14) % 1;
        const x = 540 + Math.sin(i * 2.1) * gap * 0.45;
        const y = MEM_Y - 330 + ph * 620;
        return <circle key={i} cx={x} cy={y} r={11} fill={C.gold} opacity={ions * Math.sin(ph * Math.PI)} filter="url(#mglow)" />;
      })}
      {/* capsaicin slipping into the membrane and docking on the channel */}
      {caps > 0 && [0, 1].map((k) => {
        const sd = k === 0 ? -1 : 1;
        const sx = 540 + sd * 420, sy = MEM_Y - 380 - k * 60;
        const tx = 540 + sd * (gap + 128), ty = MEM_Y - 20;
        const p = dock;
        return <Capsaicin key={k} x={lerp(p, [0, 1], [sx, tx])} y={lerp(p, [0, 1], [sy, ty]) + Math.sin(f / 8 + k) * (1 - p) * 10} rot={sd < 0 ? lerp(p, [0, 1], [-30, 0]) : lerp(p, [0, 1], [210, 180])} s={1.8} o={caps} />;
      })}
    </svg>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fire = wf('hook', 'fire');
  const nothing = wf('hook', 'nothing');
  const hot = wf('hook', 'hot');
  const cam = mixCam(f, [0, nothing, d], [[640, 560, 1.55, 540, 860], [690, 600, 2.1, 540, 860], [700, 620, 2.3, 540, 860]]);
  const fake = lerp(f, [hot - 4, hot + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}>
        <Head f={f} chili={1} flames={lerp(f, [0, 6], [0.8, 1])} fake={fake} nerve={0.8} sig={lerp(f, [0, fire + 6], [0.35, 1])} />
      </Focus>
      <Stamp text="FIRE?" at={fire - 4} color={C.fire} x={80} y={160} rot={-6} size={64} out={hot - 4} />
      <Hud label="MOUTH TEMPERATURE" value="NOT HOT" x={80} y={150} color={C.cyan} delay={hot - 2} size={66} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const taste = wf('gap', 'taste');
  const buds = wf('gap', 'buds');
  const cant = wf('gap', "can't");
  const z = lerp(f, [0, taste], [0, 1], inOut);
  const cam = mixCam(f, [0, taste], [[700, 620, 2.3, 540, 860], [720, 630, 9, 540, 860]]);
  const tis = lerp(f, [taste - 10, taste + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <AbsoluteFill style={{opacity: 1 - tis}}>
        <Focus {...cam}><Head f={f} chili={1} flames={1} fake={1} nerve={0.6} /></Focus>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: tis, scale: String(lerp(f, [taste - 10, d], [1.0, 1.08])), transformOrigin: '50% 40%'}}>
        <Tissue f={f} buds={1} budX={lerp(f, [cant - 2, cant + 6], [0, 1])} endings={0} />
      </AbsoluteFill>
      <Stamp text="SPICY = TASTE?" at={6} color={C.fire} x={80} y={160} rot={-4} size={58} out={taste + 6} />
      <Hud label="TONGUE SURFACE" value="TASTE BUDS" x={80} y={150} color={C.mint} delay={buds - 6} size={62} out={cant + 4} />
      <Stamp text="NO SPICE SIGNAL" at={cant} color={C.coral} x={80} y={160} rot={-3} size={58} />
      <Vignette strength={0.55} />
      <div style={{opacity: z * 0}} />
    </AbsoluteFill>
  );
};

const Nerve: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pain = wf('nerve', 'pain');
  const gate = wf('nerve', 'gate');
  const trp = wf('nerve', 'TRPV1');
  const grow = lerp(f, [pain, pain + 30], [0, 1]);
  const zoom = lerp(f, [gate - 6, d], [1, 2.3], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.nerve} />
      <AbsoluteFill style={{scale: String(zoom), transformOrigin: `394px ${ENDINGS[2].top - 18}px`}}>
        <Tissue f={f} buds={lerp(f, [0, 20], [1, 0.35])} endings={grow} gate={lerp(f, [gate - 4, gate + 6], [0, 1])} />
      </AbsoluteFill>
      <Hud label="UNDER THE SURFACE" value="PAIN NERVES" x={80} y={150} color={C.nerve} delay={pain + 2} size={64} out={gate - 6} />
      <Hud label="A TINY GATE" value="TRPV1" x={80} y={150} color={C.cyan} delay={trp - 4} size={84} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Heat: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const opens = wf('heat', 'opens');
  const scald = wf('heat', 'Scalding');
  const burn = wf('heat', 'burn');
  const open = lerp(f, [opens + 2, opens + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.12, 1.0], inOut))}}>
        <Membrane f={f} open={open} heat={lerp(f, [0, 10], [0.4, 1])} ions={lerp(f, [opens + 8, opens + 18], [0, 1])} glow={open > 0.5 ? C.coral : C.cyan} />
      </AbsoluteFill>
      <Hud label="TRPV1 OPENS AT" value="≈ 43 °C" x={80} y={150} color={C.coral} delay={opens - 4} size={84} />
      <Stamp text="SCALDING HEAT" at={scald} color={C.fire} x={520} y={175} rot={4} size={46} out={burn - 4} />
      <Stamp text="SIGNAL: BURN" at={burn - 1} color={C.coral} x={520} y={175} rot={4} size={50} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const caps = wf('reveal', 'Capsaicin');
  const forces = wf('reveal', 'forces');
  const open = wf('reveal', 'open');
  const body = wf('reveal', 'body');
  const dock = lerp(f, [caps, forces + 6], [0, 1], inOut);
  const o = Math.min(1, lerp(f, [forces, open - 2], [0, 0.55]) + lerp(f, [open - 2, open + 4], [0, 0.45]) + (f > forces && f < open ? 0.06 * Math.sin(f / 1.6) : 0));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.fire} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.0, 1.1], inOut))}}>
        <Membrane f={f} open={o} heat={0} caps={lerp(f, [caps - 6, caps + 4], [0, 1])} dock={dock} ions={lerp(f, [open, open + 10], [0, 1])} glow={o > 0.15 ? C.coral : C.cyan} />
      </AbsoluteFill>
      <Hud label="THE MOLECULE IN CHILI" value="CAPSAICIN" x={80} y={150} color={C.fire} delay={caps - 2} size={78} out={body - 8} />
      <Stamp text="FROM CHILI" at={wf('reveal', 'chili') - 2} color={C.chili} x={560} y={430} rot={5} size={48} out={open - 4} />
      <Stamp text="FORCED OPEN" at={open - 2} color={C.coral} x={560} y={430} rot={5} size={48} out={body - 6} />
      <Hud label="NO HEAT NEEDED" value="BODY TEMPERATURE" x={80} y={150} color={C.mint} delay={body - 4} size={60} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Alarm: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const brain = wf('alarm', 'brain');
  const alarm = wf('alarm', 'alarm');
  const no = wf('alarm', 'no');
  const cam = mixCam(f, [0, brain + 6, d], [[690, 640, 3.2, 540, 900], [560, 520, 1.5, 540, 820], [560, 520, 1.55, 540, 820]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}>
        <Head f={f} chili={1} flames={1} fake={lerp(f, [no - 4, no + 4], [0, 1])} nerve={1} sig={lerp(f, [0, brain + 4], [0, 1])} alarm={lerp(f, [alarm - 6, alarm + 2], [0, 1])} brainHot={lerp(f, [alarm - 6, alarm], [0, 1])} />
      </Focus>
      <Stamp text="FIRE ALARM" at={alarm - 4} color={C.coral} x={80} y={160} rot={-5} size={62} />
      <Stamp text="NO FIRE" at={no - 1} color={C.cyan} x={600} y={360} rot={5} size={58} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const React_: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hot = wf('react', 'hot');
  const nose = wf('react', 'nose');
  const run = wf('react', 'run');
  const cam = mixCam(f, [0, nose - 4, d], [[560, 520, 1.55, 540, 820], [740, 540, 2.3, 540, 860], [760, 560, 2.6, 540, 880]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.fire} />
      <Focus {...cam}>
        <Head f={f} chili={1} flames={0.7} fake={1} nerve={0.7} heat={lerp(f, [hot - 12, hot], [0, 1])} drip={lerp(f, [nose, run + 10], [0, 1])} />
      </Focus>
      <Hud label="YOUR BODY REACTS" value="AS IF IT'S HOT" x={80} y={150} color={C.fire} delay={6} size={64} out={nose - 6} />
      <Hud label="NERVE REFLEX" value="RUNNY NOSE" x={80} y={150} color={C.cyan} delay={nose - 2} size={64} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Eyes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const eyes = wf('eyes', 'eyes');
  const fingers = wf('eyes', 'fingers');
  const burn = wf('eyes', 'burn');
  const hot = lerp(f, [burn - 6, burn + 2], [0, 1]);
  const fx = lerp(f, [fingers - 14, burn], [1180, 760], inOut);
  const fy = lerp(f, [fingers - 14, burn], [1180, 900], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.18, 1.0], inOut)), transformOrigin: '50% 45%'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <filter id="eglow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <radialGradient id="iris" cx="50%" cy="50%"><stop offset="0%" stopColor="#0b2a3a" /><stop offset="55%" stopColor="#1f8fae" /><stop offset="100%" stopColor="#0b3a4f" /></radialGradient>
            <clipPath id="eclip"><path d="M180 860 Q540 560 900 860 Q540 1110 180 860 Z" /></clipPath>
          </defs>
          {/* lids + eyeball */}
          <path d="M150 860 Q540 520 930 860" stroke={C.cyan} strokeOpacity={0.5} strokeWidth={6} fill="none" />
          <path d="M180 860 Q540 560 900 860 Q540 1110 180 860 Z" fill="#e9f6ff" fillOpacity={0.9} stroke={hot > 0.3 ? C.coral : '#cfe8ff'} strokeWidth={6} />
          <g clipPath="url(#eclip)">
            <ellipse cx={540} cy={850} rx={330} ry={260} fill={C.coral} opacity={hot * 0.22} />
            <circle cx={540} cy={850} r={150} fill="url(#iris)" />
            <circle cx={540} cy={850} r={62} fill="#02070d" />
            <circle cx={590} cy={800} r={22} fill="#fff" opacity={0.85} />
            {/* corneal nerve endings with gates */}
            {new Array(9).fill(0).map((_, i) => {
              const a = -0.9 + i * 0.22;
              const x = 540 + Math.cos(a - Math.PI / 2) * 180, y = 850 + Math.sin(a - Math.PI / 2) * 150 + 60;
              const on = lerp(f, [eyes - 10 + i, eyes + i], [0, 1]);
              return <g key={i} opacity={on}><path d={`M${x} ${y} l${-14 + i * 3} -34 l12 -20`} stroke={hot > 0.2 ? C.coral : C.nerve} strokeWidth={5} fill="none" strokeLinecap="round" filter={hot > 0.2 ? 'url(#eglow)' : undefined} /><circle cx={x + (-14 + i * 3) + 12} cy={y - 54} r={9} fill="none" stroke={C.cyan} strokeWidth={4} /></g>;
            })}
          </g>
          {/* tear welling */}
          <path d={`M230 880 Q380 ${900 + hot * 30} 540 ${925 + hot * 30}`} stroke="#bff3ff" strokeWidth={8 + hot * 6} fill="none" opacity={hot * 0.9} strokeLinecap="round" />
          {/* fingertip with chili dust */}
          <g transform={`translate(${fx} ${fy}) rotate(-28)`}>
            <path d="M0 0 Q-60 -6 -80 40 Q-90 120 -40 260 L120 260 Q130 120 90 30 Q60 -8 0 0 Z" fill="#d79a86" stroke="#ffcdb8" strokeWidth={4} />
            <path d="M-50 40 Q0 20 60 40" stroke="#b9786a" strokeWidth={4} fill="none" />
            {new Array(14).fill(0).map((_, i) => <circle key={i} cx={-50 + random('dx' + i) * 120} cy={-2 + random('dy' + i) * 40} r={4 + random('dr' + i) * 4} fill={C.chili} />)}
          </g>
        </svg>
      </AbsoluteFill>
      <Hud label="SAME GATE" value="IN YOUR EYES" x={80} y={150} color={C.cyan} delay={eyes - 6} size={66} out={fingers - 4} />
      <Stamp text="CHILI FINGERS" at={fingers - 2} color={C.chili} x={80} y={160} rot={-4} size={56} out={burn - 2} />
      <Stamp text="BURN" at={burn - 1} color={C.coral} x={80} y={160} rot={-4} size={72} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sci = wf('payoff', 'scientists');
  const sensor = wf('payoff', 'sensor');
  const nobel = wf('payoff', 'Nobel');
  const shrink = lerp(f, [sensor - 4, nobel], [1, 0.55], inOut);
  const medal = lerp(f, [nobel - 6, nobel + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.gold} />
      <AbsoluteFill style={{scale: String(shrink), transformOrigin: '50% 47%'}}>
        <Membrane f={f} open={0.9} caps={1} dock={1} ions={0.8} glow={C.coral} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={540} cy={890} r={360 + Math.sin(f / 8) * 6} fill="none" stroke={C.gold} strokeWidth={6} opacity={medal} strokeDasharray="14 10" />
        <g opacity={medal} transform={`translate(800 560) scale(${lerp(f, [nobel - 6, nobel + 8], [2.0, 1.3])})`}>
          <circle r={118} fill="#3a2a08" stroke={C.gold} strokeWidth={10} />
          <circle r={96} fill="none" stroke={C.gold} strokeOpacity={0.6} strokeWidth={3} strokeDasharray="6 8" />
          <text y={-14} textAnchor="middle" fill={C.gold} fontFamily={sora} fontWeight={800} fontSize={40}>NOBEL</text>
          <text y={40} textAnchor="middle" fill={C.gold} fontFamily={sora} fontWeight={800} fontSize={50}>2021</text>
        </g>
      </svg>
      <Hud label="CHASING THE TRICK" value="FOUND THE BODY'S" x={80} y={150} color="#fff" delay={sci - 6} size={56} out={nobel - 8} />
      <Hud label="" value="HEAT SENSOR" x={80} y={300} color={C.coral} delay={sensor - 4} size={72} out={nobel - 8} />
      <Hud label="DISCOVERY OF TRPV1" value="NOBEL PRIZE 2021" x={80} y={160} color={C.gold} delay={nobel - 4} size={72} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1300, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', opacity: lerp(f, [4, 14], [0, 1]), textShadow: '0 2px 8px #000'}}>Burning that won't settle? Talk to a doctor.</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const burning = wf('loop', 'burning');
  const fooled = wf('loop', 'fooled');
  const cam = mixCam(f, [0, 18, d], [[560, 520, 1.3, 540, 840], [640, 560, 1.55, 540, 860], [645, 562, 1.57, 540, 860]]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.cyan} />
      <Focus {...cam}>
        <Head f={f} chili={1} flames={1} fake={lerp(f, [fooled - 10, fooled], [0.3, 1])} nerve={0.8} sig={1} />
      </Focus>
      <Stamp text="NOTHING IS BURNING" at={burning - 4} color={C.cyan} x={80} y={160} rot={-4} size={54} out={fooled - 4} />
      <Stamp text="NERVES FOOLED" at={fooled - 2} color={C.coral} x={80} y={160} rot={-4} size={62} />
      <Particles n={24} color={C.fire} seed="lp" speed={0.6} size={[3, 7]} opacity={0.5} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

export const SpicyVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, gap: Gap, nerve: Nerve, heat: Heat, reveal: Reveal, alarm: Alarm, react: React_, eyes: Eyes, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['fire', 'hot', 'spicy', 'taste', 'pain', 'nerves', 'gate', 'trpv1', 'burn', 'capsaicin', 'open', 'alarm', 'nose', 'eyes', 'nobel', 'burning', 'fooled', 'scalding', 'sensor']} emphColor={C.fire}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const spicyFrames = Math.ceil(timing.duration * FPS);
