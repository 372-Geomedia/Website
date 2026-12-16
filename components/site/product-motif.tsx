import type { ProductMotifName } from '@/lib/products';

// Decorative line art for the product pages. Everything is generated from
// fixed numbers, so the markup is identical on every build. Strokes use
// currentColor; the page sets that to the product's accent.

const W = 1440;
const H = 720;
const n = (value: number) => value.toFixed(1);

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Strata: stacked, gently dipping reflectors with a well bore and sand picks. */
const strataLayers = 17;
const wellX = 1070;

function strataY(layer: number, x: number) {
  const base = 40 + layer * 42;
  const amplitude = 12 + (layer % 5) * 4;
  const phase = layer * 0.62;
  const dip = (x / W) * (layer % 2 ? 26 : 38);
  return base + dip + Math.sin(x / 210 + phase) * amplitude + Math.sin(x / 83 + phase * 2) * 3.5;
}

function Strata() {
  const lines = Array.from({ length: strataLayers }, (_, layer) => {
    const points: string[] = [];
    for (let x = -20; x <= W + 20; x += 20) points.push(`${n(x)} ${n(strataY(layer, x))}`);
    return { layer, d: `M${points.join(' L')}` };
  });
  const picks = [3, 6, 9, 12];
  return (
    <>
      {lines.map(({ layer, d }) => (
        <path key={layer} d={d} strokeWidth={layer % 4 === 0 ? 1.6 : 1} opacity={0.28 + (layer % 4 === 0 ? 0.32 : (layer % 3) * 0.08)} />
      ))}
      <path d={`M${wellX} 0V${H}`} strokeDasharray="3 7" opacity=".7" />
      {picks.map(layer => (
        <g key={layer}>
          <circle cx={wellX} cy={n(strataY(layer, wellX))} r="6" fill="#151d1c" strokeWidth="1.6" />
          <path d={`M${wellX + 12} ${n(strataY(layer, wellX))}h46`} opacity=".7" />
          <text x={wellX + 66} y={n(strataY(layer, wellX) + 4)} stroke="none" fill="currentColor" fontSize="12" letterSpacing="1.5">{`SAND ${46 - layer * 2}`}</text>
        </g>
      ))}
    </>
  );
}

/* Parcelwise: a lattice of parcels, one of them divided by a dashed new boundary. */
function Parcels() {
  const random = seeded(372);
  const cols = 12;
  const rows = 8;
  const gx = 150;
  const gy = 110;
  const grid = Array.from({ length: rows + 1 }, (_, r) =>
    Array.from({ length: cols + 1 }, (_, c) => ({
      x: c * gx + (c === 0 || c === cols ? 0 : (random() - 0.5) * 54),
      y: r * gy + (r === 0 || r === rows ? 0 : (random() - 0.5) * 44),
    })),
  );
  const cells: { key: string; d: string }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const [a, b, d, e] = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]];
      cells.push({ key: `${r}-${c}`, d: `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}L${n(d.x)} ${n(d.y)}L${n(e.x)} ${n(e.y)}Z` });
    }
  }
  const [ta, tb, tc, td] = [grid[3][7], grid[3][8], grid[4][8], grid[4][7]];
  const mid = (p: { x: number; y: number }, q: { x: number; y: number }) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const top = mid(ta, tb);
  const bottom = mid(td, tc);
  const centre = (p: { x: number; y: number }, q: { x: number; y: number }, s: { x: number; y: number }, t: { x: number; y: number }) => ({ x: (p.x + q.x + s.x + t.x) / 4, y: (p.y + q.y + s.y + t.y) / 4 });
  const left = centre(ta, top, bottom, td);
  const right = centre(top, tb, tc, bottom);
  return (
    <g transform="translate(-120 -80) rotate(-9 720 360)">
      {cells.map(cell => <path key={cell.key} d={cell.d} opacity=".34" />)}
      <path d={`M${n(ta.x)} ${n(ta.y)}L${n(top.x)} ${n(top.y)}L${n(bottom.x)} ${n(bottom.y)}L${n(td.x)} ${n(td.y)}Z`} fill="currentColor" fillOpacity=".14" strokeWidth="1.6" />
      <path d={`M${n(top.x)} ${n(top.y)}L${n(tb.x)} ${n(tb.y)}L${n(tc.x)} ${n(tc.y)}L${n(bottom.x)} ${n(bottom.y)}Z`} fill="currentColor" fillOpacity=".06" strokeWidth="1.6" />
      <path d={`M${n(top.x)} ${n(top.y)}L${n(bottom.x)} ${n(bottom.y)}`} strokeWidth="2.4" strokeDasharray="10 7" />
      {[ta, tb, tc, td].map((p, i) => <circle key={i} cx={n(p.x)} cy={n(p.y)} r="5" fill="#151d1c" strokeWidth="1.8" />)}
      {[top, bottom].map((p, i) => <circle key={i} cx={n(p.x)} cy={n(p.y)} r="6" fill="currentColor" stroke="none" />)}
      <text x={n(left.x)} y={n(left.y + 8)} textAnchor="middle" stroke="none" fill="currentColor" fontSize="26" letterSpacing="3">LOT A</text>
      <text x={n(right.x)} y={n(right.y + 8)} textAnchor="middle" stroke="none" fill="currentColor" fontSize="26" letterSpacing="3">LOT B</text>
    </g>
  );
}

