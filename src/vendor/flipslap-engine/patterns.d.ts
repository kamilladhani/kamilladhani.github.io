import { type Card } from './cards';
import { type SlapPattern } from './rules';
export declare function matchesPattern(pile: readonly Card[], pattern: SlapPattern): boolean;
export declare function findSlap(pile: readonly Card[], enabled: Record<SlapPattern, boolean>): SlapPattern | null;
