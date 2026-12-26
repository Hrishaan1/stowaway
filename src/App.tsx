import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HazardBar } from './components/Bits';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  cleanName,
  createFreshState,
  newId,
  pad2,
  resolveRound,
  startRound,
} from './game/logic';
import { clearState, loadState, saveState } from './game/storage';
import type { ActiveRound, CardMode, CategoryChoice, GameState } from './game/types';
import { PassScreen } from './screens/PassScreen';
import { RevealScreen } from './screens/RevealScreen';
import { ScoresScreen } from './screens/ScoresScreen';
import { SetupScreen } from './screens/SetupScreen';
import { TableTalkScreen } from './screens/TableTalkScreen';
import { VoteScreen } from './screens/VoteScreen';

type View = 'setup' | 'scores' | 'round';

function TopBar({ crateId, roundNumber, sealed }: { crateId: string; roundNumber: number; sealed?: boolean }) {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__logo">STOWAWAY</span>
        <span className="topbar__crate">
          CRATE {crateId}
          {sealed ? ' · SEALED' : ''}
        </span>
      </div>
      <div className="topbar__round" aria-label={`Round ${roundNumber}`}>
        <span className="topbar__round-label">ROUND</span>
        <span className="topbar__round-num">{pad2(roundNumber)}</span>
      </div>
    </header>
  );
}

export default function App() {
  const [state, setState] = useState<GameState>(() => loadState());
  const [view, setView] = useState<View>('setup');
  const [round, setRound] = useState<ActiveRound | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const sealingRef = useRef(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const handleAddPlayer = (raw: string): string | null => {
    const name = cleanName(raw);
    if (!name) return 'Type a name first.';
    if (state.players.length >= MAX_PLAYERS) return 'The crate is full. 12 crew max.';
    if (state.players.some((player) => player.name.toLowerCase() === name.toLowerCase())) {
      return `"${name}" is already on the manifest.`;
    }
    setState({
      ...state,
      players: [...state.players, { id: newId(), name, crewWins: 0, stowawayWins: 0, timesStowaway: 0 }],
    });
    return null;
  };

  const handleRemovePlayer = (id: string) => {
    setState({
      ...state,
      players: state.players.filter((player) => player.id !== id),
      lastStowawayId: state.lastStowawayId === id ? null : state.lastStowawayId,
    });
  };

  const handleSetCategory = (category: CategoryChoice) => setState({ ...state, category });
  const handleSetMode = (mode: CardMode) => setState({ ...state, mode });

  const handleReset = () => {
    clearState();
    setState(createFreshState());
    setRound(null);
    setSelectedId(null);
    sealingRef.current = false;
    setView('setup');
  };

  /** Start the next round with the same crew, a fresh Stowaway, and a fresh word. */
  const handleStartRound = () => {
    if (state.players.length < MIN_PLAYERS) return;
    setRound(startRound(state));
    setSelectedId(null);
    sealingRef.current = false;
    setView('round');
  };

  const handleOpenCard = () => {
    setRound((prev) => (prev && prev.phase === 'pass' && !prev.cardOpen ? { ...prev, cardOpen: true } : prev));
  };

  const handleHidePass = () => {
    setRound((prev) => {
      if (!prev || prev.phase !== 'pass' || !prev.cardOpen) return prev;
      if (prev.cardIndex >= state.players.length - 1) {
        return { ...prev, phase: 'hints', cardOpen: false };
      }
      return { ...prev, cardIndex: prev.cardIndex + 1, cardOpen: false };
    });
  };

  const handleStartVote = () => {
    setRound((prev) => (prev && prev.phase === 'hints' ? { ...prev, phase: 'vote' } : prev));
  };

  const handleSealVote = () => {
    if (!round || round.phase !== 'vote' || !selectedId || sealingRef.current) return;
    sealingRef.current = true;
    const { state: nextState, winner } = resolveRound(state, round, selectedId);
    setState(nextState);
    setRound({ ...round, phase: 'reveal', accusedId: selectedId, winner });
  };

  const handleHome = () => {
    setRound(null);
    setSelectedId(null);
    sealingRef.current = false;
    setView('setup');
  };

  let content: ReactNode;
  if (view === 'scores') {
    content = (
      <ScoresScreen
        players={state.players}
        completedRounds={state.completedRounds}
        crateId={state.crateId}
        onBack={() => setView('setup')}
      />
    );
  } else if (view === 'round' && round) {
    switch (round.phase) {
      case 'pass':
        content = (
          <PassScreen
            round={round}
            players={state.players}
            crateId={state.crateId}
            onOpenCard={handleOpenCard}
            onHidePass={handleHidePass}
          />
        );
        break;
      case 'hints':
        content = <TableTalkScreen round={round} players={state.players} onStartVote={handleStartVote} />;
        break;
      case 'vote':
        content = (
          <VoteScreen
            round={round}
            players={state.players}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId((prev) => (prev === id ? null : id))}
            onSeal={handleSealVote}
          />
        );
        break;
      case 'reveal':
        content = (
          <RevealScreen round={round} players={state.players} onNextRound={handleStartRound} onHome={handleHome} />
        );
        break;
    }
  } else {
    content = (
      <SetupScreen
        state={state}
        onAddPlayer={handleAddPlayer}
        onRemovePlayer={handleRemovePlayer}
        onSetCategory={handleSetCategory}
        onSetMode={handleSetMode}
        onStart={handleStartRound}
        onOpenScores={() => setView('scores')}
        onReset={handleReset}
      />
    );
  }

  const roundNumber = view === 'round' && round ? round.number : state.completedRounds + 1;
  const sealed = view === 'round' && round?.phase === 'reveal';

  return (
    <div className="app">
      <HazardBar />
      {view !== 'setup' && <TopBar crateId={state.crateId} roundNumber={roundNumber} sealed={sealed} />}
      {content}
    </div>
  );
}