/* Geofara: a graticule, a GPS track, snapped boundary corners and a crosshair. */
function Field() {
  const track = 'M60 590C220 560 300 470 430 470S610 560 760 500S960 330 1090 300S1250 250 1340 190';
  const vertices: [number, number][] = [[60, 590], [250, 540], [430, 470], [598, 520], [760, 500], [930, 372], [1090, 300], [1220, 262]];
  const parcel: [number, number][] = [[560, 150], [900, 120], [960, 280], [700, 330], [540, 260]];
  const polygon = `M${parcel.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => <path key={`v${i}`} d={`M${i * 120} 0V${H}`} opacity=".1" />)}
      {Array.from({ length: 7 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 120}H${W}`} opacity=".1" />)}
      <path d={polygon} strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" fill="currentColor" fillOpacity=".06" />
      {parcel.map(([x, y], i) => <rect key={i} x={x - 5} y={y - 5} width="10" height="10" fill="#151d1c" strokeWidth="1.6" />)}
      <path d={track} strokeWidth="2.4" strokeDasharray="14 9" />
      {vertices.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#151d1c" strokeWidth="1.8" />)}
      <g transform="translate(1340 190)">
        <circle r="74" opacity=".25" strokeDasharray="3 6" />
        <circle r="42" opacity=".45" />
        <circle r="9" fill="currentColor" stroke="none" />
        <path d="M-96 0h60M36 0h60M0-96v60M0 36v60" strokeWidth="1.6" />
      </g>
      <text x="1130" y="104" stroke="none" fill="currentColor" fontSize="13" letterSpacing="1.5" opacity=".8">29.69600, −95.30250</text>
      <text x="70" y="636" stroke="none" fill="currentColor" fontSize="13" letterSpacing="1.5" opacity=".8">TRACK · 8 VERTICES</text>
    </>
  );
}

/* LeveeGuard: river, levee crest with stationing, and a hydrograph cresting over flood stage. */
function Levee() {
  const crest = 'M-20 352L1460 318';
  const ticks = Array.from({ length: 17 }, (_, i) => 20 + i * 90);
  const water = Array.from({ length: 11 }, (_, i) => {
    const y = 430 + i * 28;
    const points: string[] = [];
    for (let x = -20; x <= W + 20; x += 20) points.push(`${n(x)} ${n(y + Math.sin(x / 120 + i * 0.9) * (3 + i * 0.5))}`);
    return { i, d: `M${points.join(' L')}` };
  });
  const hydrograph = 'M40 250C220 248 380 236 520 200S760 70 900 62S1120 110 1240 168S1360 214 1420 222';
  return (
    <>
      {water.map(({ i, d }) => <path key={i} d={d} opacity={0.5 - i * 0.035} />)}
      <path d={crest} strokeWidth="2.4" />
      {ticks.map((x, i) => {
        const y = 352 - ((x + 20) / (W + 40)) * 34;
        return (
          <g key={x}>
            <path d={`M${x} ${n(y)}v${i % 3 === 0 ? 20 : 11}`} opacity=".8" />
            {i % 3 === 0 && <text x={x - 16} y={n(y + 38)} stroke="none" fill="currentColor" fontSize="12" letterSpacing="1.2" opacity=".8">{`${12 + i / 3}+00`}</text>}
          </g>
        );
      })}
      <path d="M0 150H1440" strokeDasharray="4 8" opacity=".55" />
      <text x="40" y="140" stroke="none" fill="currentColor" fontSize="12" letterSpacing="2" opacity=".8">FLOOD STAGE</text>
      <path d={hydrograph} strokeWidth="2.6" />
      <circle cx="900" cy="62" r="7" fill="#151d1c" strokeWidth="2" />
      <path d="M900 78V318" strokeDasharray="2 6" opacity=".6" />
      <text x="916" y="58" stroke="none" fill="currentColor" fontSize="12" letterSpacing="2">CREST</text>
    </>
  );
}

