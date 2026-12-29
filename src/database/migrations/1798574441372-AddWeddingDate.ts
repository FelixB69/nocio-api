import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWeddingDate1798574441372 implements MigrationInterface {
  name = 'AddWeddingDate1798574441372';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "weddings" ADD "date" date`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "weddings" DROP COLUMN "date"`);
  }
}
