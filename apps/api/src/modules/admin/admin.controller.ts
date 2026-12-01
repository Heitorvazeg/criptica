import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { pistaEntradaSchema, type PistaEntrada } from '@criptica/shared';
import { ZodPipe } from '../../common/pipes/zod.pipe';
import { AdminService } from './admin.service';
import { ApiKeyGuard } from '../../auth/guards/api-key.guard';

@Controller('admin/clues')
@UseGuards(ApiKeyGuard)
@SkipThrottle()
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get()
  listar() {
    return this.admin.listar();
  }

  @Get(':number')
  buscar(@Param('number', ParseIntPipe) numero: number) {
    return this.admin.buscar(numero);
  }

  @Post()
  criar(@Body(new ZodPipe(pistaEntradaSchema)) body: PistaEntrada) {
    return this.admin.criar(body);
  }

  @Put(':number')
  atualizar(
    @Param('number', ParseIntPipe) numero: number,
    @Body(new ZodPipe(pistaEntradaSchema)) body: PistaEntrada,
  ) {
    return this.admin.atualizar(numero, body);
  }
}
