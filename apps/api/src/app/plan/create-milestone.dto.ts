import { IsISO8601, IsString } from 'class-validator';

export class CreateMilestoneDto {
  @IsString()
  name: string;

  @IsISO8601()
  date: string;

  @IsString()
  icon: string;
}
