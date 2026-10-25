import { cn } from "cn";

const GRID = 21;

/** Deterministic pseudo-random modules (an LCG), so server and client render the same art. */
function modulesFor(seed: number): boolean[] {
  let state = seed >>> 0 || 1;
  const cells: boolean[] = [];
  for (let i = 0; i < GRID * GRID; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    cells.push(state / 2 ** 32 > 0.52);
  }
  return cells;
}

function inFinderZone(x: number, y: number): boolean {
  const near = (v: number) => v < 8;
  const far = (v: number) => v > GRID - 9;
  return (near(x) && near(y)) || (far(x) && near(y)) || (near(x) && far(y));
}

/**
 * Decorative, non-scannable QR-style artwork. Purely visual - it encodes
 * nothing, so it's hidden from assistive tech.
 */
export function QrArt({
  seed = 7,
  className,
  moduleClassName = "fill-current",
  eyeClassName = "fill-current",
  rounded = true,
}: {
  seed?: number;
  className?: string;
  moduleClassName?: string;
  eyeClassName?: string;
  rounded?: boolean;
}) {
  const cells = modulesFor(seed);
  const radius = rounded ? 0.32 : 0;

  return (
    <svg viewBox={`0 0 ${GRID} ${GRID}`} className={cn("block", className)} aria-hidden="true">
      <g className={moduleClassName}>
        {cells.map((on, index) => {
          const x = index % GRID;
          const y = Math.floor(index / GRID);
          if (!on || inFinderZone(x, y)) return null;
          return <rect key={index} x={x + 0.08} y={y + 0.08} width={0.84} height={0.84} rx={radius} />;
        })}
      </g>
      {[
        [0, 0],
        [GRID - 7, 0],
        [0, GRID - 7],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} className={eyeClassName}>
          <rect
            x={x + 0.5}
            y={y + 0.5}
            width={6}
            height={6}
            rx={rounded ? 1.8 : 0}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
          />
          <rect x={x + 2} y={y + 2} width={3} height={3} rx={rounded ? 0.9 : 0} />
        </g>
      ))}
    </svg>
  );
}
