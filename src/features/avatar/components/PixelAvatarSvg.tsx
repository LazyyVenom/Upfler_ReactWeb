import React, { useMemo } from "react";
import type { PixelAvatarConfig } from "../types/avatar";
import { buildAvatarShapes } from "../utils/avatarShapes";

interface PixelAvatarSvgProps {
  config: PixelAvatarConfig;
  size?: number;
  className?: string;
}

const PixelAvatarSvg: React.FC<PixelAvatarSvgProps> = ({
  config,
  size = 120,
  className = "",
}) => {
  const shapes = useMemo(() => buildAvatarShapes(config), [config]);

  return (
    <svg
      data-replay-block=""
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`select-none ${className}`}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
    >
      {shapes.map((s, i) =>
        "rects" in s ? (
          <g key={i} fill={s.fill} opacity={s.opacity}>
            {s.rects.map(([x, y, w, h], j) => (
              <rect key={j} x={x} y={y} width={w} height={h} />
            ))}
          </g>
        ) : "points" in s ? (
          <polygon key={i} points={s.points} fill={s.fill} />
        ) : (
          <rect
            key={i}
            x={s.x}
            y={s.y}
            width={s.w}
            height={s.h}
            fill={s.fill}
            opacity={s.opacity}
          />
        ),
      )}
    </svg>
  );
};

export default PixelAvatarSvg;
