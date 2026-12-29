import { GuestGroup } from '../../domain/models/guest-group';
import { GuestEntity } from '../entities/guest.entity';
import { GuestGroupEntity } from '../entities/guest-group.entity';

export const GuestGroupMapper = {
  toDomain: (entity: GuestGroupEntity): GuestGroup => GuestGroup.reconstitute(entity),

  toPersistence: (group: GuestGroup): GuestGroupEntity => {
    const { guests, ...snapshot } = group.toSnapshot();
    return Object.assign(new GuestGroupEntity(), {
      ...snapshot,
      guests: guests.map((guest, position) =>
        Object.assign(new GuestEntity(), { ...guest, groupId: snapshot.id, position }),
      ),
    });
  },
};
