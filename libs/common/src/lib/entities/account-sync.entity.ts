export class AccountSync {
  id: string;
  userId: string;
  name: string;
  providerId: string;
  configuration: any; // This will be a JSON object
  syncFrequency: string;
  lastSyncAt?: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
