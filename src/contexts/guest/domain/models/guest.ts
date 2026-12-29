import { GuestStatus } from '../types/guest-status';
import { GuestId } from '../value-objects/guest-id';
import { GuestName } from '../value-objects/guest-name';

export interface GuestSnapshot {
  readonly id: string;
  readonly name: string;
  readonly status: GuestStatus;
}

export class Guest {
  private constructor(
    readonly id: GuestId,
    private readonly name: GuestName,
    private readonly status: GuestStatus,
  ) {}

  static create(name: string): Guest {
    return new Guest(GuestId.generate(), GuestName.create(name), GuestStatus.PENDING);
  }

  static reconstitute({ id, name, status }: GuestSnapshot): Guest {
    return new Guest(GuestId.from(id), GuestName.create(name), status);
  }

  rename(raw: string): Guest {
    const name = GuestName.create(raw);
    return name.equals(this.name) ? this : new Guest(this.id, name, this.status);
  }

  answer(status: GuestStatus): Guest {
    return status === this.status ? this : new Guest(this.id, this.name, status);
  }

  toSnapshot(): GuestSnapshot {
    return { id: this.id.value, name: this.name.value, status: this.status };
  }
}
