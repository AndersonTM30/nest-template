import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableUsers1768062364032 implements MigrationInterface {
  name = 'CreateTableUsers1768062364032';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" (
        "id" SERIAL NOT NULL, 
        "username" character varying(100) NOT NULL, 
        "email" character varying(100) NOT NULL, 
        "password" character varying(100) NOT NULL, 
        "isActive" boolean NOT NULL DEFAULT true, 
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), 
        CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
      )`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
