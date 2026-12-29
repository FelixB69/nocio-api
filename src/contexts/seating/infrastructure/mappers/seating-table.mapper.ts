import { SeatingTable } from '../../domain/models/seating-table';
import { SeatEntity } from '../entities/seat.entity';
import { SeatingTableEntity } from '../entities/seating-table.entity';

export const SeatingTableMapper = {
  toDomain: ({ seats, ...entity }: SeatingTableEntity): SeatingTable =>
    SeatingTable.reconstitute({ ...entity, guestIds: seats.map(({ guestId }) => guestId) }),

  toPersistence: (table: SeatingTable): SeatingTableEntity => {
    const { guestIds, ...snapshot } = table.toSnapshot();
    return Object.assign(new SeatingTableEntity(), {
      ...snapshot,
      seats: guestIds.map((guestId, position) =>
        Object.assign(new SeatEntity(), { guestId, tableId: snapshot.id, position }),
      ),
    });
  },
};
