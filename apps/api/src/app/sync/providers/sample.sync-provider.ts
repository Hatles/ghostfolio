import { AccountService } from '@ghostfolio/api/app/account/account.service';
import {
  SyncProvider,
  SyncProviderParameter
} from '@ghostfolio/common/interfaces/sync-provider.interface';

import { Injectable } from '@nestjs/common';

import { SyncProvider as SyncProviderDecorator } from '../sync-provider.decorator';

@Injectable()
@SyncProviderDecorator()
export class SampleSyncProvider implements SyncProvider {
  id = 'sample-provider';
  name = 'Sample Provider';
  parameters: SyncProviderParameter[] = [
    { id: 'accountName', label: 'Account Name', type: 'text' },
    { id: 'password', label: 'Password', type: 'password', protected: true }
  ];

  constructor(private readonly accountService: AccountService) {}

  async sync(
    userId: string,
    configuration: { accountName: string }
  ): Promise<void> {
    console.log(
      `Syncing account: ${configuration.accountName} with Sample Provider`
    );

    // find if account already exists, if not create
    //const account = this.accountService.account()
    let account = null;

    if (account == null) {
      account = this.accountService.createAccount(
        {
          name: configuration.accountName,
          currency: 'EUR',
          balance: 1023,

          user: {
            connect: {
              id: userId
            }
          }
        },
        userId
      );
      console.log(
        `Created account ${account.name} with Account ID: ${account.id}`
      );
    }

    // Simulate creating random activities
    for (let i = 0; i < 5; i++) {
      console.log(
        `Creating random activity ${i + 1} for ${configuration.accountName}`
      );
    }
    console.log(`Sync for ${configuration.accountName} completed.`);
  }
}
