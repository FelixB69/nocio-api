import { beforeEach, describe, expect, it } from 'vitest';
import { FakeWeddingTransaction } from '@/shared/application/__tests/fakes';
import {
  InvalidWeddingDateError,
  InvitationNotFoundError,
  WeddingAlreadyJoinedError,
  WeddingNotFoundError,
} from '../../domain/errors/wedding.errors';
import { Wedding } from '../../domain/models/wedding';
import { WeddingsInMemoryRepository } from '../../infrastructure/repositories/weddings-in-memory.repository';
import { CreateWeddingCommand } from '../commands/create-wedding/create-wedding.command';
import { CreateWeddingHandler } from '../commands/create-wedding/create-wedding.handler';
import { JoinWeddingCommand } from '../commands/join-wedding/join-wedding.command';
import { JoinWeddingHandler } from '../commands/join-wedding/join-wedding.handler';
import { UpdateWeddingCommand } from '../commands/update-wedding/update-wedding.command';
import { UpdateWeddingHandler } from '../commands/update-wedding/update-wedding.handler';

const ALICE = '00000000-0000-4000-8000-00000000000a';
const BOB = '00000000-0000-4000-8000-00000000000b';
const UNKNOWN_CODE = '00000000-0000-4000-8000-00000000ffff';
const UNKNOWN_WEDDING = '00000000-0000-4000-8000-00000000eeee';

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

describe('UpdateWeddingHandler', () => {
  const execute = (weddingId: string, date?: string | null) =>
    new UpdateWeddingHandler(repository, new FakeWeddingTransaction()).execute(
      new UpdateWeddingCommand(weddingId, { date }),
    );

  const saveWedding = async (date: string | null) => {
    const wedding = Wedding.create(new Date());
    wedding.update({ date });
    await repository.save(wedding);
    return wedding.id.value;
  };

  it('should store the date, given a wedding without one', async () => {
    const id = await saveWedding(null);

    await execute(id, '2027-06-19');

    expect(repository.rows.get(id)).toMatchObject({ date: '2027-06-19' });
  });

  it('should erase the date, given null', async () => {
    const id = await saveWedding('2027-06-19');

    await execute(id, null);

    expect(repository.rows.get(id)).toMatchObject({ date: null });
  });

  it('should keep the date, given no change', async () => {
    const id = await saveWedding('2027-06-19');

    await execute(id);

    expect(repository.rows.get(id)).toMatchObject({ date: '2027-06-19' });
  });

  it('should keep the previous date, given a day that does not exist', async () => {
    const id = await saveWedding('2027-06-19');

    await expect(execute(id, '2027-06-31')).rejects.toThrow(InvalidWeddingDateError);

    expect(repository.rows.get(id)).toMatchObject({ date: '2027-06-19' });
  });

  it('should fail, given an unknown wedding', async () => {
    await expect(execute(UNKNOWN_WEDDING, '2027-06-19')).rejects.toThrow(WeddingNotFoundError);
  });
});
