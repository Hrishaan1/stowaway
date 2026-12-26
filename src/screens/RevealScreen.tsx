import { ScoreTable, Stamp } from '../components/Bits';
import { pad2 } from '../game/logic';
import type { ActiveRound, Player } from '../game/types';
import { CATEGORY_NAMES } from '../game/words';

interface RevealProps {
  round: ActiveRound;
  players: Player[];
  onNextRound: () => void;
  onHome: () => void;
}

function revealWordClass(word: string): string {
  const length = word.length;
  if (length <= 8) return 'word-panel__word--xl';
  if (length <= 12) return 'word-panel__word--lg';
  if (length <= 18) return 'word-panel__word--md';
  return 'word-panel__word--sm';
}

export function RevealScreen({ round, players, onNextRound, onHome }: RevealProps) {
  const stowaway = players.find((player) => player.id === round.stowawayId);
  const accused = players.find((player) => player.id === round.accusedId);
  if (!stowaway || !accused || !round.winner) return null;

  const crewWon = round.winner === 'crew';
  const crewCount = players.length - 1;
  const nextRound = round.number + 1;
  const stowCard = round.mode === 'decoy' ? round.word.decoy : 'BLANK';

  return (
    <section className="screen reveal">
      <div className="eyebrow">ROUND {pad2(round.number)} · CRATE OPENED</div>

      <div className={`verdict ${crewWon ? 'verdict--crew' : 'verdict--stowaway'}`}>
        <div className="hazard hazard--thin verdict__tape" aria-hidden="true" />
        <div className="verdict__inner">
          <div className="verdict__label">VERDICT · ROUND {pad2(round.number)} SEALED</div>
          <div className="verdict__win">{crewWon ? 'CREW WINS' : 'STOWAWAY WINS'}</div>
          <div className="verdict__why">
            {crewWon ? `${stowaway.name} got caught` : `${accused.name} took the fall`}
          </div>
        </div>
      </div>

      <div className="panel panel--bolted reveal-stow">
        <span className="micro">THE STOWAWAY WAS</span>
        <strong className={`reveal-name${stowaway.name.length > 9 ? ' reveal-name--long' : ''}`}>{stowaway.name}</strong>
        <Stamp tone="orange" tilt={crewWon ? -4 : 4}>
          {crewWon ? 'CAUGHT' : 'ESCAPED'}
        </Stamp>
      </div>

      <div className="reveal-grid">
        <div className="panel word-panel word-panel--real">
          <span className="micro">REAL SECRET WORD</span>
          <strong className={`word-panel__word ${revealWordClass(round.word.crew)}`}>{round.word.crew}</strong>
          <span className="word-panel__cat">CATEGORY · {CATEGORY_NAMES[round.word.category].toUpperCase()}</span>
        </div>
        <div className="panel word-panel word-panel--stow">
          <span className="micro">{round.mode === 'decoy' ? "STOWAWAY'S CARD SAID" : "STOWAWAY'S CARD"}</span>
          <strong className={`word-panel__word word-panel__word--alt ${revealWordClass(stowCard)}`}>{stowCard}</strong>
          <span className="word-panel__cat">
            {round.mode === 'decoy' ? 'A SIMILAR WORD · THEY DID NOT KNOW' : 'CONTRABAND TAG · THEY KNEW'}
          </span>
        </div>
      </div>

      <div className="accused-line">
        You accused <strong>{accused.name}</strong> — {crewWon ? 'the right call.' : 'the wrong crate.'}
      </div>

      <div className="points-line">
        {crewWon ? `+1 CREW WIN · ${crewCount} CREW MEMBERS` : `+1 STOWAWAY WIN · ${stowaway.name.toUpperCase()}`}
      </div>

      <div>
        <div className="sec-head">
          <span>CREW LOG</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="sec-head__meta">{pad2(players.length)} CREW</span>
        </div>
        <ScoreTable players={players} compact />
      </div>

      <div className="actionbar">
        <button type="button" className="btn btn--primary btn--xl" onClick={onNextRound}>
          <span>NEXT ROUND · {pad2(nextRound)}</span>
          <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onHome}>
          BACK TO MANIFEST
        </button>
      </div>
    </section>
  );
}
