import { useEffect, useRef, useState } from 'react';
import { Barcode, HazardBar, Stamp } from '../components/Bits';
import { pad2 } from '../game/logic';
import type { ActiveRound, Player } from '../game/types';
import { CATEGORY_NAMES } from '../game/words';

const HOLD_MS = 650;

interface PassProps {
  round: ActiveRound;
  players: Player[];
  crateId: string;
  onOpenCard: () => void;
  onHidePass: () => void;
}

/** Big press-and-hold button. The hazard bar fills while the thumb stays down. */
function HoldButton({ onComplete }: { onComplete: () => void }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const holdingRef = useRef(false);
  const doneRef = useRef(false);
  const [holding, setHolding] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [opening, setOpening] = useState(false);

  const clearRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const begin = () => {
    if (holdingRef.current || doneRef.current) return;
    holdingRef.current = true;
    startRef.current = performance.now();
    setHolding(true);
    setNudge(false);

    const tick = (now: number) => {
      if (!holdingRef.current) return;
      const progress = Math.min(1, (now - startRef.current) / HOLD_MS);
      btnRef.current?.style.setProperty('--fill', `${(progress * 100).toFixed(1)}%`);
      if (progress >= 1) {
        holdingRef.current = false;
        doneRef.current = true;
        rafRef.current = null;
        setHolding(false);
        setOpening(true);
        if (typeof navigator.vibrate === 'function') navigator.vibrate(20);
        onComplete();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const cancel = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    clearRaf();
    const heldMs = performance.now() - startRef.current;
    setHolding(false);
    btnRef.current?.style.setProperty('--fill', '0%');
    if (heldMs > 160 && heldMs < HOLD_MS) setNudge(true);
  };

  useEffect(
    () => () => {
      holdingRef.current = false;
      clearRaf();
    },
    [],
  );

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`hold-btn${holding ? ' is-holding' : ''}`}
        aria-label="Hold to open your card"
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          event.preventDefault();
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Pointer capture is a nice-to-have; holding still works without it.
          }
          begin();
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onKeyDown={(event) => {
          if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
            event.preventDefault();
            begin();
          }
        }}
        onKeyUp={(event) => {
          if (event.key === ' ' || event.key === 'Enter') cancel();
        }}
        onBlur={cancel}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span className="hold-btn__fill" aria-hidden="true" />
        <span className="hold-btn__label">{opening ? 'OPENING…' : 'HOLD TO OPEN'}</span>
      </button>
      <p className={`hold-hint${nudge ? ' hold-hint--nudge' : ''}`} role="status">
        {nudge ? 'KEEP HOLDING UNTIL THE BAR FILLS' : 'TAP AND HOLD · RELEASE TO CANCEL'}
      </p>
    </>
  );
}

function wordSizeClass(word: string): string {
  const length = word.length;
  if (length <= 8) return 'crate-card__word--xl';
  if (length <= 11) return 'crate-card__word--lg';
  if (length <= 16) return 'crate-card__word--md';
  return 'crate-card__word--sm';
}

