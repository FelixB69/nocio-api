import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBudget1798619617960 implements MigrationInterface {
  name = 'CreateBudget1798619617960';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "quotes" ("id" uuid NOT NULL, "budget_item_id" uuid NOT NULL, "vendor_name" character varying(80) NOT NULL, "fixed_price_in_cents" integer NOT NULL, "price_per_person_in_cents" integer NOT NULL, "is_selected" boolean NOT NULL, "position" integer NOT NULL, CONSTRAINT "uq_quotes_budget_item_id_position" UNIQUE ("budget_item_id", "position") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "ck_quotes_position" CHECK ("position" >= 0), CONSTRAINT "ck_quotes_price" CHECK ("fixed_price_in_cents" >= 0 AND "price_per_person_in_cents" >= 0 AND "fixed_price_in_cents" + "price_per_person_in_cents" > 0), CONSTRAINT "ex_quotes_budget_item_id_selected" EXCLUDE USING btree ("budget_item_id" WITH =) WHERE ("is_selected") DEFERRABLE INITIALLY DEFERRED, CONSTRAINT "pk_quotes" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "budget_items" ("id" uuid NOT NULL, "wedding_id" uuid NOT NULL, "name" character varying(80) NOT NULL, "estimate_in_cents" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "ck_budget_items_estimate_in_cents" CHECK ("estimate_in_cents" >= 0), CONSTRAINT "pk_budget_items" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_budget_items_wedding_id" ON "budget_items"  ("wedding_id") `,
    );
    await queryRunner.query(`ALTER TABLE "weddings" ADD "max_budget_in_cents" integer`);
    await queryRunner.query(
      `ALTER TABLE "weddings" ADD CONSTRAINT "ck_weddings_max_budget_in_cents" CHECK ("max_budget_in_cents" >= 0)`,
    );
    await queryRunner.query(
      `ALTER TABLE "quotes" ADD CONSTRAINT "fk_quotes_budget_item_id" FOREIGN KEY ("budget_item_id") REFERENCES "budget_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "budget_items" ADD CONSTRAINT "fk_budget_items_wedding_id" FOREIGN KEY ("wedding_id") REFERENCES "weddings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "budget_items" DROP CONSTRAINT "fk_budget_items_wedding_id"`,
    );
    await queryRunner.query(`ALTER TABLE "quotes" DROP CONSTRAINT "fk_quotes_budget_item_id"`);
    await queryRunner.query(
      `ALTER TABLE "weddings" DROP CONSTRAINT "ck_weddings_max_budget_in_cents"`,
    );
    await queryRunner.query(`ALTER TABLE "weddings" DROP COLUMN "max_budget_in_cents"`);
    await queryRunner.query(`DROP INDEX "public"."ix_budget_items_wedding_id"`);
    await queryRunner.query(`DROP TABLE "budget_items"`);
    await queryRunner.query(`DROP TABLE "quotes"`);
  }
}
