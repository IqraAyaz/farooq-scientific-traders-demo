import { useId } from 'react';

/*  Original vector studio-illustrations of laboratory glassware and instruments.
    They stand in for photography until real product photos are added (see data/imagery.js).
    They are drawings, not photographs of stock the business holds. */

export const themes = {
  dark:     { stroke: '#CDEFEA', glass: 'rgba(205,239,234,0.10)', shine: 'rgba(255,255,255,0.62)', liquid: '#2A9D8F', top: '#CDEFEA', solid: 'rgba(205,239,234,0.22)', shadow: 'rgba(0,0,0,0.28)' },
  light:    { stroke: '#0F4C5C', glass: 'rgba(255,255,255,0.55)', shine: 'rgba(255,255,255,0.95)', liquid: '#2A9D8F', top: '#CDEFEA', solid: 'rgba(15,76,92,0.14)', shadow: 'rgba(15,76,92,0.18)' },
  onAccent: { stroke: '#082F39', glass: 'rgba(255,255,255,0.28)', shine: 'rgba(255,255,255,0.85)', liquid: '#0F4C5C', top: '#CDEFEA', solid: 'rgba(8,47,57,0.16)', shadow: 'rgba(8,47,57,0.25)' },
};

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');
const SW = 2.5;

function Vessel({ d, y, t }) {
  const id = uid();
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={t.glass} />
      {y != null && (
        <g clipPath={`url(#${id})`}>
          <path d={`M0 ${y + 4} Q25 ${y - 3} 50 ${y + 4} T100 ${y + 4} T150 ${y + 4} T200 ${y + 4} V230 H0 Z`} fill={t.liquid} opacity="0.9" />
          <path d={`M0 ${y + 4} Q25 ${y - 3} 50 ${y + 4} T100 ${y + 4} T150 ${y + 4} T200 ${y + 4}`} fill="none" stroke={t.top} strokeWidth="1.5" opacity="0.85" />
        </g>
      )}
      <path d={d} fill="none" stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}
const Shine = ({ d, t, w = 3 }) => <path d={d} fill="none" stroke={t.shine} strokeWidth={w} strokeLinecap="round" />;
const Line = ({ d, t, w = SW, fill = 'none' }) => <path d={d} fill={fill} stroke={t.stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Foot = ({ cx = 100, cy = 166, rx = 54, t }) => <ellipse cx={cx} cy={cy} rx={rx} ry="5" fill={t.shadow} />;
function Ticks({ x, y0, y1, n, len = 10, t, long = 5, dir = 1 }) {
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const y = y0 + ((y1 - y0) * i) / n;
    out.push(<line key={i} x1={x} x2={x + dir * (i % long === 0 ? len : len * 0.55)} y1={y} y2={y} />);
  }
  return <g stroke={t.stroke} strokeWidth="1.6" strokeLinecap="round" opacity="0.8">{out}</g>;
}

