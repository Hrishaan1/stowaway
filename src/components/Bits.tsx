import type { CSSProperties, ReactNode } from 'react';
import type { Player } from '../game/types';

export function HazardBar({ thin = false, className = '' }: { thin?: boolean; className?: string }) {
  return <div className={`hazard${thin ? ' hazard--thin' : ''}${className ? ` ${className}` : ''}`} aria-hidden="true" />;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** A deterministic fake barcode generated from its label. */
export function Barcode({
  value,
  width = 132,
  height = 28,
  showText = true,
  className = '',
}: {
  value: string;
  width?: number;
  height?: number;
  showText?: boolean;
  className?: string;
}) {
  const bars: { x: number; w: number }[] = [];
  let seed = hashString(value);
  let x = 0;
  let isBar = true;
  for (let i = 0; i < 46; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const w = 1 + (seed % (isBar ? 3 : 2));
    if (isBar) bars.push({ x, w });
    x += w;
    isBar = !isBar;
  }
  return (
    <span className={`barcode${className ? ` ${className}` : ''}`} style={{ width }} aria-hidden="true">
      <svg
        className="barcode__svg"
        viewBox={`0 0 ${Math.max(x, 1)} 10`}
        preserveAspectRatio="none"
        style={{ height }}
        focusable="false"
      >
        {bars.map((bar, index) => (
          <rect key={index} x={bar.x} y={0} width={bar.w} height={10} fill="currentColor" />
        ))}
      </svg>
      {showText && <span className="barcode__text">{value}</span>}
    </span>
  );
}

/** A stamped ink label. Tilt is set with a CSS custom property. */
export function Stamp({
  children,
  tone = 'orange',
  tilt = -5,
  className = '',
}: {
  children: ReactNode;
  tone?: 'orange' | 'yellow' | 'ink';
  tilt?: number;
  className?: string;
}) {
  return (
    <span
      className={`stamp stamp--${tone}${className ? ` ${className}` : ''}`}
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
    >
      {children}
    </span>
  );
}

/** Per-player score table: Crew wins and Stowaway wins. */
export function ScoreTable({ players, compact = false }: { players: Player[]; compact?: boolean }) {
  const anyScores = players.some((p) => p.crewWins + p.stowawayWins > 0);
  const maxTotal = Math.max(0, ...players.map((p) => p.crewWins + p.stowawayWins));
  const leaderCount = players.filter((p) => p.crewWins + p.stowawayWins === maxTotal).length;
  // Only stamp TOP when there is a real top group, not when almost everyone is tied.
  const showTop = anyScores && maxTotal > 0 && leaderCount < players.length;
  return (
    <div className={`score-table${compact ? ' score-table--compact' : ''}`} role="table" aria-label="Crew scores">
      <div className="score-row score-row--head" role="row">
        <span role="columnheader">CREW MEMBER</span>
        <span role="columnheader">CREW</span>
        <span role="columnheader">STOWAWAY</span>
      </div>
      {players.map((player, index) => {
        const total = player.crewWins + player.stowawayWins;
        const isLeader = showTop && total === maxTotal;
        return (
          <div className={`score-row${isLeader ? ' is-leader' : ''}`} role="row" key={player.id}>
            <span className="score-name" role="cell">
              <i className="score-no" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </i>
              <span className="score-name__text">{player.name}</span>
              {isLeader && <em className="score-top">TOP</em>}
            </span>
            <span className="score-num" role="cell" aria-label={`${player.crewWins} crew wins`}>
              {player.crewWins}
            </span>
            <span className="score-num score-num--stow" role="cell" aria-label={`${player.stowawayWins} stowaway wins`}>
              {player.stowawayWins}
            </span>
          </div>
        );
      })}
    </div>
  );
}
