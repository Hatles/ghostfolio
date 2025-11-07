import { Type } from '@prisma/client';

export const PlannedActivityType = {
  ...Type,
  VALUABLE: 'VALUABLE'
} as const;

export type PlannedActivityType =
  (typeof PlannedActivityType)[keyof typeof PlannedActivityType];
