import { pad2 } from '../game/logic';
import type { ActiveRound, Player } from '../game/types';

interface VoteProps {
  round: ActiveRound;
  players: Player[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSeal: () => void;
}

export function VoteScreen({ round, players, selectedId, onSelect, onSeal }: VoteProps) {
  const selected = players.find((player) => player.id === selectedId) ?? null;
  return (
    <section className="screen vote">
      <div className="screen-head">
        <div className="eyebrow">ROUND {pad2(round.number)} · VOTE</div>
        <h1 className="h-stencil">
          WHO IS THE
          <br />
          STOWAWAY?
        </h1>
      </div>

      <p className="vote-intro">
        Talk it out. When the group agrees, tap one name and seal the vote. Crew wins only if you catch the real
        Stowaway.
      </p>

      <div className="vote-list" role="group" aria-label="Choose who you think is the Stowaway">
        {players.map((player, index) => (
          <button
            key={player.id}
            type="button"
            className="vote-row"
            aria-pressed={selectedId === player.id}
            onClick={() => onSelect(player.id)}
          >
            <span className="vote-row__no" aria-hidden="true">
              {pad2(index + 1)}
            </span>
            <span className="vote-row__name">{player.name}</span>
            <span className="vote-row__mark" aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="actionbar">
        <button type="button" className="btn btn--primary btn--xl" disabled={!selected} onClick={onSeal}>
          <span>{selected ? `SEAL VOTE · ${selected.name.toUpperCase()}` : 'SELECT A SUSPECT'}</span>
          <span aria-hidden="true">→</span>
        </button>
        <p className="actionbar__sub">{selected ? 'THIS LOCKS THE ACCUSATION' : 'TAP A NAME ABOVE'}</p>
      </div>
    </section>
  );
}
