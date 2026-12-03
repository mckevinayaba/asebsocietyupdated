import { useId, type ComponentType, type ReactNode } from "react";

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

// A forest is more than its tallest trees. Drawn in full colour from the Founder's design, using
// the illustration palette tokens. It carries its own night sky, so it reads on any section.
const forest = (name: string) => `var(--color-forest-${name})`;
const SAPLING_X = [22, 57, 124, 166, 235, 274, 345, 368];
const SAPLING_H = [12, 16, 20, 12, 16, 20, 12, 16];
const UNDERSTORY_X = [[43, 148], [145, 173], [255, 148], [350, 173]] as const;

export function MoreThanItsTallestTrees() {
  const id = useId().replace(/:/g, "");
  const sky = `forest-sky-${id}`;
  const soil = `forest-soil-${id}`;
  return (
    <svg viewBox="0 0 380 325" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: forest("sky") }} /><stop offset="1" style={{ stopColor: forest("sky-2") }} /></linearGradient>
        <linearGradient id={soil} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: forest("soil") }} /><stop offset="1" style={{ stopColor: forest("sky") }} /></linearGradient>
      </defs>
      <rect width="380" height="325" fill={forest("sky")} />
      <rect width="380" height="235" fill={`url(#${sky})`} />
      <circle cx="290" cy="55" r="32" fill={forest("glow")} opacity=".13" />
      <g fill={forest("distant")} opacity=".5">
        {[2, 42, 87, 132, 172, 212, 252, 292, 332].map((x, i) => {
          const top = [70, 90, 110][i % 3]!;
          return <path key={x} d={`M${x} 235 L${x + 7} ${top} L${x + 23} ${top - 25} L${x + 44} ${top + 5} L${x + 49} 235 Z`} />;
        })}
      </g>
      <path d="M0 231 Q100 220 180 232 T380 230 V325 H0 Z" fill={`url(#${soil})`} />
      <g fill={forest("bark")}>
        <path d="M86 232 L91 74 H101 L110 232Z" />
        <path d="M185 232 L193 45 H205 L216 232Z" />
        <path d="M301 232 L304 99 H314 L322 232Z" />
      </g>
      <g fill={forest("canopy")} stroke={forest("canopy-line")} strokeWidth=".65">
        <ellipse cx="96" cy="72" rx="62" ry="30" /><ellipse cx="65" cy="85" rx="39" ry="22" /><ellipse cx="129" cy="89" rx="40" ry="24" />
        <ellipse cx="198" cy="45" rx="80" ry="31" /><ellipse cx="158" cy="62" rx="50" ry="27" /><ellipse cx="243" cy="64" rx="53" ry="26" />
        <ellipse cx="309" cy="98" rx="62" ry="30" /><ellipse cx="338" cy="113" rx="36" ry="23" />
      </g>
      <g fill={forest("understory")} stroke={forest("understory-line")} strokeWidth=".6">
        {UNDERSTORY_X.map(([x, top]) => (
          <g key={x}>
            <path d={`M${x - 2} 235 L${x - 2} ${top} L${x + 3} ${top} L${x + 4} 235 Z`} fill={forest("bark-light")} />
            <ellipse cx={x} cy={top - 3} rx="24" ry="19" /><ellipse cx={x - 16} cy={top + 11} rx="15" ry="12" /><ellipse cx={x + 16} cy={top + 11} rx="15" ry="12" />
          </g>
        ))}
      </g>
      <g stroke={forest("root")} strokeWidth="1.4" fill="none" opacity=".8">
        <path d="M98 232 Q74 253 30 265 T9 295 M98 232 Q135 267 188 274 T260 310 M98 240 Q88 280 108 308" />
        <path d="M201 232 Q176 253 143 260 T83 293 M201 232 Q242 249 281 267 T351 302 M201 240 Q190 278 204 318" />
        <path d="M313 232 Q279 254 245 265 T175 292 M313 232 Q340 257 376 264 M313 240 Q301 285 318 310" />
      </g>
      <g stroke={forest("sprout")} strokeWidth="1.5" fill="none">
        {SAPLING_X.map((x, i) => <path key={x} d={`M${x} 234 v-${SAPLING_H[i]} m0 7 q-12 -12 -13 -6 m13 4 q13 -11 13 -8`} />)}
      </g>
      <g fontSize="9.5" fontWeight="600" fill={forest("label")} stroke={forest("sky")} strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" letterSpacing="0.06em" style={{ fontFamily: "inherit" }}>
        <text x="12" y="19">DIVERSITY</text>
        <text x="12" y="112">INTERDEPENDENCE</text>
        <text x="12" y="215">NEW GROWTH</text>
        <text x="190" y="303" textAnchor="middle">THE CONNECTIONS THAT SUSTAIN THE WHOLE</text>
      </g>
    </svg>
  );
}

