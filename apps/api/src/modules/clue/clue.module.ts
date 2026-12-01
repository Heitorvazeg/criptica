import { Module } from '@nestjs/common';
import { ClueController } from './clue.controller';
import { ClueService } from './clue.service';

@Module({ controllers: [ClueController], providers: [ClueService], exports: [ClueService] })
export class ClueModule {}
