import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPanelIndexToGameBets1795600000000 implements MigrationInterface {
    name = 'AddPanelIndexToGameBets1795600000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "game_bets" ADD COLUMN IF NOT EXISTS "panelIndex" integer NOT NULL DEFAULT 1`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_a11d3e71623e31542c28d66bb4"`);
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_game_bets_round_user_panel" ON "game_bets" ("roundId", "userId", "panelIndex")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_game_bets_round_user_panel"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_a11d3e71623e31542c28d66bb4" ON "game_bets" ("roundId", "userId")`);
        await queryRunner.query(`ALTER TABLE "game_bets" DROP COLUMN IF EXISTS "panelIndex"`);
    }
}
