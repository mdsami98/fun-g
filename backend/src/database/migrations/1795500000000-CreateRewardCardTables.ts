import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateRewardCardTables1795500000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'reward_cards',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'agencyId',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'title',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'statusBadge',
            type: 'varchar',
            length: '64',
            default: "'অসম্পূর্ণ'",
          },
          {
            name: 'terms',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'iconKey',
            type: 'varchar',
            length: '32',
            default: "'wheel'",
          },
          {
            name: 'themeColor',
            type: 'varchar',
            length: '32',
            default: "'crimson'",
          },
          {
            name: 'watermark',
            type: 'varchar',
            length: '32',
            default: "'wheel'",
          },
          {
            name: 'rewardAmount',
            type: 'decimal',
            precision: 12,
            scale: 2,
            default: 0,
          },
          {
            name: 'buttonText',
            type: 'varchar',
            length: '64',
            default: "'দাবি করুন'",
          },
          {
            name: 'expiresAt',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'sortOrder',
            type: 'int',
            default: 0,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'reward_cards',
      new TableIndex({
        name: 'IDX_reward_cards_agency_active',
        columnNames: ['agencyId', 'isActive'],
      }),
    );

    await queryRunner.createForeignKey(
      'reward_cards',
      new TableForeignKey({
        columnNames: ['agencyId'],
        referencedTableName: 'agencies',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('reward_cards', true);
  }
}
