import type { ActiveRound, GameState, Player, Winner } from './types';
import { WORDS } from './words';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_NAME_LENGTH = 14;

export function pad2(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

/** Trim, collapse spaces, and cap the length of a typed player name. */
export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
}

function randomInt(rng: () => number, max: number): number {
  return Math.floor(rng() * max);
}

export function newCrateId(rng: () => number = Math.random): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = String(1000 + randomInt(rng, 9000));
  const suffix = letters[randomInt(rng, letters.length)] + letters[randomInt(rng, letters.length)];
  return `SW-${digits}-${suffix}`;
}

export function newId(rng: () => number = Math.random): string {
  return `p-${Date.now().toString(36)}-${randomInt(rng, 1e9).toString(36)}`;
}

export function createFreshState(rng: () => number = Math.random): GameState {
  return {
    version: 1,
    crateId: newCrateId(rng),
    players: [],
    category: 'mixed',
    mode: 'blank',
    completedRounds: 0,
    lastStowawayId: null,
    usedWordIds: [],
  };
}

/**
 * Pick the next Stowaway fairly: never the same player twice in a row, and
 * always from the players who have been Stowaway the fewest times.
 */
export function pickStowaway(players: Player[], lastStowawayId: string | null, rng: () => number = Math.random): Player {
  const eligible = players.filter((p) => p.id !== lastStowawayId);
  const pool = eligible.length > 0 ? eligible : players;
  const fewest = Math.min(...pool.map((p) => p.timesStowaway));
  const candidates = pool.filter((p) => p.timesStowaway === fewest);
  return candidates[randomInt(rng, candidates.length)];
}

/** Pick a secret word, avoiding recently used words for the chosen category. */
export function pickWord(
  category: GameState['category'],
  usedWordIds: string[],
  rng: () => number = Math.random,
): { word: (typeof WORDS)[number]; usedWordIds: string[] } {
  const allowed = WORDS.filter((w) => category === 'mixed' || w.category === category);
  const used = new Set(usedWordIds);
  let pool = allowed.filter((w) => !used.has(w.id));
  let nextUsed = [...usedWordIds];
  if (pool.length === 0) {
    const allowedIds = new Set(allowed.map((w) => w.id));
    nextUsed = nextUsed.filter((id) => !allowedIds.has(id));
    pool = allowed;
  }
  const word = pool[randomInt(rng, pool.length)];
  nextUsed.push(word.id);
  return { word, usedWordIds: nextUsed };
}

/**
 * Start a round without touching persisted state. Nothing is saved until the
 * round is resolved, so an abandoned round (for example, a page reload while a
 * card is open) leaves no trace in scores, fairness counts, or used words.
 */
export function startRound(state: GameState, rng: () => number = Math.random): ActiveRound {
  if (state.players.length < MIN_PLAYERS) {
    throw new Error('Need at least 3 players to start a round.');
  }
  const stowaway = pickStowaway(state.players, state.lastStowawayId, rng);
  const { word } = pickWord(state.category, state.usedWordIds, rng);
  return {
    number: state.completedRounds + 1,
    stowawayId: stowaway.id,
    word,
    mode: state.mode,
    phase: 'pass',
    cardIndex: 0,
    cardOpen: false,
    accusedId: null,
    winner: null,
  };
}

/**
 * Apply the group's accusation. This is the only place round stats are saved:
 * scores, rounds sealed, Stowaway fairness counts, last Stowaway, and used word.
 */
export function resolveRound(
  state: GameState,
  round: ActiveRound,
  accusedId: string,
): { state: GameState; winner: Winner } {
  const winner: Winner = accusedId === round.stowawayId ? 'crew' : 'stowaway';
  const players = state.players.map((p) => {
    const isStowaway = p.id === round.stowawayId;
    return {
      ...p,
      timesStowaway: p.timesStowaway + (isStowaway ? 1 : 0),
      stowawayWins: p.stowawayWins + (isStowaway && winner === 'stowaway' ? 1 : 0),
      crewWins: p.crewWins + (!isStowaway && winner === 'crew' ? 1 : 0),
    };
  });
  return {
    state: {
      ...state,
      players,
      completedRounds: state.completedRounds + 1,
      lastStowawayId: round.stowawayId,
      usedWordIds: [...state.usedWordIds, round.word.id],
    },
    winner,
  };
}
