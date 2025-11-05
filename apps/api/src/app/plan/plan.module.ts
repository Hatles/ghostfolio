import { Module } from '@nestjs/common';

import { PrismaModule } from '../../services/prisma/prisma.module';
import { PlanController } from './plan.controller';
import { PlanService } from './plan.service';
import { ProjectionService } from './projection.service';

@Module({
  imports: [PrismaModule],
  controllers: [PlanController],
  providers: [PlanService, ProjectionService]
})
export class PlanModule {}
