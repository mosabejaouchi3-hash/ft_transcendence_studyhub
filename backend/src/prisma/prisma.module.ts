import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { OwnerUserSeeder } from './owner-user.seeder.js';

@Module({
  providers: [PrismaService, OwnerUserSeeder],
  exports: [PrismaService],
})
export class PrismaModule {}
