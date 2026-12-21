import { beforeEach, describe, expect, it } from 'vitest';
import { FakeWeddingTransaction } from '@/shared/application/__tests/fakes';
import {
  InvitationNotFoundError,
  WeddingAlreadyJoinedError,
} from '../../domain/errors/wedding.errors';
import { Wedding } from '../../domain/models/wedding';
import { WeddingsInMemoryRepository } from '../../infrastructure/repositories/weddings-in-memory.repository';
import { CreateWeddingCommand } from '../commands/create-wedding/create-wedding.command';
import { CreateWeddingHandler } from '../commands/create-wedding/create-wedding.handler';
import { JoinWeddingCommand } from '../commands/join-wedding/join-wedding.command';
import { JoinWeddingHandler } from '../commands/join-wedding/join-wedding.handler';

const ALICE = '00000000-0000-4000-8000-00000000000a';
const BOB = '00000000-0000-4000-8000-00000000000b';
const UNKNOWN_CODE = '00000000-0000-4000-8000-00000000ffff';

let repository: WeddingsInMemoryRepository;
beforeEach(() => {
  repository = new WeddingsInMemoryRepository();
});

describe('CreateWeddingHandler', () => {
  const execute = (userId: string) =>
    new CreateWeddingHandler(repository, new FakeWeddingTransaction()).execute(
      new CreateWeddingCommand(userId),
    );

  it('should store the wedding and link its creator, given a user without a wedding', async () => {
    const id = await execute(ALICE);

    expect(repository.rows.has(id)).toBe(true);
    expect(repository.weddingIdByUser.get(ALICE)).toBe(id);
  });

  it('should fail, given a user who already has a wedding', async () => {
    const id = await execute(ALICE);

    await expect(execute(ALICE)).rejects.toThrow(WeddingAlreadyJoinedError);

    expect(repository.weddingIdByUser.get(ALICE)).toBe(id);
  });
});

describe('JoinWeddingHandler', () => {
  const execute = (userId: string, code: string) =>
    new JoinWeddingHandler(repository).execute(new JoinWeddingCommand(userId, code));

  it('should link the user, given the invitation code of a wedding', async () => {
    const wedding = Wedding.create(new Date());
    await repository.save(wedding);

    await execute(BOB, wedding.invitationCode.value);

    expect(repository.weddingIdByUser.get(BOB)).toBe(wedding.id.value);
  });

  it('should fail, given an unknown code', async () => {
    await expect(execute(BOB, UNKNOWN_CODE)).rejects.toThrow(InvitationNotFoundError);
  });
});
