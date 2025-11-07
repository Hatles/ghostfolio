import { PlannedOrder, SymbolProfile, Tag } from '@prisma/client';

import { AccountWithPlatform } from './account-with-platform.type';

export type PlannedOrderWithAccount = PlannedOrder & {
  account?: AccountWithPlatform;
  SymbolProfile?: SymbolProfile;
  tags?: Tag[];
};
