import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { runInTransaction } from 'typeorm-transactional';
import type { WeddingTransaction } from '../application/wedding-transaction';

@Injectable()
export class WeddingTransactionTypeorm implements WeddingTransaction {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  run<T>(weddingId: string, work: () => Promise<T>): Promise<T> {
    return runInTransaction(async () => {
      // Locking the tickets is not enough: an empty column has no row to lock.
      await this.dataSource.manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [
        weddingId,
      ]);
      return work();
    });
  }
}
