import { ValueObject } from '@/shared/domain/value-object';
import { TABLE_NAME_MAX_LENGTH } from '../constants/seating.constants';
import { TableNameRequiredError, TableNameTooLongError } from '../errors/seating.errors';

export class TableName extends ValueObject<string> {
  static create(raw: string): TableName {
    const name = raw.trim();
    if (name.length === 0) throw new TableNameRequiredError();
    if (name.length > TABLE_NAME_MAX_LENGTH) throw new TableNameTooLongError();
    return new TableName(name);
  }
}
