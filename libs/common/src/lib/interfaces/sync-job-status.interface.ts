import { SyncProviderParameter } from './sync-provider.interface';

export interface SyncJobStatus {
  status:
    | 'queued'
    | 'processing'
    | 'waiting_for_input'
    | 'completed'
    | 'failed'
    | 'unknown';
  request?: {
    parameters: SyncProviderParameter[];
    timestamp: number;
    title?: string;
  };
  result?: any;
  error?: any;
}
