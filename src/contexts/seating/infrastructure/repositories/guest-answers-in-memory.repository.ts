import type { GuestStatus } from '@/contexts/guest/domain/types/guest-status';
import type { GuestAnswersRepository } from '../../domain/repositories/guest-answers.repository';

interface GuestAnswerRow {
  readonly id: string;
  readonly weddingId: string;
  readonly status: GuestStatus;
}

export class GuestAnswersInMemoryRepository implements GuestAnswersRepository {
  constructor(private readonly rows: readonly GuestAnswerRow[]) {}

  async findStatuses(
    weddingId: string,
    guestIds: readonly string[],
  ): Promise<ReadonlyMap<string, GuestStatus>> {
    return new Map(
      this.rows
        .filter((row) => row.weddingId === weddingId && guestIds.includes(row.id))
        .map(({ id, status }) => [id, status]),
    );
  }
}
