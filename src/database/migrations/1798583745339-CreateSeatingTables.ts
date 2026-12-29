import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSeatingTables1798583745339 implements MigrationInterface {
  name = 'CreateSeatingTables1798583745339';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "seating_tables" ("id" uuid NOT NULL, "wedding_id" uuid NOT NULL, "name" character varying(20) NOT NULL, "seat_count" integer NOT NULL, "is_couple_table" boolean NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "ck_seating_tables_seat_count" CHECK ("seat_count" BETWEEN 2 AND 20), CONSTRAINT "pk_seating_tables" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_seating_tables_wedding_id" ON "seating_tables"  ("wedding_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_seating_tables_wedding_id_couple" ON "seating_tables"  ("wedding_id") WHERE is_couple_table`,
    );
    await queryRunner.query(
      `CREATE TABLE "seats" ("guest_id" uuid NOT NULL, "table_id" uuid NOT NULL, "position" integer NOT NULL, CONSTRAINT "uq_seats_table_id_position" UNIQUE ("table_id", "position") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "ck_seats_position" CHECK ("position" >= 0), CONSTRAINT "pk_seats" PRIMARY KEY ("guest_id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "seating_tables" ADD CONSTRAINT "fk_seating_tables_wedding_id" FOREIGN KEY ("wedding_id") REFERENCES "weddings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "seats" ADD CONSTRAINT "fk_seats_guest_id" FOREIGN KEY ("guest_id") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "seats" ADD CONSTRAINT "fk_seats_table_id" FOREIGN KEY ("table_id") REFERENCES "seating_tables"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "seats" DROP CONSTRAINT "fk_seats_table_id"`);
    await queryRunner.query(`ALTER TABLE "seats" DROP CONSTRAINT "fk_seats_guest_id"`);
    await queryRunner.query(
      `ALTER TABLE "seating_tables" DROP CONSTRAINT "fk_seating_tables_wedding_id"`,
    );
    await queryRunner.query(`DROP TABLE "seats"`);
    await queryRunner.query(`DROP INDEX "public"."uq_seating_tables_wedding_id_couple"`);
    await queryRunner.query(`DROP INDEX "public"."ix_seating_tables_wedding_id"`);
    await queryRunner.query(`DROP TABLE "seating_tables"`);
  }
}
