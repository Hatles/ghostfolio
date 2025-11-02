import { PrismaService } from '@ghostfolio/api/services/prisma/prisma.service';
import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';
import {
  CreateAccountSyncDto,
  UpdateAccountSyncDto
} from '@ghostfolio/common/dtos/account-sync.dto';
import { AccountSync } from '@ghostfolio/common/entities/account-sync.entity';

import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
// New import
import { Queue } from 'bull';

import { SyncProviderManager } from '../sync/sync-provider.manager';

// New import

@Injectable()
export class AccountSyncService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly syncProviderManager: SyncProviderManager,
    @InjectQueue(ACCOUNT_SYNC_QUEUE) private readonly syncQueue: Queue // Inject the sync queue
  ) {}

  async create(
    userId: string,
    createAccountSyncDto: CreateAccountSyncDto
  ): Promise<AccountSync> {
    const { name, providerId, configuration, syncFrequency } =
      createAccountSyncDto;

    const provider = this.syncProviderManager.get(providerId);
    if (!provider) {
      throw new Error(`Sync provider with ID ${providerId} not found.`);
    }

    return this.prismaService.accountSync.create({
      data: {
        userId,
        name,
        providerId,
        configuration,
        syncFrequency,
        status: 'active' // Default status
      }
    });
  }

  async findAll(userId: string): Promise<AccountSync[]> {
    return this.prismaService.accountSync.findMany({
      where: { userId }
    });
  }

  async update(
    id: string,
    userId: string,
    updateAccountSyncDto: UpdateAccountSyncDto
  ): Promise<AccountSync> {
    const { configuration, syncFrequency } = updateAccountSyncDto;

    return this.prismaService.accountSync.update({
      where: { id, userId },
      data: {
        configuration,
        syncFrequency
      }
    });
  }

  async remove(id: string, userId: string): Promise<AccountSync> {
    return this.prismaService.accountSync.delete({
      where: { id, userId }
    });
  }

  async syncNow(id: string, userId: string): Promise<void> {
    const accountSync = await this.prismaService.accountSync.findUnique({
      where: { id, userId }
    });

    if (!accountSync) {
      throw new Error(`Account sync with ID ${id} not found.`);
    }

    await this.syncQueue.add('process-sync', { accountSyncId: id });
  }
}
