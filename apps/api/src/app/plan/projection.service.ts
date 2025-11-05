import { Injectable } from '@nestjs/common';

@Injectable()
export class ProjectionService {
  calculateProjection(plan: any, holdings: any[], activities: any[]): any[] {
    // TODO: Implement projection calculation logic
    console.log(plan, holdings, activities);
    return [];
  }
}
