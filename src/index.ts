/**
 * treino-core — zero-dependency training calculators.
 * Calculadoras de treino sem dependências.
 */

export {
  estimate1RM,
  estimateAll1RM,
  loadFromPercent1RM,
  percentOf1RM,
  roundToIncrement,
} from "./one-rep-max.ts";
export type { OneRepMaxFormula, OneRepMaxEstimates } from "./one-rep-max.ts";

export { volumeLoad, tonnage, weeklyVolume } from "./volume.ts";
export type { ExerciseEntry, WeeklyVolume } from "./volume.ts";

export {
  rpeToRir,
  rirToRpe,
  loadForRepsAndRir,
  suggestNextLoad,
  doubleProgression,
} from "./progression.ts";
export type {
  NextLoadInput,
  NextLoadSuggestion,
  DoubleProgressionInput,
  DoubleProgressionSuggestion,
} from "./progression.ts";

export { bmi, bmiCategory } from "./body.ts";
export type { BmiCategory } from "./body.ts";

// ---------------------------------------------------------------------------
// Portuguese aliases / Aliases em português
// ---------------------------------------------------------------------------

import { estimate1RM, loadFromPercent1RM } from "./one-rep-max.ts";
import { tonnage, weeklyVolume } from "./volume.ts";
import { suggestNextLoad } from "./progression.ts";
import { bmi } from "./body.ts";

/** Alias em português de {@link estimate1RM}. */
export const estimar1RM = estimate1RM;
/** Alias em português de {@link loadFromPercent1RM}. */
export const cargaPorPercentual1RM = loadFromPercent1RM;
/** Alias em português de {@link tonnage}. */
export const tonelagem = tonnage;
/** Alias em português de {@link weeklyVolume}. */
export const volumeSemanal = weeklyVolume;
/** Alias em português de {@link suggestNextLoad}. */
export const sugerirProximaCarga = suggestNextLoad;
/** Alias em português de {@link bmi} (IMC). */
export const imc = bmi;