export function Beaker({ t = themes.dark }) {
  return (<g>
    <Foot t={t} />
    <Vessel t={t} y={98} d="M62 48 H138 V152 Q138 162 128 162 H72 Q62 162 62 152 Z" />
    <Line t={t} d="M57 48 H143" />
    <Ticks t={t} x={138} y0={62} y1={146} n={8} dir={-1} len={14} long={2} />
    <Shine t={t} d="M74 62 V138" />
  </g>);
}
export function Flask({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={62} />
    <Vessel t={t} y={118} d="M88 28 H112 V80 L154 148 Q160 162 146 162 H54 Q40 162 46 148 L88 80 Z" />
    <Line t={t} d="M84 28 H116" />
    <Line t={t} d="M82 128 H118 V142 H82 Z" w={1.4} />
    <Shine t={t} d="M96 38 V74" />
    <Shine t={t} d="M60 148 L76 118" w={2.5} />
  </g>);
}
export function Volumetric({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={46} />
    <Vessel t={t} y={132} d="M92 34 V84 A42 42 0 1 0 108 84 V34 Z" />
    <rect x="87" y="18" width="26" height="18" rx="3" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <Line t={t} d="M91 58 H109" w={1.8} />
    <Shine t={t} d="M96 40 V78" />
    <Shine t={t} d="M70 122 Q72 106 86 98" w={2.5} />
  </g>);
}
export function Cylinder({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={40} cy={174} />
    <Vessel t={t} y={88} d="M80 30 V158 Q80 164 86 164 H114 Q120 164 120 158 V30 Z" />
    <path d="M66 172 Q66 164 80 164 H120 Q134 164 134 172 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <Line t={t} d="M76 30 H124" />
    <Ticks t={t} x={120} y0={44} y1={154} n={22} dir={-1} len={14} long={2} />
    <Shine t={t} d="M89 42 V150" />
  </g>);
}
export function Burette({ t = themes.dark }) {
  return (<g>
    <Vessel t={t} y={62} d="M94 14 V128 L98 150 H102 L106 128 V14 Z" />
    <rect x="86" y="122" width="28" height="9" rx="2" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <Line t={t} d="M114 126 H134" />
    <circle cx="136" cy="126" r="4.5" fill={t.solid} stroke={t.stroke} strokeWidth="2" />
    <Ticks t={t} x={94} y0={24} y1={116} n={23} dir={-1} len={10} long={5} />
    <Shine t={t} d="M101 22 V110" w={2} />
  </g>);
}
export function Pipette({ t = themes.dark }) {
  return (<g>
    <rect x="95" y="9" width="10" height="6" rx="2" fill={t.solid} stroke={t.stroke} strokeWidth="2" />
    <Vessel t={t} y={78} d="M97 15 H103 V140 L100.7 174 H99.3 L97 140 Z" />
    <Ticks t={t} x={97} y0={32} y1={132} n={25} dir={-1} len={8} long={5} />
    <Shine t={t} d="M101 24 V120" w={1.6} />
  </g>);
}
const BLUE = '#2E7BD6';
const AMBER = { glass: 'rgba(176,102,26,0.55)', liquid: '#7A3E0C', top: '#E9B872' };

/** Three test tubes in a rack. rim: a flared lip, cap: a blue screw cap, neither: a plain open tube. */
function TubeSet({ t = themes.dark, rim = false, cap = false }) {
  const tubes = [[58, 104], [91, 90], [124, 116]];
  return (<g>
    <Foot t={t} rx={62} cy={170} />
    {tubes.map(([x, y], i) => (
      <g key={x}>
        <Vessel t={t} y={y} d={`M${x} 46 V146 A9 9 0 0 0 ${x + 18} 146 V46 Z`} />
        {rim && <rect x={x - 4} y="43" width="26" height="6" rx="3" fill={t.solid} stroke={t.stroke} strokeWidth="2.2" />}
        {cap && (<g>
          <rect x={x - 2} y="34" width="22" height="16" rx="3" fill={BLUE} stroke={t.stroke} strokeWidth="2" />
          <path d={`M${x + 3} 38 V46 M${x + 9} 38 V46 M${x + 15} 38 V46`} stroke={t.shine} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>)}
        <Shine t={t} d={`M${x + 5} 56 V${120 - i * 6}`} w={2.2} />
      </g>
    ))}
    <path d="M42 108 H158 V118 H42 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <Line t={t} d="M50 118 V168 M150 118 V168" />
  </g>);
}
export const Tubes = (p) => <TubeSet rim {...p} />;
export const PlainTubes = (p) => <TubeSet {...p} />;
export const CapTubes = (p) => <TubeSet cap {...p} />;

/** Square media bottle with a blue screw cap and a pouring ring. */
export function MediaBottle({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={50} />
    <Vessel t={t} y={110} d="M84 46 V56 Q84 63 70 67 Q58 71 58 84 V152 Q58 162 68 162 H132 Q142 162 142 152 V84 Q142 71 130 67 Q116 63 116 56 V46 Z" />
    <rect x="79" y="46" width="42" height="6" rx="2" fill={t.solid} stroke={t.stroke} strokeWidth="2" />
    <rect x="80" y="20" width="40" height="27" rx="4" fill={BLUE} stroke={t.stroke} strokeWidth={SW} />
    <path d="M88 26 V42 M94 26 V42 M100 26 V42 M106 26 V42 M112 26 V42" stroke={t.shine} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <rect x="68" y="96" width="24" height="38" rx="2" fill={t.shine} opacity="0.55" />
    <Ticks t={t} x={142} y0={80} y1={150} n={7} dir={-1} len={14} long={2} />
    <Shine t={t} d="M66 90 V148" />
  </g>);
}