// Having all the ingredients does not mean you have a cake. The ingredients are the institutions
// a city already has. The recipe card, how they work together, is blank.
export function AllTheIngredients() {
  const label = { fontSize: 8.5, fill: "currentColor", stroke: "none", textAnchor: "middle" as const, style: { fontFamily: "inherit" } };
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The recipe card, titled but blank */}
      <g transform="rotate(-4 200 64)">
        <rect x="150" y="28" width="104" height="70" fill="var(--color-ivory)" />
        <text x="202" y="46" {...label} fontSize={8.5} fontWeight={600}>How they work together</text>
        <path d="M162 60 H242 M162 72 H242 M162 84 H222" stroke={sand} strokeDasharray="3 4" />
      </g>
      {/* A university: a jar of seeds */}
      <rect x="38" y="144" width="28" height="8" rx="2" />
      <path d="M34 214 V160 Q34 152 42 152 H62 Q70 152 70 160 V214 Z" />
      {[[42, 200], [50, 205], [58, 199], [62, 207], [46, 192], [56, 190], [44, 182], [60, 184]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} fill={sand} stroke="none" />)}
      {/* Investors: a bowl of coins */}
      <path d="M86 196 H138 Q134 214 112 214 Q90 214 86 196 Z" />
      {[[98, 192], [110, 190], [122, 192], [104, 186], [116, 186]].map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={6} ry={2.4} fill={signal} stroke="none" />)}
      {/* An innovation hub: a bag of flour */}
      <path d="M154 214 L156 150 L162 144 H188 L194 150 L196 214 Z" />
      <path d="M156 150 H194" />
      <path d="M166 176 Q175 170 184 176" stroke={umber} />
      {/* An accelerator: a box of eggs with its lid open */}
      <path d="M208 196 L214 172 H268 L262 196" />
      <path d="M208 214 V196 H262 V214 Z" />
      {[218, 235, 252].map((x) => <ellipse key={x} cx={x} cy={189} rx={6} ry={8} fill="var(--color-ivory)" />)}
      {/* Talented founders: a bottle */}
      <path d="M280 214 V170 Q280 160 286 156 V140 H294 V156 Q300 160 300 170 V214 Z" />
      <path d="M281 186 H299 V213 H281 Z" fill={teal} fillOpacity={0.25} stroke="none" />
      {/* The empty cake stand, holding only the outline of a cake */}
      <path d="M318 172 H392" />
      <path d="M355 172 V206" />
      <path d="M338 214 Q355 202 372 214" />
      <path d="M326 170 V134 Q355 120 384 134 V170" stroke={signal} strokeDasharray="4 4" />
      <text x="355" y="160" {...label} fontSize={22} fill={signal} fontWeight={600}>?</text>
      {/* The counter */}
      <path d="M10 214 H390" />
      <text x="52" y="230" {...label}>a university</text>
      <text x="112" y="244" {...label}>investors</text>
      <text x="175" y="230" {...label}>an innovation hub</text>
      <text x="235" y="244" {...label}>an accelerator</text>
      <text x="290" y="230" {...label}>talented founders</text>
    </svg>
  );
}

// A directory is not a map. The same eight kinds of participant appear twice: once as a list, and
// once as a network of working relationships, with one group nobody is connected to yet.
// [label, x, y, label position]
const MAP_NODES: [string, number, number, "above" | "below"][] = [
  ["a hub", 240, 74, "above"], ["investors", 340, 62, "above"], ["a university", 362, 136, "below"], ["an accelerator", 256, 150, "below"],
  ["a bank", 236, 206, "below"], ["government", 312, 196, "below"], ["mentors", 296, 108, "above"], ["rural enterprises", 364, 196, "below"],
];
const MAP_LINKS: [number, number, boolean][] = [
  [0, 6, true], [6, 1, true], [1, 2, false], [6, 3, false], [3, 0, false], [2, 3, false], [4, 5, false], [5, 0, false], [6, 2, false], [1, 3, false],
];

export function ADirectoryIsNotAMap() {
  const label = { fontSize: 8, fill: "currentColor", stroke: "none", style: { fontFamily: "inherit" } };
  // A soft outline in the page colour keeps labels readable where they cross a line.
  const halo = { stroke: "var(--color-paper)", strokeWidth: 3, paintOrder: "stroke" as const };
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <text x="20" y="30" {...label} fontSize={10} fontWeight={600}>A directory</text>
      <text x="220" y="30" {...label} fontSize={10} fontWeight={600}>A map</text>
      <path d="M200 20 V244" stroke={sand} strokeDasharray="3 5" />
      {/* The directory: everyone listed, nobody connected */}
      <path d="M20 40 H180" strokeWidth={1} />
      {MAP_NODES.map(([name], i) => (
        <g key={name}>
          <rect x="22" y={52 + i * 23} width="8" height="8" fill="var(--color-ivory)" />
          <text x="40" y={60 + i * 23} {...label} fontSize={9}>{name}</text>
          <path d={`M20 ${68 + i * 23} H180`} strokeWidth={0.6} stroke={sand} />
        </g>
      ))}
      {/* The map: who actually works with whom */}
      {MAP_LINKS.map(([a, b, strong]) => {
        const [, x1, y1] = MAP_NODES[a]!;
        const [, x2, y2] = MAP_NODES[b]!;
        return <path key={`${a}-${b}`} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={strong ? signal : "currentColor"} strokeWidth={strong ? 2.4 : 1.1} />;
      })}
      {MAP_NODES.map(([name, x, y, place], i) => {
        const gap = i === 7;
        return (
          <g key={name}>
            {gap && <circle cx={x} cy={y} r={14} stroke={signal} strokeDasharray="3 3" />}
            <circle cx={x} cy={y} r={7} fill={gap ? "var(--color-ivory)" : "var(--color-teal-soft)"} />
            <text x={x} y={place === "above" ? y - 12 : y + (gap ? 26 : 19)} {...label} {...halo} textAnchor="middle">{name}</text>
          </g>
        );
      })}
      <text x="364" y="236" {...label} {...halo} textAnchor="middle" fill={signal} fontWeight={600}>no connection yet</text>
    </svg>
  );
}

