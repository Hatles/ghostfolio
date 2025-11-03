import { AccountBalanceService } from '@ghostfolio/api/app/account-balance/account-balance.service';
import { AccountService } from '@ghostfolio/api/app/account/account.service';
import { SampleManualSyncProvider } from '@ghostfolio/api/app/sync/providers/sample-manual.sync-provider';
import { SampleSyncProvider } from '@ghostfolio/api/app/sync/providers/sample.sync-provider';
import { TradeRepublicSyncProvider } from '@ghostfolio/api/app/sync/providers/trade-republic.sync-provider';
import { JobsEventsListener } from '@ghostfolio/api/app/sync/sync-job.event-listener';
// New import
import { SyncController } from '@ghostfolio/api/app/sync/sync.controller';
import { ExchangeRateDataModule } from '@ghostfolio/api/services/exchange-rate-data/exchange-rate-data.module';
// New import
import { PrismaModule } from '@ghostfolio/api/services/prisma/prisma.module';
import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';
import { SyncProvider } from '@ghostfolio/common/interfaces/sync-provider.interface';

import { BullModule } from '@nestjs/bull';
import {
  DynamicModule,
  Global,
  Injectable,
  Module,
  OnModuleInit
} from '@nestjs/common';
import { DiscoveryModule, DiscoveryService } from '@nestjs/core';

import { SYNC_PROVIDER_DECORATOR } from './sync-provider.decorator';
import { SyncProviderManager } from './sync-provider.manager';
import { SyncRunnerService } from './sync-runner.service';
import { SYNC_OPTIONS, SyncOptions } from './sync.options';
import { SyncProcessor } from './sync.processor';

@Global()
@Module({})
export class SyncModule {
  static forRoot(config: SyncOptions): DynamicModule {
    return {
      module: SyncModule,
      imports: [
        DiscoveryModule,
        PrismaModule,
        ExchangeRateDataModule,
        BullModule.registerQueue({ name: ACCOUNT_SYNC_QUEUE })
      ], // Added PrismaModule
      providers: [
        SyncInitializerService,

        SyncProviderManager,
        SyncProcessor,
        SyncRunnerService,
        JobsEventsListener,

        SampleSyncProvider,
        SampleManualSyncProvider,
        TradeRepublicSyncProvider, // Added TradeRepublicSyncProvider

        AccountBalanceService,
        AccountService,
        {
          provide: SYNC_OPTIONS,
          useValue: config
        }
        //ImportService
      ], // Added SyncProcessor
      exports: [SyncProviderManager, SyncRunnerService, SYNC_OPTIONS],
      controllers: [SyncController]
    };
  }
}

@Injectable()
export class SyncInitializerService implements OnModuleInit {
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
