import type { ComponentType, ReactNode } from "react";

// Interim line illustrations for The Village Illustrated, drawn for ASEB Society. Lines use
// currentColor, so each drawing works on light and dark sections. Accents use the site's colour
// tokens, never fixed values. Commissioned artwork can replace any drawing by slug.

const signal = "var(--color-signal)";
const umber = "var(--color-umber)";
const sand = "var(--color-sand)";
const teal = "var(--color-teal)";

type FigureProps = { x: number; y: number; s?: number; arms?: "down" | "up" | "ears" | "forward"; children?: ReactNode; fill?: string };

// A simple standing person. (x, y) is the top of the head. Types, never real people.
function Person({ x, y, s = 1, arms = "down", children, fill = "none" }: FigureProps) {
  const head = 7 * s;
  const neck = y + head * 2;
  const hip = neck + 26 * s;
  const armPath = {
    down: `M${x - 9 * s} ${neck + 6 * s} L${x - 13 * s} ${neck + 22 * s} M${x + 9 * s} ${neck + 6 * s} L${x + 13 * s} ${neck + 22 * s}`,
    up: `M${x - 8 * s} ${neck + 5 * s} L${x - 16 * s} ${neck - 12 * s} M${x + 8 * s} ${neck + 5 * s} L${x + 16 * s} ${neck - 12 * s}`,
    ears: `M${x - 8 * s} ${neck + 5 * s} Q${x - 18 * s} ${neck - 2 * s} ${x - 8 * s} ${y + head} M${x + 8 * s} ${neck + 5 * s} Q${x + 18 * s} ${neck - 2 * s} ${x + 8 * s} ${y + head}`,
    forward: `M${x - 8 * s} ${neck + 6 * s} L${x - 18 * s} ${neck + 14 * s} M${x + 8 * s} ${neck + 6 * s} L${x + 18 * s} ${neck + 14 * s}`,
  }[arms];
  return (
    <g stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={x} cy={y + head} r={head} fill={fill} />
      <path d={`M${x - 9 * s} ${neck + 3 * s} Q${x} ${neck - 3 * s} ${x + 9 * s} ${neck + 3 * s} L${x + 7 * s} ${hip} L${x - 7 * s} ${hip} Z`} fill={fill} />
      <path d={`M${x - 4 * s} ${hip} L${x - 5 * s} ${hip + 22 * s} M${x + 4 * s} ${hip} L${x + 5 * s} ${hip + 22 * s}`} />
      <path d={armPath} fill="none" />
      {children}
    </g>
  );
}

function Note({ x, y, color, flip = false }: { x: number; y: number; color: string; flip?: boolean }) {
  return (
    <g stroke={color} fill={color} strokeWidth={1.6} transform={flip ? `rotate(-18 ${x} ${y})` : `rotate(14 ${x} ${y})`}>
      <ellipse cx={x} cy={y} rx={3.6} ry={2.6} />
      <path d={`M${x + 3.2} ${y} L${x + 3.2} ${y - 13} L${x + 9} ${y - 10}`} fill="none" />
    </g>
  );
}

