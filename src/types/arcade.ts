export type GameId = 'chain' | 'fuse' | 'slice' | 'echo' | 'pulse';

export interface GameMeta {
  id: GameId;
  name: string;
  headline: string;
  desc: string;
  seoTitle: string;
  seoDesc: string;
}

export interface GameProgressBase {
  solved?: boolean;
  summary?: string;
}

export interface ChainSavedState extends GameProgressBase {
  chain?: string[];
  steps?: number;
}

export interface FuseSavedState extends GameProgressBase {
  attempts?: number;
}

export interface SliceSavedState extends GameProgressBase {
  moves?: number;
  board?: string[];
}

export interface EchoSavedState extends GameProgressBase {
  revealed?: number;
  points?: number;
}

export interface PulseSavedState extends GameProgressBase {
  scores?: number[];
  avg?: number;
}

export interface DayGamesRecord {
  chain?: ChainSavedState;
  fuse?: FuseSavedState;
  slice?: SliceSavedState;
  echo?: EchoSavedState;
  pulse?: PulseSavedState;
}

export interface DayRecord {
  games: DayGamesRecord;
}

export interface ArcadeStore {
  days: Record<string, DayRecord>;
  bestStreak: number;
  lifetimeWins: number;
}

export type MessageTone = '' | 'good' | 'bad' | 'warn';

export interface StatusMessage {
  text: string;
  tone: MessageTone;
}

export interface ActionButtonConfig {
  label: string;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}
