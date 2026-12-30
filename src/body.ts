import { assertPositive } from "./validation.ts";

/**
 * Body mass index (BMI / IMC): weight in kg divided by height in
 * metres squared. BMI is a population screening metric; it does not
 * distinguish muscle from fat and is not a diagnosis.
 *
 * @example
 * bmi(80, 1.8); // 24.69
 */
export function bmi(weightKg: number, heightM: number): number {
  assertPositive(weightKg, "weightKg");
  assertPositive(heightM, "heightM");
  return weightKg / (heightM * heightM);
}

export type BmiCategory =
  | "underweight"
  | "normal"
  | "overweight"
  | "obesity-class-1"
  | "obesity-class-2"
  | "obesity-class-3";

/** WHO adult BMI categories. Screening only, not a diagnosis. */
export function bmiCategory(bmiValue: number): BmiCategory {
  assertPositive(bmiValue, "bmiValue");
  if (bmiValue < 18.5) return "underweight";
  if (bmiValue < 25) return "normal";
  if (bmiValue < 30) return "overweight";
  if (bmiValue < 35) return "obesity-class-1";
  if (bmiValue < 40) return "obesity-class-2";
  return "obesity-class-3";
}
