import { UniqueId } from '@/shared/domain/unique-id';

export class InvitationCode extends UniqueId {
  static generate(): InvitationCode {
    return new InvitationCode(UniqueId.newValue());
  }

  static from(value: string): InvitationCode {
    return new InvitationCode(UniqueId.parse(value));
  }
}
