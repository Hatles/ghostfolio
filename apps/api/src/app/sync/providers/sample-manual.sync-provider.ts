import {
  SyncContext,
  SyncProvider,
  SyncProviderParameter
} from '@ghostfolio/common/interfaces/sync-provider.interface';

import { Injectable } from '@nestjs/common';

import { SyncProvider as SyncProviderDecorator } from '../sync-provider.decorator';

@Injectable()
@SyncProviderDecorator()
export class SampleManualSyncProvider implements SyncProvider {
  id = 'sample-manual-provider';
  name = 'Sample Manual Provider';
  parameters: SyncProviderParameter[] = [
    { id: 'accountName', label: 'Account Name', type: 'text' },
    {
      id: 'password',
      label: 'Password',
      type: 'password',
      protected: true,
      manual: true
    }
  ];

  async sync(
    userId: string,
    configuration: { accountName: string },
    manualParameters: any,
    syncContext: SyncContext
  ): Promise<void> {
    console.log(
      `Syncing account: ${configuration.accountName} with Sample Provider for user ${userId}`
    );

    console.log('manual parameters', manualParameters);

    const asyncParameters: SyncProviderParameter[] = [
      {
        id: 'twoFactorCode',
        label: 'Two Factor Code',
        required: true,
        type: 'password'
      }
    ];
    console.log('ask user for async params', asyncParameters);
    const result = await syncContext.waitRequestResponse({
      title: '2FA',
      parameters: asyncParameters
    });
    console.log('request async result', result);

    console.log(`Sync for ${configuration.accountName} completed.`);
  }
}