/** Narrow-mouth reagent bottle with a glass stopper. amber: brown glass. */
function ReagentBottle({ t = themes.dark, amber = false }) {
  const g = amber ? { ...t, ...AMBER } : t;
  return (<g>
    <Foot t={t} rx={50} />
    <Vessel t={g} y={118} d="M91 56 V70 Q91 76 80 82 Q62 90 62 106 V152 Q62 162 72 162 H128 Q138 162 138 152 V106 Q138 90 120 82 Q109 76 109 70 V56 Z" />
    <Line t={t} d="M86 56 H114" />
    <path d="M94 56 V42 H106 V56" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M86 42 H114 Q114 28 100 26 Q86 28 86 42 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="76" y="108" width="48" height="30" rx="2" fill={t.shine} opacity={amber ? 0.8 : 0.55} />
    <Shine t={t} d="M70 104 V146" />
  </g>);
}
export const ReagentClear = (p) => <ReagentBottle {...p} />;
export const ReagentAmber = (p) => <ReagentBottle amber {...p} />;

/** Iodine flask: conical flask with a flared lip and a long glass stopper. */
export function IodineFlask({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={62} />
    <Vessel t={t} y={126} d="M89 52 V86 L154 148 Q160 162 146 162 H54 Q40 162 46 148 L111 86 V52 Z" />
    <path d="M74 36 L88 52 H112 L126 36 Z" fill={t.glass} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M96 22 V62 L100 74 L104 62 V22" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx="100" cy="16" r="8" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <Line t={t} d="M82 130 H118 V146 H82 Z" w={1.4} />
    <Shine t={t} d="M60 148 L78 120" w={2.5} />
  </g>);
}

/** Separating funnel: pear-shaped body, glass stopper and a stopcock above a short stem. */
export function SeparatingFunnel({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={40} cy={176} />
    <Vessel t={t} y={100} d="M92 40 V52 Q60 66 64 100 Q68 122 94 138 V144 H106 V138 Q132 122 136 100 Q140 66 108 52 V40 Z" />
    <Line t={t} d="M88 40 H112" />
    <path d="M90 40 L94 24 H106 L110 40 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx="100" cy="17" r="7" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <rect x="88" y="144" width="24" height="12" rx="3" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <Line t={t} d="M112 150 H136" w={4} />
    <circle cx="142" cy="150" r="6" fill={BLUE} stroke={t.stroke} strokeWidth="2" />
    <Vessel t={t} d="M96 156 V174 L100 182 L104 174 V156 Z" />
    <Shine t={t} d="M74 90 Q74 76 88 66" w={2.5} />
  </g>);
}

/** Desiccator: ground-rim glass lid with a knob, over a base holding a porcelain plate. */
export function Desiccator({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={68} cy={166} />
    <Vessel t={t} d="M52 112 Q52 60 100 58 Q148 60 148 112 Z" />
    <path d="M94 58 V44 Q94 38 100 38 Q106 38 106 44 V58" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="40" y="112" width="120" height="11" rx="3" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <Vessel t={t} d="M46 123 V146 Q46 162 64 162 H136 Q154 162 154 146 V123 Z" />
    <rect x="56" y="136" width="88" height="6" rx="2" fill={t.solid} stroke={t.stroke} strokeWidth="2" />
    <path d="M62 142 V156 M138 142 V156" stroke={t.stroke} strokeWidth="2" strokeLinecap="round" />
    <Shine t={t} d="M66 100 Q68 80 86 70" w={2.5} />
  </g>);
}

/** A neat stack of three plain glass microscope slides, each with a frosted end. */
export function Slides({ t = themes.dark }) {
  return (<g>
    <ellipse cx="100" cy="158" rx="76" ry="6" fill={t.shadow} />
    {[[0, 112, 'M30 112 H140'], [1, 88, ''], [2, 64, '']].map(([i, y]) => (
      <g key={i} transform={`translate(${(i - 1) * 8} 0)`}>
        <path d={`M34 ${y + 24} H166 V${y + 34} H34 Z`} fill={t.solid} stroke={t.stroke} strokeWidth="2" strokeLinejoin="round" />
        <rect x="34" y={y} width="132" height="24" rx="2" fill={t.glass} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
        <rect x="34" y={y} width="30" height="24" rx="2" fill={t.solid} />
        <path d={`M74 ${y + 7} H150`} stroke={t.shine} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ))}
  </g>);
}

