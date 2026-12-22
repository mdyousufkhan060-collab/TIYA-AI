import React from 'react';

/**
 * 🔒 Dec 22 2026 17:30 (owner): the big white ring on the ball's edge turns all the time — three white arcs with three
 * glowing beads riding on them, like data going round. Slow when quiet, fast when anyone talks. Phone (NeonHome) and
 * PC (NeonPcHome) both; the parent's animation loop turns the <g> (ref). Its own file.
 */
export const BallRim = React.forwardRef<SVGGElement, { cx: number; cy: number; r: number; color: string; w: number }>(
  ({ cx, cy, r, color, w }, ref) => {
    const c = 2 * Math.PI * r, arc = c * 0.2, gap = c / 3 - arc;
    const beads = [0, 120, 240].map((deg, i) => {
      const a = (deg * Math.PI) / 180;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), fill: i === 0 ? '#fff' : i === 1 ? color : '#c45cff' };
    });
    return (
      <>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth={w * 0.35} />
        <g ref={ref}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={w} strokeLinecap="round"
            strokeDasharray={`${arc} ${gap}`} style={{ filter: `drop-shadow(0 0 ${w * 1.2}px ${color})` }} />
          {beads.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={w * 1.15} fill={b.fill} stroke="#fff" strokeWidth={w * 0.4} style={{ filter: `drop-shadow(0 0 ${w * 1.5}px ${color})` }} />
          ))}
        </g>
      </>
    );
  },
);
BallRim.displayName = 'BallRim';
