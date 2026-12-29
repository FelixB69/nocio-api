import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTicketDueDate1798580119455 implements MigrationInterface {
  name = 'AddTicketDueDate1798580119455';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tickets" ADD "due_date" date`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tickets" DROP COLUMN "due_date"`);
  }
}