export function Petri({ t = themes.dark }) {
  return (<g>
    <ellipse cx="100" cy="152" rx="62" ry="8" fill={t.shadow} />
    <path d="M42 118 V140 A58 16 0 0 0 158 140 V118" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
    <ellipse cx="100" cy="118" rx="58" ry="16" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
    <ellipse cx="100" cy="120" rx="49" ry="12" fill={t.liquid} opacity="0.75" />
    <ellipse cx="100" cy="120" rx="49" ry="12" fill="none" stroke={t.top} strokeWidth="1.4" opacity="0.8" />
    <g transform="rotate(-7 100 66) translate(0 -8)">
      <path d="M42 66 V80 A58 16 0 0 0 158 80 V66" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
      <ellipse cx="100" cy="66" rx="58" ry="16" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
      <Shine t={t} d="M64 62 Q82 56 104 57" w={2.5} />
    </g>
    <Shine t={t} d="M50 128 V138" w={2.5} />
  </g>);
}
export function Microscope({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={62} cy={170} />
    <path d="M56 168 H144 Q150 168 150 162 V156 H50 V162 Q50 168 56 168Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M110 156 C152 150 150 100 120 66 L106 78 C128 102 128 134 98 144 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <g transform="rotate(-14 100 70)">
      <rect x="88" y="30" width="24" height="62" rx="4" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
      <rect x="92" y="14" width="16" height="16" rx="3" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
      <rect x="94" y="92" width="12" height="16" rx="2" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
      <Shine t={t} d="M93 40 V84" w={2.2} />
    </g>
    <rect x="66" y="128" width="72" height="7" rx="2" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <rect x="86" y="123" width="30" height="5" rx="1" fill={t.liquid} opacity="0.85" />
    <circle cx="76" cy="150" r="4" fill={t.top} opacity="0.8" />
  </g>);
}
export function Balance({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={66} cy={170} />
    <path d="M32 138 H168 V160 Q168 168 160 168 H40 Q32 168 32 160 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="40" y="52" width="92" height="86" rx="4" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
    <ellipse cx="86" cy="106" rx="34" ry="7" fill={t.solid} stroke={t.stroke} strokeWidth={SW} />
    <Line t={t} d="M86 113 V138" />
    <rect x="138" y="146" width="22" height="12" rx="2" fill={t.liquid} opacity="0.9" />
    <Line t={t} d="M143 152 H155" w={1.6} />
    <circle cx="120" cy="152" r="4" fill="none" stroke={t.stroke} strokeWidth="2" />
    <Shine t={t} d="M50 62 V120" />
  </g>);
}
export function Hotplate({ t = themes.dark }) {
  return (<g>
    <Foot t={t} rx={72} cy={172} />
    <path d="M30 140 H170 V162 Q170 170 162 170 H38 Q30 170 30 162 Z" fill={t.solid} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <ellipse cx="100" cy="140" rx="70" ry="9" fill={t.glass} stroke={t.stroke} strokeWidth={SW} />
    <circle cx="152" cy="156" r="6" fill={t.glass} stroke={t.stroke} strokeWidth="2" />
    <Line t={t} d="M152 152 V156" w={2} />
    <Vessel t={t} y={98} d="M72 76 H128 V132 Q128 138 122 138 H78 Q72 138 72 132 Z" />
    <rect x="88" y="130" width="24" height="5" rx="2.5" fill={t.top} opacity="0.9" />
    <Shine t={t} d="M80 86 V124" />
  </g>);
}
export function Goggles({ t = themes.dark }) {
  const d = 'M30 100 Q30 78 56 78 H80 Q96 78 100 88 Q104 78 120 78 H144 Q170 78 170 100 Q170 124 144 124 H122 Q106 124 100 112 Q94 124 78 124 H56 Q30 124 30 100Z';
  return (<g>
    <ellipse cx="100" cy="140" rx="64" ry="5" fill={t.shadow} />
    <Line t={t} d="M30 98 H10 M170 98 H190" w={5} />
    <path d={d} fill={t.glass} stroke={t.stroke} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M38 100 Q38 86 56 86 H78 Q90 86 94 94 Q96 100 92 106 Q88 116 76 116 H56 Q38 116 38 100Z" fill={t.liquid} opacity="0.35" />
    <path d="M162 100 Q162 86 144 86 H122 Q110 86 106 94 Q104 100 108 106 Q112 116 124 116 H144 Q162 116 162 100Z" fill={t.liquid} opacity="0.35" />
    <Shine t={t} d="M50 92 Q60 88 74 89" w={2.5} />
    <Shine t={t} d="M126 89 Q138 88 148 92" w={2.5} />
    <g fill={t.stroke}><circle cx="62" cy="76" r="1.4" /><circle cx="72" cy="76" r="1.4" /><circle cx="128" cy="76" r="1.4" /><circle cx="138" cy="76" r="1.4" /></g>
  </g>);
}

