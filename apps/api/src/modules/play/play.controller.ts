import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  criarPartidaSchema,
  palpiteSchema,
  pedirDicaSchema,
  type CriarPartida,
  type Palpite,
  type PedirDica,
} from '@criptica/shared';
import { PlayerId } from '../../auth/decorators/player-id.decorator';
import { ZodPipe } from '../../common/pipes/zod.pipe';
import { PlayService } from './play.service';

@Controller()
export class PlayController {
  constructor(private readonly plays: PlayService) {}

  @Post('plays')
  iniciar(@PlayerId() playerId: string, @Body(new ZodPipe(criarPartidaSchema)) body: CriarPartida) {
    return this.plays.iniciar(playerId, body.clueNumber);
  }

  @Get('plays/:id')
  estado(@PlayerId() playerId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.plays.estadoAtual(id, playerId);
  }

  @Post('plays/:id/hint')
  @HttpCode(200)
  dica(
    @PlayerId() playerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(pedirDicaSchema)) body: PedirDica,
  ) {
    return this.plays.dica(id, playerId, body.kind, body.step);
  }

  /** 30 palpites por minuto por jogador e por IP: impede força bruta na resposta. */
  @Post('plays/:id/guess')
  @HttpCode(200)
  @Throttle({ medium: { limit: 30, ttl: 60_000 } })
  palpite(
    @PlayerId() playerId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(palpiteSchema)) body: Palpite,
  ) {
    return this.plays.palpite(id, playerId, body.guess);
  }

  @Post('plays/:id/reveal')
  @HttpCode(200)
  revelar(@PlayerId() playerId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.plays.revelar(id, playerId);
  }

  /** "Apagar meus dados" (LGPD). */
  @Delete('players/me')
  @HttpCode(204)
  apagar(@PlayerId() playerId: string) {
    return this.plays.apagarJogador(playerId);
  }
}
