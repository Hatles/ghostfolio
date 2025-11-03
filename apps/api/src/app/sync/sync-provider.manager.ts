import {
  SyncProvider,
  SyncProviderParameter
} from '@ghostfolio/common/interfaces/sync-provider.interface';

import { Injectable } from '@nestjs/common';

@Injectable()
export class SyncProviderManager {
  private providers = new Map<string, SyncProvider>();

  public register(provider: SyncProvider) {
    this.providers.set(provider.id, provider);
  }

  public get(id: string): SyncProvider | undefined {
    return this.providers.get(id);
  }

  public getAll(): SyncProvider[] {
    return Array.from(this.providers.values());
  }

  public getManualParameters(id: string): SyncProviderParameter[] {
    const provider = this.get(id);
    if (provider) {
      return provider.parameters.filter((param) => param.manual);
    }
    return [];
  }
}
