import {
  assertInRange,
  assertNonNegative,
  assertPositive,
  assertPositiveInteger,
} from "./validation.ts";
import { roundToIncrement } from "./one-rep-max.ts";

/**
 * RPE (rating of perceived exertion, 1-10 scale) to RIR
 * (reps in reserve): RIR = 10 - RPE.
 *
 * @example
 * rpeToRir(8); // 2
 */
export function rpeToRir(rpe: number): number {
  assertInRange(rpe, "rpe", 1, 10);
  return 10 - rpe;
}

/**
 * RIR (reps in reserve) to RPE (1-10 scale): RPE = 10 - RIR.
 *
 * @example
 * rirToRpe(2); // 8
 */
export function rirToRpe(rir: number): number {
  assertInRange(rir, "rir", 0, 9);
  return 10 - rir;
}

/**
 * Estimates the load for a target set of `reps` finishing with `rir`
 * reps in reserve, derived from the Epley relationship:
 * reps to failure = reps + rir, and %1RM = 1 / (1 + repsToFailure / 30).
 *
 * @example
 * loadForRepsAndRir(140, 8, 2); // 105 (8 reps at RIR 2 ~= 75% of 140 kg)
 */
export function loadForRepsAndRir(
  oneRepMaxKg: number,
  reps: number,
  rir: number,
): number {
  assertPositive(oneRepMaxKg, "oneRepMaxKg");
  assertPositiveInteger(reps, "reps");
  assertNonNegative(rir, "rir");
  const repsToFailure = reps + rir;
  return oneRepMaxKg / (1 + repsToFailure / 30);
}

export interface NextLoadInput {
  currentLoadKg: number;
  /** Reps actually performed on the reference set. */
  performedReps: number;
  /** Reps that were prescribed for that set. */
  targetReps: number;
  /** Reps in reserve reported for the set. Provide this OR `rpe`. */
  rir?: number;
  /** RPE reported for the set (1-10). Provide this OR `rir`. */
  rpe?: number;
  /** Desired RIR for the next session. Defaults to 2. */
  targetRir?: number;
  /** Smallest plate increment available, in kg. Defaults to 2.5. */
  incrementKg?: number;
}

export interface NextLoadSuggestion {
  suggestedLoadKg: number;
  /** Percentage change applied before rounding to the plate increment. */
  adjustmentPercent: number;
  /** Human-readable explanation of the decision (English). */
  reason: string;
}

/**
 * Suggests the next load from RIR/RPE feedback. Heuristic, deliberately
 * conservative and deterministic:
 *
 * - If performed reps fell short of the target, reduce by 2.5% per missed
 *   rep (capped at -10%).
 * - Otherwise compare reported RIR with the target RIR: each rep of
 *   difference adjusts the load by 2.5%, capped between -7.5% and +7.5%.
 * - The result is rounded to the nearest plate increment and never
 *   moves against the sign of the adjustment (a suggested increase is
 *   at least one increment, a suggested decrease at most one less).
 *
 * @example
 * suggestNextLoad({ currentLoadKg: 100, performedReps: 8, targetReps: 8, rir: 4 });
 * // { suggestedLoadKg: 105, adjustmentPercent: 5, reason: "..." }
 */
