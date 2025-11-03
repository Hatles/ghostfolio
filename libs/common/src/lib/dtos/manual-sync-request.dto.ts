import { IsObject } from 'class-validator';

export class ManualSyncRequest {
  @IsObject()
  manualParameters: { [key: string]: any };
}
