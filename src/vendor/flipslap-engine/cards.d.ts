export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
export type Card = {
    readonly id: number;
    readonly kind: 'standard';
    readonly rank: Rank;
    readonly suit: Suit;
} | {
    readonly id: number;
    readonly kind: 'joker';
};
export declare const RANKS: readonly Rank[];
export declare const SUITS: readonly Suit[];
export declare function makeDeck(opts: {
    decks: number;
    jokers: boolean;
}): Card[];
export declare function rankOf(card: Card): Rank | null;
export declare function faceChances(card: Card): number;
export declare function pipValue(card: Card): number | null;
export declare function sequenceValue(card: Card, aceHigh: boolean): number | null;
export declare function cardLabel(card: Card): string;
export declare function cardName(card: Card): string;
