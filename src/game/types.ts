export type CategoryId = 'food' | 'animals' | 'school' | 'movies' | 'ftc' | 'places';
export type CategoryChoice = CategoryId | 'mixed';
export type CardMode = 'blank' | 'decoy';
export type Winner = 'crew' | 'stowaway';
export type RoundPhase = 'pass' | 'hints' | 'vote' | 'reveal';

export interface WordEntry {
  id: string;
  category: CategoryId;
  crew: string;
  decoy: string;
}

export interface Player {
  id: string;
  name: string;
  crewWins: number;
  stowawayWins: number;
  timesStowaway: number;
}

export interface GameState {
  version: 1;
  crateId: string;
  players: Player[];
  category: CategoryChoice;
  mode: CardMode;
  completedRounds: number;
  lastStowawayId: string | null;
  usedWordIds: string[];
}

export interface ActiveRound {
  number: number;
  stowawayId: string;
  word: WordEntry;
  mode: CardMode;
  phase: RoundPhase;
  cardIndex: number;
  cardOpen: boolean;
  accusedId: string | null;
  winner: Winner | null;
}
