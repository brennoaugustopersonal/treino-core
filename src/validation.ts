/** Internal input validation helpers. Not part of the public API. */

export function assertFiniteNumber(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number, received: ${String(value)}`);
  }
}

export function assertPositive(value: number, name: string): void {
  assertFiniteNumber(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be greater than 0, received: ${value}`);
  }
}

export function assertNonNegative(value: number, name: string): void {
  assertFiniteNumber(value, name);
  if (value < 0) {
    throw new RangeError(`${name} must be greater than or equal to 0, received: ${value}`);
  }
}

export function assertPositiveInteger(value: number, name: string): void {
  assertPositive(value, name);
  if (!Number.isInteger(value)) {
    throw new RangeError(`${name} must be an integer, received: ${value}`);
  }
}

export function assertInRange(value: number, name: string, min: number, max: number): void {
  assertFiniteNumber(value, name);
  if (value < min || value > max) {
    throw new RangeError(`${name} must be between ${min} and ${max}, received: ${value}`);
  }
}