/* Stormslicer Radar: range rings and a beam sweep around a radar site, with a tracked storm cell and its projected path. */
const site = { x: 1010, y: 520 };
const radians = (degrees: number) => (degrees * Math.PI) / 180;
// The tracked cell moves toward 073°. Azimuths run clockwise from north, as on a radar display.
const heading = { x: Math.sin(radians(73)), y: -Math.cos(radians(73)) };
const across = { x: -heading.y, y: heading.x };

function fromSite(range: number, azimuth: number) {
  return { x: site.x + range * Math.sin(radians(azimuth)), y: site.y - range * Math.cos(radians(azimuth)) };
}

/** A lobed echo outline, stretched along the storm's heading. */
function echoOutline(cx: number, cy: number, size: number, seed: number) {
  const points: string[] = [];
  for (let i = 0; i < 60; i++) {
    const t = (i / 60) * Math.PI * 2;
    const r = size * (1 + 0.14 * Math.sin(3 * t + seed) + 0.07 * Math.sin(5 * t + seed * 1.9) + 0.04 * Math.sin(9 * t + seed * 0.7));
    const u = r * 1.45 * Math.cos(t);
    const v = r * 0.8 * Math.sin(t);
    points.push(`${n(cx + u * heading.x + v * across.x)} ${n(cy + u * heading.y + v * across.y)}`);
  }
  return `M${points.join('L')}Z`;
}

const radarCells = [
  { x: 1170, y: 292, sizes: [62, 40, 21], seed: 1.3 },
  { x: 1316, y: 492, sizes: [44, 26], seed: 4.1 },
  { x: 856, y: 214, sizes: [38, 20], seed: 2.6 },
];

