import type { Card } from './cards';
import type { Challenge, GameState, Phase, PlayerStatus, Seat } from './game';
export interface PublicPlayer {
    id: string;
    cards: number;
    status: PlayerStatus;
    lockedUntil: number;
}
export interface PublicView {
    phase: Phase;
    turn: Seat;
    challenge: Challenge | null;
    claimant: Seat | null;
    winner: Seat | null;
    flips: number;
    players: PublicPlayer[];
    pileCount: number;
    burnedCount: number;
    pileTop: Card[];
    pileBottom: Card | null;
}
export declare function publicView(state: GameState): PublicView;
