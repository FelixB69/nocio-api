import { ValueObject } from '@/shared/domain/value-object';
import { GUEST_NAME_MAX_LENGTH } from '../constants/guest.constants';
import { GuestNameRequiredError, GuestNameTooLongError } from '../errors/guest.errors';

export class GuestName extends ValueObject<string> {
  static create(raw: string): GuestName {
    const name = raw.trim();
    if (name.length === 0) throw new GuestNameRequiredError();
    if (name.length > GUEST_NAME_MAX_LENGTH) throw new GuestNameTooLongError();
    return new GuestName(name);
  }
}