// One person, many roles. The same person, in the same sand-coloured top, appears three times:
// asking for advice, mentoring someone newer, and investing in another founder.
export function OnePersonManyRoles() {
  const label = { fill: "currentColor", stroke: "none", textAnchor: "middle" as const, style: { fontFamily: "inherit" } };
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {[[70, "Yesterday", "a founder asking for advice"], [200, "Today", "a mentor to someone newer"], [330, "Tomorrow", "an investor in others"]].map(([x, when, what]) => (
        <g key={when as string}>
          <text x={x as number} y="30" {...label} fontSize={10} fontWeight={600}>{when as string}</text>
          <text x={x as number} y="246" {...label} fontSize={8.5}>{what as string}</text>
        </g>
      ))}
      {/* Yesterday: asking a question */}
      <Person x={70} y={148} s={1.2} arms="forward" fill={sand} />
      <path d="M86 118 Q86 100 104 100 H120 Q132 100 132 112 Q132 124 120 124 H100 L92 132 L94 124 Q86 124 86 118 Z" />
      <text x="109" y="117" {...label} fontSize={13} fontWeight={600} fill={signal}>?</text>
      {/* Today: mentoring someone newer */}
      <Person x={184} y={148} s={1.2} arms="forward" fill={sand} />
      <Person x={226} y={166} s={0.9} />
      <path d="M150 112 Q150 98 164 98 H178 Q186 98 186 106 Q186 114 178 114 H172 L176 122 L164 114 Q150 114 150 112 Z" />
      <path d="M160 106 H176" stroke={signal} />
      {/* Tomorrow: investing in another founder */}
      <Person x={318} y={148} s={1.2} arms="forward" fill={sand} />
      <Person x={360} y={166} s={0.9} />
      <circle cx={340} cy={186} r={6} fill={signal} stroke="none" />
      <path d="M337 186 H343" stroke="var(--color-ivory)" strokeWidth={1.2} />
      {/* The path between roles */}
      <path d="M110 206 Q133 192 156 206" stroke={teal} />
      <path d="M150 200 L156 206 L148 209" stroke={teal} />
      <path d="M244 206 Q267 192 290 206" stroke={teal} />
      <path d="M284 200 L290 206 L282 209" stroke={teal} />
      <path d="M20 222 H380" />
    </svg>
  );
}

// The most important chair in the room is empty. A workshop designs support for entrepreneurs,
// and the chair with the entrepreneur's name card has nobody in it.
export function TheEmptyChair() {
  const label = { fill: "currentColor", stroke: "none", textAnchor: "middle" as const, style: { fontFamily: "inherit" } };
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The whiteboard */}
      <rect x="112" y="18" width="176" height="52" fill="var(--color-ivory)" />
      <text x="200" y="38" {...label} fontSize={9} fontWeight={600}>What entrepreneurs need</text>
      <path d="M134 50 H266 M134 60 H232" stroke={sand} />
      {/* Chair backs */}
      {[86, 152, 236, 306].map((x) => <path key={x} d={`M${x - 17} 168 V124 Q${x - 17} 114 ${x - 8} 114 H${x + 8} Q${x + 17} 114 ${x + 17} 124 V168`} fill="var(--color-ivory)" />)}
      {/* Three people talking about entrepreneurs */}
      <Person x={86} y={126} arms="forward" fill={teal} />
      <Person x={152} y={126} arms="forward" fill={sand} />
      <Person x={236} y={126} arms="forward" fill={umber} />
      <path d="M100 106 Q100 94 114 94 H128 Q136 94 136 102 Q136 110 128 110 H110 L104 116 Z" />
      <path d="M248 106 Q248 94 262 94 H276 Q284 94 284 102 Q284 110 276 110 H258 L252 116 Z" />
      {/* The table hides everyone's legs */}
      <path d="M40 168 H360 V194 H40 Z" fill="var(--color-ivory)" />
      <path d="M58 194 V226 M342 194 V226" />
      {/* The empty chair's name card */}
      <path d="M270 168 L276 150 H336 L342 168 Z" fill="var(--color-ivory)" stroke={signal} />
      <text x="306" y="163" {...label} fontSize={8} fontWeight={600} fill={signal}>Entrepreneur</text>
      <path d="M20 226 H380" />
    </svg>
  );
}

