import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateAccountSyncDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  providerId: string;

  @IsObject()
  @IsOptional()
  configuration: any;

  @IsString()
  @IsNotEmpty()
  syncFrequency: string;
}

export class UpdateAccountSyncDto {
  @IsObject()
  @IsOptional()
  configuration?: any;

  @IsString()
  @IsOptional()
  syncFrequency?: string;
}
