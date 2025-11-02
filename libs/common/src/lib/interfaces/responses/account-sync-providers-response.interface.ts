import { SyncProviderParameter } from '@ghostfolio/common/interfaces/sync-provider.interface';

export interface AccountSyncProvidersResponse {
  providers: AccountSyncProvider[];
  count: number;
}

export interface AccountSyncProvider {
  id: string;
  name: string;
  parameters: SyncProviderParameter[];
}
