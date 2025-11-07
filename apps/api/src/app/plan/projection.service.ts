import { PlannedActivity } from '@ghostfolio/api/app/plan/interfaces/planned-activities.interface';
import { PortfolioPosition } from '@ghostfolio/common/interfaces';

import { Injectable } from '@nestjs/common';
import { Plan } from '@prisma/client';
import { addDays, addMonths, addYears, differenceInDays } from 'date-fns';

interface ProjectionLine<T extends { [key: string]: number } = any> {
  date: Date;
  data: T;
}

type Granularity = 'day' | 'month' | 'year';

interface TimeRange {
  start: Date;
  end: Date;
}

interface RangeProjectionResult {
  range: TimeRange;
  symbols: { symbol: string; marketPrice: number }[];
  activities: { type: string; quantity: number }[];
  holdings: { symbol: string; quantity: number }[];
}

function getRangeDays(range: TimeRange): number {
  return differenceInDays(range.end, range.start);
}

// function isInRange(date: Date, range: TimeRange) {
//   return range.start >= date && range.end <= date;
// }

@Injectable()
export class ProjectionService {
  // @ts-ignore
  calculateProjection(
    plan: Plan,
    holdings: PortfolioPosition[],
    plannedActivities: PlannedActivity[],
    endDate: Date
  ): ProjectionLine[] {
    // TODO: Implement projection calculation logic

    const startDate = plan.startDate;

    const granularity: Granularity = 'month';

    const ranges = this.getRanges(startDate, endDate, granularity);

    const plannedActivitiesNextExecutions: {
      nextDate?: Date;
      plannedActivity: PlannedActivity;
    }[] = plannedActivities.map((pa) => ({
      nextDate: pa.date,
      plannedActivity: pa
    }));

    let previousResult: RangeProjectionResult = {
      range: { start: startDate, end: startDate },
      symbols: holdings.map((h) => ({
        symbol: h.symbol,
        marketPrice: h.marketPrice
      })),
      holdings: holdings.map((h) => ({
        symbol: h.symbol,
        quantity: h.quantity
      })),
      activities: []
    };
    const results: RangeProjectionResult[] = [previousResult];

    ranges.forEach((range) => {
      const result: RangeProjectionResult = {
        range: range,
        symbols: previousResult.symbols.map((s) => ({
          symbol: s.symbol,
          marketPrice:
            s.marketPrice + s.marketPrice * this.getPositionGrowth(range, null)
        })),
        activities: [],
        holdings: previousResult.holdings.map((h) => ({ ...h }))
      };

      // todo check if a planned activity should be executed
      plannedActivitiesNextExecutions.forEach((pa) => {
        if (pa.nextDate && pa.nextDate <= range.end) {
          const plannedActivity = pa.plannedActivity;
          // execute planned activity
          const activity: RangeProjectionResult['activities'][0] = {
            type: plannedActivity.type,
            quantity: plannedActivity.quantity
          };
          result.activities.push(activity);
          const holding = result.holdings.find(
            (h) => h.symbol === plannedActivity.SymbolProfile?.symbol
          );

          if (holding) {
            holding.quantity += activity.quantity;
          } else {
            // todo add new holding
          }

          // calculate next execution
          if (!plannedActivity.frequency) {
            pa.nextDate = null;
          } else {
            switch (plannedActivity.frequency) {
              case 'daily':
                pa.nextDate = addDays(pa.nextDate, 1);
                break;
              case 'weekly':
                pa.nextDate = addDays(pa.nextDate, 7);
                break;
              case 'monthly':
                pa.nextDate = addMonths(pa.nextDate, 1);
                break;
              case 'yearly':
                pa.nextDate = addYears(pa.nextDate, 1);
                break;
            }

            // stop activities if end date is reached
            if (
              pa.plannedActivity.endDate &&
              pa.nextDate > pa.plannedActivity.endDate
            ) {
              pa.nextDate = null;
            }
          }
        }
      });

      results.push(result);
      previousResult = result;
    });

    const data: ProjectionLine[] = results.map((r) => ({
      date: r.range.end,
      data: r.holdings.reduce((acc, h) => {
        const symbol = r.symbols.find((s) => s.symbol === h.symbol);
        return { ...acc, [h.symbol]: h.quantity * symbol.marketPrice };
      }, {})
    }));

    return data;
  }

  // @ts-ignore
  private getPositionGrowth(range: TimeRange, position: PortfolioPosition) {
    const days = getRangeDays(range);
    return (days / 364) * 0.05; // by default 5% growth by year
  }

  private getRanges(
    startDate: Date,
    endDate: Date,
    granularity: string
  ): TimeRange[] {
    switch (granularity) {
      case 'day':
        throw new Error('not implemented');
      case 'month': {
        const ranges: TimeRange[] = [];
        let currentDate = new Date(startDate);

        while (currentDate < endDate) {
          const rangeStart = new Date(currentDate);

          // Move to the end of current month
          const rangeEnd = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            0,
            23,
            59,
            59,
            999
          );

          // If rangeEnd exceeds endDate, use endDate instead
          const actualRangeEnd = rangeEnd > endDate ? endDate : rangeEnd;

          ranges.push({
            start: rangeStart,
            end: actualRangeEnd
          });

          // Move to the first day of next month
          currentDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            1
          );
        }

        return ranges;
      }
      case 'year':
        throw new Error('not implemented');
    }
  }
}
