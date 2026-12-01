import { Module } from '@nestjs/common';
import { ClueModule } from '../clue/clue.module';
import { PlayController } from './play.controller';
import { PlayService } from './play.service';

@Module({ imports: [ClueModule], controllers: [PlayController], providers: [PlayService] })
export class PlayModule {}