// Keyed by product id (see data/products.js). Products without an entry fall back to their category's picture.
const PARTS = {
  beaker: Beaker, 'conical-flask': Flask, 'media-bottle': MediaBottle, 'measuring-cylinder': Cylinder, 'petri-dish': Petri,
  'test-tube': PlainTubes, 'test-tube-rim': Tubes, 'test-tube-screw-cap': CapTubes, desiccator: Desiccator,
  'reagent-bottle-clear': ReagentClear, 'reagent-bottle-amber': ReagentAmber, 'iodine-flask': IodineFlask,
  'separating-funnel': SeparatingFunnel, 'microscope-slides': Slides,
  'volumetric-flask': Volumetric, burette: Burette, 'graduated-pipette': Pipette,
  'analytical-balance': Balance, 'binocular-microscope': Microscope, 'hotplate-stirrer': Hotplate, 'safety-goggles': Goggles,
};
const CATEGORY_FALLBACK = { 'laboratory-glassware': Flask, 'quick-fit': Flask, equipment: Microscope, 'custom-glassware': Volumetric };

/** One product, square studio composition. */
export function ProductArt({ product, tone = 'light', className = '' }) {
  const t = themes[tone] || themes.light;
  const Part = PARTS[product?.id] || CATEGORY_FALLBACK[product?.category] || Flask;
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`Illustration of ${product?.name || 'laboratory glassware'}`} preserveAspectRatio="xMidYMid meet">
      <Part t={t} />
    </svg>
  );
}

const At = ({ x, y, s, children }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;

/** Category scene, 4:3 composition. */
export function CategoryArt({ id, tone = 'dark', className = '' }) {
  const t = themes[tone] || themes.dark;
  let body;
  switch (id) {
    case 'laboratory-glassware': body = (<><At x={20} y={8} s={1.45}><Flask t={t} /></At><At x={170} y={52} s={1.2}><Beaker t={t} /></At></>); break;
    case 'custom-glassware': body = (<><At x={-48} y={22} s={1.35}><Cylinder t={t} /></At><At x={36} y={4} s={1.45}><Burette t={t} /></At><At x={118} y={60} s={1.25}><Volumetric t={t} /></At><At x={215} y={14} s={1.4}><Pipette t={t} /></At></>); break;
    case 'equipment': body = (<><At x={-20} y={4} s={1.5}><Microscope t={t} /></At><At x={160} y={44} s={1.3}><Balance t={t} /></At></>); break;
    // Categories added in the admin panel: neutral glassware until a photo is uploaded.
    default: body = (<><At x={40} y={8} s={1.45}><Volumetric t={t} /></At><At x={180} y={52} s={1.2}><Beaker t={t} /></At></>);
  }
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">{body}</svg>
  );
}

/** Hero studio scene: glassware on a bench under a soft light, deep teal backdrop. */
export function HeroScene({ className = '' }) {
  const t = themes.dark;
  // Flat drafting sheet: one ground colour, a faint square grid, a bench line. No light beams or washes.
  return (
    <svg viewBox="0 0 520 640" className={className} role="img" aria-label="Illustration of a laboratory flask, beaker and measuring cylinder on a bench" preserveAspectRatio="xMidYMid slice">
      <rect width="520" height="640" fill="#082F39" />
      <g opacity="0.08" stroke="#CDEFEA" strokeWidth="1">
        {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="500" />)}
        {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 40} x2="520" y2={i * 40} />)}
      </g>
      <rect y="500" width="520" height="140" fill="#06242C" />
      <line x1="0" x2="520" y1="500" y2="500" stroke="#CDEFEA" strokeOpacity="0.35" />
      <At x={200} y={135} s={2.1}><Cylinder t={t} /></At>
      <At x={-40} y={160} s={2.1}><Flask t={t} /></At>
      <At x={140} y={257} s={1.5}><Beaker t={t} /></At>
      <At x={305} y={403} s={0.9}><Petri t={t} /></At>
    </svg>
  );
}
