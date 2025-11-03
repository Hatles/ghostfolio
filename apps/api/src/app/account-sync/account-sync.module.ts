import { PrismaModule } from '@ghostfolio/api/services/prisma/prisma.module';

import { Module } from '@nestjs/common';

import { SyncModule } from '../sync/sync.module';
import { AccountSyncController } from './account-sync.controller';
import { AccountSyncService } from './account-sync.service';

@Module({
  imports: [PrismaModule, SyncModule],
  controllers: [AccountSyncController],
  providers: [AccountSyncService],
  exports: [AccountSyncService]
})
export class AccountSyncModule {}
