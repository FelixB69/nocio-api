import type { DataSource } from 'typeorm';
import { Category } from '@/contexts/board/category/domain/models/category';
import { CategoryEntity } from '@/contexts/board/category/infrastructure/entities/category.entity';
import { CategoryMapper } from '@/contexts/board/category/infrastructure/mappers/category.mapper';
import { Ticket } from '@/contexts/board/ticket/domain/models/ticket';
import { TicketEntity } from '@/contexts/board/ticket/infrastructure/entities/ticket.entity';
import { TicketMapper } from '@/contexts/board/ticket/infrastructure/mappers/ticket.mapper';
import { BudgetItem } from '@/contexts/budget/domain/models/budget-item';
import { BudgetItemEntity } from '@/contexts/budget/infrastructure/entities/budget-item.entity';
import { BudgetItemMapper } from '@/contexts/budget/infrastructure/mappers/budget-item.mapper';
import { GuestGroup } from '@/contexts/guest/domain/models/guest-group';
import { GuestId } from '@/contexts/guest/domain/value-objects/guest-id';
import { GuestGroupEntity } from '@/contexts/guest/infrastructure/entities/guest-group.entity';
import { GuestGroupMapper } from '@/contexts/guest/infrastructure/mappers/guest-group.mapper';
import { SeatingTable } from '@/contexts/seating/domain/models/seating-table';
import { SeatingTableEntity } from '@/contexts/seating/infrastructure/entities/seating-table.entity';
import { SeatingTableMapper } from '@/contexts/seating/infrastructure/mappers/seating-table.mapper';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';
import {
  SEED_BUDGET_ITEMS,
  SEED_CATEGORIES,
  SEED_GUEST_GROUPS,
  SEED_TABLES,
  SEED_TICKETS,
  SEED_WEDDING,
} from './seed-data';

export function seed(dataSource: DataSource) {
  return dataSource.transaction(async (manager) => {
    const categories = manager.getRepository(CategoryEntity);
    const tickets = manager.getRepository(TicketEntity);
    const guestGroups = manager.getRepository(GuestGroupEntity);
    const tables = manager.getRepository(SeatingTableEntity);
    const budgetItems = manager.getRepository(BudgetItemEntity);
    const now = new Date();
    const added = { categories: 0, tickets: 0, guestGroups: 0, tables: 0, budgetItems: 0 };

    const weddings = manager.getRepository(WeddingEntity);
    const weddingId = SEED_WEDDING.id;
    if (!(await weddings.existsBy({ id: weddingId }))) {
      await weddings.insert({ ...SEED_WEDDING, createdAt: now });
    }
    const { invitationCode } = await weddings.findOneByOrFail({ id: weddingId });

    const existing = await categories.findBy({ weddingId });
    const idByName = new Map(existing.map(({ id, name }) => [name.toLowerCase(), id]));
    for (const { name, color } of SEED_CATEGORIES) {
      if (idByName.has(name.toLowerCase())) continue;
      const category = Category.create({ weddingId, name, color }, now);
      await categories.insert(CategoryMapper.toPersistence(category));
      idByName.set(name.toLowerCase(), category.id.value);
      added.categories += 1;
    }

    for (const { category, ...data } of SEED_TICKETS) {
      if (await tickets.existsBy({ id: data.id })) continue;
      const ticket = Ticket.reconstitute({
        ...data,
        weddingId,
        dueDate: null,
        position: await tickets.countBy({ weddingId, status: data.status }),
        categoryId: category === null ? null : idByName.get(category.toLowerCase())!,
        createdAt: now,
        updatedAt: now,
      });
      await tickets.insert(TicketMapper.toPersistence(ticket));
      added.tickets += 1;
    }

    for (const { id, name, guests } of SEED_GUEST_GROUPS) {
      if (await guestGroups.existsBy({ id })) continue;
      const group = GuestGroup.reconstitute({
        id,
        weddingId,
        name,
        guests: guests.map((guest) => ({ ...guest, id: GuestId.generate().value })),
        createdAt: now,
        updatedAt: now,
      });
      await guestGroups.save(GuestGroupMapper.toPersistence(group));
      added.guestGroups += 1;
    }

    const hasCoupleTable = await tables.existsBy({ weddingId, isCoupleTable: true });
    for (const { isCoupleTable, ...data } of SEED_TABLES) {
      if (await tables.existsBy({ id: data.id })) continue;
      const table = SeatingTable.reconstitute({
        ...data,
        weddingId,
        isCoupleTable: isCoupleTable && !hasCoupleTable,
        guestIds: [],
        createdAt: now,
        updatedAt: now,
      });
      await tables.save(SeatingTableMapper.toPersistence(table));
      added.tables += 1;
    }

    for (const [index, data] of SEED_BUDGET_ITEMS.entries()) {
      if (await budgetItems.existsBy({ id: data.id })) continue;
      const createdAt = new Date(now.getTime() + index);
      const item = BudgetItem.reconstitute({ ...data, weddingId, createdAt, updatedAt: createdAt });
      await budgetItems.save(BudgetItemMapper.toPersistence(item));
      added.budgetItems += 1;
    }

    return { ...added, invitationCode };
  });
}
