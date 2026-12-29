import { beforeEach, describe, expect, it } from 'vitest';
import { WeddingNotFoundError } from '../../domain/errors/wedding.errors';
import { Wedding } from '../../domain/models/wedding';
import { WeddingsInMemoryRepository } from '../../infrastructure/repositories/weddings-in-memory.repository';
import { GetWeddingHandler } from '../queries/get-wedding/get-wedding.handler';
import { GetWeddingQuery } from '../queries/get-wedding/get-wedding.query';

const ALICE = '00000000-0000-4000-8000-00000000000a';
const EVE = '00000000-0000-4000-8000-00000000000e';
const UNKNOWN_WEDDING = '00000000-0000-4000-8000-00000000eeee';

let repository: WeddingsInMemoryRepository;
beforeEach(() => {
  repository = new WeddingsInMemoryRepository();
});

describe('GetWeddingHandler', () => {
  const execute = (weddingId: string) =>
    new GetWeddingHandler(repository).execute(new GetWeddingQuery(weddingId));

  it('should give the wedding with the names of its members, given users of two weddings', async () => {
    const wedding = Wedding.create(new Date());
    const otherWedding = Wedding.create(new Date());
    await repository.save(wedding);
    await repository.save(otherWedding);
    repository.nameByUser.set(ALICE, 'Alice').set(EVE, 'Eve');
    await repository.addMember(wedding, ALICE);
    await repository.addMember(otherWedding, EVE);

    const found = await execute(wedding.id.value);

    expect(found).toEqual({ ...wedding.toSnapshot(), memberNames: ['Alice'] });
  });

  it('should fail, given an unknown wedding', async () => {
    await expect(execute(UNKNOWN_WEDDING)).rejects.toThrow(WeddingNotFoundError);
  });
});
