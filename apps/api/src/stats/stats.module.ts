import { Module } from '@nestjs/common';
import { ClueModule } from '../clue/clue.module';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';

@Module({ imports: [ClueModule], controllers: [StatsController], providers: [StatsService] })
export class StatsModule {}
