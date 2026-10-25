import type { CornerDotType, CornerSquareType, DotType } from "qr-code-styling";

/**
 * Tiny SVG previews of each `qr-code-styling` shape, so style pickers show
 * what a choice looks like instead of only naming it.
 */

const GLYPH_CLASS = "size-4.5 shrink-0";

/** Square with its top-left and bottom-right corners rounded by `r` - the "classy" leaf. */
function leafPath(x: number, y: number, s: number, r: number): string {
  return `M${x + r} ${y}H${x + s}V${y + s - r}Q${x + s} ${y + s} ${x + s - r} ${y + s}H${x}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
}

function DotShape({ type, x, y, s }: { type: DotType; x: number; y: number; s: number }) {
  switch (type) {
    case "dots":
      return <circle cx={x + s / 2} cy={y + s / 2} r={s / 2} />;
    case "rounded":
      return <rect x={x} y={y} width={s} height={s} rx={s * 0.3} />;
    case "extra-rounded":
      return <rect x={x} y={y} width={s} height={s} rx={s * 0.46} />;
    case "classy":
      return <path d={leafPath(x, y, s, s * 0.45)} />;
    case "classy-rounded":
      return <path d={leafPath(x, y, s, s * 0.7)} />;
    default:
      return <rect x={x} y={y} width={s} height={s} />;
  }
}

export function DotGlyph({ type }: { type: DotType }) {
  return (
    <svg viewBox="0 0 18 18" className={GLYPH_CLASS} aria-hidden="true">
      <g className="fill-current">
        <DotShape type={type} x={1} y={1} s={7} />
        <DotShape type={type} x={10} y={1} s={7} />
        <DotShape type={type} x={1} y={10} s={7} />
        <DotShape type={type} x={10} y={10} s={7} />
      </g>
    </svg>
  );
}

export function EyeFrameGlyph({ type }: { type: CornerSquareType }) {
  const common = { className: "fill-none stroke-current", strokeWidth: 3 };
  return (
    <svg viewBox="0 0 18 18" className={GLYPH_CLASS} aria-hidden="true">
      {type === "dot" ? (
        <circle cx="9" cy="9" r="7" {...common} />
      ) : (
        <rect x="2" y="2" width="14" height="14" rx={type === "extra-rounded" ? 5 : 0} {...common} />
      )}
      <rect x="6.5" y="6.5" width="5" height="5" className="fill-current opacity-40" />
    </svg>
  );
}

export function EyeDotGlyph({ type }: { type: CornerDotType }) {
  return (
    <svg viewBox="0 0 18 18" className={GLYPH_CLASS} aria-hidden="true">
      <rect x="1.5" y="1.5" width="15" height="15" rx="3" className="fill-none stroke-current opacity-40" strokeWidth="2" />
      {type === "dot" ? (
        <circle cx="9" cy="9" r="4" className="fill-current" />
      ) : (
        <rect x="5" y="5" width="8" height="8" className="fill-current" />
      )}
    </svg>
  );
}
