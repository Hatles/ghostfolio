import { PrismaService } from '@ghostfolio/api/services/prisma/prisma.service';
import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';

import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { SyncProviderManager } from './sync-provider.manager';

@Processor(ACCOUNT_SYNC_QUEUE)
export class SyncProcessor {
  constructor(
    private readonly syncProviderManager: SyncProviderManager,
    private readonly prismaService: PrismaService
  ) {}

  @Process('process-sync')
  async handleProcessSync(job: Job<{ accountSyncId: string }>) {
    const { accountSyncId } = job.data;

    const accountSync = await this.prismaService.accountSync.findUnique({
      where: { id: accountSyncId }
    });

    if (!accountSync) {
      console.error(`Account sync with ID ${accountSyncId} not found.`);
      return;
    }

    const provider = this.syncProviderManager.get(accountSync.providerId);
    if (!provider) {
      console.error(
        `Sync provider with ID ${accountSync.providerId} not found.`
      );
      return;
    }

    try {
      // Update status to in-progress
      await this.prismaService.accountSync.update({
        where: { id: accountSyncId },
        data: { status: 'in-progress' }
      });

      await provider.sync(accountSync.userId, accountSync.configuration);

      // Update status to active and lastSyncAt
      await this.prismaService.accountSync.update({
        where: { id: accountSyncId },
        data: { status: 'active', lastSyncAt: new Date() }
      });

      console.log(
        `Successfully synced account ${accountSyncId} with provider ${provider.name}`
      );
    } catch (error) {
      // Update status to error
      await this.prismaService.accountSync.update({
        where: { id: accountSyncId },
        data: { status: 'error' }
      });
      console.error(`Error syncing account ${accountSyncId}:`, error);
    }
  }
}
