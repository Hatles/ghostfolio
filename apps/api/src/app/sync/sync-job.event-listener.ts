// jobs-events.listener.ts
import { SyncRunnerService } from '@ghostfolio/api/app/sync/sync-runner.service';
import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';

import { InjectQueue } from '@nestjs/bull';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bull';

@Injectable()
export class JobsEventsListener implements OnModuleInit {
  constructor(
    @InjectQueue(ACCOUNT_SYNC_QUEUE) private readonly syncQueue: Queue, // Inject the sync queue
    private readonly syncRunner: SyncRunnerService
  ) {}

  onModuleInit() {
    // Fired when a job completes successfully
    this.syncQueue.on('completed', async (job, result) => {
      console.log(`[${job.id}] completed`);
      await this.syncRunner.completeJob(job.id.toString(), result);
    });

    // Fired when a job fails (exception, retry limit reached)
    this.syncQueue.on('failed', async (job, err) => {
      console.error(`[${job.id}] failed: ${err.message}`);
      await this.syncRunner.failJob(job.id.toString(), err.message);
    });

    // Optional: handle stalled jobs
    this.syncQueue.on('stalled', async (job) => {
      console.warn(`[${job.id}] stalled`);
      await this.syncRunner.failJob(job.id.toString(), 'Job stalled');
    });
  }
}
