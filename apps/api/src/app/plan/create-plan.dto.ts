import { IsISO8601, IsString } from 'class-validator';

export class CreatePlanDto {
  @IsString()
  name: string;

  @IsISO8601()
  startDate: string;
}
