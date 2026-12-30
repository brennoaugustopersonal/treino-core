import {
  assertInRange,
  assertPositive,
  assertPositiveInteger,
} from "./validation.ts";

/**
 * One-repetition maximum (1RM) estimation formulas.
 *
 * - Epley:    1RM = load x (1 + reps / 30)
 * - Brzycki:  1RM = load x 36 / (37 - reps)   (reps must be < 37)
 * - Lombardi: 1RM = load x reps ^ 0.10
 *
 * All formulas are estimates. They are most reliable for sets of roughly
 * 1-10 reps performed close to failure, and accuracy drops as reps increase.
 * A set of exactly 1 rep returns the load itself for every formula.
 */
export type OneRepMaxFormula = "epley" | "brzycki" | "lombardi";

export interface OneRepMaxEstimates {
  epley: number;
  brzycki: number;
  lombardi: number;
  /** Arithmetic mean of the three estimates. */
  average: number;
}

/**
 * Estimates the 1RM from a load lifted for a given number of reps.
 *
 * @example
 * estimate1RM(100, 10);            // 133.33 (Epley, default)
 * estimate1RM(100, 10, "brzycki"); // 133.33
 * estimate1RM(100, 10, "lombardi");// 125.89
 */
export function estimate1RM(
  loadKg: number,
  reps: number,
  formula: OneRepMaxFormula = "epley",
): number {
  assertPositive(loadKg, "loadKg");
  assertPositiveInteger(reps, "reps");

  if (reps === 1) return loadKg;

  switch (formula) {
    case "epley":
      return loadKg * (1 + reps / 30);
    case "brzycki":
      if (reps >= 37) {
        throw new RangeError(
          `reps must be less than 37 for the Brzycki formula, received: ${reps}`,
        );
      }
      return (loadKg * 36) / (37 - reps);
    case "lombardi":
      return loadKg * Math.pow(reps, 0.1);
    default:
      throw new RangeError(
        `formula must be "epley", "brzycki" or "lombardi", received: ${String(formula)}`,
      );
  }
}

/** Estimates the 1RM with all three formulas plus their average. */
export function estimateAll1RM(loadKg: number, reps: number): OneRepMaxEstimates {
  const epley = estimate1RM(loadKg, reps, "epley");
  const brzycki = estimate1RM(loadKg, reps, "brzycki");
  const lombardi = estimate1RM(loadKg, reps, "lombardi");
  return {
    epley,
    brzycki,
    lombardi,
    average: (epley + brzycki + lombardi) / 3,
  };
}

/**
 * Converts a percentage of 1RM into a load.
 * `percent` is expressed as 0-100 (e.g. 75 means 75%), not as a fraction.
 * Values above 100 are allowed (supramaximal work), up to 150.
 *
 * @example
 * loadFromPercent1RM(140, 75); // 105
 */
export function loadFromPercent1RM(oneRepMaxKg: number, percent: number): number {
  assertPositive(oneRepMaxKg, "oneRepMaxKg");
  assertInRange(percent, "percent", Number.EPSILON, 150);
  return (oneRepMaxKg * percent) / 100;
}

/**
 * Expresses a load as a percentage of 1RM (0-100 scale).
 *
 * @example
 * percentOf1RM(105, 140); // 75
 */
export function percentOf1RM(loadKg: number, oneRepMaxKg: number): number {
  assertPositive(loadKg, "loadKg");
  assertPositive(oneRepMaxKg, "oneRepMaxKg");
  return (loadKg / oneRepMaxKg) * 100;
}

/**
 * Rounds a load to the nearest available plate increment.
 *
 * @example
 * roundToIncrement(104, 2.5);   // 105
 * roundToIncrement(101.2, 2.5); // 100
 */
export function roundToIncrement(loadKg: number, incrementKg = 2.5): number {
  assertPositive(loadKg, "loadKg");
  assertPositive(incrementKg, "incrementKg");
  return Math.round(loadKg / incrementKg) * incrementKg;
}
