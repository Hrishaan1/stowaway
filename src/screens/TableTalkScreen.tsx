import { Stamp } from '../components/Bits';
import { pad2 } from '../game/logic';
import type { ActiveRound, Player } from '../game/types';
import { CATEGORY_NAMES } from '../game/words';

interface TableTalkProps {
  round: ActiveRound;
  players: Player[];
  onStartVote: () => void;
}

export function TableTalkScreen({ round, players, onStartVote }: TableTalkProps) {
  const starter = players[0];
  return (
    <section className="screen talk">
      <div className="screen-head">
        <div className="eyebrow">ROUND {pad2(round.number)} · TABLE TALK</div>
        <h1 className="h-stencil">ONE WORD EACH</h1>
      </div>

      <ol className="howto">
        <li>
          <b>01</b>
          <span>
            <strong>Start with {starter.name}.</strong> Go around once. Each crew member says ONE word about the secret
            word.
          </span>
        </li>
        <li>
          <b>02</b>
          <span>
            <strong>Never say the word.</strong> Do not repeat another player's hint.
          </span>
        </li>
        <li>
          <b>03</b>
          <span>
            <strong>Crew:</strong> prove you know the word, but do not make it too easy.
          </span>
        </li>
        <li>
          <b>04</b>
          <span>
            <strong>Stowaway:</strong> listen close, blend in, and do not get caught.
          </span>
        </li>
      </ol>

      <div className="cat-plate panel panel--bolted">
        <div>
          <div className="cat-plate__label">SECRET CARGO CATEGORY</div>
          <div className="cat-plate__name">{CATEGORY_NAMES[round.word.category]}</div>
        </div>
        <Stamp tone="orange" tilt={-4}>
          ONE WORD
        </Stamp>
      </div>

      <div className="order">
        <div className="sec-head">
          <span>SPEAKING ORDER</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="sec-head__meta">{pad2(players.length)} CREW</span>
        </div>
        <ol className="order-list">
          {players.map((player, index) => (
            <li className="order-row" key={player.id}>
              <span className="order-row__no" aria-hidden="true">
                {pad2(index + 1)}
              </span>
              <span className="order-row__name">{player.name}</span>
              {index === 0 && <span className="order-row__tag">STARTS</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="actionbar">
        <button type="button" className="btn btn--primary btn--xl" onClick={onStartVote}>
          <span>OPEN VOTING</span>
          <span aria-hidden="true">→</span>
        </button>
        <p className="actionbar__sub">NO MORE PEEKING AT CARDS</p>
      </div>
    </section>
  );
}