export function suggestNextLoad(input: NextLoadInput): NextLoadSuggestion {
  const {
    currentLoadKg,
    performedReps,
    targetReps,
    targetRir = 2,
    incrementKg = 2.5,
  } = input;

  assertPositive(currentLoadKg, "currentLoadKg");
  assertPositiveInteger(performedReps, "performedReps");
  assertPositiveInteger(targetReps, "targetReps");
  assertNonNegative(targetRir, "targetRir");
  assertPositive(incrementKg, "incrementKg");

  if (input.rir === undefined && input.rpe === undefined) {
    throw new TypeError("Provide either rir or rpe.");
  }
  if (input.rir !== undefined) assertNonNegative(input.rir, "rir");
  const reportedRir = input.rir ?? rpeToRir(input.rpe as number);

  let adjustmentPercent: number;
  let reason: string;

  if (performedReps < targetReps) {
    const missed = targetReps - performedReps;
    adjustmentPercent = -Math.min(missed * 2.5, 10);
    reason = `Performed ${performedReps} of ${targetReps} target reps; reducing load.`;
  } else {
    const diff = reportedRir - targetRir;
    adjustmentPercent = Math.max(-7.5, Math.min(diff * 2.5, 7.5));
    if (diff > 0) {
      reason = `Reported RIR ${reportedRir} is above target RIR ${targetRir}; increasing load.`;
    } else if (diff < 0) {
      reason = `Reported RIR ${reportedRir} is below target RIR ${targetRir}; reducing load.`;
    } else {
      reason = `Reported RIR ${reportedRir} matches target RIR ${targetRir}; keeping load.`;
    }
  }

  const rawLoad = currentLoadKg * (1 + adjustmentPercent / 100);
  let suggestedLoadKg = roundToIncrement(rawLoad, incrementKg);

  // Rounding must not erase or invert a non-zero adjustment.
  if (adjustmentPercent > 0 && suggestedLoadKg <= currentLoadKg) {
    suggestedLoadKg = currentLoadKg + incrementKg;
  }
  if (adjustmentPercent < 0 && suggestedLoadKg >= currentLoadKg) {
    suggestedLoadKg = Math.max(incrementKg, currentLoadKg - incrementKg);
  }

  return { suggestedLoadKg, adjustmentPercent, reason };
}

export interface DoubleProgressionInput {
  currentLoadKg: number;
  /** Reps achieved on each set, e.g. [12, 12, 11]. */
  repsPerSet: readonly number[];
  /** Bottom of the prescribed rep range, e.g. 8. */
  minReps: number;
  /** Top of the prescribed rep range, e.g. 12. */
  maxReps: number;
  /** Load increase once every set reaches maxReps. Defaults to 2.5 kg. */
  incrementKg?: number;
}

export interface DoubleProgressionSuggestion {
  suggestedLoadKg: number;
  /** Target reps per set for the next session. */
  targetRepsPerSet: number;
  action: "increase-load" | "add-rep" | "keep-load" | "reduce-load";
  reason: string;
}

/**
 * Classic double progression within a rep range:
 *
 * - Every set at or above maxReps -> add load, reset target to minReps.
 * - Any set below minReps -> reduce load by one increment, target minReps.
 * - Otherwise -> keep load, aim for one more rep than the weakest set.
 *
 * @example
 * doubleProgression({ currentLoadKg: 60, repsPerSet: [12, 12, 12], minReps: 8, maxReps: 12 });
 * // { suggestedLoadKg: 62.5, targetRepsPerSet: 8, action: "increase-load", ... }
 */
export function doubleProgression(
  input: DoubleProgressionInput,
): DoubleProgressionSuggestion {
  const { currentLoadKg, repsPerSet, minReps, maxReps, incrementKg = 2.5 } = input;

  assertPositive(currentLoadKg, "currentLoadKg");
  assertPositiveInteger(minReps, "minReps");
  assertPositiveInteger(maxReps, "maxReps");
  assertPositive(incrementKg, "incrementKg");
  if (maxReps < minReps) {
    throw new RangeError(`maxReps (${maxReps}) must be >= minReps (${minReps}).`);
  }
  if (repsPerSet.length === 0) {
    throw new RangeError("repsPerSet must contain at least one set.");
  }
  for (const reps of repsPerSet) assertPositiveInteger(reps, "repsPerSet entry");

  const weakest = Math.min(...repsPerSet);

  if (weakest >= maxReps) {
    return {
      suggestedLoadKg: currentLoadKg + incrementKg,
      targetRepsPerSet: minReps,
      action: "increase-load",
      reason: `All sets reached ${maxReps} reps; add load and reset to ${minReps} reps.`,
    };
  }
  if (weakest < minReps) {
    return {
      suggestedLoadKg: Math.max(incrementKg, currentLoadKg - incrementKg),
      targetRepsPerSet: minReps,
      action: "reduce-load",
      reason: `A set fell below ${minReps} reps; reduce load.`,
    };
  }
  return {
    suggestedLoadKg: currentLoadKg,
    targetRepsPerSet: Math.min(weakest + 1, maxReps),
    action: "add-rep",
    reason: `Keep load and aim for ${Math.min(weakest + 1, maxReps)} reps on every set.`,
  };
}
