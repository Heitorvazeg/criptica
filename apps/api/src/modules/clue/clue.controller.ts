import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { mesSchema } from '@criptica/shared';
import { PlayerId } from '../../auth/decorators/player-id.decorator';
import { ZodPipe } from '../../common/pipes/zod.pipe';
import { ClueService } from './clue.service';

@Controller()
export class ClueController {
  constructor(private readonly clues: ClueService) {}

  @Get('clues/today')
  hoje() {
    return this.clues.hoje();
  }

  @Get('clues/:number')
  porNumero(@Param('number', ParseIntPipe) numero: number) {
    return this.clues.porNumero(numero);
  }

  @Get('archive')
  arquivo(@Query('month', new ZodPipe(mesSchema)) mes: string, @PlayerId() playerId: string) {
    return this.clues.arquivo(mes, playerId);
  }
}