function Radar() {
  const reach = 800;
  const sweepEdge = 58;
  const wedges = Array.from({ length: 16 }, (_, i) => {
    const from = fromSite(reach, sweepEdge - (i + 1) * 2.5);
    const to = fromSite(reach, sweepEdge - i * 2.5);
    return { i, d: `M${site.x} ${site.y}L${n(from.x)} ${n(from.y)}A${reach} ${reach} 0 0 1 ${n(to.x)} ${n(to.y)}Z` };
  });
  const edge = fromSite(reach, sweepEdge);
  const cell = radarCells[0];
  const step = 34; // About one radar volume of travel.
  const track = (k: number) => ({ x: cell.x + k * step * heading.x, y: cell.y + k * step * heading.y });
  const past = Array.from({ length: 8 }, (_, i) => ({ k: i + 1, ...track(-(i + 1)) }));
  const ahead = [2, 4, 6].map(k => ({ k, ...track(k) }));
  const last = ahead[ahead.length - 1];
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const p = fromSite(reach, i * 30);
        return <path key={`spoke${i}`} d={`M${site.x} ${site.y}L${n(p.x)} ${n(p.y)}`} opacity=".1" />;
      })}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={`ring${i}`} cx={site.x} cy={site.y} r={(i + 1) * 90} opacity={i % 2 ? 0.3 : 0.18} strokeDasharray={i % 2 ? undefined : '2 7'} />
      ))}
      {wedges.map(({ i, d }) => <path key={`sweep${i}`} d={d} fill="currentColor" fillOpacity={(0.15 * (1 - i / 16) ** 1.6).toFixed(3)} stroke="none" />)}
      <path d={`M${site.x} ${site.y}L${n(edge.x)} ${n(edge.y)}`} strokeWidth="1.6" opacity=".7" />
      {radarCells.flatMap(({ x, y, sizes, seed }) => sizes.map((size, level) => {
        const core = level === sizes.length - 1;
        return (
          <path
            key={`echo${x}-${level}`}
            d={echoOutline(x, y, size, seed + level * 0.8)}
            opacity={0.32 + level * 0.18}
            fill={core ? 'currentColor' : undefined}
            fillOpacity={core ? 0.14 : undefined}
            strokeWidth={core ? 1.4 : 1}
          />
        );
      }))}
      {past.map(p => <circle key={`past${p.k}`} cx={n(p.x)} cy={n(p.y)} r="3.2" fill="currentColor" stroke="none" opacity={(1 - p.k * 0.09).toFixed(2)} />)}
      <path d={`M${n(cell.x)} ${n(cell.y)}L${n(last.x)} ${n(last.y)}`} strokeWidth="1.6" strokeDasharray="6 6" />
      {ahead.map(p => (
        <g key={`ahead${p.k}`}>
          <path d={`M${n(p.x - 8 * across.x)} ${n(p.y - 8 * across.y)}L${n(p.x + 8 * across.x)} ${n(p.y + 8 * across.y)}`} strokeWidth="1.6" />
          <text x={n(p.x - 22 * across.x)} y={n(p.y - 22 * across.y)} textAnchor="middle" stroke="none" fill="currentColor" fontSize="12" letterSpacing="1.5">{p.k === 6 ? '+30 MIN' : `+${p.k * 5}`}</text>
        </g>
      ))}
      <circle cx={cell.x} cy={cell.y} r="17" strokeWidth="1.4" />
      <rect x={cell.x - 7} y={cell.y - 7} width="14" height="14" transform={`rotate(45 ${cell.x} ${cell.y})`} fill="#151d1c" strokeWidth="1.8" />
      <text x={n(cell.x - 74 * across.x)} y={n(cell.y - 74 * across.y)} textAnchor="middle" stroke="none" fill="currentColor" fontSize="12" letterSpacing="1.5" opacity=".8">N0 · 073° / 31 KT</text>
      <circle className="pdp-motif-detail" cx={site.x} cy={site.y} r="6" fill="#151d1c" strokeWidth="1.8" />
      <text x={site.x + 16} y={site.y + 26} stroke="none" fill="currentColor" fontSize="12" letterSpacing="2" opacity=".8">KTLX</text>
    </>
  );
}

/* Garmin Mosaic: sidescan swaths along a lawnmower survey, with the boat partway down its last line and depth contours around the block. */
type Point = { x: number; y: number };
const at = (p: Point, v: Point, k: number) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
const xy = (p: Point) => `${n(p.x)} ${n(p.y)}`;
const survey = { x: 1040, y: 360, lines: 4, spacing: 120, half: 330, swath: 54, progress: 0.62 };
const along = { x: Math.cos(radians(-12)), y: Math.sin(radians(-12)) };
// Port of the first line, which runs to the right. Each later line lies one spacing to its starboard.
const port0 = { x: along.y, y: -along.x };

function surveyLine(i: number) {
  const forward = i % 2 === 0;
  const dir = forward ? along : { x: -along.x, y: -along.y };
  const port = forward ? port0 : { x: -port0.x, y: -port0.y };
  const centre = at(survey, port0, ((survey.lines - 1) / 2 - i) * survey.spacing);
  return { dir, port, start: at(centre, dir, -survey.half) };
}

/** The boat's path, shifted toward port (or starboard, when negative), ending at the boat on the last line. */
function surveyPath(offset: number) {
  const turn = survey.spacing / 2;
  let d = '';
  for (let i = 0; i < survey.lines; i++) {
    const { dir, port, start } = surveyLine(i);
    const from = at(start, port, offset);
    const length = 2 * survey.half * (i === survey.lines - 1 ? survey.progress : 1);
    // The turn into line i: after an even line the boat turns to starboard, so port is on the outside; after an odd line it turns to port.
    const radius = i % 2 ? turn + offset : turn - offset;
    d += i === 0 ? `M${xy(from)}` : `A${n(radius)} ${n(radius)} 0 0 ${i % 2} ${xy(from)}`;
    d += `L${xy(at(from, dir, length))}`;
  }
  return d;
}

