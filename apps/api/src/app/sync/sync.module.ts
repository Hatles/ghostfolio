import { AccountBalanceService } from '@ghostfolio/api/app/account-balance/account-balance.service';
import { AccountService } from '@ghostfolio/api/app/account/account.service';
import { SampleSyncProvider } from '@ghostfolio/api/app/sync/providers/sample.sync-provider';
import { SyncController } from '@ghostfolio/api/app/sync/sync.controller';
import { ExchangeRateDataModule } from '@ghostfolio/api/services/exchange-rate-data/exchange-rate-data.module';
// New import
import { PrismaModule } from '@ghostfolio/api/services/prisma/prisma.module';
import { SyncProvider } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { Module, OnModuleInit } from '@nestjs/common';
import { DiscoveryModule, DiscoveryService } from '@nestjs/core';

import { SYNC_PROVIDER_DECORATOR } from './sync-provider.decorator';
import { SyncProviderManager } from './sync-provider.manager';
import { SyncProcessor } from './sync.processor';

@Module({
  imports: [DiscoveryModule, PrismaModule, ExchangeRateDataModule], // Added PrismaModule
  providers: [
    SyncProviderManager,
    SyncProcessor,
    SampleSyncProvider,
    AccountBalanceService,
    AccountService
    //ImportService
  ], // Added SyncProcessor
  exports: [SyncProviderManager],
  controllers: [SyncController]
})
export class SyncModule implements OnModuleInit {
  constructor(
    private readonly discoveryService: DiscoveryService,
    private readonly syncProviderManager: SyncProviderManager
  ) {}

  onModuleInit() {
    this.discoveryService
      .getProviders()
      .filter((wrapper) => wrapper.isDependencyTreeStatic() && wrapper.instance)
      .filter(({ instance }) => {
        const instancePrototype = Object.getPrototypeOf(instance);
        return (
          instancePrototype &&
          Reflect.getMetadata(SYNC_PROVIDER_DECORATOR, instance.constructor)
        );
      })
      .forEach(({ instance }) => {
        console.log('Auto register account sync provider ' + instance.name);
        this.syncProviderManager.register(instance as SyncProvider);
      });
  }
}
