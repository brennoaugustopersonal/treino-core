import { assertNonNegative, assertPositiveInteger } from "./validation.ts";

/** One exercise entry: `sets` x `reps` at `loadKg`. */
export interface ExerciseEntry {
  /** Optional exercise name, e.g. "bench press". Not used in the math. */
  exercise?: string;
  /** Muscle group label, e.g. "chest". Used for per-group aggregation. */
  muscleGroup?: string;
  sets: number;
  reps: number;
  loadKg: number;
}

export interface WeeklyVolume {
  /** Sum of sets x reps x load across every entry, in kg. */
  totalVolumeLoadKg: number;
  /** Total number of sets across every entry. */
  totalSets: number;
  /** Volume load (kg) aggregated by muscle group. Entries without a group go to "unspecified". */
  volumeByMuscleGroupKg: Record<string, number>;
  /** Set count aggregated by muscle group. Entries without a group go to "unspecified". */
  setsByMuscleGroup: Record<string, number>;
}

function validateEntry(entry: ExerciseEntry): void {
  assertPositiveInteger(entry.sets, "sets");
  assertPositiveInteger(entry.reps, "reps");
  assertNonNegative(entry.loadKg, "loadKg");
}

/**
 * Volume load of a single exercise: sets x reps x load.
 *
 * @example
 * volumeLoad({ sets: 4, reps: 10, loadKg: 60 }); // 2400
 */
export function volumeLoad(entry: ExerciseEntry): number {
  validateEntry(entry);
  return entry.sets * entry.reps * entry.loadKg;
}

/**
 * Tonnage of a session (or any list of entries): the sum of every
 * sets x reps x load, in kg. Same quantity as total volume load.
 *
 * @example
 * tonnage([
 *   { sets: 4, reps: 10, loadKg: 60 },
 *   { sets: 3, reps: 8, loadKg: 100 },
 * ]); // 4800
 */
export function tonnage(entries: readonly ExerciseEntry[]): number {
  let total = 0;
  for (const entry of entries) total += volumeLoad(entry);
  return total;
}

/**
 * Weekly volume summary: total volume load, total sets, and both
 * broken down by muscle group.
 *
 * @example
 * weeklyVolume([
 *   { exercise: "bench press", muscleGroup: "chest", sets: 4, reps: 10, loadKg: 60 },
 *   { exercise: "squat", muscleGroup: "legs", sets: 4, reps: 6, loadKg: 100 },
 * ]);
 * // {
 * //   totalVolumeLoadKg: 4800,
 * //   totalSets: 8,
 * //   volumeByMuscleGroupKg: { chest: 2400, legs: 2400 },
 * //   setsByMuscleGroup: { chest: 4, legs: 4 },
 * // }
 */
export function weeklyVolume(entries: readonly ExerciseEntry[]): WeeklyVolume {
  const volumeByMuscleGroupKg: Record<string, number> = {};
  const setsByMuscleGroup: Record<string, number> = {};
  let totalVolumeLoadKg = 0;
  let totalSets = 0;

  for (const entry of entries) {
    const group = entry.muscleGroup ?? "unspecified";
    const volume = volumeLoad(entry);
    totalVolumeLoadKg += volume;
    totalSets += entry.sets;
    volumeByMuscleGroupKg[group] = (volumeByMuscleGroupKg[group] ?? 0) + volume;
    setsByMuscleGroup[group] = (setsByMuscleGroup[group] ?? 0) + entry.sets;
  }

  return { totalVolumeLoadKg, totalSets, volumeByMuscleGroupKg, setsByMuscleGroup };
}
