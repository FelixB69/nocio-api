import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { CategoryColor } from '@/contexts/board/category/domain/types/category-color';
import { CategoryEntity } from '@/contexts/board/category/infrastructure/entities/category.entity';
import type {
  BoardReadRepository,
  BoardTicketReadModel,
} from '../../domain/repositories/board-read.repository';
import { TicketEntity } from '../entities/ticket.entity';

type BoardRow = Omit<BoardTicketReadModel, 'category'> & {
  readonly categoryId: string | null;
  readonly categoryName: string;
  readonly categoryColor: CategoryColor;
};

@Injectable()
export class BoardReadTypeormRepository implements BoardReadRepository {
  constructor(
    @InjectRepository(TicketEntity) private readonly repository: Repository<TicketEntity>,
  ) {}

  async findTickets(weddingId: string): Promise<BoardTicketReadModel[]> {
    const rows = await this.repository
      .createQueryBuilder('ticket')
      .leftJoin(CategoryEntity, 'category', 'category.id = ticket.categoryId')
      .select('ticket.id', 'id')
      .addSelect('ticket.title', 'title')
      .addSelect('ticket.description', 'description')
      .addSelect('CAST(ticket.dueDate AS text)', 'dueDate')
      .addSelect('ticket.status', 'status')
      .addSelect('ticket.position', 'position')
      .addSelect('ticket.createdAt', 'createdAt')
      .addSelect('ticket.updatedAt', 'updatedAt')
      .addSelect('category.id', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('category.color', 'categoryColor')
      .where('ticket.weddingId = :weddingId', { weddingId })
      .orderBy('ticket.status')
      .addOrderBy('ticket.position')
      .getRawMany<BoardRow>();

    return rows.map(({ categoryId, categoryName, categoryColor, ...ticket }) => ({
      ...ticket,
      category:
        categoryId === null ? null : { id: categoryId, name: categoryName, color: categoryColor },
    }));
  }
}
