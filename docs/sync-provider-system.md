# Sync Provider System

The sync provider system allows for the creation of custom providers to synchronize account data from various sources.

## Creating a Sync Provider

To create a new sync provider, you need to create a class that implements the `SyncProvider` interface and is decorated with `@SyncProvider()`.

### SyncProvider Interface

The `SyncProvider` interface has the following structure:

```typescript
export interface SyncProviderParameter {
  id: string;
  label: string;
  type: 'text' | 'password' | 'number';
}

export interface SyncProvider {
  id: string;
  name: string;
  parameters: SyncProviderParameter[];
  sync(configuration: any): Promise<void>;
}
```

- `id`: A unique identifier for the provider.
- `name`: A user-friendly name for the provider.
- `parameters`: An array of `SyncProviderParameter` objects that define the configuration parameters required by the provider.
- `sync`: The method that contains the actual sync logic. It receives the configuration object as an argument.

### @SyncProvider() Decorator

The `@SyncProvider()` decorator is used to automatically register the provider with the `SyncProviderManager`.

### Example

Here is an example of a simple sync provider:

```typescript
import { SyncProvider, SyncProviderParameter } from '@ghostfolio/common/lib/interfaces/sync-provider.interface';
import { Injectable } from '@nestjs/common';
import { SyncProvider as SyncProviderDecorator } from '../sync-provider.decorator';

@Injectable()
@SyncProviderDecorator()
export class SampleSyncProvider implements SyncProvider {
  id = 'sample-provider';
  name = 'Sample Provider';
  parameters: SyncProviderParameter[] = [
    { id: 'accountName', label: 'Account Name', type: 'text' },
  ];

  async sync(configuration: { accountName: string }): Promise<void> {
    console.log(`Syncing account: ${configuration.accountName} with Sample Provider`);
    // Your sync logic here
  }
}
```

## Sync Process

The sync process is handled by a Bull job queue. When a manual sync is triggered or a scheduled sync is due, a job is added to the `sync` queue. The `SyncProcessor` then picks up the job and executes the `sync` method of the corresponding provider.
