import { AggregateRoot } from '@/shared/domain/aggregate-root';
import { InvalidCategoryColorError } from '../errors/category.errors';
import { CategoryCreated } from '../events/category-created.event';
import { CategoryDeleted } from '../events/category-deleted.event';
import { CategoryUpdated } from '../events/category-updated.event';
import { CategoryColor } from '../types/category-color';
import { CategoryId } from '../value-objects/category-id';
import { CategoryName } from '../value-objects/category-name';

export interface CategorySnapshot {
  readonly id: string;
  readonly weddingId: string;
  readonly name: string;
  readonly color: CategoryColor;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

interface CategoryProps {
  name: CategoryName;
  color: CategoryColor;
  readonly createdAt: Date;
  updatedAt: Date;
}

export class Category extends AggregateRoot<CategoryId> {
  private constructor(
    id: CategoryId,
    weddingId: string,
    private readonly props: CategoryProps,
  ) {
    super(id, weddingId);
  }

  static create(input: { weddingId: string; name: string; color: string }, now: Date): Category {
    const category = new Category(CategoryId.generate(), input.weddingId, {
      name: CategoryName.create(input.name),
      color: parseColor(input.color),
      createdAt: now,
      updatedAt: now,
    });
    category.addDomainEvent(new CategoryCreated(category.id.value, category.weddingId, now));
    return category;
  }

  static reconstitute(snapshot: CategorySnapshot): Category {
    return new Category(CategoryId.from(snapshot.id), snapshot.weddingId, {
      name: CategoryName.create(snapshot.name),
      color: snapshot.color,
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    });
  }

  get name(): CategoryName {
    return this.props.name;
  }

  /** Omitted fields stay as they are. */
  update(changes: { name?: string; color?: string }, now: Date): void {
    const name = changes.name === undefined ? this.props.name : CategoryName.create(changes.name);
    const color = changes.color === undefined ? this.props.color : parseColor(changes.color);
    if (name.equals(this.props.name) && color === this.props.color) return;

    this.props.name = name;
    this.props.color = color;
    this.props.updatedAt = now;
    this.addDomainEvent(new CategoryUpdated(this.id.value, this.weddingId, now));
  }

  delete(now: Date): void {
    this.addDomainEvent(new CategoryDeleted(this.id.value, this.weddingId, now));
  }

  toSnapshot(): CategorySnapshot {
    const { name, color, createdAt, updatedAt } = this.props;
    return {
      id: this.id.value,
      weddingId: this.weddingId,
      name: name.value,
      color,
      createdAt,
      updatedAt,
    };
  }
}

function parseColor(raw: string): CategoryColor {
  if (!isCategoryColor(raw)) throw new InvalidCategoryColorError();
  return raw;
}

function isCategoryColor(raw: string): raw is CategoryColor {
  return Object.values<string>(CategoryColor).includes(raw);
}
