import { describe, expect, it } from 'vitest';
import {
  CategoryNameRequiredError,
  CategoryNameTooLongError,
  InvalidCategoryColorError,
} from '../errors/category.errors';
import { CategoryCreated } from '../events/category-created.event';
import { CategoryDeleted } from '../events/category-deleted.event';
import { CategoryUpdated } from '../events/category-updated.event';
import { Category } from '../models/category';
import { CategoryColor } from '../types/category-color';
import { CategoryName } from '../value-objects/category-name';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const YESTERDAY = new Date('2027-01-01T10:00:00Z');
const NOW = new Date('2027-01-02T10:00:00Z');

const create = (name = 'Lieu', color: string = CategoryColor.GREEN) =>
  Category.create({ weddingId: WEDDING_ID, name, color }, YESTERDAY);

describe('Category.create', () => {
  it('should trim the name and emit CategoryCreated, given valid values', () => {
    const category = create('  Lieu ');

    expect(category.toSnapshot()).toMatchObject({
      weddingId: WEDDING_ID,
      name: 'Lieu',
      color: CategoryColor.GREEN,
    });
    expect(category.pullDomainEvents()).toEqual([
      new CategoryCreated(category.id.value, WEDDING_ID, YESTERDAY),
    ]);
  });

  it('should reject the category, given a blank name', () => {
    expect(() => create('  ')).toThrow(CategoryNameRequiredError);
  });

  it('should reject the category, given more than 50 characters', () => {
    expect(() => create('a'.repeat(51))).toThrow(CategoryNameTooLongError);
  });

  it('should reject the category, given a color outside the palette', () => {
    expect(() => create('Lieu', '#ff0000')).toThrow(InvalidCategoryColorError);
  });
});

describe('Category.update', () => {
  it('should change the color only, given no name', () => {
    const category = create();
    category.pullDomainEvents();

    category.update({ color: CategoryColor.BLUE }, NOW);

    expect(category.toSnapshot()).toMatchObject({
      name: 'Lieu',
      color: CategoryColor.BLUE,
      updatedAt: NOW,
    });
    expect(category.pullDomainEvents()).toEqual([
      new CategoryUpdated(category.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should do nothing, given identical values', () => {
    const category = create();
    category.pullDomainEvents();

    category.update({ name: 'Lieu', color: CategoryColor.GREEN }, NOW);

    expect(category.toSnapshot().updatedAt).toEqual(YESTERDAY);
    expect(category.pullDomainEvents()).toEqual([]);
  });
});

describe('Category.delete', () => {
  it('should emit CategoryDeleted, given a deletion', () => {
    const category = create();
    category.pullDomainEvents();

    category.delete(NOW);

    expect(category.pullDomainEvents()).toEqual([
      new CategoryDeleted(category.id.value, WEDDING_ID, NOW),
    ]);
  });
});

describe('CategoryName', () => {
  it('should match, given the same name in another case', () => {
    expect(CategoryName.create('DÉCORATION').matches(CategoryName.create('décoration'))).toBe(true);
  });
});
