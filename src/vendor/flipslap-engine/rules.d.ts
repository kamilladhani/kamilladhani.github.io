export type SlapPattern = 'joker' | 'double' | 'sandwich' | 'marriage' | 'tens' | 'run' | 'topBottom' | 'divorce' | 'sandwichTen';
export declare const SLAP_PATTERNS: readonly SlapPattern[];
export interface HouseRules {
    slaps: Record<SlapPattern, boolean>;
    burn: number;
    slapIn: boolean;
    jokers: boolean;
    decks: 1 | 2;
    turnTimerMs: number | null;
    reactionAssistMs: number;
    badSlapLockoutMs: number;
}
export declare const PRESETS: {
    readonly classic: HouseRules;
    readonly party: {
        readonly slaps: {
            readonly joker: true;
            readonly marriage: true;
            readonly tens: true;
            readonly topBottom: true;
            readonly double: boolean;
            readonly sandwich: boolean;
            readonly run: boolean;
            readonly divorce: boolean;
            readonly sandwichTen: boolean;
        };
        readonly jokers: true;
        readonly reactionAssistMs: 100;
        readonly burn: number;
        readonly slapIn: boolean;
        readonly decks: 1 | 2;
        readonly turnTimerMs: number | null;
        readonly badSlapLockoutMs: number;
    };
    readonly speed: {
        readonly turnTimerMs: 3000;
        readonly slaps: Record<SlapPattern, boolean>;
        readonly burn: number;
        readonly slapIn: boolean;
        readonly jokers: boolean;
        readonly decks: 1 | 2;
        readonly reactionAssistMs: number;
        readonly badSlapLockoutMs: number;
    };
};
export type PresetName = keyof typeof PRESETS;
export declare function rulesFromPreset(name: PresetName): HouseRules;
export declare function validateRules(rules: HouseRules, playerCount: number): string[];