export function SameSeedsDifferentSoil() {
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* One sun for both */}
      <circle cx="200" cy="42" r="16" fill={signal} stroke="none" opacity="0.9" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r1 = 22, r2 = 30, rad = (a * Math.PI) / 180;
        return <path key={a} d={`M${200 + r1 * Math.cos(rad)} ${42 + r1 * Math.sin(rad)} L${200 + r2 * Math.cos(rad)} ${42 + r2 * Math.sin(rad)}`} stroke={signal} />;
      })}
      {/* Rich soil */}
      <rect x="20" y="200" width="170" height="40" rx="2" fill={umber} stroke="none" opacity="0.85" />
      {[[40, 212], [70, 224], [100, 210], [128, 228], [160, 216], [55, 232], [150, 234]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill={sand} stroke="none" />)}
      {/* A small fence and water */}
      <path d="M30 200 L30 176 M44 200 L44 176 M58 200 L58 176 M26 184 L62 184" />
      {[[86, 150], [96, 138], [78, 132]].map(([cx, cy]) => <path key={`${cx}-${cy}`} d={`M${cx} ${cy} q3 6 0 8 q-3 -2 0 -8`} stroke={teal} fill={teal} />)}
      {/* The thriving plant */}
      <path d="M110 200 C108 170 114 140 110 98" />
      <path d="M110 170 C92 164 86 150 88 142 C102 146 110 156 110 170 Z" fill={teal} fillOpacity="0.25" />
      <path d="M111 150 C128 144 136 130 134 122 C120 126 111 136 111 150 Z" fill={teal} fillOpacity="0.25" />
      <path d="M110 124 C96 118 92 106 94 100 C104 104 110 112 110 124 Z" fill={teal} fillOpacity="0.25" />
      <circle cx="110" cy="94" r="6" fill={signal} stroke="none" />
      {/* Dry, cracked soil */}
      <rect x="210" y="200" width="170" height="40" rx="2" fill={sand} stroke="none" opacity="0.45" />
      <path d="M230 204 l10 10 l-6 9 M262 202 l-8 14 l12 8 M300 206 l6 12 l-10 10 M336 203 l-4 12 l9 7 l-3 12 M360 210 l8 9" opacity="0.7" />
      {/* The struggling plant */}
      <path d="M300 200 C300 192 301 186 298 180" />
      <path d="M298 182 C290 184 286 190 287 194 C293 192 297 188 298 182 Z" fill={teal} fillOpacity="0.15" />
      {/* The same ruler beside each */}
      {[140, 330].map((x) => (
        <g key={x}>
          <rect x={x} y="96" width="12" height="104" rx="1.5" fill={sand} fillOpacity="0.35" />
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${x} ${106 + i * 10} L${x + (i % 2 ? 4 : 7)} ${106 + i * 10}`} strokeWidth={1.1} />)}
        </g>
      ))}
      <path d="M20 200 L380 200" />
    </svg>
  );
}

export function TheDustyReport() {
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The celebration */}
      <path d="M34 34 L34 250 M214 34 L214 250" />
      <rect x="40" y="38" width="168" height="30" rx="2" fill={signal} stroke="none" />
      <text x="124" y="58" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ivory)" stroke="none" fontFamily="var(--font-sans)">New study launched!</text>
      {[[48, 108, signal], [66, 96, teal], [204, 102, umber], [186, 116, signal]].map(([cx, cy, c]) => (
        <g key={`${cx}`}>
          <ellipse cx={cx as number} cy={cy as number} rx="9" ry="11" fill={c as string} fillOpacity="0.85" stroke="none" />
          <path d={`M${cx} ${(cy as number) + 11} q-4 14 2 26`} strokeWidth={1.1} />
        </g>
      ))}
      <Person x={98} y={150} arms="up" />
      <Person x={152} y={148} arms="up" fill={sand} />
      {/* The launch table, with a shiny new folder */}
      <rect x="62" y="190" width="128" height="6" rx="1.5" fill="var(--color-paper)" />
      <path d="M66 196 L66 250 L186 250 L186 196 Z" fill={sand} stroke="currentColor" />
      <path d="M86 196 L82 250 M126 196 L126 250 M166 196 L170 250" strokeWidth={1} opacity="0.4" />
      <rect x="112" y="174" width="28" height="16" rx="1.5" fill="var(--color-ivory)" />
      <path d="M146 168 l5 -5 M152 178 l7 0 M106 168 l-5 -5" stroke={signal} />
      {/* The shelf behind them */}
      <rect x="252" y="96" width="132" height="5" rx="1.5" />
      <path d="M258 101 L258 112 M378 101 L378 112" />
      {([[262, 64, 10], [274, 70, 8], [284, 58, 11], [338, 66, 9], [349, 60, 12], [363, 72, 8]] as [number, number, number][]).map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={96 - y} rx="1" />)}
      {/* The dusty report, years old */}
      <rect x="298" y="52" width="34" height="44" rx="1.5" fill={sand} fillOpacity="0.5" />
      <path d="M304 64 L326 64 M304 70 L322 70 M304 76 L324 76" strokeWidth={1.1} opacity="0.7" />
      {/* Cobweb and dust */}
      <g strokeWidth={1} opacity="0.8">
        <path d="M332 52 L360 52 M332 52 L356 34 M332 52 L338 26" />
        <path d="M341 52 Q343 46 340 42 Q345 41 348 45 M350 52 Q352 42 345 36 Q352 34 355 40" />
      </g>
      {[[306, 48], [316, 46], [324, 49], [300, 47], [312, 44]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.1" fill="currentColor" stroke="none" opacity="0.6" />)}
      <path d="M20 250 L380 250" />
    </svg>
  );
}

export function TheInvisibleRoots() {
  const roots: { d: string; x: number; y: number; label: string; anchor: "start" | "end" | "middle" }[] = [
    { d: "M200 138 C180 150 140 160 112 176", x: 106, y: 180, label: "an introduction", anchor: "end" },
    { d: "M202 138 C222 152 262 158 290 172", x: 296, y: 176, label: "a mentor's evening", anchor: "start" },
    { d: "M198 140 C190 170 160 196 132 214", x: 126, y: 218, label: "a first customer", anchor: "end" },
    { d: "M203 140 C212 172 244 198 272 214", x: 278, y: 218, label: "a policy change", anchor: "start" },
    { d: "M196 142 C176 190 132 230 104 248", x: 98, y: 252, label: "a lender's trust", anchor: "end" },
    { d: "M205 142 C226 190 282 232 318 248", x: 324, y: 252, label: "a shared desk", anchor: "start" },
  ];
  return (
    <svg viewBox="0 0 400 272" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Underground */}
      <rect x="0" y="136" width="400" height="136" fill="currentColor" stroke="none" opacity="0.06" />
      {/* The admired tree */}
      <path d="M193 136 L196 74 M207 136 L204 74" />
      <path d="M200 22 C224 18 246 34 244 54 C262 60 258 86 236 88 C226 98 174 98 164 88 C142 86 138 60 156 54 C154 34 176 18 200 22 Z" fill={teal} fillOpacity="0.22" />
      {[[188, 56], [212, 64], [200, 40], [222, 50], [180, 70]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill={signal} stroke="none" />)}
      {/* People raising phones to photograph it */}
      {([[70, 1], [118, 1], [318, -1]] as [number, number][]).map(([x, dir]) => (
        <g key={x}>
          <Person x={x} y={86} s={0.72} arms="up" fill={x === 118 ? sand : "none"} />
          <g transform={`rotate(${dir * 12} ${x + dir * 12} 70)`}>
            <rect x={x + dir * 12 - 6} y="60" width="12" height="20" rx="2" fill="var(--color-ivory)" />
            <circle cx={x + dir * 12} cy="66" r="2" />
          </g>
          <path d={`M${x + dir * 22} 62 l${dir * 7} -4`} stroke={signal} />
        </g>
      ))}
      <path d="M0 136 L400 136" />
      {/* The roots and what they stand for */}
      {roots.map((r) => (
        <g key={r.label}>
          <path d={r.d} stroke={sand} strokeWidth={2} />
          <circle cx={r.anchor === "end" ? r.x + 6 : r.x - 6} cy={r.y - 4} r="3.2" fill={signal} stroke="none" />
          <text x={r.x + (r.anchor === "end" ? -2 : 2)} y={r.y} textAnchor={r.anchor} fontSize="11" fill="currentColor" stroke="none" fontFamily="var(--font-sans)">{r.label}</text>
        </g>
      ))}
    </svg>
  );
}

export function TheVillageOrchestra() {
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The village tree */}
      <path d="M195 236 L196 112 M205 236 L204 112" />
      <path d="M196 114 L150 70 M204 114 L252 70 M198 112 L196 66 M172 92 L160 84 M228 92 L242 84" />
      <path d="M70 66 C92 46 130 42 160 46 C176 30 222 30 240 46 C270 42 310 46 332 66 Z" fill={teal} fillOpacity="0.2" />
      {/* Four excellent musicians, four different songs */}
      <Person x={96} y={128} arms="forward">
        <circle cx="80" cy="178" r="10" fill={sand} fillOpacity="0.6" />
        <path d="M84 169 L70 128 M70 134 L80 130 M72 140 L82 136" />
      </Person>
      <Person x={160} y={126} arms="forward">
        <path d="M150 174 q-10 4 -4 14 q8 8 18 -2 q6 -8 -2 -12 Z" fill={umber} fillOpacity="0.6" />
        <path d="M162 172 L186 150" />
      </Person>
      <Person x={240} y={126} arms="forward">
        <path d="M232 152 C228 168 236 184 252 180 L256 170" fill="none" stroke={signal} strokeWidth={2.4} />
      </Person>
      <Person x={304} y={128} arms="forward">
        <rect x="292" y="166" width="24" height="20" rx="3" fill={sand} fillOpacity="0.6" />
        <ellipse cx="304" cy="166" rx="12" ry="3" />
      </Person>
      <Note x={78} y={110} color={teal} flip />
      <Note x={68} y={92} color={teal} />
      <Note x={178} y={104} color={umber} />
      <Note x={190} y={86} color={umber} flip />
      <Note x={258} y={108} color={signal} flip />
      <Note x={272} y={92} color={signal} />
      <Note x={324} y={110} color="currentColor" />
      <Note x={336} y={92} color="currentColor" flip />
      {/* Listeners covering their ears */}
      <Person x={30} y={150} s={0.85} arms="ears" />
      <Person x={372} y={150} s={0.85} arms="ears" />
      {/* A child waits with a baton */}
      <Person x={128} y={190} s={0.6} arms="forward">
        <path d="M139 210 L150 198" stroke={signal} strokeWidth={2} />
      </Person>
      <path d="M10 236 L390 236" />
    </svg>
  );
}


// The five lines of "It Takes a Village", drawn as one tree: each part holds up the next.
// Labels sit in their own column, joined to the part they name, so nothing overlaps.
export function TheVillageTree() {
  const parts: [number, number, number, string][] = [
    [128, 44, 44, "thriving economies"],
    [132, 96, 96, "productive enterprises"],
    [124, 150, 150, "enabling ecosystems"],
    [108, 226, 214, "capable builders"],
    [150, 262, 262, "our communities"],
    [124, 330, 330, "a recognised profession"],
  ];
  return (
    <svg viewBox="0 0 372 400" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Canopy: thriving economies */}
      <path d="M96 24 C124 18 150 32 152 50 C176 52 186 74 176 90 C170 102 150 106 138 102 C126 114 66 114 54 102 C42 106 22 102 16 90 C6 74 18 52 40 50 C42 32 68 18 96 24 Z" fill={teal} fillOpacity="0.22" />
      {/* Fruit: productive enterprises */}
      {([[60, 62], [92, 48], [126, 62], [148, 82], [74, 90], [112, 88], [36, 80]] as [number, number][]).map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5.5" fill={signal} stroke="none" />)}
      {/* Branches: enabling ecosystems */}
      <path d="M92 190 C80 166 64 146 52 110 M100 190 C112 166 124 146 136 110 M96 186 L96 112 M88 172 C76 164 70 154 68 146 M104 172 C116 164 122 156 124 146" />
      {/* Trunk: capable builders */}
      <path d="M88 262 C90 236 88 212 92 190 M104 262 C102 236 104 212 100 190" />
      {/* Ground, with the community in the shade */}
      <path d="M6 262 L190 262" />
      <rect x="0" y="262" width="190" height="138" fill="currentColor" stroke="none" opacity="0.06" />
      <Person x={30} y={214} s={0.6} arms="forward" />
      <Person x={150} y={214} s={0.6} arms="forward" fill={sand} />
      <Person x={170} y={222} s={0.46} arms="down" />
      {/* Roots: a recognised and supported profession */}
      <path d="M92 264 C88 294 64 316 40 332 M100 264 C104 294 128 316 152 332 M96 266 L96 370 M90 276 C74 286 56 290 36 292 M102 276 C118 286 136 290 156 292" stroke={sand} strokeWidth={2} />
      {/* Labels */}
      {parts.map(([x, y, ly, text]) => (
        <g key={text}>
          <path d={`M${x} ${y} L196 ${ly}`} strokeWidth={0.9} strokeDasharray="2 3" opacity="0.6" />
          <circle cx="200" cy={ly} r="3.2" fill={signal} stroke="none" />
          <text x="208" y={ly + 4} fontSize="12.5" fill="currentColor" stroke="none" fontFamily="var(--font-sans)">{text}</text>
        </g>
      ))}
    </svg>
  );
}

export const drawings: Record<string, ComponentType> = {
  "same-seeds-different-soil": SameSeedsDifferentSoil,
  "the-dusty-report": TheDustyReport,
  "the-invisible-roots": TheInvisibleRoots,
  "the-village-orchestra": TheVillageOrchestra,
  "the-village-tree": TheVillageTree,
};
