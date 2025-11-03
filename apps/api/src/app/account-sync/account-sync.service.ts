import { PrismaService } from '@ghostfolio/api/services/prisma/prisma.service';
import {
  CreateAccountSyncDto,
  UpdateAccountSyncDto
} from '@ghostfolio/common/dtos/account-sync.dto';
import { ManualSyncRequest } from '@ghostfolio/common/dtos/manual-sync-request.dto';
// New import
import { AccountSync } from '@ghostfolio/common/entities/account-sync.entity';

import { Injectable } from '@nestjs/common';

// New import

import { SyncProviderManager } from '../sync/sync-provider.manager';
import { SyncRunnerService } from '../sync/sync-runner.service';

// New import

@Injectable()
export class AccountSyncService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly syncProviderManager: SyncProviderManager,
    private readonly syncRunnerService: SyncRunnerService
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

  async syncNow(
    id: string,
    userId: string,
    manualSyncRequest: ManualSyncRequest
  ): Promise<string | number> {
    const accountSync = await this.prismaService.accountSync.findUnique({
      where: { id, userId }
    });

    if (!accountSync) {
      throw new Error(`Account sync with ID ${id} not found.`);
    }

    const jobId = await this.syncRunnerService.startJob('process-sync', {
      accountSyncId: id,
      manualParameters: manualSyncRequest.manualParameters
    });

    return jobId;
  }

  async getSyncJobStatus(id: string, jobId: string) {
    console.log(`Get status ${id} job ${JSON.stringify(jobId)}`);
    const status = await this.syncRunnerService.getJobStatus(jobId);
    return status;
  }

  async sendSyncJobResponse(id: string, jobId: string, body: object) {
    console.log(`Sending ${id} job ${JSON.stringify(jobId)}`);
    const result = this.syncRunnerService.respond(jobId, body);
    return result;
  }
}
