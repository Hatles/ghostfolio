import { PlannedOrderService } from '@ghostfolio/api/app/plan/planned-order.service';
import { PortfolioService } from '@ghostfolio/api/app/portfolio/portfolio.service';
import { PortfolioPosition } from '@ghostfolio/common/interfaces';

import { Injectable } from '@nestjs/common';
import { Milestone, Plan, Prisma } from '@prisma/client';

import { PrismaService } from '../../services/prisma/prisma.service';
import { ProjectionService } from './projection.service';

@Injectable()
export class PlanService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly plannedOrderService: PlannedOrderService,
    private readonly portfolioService: PortfolioService,
    private readonly projectionService: ProjectionService
  ) {}

  async create(data: Prisma.PlanCreateInput): Promise<Plan> {
    return this.prismaService.plan.create({
      data: data
    });
  }

  async findAll(userId: string): Promise<Plan[]> {
    return this.prismaService.plan.findMany({
      where: { userId }
    });
  }

  async findOne(id: string, userId: string): Promise<Plan | null> {
    return this.prismaService.plan.findUnique({
      where: { id, userId }
    });
  }

  async update({
    where,
    data
  }: {
    where: Prisma.PlanWhereUniqueInput;
    data: Prisma.PlanUpdateInput;
  }): Promise<Plan> {
    return this.prismaService.plan.update({
      where,
      data
    });
  }

  async remove(where: Prisma.PlanWhereUniqueInput): Promise<Plan> {
    return this.prismaService.plan.delete({
      where
    });
  }

  async getHoldings(
    planId: string,
    userId: string
  ): Promise<PortfolioPosition[]> {
    console.log(planId);
    // todo: add planned holdings not currently in user portfolio
    return this.portfolioService.getHoldings({
      dateRange: 'max',
      filters: [],
      impersonationId: undefined,
      userId: userId
    });
  }

  async saveHoldingPerformance(planId: string, symbol: string, value: number) {
    return this.prismaService.holdingPerformance.upsert({
      where: { planId_symbol: { planId, symbol } },
      create: { planId, symbol, value },
      update: { value }
    });
  }

  async createMilestone(data: Prisma.MilestoneCreateInput): Promise<Milestone> {
    return this.prismaService.milestone.create({
      data
    });
  }

  async findAllMilestones(planId: string): Promise<Milestone[]> {
    return this.prismaService.milestone.findMany({
      where: { planId }
    });
  }

  async findOneMilestone(
    id: string,
    planId: string
  ): Promise<Milestone | null> {
    return this.prismaService.milestone.findUnique({
      where: { id, planId }
    });
  }

  async updateMilestone({
    where,
    data
  }: {
    where: Prisma.MilestoneWhereUniqueInput;
    data: Prisma.MilestoneUpdateInput;
  }): Promise<Milestone> {
    return this.prismaService.milestone.update({
      where,
      data
    });
  }

  async removeMilestone(
    where: Prisma.MilestoneWhereUniqueInput
  ): Promise<Milestone> {
    return this.prismaService.milestone.delete({
      where
    });
  }

  async getProjection(planId: string, userId: string, userCurrency: string) {
    const plan = await this.findOne(planId, userId);
    const holdings = await this.getHoldings(planId, userId);
    const activities = await this.plannedOrderService.getPlannedOrders({
      userCurrency: userCurrency,
      userId: userId,
      filters: [],
      withExcludedAccountsAndActivities: true,
      includeDrafts: true
    });

    return this.projectionService.calculateProjection(
      plan,
      holdings,
      activities.plannedActivities,
      new Date(
        plan.startDate.getFullYear() + 10,
        plan.startDate.getMonth(),
        plan.startDate.getDate()
      )
    );
  }
}
