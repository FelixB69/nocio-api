import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWeddings1797879940269 implements MigrationInterface {
  name = 'CreateWeddings1797879940269';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "weddings" ("id" uuid NOT NULL, "invitation_code" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "uq_weddings_invitation_code" UNIQUE ("invitation_code"), CONSTRAINT "pk_weddings" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "wedding_id" uuid`);
    await queryRunner.query(`CREATE INDEX "ix_users_wedding_id" ON "users"  ("wedding_id") `);
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "fk_users_wedding_id" FOREIGN KEY ("wedding_id") REFERENCES "weddings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "fk_users_wedding_id"`);
    await queryRunner.query(`DROP INDEX "public"."ix_users_wedding_id"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "wedding_id"`);
    await queryRunner.query(`DROP TABLE "weddings"`);
  }
}
