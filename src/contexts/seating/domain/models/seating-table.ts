import { AggregateRoot } from '@/shared/domain/aggregate-root';
import { COUPLE_SEATS } from '../constants/seating.constants';
import { NotEnoughSeatsError } from '../errors/seating.errors';
import { TableCreated } from '../events/table-created.event';
import { TableDeleted } from '../events/table-deleted.event';
import { TableGuestsChanged } from '../events/table-guests-changed.event';
import { TableUpdated } from '../events/table-updated.event';
import { SeatCount } from '../value-objects/seat-count';
import { TableId } from '../value-objects/table-id';
import { TableName } from '../value-objects/table-name';

export interface SeatingTableSnapshot {
  readonly id: string;
  readonly weddingId: string;
  readonly name: string;
  readonly seatCount: number;
  readonly isCoupleTable: boolean;
  readonly guestIds: readonly string[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NewTable {
  readonly weddingId: string;
  readonly name: string;
  readonly seatCount: number;
  readonly isCoupleTable: boolean;
}

export type TableSettings = Omit<NewTable, 'weddingId'>;

interface SeatingTableProps {
  readonly name: TableName;
  readonly seatCount: SeatCount;
  readonly isCoupleTable: boolean;
  readonly guestIds: readonly string[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class SeatingTable extends AggregateRoot<TableId> {
  private constructor(
    id: TableId,
    weddingId: string,
    private props: SeatingTableProps,
  ) {
    super(id, weddingId);
  }

  static create({ weddingId, name, seatCount, isCoupleTable }: NewTable, now: Date): SeatingTable {
    const table = new SeatingTable(TableId.generate(), weddingId, {
      name: TableName.create(name),
      seatCount: SeatCount.create(seatCount),
      isCoupleTable,
      guestIds: [],
      createdAt: now,
      updatedAt: now,
    });
    table.addDomainEvent(new TableCreated(table.id.value, weddingId, now));
    return table;
  }

  static reconstitute({ id, weddingId, ...snapshot }: SeatingTableSnapshot): SeatingTable {
    return new SeatingTable(TableId.from(id), weddingId, {
      ...snapshot,
      name: TableName.create(snapshot.name),
      seatCount: SeatCount.create(snapshot.seatCount),
    });
  }

  update(changes: Partial<TableSettings>, now: Date): void {
    const { props } = this;
    const name = changes.name === undefined ? props.name : TableName.create(changes.name);
    const seatCount =
      changes.seatCount === undefined ? props.seatCount : SeatCount.create(changes.seatCount);
    const isCoupleTable = changes.isCoupleTable ?? props.isCoupleTable;
    const isUnchanged =
      name.equals(props.name) &&
      seatCount.equals(props.seatCount) &&
      isCoupleTable === props.isCoupleTable;
    if (isUnchanged) return;

    this.replaceProps({ ...props, name, seatCount, isCoupleTable, updatedAt: now });
    this.addDomainEvent(new TableUpdated(this.id.value, this.weddingId, now));
  }

  seatGuests(guestIds: readonly string[], now: Date): void {
    this.replaceGuests([...new Set([...this.props.guestIds, ...guestIds])], now);
  }

  removeGuests(guestIds: readonly string[], now: Date): void {
    this.replaceGuests(
      this.props.guestIds.filter((guestId) => !guestIds.includes(guestId)),
      now,
    );
  }

  delete(now: Date): void {
    this.addDomainEvent(new TableDeleted(this.id.value, this.weddingId, now));
  }

  toSnapshot(): SeatingTableSnapshot {
    const { name, seatCount, ...props } = this.props;
    return {
      ...props,
      id: this.id.value,
      weddingId: this.weddingId,
      name: name.value,
      seatCount: seatCount.value,
    };
  }

  private replaceGuests(guestIds: readonly string[], now: Date): void {
    if (guestIds.length === this.props.guestIds.length) return;

    this.replaceProps({ ...this.props, guestIds, updatedAt: now });
    this.addDomainEvent(new TableGuestsChanged(this.id.value, this.weddingId, now));
  }

  private replaceProps(props: SeatingTableProps): void {
    const neededSeats = props.guestIds.length + (props.isCoupleTable ? COUPLE_SEATS : 0);
    if (neededSeats > props.seatCount.value) {
      throw new NotEnoughSeatsError(props.seatCount.value, neededSeats);
    }
    this.props = props;
  }
}
