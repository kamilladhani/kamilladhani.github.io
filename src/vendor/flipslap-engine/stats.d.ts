import type { GameEvent, Seat } from './game';
export interface PlayerStats {
    goodSlaps: number;
    badSlaps: number;
    bestReactionMs: number | null;
    challengesWon: number;
    cardsWon: number;
    outAt: number | null;
}
export interface StatsTracker {
    players: PlayerStats[];
    lastFlipAt: number | null;
}
export declare const emptyStats: () => PlayerStats;
export declare const newTracker: (players: number) => StatsTracker;
export declare function trackStats(tracker: StatsTracker, events: readonly GameEvent[], elapsedMs: number): {
    tracker: {
        players: {
            goodSlaps: number;
            badSlaps: number;
            bestReactionMs: number | null;
            challengesWon: number;
            cardsWon: number;
            outAt: number | null;
        }[];
        lastFlipAt: number | null;
    };
    reactions: Map<number, number>;
};
export declare function finishingOrder(cards: readonly number[], winner: Seat | null, stats: readonly PlayerStats[]): Seat[];
