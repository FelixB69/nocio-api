export abstract class ValueObject<TValue extends string | number> {
  protected constructor(readonly value: TValue) {}

  equals(other: ValueObject<TValue> | null): boolean {
    return other !== null && other.constructor === this.constructor && other.value === this.value;
  }
}
