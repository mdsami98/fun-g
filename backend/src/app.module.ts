import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './health/health.module';
import { UsersModule } from './users/users.module';
import { AgenciesModule } from './agencies/agencies.module';
import { AuthModule } from './auth/auth.module';
import { GameModule } from './game/game.module';
import { WalletModule } from './wallet/wallet.module';
import { ReferralsModule } from './referrals/referrals.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DailySpinModule } from './daily-spin/daily-spin.module';
import { VipModule } from './vip/vip.module';
import { ChatModule } from './chat/chat.module';
import { PromoCodesModule } from './promo-codes/promo-codes.module';
import { RewardCardsModule } from './reward-cards/reward-cards.module';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_NAME', 'gaming_platform'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        synchronize: false,
        autoLoadEntities: true,
      }),
    }),
    HealthModule,
    UsersModule,
    AgenciesModule,
    AuthModule,
    GameModule,
    WalletModule,
    ReferralsModule,
    NotificationsModule,
    DailySpinModule,
    VipModule,
    ChatModule,
    PromoCodesModule,
    RewardCardsModule,
  ],


  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
