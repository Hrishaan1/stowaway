import { ScoreTable } from '../components/Bits';
import { pad2 } from '../game/logic';
import type { Player } from '../game/types';

interface ScoresProps {
  players: Player[];
  completedRounds: number;
  crateId: string;
  onBack: () => void;
}

export function ScoresScreen({ players, completedRounds, crateId, onBack }: ScoresProps) {
  const hasScores = completedRounds > 0 && players.some((player) => player.crewWins + player.stowawayWins > 0);
  return (
    <section className="screen scores">
      <div className="screen-head">
        <div className="eyebrow">CRATE {crateId} · MANIFEST LOG</div>
        <h1 className="h-stencil">CREW LOG</h1>
      </div>

      <div className="log-stats panel panel--bolted">
        <div>
          <strong>{pad2(completedRounds)}</strong>
          <span>ROUNDS SEALED</span>
        </div>
        <div>
          <strong>{pad2(players.length)}</strong>
          <span>CREW ON MANIFEST</span>
        </div>
      </div>

      {hasScores ? (
        <ScoreTable players={players} />
      ) : (
        <div className="empty-log panel">
          <strong>NO ROUNDS SEALED YET</strong>
          <span>Finish a round to open the log. Scores stay on this phone, even offline.</span>
        </div>
      )}

      <p className="fineprint">
        Each time the group catches the Stowaway, every other player earns one Crew win. Each time the group accuses
        someone else, the Stowaway earns one Stowaway win. The Stowaway never repeats back to back.
      </p>

      <div className="actionbar">
        <button type="button" className="btn btn--outline" onClick={onBack}>
          ← BACK TO MANIFEST
        </button>
      </div>
    </section>
  );
}
