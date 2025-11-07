import type { RequestWithUser } from '@ghostfolio/common/types';

import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  UseGuards
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { Milestone, Plan } from '@prisma/client';
import { parseISO } from 'date-fns';

import { CreateMilestoneDto } from './create-milestone.dto';
import { CreatePlanDto } from './create-plan.dto';
import { PlanService } from './plan.service';
import { UpdateMilestoneDto } from './update-milestone.dto';
import { UpdatePlanDto } from './update-plan.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('plans')
export class PlanController {
  constructor(
    private readonly planService: PlanService,
    @Inject(REQUEST) private readonly request: RequestWithUser
  ) {}

  @Post()
  create(@Body() createPlanDto: CreatePlanDto): Promise<Plan> {
    return this.planService.create({
      name: createPlanDto.name,
      startDate: parseISO(createPlanDto.startDate),
      user: {
        connect: { id: this.request.user.id }
      }
    });
  }

  @Get()
  findAll(): Promise<Plan[]> {
    return this.planService.findAll(this.request.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Plan> {
    return this.planService.findOne(id, this.request.user.id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updatePlanDto: UpdatePlanDto
  ): Promise<Plan> {
    return this.planService.update({
      where: { id, userId: this.request.user.id },
      data: updatePlanDto
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<Plan> {
    return this.planService.remove({ id, userId: this.request.user.id });
  }

  @Get(':id/holdings')
  getHoldings(@Param('id') id: string) {
    return this.planService.getHoldings(id, this.request.user.id);
  }

  @Post(':id/holding-performance')
  saveHoldingPerformance(
    @Param('id') id: string,
    @Body() { symbol, value }: { symbol: string; value: number }
  ) {
    return this.planService.saveHoldingPerformance(id, symbol, value);
  }

  @Post(':id/milestones')
  createMilestone(
    @Param('id') id: string,
    @Body() createMilestoneDto: CreateMilestoneDto
  ): Promise<Milestone> {
    return this.planService.createMilestone({
      ...createMilestoneDto,
      plan: { connect: { id } }
    });
  }

  @Get(':id/milestones')
  findAllMilestones(@Param('id') id: string): Promise<Milestone[]> {
    return this.planService.findAllMilestones(id);
  }

  @Get(':id/milestones/:milestoneId')
  findOneMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string
  ): Promise<Milestone> {
    return this.planService.findOneMilestone(milestoneId, id);
  }

  @Put(':id/milestones/:milestoneId')
  updateMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string,
    @Body() updateMilestoneDto: UpdateMilestoneDto
  ): Promise<Milestone> {
    return this.planService.updateMilestone({
      where: { id: milestoneId, planId: id },
      data: updateMilestoneDto
    });
  }

  @Delete(':id/milestones/:milestoneId')
  removeMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string
  ): Promise<Milestone> {
    return this.planService.removeMilestone({ id: milestoneId, planId: id });
  }

  @Get(':id/projection')
  getProjection(@Param('id') id: string) {
    const userCurrency = this.request.user.settings.settings.baseCurrency;

    return this.planService.getProjection(
      id,
      this.request.user.id,
      userCurrency
    );
  }
}
