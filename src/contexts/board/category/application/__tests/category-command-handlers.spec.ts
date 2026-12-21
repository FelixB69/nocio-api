import { beforeEach, describe, expect, it } from 'vitest';
import {
  FakeWeddingTransaction,
  Journal,
  RecordingEventPublisher,
} from '@/shared/application/__tests/fakes';
import {
  CategoryNameAlreadyUsedError,
  CategoryNotFoundError,
} from '../../domain/errors/category.errors';
import { CategoryCreated } from '../../domain/events/category-created.event';
import { CategoryDeleted } from '../../domain/events/category-deleted.event';
import { CategoryUpdated } from '../../domain/events/category-updated.event';
import { Category } from '../../domain/models/category';
import { CategoryColor } from '../../domain/types/category-color';
import { CategoriesInMemoryRepository } from '../../infrastructure/repositories/categories-in-memory.repository';
import { CreateCategoryCommand } from '../commands/create-category/create-category.command';
import { CreateCategoryHandler } from '../commands/create-category/create-category.handler';
import { DeleteCategoryCommand } from '../commands/delete-category/delete-category.command';
import { DeleteCategoryHandler } from '../commands/delete-category/delete-category.handler';
import { UpdateCategoryCommand } from '../commands/update-category/update-category.command';
import { UpdateCategoryHandler } from '../commands/update-category/update-category.handler';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const { GREEN, BLUE } = CategoryColor;

const aCategory = (name: string) =>
  Category.create({ weddingId: WEDDING_ID, name, color: GREEN }, new Date());

const venue = aCategory('Lieu');
const music = aCategory('Musique');

let journal: Journal;
let events: RecordingEventPublisher;
let transaction: FakeWeddingTransaction;
let repository: CategoriesInMemoryRepository;

beforeEach(() => {
  journal = new Journal();
  events = new RecordingEventPublisher(journal);
  transaction = new FakeWeddingTransaction(journal);
  repository = new CategoriesInMemoryRepository([venue, music]);
});

describe('CreateCategoryHandler', () => {
  it('should store the category and return its id, given a free name', async () => {
    const handler = new CreateCategoryHandler(repository, transaction, events);

    const id = await handler.execute(new CreateCategoryCommand(WEDDING_ID, 'Tenues', BLUE));

    expect(repository.rows.get(id)).toMatchObject({ name: 'Tenues', color: BLUE });
    expect(events.events).toEqual([expect.any(CategoryCreated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should fail, given a name used in another case', async () => {
    const handler = new CreateCategoryHandler(repository, transaction, events);

    const execution = handler.execute(new CreateCategoryCommand(WEDDING_ID, 'LIEU', BLUE));

    await expect(execution).rejects.toThrow(CategoryNameAlreadyUsedError);
    expect(repository.rows.size).toBe(2);
  });
});

describe('UpdateCategoryHandler', () => {
  const execute = (id: string, changes: { name?: string; color?: CategoryColor }) =>
    new UpdateCategoryHandler(repository, transaction, events).execute(
      new UpdateCategoryCommand(WEDDING_ID, id, changes),
    );

  it('should accept the same name in another case, given the category itself', async () => {
    await execute(venue.id.value, { name: 'LIEU' });

    expect(repository.rows.get(venue.id.value)?.name).toBe('LIEU');
    expect(events.events).toEqual([expect.any(CategoryUpdated)]);
  });

  it('should fail, given the name of another category', async () => {
    const execution = execute(venue.id.value, { name: 'musique' });

    await expect(execution).rejects.toThrow(CategoryNameAlreadyUsedError);
    expect(repository.rows.get(venue.id.value)?.name).toBe('Lieu');
  });

  it('should fail, given an unknown category', async () => {
    await expect(execute(UNKNOWN_ID, { color: BLUE })).rejects.toThrow(CategoryNotFoundError);
  });
});

describe('DeleteCategoryHandler', () => {
  const execute = (id: string) =>
    new DeleteCategoryHandler(repository, transaction, events).execute(
      new DeleteCategoryCommand(WEDDING_ID, id),
    );

  it('should remove the category, given an existing one', async () => {
    await execute(venue.id.value);

    expect([...repository.rows.keys()]).toEqual([music.id.value]);
    expect(events.events).toEqual([expect.any(CategoryDeleted)]);
  });

  it('should fail, given an unknown category', async () => {
    await expect(execute(UNKNOWN_ID)).rejects.toThrow(CategoryNotFoundError);
  });
});
