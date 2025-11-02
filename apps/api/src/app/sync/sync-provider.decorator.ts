import { SetMetadata } from '@nestjs/common';

export const SYNC_PROVIDER_DECORATOR = 'SYNC_PROVIDER_DECORATOR';

export const SyncProvider = () => SetMetadata(SYNC_PROVIDER_DECORATOR, true);
