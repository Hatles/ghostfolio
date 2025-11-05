import { ghostfolioPrefix } from '@ghostfolio/common/config';

import { Injectable } from '@nestjs/common';
import {
  AssetClass,
  AssetSubClass,
  DataSource,
  Milestone,
  Plan,
  PlannedOrder,
  Prisma,
  Type as ActivityType
} from '@prisma/client';
import { isUUID } from 'class-validator';
import { endOfToday, isAfter } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

import { PrismaService } from '../../services/prisma/prisma.service';
import { ProjectionService } from './projection.service';

@Injectable()
export class PlanService {
  constructor(
    private readonly prismaService: PrismaService,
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

  async getHoldings(planId: string, date: string): Promise<any[]> {
    // TODO: Implement logic to get holdings at a specific date
    console.log(planId, date);
    return [];
  }

  async saveHoldingPerformance(planId: string, symbol: string, value: number) {
    return this.prismaService.holdingPerformance.upsert({
      where: { planId_symbol: { planId, symbol } },
      create: { planId, symbol, value },
      update: { value }
    });
  }

  public async createPlannedOrder(
    data: Prisma.PlannedOrderCreateInput & {
      accountId?: string;
      assetClass?: AssetClass;
      assetSubClass?: AssetSubClass;
      currency?: string;
      symbol?: string;
      tags?: { id: string }[];
      updateAccountBalance?: boolean;
      userId: string;
      planId: string;
    }
  ): Promise<PlannedOrder> {
    const tags = data.tags ?? [];
    const userId = data.userId;

    if (
      ['FEE', 'INTEREST', 'LIABILITY'].includes(data.type) ||
      (data.SymbolProfile.connectOrCreate.create.dataSource === 'MANUAL' &&
        data.type === 'BUY')
    ) {
      const assetClass = data.assetClass;
      const assetSubClass = data.assetSubClass;
      const dataSource: DataSource = 'MANUAL';

      let name = data.SymbolProfile.connectOrCreate.create.name;
      let symbol: string;

      if (
        data.SymbolProfile.connectOrCreate.create.symbol.startsWith(
          `${ghostfolioPrefix}_`
        ) ||
        isUUID(data.SymbolProfile.connectOrCreate.create.symbol)
      ) {
        symbol = data.SymbolProfile.connectOrCreate.create.symbol;
      } else {
        name = name ?? data.SymbolProfile.connectOrCreate.create.symbol;
        symbol = uuidv4();
      }

      data.SymbolProfile.connectOrCreate.create.assetClass = assetClass;
      data.SymbolProfile.connectOrCreate.create.assetSubClass = assetSubClass;
      data.SymbolProfile.connectOrCreate.create.dataSource = dataSource;
      data.SymbolProfile.connectOrCreate.create.name = name;
      data.SymbolProfile.connectOrCreate.create.symbol = symbol;
      data.SymbolProfile.connectOrCreate.create.userId = userId;
      data.SymbolProfile.connectOrCreate.where.dataSource_symbol = {
        dataSource,
        symbol
      };
    }

    delete data.assetClass;
    delete data.assetSubClass;
    delete data.symbol;
    delete data.tags;
    delete data.userId;
    if (!data.comment) {
      delete data.comment;
    }

    const plannedOrderData: Prisma.PlannedOrderCreateInput = data;

    const isDraft = ['FEE', 'INTEREST', 'LIABILITY'].includes(data.type)
      ? false
      : isAfter(data.date as Date, endOfToday());

    return this.prismaService.plannedOrder.create({
      data: {
        ...plannedOrderData,
        isDraft,
        tags: {
          connect: tags
        }
      },
      include: { SymbolProfile: true }
    });
  }

  async findAllPlannedOrders(planId: string): Promise<PlannedOrder[]> {
    return this.prismaService.plannedOrder.findMany({
      where: { planId }
    });
  }

  async findOnePlannedOrder(
    id: string,
    planId: string
  ): Promise<PlannedOrder | null> {
    return this.prismaService.plannedOrder.findUnique({
      where: { id, planId }
    });
  }

  async updatePlannedOrder({
    data,
    where
  }: {
    data: Prisma.PlannedOrderUpdateInput & {
      assetClass?: AssetClass;
      assetSubClass?: AssetSubClass;
      currency?: string;
      symbol?: string;
      tags?: { id: string }[];
      type?: ActivityType;
    };
    where: Prisma.PlannedOrderWhereUniqueInput;
  }): Promise<PlannedOrder> {
    if (!data.comment) {
      data.comment = null;
    }

    const tags = data.tags ?? [];

    let isDraft = false;

    if (
      ['FEE', 'INTEREST', 'LIABILITY'].includes(data.type) ||
      (data.SymbolProfile.connect.dataSource_symbol.dataSource === 'MANUAL' &&
        data.type === 'BUY')
    ) {
      delete data.SymbolProfile.connect;
      delete data.SymbolProfile.update.name;
    } else {
      delete data.SymbolProfile.update;

      isDraft = isAfter(data.date as Date, endOfToday());
    }

    delete data.assetClass;
    delete data.assetSubClass;
    delete data.symbol;
    delete data.tags;

    // Remove existing tags
    await this.prismaService.plannedOrder.update({
      where,
      data: { tags: { set: [] } }
    });

    return this.prismaService.plannedOrder.update({
      where,
      data: {
        ...data,
        isDraft,
        tags: {
          connect: tags
        }
      }
    });
  }

  async removePlannedOrder(
    where: Prisma.PlannedOrderWhereUniqueInput
  ): Promise<PlannedOrder> {
    return this.prismaService.plannedOrder.delete({
      where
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

  async getProjection(planId: string, userId: string) {
    const plan = await this.findOne(planId, userId);
    const holdings = await this.getHoldings(
      planId,
      plan.startDate.toISOString()
    );
    const activities = await this.findAllPlannedOrders(planId);

    return this.projectionService.calculateProjection(
      plan,
      holdings,
      activities
    );
  }
}
