import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddGuestGroupName1798581670249 implements MigrationInterface {
  name = 'AddGuestGroupName1798581670249';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "guest_groups" ADD "name" character varying(80)`);
    await queryRunner.query(`
      WITH "guest_names_by_group" AS (
        SELECT "group_id", array_agg("name" ORDER BY "position") AS "names"
        FROM "guests"
        GROUP BY "group_id"
      ), "group_names" AS (
        SELECT
          "group_id",
          "names"[1] AS "first_name",
          concat_ws(
            ' et ',
            NULLIF(array_to_string("names"[:cardinality("names") - 1], ', '), ''),
            "names"[cardinality("names")]
          ) AS "all_names"
        FROM "guest_names_by_group"
      )
      UPDATE "guest_groups"
      SET "name" = CASE WHEN length("all_names") <= 80 THEN "all_names" ELSE "first_name" END
      FROM "group_names"
      WHERE "group_names"."group_id" = "guest_groups"."id"
    `);
    await queryRunner.query(`ALTER TABLE "guest_groups" ALTER COLUMN "name" SET NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "guest_groups" DROP COLUMN "name"`);
  }
}
