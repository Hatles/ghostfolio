import {
  CreateAccountSyncDto,
  UpdateAccountSyncDto
} from '@ghostfolio/common/dtos/account-sync.dto';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards
} from '@nestjs/common';
// Added UpdateAccountSyncDto
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

// Added Delete, Get, Param, Put
import { AccountSyncService } from './account-sync.service';

@UseGuards(AuthGuard('jwt'))
@Controller('account-syncs')
export class AccountSyncController {
  constructor(private readonly accountSyncService: AccountSyncService) {}

  @Post()
  async create(
    @Req() req: Request,
    @Body() createAccountSyncDto: CreateAccountSyncDto
  ) {
    const userId = req.user['id']; // Assuming user ID is available in req.user
    return this.accountSyncService.create(userId, createAccountSyncDto);
  }

  @Get()
  async findAll(@Req() req: Request) {
    const userId = req.user['id'];
    return this.accountSyncService.findAll(userId);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() updateAccountSyncDto: UpdateAccountSyncDto
  ) {
    const userId = req.user['id'];
    return this.accountSyncService.update(id, userId, updateAccountSyncDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: Request) {
    const userId = req.user['id'];
    return this.accountSyncService.remove(id, userId);
  }

  @Post(':id/sync')
  async syncNow(@Param('id') id: string, @Req() req: Request) {
    const userId = req.user['id'];
    await this.accountSyncService.syncNow(id, userId);
    return { message: 'Sync initiated successfully.' };
  }
}