// Even a good seed needs room to grow. An established tree's canopy takes the light, so the
// sapling beneath it struggles, while a sapling in a clearing grows.
export function RoomToGrow() {
  const label = { fill: "currentColor", stroke: "none", textAnchor: "middle" as const, style: { fontFamily: "inherit" } };
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The sun and its light: customers, contracts, relationships */}
      <circle cx={352} cy={40} r={16} fill={signal} fillOpacity={0.85} stroke="none" />
      {[[262, 78], [256, 104], [246, 128]].map(([x, y]) => <path key={`${x}-${y}`} d={`M336 48 L${x} ${y}`} stroke={signal} strokeDasharray="4 4" />)}
      <path d="M340 58 L312 196" stroke={signal} strokeDasharray="4 4" />
      <text x="372" y="74" {...label} fontSize={8} fill={signal}>customers</text>
      <text x="372" y="85" {...label} fontSize={8} fill={signal}>contracts</text>
      <text x="372" y="96" {...label} fontSize={8} fill={signal}>relationships</text>
      {/* The established tree */}
      <path d="M144 214 L148 120 H160 L164 214 Z" fill={umber} fillOpacity={0.55} />
      <ellipse cx={152} cy={96} rx={112} ry={48} fill="var(--color-teal-soft)" />
      <ellipse cx={112} cy={84} rx={52} ry={30} fill="var(--color-teal-soft)" />
      <ellipse cx={196} cy={82} rx={56} ry={30} fill="var(--color-teal-soft)" />
      <text x="152" y="102" {...label} fontSize={9} fontWeight={600}>established firms</text>
      {/* Shade under the canopy */}
      <path d="M48 214 Q152 196 258 214" stroke={sand} strokeDasharray="2 5" />
      {/* The sapling in the shade */}
      <path d="M96 214 Q94 200 99 190" />
      <path d="M99 190 Q92 186 88 192 M99 192 Q104 188 108 194" stroke={teal} />
      {/* The sapling in the clearing */}
      <path d="M312 214 V170" />
      <path d="M312 186 Q298 172 292 182 Q302 190 312 186 M312 178 Q326 164 332 174 Q322 182 312 178 M312 172 Q306 158 314 154 Q318 164 312 172" fill={teal} fillOpacity={0.35} stroke={teal} />
      <path d="M20 214 H380" />
      <text x="96" y="234" {...label} fontSize={8.5}>a new enterprise in the shade</text>
      <text x="312" y="234" {...label} fontSize={8.5}>a new enterprise with room to grow</text>
    </svg>
  );
}

// Same ambition, different starting points. A city technology ecosystem and a rural enterprise
// ecosystem share one goal and need different things to reach it. Illustrative priorities only.
export function DifferentStartingPoints() {
  const label = { fill: "currentColor", stroke: "none", textAnchor: "middle" as const, style: { fontFamily: "inherit" } };
  const city = ["investment", "specialised talent", "turning technology into products", "international markets"];
  const rural = ["transport", "processing facilities", "connections to markets", "finance that suits seasonal income"];
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The shared ambition */}
      <rect x="70" y="12" width="260" height="26" fill="var(--color-ivory)" stroke={signal} />
      <text x="200" y="29" {...label} fontSize={9.5} fontWeight={600}>One ambition: a stronger ecosystem</text>
      <path d="M100 66 V44 M94 50 L100 44 L106 50 M300 66 V44 M294 50 L300 44 L306 50" stroke={signal} />
      <path d="M200 52 V252" stroke={sand} strokeDasharray="3 5" />
      {/* A city technology ecosystem */}
      {[[28, 96, 24, 44], [56, 76, 22, 64], [82, 104, 26, 36], [112, 70, 20, 70], [136, 100, 30, 40]].map(([x, y, w, h]) => (
        <g key={`${x}`}>
          <rect x={x} y={y} width={w} height={h} fill="var(--color-teal-soft)" />
          {Array.from({ length: Math.floor((h as number) / 14) }, (_, i) => <path key={i} d={`M${(x as number) + 5} ${(y as number) + 8 + i * 14} H${(x as number) + (w as number) - 5}`} strokeWidth={1} stroke={teal} />)}
        </g>
      ))}
      {/* A rural enterprise ecosystem */}
      <path d="M216 140 Q256 102 296 140 Q336 112 384 140" fill="var(--color-teal-soft)" />
      <path d="M268 140 Q276 122 300 116 Q320 112 334 104" stroke={sand} strokeWidth={3} />
      <path d="M330 140 V114 L346 102 L362 114 V140" fill="var(--color-ivory)" />
      <path d="M342 140 V126 H350 V140" />
      {[228, 238, 248].map((x) => <path key={x} d={`M${x} 140 V130 M${x} 134 Q${x - 4} 128 ${x - 6} 130 M${x} 132 Q${x + 4} 126 ${x + 6} 128`} stroke={teal} strokeWidth={1.2} />)}
      <path d="M16 140 H184 M216 140 H384" />
      <text x="100" y="160" {...label} fontSize={9} fontWeight={600}>A city technology ecosystem</text>
      <text x="300" y="160" {...label} fontSize={9} fontWeight={600}>A rural enterprise ecosystem</text>
      {city.map((t, i) => <text key={t} x="100" y={180 + i * 15} {...label} fontSize={8.5}>{t}</text>)}
      {rural.map((t, i) => <text key={t} x="300" y={180 + i * 15} {...label} fontSize={8.5}>{t}</text>)}
    </svg>
  );
}


