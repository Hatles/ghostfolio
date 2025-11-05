import { UpdateOrderDto } from '@ghostfolio/api/app/order/update-order.dto';
import { HasPermission } from '@ghostfolio/api/decorators/has-permission.decorator';
import { HasPermissionGuard } from '@ghostfolio/api/guards/has-permission.guard';
import { TransformDataSourceInRequestInterceptor } from '@ghostfolio/api/interceptors/transform-data-source-in-request/transform-data-source-in-request.interceptor';
import { permissions } from '@ghostfolio/common/permissions';
import type { RequestWithUser } from '@ghostfolio/common/types';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { Milestone, Plan, PlannedOrder } from '@prisma/client';
import { parseISO } from 'date-fns';
import { getReasonPhrase, StatusCodes } from 'http-status-codes';

import { CreateMilestoneDto } from './create-milestone.dto';
import { CreatePlanDto } from './create-plan.dto';
import { CreatePlannedOrderDto } from './create-planned-order.dto';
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
  getHoldings(@Param('id') id: string, @Body() { date }: { date: string }) {
    return this.planService.getHoldings(id, date);
  }

  @Post(':id/holding-performance')
  saveHoldingPerformance(
    @Param('id') id: string,
    @Body() { symbol, value }: { symbol: string; value: number }
  ) {
    return this.planService.saveHoldingPerformance(id, symbol, value);
  }

  @HasPermission(permissions.createOrder)
  @Post(':id/planned-orders')
  @UseGuards(AuthGuard('jwt'), HasPermissionGuard)
  @UseInterceptors(TransformDataSourceInRequestInterceptor)
  public async createPlannedOrder(
    @Param('id') id: string,
    @Body() data: CreatePlannedOrderDto
  ): Promise<PlannedOrder> {
    const currency = data.currency;
    const customCurrency = data.customCurrency;
    const dataSource = data.dataSource;

    if (customCurrency) {
      data.currency = customCurrency;

      delete data.customCurrency;
    }

    delete data.dataSource;

    const order = await this.planService.createPlannedOrder({
      ...data,
      date: parseISO(data.date),
      SymbolProfile: {
        connectOrCreate: {
          create: {
            currency,
            dataSource,
            symbol: data.symbol
          },
          where: {
            dataSource_symbol: {
              dataSource,
              symbol: data.symbol
            }
          }
        }
      },
      tags: data.tags?.map((id) => {
        return { id };
      }),
      user: { connect: { id: this.request.user.id } },
      planId: id,
      plan: { connect: { id: id } },
      userId: this.request.user.id
    });

    return order;
  }

  @Get(':id/planned-orders')
  findAllPlannedOrders(@Param('id') id: string): Promise<PlannedOrder[]> {
    return this.planService.findAllPlannedOrders(id);
  }

  @Get(':id/planned-orders/:plannedOrderId')
  findOnePlannedOrder(
    @Param('id') id: string,
    @Param('plannedOrderId') plannedOrderId: string
  ): Promise<PlannedOrder> {
    return this.planService.findOnePlannedOrder(plannedOrderId, id);
  }

  //@HasPermission(permissions.updateOrder)
  @Put(':id/planned-orders/:plannedOrderId')
  @UseGuards(AuthGuard('jwt'), HasPermissionGuard)
  @UseInterceptors(TransformDataSourceInRequestInterceptor)
  public async updatePlannedOrder(
    @Param('id') id: string,
    @Param('plannedOrderId') plannedOrderId: string,
    @Body() data: UpdateOrderDto
  ) {
    const originalOrder = await this.planService.findOnePlannedOrder(
      plannedOrderId,
      id
    );

    if (!originalOrder || originalOrder.userId !== this.request.user.id) {
      throw new HttpException(
        getReasonPhrase(StatusCodes.FORBIDDEN),
        StatusCodes.FORBIDDEN
      );
    }

    const date = parseISO(data.date);

    const accountId = data.accountId;
    const customCurrency = data.customCurrency;
    const dataSource = data.dataSource;

    delete data.accountId;

    if (customCurrency) {
      data.currency = customCurrency;

      delete data.customCurrency;
    }

    delete data.dataSource;

    return this.planService.updatePlannedOrder({
      data: {
        ...data,
        date,
        account: {
          connect: {
            id_userId: { id: accountId, userId: this.request.user.id }
          }
        },
        SymbolProfile: {
          connect: {
            dataSource_symbol: {
              dataSource,
              symbol: data.symbol
            }
          },
          update: {
            assetClass: data.assetClass,
            assetSubClass: data.assetSubClass,
            name: data.symbol
          }
        },
        tags: data.tags?.map((id) => {
          return { id };
        }),
        user: { connect: { id: this.request.user.id } }
      },
      where: {
        id
      }
    });
  }

  @Delete(':id/planned-orders/:plannedOrderId')
  removePlannedOrder(
    @Param('id') id: string,
    @Param('plannedOrderId') plannedOrderId: string
  ): Promise<PlannedOrder> {
    return this.planService.removePlannedOrder({
      id: plannedOrderId,
      planId: id
    });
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
    return this.planService.getProjection(id, this.request.user.id);
  }
}
