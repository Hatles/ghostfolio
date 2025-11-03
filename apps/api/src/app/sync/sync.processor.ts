import { PrismaService } from '@ghostfolio/api/services/prisma/prisma.service';
import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';
import {
  SyncContext,
  SyncProviderParameter
} from '@ghostfolio/common/interfaces/sync-provider.interface';

import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { SyncProviderManager } from './sync-provider.manager';
import { SyncRunnerService } from './sync-runner.service';

@Processor(ACCOUNT_SYNC_QUEUE)
export class SyncProcessor {
  constructor(
    private readonly syncProviderManager: SyncProviderManager,
    private readonly syncRunnerService: SyncRunnerService,
    private readonly prismaService: PrismaService
  ) {}

  @Process('process-sync')
  async handleProcessSync(
    job: Job<{
      accountSyncId: string;
      manualParameters: { [key: string]: any };
    }>
  ) {
    const { accountSyncId, manualParameters } = job.data;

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

      const syncContext: SyncContext = {
        waitRequestResponse: async (request: {
          parameters: SyncProviderParameter[];
          title?: string;
        }) => {
          const jobId = job.id.toString();
          await this.syncRunnerService.publishRequest(jobId, request);

          //const timeout =  5 * 60 * 1000;
          const timeout = 30 * 1000;
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error('Sync request timed out')),
              timeout
            )
          );

          return await Promise.race([
            this.syncRunnerService.waitForResponse(jobId),
            timeoutPromise
          ]);
        }
      };
      await provider.sync(
        accountSync.userId,
        accountSync.configuration as any,
        manualParameters,
        syncContext
      );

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
      throw error;
    }
  }
}
