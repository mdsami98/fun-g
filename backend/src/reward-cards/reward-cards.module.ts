import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RewardCard } from './entities/reward-card.entity';
import { RewardCardsService } from './reward-cards.service';
import { RewardCardsController } from './reward-cards.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RewardCard])],
  controllers: [RewardCardsController],
  providers: [RewardCardsService],
  exports: [RewardCardsService],
})
export class RewardCardsModule {}
