export interface SyncProviderParameter<
  T extends { [key: string]: any } = { [key: string]: any }
> {
  id: keyof T;
  label: string;
  required?: boolean;
  protected?: boolean;
  type?: 'text' | 'password' | 'number';
}

export interface SyncProvider {
  id: string;
  name: string;
  parameters: SyncProviderParameter[];
  sync(userId: string, configuration: any): Promise<void>;
}
