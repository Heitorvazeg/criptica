import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { CoreModule } from './core/core.module';
import { DatabaseModule } from './database/database.module';
import { AdminModule } from './modules/admin/admin.module';
import { ClueModule } from './modules/clue/clue.module';
import { HealthModule } from './modules/health/health.module';
import { PlayModule } from './modules/play/play.module';
import { StatsModule } from './modules/stats/stats.module';

@Module({
  imports: [
    // Base
    CoreModule,
    DatabaseModule,
    AuthModule,
    // Funcionalidades
    ClueModule,
    PlayModule,
    StatsModule,
    AdminModule,
    HealthModule,
  ],
})
export class AppModule {}
