export const WEDDING_TRANSACTION = Symbol('WEDDING_TRANSACTION');

export interface WeddingTransaction {
  run<T>(weddingId: string, work: () => Promise<T>): Promise<T>;
}