// ---- Country Partners collection ----

function Pot({ x, y, wilted = false, tall = 1 }: { x: number; y: number; wilted?: boolean; tall?: number }) {
  return (
    <g>
      <path d={`M${x - 14} ${y} L${x + 14} ${y} L${x + 10} ${y + 22} L${x - 10} ${y + 22} Z`} fill={umber} fillOpacity="0.75" />
      {wilted ? (
        <g>
          <path d={`M${x} ${y} C${x} ${y - 12} ${x + 2} ${y - 18} ${x + 10} ${y - 20}`} />
          <path d={`M${x + 9} ${y - 20} C${x + 16} ${y - 18} ${x + 18} ${y - 12} ${x + 15} ${y - 8} C${x + 10} ${y - 10} ${x + 8} ${y - 15} ${x + 9} ${y - 20} Z`} fill={sand} fillOpacity="0.5" />
        </g>
      ) : (
        <g>
          <path d={`M${x} ${y} L${x} ${y - 46 * tall}`} />
          <path d={`M${x} ${y - 18 * tall} C${x - 14} ${y - 22 * tall} ${x - 18} ${y - 32 * tall} ${x - 16} ${y - 38 * tall} C${x - 6} ${y - 34 * tall} ${x} ${y - 28 * tall} ${x} ${y - 18 * tall} Z`} fill={teal} fillOpacity="0.28" />
          <path d={`M${x} ${y - 28 * tall} C${x + 14} ${y - 32 * tall} ${x + 18} ${y - 42 * tall} ${x + 16} ${y - 48 * tall} C${x + 6} ${y - 44 * tall} ${x} ${y - 38 * tall} ${x} ${y - 28 * tall} Z`} fill={teal} fillOpacity="0.28" />
          <circle cx={x} cy={y - 50 * tall} r="5" fill={signal} stroke="none" />
        </g>
      )}
    </g>
  );
}

function WateringCan({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  const d = flip ? -1 : 1;
  return (
    <g>
      <rect x={x - 10} y={y - 8} width="20" height="16" rx="3" fill={sand} fillOpacity="0.8" />
      <path d={`M${x + 10 * d} ${y - 2} L${x + 24 * d} ${y + 8}`} />
      <path d={`M${x + 22 * d} ${y + 6} l${4 * d} 4`} strokeWidth={2.2} />
      <path d={`M${x - 6} ${y - 8} Q${x} ${y - 18} ${x + 6} ${y - 8}`} />
    </g>
  );
}

export function WhoWatersTheGardener() {
  return (
    <svg viewBox="0 128 400 112" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The gardener waters a row of thriving plants */}
      <Person x={150} y={166} arms="forward" />
      <WateringCan x={178} y={200} />
      {[[206, 214], [212, 222], [204, 226]].map(([cx, cy]) => <path key={`${cx}-${cy}`} d={`M${cx} ${cy} q3 5 0 7 q-3 -2 0 -7`} stroke={teal} fill={teal} />)}
      <Pot x={232} y={206} tall={1.1} />
      <Pot x={288} y={206} tall={1.25} />
      <Pot x={344} y={206} tall={1} />
      {/* Behind the gardener, their own plant struggles */}
      <Pot x={70} y={206} wilted />
      <path d="M58 170 q4 -6 10 -4 M76 164 q4 -4 8 0" strokeWidth={1} opacity="0.5" />
      <path d="M20 228 L380 228" />
    </svg>
  );
}

export function ABridgeBuiltFromBothSides() {
  return (
    <svg viewBox="0 76 400 152" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Two banks and the river between them */}
      <path d="M10 150 L120 150 L134 220 M390 150 L280 150 L266 220" />
      <path d="M140 196 q15 -6 30 0 t30 0 t30 0 t30 0" stroke={teal} opacity="0.7" />
      <path d="M150 212 q15 -6 30 0 t30 0 t30 0" stroke={teal} opacity="0.5" />
      {/* Each side builds its half */}
      <path d="M120 150 L194 150 M120 156 L194 156" />
      <path d="M280 150 L206 150 M280 156 L206 156" />
      {[130, 146, 162, 178].map((x) => <path key={x} d={`M${x} 150 L${x} 156`} strokeWidth={1.1} />)}
      {[222, 238, 254, 270].map((x) => <path key={x} d={`M${x} 150 L${x} 156`} strokeWidth={1.1} />)}
      {/* The last plank, carried from both sides */}
      <rect x="186" y="138" width="28" height="6" rx="1.5" fill={signal} stroke="none" />
      <Person x={176} y={92} arms="forward" fill={sand} />
      <Person x={224} y={92} arms="forward" />
      <Person x={70} y={92} s={0.9} arms="up" />
      <Person x={334} y={92} s={0.9} arms="up" fill={sand} />
    </svg>
  );
}

