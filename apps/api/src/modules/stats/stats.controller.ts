import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { PlayerId } from '../../auth/decorators/player-id.decorator';
import { StatsService } from './stats.service';

@Controller()
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get('clues/:number/stats')
  doDia(@Param('number', ParseIntPipe) numero: number, @PlayerId() playerId: string) {
    return this.stats.doJogador(numero, playerId);
  }
}
