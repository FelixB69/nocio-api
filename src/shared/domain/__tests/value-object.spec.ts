import { describe, expect, it } from 'vitest';
import { InvalidIdError } from '../errors/invalid-id.error';
import { UniqueId } from '../unique-id';
import { ValueObject } from '../value-object';

class Name extends ValueObject<string> {
  static of(value: string) {
    return new Name(value);
  }
}
class Label extends ValueObject<string> {
  static of(value: string) {
    return new Label(value);
  }
}
class ThingId extends UniqueId {
  static generate() {
    return new ThingId(UniqueId.newValue());
  }
  static from(value: string) {
    return new ThingId(UniqueId.parse(value));
  }
}

describe('ValueObject', () => {
  it('should be equal, given the same type and value', () => {
    expect(Name.of('a').equals(Name.of('a'))).toBe(true);
  });

  it.each([
    ['another value', Name.of('b')],
    ['another type', Label.of('a')],
    ['null', null],
  ])('should differ, given %s', (_, other) => {
    expect(Name.of('a').equals(other)).toBe(false);
  });
});

describe('UniqueId', () => {
  it('should round-trip, given a generated id', () => {
    const id = ThingId.generate();

    expect(ThingId.from(id.value).equals(id)).toBe(true);
  });

  it('should reject the id, given a malformed value', () => {
    expect(() => ThingId.from('42')).toThrow(InvalidIdError);
  });
});
