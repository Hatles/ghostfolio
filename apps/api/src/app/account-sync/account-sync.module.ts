import { PrismaModule } from '@ghostfolio/api/services/prisma/prisma.module';
import { ACCOUNT_SYNC_QUEUE } from '@ghostfolio/common/config';

import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';

import { SyncModule } from '../sync/sync.module';
import { AccountSyncController } from './account-sync.controller';
import { AccountSyncService } from './account-sync.service';

@Module({
  imports: [
    PrismaModule,
    SyncModule,
    BullModule.registerQueue({ name: ACCOUNT_SYNC_QUEUE })
  ],
  controllers: [AccountSyncController],
  providers: [AccountSyncService],
  exports: [AccountSyncService]
})
export class AccountSyncModule {}
