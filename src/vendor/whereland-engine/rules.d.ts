import type { Region } from "./types";
export declare const RULES: {
    readonly typoMinLength: 4;
    readonly sprintMs: number;
    readonly skipPenaltyMs: 2000;
    readonly tierPoints: {
        1: number;
        2: number;
        3: number;
        4: number;
    };
    readonly nameAllMs: {
        World: number;
        Africa: number;
        Asia: number;
        Europe: number;
        Americas: number;
        Oceania: number;
    };
    readonly survivalLives: 3;
    readonly dailyCount: 10;
    readonly dailyGlobalUtcOffsetMinutes: 0;
    readonly practiceSize: 15;
    readonly practiceRequeueGap: readonly [2, 5];
    readonly practiceMaxRequeues: 2;
    readonly partialCreditZeroKm: 550;
    readonly hintLevels: 3;
    readonly boxes: 5;
    readonly boxWeights: readonly [0, 8, 4, 2, 1, 0.5];
    readonly staleDaysPerStep: 7;
    readonly staleDaysCap: 14;
    readonly recentAnswers: 8;
    readonly markerTapRadiusPx: 22;
    readonly tapSlopPx: 8;
};
export declare const REGIONS: readonly Region[];
