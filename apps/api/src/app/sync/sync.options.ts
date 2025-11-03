import { RedisOptions } from 'ioredis';

export const SYNC_OPTIONS = 'SYNC_OPTIONS';

export interface SyncOptions {
  redis: RedisOptions;
}
