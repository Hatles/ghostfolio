import { SyncProviderManager } from '@ghostfolio/api/app/sync/sync-provider.manager';
import {
  AccountSyncProvidersResponse,
  AccountSyncProvider
} from '@ghostfolio/common/interfaces/responses/account-sync-providers-response.interface';

import { Controller, Get, UseGuards } from '@nestjs/common';
// Added Delete, Get, Param, Put
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('account-sync-providers')
export class SyncController {
  constructor(private readonly syncProviderManager: SyncProviderManager) {}

  @Get()
  async findAll() {
    const providers = this.syncProviderManager.getAll();
    return {
      count: providers.length,
      providers: providers.map(
        (provider) =>
          ({
            id: provider.id,
            name: provider.name,
            parameters: provider.parameters
          }) as AccountSyncProvider
      )
    } as AccountSyncProvidersResponse;
  }
}
