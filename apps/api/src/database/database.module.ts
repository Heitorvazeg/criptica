import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/** Acesso ao Postgres via Prisma, disponível para todos os módulos. */
@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class DatabaseModule {}
