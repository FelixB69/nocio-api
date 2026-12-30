import { ValueObject } from '@/shared/domain/value-object';
import { VENDOR_NAME_MAX_LENGTH } from '../constants/budget.constants';
import { VendorNameRequiredError, VendorNameTooLongError } from '../errors/budget.errors';

export class VendorName extends ValueObject<string> {
  static create(raw: string): VendorName {
    const name = raw.trim();
    if (name.length === 0) throw new VendorNameRequiredError();
    if (name.length > VENDOR_NAME_MAX_LENGTH) throw new VendorNameTooLongError();
    return new VendorName(name);
  }
}
