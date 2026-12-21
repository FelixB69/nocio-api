import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LinkBoardToWeddings1797880599202 implements MigrationInterface {
  name = 'LinkBoardToWeddings1797880599202';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Boards older than the weddings table: the foreign keys need their wedding to exist.
    await queryRunner.query(
      `INSERT INTO "weddings" ("id", "invitation_code", "created_at") SELECT "wedding_id", gen_random_uuid(), now() FROM (SELECT "wedding_id" FROM "tickets" UNION SELECT "wedding_id" FROM "categories") AS "boards" ON CONFLICT ("id") DO NOTHING`,
    );
    await queryRunner.query(
      `ALTER TABLE "categories" ADD CONSTRAINT "fk_categories_wedding_id" FOREIGN KEY ("wedding_id") REFERENCES "weddings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tickets" ADD CONSTRAINT "fk_tickets_wedding_id" FOREIGN KEY ("wedding_id") REFERENCES "weddings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tickets" DROP CONSTRAINT "fk_tickets_wedding_id"`);
    await queryRunner.query(`ALTER TABLE "categories" DROP CONSTRAINT "fk_categories_wedding_id"`);
  }
}