function CrateCard({
  contraband,
  word,
  categoryLabel,
  crateId,
  roundNumber,
  cardNumber,
}: {
  contraband: boolean;
  word: string;
  categoryLabel: string;
  crateId: string;
  roundNumber: number;
  cardNumber: number;
}) {
  if (contraband) {
    return (
      <article className="crate-card crate-card--contraband" aria-label="Contraband tag. You are the Stowaway.">
        <div className="hazard hazard--thin crate-card__tape" aria-hidden="true" />
        <header className="crate-card__head">
          <span>UNLISTED CARGO TAG</span>
          <span>NO. {pad2(cardNumber)}</span>
        </header>
        <div className="crate-card__body">
          <div className="crate-card__kicker">CONTRABAND · EYES ONLY</div>
          <div className="crate-card__stow">
            YOU ARE THE
            <br />
            STOWAWAY
          </div>
          <p className="crate-card__brief">
            You do not know the secret word. Listen to the hints, blend in, and do not get caught.
          </p>
          <Stamp tone="ink" tilt={4} className="crate-card__stamp">
            SEIZED
          </Stamp>
        </div>
        <footer className="crate-card__foot">
          <Barcode value="NO MANIFEST ENTRY" width={150} height={24} />
          <div className="crate-card__id">
            CRATE {crateId}
            <br />
            ROUND {pad2(roundNumber)}
          </div>
        </footer>
      </article>
    );
  }

  return (
    <article className="crate-card crate-card--plain" aria-label="Cargo tag with your secret word">
      <div className="hazard hazard--thin crate-card__tape" aria-hidden="true" />
      <header className="crate-card__head">
        <span>STOWAWAY CARGO TAG</span>
        <span>NO. {pad2(cardNumber)}</span>
      </header>
      <div className="crate-card__body">
        <div className="crate-card__kicker">SECRET CARGO · DO NOT READ ALOUD</div>
        <div className={`crate-card__word ${wordSizeClass(word)}`}>{word}</div>
        <div className="crate-card__cat">CATEGORY · {categoryLabel.toUpperCase()}</div>
        <p className="crate-card__brief">Give ONE word as a hint. Never say the secret word.</p>
        <Stamp tone="yellow" tilt={-5} className="crate-card__stamp">
          VERIFIED
        </Stamp>
      </div>
      <footer className="crate-card__foot">
        <Barcode value={`CRATE ${crateId}`} width={136} height={24} />
        <div className="crate-card__id">
          CRATE {crateId}
          <br />
          ROUND {pad2(roundNumber)}
        </div>
      </footer>
    </article>
  );
}

export function PassScreen({ round, players, crateId, onOpenCard, onHidePass }: PassProps) {
  const player = players[round.cardIndex];
  if (!player) return null;

  const total = players.length;
  const isLast = round.cardIndex === total - 1;
  const nextPlayer = isLast ? null : players[round.cardIndex + 1];
  const categoryLabel = CATEGORY_NAMES[round.word.category];
  const isStowaway = player.id === round.stowawayId;
  const contraband = isStowaway && round.mode === 'blank';
  const cardWord = isStowaway && round.mode === 'decoy' ? round.word.decoy : round.word.crew;

  if (!round.cardOpen) {
    return (
      <section className="screen pass" key={`cover-${player.id}`}>
        <div className="pass__tags">
          <span className="tagchip">
            CARD <b>{pad2(round.cardIndex + 1)}/{pad2(total)}</b>
          </span>
          <span className="tagchip">
            CATEGORY <b>{categoryLabel.toUpperCase()}</b>
          </span>
        </div>

        <div className="seat panel panel--bolted">
          <HazardBar thin className="seat__hazard" />
          <Stamp tone="yellow" tilt={5} className="seat__stamp">
            NEXT UP
          </Stamp>
          <div className="seat__body">
            <div className="micro">PASS THE PHONE TO</div>
            <div className={`seat__name${player.name.length > 9 ? ' seat__name--long' : ''}`}>{player.name}</div>
            <div className="seat__note">
              Card {round.cardIndex + 1} of {total} · Keep it to yourself
            </div>
          </div>
        </div>

        <div className="hold-wrap">
          <HoldButton onComplete={onOpenCard} />
        </div>

        <div className="slots" aria-hidden="true">
          {players.map((p, index) => (
            <span
              key={p.id}
              className={`slot${index < round.cardIndex ? ' is-done' : index === round.cardIndex ? ' is-now' : ''}`}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="screen pass pass--card" key={`card-${player.id}`}>
      <div className="pass__tags">
        <span className="tagchip">
          CARD <b>{pad2(round.cardIndex + 1)}/{pad2(total)}</b>
        </span>
        <span className="tagchip tagchip--warn">DO NOT SHOW ANYONE</span>
      </div>

      <div className="tag-stage">
        <div className="slot-lip" aria-hidden="true" />
        <CrateCard
          contraband={contraband}
          word={cardWord}
          categoryLabel={categoryLabel}
          crateId={crateId}
          roundNumber={round.number}
          cardNumber={round.cardIndex + 1}
        />
      </div>

      <div className="actionbar">
        <button type="button" className="btn btn--primary btn--xl" onClick={onHidePass}>
          <span>{isLast ? 'HIDE & FINISH' : 'HIDE & PASS'}</span>
          <span aria-hidden="true">→</span>
        </button>
        <p className="actionbar__sub">
          {nextPlayer ? `NEXT · ${nextPlayer.name.toUpperCase()}` : 'NEXT · TABLE TALK'}
        </p>
      </div>
    </section>
  );
}
