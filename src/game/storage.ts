import { CATEGORY_OPTIONS } from './words';
import { MAX_PLAYERS, cleanName, createFreshState, newCrateId } from './logic';
import type { CardMode, CategoryChoice, GameState, Player } from './types';

const STORAGE_KEY = 'stowaway.v1';

function safeCount(value: unknown): number {
  const n = typeof value === 'number' ? Math.floor(value) : 0;
  return Number.isFinite(n) && n > 0 ? Math.min(n, 9999) : 0;
}

function normalize(raw: unknown): GameState {
  const fresh = createFreshState();
  if (!raw || typeof raw !== 'object') return fresh;
  const data = raw as Record<string, unknown>;

  const players: Player[] = Array.isArray(data.players)
    ? data.players
        .filter((p): p is Record<string, unknown> => Boolean(p) && typeof p === 'object')
        .slice(0, MAX_PLAYERS)
        .map((p) => ({
          id: typeof p.id === 'string' && p.id ? p.id : `p-restored-${Math.random().toString(36).slice(2, 9)}`,
          name: cleanName(String(p.name ?? '')) || 'CREW',
          crewWins: safeCount(p.crewWins),
          stowawayWins: safeCount(p.stowawayWins),
          timesStowaway: safeCount(p.timesStowaway),
        }))
    : [];

  const validCategories = new Set(CATEGORY_OPTIONS.map((c) => c.id));
  const category: CategoryChoice =
    typeof data.category === 'string' && validCategories.has(data.category as CategoryChoice)
      ? (data.category as CategoryChoice)
      : fresh.category;
  const mode: CardMode = data.mode === 'decoy' ? 'decoy' : 'blank';
  const ids = new Set(players.map((p) => p.id));
  const lastStowawayId = typeof data.lastStowawayId === 'string' && ids.has(data.lastStowawayId) ? data.lastStowawayId : null;

  return {
    version: 1,
    crateId: typeof data.crateId === 'string' && /^SW-\d{4}-[A-Z]{2}$/.test(data.crateId) ? data.crateId : newCrateId(),
    players,
    category,
    mode,
    completedRounds: safeCount(data.completedRounds),
    lastStowawayId,
    usedWordIds: Array.isArray(data.usedWordIds)
      ? data.usedWordIds.filter((id): id is string => typeof id === 'string').slice(-400)
      : [],
  };
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState();
    return normalize(JSON.parse(raw));
  } catch {
    return createFreshState();
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked; the game still works for this session.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
