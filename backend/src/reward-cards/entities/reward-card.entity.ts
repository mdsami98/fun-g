import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Agency } from '../../agencies/entities/agency.entity';

@Entity('reward_cards')
export class RewardCard {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  agencyId: string | null;

  @ManyToOne(() => Agency, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agencyId' })
  agency: Agency | null;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'varchar', length: 64, default: 'অসম্পূর্ণ' })
  statusBadge: string;

  @Column({ type: 'text', nullable: true })
  terms: string | null;

  @Column({ type: 'varchar', length: 32, default: 'wheel' })
  iconKey: string;

  @Column({ type: 'varchar', length: 32, default: 'crimson' })
  themeColor: string;

  @Column({ type: 'varchar', length: 32, default: 'wheel' })
  watermark: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  rewardAmount: string;

  @Column({ type: 'varchar', length: 64, default: 'দাবি করুন' })
  buttonText: string;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
