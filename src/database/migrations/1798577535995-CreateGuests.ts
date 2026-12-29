import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateGuests1798577535995 implements MigrationInterface {
  name = 'CreateGuests1798577535995';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "guest_groups" ("id" uuid NOT NULL, "wedding_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "pk_guest_groups" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_guest_groups_wedding_id" ON "guest_groups"  ("wedding_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "guests" ("id" uuid NOT NULL, "group_id" uuid NOT NULL, "name" character varying(80) NOT NULL, "status" character varying(20) NOT NULL, "position" integer NOT NULL, CONSTRAINT "uq_guests_group_id_position" UNIQUE ("group_id", "position") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "ck_guests_position" CHECK ("position" >= 0), CONSTRAINT "ck_guests_status" CHECK ("status" IN ('PENDING', 'ATTENDING', 'DECLINED')), CONSTRAINT "pk_guests" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "guest_groups" ADD CONSTRAINT "fk_guest_groups_wedding_id" FOREIGN KEY ("wedding_id") REFERENCES "weddings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "guests" ADD CONSTRAINT "fk_guests_group_id" FOREIGN KEY ("group_id") REFERENCES "guest_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "guests" DROP CONSTRAINT "fk_guests_group_id"`);
    await queryRunner.query(
      `ALTER TABLE "guest_groups" DROP CONSTRAINT "fk_guest_groups_wedding_id"`,
    );
    await queryRunner.query(`DROP TABLE "guests"`);
    await queryRunner.query(`DROP INDEX "public"."ix_guest_groups_wedding_id"`);
    await queryRunner.query(`DROP TABLE "guest_groups"`);
  }
}
