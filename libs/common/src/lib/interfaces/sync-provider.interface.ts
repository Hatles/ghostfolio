export interface SyncProviderParameter<
  T extends { [key: string]: any } = { [key: string]: any }
> {
  id: keyof T;
  label: string;
  required?: boolean;
  protected?: boolean;
  type?: 'text' | 'password' | 'number';
  manual?: boolean;
}

export interface SyncContext {
  waitRequestResponse<
    T extends { [key: string]: any } = { [key: string]: any }
  >(request: {
    parameters: SyncProviderParameter<T>[];
    title?: string;
  }): Promise<any>;
}

export interface SyncProvider<
  T extends { [key: string]: any } = { [key: string]: any }
> {
  id: string;
  name: string;
  parameters: SyncProviderParameter<T>[];
  sync(
    userId: string,
    configuration: T,
    manualParameters: T,
    syncContext: SyncContext
  ): Promise<void>;
}