/** A depth contour roughly parallel to the survey lines, `across` units toward starboard of the block's centre. */
function contour(across: number, from: number, to: number, seed: number) {
  const points: string[] = [];
  for (let t = from; t <= to; t += 30) {
    const wobble = Math.sin(t / 140 + seed) * 14 + Math.sin(t / 47 + seed * 2.3) * 5;
    points.push(xy(at(at(survey, along, t), port0, -(across + wobble))));
  }
  return `M${points.join('L')}`;
}

// Three strips of pings on each side of the track, each with its own rhythm, leave a gap under the boat.
const swathStrips = [
  { offset: 13.5, dash: '1.2 1.6 .6 2.8 1.6 1.4 .5 2.2', opacity: 0.44 },
  { offset: 29.5, dash: '.8 2.4 1.4 1.8 .5 3.2 1 1.4', opacity: 0.32 },
  { offset: 45.5, dash: '.5 2.8 1 2 .4 3.6 .8 2.4', opacity: 0.22 },
];
const contours = [
  { across: -480, from: -1150, to: 600 },
  { across: -390, from: -1150, to: 600 },
  { across: -300, from: -1150, to: 600 },
  { across: -180, from: -1150, to: -510 },
  { across: -60, from: -1150, to: -510 },
  { across: 60, from: -1150, to: -510 },
  { across: 180, from: -1150, to: -510 },
  { across: 300, from: -1150, to: 600 },
  { across: 390, from: -1150, to: 600 },
];

function Sonar() {
  const last = surveyLine(survey.lines - 1);
  const boat = at(last.start, last.dir, 2 * survey.half * survey.progress);
  const planned = at(last.start, last.dir, 2 * survey.half);
  const heading = (Math.atan2(last.dir.y, last.dir.x) * 180) / Math.PI;
  const ahead = at(boat, last.dir, 92);
  const label = (p: Point, text: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={n(p.x)} y={n(p.y)} transform={`rotate(-12 ${n(p.x)} ${n(p.y)})`} textAnchor={anchor} stroke="none" fill="currentColor" fontSize="12" letterSpacing="1.5" opacity=".8">{text}</text>
  );
  return (
    <>
      {contours.map(({ across, from, to }, i) => (
        <path key={`contour${across}`} d={contour(across, from, to, i * 1.7)} opacity={i % 3 === 2 ? 0.28 : 0.16} />
      ))}
      <path d={surveyPath(0)} stroke="#151d1c" strokeWidth={survey.swath * 2} strokeOpacity=".88" />
      <g className="pdp-motif-texture">
        {swathStrips.flatMap(({ offset, dash, opacity }) => [1, -1].map(side => (
          <path key={`strip${offset * side}`} d={surveyPath(offset * side)} strokeWidth="15.5" strokeDasharray={dash} strokeDashoffset={side < 0 ? 5.3 : 0} opacity={opacity} />
        )))}
      </g>
      {[1, -1].map(side => <path key={`edge${side}`} d={surveyPath(survey.swath * side)} opacity=".45" />)}
      <path d={surveyPath(0)} strokeDasharray="3 5" opacity=".55" />
      <path d={`M${xy(boat)}L${xy(planned)}`} strokeDasharray="2 7" opacity=".45" />
      <path d={`M${xy(at(boat, last.port, survey.swath))}L${xy(at(boat, last.port, -survey.swath))}`} strokeWidth="2.2" />
      <circle className="pdp-motif-detail" cx={n(boat.x)} cy={n(boat.y)} r="22" strokeDasharray="2 5" opacity=".6" />
      <path d="M0-15L10 11L0 5L-10 11Z" transform={`translate(${xy(boat)}) rotate(${n(heading + 90)})`} fill="currentColor" stroke="none" />
      {label(at(ahead, last.port, 30), 'PORT')}
      {label(at(ahead, last.port, -22), 'STBD')}
      {label(at(at(survey, along, 280), port0, -256), '20 CM GRID · EPSG 32615', 'end')}
    </>
  );
}

const motifs: Record<ProductMotifName, () => React.JSX.Element> = {
  strata: Strata,
  parcels: Parcels,
  field: Field,
  levee: Levee,
  radar: Radar,
  sonar: Sonar,
};

export function ProductMotif({ name, className = 'pdp-motif' }: { name: ProductMotifName; className?: string }) {
  const Motif = motifs[name];
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fontFamily="var(--font-plex-mono), monospace" aria-hidden="true" focusable="false">
      <Motif />
    </svg>
  );
}
