import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Barcode, Stamp } from '../components/Bits';
import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, pad2 } from '../game/logic';
import type { CardMode, CategoryChoice, GameState } from '../game/types';
import { CATEGORY_OPTIONS } from '../game/words';

interface SetupProps {
  state: GameState;
  onAddPlayer: (name: string) => string | null;
  onRemovePlayer: (id: string) => void;
  onSetCategory: (category: CategoryChoice) => void;
  onSetMode: (mode: CardMode) => void;
  onStart: () => void;
  onOpenScores: () => void;
  onReset: () => void;
}

export function SetupScreen({
  state,
  onAddPlayer,
  onRemovePlayer,
  onSetCategory,
  onSetMode,
  onStart,
  onOpenScores,
  onReset,
}: SetupProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const playerCount = state.players.length;
  const full = playerCount >= MAX_PLAYERS;
  const canStart = playerCount >= MIN_PLAYERS;
  const nextRound = state.completedRounds + 1;

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (full) return;
    const message = onAddPlayer(name);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    setName('');
    inputRef.current?.focus();
  };

  return (
    <section className="screen setup">
      <header className="hero">
        <div className="hero__top">
          <span className="micro">PASS &amp; PLAY · SOCIAL DEDUCTION</span>
          <span className="hero__stamp-wrap">
            <Stamp tone="yellow" tilt={4}>
              KEEP SEALED
            </Stamp>
          </span>
        </div>
        <h1 className="logo">STOWAWAY</h1>
        <div className="strip" aria-label="One phone, 3 to 12 crew, one contraband">
          <span>ONE PHONE</span>
          <span>3–12 CREW</span>
          <span>ONE CONTRABAND</span>
        </div>
        <p className="hero__lede">
          Everyone gets the same secret word — except the Stowaway. Pass the phone, give one-word hints, then vote out
          the fake.
        </p>
        <div className="hero__foot">
          <Barcode value={`CRATE ${state.crateId}`} width={150} height={26} />
          <span className="hero__foot-note">
            MANIFEST
            <br />
            NO. {pad2(state.completedRounds + 1)}
          </span>
        </div>
      </header>

      <div className="sec">
        <div className="sec-head">
          <span className="sec-head__code">SEC 01</span>
          <span>CREW MANIFEST</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="sec-head__meta">
            {pad2(playerCount)}/{MAX_PLAYERS}
          </span>
        </div>

        <form className="add-form" onSubmit={handleSubmit} noValidate>
          <input
            ref={inputRef}
            className="add-form__input"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            placeholder={full ? 'CRATE FULL · 12 MAX' : 'Type a name…'}
            aria-label="Player name"
            aria-invalid={Boolean(error)}
            autoComplete="off"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            maxLength={MAX_NAME_LENGTH}
            disabled={full}
          />
          <button type="submit" className="btn btn--outline add-form__btn" disabled={full}>
            ADD
          </button>
        </form>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {playerCount === 0 ? (
          <div className="roster-empty">
            <strong>NO CREW ON THE MANIFEST YET</strong>
            <span>Add 3 to 12 names. Each person types their own name once.</span>
          </div>
        ) : (
          <ul className="roster" aria-label="Players">
            {state.players.map((player, index) => (
              <li className="roster-row" key={player.id}>
                <span className="roster-row__no" aria-hidden="true">
                  {pad2(index + 1)}
                </span>
                <span className="roster-row__name">{player.name}</span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${player.name}`}
                  onClick={() => onRemovePlayer(player.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="sec">
        <div className="sec-head">
          <span className="sec-head__code">SEC 02</span>
          <span>SECRET CARGO</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="sec-head__meta">PICK A CATEGORY</span>
        </div>
        <div className="chips" role="radiogroup" aria-label="Secret word category">
          {CATEGORY_OPTIONS.map((category) => (
            <button
              key={category.id}
              type="button"
              role="radio"
              aria-checked={state.category === category.id}
              className={`chip${category.id === 'mixed' ? ' chip--wide' : ''}`}
              onClick={() => onSetCategory(category.id)}
            >
              <span className="chip__name">{category.name}</span>
              <span className="chip__code">{category.code}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sec">
        <div className="sec-head">
          <span className="sec-head__code">SEC 03</span>
          <span>STOWAWAY CARD</span>
          <span className="sec-head__rule" aria-hidden="true" />
          <span className="sec-head__meta">MODE</span>
        </div>
        <div className="modes" role="radiogroup" aria-label="Stowaway card mode">
          <button
            type="button"
            role="radio"
            aria-checked={state.mode === 'blank'}
            className="mode"
            onClick={() => onSetMode('blank')}
          >
            <span className="mode__top">
              <span className="mode__code">MODE-01</span>
              <span className="mode__check" aria-hidden="true" />
            </span>
            <span className="mode__name">BLANK CARD</span>
            <span className="mode__desc">The Stowaway sees a contraband tag: YOU ARE THE STOWAWAY.</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={state.mode === 'decoy'}
            className="mode"
            onClick={() => onSetMode('decoy')}
          >
            <span className="mode__top">
              <span className="mode__code">MODE-02</span>
              <span className="mode__check" aria-hidden="true" />
            </span>
            <span className="mode__name">DECOY WORD</span>
            <span className="mode__desc">The Stowaway gets a similar word and does not know they are the Stowaway.</span>
          </button>
        </div>
        <p className="fineprint">
          {state.mode === 'blank'
            ? 'Blank card: the Stowaway knows they are it, but has no idea what the secret word is.'
            : 'Decoy word: the Stowaway thinks they are crew. The group must spot the hints that do not fit.'}
        </p>
      </div>

      <p className="offline-tip">TIP · ADD TO YOUR HOME SCREEN · WORKS OFFLINE AT THE TABLE</p>

      <div className="actionbar">
        {!canStart && (
          <p className="actionbar__note">
            ADD {MIN_PLAYERS - playerCount} MORE {MIN_PLAYERS - playerCount === 1 ? 'CREW MEMBER' : 'CREW MEMBERS'} TO SEAL THE CRATE
          </p>
        )}
        <button type="button" className="btn btn--primary btn--xl" disabled={!canStart} onClick={onStart}>
          <span>START ROUND {pad2(nextRound)}</span>
          <span aria-hidden="true">→</span>
        </button>
        <div className="setup-links">
          <button type="button" className="link-btn" onClick={onOpenScores}>
            CREW LOG · {pad2(state.completedRounds)} SEALED
          </button>
          <span className="setup-links__dot" aria-hidden="true">
            ·
          </span>
          {confirmReset ? (
            <button
              type="button"
              className="link-btn link-btn--danger"
              onClick={() => {
                setConfirmReset(false);
                onReset();
              }}
            >
              TAP AGAIN TO WIPE EVERYTHING
            </button>
          ) : (
            <button type="button" className="link-btn" onClick={() => setConfirmReset(true)}>
              RESET CRATE
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
