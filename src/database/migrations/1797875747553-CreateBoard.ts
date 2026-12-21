import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBoard1797875747553 implements MigrationInterface {
  name = 'CreateBoard1797875747553';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "categories" ("id" uuid NOT NULL, "wedding_id" uuid NOT NULL, "name" character varying(50) NOT NULL, "color" character varying(20) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "pk_categories" PRIMARY KEY ("id"))`,
    );
    // Written by hand: TypeORM cannot describe an index on an expression.
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_categories_wedding_id_lower_name" ON "categories" ("wedding_id", lower("name"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "tickets" ("id" uuid NOT NULL, "wedding_id" uuid NOT NULL, "title" character varying(120) NOT NULL, "description" text, "status" character varying(20) NOT NULL, "position" integer NOT NULL, "category_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "uq_tickets_wedding_id_status_position" UNIQUE ("wedding_id", "status", "position") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "ck_tickets_position" CHECK ("position" >= 0), CONSTRAINT "ck_tickets_status" CHECK ("status" IN ('TODO', 'IN_PROGRESS', 'DONE')), CONSTRAINT "pk_tickets" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`CREATE INDEX "ix_tickets_category_id" ON "tickets"  ("category_id") `);
    await queryRunner.query(
      `ALTER TABLE "tickets" ADD CONSTRAINT "fk_tickets_category_id" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tickets" DROP CONSTRAINT "fk_tickets_category_id"`);
    await queryRunner.query(`DROP INDEX "public"."ix_tickets_category_id"`);
    await queryRunner.query(`DROP TABLE "tickets"`);
    await queryRunner.query(`DROP INDEX "public"."uq_categories_wedding_id_lower_name"`);
    await queryRunner.query(`DROP TABLE "categories"`);
  }
}