export function DifferentThreadsOneFabric() {
  const colours = [signal, teal, umber, sand, "currentColor", signal, teal];
  const rows = [70, 92, 114, 136, 158, 180, 202];
  const cols = [110, 132, 154, 176, 198, 220, 242, 264, 286];
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Threads arriving from every side */}
      {rows.map((y, i) => <path key={`in-${y}`} d={`M${i % 2 ? 20 : 34} ${y + (i % 3) * 6 - 6} C60 ${y} 80 ${y} 100 ${y}`} stroke={colours[i]} strokeWidth={2.4} />)}
      {/* The woven fabric */}
      <rect x="100" y="58" width="196" height="156" fill="currentColor" stroke="none" opacity="0.04" />
      {cols.map((x, j) => <path key={`warp-${x}`} d={`M${x} 58 L${x} 214`} stroke={j % 2 ? teal : umber} strokeWidth={2.4} />)}
      {rows.map((y, i) => <path key={`row-${y}`} d={`M100 ${y} L296 ${y}`} stroke={colours[i]} strokeWidth={3.2} />)}
      {cols.map((x, j) => (
        <g key={`col-${x}`}>
          {rows.map((y, i) => ((i + j) % 2 === 0 ? <rect key={`${x}-${y}`} x={x - 3.5} y={y - 6} width="7" height="12" fill={j % 2 ? teal : umber} stroke="none" /> : null))}
        </g>
      ))}
      {/* Hands at the loom */}
      <Person x={336} y={174} arms="forward" fill={sand} />
      <Person x={368} y={186} s={0.8} arms="forward" />
      <path d="M20 236 L380 236" />
    </svg>
  );
}

export function WeGrowTogether() {
  return (
    <svg viewBox="0 128 400 134" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Three neighbours, each watering the next one's plant */}
      <Person x={70} y={166} arms="forward" />
      <WateringCan x={98} y={200} />
      <Pot x={150} y={206} tall={1.1} />
      <Person x={190} y={166} arms="forward" fill={sand} />
      <WateringCan x={218} y={200} />
      <Pot x={270} y={206} tall={1.2} />
      <Person x={310} y={166} arms="forward" />
      <WateringCan x={338} y={200} />
      <Pot x={376} y={206} tall={0.9} />
      {[[126, 216], [246, 216], [364, 214]].map(([cx, cy]) => <path key={cx} d={`M${cx} ${cy} q3 5 0 7 q-3 -2 0 -7`} stroke={teal} fill={teal} />)}
      {/* And the circle closes */}
      <path d="M372 238 C300 258 110 258 44 238" strokeDasharray="4 5" stroke={signal} />
      <path d="M52 234 L43 238 L51 244" stroke={signal} />
      <Pot x={34} y={206} tall={0.8} />
      <path d="M10 228 L392 228" />
    </svg>
  );
}

