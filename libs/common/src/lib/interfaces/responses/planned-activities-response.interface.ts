import { PlannedActivity } from '@ghostfolio/api/app/plan/interfaces/planned-activities.interface';

export interface PlannedActivitiesResponse {
  plannedActivities: PlannedActivity[];
  count: number;
}
