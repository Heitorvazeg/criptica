import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { PlayerId } from '../../auth/decorators/player-id.decorator';
import { StatsService } from './stats.service';

@Controller()
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  /** Perfil do jogador: tudo o que ele já jogou, agregado, para a página de conta. */
  @Get('players/me/stats')
  perfil(@PlayerId() playerId: string) {
    return this.stats.perfil(playerId);
  }

  @Get('clues/:number/stats')
  doDia(@Param('number', ParseIntPipe) numero: number, @PlayerId() playerId: string) {
    return this.stats.doJogador(numero, playerId);
  }
}
