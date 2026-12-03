import { type Card } from './cards';
import { type HouseRules, type SlapPattern } from './rules';
export type Seat = number;
export type PlayerStatus = 'in' | 'out' | 'eliminated';
export interface PlayerState {
    readonly id: string;
    hand: Card[];
    status: PlayerStatus;
    lockedUntil: number;
}
export interface PileSnapshot {
    readonly at: number;
    readonly pile: readonly Card[];
}
interface WonPile {
    readonly at: number;
    readonly how: 'slap' | 'claim';
    readonly history: readonly PileSnapshot[];
}
export type Phase = 'playing' | 'claim' | 'over';
export interface Challenge {
    challenger: Seat;
    chancesLeft: number;
}
export interface GameState {
    rules: HouseRules;
    players: PlayerState[];
    pile: Card[];
    burned: Card[];
    phase: Phase;
    turn: Seat;
    challenge: Challenge | null;
    claimant: Seat | null;
    history: PileSnapshot[];
    wonPiles: readonly WonPile[];
    lastWonAt: number | null;
    winner: Seat | null;
    flips: number;
}
export type GameAction = {
    type: 'flip';
    seat: Seat;
    at: number;
} | {
    type: 'slap';
    seat: Seat;
    at: number;
    practiceCoverAt?: number;
} | {
    type: 'collect';
    at: number;
};
export type GameEvent = {
    type: 'flip';
    seat: Seat;
    card: Card;
    at: number;
} | {
    type: 'challenge';
    challenger: Seat;
    chances: number;
} | {
    type: 'chanceUsed';
    seat: Seat;
    chancesLeft: number;
} | {
    type: 'challengeLost';
    seat: Seat;
    challenger: Seat;
} | {
    type: 'goodSlap';
    seat: Seat;
    pattern: SlapPattern;
    at: number;
} | {
    type: 'badSlap';
    seat: Seat;
    burned: number;
    lockedUntil: number;
} | {
    type: 'lateSlap';
    seat: Seat;
} | {
    type: 'lockedSlap';
    seat: Seat;
} | {
    type: 'pileWon';
    seat: Seat;
    cards: number;
    how: 'slap' | 'claim';
} | {
    type: 'out';
    seat: Seat;
} | {
    type: 'eliminated';
    seat: Seat;
} | {
    type: 'back';
    seat: Seat;
} | {
    type: 'gameOver';
    winner: Seat;
};
export type RejectReason = 'game-over' | 'claim-pending' | 'no-claim' | 'not-your-turn' | 'cannot-slap' | 'unknown-seat';
export type ApplyResult = {
    ok: true;
    state: GameState;
    events: GameEvent[];
} | {
    ok: false;
    state: GameState;
    reason: RejectReason;
};
export declare const LATE_SLAP_WINDOW_MS = 750;
export interface NewGameOptions {
    playerIds: readonly string[];
    rules: HouseRules;
    seed: number;
    startSeat?: Seat;
    at?: number;
}
export declare function createGame(opts: NewGameOptions): GameState;
export declare function applyAction(state: GameState, action: GameAction): ApplyResult;
export declare function canSlap(state: GameState, seat: Seat): boolean;
export declare function currentSlap(state: GameState): SlapPattern | null;
export declare function totalCards(state: GameState): number;
export {};
