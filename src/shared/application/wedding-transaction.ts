export const WEDDING_TRANSACTION = Symbol('WEDDING_TRANSACTION');

export interface WeddingTransaction {
  /**
   * Runs the work in a transaction, one at a time per wedding. Row locks alone would not stop two
   * tickets from taking the same place in an empty column. Resolves once committed.
   */
  run<T>(weddingId: string, work: () => Promise<T>): Promise<T>;
}
