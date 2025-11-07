import { PlannedActivity } from '@ghostfolio/api/app/plan/interfaces/planned-activities.interface';
import { User } from '@ghostfolio/common/interfaces';

import { Account } from '@prisma/client';

export interface CreateOrUpdatePlannedActivityDialogParams {
  accounts: Account[];
  plannedActivity: PlannedActivity;
  user: User;
}
