import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';
import { SyncJobStatus } from '@ghostfolio/common/interfaces/sync-job-status.interface';
import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { InjectQueue } from '@nestjs/bull';
import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit
} from '@nestjs/common';
import { Queue } from 'bull';
import { Redis } from 'ioredis';

import { SYNC_OPTIONS, SyncOptions } from './sync.options';

@Injectable()
export class SyncRunnerService implements OnModuleInit, OnModuleDestroy {
  private readonly pub: Redis;
  private readonly sub: Redis;

  private pendingResolvers = new Map<string, (data: any) => void>();

  constructor(
    @Inject(SYNC_OPTIONS) options: SyncOptions,
    @InjectQueue(ACCOUNT_SYNC_QUEUE) private readonly syncQueue: Queue // Inject the sync queue
  ) {
    this.pub = new Redis(options.redis);
    this.sub = new Redis(options.redis);
    console.log(
      '[SyncRunnerService] Initialized with Redis options:',
      options.redis
    );
  }

  async onModuleInit() {
    await this.sub.subscribe('requests:responses');
    this.sub.on('message', async (_channel, message) => {
      const payload = JSON.parse(message);
      const resolver = this.pendingResolvers.get(payload.jobId);
      if (resolver) {
        console.log(
          `[SyncRunnerService] Resolving pending request for jobId: ${payload.jobId}`
        );
        resolver(payload.data);
        this.pendingResolvers.delete(payload.jobId);
        // Mark job as processing again
        // check if waiting response
        const status = await this.getJobStatus(payload.jobId);
        if (status.status === 'waiting_for_input') {
          await this.setJobStatus(payload.jobId, {
            status: 'processing',
            request: null
          });
        }
      }
    });
    console.log(
      '[SyncRunnerService] Subscribed to Redis channel: requests:responses'
    );
  }

  async startJob(jobName: string, payload: any): Promise<string> {
    console.log(
      `[SyncRunnerService] Starting job: ${jobName} with payload:`,
      payload
    );
    // 1. Enqueue Bull job
    const job = await this.syncQueue.add(jobName, payload);

    // 2. Immediately mark status as queued
    await this.setJobStatus(job.id.toString(), { status: 'queued' });
    console.log(
      `[SyncRunnerService] Job ${job.id.toString()} enqueued and status set to 'queued'.`
    );

    return job.id.toString();
  }

  async setJobStatus(jobId: string, data: Partial<SyncJobStatus>) {
    const key = `job:${jobId}:status`;
    const existing = await this.getJobStatus(jobId);
    const updated = { ...existing, ...data };
    await this.pub.set(key, JSON.stringify(updated), 'EX', 60 * 30);
    console.log(`[SyncRunnerService] Job ${jobId} status updated to:`, updated);
  }

  async getJobStatus(jobId: string): Promise<SyncJobStatus> {
    const key = `job:${jobId}:status`;
    const raw = await this.pub.get(key);
    const status = raw ? JSON.parse(raw) : { status: 'unknown' };
    console.log(
      `[SyncRunnerService] Retrieved status for job ${jobId}:`,
      status
    );
    return status;
  }

  async publishRequest(
    jobId: string,
    request: { parameters: SyncProviderParameter[]; title?: string }
  ) {
    await this.setJobStatus(jobId, {
      status: 'waiting_for_input',
      request: {
        parameters: request.parameters,
        timestamp: Date.now(),
        title: request.title
      }
    });
    console.log(
      `[SyncRunnerService] Published request for job ${jobId} with request value:`,
      request
    );
  }

  async waitForResponse(jobId: string): Promise<any> {
    console.log(`[SyncRunnerService] Waiting for response for job ${jobId}...`);
    return new Promise((resolve) => this.pendingResolvers.set(jobId, resolve));
  }

  async respond(jobId: string, data: { [key: string]: any }) {
    // check if job is waiting response
    const status = await this.getJobStatus(jobId);

    if (status.status !== 'waiting_for_input') {
      throw new Error('Job is not waiting for input');
    }

    await this.pub.publish(
      'requests:responses',
      JSON.stringify({ jobId, data })
    );
    console.log(
      `[SyncRunnerService] Responded to job ${jobId} with data:`,
      data
    );
  }

  async completeJob(jobId: string, result: any) {
    await this.setJobStatus(jobId, { status: 'completed', result });
    console.log(
      `[SyncRunnerService] Job ${jobId} completed with result:`,
      result
    );
  }

  async failJob(jobId: string, error: string) {
    await this.setJobStatus(jobId, { status: 'failed', error });
    console.error(`[SyncRunnerService] Job ${jobId} failed with error:`, error);
  }

  onModuleDestroy() {
    this.pub.disconnect();
    this.sub.disconnect();
    console.log('[SyncRunnerService] Redis connections disconnected.');
  }
}
