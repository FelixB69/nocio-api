import { ValueObject } from '@/shared/domain/value-object';
import { GUEST_GROUP_NAME_MAX_LENGTH } from '../constants/guest.constants';
import { GuestGroupNameRequiredError, GuestGroupNameTooLongError } from '../errors/guest.errors';

export class GuestGroupName extends ValueObject<string> {
  static create(raw: string): GuestGroupName {
    const name = raw.trim();
    if (name.length === 0) throw new GuestGroupNameRequiredError();
    if (name.length > GUEST_GROUP_NAME_MAX_LENGTH) throw new GuestGroupNameTooLongError();
    return new GuestGroupName(name);
  }
}
