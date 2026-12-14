"use client";

import { forwardRef, useId } from "react";
import { NOD, cutGeometry } from "@/lib/nod";

type IconProps = {
  size?: number | string;
  small?: boolean;
  className?: string;
  title?: string;
  /** Animated source: exposes the path and cut for GSAP */
  animated?: boolean;
};

/** The Nod N on its Lilac tile. Built from the construction numbers, never from type. */
export const NodIcon = forwardRef<SVGSVGElement, IconProps>(function NodIcon(
  { size = 40, small = false, className, title, animated = false },
  ref,
) {
  const id = useId().replace(/:/g, "");
  const cut = cutGeometry(small ? NOD.cutWidthSmall : NOD.cutWidth);
  return (
    <svg
      ref={ref}
      viewBox="0 0 240 240"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g data-nod-tile style={{ transformOrigin: "120px 220px", transformBox: "view-box" }}>
        <rect width="240" height="240" rx={NOD.radius} fill="var(--nb-lilac)" />
        <mask id={`cut-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
          <rect width="240" height="240" fill="#fff" />
          <g transform={`translate(${cut.x} ${cut.y}) rotate(${cut.angleDeg})`}>
            <rect
              data-nod-cut
              x={animated ? 0 : -cut.width / 2}
              y={-cut.length / 2}
              width={animated ? 0 : cut.width}
              height={cut.length}
              fill="#000"
            />
          </g>
        </mask>
        <path
          data-nod-n
          d={NOD.path}
          fill="none"
          stroke="var(--nb-ink)"
          strokeWidth={NOD.stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          mask={`url(#cut-${id})`}
          pathLength={animated ? 1 : undefined}
          strokeDasharray={animated ? 1 : undefined}
          strokeDashoffset={animated ? 1.01 : undefined}
        />
      </g>
    </svg>
  );
});

/** The N alone (no tile), in Ink or White */
export function NodMark({
  size = 40,
  color = "var(--nb-white)",
  className,
  full = false,
}: {
  size?: number | string;
  color?: string;
  className?: string;
  /** use the 240-unit tile frame so it overlays the tile exactly */
  full?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const cut = cutGeometry();
  return (
    <svg viewBox={full ? "0 0 240 240" : "30 20 190 190"} width={size} height={size} className={className} aria-hidden>
      <mask id={`m-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
        <rect width="240" height="240" fill="#fff" />
        <rect
          x={-cut.width / 2}
          y={-cut.length / 2}
          width={cut.width}
          height={cut.length}
          fill="#000"
          transform={`translate(${cut.x} ${cut.y}) rotate(${cut.angleDeg})`}
        />
      </mask>
      <path
        d={NOD.path}
        fill="none"
        stroke={color}
        strokeWidth={NOD.stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        mask={`url(#m-${id})`}
      />
    </svg>
  );
}

/** Reverse lockup for dark surfaces: Lilac tile, White wordmark. */
export function Lockup({ height = 34, className }: { height?: number; className?: string }) {
  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: height * 0.2, height }}
      aria-label="Nodbug"
      role="img"
    >
      <NodIcon size={height} small={height < 32} />
      <Wordmark height={height} />
    </span>
  );
}

export function Wordmark({ height = 34 }: { height?: number }) {
  return (
    <span
      aria-hidden
      style={{
        fontFamily: "var(--nb-font-display)",
        fontWeight: 700,
        fontSize: height * 0.74,
        letterSpacing: "-0.025em",
        lineHeight: 1,
        color: "var(--nb-white)",
        transform: "translateY(-0.04em)",
      }}
    >
      nodbug
    </span>
  );
}