export function ManyConversationsOneAmbition() {
  const groups: [number, number][] = [[70, 60], [330, 58], [64, 196], [334, 196]];
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Many local conversations */}
      {groups.map(([x, y], i) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x} ${y + 26} L200 130`} strokeDasharray="3 5" opacity="0.5" />
          <Person x={x - 16} y={y} s={0.5} arms="down" fill={i % 2 ? sand : "none"} />
          <Person x={x} y={y - 4} s={0.5} arms="forward" />
          <Person x={x + 16} y={y} s={0.5} arms="down" fill={i % 2 ? "none" : sand} />
          <path d={`M${x + 10} ${y - 14} q0 -10 14 -10 h14 q10 0 10 9 q0 9 -10 9 h-14 l-6 5 l1 -5 q-9 -1 -9 -8 Z`} fill={[signal, teal, umber, sand][i]} fillOpacity="0.35" />
        </g>
      ))}
      {/* One continental ambition */}
      <circle cx="200" cy="130" r="42" fill={teal} fillOpacity="0.14" />
      <circle cx="200" cy="130" r="26" fill={signal} fillOpacity="0.85" stroke="none" />
      <path d="M186 130 L196 140 L216 120" stroke="var(--color-ivory)" strokeWidth={2.4} />
    </svg>
  );
}

export function LocalEcosystemWiderOpportunities() {
  const House = ({ x, y, s = 1, fill = "none" }: { x: number; y: number; s?: number; fill?: string }) => (
    <path d={`M${x - 10 * s} ${y} L${x - 10 * s} ${y - 14 * s} L${x} ${y - 24 * s} L${x + 10 * s} ${y - 14 * s} L${x + 10 * s} ${y} Z`} fill={fill} />
  );
  const towns: [number, number][] = [[340, 50], [360, 140], [330, 222], [60, 44], [40, 214]];
  return (
    <svg viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Roads leaving the village */}
      {towns.map(([x, y]) => {
        const len = Math.hypot(x - 180, y - 140), sx = 180 + ((x - 180) / len) * 60, sy = 140 + ((y - 140) / len) * 60;
        return <path key={`${x}-${y}`} d={`M${sx} ${sy} Q${(sx + x) / 2 + (y < 140 ? -14 : 14)} ${(sy + y) / 2} ${x} ${y}`} strokeDasharray="4 6" stroke={signal} opacity="0.8" />;
      })}
      {/* Other places, other opportunities */}
      {towns.map(([x, y], i) => <g key={`t-${x}`}><House x={x - 8} y={y + 10} s={0.7} /><House x={x + 8} y={y + 10} s={0.6} fill={i % 2 ? sand : "none"} /></g>)}
      {/* The home village */}
      <circle cx="180" cy="140" r="58" fill={teal} fillOpacity="0.12" />
      <House x={160} y={158} fill={sand} />
      <House x={184} y={150} s={1.2} />
      <House x={208} y={160} fill={umber} />
      <Person x={136} y={120} s={0.55} arms="forward" />
    </svg>
  );
}

// A small house, base at (x, y).
function Home({ x, y, s = 1, fill = "none" }: { x: number; y: number; s?: number; fill?: string }) {
  return <path d={`M${x - 10 * s} ${y} L${x - 10 * s} ${y - 14 * s} L${x} ${y - 24 * s} L${x + 10 * s} ${y - 14 * s} L${x + 10 * s} ${y} Z`} fill={fill} />;
}

export function KnowledgeShouldTravel() {
  return (
    <svg viewBox="0 84 400 100" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The path light has already travelled, from one village to another */}
      <path d="M52 146 Q200 40 348 146" strokeDasharray="4 6" stroke={signal} opacity="0.6" />
      <Home x={40} y={172} s={0.8} /><Home x={64} y={172} s={0.7} fill={sand} />
      <Home x={336} y={172} s={0.7} fill={sand} /><Home x={360} y={172} s={0.8} />
      {/* One practitioner hands the lantern to another */}
      <circle cx="190" cy="150" r="24" fill={signal} fillOpacity="0.14" stroke="none" />
      <Person x={160} y={110} arms="forward" />
      <Person x={220} y={110} arms="forward" fill={sand} />
      <path d="M178 138 Q190 126 202 138" />
      <rect x="183" y="140" width="14" height="20" rx="2" fill={sand} fillOpacity="0.5" />
      <path d="M190 156 q5 -6 0 -12 q-5 6 0 12 Z" fill={signal} stroke={signal} />
      <path d="M10 172 L390 172" />
    </svg>
  );
}

export function TheMissingRelationship() {
  const group = (xs: number[], fills: string[]) => xs.map((x, i) => <Person key={x} x={x} y={133} s={0.6} fill={fills[i] ?? "none"} />);
  return (
    <svg viewBox="0 84 400 100" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* One group holds an idea, the other holds the means to grow it */}
      <circle cx="62" cy="104" r="9" fill={sand} />
      <path d="M58 116 L66 116 M59 120 L65 120 M62 90 L62 86 M48 104 L44 104 M76 104 L80 104" />
      <ellipse cx="338" cy="114" rx="11" ry="3.5" fill={signal} fillOpacity="0.7" />
      <ellipse cx="338" cy="107" rx="11" ry="3.5" fill={signal} fillOpacity="0.7" />
      <ellipse cx="338" cy="100" rx="11" ry="3.5" fill={signal} fillOpacity="0.7" />
      {group([40, 62, 84], ["none", sand, "none"])}
      {group([316, 338, 360], [sand, "none", sand])}
      {/* Someone who knows both, and makes the introduction */}
      <path d="M98 140 Q140 106 184 110" strokeDasharray="4 5" stroke={teal} strokeWidth={2} />
      <path d="M216 110 Q260 106 302 140" strokeDasharray="4 5" stroke={teal} strokeWidth={2} />
      <Person x={200} y={108} arms="up" fill={sand} />
      <path d="M10 170 L390 170" />
    </svg>
  );
}

export function NobodyCarriesTheWholeSolution() {
  return (
    <svg viewBox="0 56 400 168" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* The shared problem, three pieces already in place */}
      <rect x="160" y="70" width="40" height="40" fill={signal} fillOpacity="0.75" />
      <rect x="200" y="70" width="40" height="40" fill={teal} fillOpacity="0.6" />
      <rect x="160" y="110" width="40" height="40" fill={umber} fillOpacity="0.6" />
      <circle cx="200" cy="90" r="6" fill={signal} stroke="none" opacity="0.9" />
      <circle cx="180" cy="110" r="6" fill={umber} stroke="none" opacity="0.9" />
      <rect x="200" y="110" width="40" height="40" strokeDasharray="4 4" />
      {/* Each person brought one */}
      <path d="M74 150 L158 86" strokeDasharray="3 5" opacity="0.5" />
      <path d="M134 150 L158 130" strokeDasharray="3 5" opacity="0.5" />
      <path d="M268 150 L232 112" strokeDasharray="3 5" opacity="0.5" />
      <Person x={60} y={154} s={0.9} arms="forward" />
      <Person x={120} y={154} s={0.9} arms="forward" fill={sand} />
      <Person x={270} y={154} s={0.9} arms="forward" />
      {/* And the last piece is still on its way */}
      <rect x="320" y="116" width="40" height="40" fill={sand} />
      <circle cx="320" cy="136" r="6" fill={sand} />
      <Person x={340} y={154} s={0.9} arms="up" fill={sand} />
      <path d="M20 210 L380 210" />
    </svg>
  );
}

export function ACandleLosesNothing() {
  const candles = [70, 130, 190, 250, 310];
  return (
    <svg viewBox="0 100 400 100" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Every flame as bright as the first */}
      {candles.map((x, i) => (
        <g key={x}>
          <rect x={x - 7} y="140" width="14" height="50" fill={sand} fillOpacity="0.45" />
          <path d={`M${x} 140 L${x} 134`} />
          {i < 4 && <circle cx={x} cy="126" r="14" fill={signal} fillOpacity="0.14" stroke="none" />}
          {i < 4 && <path d={`M${x} 134 q6 -9 0 -20 q-6 11 0 20 Z`} fill={signal} stroke={signal} />}
        </g>
      ))}
      {/* A taper, lit from the others, reaching the next candle */}
      <Person x={360} y={128} arms="forward" />
      <path d="M342 156 L318 136" strokeWidth={2.2} />
      <circle cx="316" cy="128" r="12" fill={signal} fillOpacity="0.14" stroke="none" />
      <path d="M316 134 q5 -7 0 -15 q-5 8 0 15 Z" fill={signal} stroke={signal} />
      <path d="M20 190 L390 190" />
    </svg>
  );
}

export function ExperienceHasRoots() {
  const reach: [number, number, string][] = [[40, 44, signal], [360, 40, teal], [372, 120, umber], [28, 118, sand]];
  return (
    <svg viewBox="0 20 400 214" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {/* Branches reaching towards places the tree will never stand in */}
      {reach.map(([x, y, c]) => <path key={`${x}-${y}`} d={`M${x < 200 ? 162 : 238} 72 Q${(x + 200) / 2} ${y - 8} ${x} ${y}`} strokeDasharray="4 6" stroke={c} />)}
      <circle cx="40" cy="44" r="7" fill={signal} stroke="none" />
      <circle cx="360" cy="40" r="7" fill={teal} stroke="none" />
      <Home x={372} y={130} s={0.7} fill={umber} />
      <Home x={28} y={128} s={0.7} fill={sand} />
      {/* The tree, and the experience it grew from */}
      <circle cx="200" cy="72" r="38" fill={teal} fillOpacity="0.18" />
      <path d="M200 150 L200 96 M200 118 L184 100 M200 110 L216 94" strokeWidth={2.4} />
      <path d="M200 150 C196 172 172 186 150 206 M200 150 C204 176 230 190 256 214 M200 150 C200 180 196 204 200 226 M200 156 C184 168 160 168 130 176 M200 156 C218 168 244 170 272 178" stroke={umber} />
      <Person x={248} y={106.6} s={0.7} fill={sand} />
      <path d="M10 150 L390 150" />
    </svg>
  );
}

export const drawings: Record<string, ComponentType> = {
  "same-seeds-different-soil": SameSeedsDifferentSoil,
  "the-dusty-report": TheDustyReport,
  "the-invisible-roots": TheInvisibleRoots,
  "the-village-orchestra": TheVillageOrchestra,
  "more-than-its-tallest-trees": MoreThanItsTallestTrees,
  "all-the-ingredients": AllTheIngredients,
  "a-directory-is-not-a-map": ADirectoryIsNotAMap,
  "one-person-many-roles": OnePersonManyRoles,
  "the-empty-chair": TheEmptyChair,
  "room-to-grow": RoomToGrow,
  "same-ambition-different-starting-points": DifferentStartingPoints,
  "who-waters-the-gardener": WhoWatersTheGardener,
  "a-bridge-built-from-both-sides": ABridgeBuiltFromBothSides,
  "different-threads-one-fabric": DifferentThreadsOneFabric,
  "we-grow-together": WeGrowTogether,
  "many-conversations-one-ambition": ManyConversationsOneAmbition,
  "local-ecosystem-wider-opportunities": LocalEcosystemWiderOpportunities,
  "knowledge-should-travel": KnowledgeShouldTravel,
  "the-missing-relationship": TheMissingRelationship,
  "nobody-carries-the-whole-solution": NobodyCarriesTheWholeSolution,
  "a-candle-loses-nothing": ACandleLosesNothing,
  "experience-has-roots": ExperienceHasRoots,
};
